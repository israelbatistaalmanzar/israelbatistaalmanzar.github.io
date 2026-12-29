/**
 * SeabedFooter — Moody Photorealistic Benthic Matte Painting (Single-Pass, 0% Idle CPU)
 *  - Rendered ONCE lazily via IntersectionObserver when approaching #seabed-footer.
 *  - Zero continuous requestAnimationFrame loop, < 3.5 MB RAM.
 *  - Per-pixel 3D normal-lit silty sand dunes, basaltic ledges & exponential
 *    Beer-Lambert fog fading seamlessly into #050C1A above and #040913 below.
 *  - Solid beveled cast-iron Admiralty anchor with FBM pitting, oxidized patina,
 *    irregular micro-encrustation bumps (no polka dots or hollow triangles),
 *    deep contact AO, displaced burial drift, wispy silt plume & alternating chain.
 *  - 4-tier craggy stepped basalt/limestone reef outcrop with clipped mineral grain,
 *    dense feathery reticulated Gorgonian sea fans (no floating dots), and varied
 *    asymmetric branching stony coral colonies rooted into rocky crevices.
 */
(function () {
  'use strict';

  function makeRng(seedStart) {
    let s = seedStart >>> 0;
    return function next() {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /* ========================================================================
     1. PRECOMPUTED 256x256 VALUE NOISE + FBM / RIDGED-FBM
     ======================================================================== */
  function createNoise(seed) {
    const rng = makeRng(seed);
    const SIZE = 256;
    const table = new Float32Array(SIZE * SIZE);
    for (let i = 0; i < table.length; i += 1) table[i] = rng();

    function vnoise(x, y) {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const xf = x - xi;
      const yf = y - yi;
      const u = xf * xf * (3 - 2 * xf);
      const v = yf * yf * (3 - 2 * yf);
      const x0 = xi & 255;
      const x1 = (xi + 1) & 255;
      const y0 = (yi & 255) << 8;
      const y1 = ((yi + 1) & 255) << 8;
      const a = table[y0 + x0];
      const b = table[y0 + x1];
      const c = table[y1 + x0];
      const d = table[y1 + x1];
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }

    function fbm(x, y) {
      let sum = 0;
      let amp = 0.52;
      let freq = 1;
      for (let o = 0; o < 4; o += 1) {
        sum += vnoise(x * freq, y * freq) * amp;
        freq *= 2.04;
        amp *= 0.48;
      }
      return sum;
    }

    function ridgedFbm(x, y) {
      let sum = 0;
      let amp = 0.55;
      let freq = 1;
      for (let o = 0; o < 4; o += 1) {
        const n = 1 - Math.abs(vnoise(x * freq, y * freq) * 2 - 1);
        sum += n * n * amp;
        freq *= 2.12;
        amp *= 0.47;
      }
      return sum;
    }

    return { vnoise: vnoise, fbm: fbm, ridgedFbm: ridgedFbm };
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smoothstep(e0, e1, x) {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* ========================================================================
     2. PER-PIXEL 3D NORMAL-LIT BATHYMETRIC SEAFLOOR (720x220 -> 1440x440)
     ======================================================================== */
  function buildTerrainCanvas(noise) {
    const TW = 720;
    const TH = 220;
    const off = document.createElement('canvas');
    off.width = TW;
    off.height = TH;
    const octx = off.getContext('2d');
    const img = octx.createImageData(TW, TH);
    const data = img.data;

    function sampleHeight(u, depth) {
      const dune = noise.fbm(u * 6.5 + 1.3, depth * 5.2 + 0.7) * 0.58
                 + noise.fbm(u * 14.0 - 2.1, depth * 9.5 + 3.4) * 0.22;
      const mx = (u - 0.365) / 0.14;
      const my = (depth - 0.46) / 0.22;
      const mound = Math.exp(-(mx * mx + my * my)) * 0.44;

      const rightMask = smoothstep(0.60, 0.82, u) * smoothstep(0.08, 0.44, depth);
      const rightRock = rightMask * noise.ridgedFbm(u * 10.5 + 4.2, depth * 8.4 + 1.1) * 1.24;

      const leftMask = smoothstep(0.20, 0.02, u) * smoothstep(0.32, 0.72, depth);
      const leftRock = leftMask * noise.ridgedFbm(u * 8.2 + 7.5, depth * 6.4 + 2.8) * 0.92;

      return {
        h: dune * 0.62 + mound + rightRock + leftRock,
        rock: clamp01(rightMask * 0.88 + leftMask * 0.85)
      };
    }

    const lx = -0.44;
    const ly = 0.80;
    const lz = 0.41;

    for (let y = 0; y < TH; y += 1) {
      const v = y / (TH - 1);
      const fullY = v * 440;
      const topAlpha = smoothstep(18, 128, fullY);
      const botBlend = smoothstep(374, 438, fullY);

      for (let x = 0; x < TW; x += 1) {
        const u = x / (TW - 1);

        const coneA = Math.exp(-Math.pow((u - 0.34 + (v - 0.5) * 0.14) / 0.16, 2)) * (1 - v * 0.45);
        const coneB = Math.exp(-Math.pow((u - 0.78 + (v - 0.5) * 0.10) / 0.15, 2)) * (1 - v * 0.52);
        const lightCone = (coneA * 0.85 + coneB * 0.58) * smoothstep(0.05, 0.42, v);

        const ridgeY = 178 + (noise.fbm(u * 4.8 + 0.3, 1.4) - 0.5) * 44
                     - smoothstep(0.62, 0.92, u) * 24
                     - smoothstep(0.22, 0.0, u) * 14;
        const floorY = 204 + (noise.fbm(u * 5.6 + 2.7, 3.1) - 0.5) * 22
                     - smoothstep(0.62, 0.90, u) * 18;

        let r = 5 + lightCone * 13;
        let g = 12 + lightCone * 26;
        let b = 26 + lightCone * 42;
        let a = topAlpha;

        if (fullY >= ridgeY && fullY < floorY) {
          const rt = (fullY - ridgeY) / Math.max(1, floorY - ridgeY);
          const rn = noise.ridgedFbm(u * 12, v * 8);
          const rr = 6 + rn * 7;
          const rg = 16 + rn * 15;
          const rb = 33 + rn * 24;
          const ridgeMix = smoothstep(0, 0.35, rt) * 0.42;
          r = mix(r, rr, ridgeMix);
          g = mix(g, rg, ridgeMix);
          b = mix(b, rb, ridgeMix);
          a = Math.max(a, 0.62);
        }

        if (fullY >= floorY) {
          const depth = clamp01((fullY - floorY) / (440 - floorY));
          const eps = 0.0045;
          const sC = sampleHeight(u, depth);
          const sR = sampleHeight(u + eps, depth);
          const sD = sampleHeight(u, Math.min(1, depth + eps * 1.4));

          const dx = (sC.h - sR.h) * (sC.rock > 0.35 ? 3.8 : 2.3);
          const dz = (sC.h - sD.h) * (sC.rock > 0.35 ? 3.2 : 2.0);
          const invLen = 1 / Math.sqrt(dx * dx + 1 + dz * dz);
          const nx = dx * invLen;
          const ny = invLen;
          const nz = dz * invLen;

          const ndl = clamp01(nx * lx + ny * ly + nz * lz);
          const wrapLight = Math.pow(ndl * 0.85 + 0.15, 1.35);
          const grain = (noise.vnoise(x * 0.72, y * 0.72) - 0.5) * (0.14 + depth * 0.14);

          const siltR = mix(3, 14, wrapLight) + grain * 14;
          const siltG = mix(8, 34, wrapLight) + grain * 20;
          const siltB = mix(18, 59, wrapLight) + grain * 28;

          const rockR = mix(2, 22, wrapLight * wrapLight) + grain * 18;
          const rockG = mix(6, 44, wrapLight * wrapLight) + grain * 24;
          const rockB = mix(14, 70, wrapLight * wrapLight) + grain * 32;

          let tr = mix(siltR, rockR, sC.rock);
          let tg = mix(siltG, rockG, sC.rock);
          let tb = mix(siltB, rockB, sC.rock);

          const rimSpec = Math.pow(clamp01(ny), 3.0) * lightCone;
          tr += rimSpec * 10;
          tg += rimSpec * 26;
          tb += rimSpec * 44;

          const fog = Math.exp(-depth * 3.15);
          r = mix(tr, 5 + lightCone * 11, fog * 0.92);
          g = mix(tg, 12 + lightCone * 22, fog * 0.92);
          b = mix(tb, 26 + lightCone * 36, fog * 0.92);
          a = Math.max(a, smoothstep(0, 0.08, depth));
        }

        if (botBlend > 0) {
          r = mix(r, 4, botBlend);
          g = mix(g, 9, botBlend);
          b = mix(b, 19, botBlend);
        }

        const idx = (y * TW + x) * 4;
        data[idx] = clamp01(r / 255) * 255;
        data[idx + 1] = clamp01(g / 255) * 255;
        data[idx + 2] = clamp01(b / 255) * 255;
        data[idx + 3] = clamp01(a) * 255;
      }
    }

    octx.putImageData(img, 0, 0);
    return off;
  }

  /* ========================================================================
     3. PROCEDURAL 128x128 PITTED IRON & MINERAL STONE TEXTURES
     ======================================================================== */
  function buildPittedIronPattern(noise) {
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(S, S);
    const d = img.data;
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const n = noise.fbm(x * 0.14, y * 0.14);
        const fine = noise.vnoise(x * 0.58, y * 0.58);
        const streak = noise.fbm(x * 0.28 + 3.4, y * 0.07);
        const pit = n * 0.55 + fine * 0.28 + streak * 0.17;
        const patina = smoothstep(0.54, 0.86, noise.fbm(x * 0.10 + 7.2, y * 0.10 + 3.1));
        const idx = (y * S + x) * 4;
        d[idx] = mix(8 + pit * 44, 72, patina * 0.36);
        d[idx + 1] = mix(18 + pit * 58, 56, patina * 0.36);
        d[idx + 2] = mix(34 + pit * 74, 48, patina * 0.30);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function buildStoneGrainPattern(noise) {
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(S, S);
    const d = img.data;
    for (let y = 0; y < S; y += 1) {
      for (let x = 0; x < S; x += 1) {
        const strata = noise.fbm(x * 0.06, y * 0.22);
        const crag = noise.ridgedFbm(x * 0.11 + 5.1, y * 0.11 + 2.7);
        const grit = noise.vnoise(x * 0.65, y * 0.65);
        const v = strata * 0.35 + crag * 0.40 + grit * 0.25;
        const idx = (y * S + x) * 4;
        d[idx] = 6 + v * 36;
        d[idx + 1] = 14 + v * 48;
        d[idx + 2] = 26 + v * 66;
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function drawAO(ctx, x, y, rx, ry, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    g.addColorStop(0.0, 'rgba(1, 3, 8, ' + alpha + ')');
    g.addColorStop(0.58, 'rgba(2, 5, 14, ' + (alpha * 0.52).toFixed(3) + ')');
    g.addColorStop(1.0, 'rgba(2, 5, 14, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlume(ctx, px, py, rx, ry, alpha) {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, ry / rx);
    const pg = ctx.createRadialGradient(0, 0, rx * 0.06, 0, 0, rx);
    pg.addColorStop(0.0, 'rgba(82, 122, 158, ' + alpha + ')');
    pg.addColorStop(0.55, 'rgba(58, 92, 126, ' + (alpha * 0.45).toFixed(3) + ')');
    pg.addColorStop(1.0, 'rgba(32, 58, 88, 0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* Irregular multi-point marine encrustation relief bump (never circular polka dots) */
  function drawEncrustationBump(ctx, rng, cx, cy, rx, ry) {
    const pts = 7;
    ctx.beginPath();
    for (let i = 0; i < pts; i += 1) {
      const ang = (i / pts) * Math.PI * 2;
      const rad = 0.68 + rng() * 0.48;
      const px = cx + Math.cos(ang) * rx * rad;
      const py = cy + Math.sin(ang) * ry * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = rng() > 0.5 ? 'rgba(20, 34, 48, 0.72)' : 'rgba(28, 36, 44, 0.65)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  /* ========================================================================
     4. SOLID BEVELED CAST-IRON ADMIRALTY ANCHOR & ALTERNATING CHAIN
     ======================================================================== */
  function paintSolidMetal(ctx, ironTex, pathFn, gx0, gy0, gx1, gy1, c0, c1, c2, detailFn) {
    ctx.save();
    pathFn();
    const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    g.addColorStop(0.0, c0);
    g.addColorStop(0.45, c1);
    g.addColorStop(1.0, c2);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.28;
    ctx.drawImage(
      ironTex,
      Math.min(gx0, gx1) - 24,
      Math.min(gy0, gy1) - 24,
      Math.max(120, Math.abs(gx1 - gx0) + 120),
      Math.max(120, Math.abs(gy1 - gy0) + 120)
    );
    ctx.restore();

    if (detailFn) detailFn();
    ctx.restore();
  }

  function drawSolidBeveledFluke(ctx, ironTex, rng, side) {
    // Solid thick cast-iron edge shadow underneath spade
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(side * 96, 26);
    ctx.quadraticCurveTo(side * 124, 34, side * 144, 38);
    ctx.quadraticCurveTo(side * 140, 2, side * 126, -24);
    ctx.lineTo(side * 116, -28);
    ctx.quadraticCurveTo(side * 94, -6, side * 72, 10);
    ctx.quadraticCurveTo(side * 82, 22, side * 96, 26);
    ctx.closePath();
    ctx.fillStyle = '#060E1B';
    ctx.fill();
    ctx.restore();

    // Bevel Face A: upper lit forged plane
    paintSolidMetal(
      ctx,
      ironTex,
      function () {
        ctx.beginPath();
        ctx.moveTo(side * 120, -28);   // forged palm tip
        ctx.quadraticCurveTo(side * 92, -6, side * 70, 9);
        ctx.quadraticCurveTo(side * 86, 20, side * 102, 25);
        ctx.quadraticCurveTo(side * 112, 0, side * 120, -28);
        ctx.closePath();
      },
      side * 70, -26, side * 120, 24,
      side < 0 ? '#243B55' : '#182A42',
      side < 0 ? '#132238' : '#0E1B2D',
      '#091322',
      function () {
        // Hairline cyan Fresnel specular ONLY on upward-facing ridge
        ctx.strokeStyle = side < 0 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(side * 120, -28);
        ctx.quadraticCurveTo(side * 92, -6, side * 70, 9);
        ctx.stroke();
      }
    );

    // Bevel Face B: lower shadowed forged plane
    paintSolidMetal(
      ctx,
      ironTex,
      function () {
        ctx.beginPath();
        ctx.moveTo(side * 120, -28);   // palm tip
        ctx.quadraticCurveTo(side * 136, 4, side * 141, 34);
        ctx.quadraticCurveTo(side * 120, 30, side * 102, 25);
        ctx.quadraticCurveTo(side * 112, 0, side * 120, -28);
        ctx.closePath();
      },
      side * 102, -26, side * 141, 34,
      side < 0 ? '#122136' : '#0C1728',
      '#08101E',
      '#050B16',
      function () {
        // Subtle solid center spine ridge separating bevel faces
        ctx.strokeStyle = side < 0 ? 'rgba(56, 189, 248, 0.20)' : 'rgba(56, 189, 248, 0.10)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(side * 120, -27);
        ctx.quadraticCurveTo(side * 112, 0, side * 102, 24);
        ctx.stroke();
        drawEncrustationBump(ctx, rng, side * 108, 12, 5.5, 3.2);
      }
    );
  }

  function drawAnchorAndChain(ctx, ironTex, rng) {
    // 15 alternating foreshortened stud-link chain links rising into abyssal fog
    const chainPts = [
      [392, 174], [380, 194], [368, 214], [356, 236], [344, 256],
      [326, 258], [306, 242], [288, 218], [272, 190], [256, 160],
      [242, 130], [228, 98],  [215, 68],  [204, 38],  [195, 10]
    ];
    for (let i = chainPts.length - 1; i >= 0; i -= 1) {
      const [cx, cy] = chainPts[i];
      const next = chainPts[Math.max(0, i - 1)];
      const prev = chainPts[Math.min(chainPts.length - 1, i + 1)];
      const ang = Math.atan2(prev[1] - next[1], prev[0] - next[0]);
      // Smooth exponential depth-fog extinction rising into the abyss
      const fogFade = i < 6 ? 1.0 : Math.exp(-(i - 5) * 0.29);
      const isFront = i % 2 === 0;

      ctx.save();
      ctx.globalAlpha = fogFade;
      ctx.translate(cx, cy);
      ctx.rotate(ang);

      if (cy > 232) drawAO(ctx, 0, 10, 18, 6, 0.68);

      if (isFront) {
        // Front-facing solid forged stud-link oval with inner dark cavity
        const lg = ctx.createLinearGradient(-12, -8, 12, 8);
        lg.addColorStop(0, '#1F324B');
        lg.addColorStop(0.5, '#0F1C2E');
        lg.addColorStop(1, '#060C16');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 6.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 13.5, 7.6, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Dark central stud bar
        ctx.strokeStyle = '#0B1526';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, -5.8);
        ctx.lineTo(0, 5.8);
        ctx.stroke();

        // Subtle metallic top glint
        ctx.strokeStyle = 'rgba(56, 189, 248, ' + (0.26 * fogFade).toFixed(3) + ')';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.ellipse(0, -0.5, 13.5, 7.6, 0, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      } else {
        // Edge-on side-profile solid metallic bar
        const bg = ctx.createLinearGradient(0, -3.5, 0, 3.5);
        bg.addColorStop(0, '#22364F');
        bg.addColorStop(0.45, '#101C2E');
        bg.addColorStop(1, '#050B16');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(-12.5, -3.4, 25, 6.8, 3.4);
        ctx.fill();

        ctx.strokeStyle = 'rgba(56, 189, 248, ' + (0.22 * fogFade).toFixed(3) + ')';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-9, -3.0);
        ctx.lineTo(9, -3.0);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Deep benthic contact ambient occlusion beneath anchor & buried pocket
    drawAO(ctx, 492, 346, 224, 44, 0.94);
    drawAO(ctx, 578, 358, 122, 28, 0.88);
    drawAO(ctx, 412, 328, 96, 24, 0.72);

    ctx.save();
    ctx.translate(468, 268);
    ctx.rotate(-28 * Math.PI / 180);

    // Anchor ring & shackle
    ctx.save();
    const ringG = ctx.createLinearGradient(-26, -166, 26, -112);
    ringG.addColorStop(0, '#243B55');
    ringG.addColorStop(0.48, '#101D2F');
    ringG.addColorStop(1, '#050B16');
    ctx.strokeStyle = ringG;
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.arc(0, -138, 25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -138, 30.2, Math.PI * 1.12, Math.PI * 1.84);
    ctx.stroke();
    ctx.restore();

    // Heavy iron-collared stock cross-bar + rounded forged end balls
    paintSolidMetal(
      ctx,
      ironTex,
      function () { ctx.beginPath(); ctx.roundRect(-124, -96, 248, 21, 9); },
      -124, -96, -124, -75,
      '#243B55', '#132238', '#050B16',
      function () {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.26)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-114, -95.5);
        ctx.lineTo(114, -95.5);
        ctx.stroke();
        drawEncrustationBump(ctx, rng, -54, -84, 9, 4.2);
        drawEncrustationBump(ctx, rng, 68, -86, 8, 3.8);
      }
    );
    [-130, 130].forEach(function (bx) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, -85.5, 16, 0, Math.PI * 2);
      const bg = ctx.createRadialGradient(bx - 5, -91, 2, bx, -85.5, 16.5);
      bg.addColorStop(0, '#243B55');
      bg.addColorStop(0.56, '#0F1C2E');
      bg.addColorStop(1, '#050B16');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(bx, -85.5, 15.5, Math.PI * 1.15, Math.PI * 1.80);
      ctx.stroke();
      ctx.restore();
    });

    // Tapered forged iron shank with crown throat
    paintSolidMetal(
      ctx,
      ironTex,
      function () {
        ctx.beginPath();
        ctx.moveTo(-13.5, -122);
        ctx.lineTo(13.5, -122);
        ctx.quadraticCurveTo(15.5, -24, 24.5, 72);
        ctx.quadraticCurveTo(10, 97, 0, 99);
        ctx.quadraticCurveTo(-10, 97, -24.5, 72);
        ctx.quadraticCurveTo(-15.5, -24, -13.5, -122);
        ctx.closePath();
      },
      -24, -40, 24, 40,
      '#243B55', '#132238', '#050B16',
      function () {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-13.2, -108);
        ctx.quadraticCurveTo(-15, -24, -23, 66);
        ctx.stroke();
        // Collar band
        ctx.fillStyle = '#16273E';
        ctx.beginPath();
        ctx.roundRect(-21, -108, 42, 16, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-18, -107.5);
        ctx.lineTo(18, -107.5);
        ctx.stroke();
        drawEncrustationBump(ctx, rng, -8, 46, 6.5, 4.5);
        drawEncrustationBump(ctx, rng, 6, 78, 8.2, 4.6);
      }
    );

    // Sweeping thick forged arms & crown
    paintSolidMetal(
      ctx,
      ironTex,
      function () {
        ctx.beginPath();
        ctx.moveTo(-116, 20);
        ctx.bezierCurveTo(-100, 94, -52, 116, 0, 116);
        ctx.bezierCurveTo(52, 116, 100, 94, 116, 20);
        ctx.lineTo(88, 16);
        ctx.bezierCurveTo(76, 66, 40, 86, 0, 86);
        ctx.bezierCurveTo(-40, 86, -76, 66, -88, 16);
        ctx.closePath();
      },
      -116, 16, 116, 116,
      '#243B55', '#132238', '#050B16',
      function () {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.26)';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(-88, 16);
        ctx.bezierCurveTo(-76, 66, -40, 86, 0, 86);
        ctx.bezierCurveTo(36, 86, 62, 72, 78, 42);
        ctx.stroke();
        drawEncrustationBump(ctx, rng, -48, 82, 8.5, 4.2);
        drawEncrustationBump(ctx, rng, 42, 84, 7.5, 4.0);
      }
    );

    // Solid beveled cast-iron spade flukes (fixes hollow triangle outline!)
    drawSolidBeveledFluke(ctx, ironTex, rng, -1);
    drawSolidBeveledFluke(ctx, ironTex, rng, 1);

    ctx.restore();

    // Displaced dark foreground sand drift hugging buried crown & right fluke
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(378, 378);
    ctx.bezierCurveTo(446, 326, 548, 312, 646, 338);
    ctx.bezierCurveTo(702, 354, 738, 386, 756, 408);
    ctx.lineTo(358, 412);
    ctx.closePath();
    const driftG = ctx.createLinearGradient(540, 314, 540, 412);
    driftG.addColorStop(0.0, 'rgba(10, 24, 42, 0.94)');
    driftG.addColorStop(0.45, 'rgba(4, 10, 22, 0.98)');
    driftG.addColorStop(1.0, 'rgba(4, 9, 19, 1)');
    ctx.fillStyle = driftG;
    ctx.fill();
    ctx.restore();

    // Soft wispy translucent silt plume drifting from impact pocket
    const puffs = [
      [548, 332, 118, 38, 0.068],
      [602, 344, 96, 30, 0.056],
      [486, 342, 104, 32, 0.052],
      [524, 312, 82, 26, 0.045],
      [648, 348, 86, 26, 0.042],
      [452, 328, 72, 24, 0.036]
    ];
    puffs.forEach(function (p) { drawPlume(ctx, p[0], p[1], p[2], p[3], p[4]); });

    ctx.save();
    for (let i = 0; i < 42; i += 1) {
      const mx = 408 + rng() * 265;
      const my = 262 + rng() * 94;
      const mr = 0.5 + rng() * 1.1;
      ctx.fillStyle = 'rgba(125, 175, 212, ' + (0.04 + rng() * 0.10).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ========================================================================
     5. CRAGGY 4-TIER REEF OUTCROP, FEATHERY GORGONIANS & ASYMMETRIC CORALS
     ======================================================================== */
  function drawCraggyLedge(ctx, stoneTex, noise, pts, topCol, botCol, rimAlpha, seedOff) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      if (i <= pts.length - 3) {
        const steps = 4;
        for (let s = 1; s <= steps; s += 1) {
          const t = s / steps;
          const mx = mix(x0, x1, t);
          const my = mix(y0, y1, t) + (noise.fbm(mx * 0.035 + seedOff, my * 0.035) - 0.5) * 14;
          ctx.lineTo(mx, my);
        }
      } else {
        ctx.lineTo(x1, y1);
      }
    }
    ctx.closePath();

    let minY = 440;
    let maxY = 0;
    for (let i = 0; i < pts.length; i += 1) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const g = ctx.createLinearGradient(0, minY, 0, maxY);
    g.addColorStop(0.0, topCol);
    g.addColorStop(0.42, botCol);
    g.addColorStop(1.0, '#040913');
    ctx.fillStyle = g;
    ctx.fill();

    // Clipped mineral stone grain texture
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.36;
    ctx.drawImage(stoneTex, 920, minY - 12, 520, Math.max(120, maxY - minY + 32));
    // Vertical geological fissures / crevices
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#010308';
    ctx.lineWidth = 1.6;
    for (let f = 0; f < 4; f += 1) {
      const fx = 980 + f * 96 + seedOff * 12;
      ctx.beginPath();
      ctx.moveTo(fx, minY + 14);
      ctx.lineTo(fx - 12, minY + 38);
      ctx.lineTo(fx + 6, minY + 68);
      ctx.stroke();
    }
    ctx.restore();

    // Soft top-down abyssal rim lighting strictly on upward-facing rock shelves
    ctx.strokeStyle = 'rgba(56, 189, 248, ' + rimAlpha + ')';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < Math.min(pts.length - 2, 6); i += 1) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      for (let s = 1; s <= 4; s += 1) {
        const t = s / 4;
        const mx = mix(x0, x1, t);
        const my = mix(y0, y1, t) + (noise.fbm(mx * 0.035 + seedOff, my * 0.035) - 0.5) * 14;
        ctx.lineTo(mx, my);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawTaperedFrond(ctx, x0, y0, cx, cy, x1, y1, w0, w1, color) {
    const steps = 8;
    const leftPts = [];
    const rightPts = [];
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const it = 1 - t;
      const px = it * it * x0 + 2 * it * t * cx + t * t * x1;
      const py = it * it * y0 + 2 * it * t * cy + t * t * y1;
      const tx = 2 * it * (cx - x0) + 2 * t * (x1 - cx);
      const ty = 2 * it * (cy - y0) + 2 * t * (y1 - cy);
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len;
      const ny = tx / len;
      const hw = mix(w0, w1, t) * 0.5;
      leftPts.push([px + nx * hw, py + ny * hw]);
      rightPts.push([px - nx * hw, py - ny * hw]);
    }
    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let i = 1; i < leftPts.length; i += 1) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
    for (let i = rightPts.length - 1; i >= 0; i -= 1) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  /* Dense feathery reticulated Gorgonian sea fan (ZERO floating dots!) */
  function paintReticulatedGorgonian(ctx, rng, baseX, baseY, height, leanAngle, pal) {
    drawAO(ctx, baseX, baseY + 8, 42, 13, 0.78);

    const segs = [];
    function grow(x, y, len, ang, w, depth, maxDepth) {
      const bend = (rng() - 0.45) * 0.28;
      const nx = x + Math.cos(ang) * len;
      const ny = y + Math.sin(ang) * len;
      const cx = (x + nx) * 0.5 + Math.cos(ang + Math.PI * 0.5) * len * bend;
      const cy = (y + ny) * 0.5 + Math.sin(ang + Math.PI * 0.5) * len * bend;
      const col = depth === 0 ? pal.base : depth <= 2 ? pal.mid : pal.edge;
      drawTaperedFrond(ctx, x, y, cx, cy, nx, ny, w, w * 0.64, col);
      segs.push([nx, ny, depth, ang]);

      if (depth >= maxDepth) return;
      const spread = 0.21 + rng() * 0.14;
      const scale = 0.75 + rng() * 0.08;
      grow(nx, ny, len * scale, ang - spread, w * 0.68, depth + 1, maxDepth);
      grow(nx, ny, len * scale, ang + spread, w * 0.68, depth + 1, maxDepth);
      if (depth === 1 && rng() > 0.35) {
        grow(nx, ny, len * 0.72, ang + (rng() - 0.5) * 0.16, w * 0.56, depth + 1, maxDepth);
      }
    }

    // Soft backlit translucent canopy behind fan lacework
    ctx.save();
    ctx.translate(baseX + Math.sin(leanAngle) * height * 0.4, baseY - height * 0.56);
    ctx.scale(1.12, 0.88);
    const hg = ctx.createRadialGradient(0, 0, height * 0.05, 0, 0, height * 0.72);
    hg.addColorStop(0.0, pal.glow);
    hg.addColorStop(0.65, pal.glowFade);
    hg.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 0, height * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    grow(baseX, baseY, height * 0.32, -Math.PI * 0.5 + leanAngle, 9.0, 0, 4);

    // Dense organic cross-lacework strictly connecting adjacent fronds (zero floating dots)
    ctx.save();
    for (let i = 0; i < segs.length; i += 1) {
      for (let j = i + 1; j < segs.length; j += 1) {
        const dx = segs[i][0] - segs[j][0];
        const dy = segs[i][1] - segs[j][1];
        const d = Math.hypot(dx, dy);
        if (d > 5 && d < 22) {
          ctx.strokeStyle = d < 13 ? pal.laceDense : pal.laceFine;
          ctx.lineWidth = d < 13 ? 1.0 : 0.7;
          ctx.beginPath();
          ctx.moveTo(segs[i][0], segs[i][1]);
          ctx.quadraticCurveTo(
            (segs[i][0] + segs[j][0]) * 0.5,
            (segs[i][1] + segs[j][1]) * 0.5 - 2.5,
            segs[j][0],
            segs[j][1]
          );
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // Subtle backlit translucent amber-ochre edge highlight along upper-left tips
    ctx.save();
    ctx.strokeStyle = pal.backlit;
    ctx.lineWidth = 1.05;
    for (let i = 0; i < segs.length; i += 1) {
      if (segs[i][2] >= 3 && segs[i][0] < baseX + 42) {
        const [sx, sy, , ang] = segs[i];
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang - 0.15) * 6, sy + Math.sin(ang - 0.15) * 6);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* Asymmetric multi-layered deep-water branching stony coral colony (NO radial tufts!) */
  function paintAsymmetricCoralColony(ctx, rng, bx, by, scale, stalks, lean, darkCol, midCol, hiCol) {
    drawAO(ctx, bx, by + 6 * scale, 26 * scale, 9 * scale, 0.80);
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(scale, scale);

    for (let s = 0; s < stalks; s += 1) {
      const spread = (s - (stalks - 1) * 0.5) * (9 + rng() * 6);
      const h = (26 + rng() * 34) * (s === Math.floor(stalks * 0.5) ? 1.18 : 0.85);
      const ang = -Math.PI * 0.5 + lean + (rng() - 0.5) * 0.52 + (spread * 0.012);
      const x0 = spread * 0.48;
      const y0 = rng() * 4;
      const ex = x0 + Math.cos(ang) * h;
      const ey = y0 + Math.sin(ang) * h;
      const cx = (x0 + ex) * 0.5 + (rng() - 0.5) * 14;
      const cy = (y0 + ey) * 0.5;
      const w0 = 8.2 + rng() * 4.2;

      // Dark shadowed finger-like body
      drawTaperedFrond(ctx, x0, y0, cx, cy, ex, ey, w0, w0 * 0.48, darkCol);
      // Mid lit upper-left face
      drawTaperedFrond(ctx, x0 - 1.2, y0 - 0.8, cx - 1.2, cy - 0.8, ex - 0.8, ey - 0.8, w0 * 0.62, w0 * 0.30, midCol);

      // Irregular secondary knuckle bud on taller stalks
      if (h > 32 && rng() > 0.32) {
        const side = rng() > 0.5 ? 1 : -1;
        const bx1 = mix(x0, ex, 0.55);
        const by1 = mix(y0, ey, 0.55);
        const ba = ang + side * (0.48 + rng() * 0.25);
        const bl = 13 + rng() * 14;
        const bex = bx1 + Math.cos(ba) * bl;
        const bey = by1 + Math.sin(ba) * bl;
        drawTaperedFrond(ctx, bx1, by1, (bx1 + bex) * 0.5, (by1 + bey) * 0.5 - 3, bex, bey, 5.4, 3.0, midCol);
        ctx.fillStyle = hiCol;
        ctx.beginPath();
        ctx.arc(bex, bey, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft rounded nodular tip catching dim overhead light
      const tg = ctx.createRadialGradient(ex - 1, ey - 1.2, 0.4, ex, ey, 4.4);
      tg.addColorStop(0, hiCol);
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(ex, ey, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCoralReef(ctx, stoneTex, noise, rng) {
    // Tier 1 (Back-layer reef ridge + foggy background colonies for 3D depth)
    drawCraggyLedge(
      ctx, stoneTex, noise,
      [[948, 326], [1024, 286], [1132, 266], [1258, 272], [1372, 294], [1440, 318], [1440, 412], [932, 412]],
      '#0C1A2D', '#050D1A', 0.10, 1.4
    );

    paintReticulatedGorgonian(ctx, rng, 1074, 296, 126, -0.14, {
      base: 'rgba(12, 28, 48, 0.62)',
      mid: 'rgba(16, 36, 58, 0.46)',
      edge: 'rgba(22, 48, 74, 0.34)',
      laceDense: 'rgba(20, 44, 68, 0.28)',
      laceFine: 'rgba(16, 36, 58, 0.18)',
      glow: 'rgba(16, 36, 58, 0.16)',
      glowFade: 'rgba(8, 20, 36, 0.04)',
      backlit: 'rgba(56, 189, 248, 0.14)'
    });

    paintAsymmetricCoralColony(ctx, rng, 1236, 286, 0.85, 4, 0.14, 'rgba(18, 30, 46, 0.65)', 'rgba(32, 52, 74, 0.56)', 'rgba(72, 106, 134, 0.42)');
    paintAsymmetricCoralColony(ctx, rng, 996, 306, 0.78, 3, -0.18, 'rgba(32, 20, 30, 0.60)', 'rgba(52, 34, 46, 0.52)', 'rgba(98, 72, 86, 0.40)');

    // Tier 2 (Mid-layer stepped basalt ledge + Hero feathery Amber-Ochre Gorgonian fans)
    drawCraggyLedge(
      ctx, stoneTex, noise,
      [[932, 348], [998, 308], [1096, 298], [1202, 302], [1306, 316], [1402, 336], [1440, 356], [1440, 412], [918, 412]],
      '#13243B', '#081322', 0.16, 4.2
    );

    paintReticulatedGorgonian(ctx, rng, 1138, 314, 168, 0.06, {
      base: '#451A03',
      mid: '#7C2D12',
      edge: '#B45309',
      laceDense: 'rgba(180, 83, 9, 0.46)',
      laceFine: 'rgba(217, 119, 6, 0.28)',
      glow: 'rgba(146, 64, 14, 0.16)',
      glowFade: 'rgba(69, 26, 3, 0.03)',
      backlit: 'rgba(245, 158, 11, 0.30)'
    });

    paintReticulatedGorgonian(ctx, rng, 1046, 324, 122, -0.20, {
      base: '#3B1603',
      mid: '#7C2D12',
      edge: '#B45309',
      laceDense: 'rgba(180, 83, 9, 0.38)',
      laceFine: 'rgba(217, 119, 6, 0.24)',
      glow: 'rgba(124, 45, 18, 0.13)',
      glowFade: 'rgba(59, 22, 3, 0.02)',
      backlit: 'rgba(217, 119, 6, 0.26)'
    });

    // Tier 3 (Foreground asymmetric stony coral colonies nestled in crevices)
    paintAsymmetricCoralColony(ctx, rng, 1010, 336, 1.02, 5, -0.14, '#382230', '#5C3D4F', 'rgba(125, 90, 110, 0.78)');
    paintAsymmetricCoralColony(ctx, rng, 1206, 332, 1.12, 6, 0.12, '#1B3042', '#42607A', 'rgba(100, 130, 158, 0.76)');
    paintAsymmetricCoralColony(ctx, rng, 1296, 344, 0.90, 4, 0.20, '#382230', '#5C3D4F', 'rgba(125, 90, 110, 0.68)');
    paintAsymmetricCoralColony(ctx, rng, 1152, 342, 0.74, 3, -0.06, '#1B3042', '#3A556E', 'rgba(100, 130, 158, 0.62)');

    // Tier 4 (Jagged foreground basalt holdfast ledges anchoring every coral stem)
    drawCraggyLedge(
      ctx, stoneTex, noise,
      [[952, 368], [1002, 336], [1062, 342], [1124, 326], [1188, 334], [1252, 340], [1328, 356], [1372, 412], [936, 412]],
      '#0E1C30', '#050C1A', 0.14, 8.7
    );
  }

  function renderPanorama(canvas) {
    const W = 1440;
    const H = 440;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const noise = createNoise(77319);
    const rng = makeRng(20261230);

    const terrain = buildTerrainCanvas(noise);
    const ironTex = buildPittedIronPattern(noise);
    const stoneTex = buildStoneGrainPattern(noise);

    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(terrain, 0, 0, W, H);

    drawCoralReef(ctx, stoneTex, noise, rng);
    drawAnchorAndChain(ctx, ironTex, rng);

    // Final soft bottom melt into #040913 so footer-bar stays completely seamless
    const footFade = ctx.createLinearGradient(0, 362, 0, H);
    footFade.addColorStop(0, 'rgba(4, 9, 19, 0)');
    footFade.addColorStop(0.65, 'rgba(4, 9, 19, 0.72)');
    footFade.addColorStop(1, '#040913');
    ctx.fillStyle = footFade;
    ctx.fillRect(0, 362, W, H - 362);
  }

  function initSeabedFooter() {
    const footerEl = document.getElementById('seabed-footer');
    const canvas = document.getElementById('seabed-panorama-canvas');
    if (!footerEl || !canvas) return;

    let rendered = false;
    function renderOnce() {
      if (rendered) return;
      rendered = true;
      renderPanorama(canvas);
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        renderOnce();
      }, { rootMargin: '360px 0px' });
      obs.observe(footerEl);
    } else {
      renderOnce();
    }
  }

  window.initSeabedFooter = initSeabedFooter;
})();
