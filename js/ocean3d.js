/**
 * AbyssalOcean3D — Seamless, Flicker-Free Full-Page Underwater Ocean
 *  - Locked lightweight resolution set ONLY on init & debounced window.resize (200ms).
 *    NEVER calls renderer.setSize() / setPixelRatio() during scroll -> zero black flicker
 *    and zero framebuffer reallocation RAM creep.
 *  - Realistic undulating underside Air-Water Interface at top edge (Snell's Window,
 *    TIR wave undersides, clean sub-surface glints, diagonal crepuscular god rays)
 *    that naturally scrolls upward out of view as uDepth increases.
 *  - Smooth 64x64 pre-baked radial-gradient Fresnel bubble sprite (THREE.Points, zero
 *    faceted low-poly spheres, zero CPU matrix updates per frame).
 *  - Pre-baked 32x32 soft bokeh marine snow sprite (100% GPU drift & scroll parallax).
 *  - Adaptive FPS throttling: 24 FPS in Hero, 14 FPS scrolled, 0 FPS on hidden/ECO.
 *  - Complete .dispose() cleanup on destroy / pagehide.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { createPelagicLife } from './pelagic-life.js';
import { createCapabilityBubbles } from './capability-bubbles3d.js';

const canvas = document.getElementById('ocean-canvas');
const heroStage = document.getElementById('hero-stage');

function noop() {}
const fallbackApi = { setScrollDepth: noop, setReducedMotion: noop, setLowMotion: noop, refreshCapabilityBubbles: noop, destroy: noop };

if (!canvas) {
  document.body.classList.add('eco-bubble-fallback');
  window.AbyssalOcean3D = fallbackApi;
} else {
  const HERO_FPS_INTERVAL = 1 / 24;
  const DEEP_FPS_INTERVAL = 1 / 14;
  const CLEAR_HEX = 0x050c1a;

  const isMobile = window.innerWidth < 768;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let isReducedMotion = reducedMotionQuery.matches;
  let isLowMotion = document.body.classList.contains('is-low-motion') || document.body.classList.contains('eco-mode');
  let isHeroVisible = true;
  let destroyed = false;

  let renderer = null;
  let scene = null;
  let camera = null;
  let heroGroup = null;
  let observer = null;
  let rafId = null;
  let resizeTimer = null;
  let lastFrameMs = 0;
  let lastDt = 0;
  let accumulator = 0;
  let elapsed = 0;

  /* Lightweight frame-locked desktop wheel smoothing (zero libraries) */
  const finePointerQuery = window.matchMedia('(pointer: fine)');
  let isWheelSmoothing = false;
  let currentScrollY = window.scrollY || 0;
  let targetScrollY = currentScrollY;
  let lastProgrammaticScrollY = currentScrollY;
  let cachedMaxScroll = 0;

  let scrollDepth = typeof window.__OCEAN_SCROLL_DEPTH__ === 'number'
    ? Math.max(0, Math.min(1, window.__OCEAN_SCROLL_DEPTH__))
    : 0;
  let targetScrollDepth = scrollDepth;
  let heroProgress = 0;
  let lockedScale = Math.min(window.devicePixelRatio || 1, 1.0);

  /* Pre-allocated reusable objects (zero per-frame allocations) */
  const mouseTarget = new THREE.Vector2(0, 0);
  const mouseSmooth = new THREE.Vector2(0, 0);
  let lastPointerMs = 0;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const ownedTextures = [];

  let backdropMat = null;
  let snowMat = null;
  let bubbleMat = null;
  let pelagic = null;
  let capBubbles = null;

  const snowCount = isMobile ? 55 : 105;
  const bubbleCount = isMobile ? 11 : 18;

  function trackGeo(g) { ownedGeometries.push(g); return g; }
  function trackMat(m) { ownedMaterials.push(m); return m; }
  function trackTex(t) { ownedTextures.push(t); return t; }

  function shouldAnimate() {
    return !destroyed && !isReducedMotion && !isLowMotion && !document.hidden;
  }

  function refreshMaxScroll() {
    cachedMaxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
  }

  function applyLockedSize() {
    if (!renderer || !camera) return;
    lockedScale = Math.min(window.devicePixelRatio || 1, 1.0);
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);

    renderer.setPixelRatio(lockedScale);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    refreshMaxScroll();

    if (backdropMat) backdropMat.uniforms.uAspect.value = camera.aspect;
    if (snowMat) snowMat.uniforms.uPixelRatio.value = lockedScale;
    if (bubbleMat) bubbleMat.uniforms.uPixelRatio.value = lockedScale;
    if (capBubbles) {
      capBubbles.setViewport(w, h, lockedScale);
      capBubbles.refreshLayout();
    }
  }

  /* ========================================================================
     1. UNDULATING AIR-WATER SURFACE CEILING + PELAGIC WATER COLUMN SHADER
     ======================================================================== */
  function createBackdrop() {
    backdropMat = trackMat(new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uDepth: { value: scrollDepth },
        uMouseX: { value: 0 },
        uAspect: { value: window.innerWidth / Math.max(window.innerHeight, 1) }
      },
      vertexShader: /* glsl */ `
        precision mediump float;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;
        varying vec2 vUv;
        uniform float uTime;
        uniform float uDepth;
        uniform float uMouseX;
        uniform float uAspect;

        float hash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.5);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        // Lightweight 2-octave FBM for organic water ripples
        float fbm2(vec2 p) {
          float v = vnoise(p) * 0.65;
          v += vnoise(p * 2.06 + vec2(11.4, -7.2)) * 0.35;
          return v;
        }

        void main() {
          vec2 uv = vUv;
          float t = uTime;

          // Surface-locked vertical coordinate: air-water ceiling recedes UPWARD (+Y) off-screen as user dives
          float surfY = uv.y - uDepth * 1.45;
          float surfaceFade = smoothstep(0.28, 0.0, uDepth);

          // Beer-Lambert pelagic attenuation (#0C2342 -> #050C1A -> #030712)
          float depthCoord = clamp((1.0 - uv.y) * 0.68 + uDepth * 0.95, 0.0, 1.4);
          vec3 surfaceCol = vec3(0.047, 0.137, 0.259); // #0C2342
          vec3 midCol     = vec3(0.020, 0.047, 0.102); // #050C1A
          vec3 abyssCol   = vec3(0.012, 0.027, 0.063); // #030710

          vec3 atten = exp(-depthCoord * vec3(2.45, 1.48, 1.02));
          vec3 water = mix(abyssCol, surfaceCol, atten);
          water = mix(water, midCol, smoothstep(0.28, 0.72, depthCoord) * 0.42);

          // Perspective-foreshortened undulating underside air-water ceiling (clean water only)
          float ceilingBand = smoothstep(0.68, 1.01, surfY) * surfaceFade;
          if (ceilingBand > 0.001) {
            float persp = 1.0 / max(1.08 - clamp(surfY, 0.68, 1.02), 0.10);
            vec2 wUv = vec2((uv.x - 0.5 - uMouseX * 0.02) * uAspect * persp * 0.62, persp * 0.48);

            // Analytic capillary swell + 2-octave FBM interference
            float swell = sin(wUv.x * 2.1 + t * 0.42 + cos(wUv.y * 1.6 - t * 0.30)) * 0.5 + 0.5;
            float ripples = fbm2(wUv * 1.45 + vec2(t * 0.11, -t * 0.08));
            float wave = ripples * 0.64 + swell * 0.36;

            // Snell's Window: central upward refraction portal vs darker TIR flanking wave undersides
            float radialX = abs(uv.x - 0.5 - uMouseX * 0.025);
            float snellZone = exp(-pow(radialX * 1.85, 2.0));
            float snellBreaks = smoothstep(0.46, 0.88, wave) * snellZone;
            float tirDark = smoothstep(0.08, 0.58, 1.0 - wave) * (1.0 - snellZone * 0.55);

            vec3 snellCyan = vec3(0.490, 0.827, 0.988);   // #7DD3FC
            vec3 snellSky  = vec3(0.220, 0.741, 0.973);   // #38BDF8
            vec3 tirNavy   = vec3(0.027, 0.102, 0.200);   // #071A33

            vec3 ceilingLight = mix(snellSky, snellCyan, smoothstep(0.62, 0.95, wave));
            water = mix(water, tirNavy, ceilingBand * tirDark * 0.62);
            water += ceilingLight * ceilingBand * snellBreaks * 0.28;

            // Subtle crest highlights (clean silver-cyan water sheen, never debris)
            float crest = smoothstep(0.80, 0.96, wave) * smoothstep(0.80, 1.0, surfY);
            water += vec3(0.74, 0.90, 0.99) * crest * (0.14 + 0.10 * snellZone);

            // Faint trapped sub-surface micro-bubble glints along wave troughs
            float micro = smoothstep(0.955, 0.995, vnoise(wUv * 9.5 + vec2(t * 0.05, 0.0)));
            water += vec3(0.68, 0.88, 0.99) * micro * ceilingBand * snellZone * 0.22;
          }

          // Soft volumetric crepuscular light shafts descending diagonally from Snell's Window
          float rayCoord = (uv.x - 0.5 + (1.0 - uv.y) * 0.26) * uAspect;
          float waveA = sin(rayCoord * 10.5 + t * 0.22 + sin(uv.y * 2.1 - t * 0.14) * 0.42) * 0.5 + 0.5;
          float waveB = sin(rayCoord * 17.5 - t * 0.17 + 1.3) * 0.5 + 0.5;
          float shafts = pow(waveA * 0.58 + waveB * 0.42, 2.15);
          float rayVert = smoothstep(0.14 + 0.07 * sin(uv.x * 3.4 + t * 0.12), 0.94, uv.y);
          float rayFade = rayVert * exp(-uDepth * 4.5) * smoothstep(0.55, 0.0, uDepth);
          water += vec3(0.14, 0.45, 0.74) * shafts * rayFade * 0.21;

          // Subtle mid-column underwater caustics
          float ca = sin(uv.x * uAspect * 5.0 + t * 0.36 + sin(uv.y * 4.2 - t * 0.24));
          float cb = cos(uv.y * 4.6 - t * 0.28 + cos(uv.x * uAspect * 3.8 + t * 0.20));
          float caustic = smoothstep(0.40, 1.0, (ca + cb) * 0.5);
          float causticFade = smoothstep(0.24, 0.98, uv.y) * exp(-uDepth * 4.2) * smoothstep(0.50, 0.0, uDepth);
          water += vec3(0.16, 0.52, 0.80) * caustic * causticFade * 0.065;

          // Calm top scrim & edge vignette so navbar links & Hero text stay effortlessly legible
          float topScrim = smoothstep(0.76, 1.0, uv.y) * (1.0 - smoothstep(0.1, 0.5, uDepth));
          water = mix(water, vec3(0.020, 0.051, 0.105), topScrim * 0.26);

          vec2 vc = (uv - vec2(0.5, 0.48)) * vec2(1.0, 1.15);
          water *= mix(1.0, 0.72, smoothstep(0.36, 0.98, length(vc)));

          gl_FragColor = vec4(water, 1.0);
        }
      `
    }));

    const quad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2, 2)), backdropMat);
    quad.frustumCulled = false;
    quad.renderOrder = -10;
    scene.add(quad);
  }

  /* ========================================================================
     2. PRE-BAKED 32x32 SOFT BOKEH MARINE SNOW SPRITE (full-page)
     ======================================================================== */
  function createSnowSpriteTexture() {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 15.5);
    g.addColorStop(0, 'rgba(224, 242, 254, 1.0)');
    g.addColorStop(0.38, 'rgba(125, 211, 252, 0.52)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return trackTex(new THREE.CanvasTexture(c));
  }

  function createMarineSnow() {
    const geo = trackGeo(new THREE.BufferGeometry());
    const positions = new Float32Array(snowCount * 3);
    const sizes = new Float32Array(snowCount);
    const seeds = new Float32Array(snowCount);

    for (let i = 0; i < snowCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = -16 + Math.random() * 21;
      sizes[i] = 1.0 + Math.random() * 2.1;
      seeds[i] = Math.random();
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const snowTex = createSnowSpriteTexture();
    snowMat = trackMat(new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uDepth: { value: scrollDepth },
        uPixelRatio: { value: lockedScale },
        uSprite: { value: snowTex }
      },
      vertexShader: /* glsl */ `
        precision mediump float;
        attribute float aSize;
        attribute float aSeed;
        uniform float uTime;
        uniform float uDepth;
        uniform float uPixelRatio;
        varying float vAlpha;

        void main() {
          vec3 p = position;
          float t = uTime * (0.20 + aSeed * 0.14);
          p.x += sin(t + aSeed * 18.0 + p.y * 0.22) * 0.72;
          p.y = mod(p.y + uTime * (0.08 + aSeed * 0.11) + uDepth * 14.0 + 10.0, 20.0) - 10.0;

          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          float dist = max(-mvPos.z, 0.9);
          float bokeh = smoothstep(5.4, 1.9, dist);
          float fog = exp(-dist * 0.088);
          float twinkle = 0.72 + 0.28 * sin(uTime * 0.9 + aSeed * 20.0);

          vAlpha = fog * twinkle * mix(0.44, 0.20, bokeh) * mix(1.0, 0.70, uDepth);
          gl_PointSize = clamp(aSize * (34.0 / dist) * uPixelRatio * (1.0 + bokeh * 1.5), 1.5, 16.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;
        uniform sampler2D uSprite;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(uSprite, gl_PointCoord);
          gl_FragColor = vec4(tex.rgb, tex.a * vAlpha);
        }
      `
    }));

    const snowPoints = new THREE.Points(geo, snowMat);
    snowPoints.renderOrder = 5;
    scene.add(snowPoints);
  }

  /* ========================================================================
     3. SMOOTH 64x64 PRE-BAKED BUBBLE SPRITE (replaces faceted 3D sphere mesh)
     ======================================================================== */
  function createBubbleSpriteTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');

    // Smooth translucent Fresnel shell (soft edge, zero pixelated/faceted ring)
    const rim = ctx.createRadialGradient(32, 32, 4, 32, 32, 29);
    rim.addColorStop(0.0, 'rgba(224, 242, 254, 0.03)');
    rim.addColorStop(0.58, 'rgba(56, 189, 248, 0.05)');
    rim.addColorStop(0.78, 'rgba(125, 211, 252, 0.26)');
    rim.addColorStop(0.89, 'rgba(224, 242, 254, 0.42)');
    rim.addColorStop(0.96, 'rgba(56, 189, 248, 0.14)');
    rim.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(32, 32, 29, 0, Math.PI * 2);
    ctx.fill();

    // Soft upper-left specular highlight from overhead Snell's Window
    const spec = ctx.createRadialGradient(22, 20, 0.5, 22, 20, 7.5);
    spec.addColorStop(0.0, 'rgba(248, 250, 252, 0.90)');
    spec.addColorStop(0.42, 'rgba(224, 242, 254, 0.42)');
    spec.addColorStop(1.0, 'rgba(125, 211, 252, 0.0)');
    ctx.fillStyle = spec;
    ctx.beginPath();
    ctx.arc(22, 20, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle lower-right caustic bounce dot
    const bounce = ctx.createRadialGradient(41, 44, 0.5, 41, 44, 5.5);
    bounce.addColorStop(0.0, 'rgba(125, 211, 252, 0.40)');
    bounce.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = bounce;
    ctx.beginPath();
    ctx.arc(41, 44, 5.5, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return trackTex(tex);
  }

  function createHeroBubbles() {
    const geo = trackGeo(new THREE.BufferGeometry());
    const positions = new Float32Array(bubbleCount * 3);
    const sizes = new Float32Array(bubbleCount);
    const speeds = new Float32Array(bubbleCount);
    const phases = new Float32Array(bubbleCount);

    for (let i = 0; i < bubbleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = -10 + Math.random() * 20;
      positions[i * 3 + 2] = -13 + Math.random() * 14;
      sizes[i] = i < bubbleCount * 0.28
        ? 11 + Math.random() * 9    // soft medium bubbles
        : 4.5 + Math.random() * 5.5; // delicate micro-bubbles
      speeds[i] = 0.42 + Math.random() * 0.68;
      phases[i] = Math.random() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const bubbleTex = createBubbleSpriteTexture();
    bubbleMat = trackMat(new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: lockedScale },
        uSprite: { value: bubbleTex }
      },
      vertexShader: /* glsl */ `
        precision mediump float;
        attribute float aSize;
        attribute float aSpeed;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;

        void main() {
          vec3 p = position;
          // 100% GPU ascent & natural sinusoidal wobble (zero CPU matrix loop)
          p.y = mod(p.y + uTime * aSpeed + 10.0, 20.0) - 10.0;
          p.x += sin(uTime * (0.75 + aSpeed * 0.45) + aPhase) * 0.38;

          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          float dist = max(-mvPos.z, 2.2);
          float fog = exp(-dist * 0.068);
          float edgeFade = smoothstep(-10.0, -7.8, p.y) * smoothstep(10.0, 7.6, p.y);
          vAlpha = fog * edgeFade * 0.72;

          gl_PointSize = clamp(aSize * (16.0 / dist) * uPixelRatio, 5.0, 44.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;
        uniform sampler2D uSprite;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(uSprite, gl_PointCoord);
          if (tex.a < 0.01) discard;
          gl_FragColor = vec4(tex.rgb, tex.a * vAlpha);
        }
      `
    }));

    const points = new THREE.Points(geo, bubbleMat);
    points.frustumCulled = false;
    heroGroup.add(points);
  }

  /* ========================================================================
     SCROLL CULLING (ZERO setSize / setPixelRatio during scroll!)
     ======================================================================== */
  function updateHeroCulling(activeScrollY) {
    const heroH = heroStage ? Math.max(heroStage.offsetHeight, 1) : Math.max(window.innerHeight, 1);
    const sy = typeof activeScrollY === 'number' ? activeScrollY : (window.scrollY || 0);
    heroProgress = Math.max(0, sy / heroH);

    if (heroGroup) {
      heroGroup.position.y = heroProgress * 11.8;
      heroGroup.visible = isHeroVisible && heroProgress < 0.88;
    }
  }

  function renderOnce(activeScrollY) {
    if (!renderer || !scene || !camera || destroyed) return;

    const sy = typeof activeScrollY === 'number' ? activeScrollY : (window.scrollY || 0);
    scrollDepth += (targetScrollDepth - scrollDepth) * 0.14;
    mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * 0.06;
    mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * 0.06;

    camera.position.x = mouseSmooth.x * 0.50 + Math.sin(elapsed * 0.19) * 0.18;
    camera.position.y = 1.1 + Math.cos(elapsed * 0.15) * 0.14;
    camera.lookAt(mouseSmooth.x * 0.18, 0, -12);
    camera.updateMatrixWorld();

    if (backdropMat) {
      backdropMat.uniforms.uTime.value = elapsed;
      backdropMat.uniforms.uDepth.value = scrollDepth;
      backdropMat.uniforms.uMouseX.value = mouseSmooth.x;
    }
    if (snowMat) {
      snowMat.uniforms.uTime.value = elapsed;
      snowMat.uniforms.uDepth.value = scrollDepth;
    }
    if (bubbleMat && heroGroup && heroGroup.visible) {
      bubbleMat.uniforms.uTime.value = elapsed;
    }

    updateHeroCulling(sy);
    if (capBubbles) {
      capBubbles.syncAndUpdate(lastDt, elapsed, scrollDepth, camera, mouseSmooth, isLowMotion, isReducedMotion, sy);
    }
    renderer.render(scene, camera);
  }

  function tick(nowMs) {
    if (!shouldAnimate()) {
      rafId = null;
      return;
    }
    rafId = window.requestAnimationFrame(tick);

    if (!lastFrameMs) lastFrameMs = nowMs;
    const rawDt = Math.min((nowMs - lastFrameMs) / 1000, 0.12);
    lastFrameMs = nowMs;

    // Frame-rate-independent exponential desktop wheel smoothing
    if (isWheelSmoothing) {
      const wDt = Math.min(rawDt, 0.05);
      currentScrollY += (targetScrollY - currentScrollY) * (1 - Math.exp(-wDt * 12.0));
      if (Math.abs(targetScrollY - currentScrollY) < 0.35) {
        currentScrollY = targetScrollY;
        isWheelSmoothing = false;
        document.documentElement.style.scrollBehavior = '';
      }
      lastProgrammaticScrollY = currentScrollY;
      window.scrollTo(0, currentScrollY);
    }

    const activeScrollY = isWheelSmoothing ? currentScrollY : (window.scrollY || 0);
    if (cachedMaxScroll > 0) {
      targetScrollDepth = Math.max(0, Math.min(1, activeScrollY / cachedMaxScroll));
    }

    // Steady native 60 FPS inside Section 01 (or during active wheel glide); throttled elsewhere
    const bubblesActive = Boolean(capBubbles && capBubbles.isVisible());
    const runNative60 = bubblesActive || isWheelSmoothing;
    const interval = runNative60
      ? 0
      : ((isHeroVisible && heroProgress < 0.88) ? HERO_FPS_INTERVAL : DEEP_FPS_INTERVAL);

    accumulator += rawDt;
    // Early return on throttled frames: NEVER clear buffer when skipping a frame
    if (interval > 0 && accumulator < interval) return;

    const dt = runNative60 ? Math.min(rawDt, 0.05) : Math.min(accumulator, 0.085);
    accumulator = 0;
    lastDt = dt;
    elapsed += dt;

    if (pelagic) {
      pelagic.update(dt, elapsed, scrollDepth);
    }
    renderOnce(activeScrollY);
  }

  function startLoop() {
    if (rafId !== null || !shouldAnimate()) return;
    lastFrameMs = 0;
    accumulator = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function syncLoopState() {
    canvas.style.opacity = isLowMotion ? '0' : '1';
    if (shouldAnimate()) startLoop();
    else stopLoop();
  }

  /* Resize strictly on debounced window.resize (200ms) — NEVER on scroll */
  function handleResize() {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      resizeTimer = null;
      if (!renderer || !camera || destroyed) return;
      applyLockedSize();
      if (!isLowMotion) renderOnce();
    }, 200);
  }

  function handlePointerMove(e) {
    const active = isHeroVisible || (capBubbles && capBubbles.isVisible());
    if (!active || isLowMotion || document.hidden) return;
    const now = performance.now();
    if (now - lastPointerMs < 40) return;
    lastPointerMs = now;
    mouseTarget.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    mouseTarget.y = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
  }

  function cancelWheelSmoothing() {
    if (isWheelSmoothing) {
      isWheelSmoothing = false;
      document.documentElement.style.scrollBehavior = '';
    }
    currentScrollY = window.scrollY || 0;
    targetScrollY = currentScrollY;
    lastProgrammaticScrollY = currentScrollY;
  }

  function hasScrollableAncestor(target, deltaY) {
    let el = target && target.nodeType === 1 ? target : null;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.scrollHeight > el.clientHeight + 2) {
        const oy = window.getComputedStyle(el).overflowY;
        if (oy === 'auto' || oy === 'scroll') {
          if ((deltaY < 0 && el.scrollTop > 0) || (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight)) {
            return true;
          }
        }
      }
      el = el.parentElement;
    }
    return false;
  }

  function handleWheel(e) {
    if (destroyed || isLowMotion || isReducedMotion || document.hidden) return;
    if (!finePointerQuery.matches || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    if (e.target && e.target.closest && e.target.closest('#footprint-leaflet-map, .leaflet-container')) return;
    let dy = e.deltaY;
    if (dy === 0) return;
    if (e.deltaMode === 1) dy *= 36;
    else if (e.deltaMode === 2) dy *= window.innerHeight * 0.85;
    if (hasScrollableAncestor(e.target, dy)) return;

    e.preventDefault();
    if (!isWheelSmoothing) {
      refreshMaxScroll();
      currentScrollY = window.scrollY || 0;
      targetScrollY = currentScrollY;
      lastProgrammaticScrollY = currentScrollY;
      document.documentElement.style.scrollBehavior = 'auto';
      isWheelSmoothing = true;
    }
    targetScrollY = Math.max(0, Math.min(cachedMaxScroll, targetScrollY + dy));
    startLoop();
  }

  function handleExternalScroll() {
    if (!isWheelSmoothing) return;
    if (Math.abs((window.scrollY || 0) - lastProgrammaticScrollY) > 2.5) {
      cancelWheelSmoothing();
    }
  }

  function handleKeyCancel(e) {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'PageDown' || k === 'PageUp' || k === 'Home' || k === 'End' || k === ' ' || k === 'Enter') {
      cancelWheelSmoothing();
    }
  }

  function handlePointerCancel(e) {
    if (
      e.pointerType === 'touch' ||
      e.button === 1 ||
      e.clientX >= document.documentElement.clientWidth ||
      (e.target && e.target.closest && e.target.closest('a[href^="#"], #press-start-btn, #choose-next-pin-btn'))
    ) {
      cancelWheelSmoothing();
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) cancelWheelSmoothing();
    syncLoopState();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancelWheelSmoothing();
    stopLoop();
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
      resizeTimer = null;
    }
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('wheel', handleWheel);
    window.removeEventListener('scroll', handleExternalScroll);
    window.removeEventListener('keydown', handleKeyCancel);
    window.removeEventListener('pointerdown', handlePointerCancel);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    if (pelagic) {
      pelagic.dispose();
      pelagic = null;
    }
    if (capBubbles) {
      capBubbles.dispose();
      capBubbles = null;
    }
    for (let i = 0; i < ownedGeometries.length; i += 1) ownedGeometries[i].dispose();
    for (let i = 0; i < ownedMaterials.length; i += 1) ownedMaterials[i].dispose();
    for (let i = 0; i < ownedTextures.length; i += 1) ownedTextures[i].dispose();
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
  }

  function init() {
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: false,
        powerPreference: 'low-power',
        antialias: false,
        stencil: false,
        preserveDrawingBuffer: false
      });
      renderer.setClearColor(CLEAR_HEX, 1);

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(CLEAR_HEX, 0.036);
      camera = new THREE.PerspectiveCamera(56, Math.max(window.innerWidth, 1) / Math.max(window.innerHeight, 1), 0.1, 60);
      camera.position.set(0, 1.1, 6);

      heroGroup = new THREE.Group();
      scene.add(heroGroup);

      createBackdrop();
      createMarineSnow();
      pelagic = createPelagicLife(THREE);
      scene.add(pelagic.group);
      capBubbles = createCapabilityBubbles(THREE);
      scene.add(capBubbles.group);
      createHeroBubbles();

      // Lock framebuffer resolution ONCE on init
      applyLockedSize();
      pelagic.update(0, 0, scrollDepth);

      if (heroStage && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver(function (entries) {
          isHeroVisible = entries[0].isIntersecting;
          updateHeroCulling();
        }, { threshold: 0.01 });
        observer.observe(heroStage);
      }

      window.addEventListener('resize', handleResize, { passive: true });
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('wheel', handleWheel, { passive: false });
      window.addEventListener('scroll', handleExternalScroll, { passive: true });
      window.addEventListener('keydown', handleKeyCancel, { passive: true });
      window.addEventListener('pointerdown', handlePointerCancel, { passive: true });
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('pagehide', destroy, { once: true });
      canvas.addEventListener('webglcontextlost', function (ev) {
        ev.preventDefault();
        cancelWheelSmoothing();
        stopLoop();
        document.body.classList.add('eco-bubble-fallback');
        if (capBubbles) capBubbles.resetTransforms();
      });

      if (!isLowMotion) renderOnce(window.scrollY);
      syncLoopState();

      window.AbyssalOcean3D = {
        setScrollDepth: function (d) {
          if (!isWheelSmoothing) {
            targetScrollDepth = Math.max(0, Math.min(1, Number(d) || 0));
          }
          updateHeroCulling(isWheelSmoothing ? currentScrollY : window.scrollY);
          if (isReducedMotion && !isLowMotion && !document.hidden) {
            scrollDepth = targetScrollDepth;
            renderOnce(window.scrollY);
          }
        },
        setReducedMotion: function (flag) {
          isReducedMotion = Boolean(flag);
          if (isReducedMotion) cancelWheelSmoothing();
          syncLoopState();
          if (isReducedMotion && !isLowMotion) renderOnce(window.scrollY);
        },
        setLowMotion: function (flag) {
          isLowMotion = Boolean(flag);
          document.body.classList.toggle('eco-bubble-fallback', isLowMotion);
          if (isLowMotion) {
            cancelWheelSmoothing();
            if (capBubbles) capBubbles.resetTransforms();
          }
          syncLoopState();
          if (!isLowMotion) renderOnce(window.scrollY);
        },
        refreshCapabilityBubbles: function () {
          refreshMaxScroll();
          if (capBubbles) {
            capBubbles.refreshLayout();
            if (!isLowMotion && !document.hidden) renderOnce(isWheelSmoothing ? currentScrollY : window.scrollY);
          }
        },
        destroy: destroy
      };
    } catch (err) {
      canvas.style.opacity = '0';
      document.body.classList.add('eco-bubble-fallback');
      window.AbyssalOcean3D = fallbackApi;
    }
  }

  init();
}
