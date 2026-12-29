/**
 * Israel Batista Portfolio — Cloudflare Edge Anti-Bot Map Tile Proxy
 * Hides CARTO_API_KEY completely on the server side (zero exposure in GitHub or browser DevTools F12),
 * blocks automated scrapers/bots at the Cloudflare Edge, validates Origin/Referer, and caches tiles at the edge.
 */

const ALLOWED_ORIGINS = new Set([
  'https://israelbatistaalmanzar.github.io',
  'http://127.0.0.1:8080',
  'http://localhost:8080'
]);

const BOT_UA_REGEX = /(bot|spider|crawl|scrape|curl|wget|python-requests|python-urllib|httpx|aiohttp|axios|go-http-client|java\/|libwww|httpclient|postman|insomnia|headlesschrome|phantomjs|puppeteer|playwright|selenium|gptbot|chatgpt-user|ccbot|claudebot|anthropic-ai|bytespider|petalbot|ahrefsbot|semrushbot|mj12bot|dotbot|scrapy)/i;

const TILE_PATH_REGEX = /^\/tiles\/([abcd])\/(\d{1,2})\/(\d{1,7})\/(\d{1,7})(@2x)?\.png$/;

function extractAllowedOrigin(request) {
  const origin = request.headers.get('Origin');
  if (origin && ALLOWED_ORIGINS.has(origin)) return origin;

  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (ALLOWED_ORIGINS.has(refOrigin)) return refOrigin;
    } catch (_) {
      return null;
    }
  }
  return null;
}

function buildSecurityHeaders(allowedOrigin) {
  const headers = new Headers();
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Robots-Tag', 'noindex, nofollow, noai, noimageai');
  if (allowedOrigin) {
    headers.set('Access-Control-Allow-Origin', allowedOrigin);
    headers.set('Vary', 'Origin');
  }
  return headers;
}

export default {
  async fetch(request, env, ctx) {
    const method = request.method;
    if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const allowedOrigin = extractAllowedOrigin(request);
    if (method === 'OPTIONS') {
      if (!allowedOrigin) return new Response('Forbidden', { status: 403 });
      const preflight = buildSecurityHeaders(allowedOrigin);
      preflight.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
      preflight.set('Access-Control-Max-Age', '86400');
      return new Response(null, { status: 204, headers: preflight });
    }

    // 1. Edge Anti-Bot User-Agent Inspection
    const ua = request.headers.get('User-Agent') || '';
    if (ua.length < 12 || BOT_UA_REGEX.test(ua)) {
      console.log(JSON.stringify({
        level: 'warn',
        event: 'bot_blocked',
        reason: 'suspicious_user_agent',
        ray: request.headers.get('cf-ray') || null
      }));
      return new Response('Forbidden', { status: 403, headers: buildSecurityHeaders(null) });
    }

    // 2. Strict Origin / Referer Hotlink & Scraper Lock
    if (!allowedOrigin) {
      console.log(JSON.stringify({
        level: 'warn',
        event: 'origin_blocked',
        reason: 'unauthorized_origin_or_referer',
        ray: request.headers.get('cf-ray') || null
      }));
      return new Response('Forbidden', { status: 403, headers: buildSecurityHeaders(null) });
    }

    const url = new URL(request.url);
    const match = TILE_PATH_REGEX.exec(url.pathname);
    if (!match) {
      return new Response('Not Found', { status: 404, headers: buildSecurityHeaders(allowedOrigin) });
    }

    const sub = match[1];
    const z = Number(match[2]);
    const x = Number(match[3]);
    const y = Number(match[4]);
    const scale = match[5] || '';
    const maxCoord = 1 << z;
    if (z < 0 || z > 19 || x < 0 || x >= maxCoord || y < 0 || y >= maxCoord) {
      return new Response('Bad Request', { status: 400, headers: buildSecurityHeaders(allowedOrigin) });
    }

    // 3. Cloudflare Edge Cache Lookup
    const cache = caches.default;
    const cacheKey = new Request(`https://tile-cache.internal/${sub}/${z}/${x}/${y}${scale}.png`, { method: 'GET' });
    const cached = await cache.match(cacheKey);
    if (cached) {
      const hitHeaders = new Headers(cached.headers);
      hitHeaders.set('Access-Control-Allow-Origin', allowedOrigin);
      hitHeaders.set('Vary', 'Origin');
      hitHeaders.set('X-Edge-Cache', 'HIT');
      return new Response(method === 'HEAD' ? null : cached.body, {
        status: cached.status,
        headers: hitHeaders
      });
    }

    if (!env.CARTO_API_KEY) {
      console.error(JSON.stringify({ level: 'error', event: 'missing_secret', secret: 'CARTO_API_KEY' }));
      return new Response('Bad Gateway', { status: 502, headers: buildSecurityHeaders(allowedOrigin) });
    }

    // 4. Stream Upstream Tile from CARTO with Server-Side Secret (Zero Buffering)
    const upstreamUrl = `https://${sub}.basemaps.cartocdn.com/dark_all/${z}/${x}/${y}${scale}.png?key=${encodeURIComponent(env.CARTO_API_KEY)}`;
    try {
      const upstream = await fetch(upstreamUrl, {
        headers: {
          'Accept': 'image/png,image/*;q=0.8',
          'Origin': 'https://israelbatistaalmanzar.github.io',
          'Referer': 'https://israelbatistaalmanzar.github.io/',
          'User-Agent': 'IsraelPortfolioEdgeProxy/1.0'
        },
        cf: {
          cacheEverything: true,
          cacheTtl: 604800
        }
      });

      if (!upstream.ok || !upstream.body) {
        console.error(JSON.stringify({
          level: 'error',
          event: 'upstream_tile_error',
          status: upstream.status,
          z,
          x,
          y
        }));
        return new Response('Upstream Error', { status: 502, headers: buildSecurityHeaders(allowedOrigin) });
      }

      const outHeaders = buildSecurityHeaders(allowedOrigin);
      outHeaders.set('Content-Type', upstream.headers.get('Content-Type') || 'image/png');
      outHeaders.set('Cache-Control', 'public, max-age=604800, s-maxage=2592000, immutable');
      outHeaders.set('X-Edge-Cache', 'MISS');

      const [clientStream, cacheStream] = upstream.body.tee();
      const cacheResponse = new Response(cacheStream, { status: 200, headers: outHeaders });
      ctx.waitUntil(cache.put(cacheKey, cacheResponse));

      return new Response(method === 'HEAD' ? null : clientStream, {
        status: 200,
        headers: outHeaders
      });
    } catch (err) {
      console.error(JSON.stringify({
        level: 'error',
        event: 'upstream_fetch_exception',
        error: err instanceof Error ? err.message : String(err)
      }));
      return new Response('Gateway Timeout', { status: 504, headers: buildSecurityHeaders(allowedOrigin) });
    }
  }
};
