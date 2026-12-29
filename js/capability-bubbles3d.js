/**
 * CapabilityBubbles3D — Crisp Analytic Ray-Sphere SDF Bubbles (DOM-to-WebGL Sync)
 *  - Camera-facing instanced PlaneGeometry(2.25, 2.25) quads (6 triangles total, 1 draw call)
 *  - Mathematically smooth circle silhouette + fwidth() sub-pixel anti-aliasing (zero polygon faceting)
 *  - Placed at mid-foreground Z-plane (BUBBLE_CAM_DIST = 7.2, world z ≈ -1.2) strictly
 *    IN FRONT of pelagic schooling fish (z = -7.3..-16) and manta ray (z = -15.5)
 *  - Single-pass highp GLSL shader:
 *      * Hollow crystal center + smooth interior Fresnel + fine anti-aliased meniscus edge
 *      * Curved overhead liquid-glass specular crescent + crisp pinpoint glint + opposing caustic bounce
 *      * Live coupling to ocean3d.js crepuscular god rays, caustics & Beer-Lambert depth
 *      * Subtle controlled thin-film interference (~17% mix strictly on Fresnel ring)
 *      * Screen-space top-edge scroll dissolution matching HTML mask (70px -> 158px)
 *  - Zero per-frame heap allocations & strict IntersectionObserver viewport culling
 */

export function createCapabilityBubbles(THREE) {
  const BUBBLE_COUNT = 3;
  const BUBBLE_CAM_DIST = 7.2;

  const group = new THREE.Group();
  group.name = 'CapabilityBubbles3D';
  group.visible = false;

  const phases = new Float32Array([0.0, 2.15, 4.25]);
  const freqs = [0.76, 0.66, 0.72];
  const ampsPx = [6.0, 7.0, 6.2];
  const hoverTargets = new Float32Array(BUBBLE_COUNT);
  const hoverCurrent = new Float32Array(BUBBLE_COUNT);

  const quadGeo = new THREE.PlaneGeometry(2.25, 2.25);
  const phaseAttr = new THREE.InstancedBufferAttribute(phases, 1);
  const hoverAttr = new THREE.InstancedBufferAttribute(hoverCurrent, 1);
  hoverAttr.setUsage(THREE.DynamicDrawUsage);
  quadGeo.setAttribute('aPhase', phaseAttr);
  quadGeo.setAttribute('aHover', hoverAttr);

  const vertexShader = /* glsl */ `
    precision highp float;
    attribute float aPhase;
    attribute float aHover;

    varying vec2 vUv;
    varying float vPhase;
    varying float vHover;

    void main() {
      vUv = uv;
      vPhase = aPhase;
      vHover = aHover;
      vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = /* glsl */ `
    precision highp float;
    uniform float uTime;
    uniform float uDepth;
    uniform vec3 uLightDir;
    uniform vec2 uPointer;
    uniform float uViewportW;
    uniform float uViewportH;
    uniform float uPixelRatio;
    uniform float uTopFadeEnd;
    uniform float uTopFadeStart;

    varying vec2 vUv;
    varying float vPhase;
    varying float vHover;

    void main() {
      vec2 p = (vUv - 0.5) * 2.25;

      // Safe polar angle (guards (0, 0) against atan(0, 0) NaN on ANGLE/D3D11)
      float ang = (abs(p.x) + abs(p.y) > 0.0001) ? atan(p.y, p.x) : 0.0;
      float wobScale = 1.0 + vHover * 0.35;
      float rad = 1.0
        + (0.011 * sin(ang * 3.0 + uTime * 1.1 + vPhase)
         + 0.007 * cos(ang * 2.0 - uTime * 0.8 + vPhase * 1.7)) * wobScale;
      float r = length(p) / rad;

      // Unconditional fwidth(r) sub-pixel anti-aliasing BEFORE any discard
      float aa = max(fwidth(r) * 1.5, 0.005);
      float outerMask = 1.0 - smoothstep(1.0 - aa * 2.0, 1.0 + aa * 0.6, r);
      if (outerMask <= 0.001) discard;

      // Exact analytic hemisphere normal inside the circle
      float rClamped = min(r, 0.999);
      float z = sqrt(max(0.0, 1.0 - rClamped * rClamped));
      vec2 unitDir = p / max(length(p), 0.0001);
      vec3 N = normalize(vec3(unitDir * rClamped, z));
      float ndotv = z;

      // Hollow crystal center + smooth interior Fresnel + fine anti-aliased meniscus rim
      float fresnel = pow(1.0 - ndotv, 3.0);
      float rim = smoothstep(0.76, 0.982, rClamped) * outerMask;
      float fineEdge = smoothstep(0.935, 0.992, rClamped) * outerMask;

      // Live coupling to ocean3d.js crepuscular god rays, caustics & Beer-Lambert depth
      vec2 resPx = vec2(max(uViewportW, 1.0), max(uViewportH, 1.0)) * max(uPixelRatio, 0.001);
      vec2 screenUv = clamp(gl_FragCoord.xy / resPx, 0.0, 1.0);
      float aspect = max(uViewportW, 1.0) / max(uViewportH, 1.0);

      float rayCoord = (screenUv.x - 0.5 + (1.0 - screenUv.y) * 0.26) * aspect;
      float waveA = sin(rayCoord * 10.5 + uTime * 0.22 + sin(screenUv.y * 2.1 - uTime * 0.14) * 0.42) * 0.5 + 0.5;
      float waveB = sin(rayCoord * 17.5 - uTime * 0.17 + 1.3) * 0.5 + 0.5;
      float godRay = pow(waveA * 0.58 + waveB * 0.42, 2.15);

      float ca = sin(screenUv.x * aspect * 5.0 + uTime * 0.36 + sin(screenUv.y * 4.2 - uTime * 0.24) + vPhase * 0.4);
      float cb = cos(screenUv.y * 4.6 - uTime * 0.28 + cos(screenUv.x * aspect * 3.8 + uTime * 0.20));
      float caustic = smoothstep(0.32, 1.0, (ca + cb) * 0.5);

      float depthAtten = exp(-uDepth * 1.15);
      float oceanLight = (0.78 + 0.34 * godRay + 0.22 * caustic) * depthAtten;

      // Curved liquid-glass overhead specular meniscus crescent + tiny crisp pinpoint glint
      vec3 L1 = normalize(uLightDir);
      vec3 V = vec3(0.0, 0.0, 1.0);
      vec3 H1 = normalize(L1 + V);
      vec2 lightDir2D = normalize(L1.xy);
      float arcAlign = smoothstep(0.28, 0.98, dot(unitDir, lightDir2D));
      float crescentBand = exp(-pow((rClamped - 0.875) / 0.032, 2.0));
      float specCrescent = crescentBand * pow(arcAlign, 2.0) * smoothstep(0.2, 0.7, rClamped);
      float specPinpoint = pow(max(dot(N, H1), 0.0), 240.0) * 0.88;

      // Opposing lower-right internal reflection / caustic bounce lobe
      vec3 L2 = normalize(vec3(-L1.x * 0.88, -0.74, 0.52));
      vec3 H2 = normalize(L2 + V);
      float oppAlign = smoothstep(0.22, 0.96, dot(unitDir, -lightDir2D));
      float bounceArc = exp(-pow((rClamped - 0.86) / 0.055, 2.0)) * pow(oppAlign, 1.7) * 0.34;
      float specBounce = pow(max(dot(N, H2), 0.0), 22.0) * (0.11 + 0.22 * fresnel) + bounceArc;

      // Controlled thin-film interference (~17% pearl/cyan/aqua along Fresnel ring)
      vec3 irid = 0.5 + 0.5 * cos(6.28318 * (fresnel * 1.12 + uTime * 0.04 + vPhase * 0.12 + vec3(0.0, 0.14, 0.28)));
      vec3 deepCyan  = vec3(0.220, 0.741, 0.973); // #38BDF8
      vec3 cleanAqua = vec3(0.729, 0.902, 0.992); // #BAE6FD
      vec3 iceWhite  = vec3(0.878, 0.949, 0.996); // #E0F2FE

      vec3 baseRim = mix(deepCyan, cleanAqua, smoothstep(0.16, 0.88, fresnel));
      vec3 filmRim = mix(baseRim, irid * vec3(0.84, 0.96, 1.04), 0.17);

      float upperArc = smoothstep(-0.30, 0.92, N.y);
      float hoverGain = 1.0 + vHover * 0.20;

      vec3 col = vec3(0.022, 0.078, 0.165) * 0.28;
      col += filmRim * (fresnel * 0.42 + rim * 0.38) * (0.82 + 0.32 * upperArc * oceanLight) * hoverGain;
      col += iceWhite * fineEdge * (0.58 + 0.28 * oceanLight) * hoverGain;
      col += mix(cleanAqua, vec3(0.98, 0.995, 1.0), 0.55) * specCrescent * oceanLight * 0.72;
      col += vec3(0.97, 0.99, 1.0) * specPinpoint * oceanLight;
      col += mix(deepCyan, cleanAqua, 0.46) * specBounce * (0.76 + 0.28 * caustic) * depthAtten;

      // Hollow-core alpha (~0.022 at center), cleanly bounded by sub-pixel outerMask
      float alpha = (0.022
        + fresnel * 0.20 * hoverGain
        + rim * 0.28 * hoverGain
        + fineEdge * 0.44
        + specCrescent * 0.54 * oceanLight
        + specPinpoint * 0.78 * oceanLight
        + specBounce * 0.22) * outerMask;
      alpha = clamp(alpha, 0.0, 0.88);

      // Synchronized top-edge scroll dissolution matching HTML mask (70px -> 158px from top)
      float viewportYFromTop = uViewportH - (gl_FragCoord.y / max(uPixelRatio, 0.001));
      float topFade = smoothstep(uTopFadeEnd, uTopFadeStart, viewportYFromTop);
      alpha *= topFade;

      if (alpha < 0.003) discard;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  const bubbleMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    extensions: { derivatives: true },
    uniforms: {
      uTime: { value: 0 },
      uDepth: { value: 0 },
      uLightDir: { value: new THREE.Vector3(-0.24, 0.88, 0.41).normalize() },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uViewportW: { value: Math.max(window.innerWidth, 1) },
      uViewportH: { value: Math.max(window.innerHeight, 1) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.0) },
      uTopFadeEnd: { value: 70.0 },
      uTopFadeStart: { value: 158.0 }
    },
    vertexShader: vertexShader,
    fragmentShader: fragmentShader
  });

  const bubbleMesh = new THREE.InstancedMesh(quadGeo, bubbleMat, BUBBLE_COUNT);
  bubbleMesh.renderOrder = 4;
  bubbleMesh.frustumCulled = false;
  group.add(bubbleMesh);

  const anchors = [];
  for (let i = 0; i < BUBBLE_COUNT; i += 1) {
    anchors.push({ el: null, innerEl: null, docCx: 0, docCy: 0, radiusPx: 0, valid: false });
  }

  /* Pre-allocated reusable objects (zero per-frame allocations) */
  const _camDir = new THREE.Vector3();
  const _rayPt = new THREE.Vector3();
  const _rayDir = new THREE.Vector3();
  const _centerPos = new THREE.Vector3();
  const _topPos = new THREE.Vector3();
  const _lightVec = new THREE.Vector3();
  const _tmpScale = new THREE.Vector3();
  const _tmpMat = new THREE.Matrix4();

  /* Pre-allocated zero-reflow live anchor read buffers */
  const liveRectTop = new Float32Array(BUBBLE_COUNT);
  const liveCx = new Float32Array(BUBBLE_COUNT);
  const liveCy = new Float32Array(BUBBLE_COUNT);
  const liveRadius = new Float32Array(BUBBLE_COUNT);
  const maskActive = new Uint8Array(BUBBLE_COUNT);
  const isDesktopPointer = window.matchMedia('(pointer: fine)');

  let viewportW = Math.max(window.innerWidth, 1);
  let viewportH = Math.max(window.innerHeight, 1);
  let lockedPixelRatio = Math.min(window.devicePixelRatio || 1, 1.0);
  let inViewport = false;
  let observer = null;
  let gridEl = null;

  const sectionEl = document.getElementById('capabilities');

  function findBubbleIndex(target) {
    if (!target || !target.closest) return -1;
    const bubble = target.closest('.crystal-bubble');
    if (!bubble) return -1;
    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      if (anchors[i].el === bubble) return i;
    }
    return -1;
  }

  function handlePointerOver(ev) {
    const idx = findBubbleIndex(ev.target);
    if (idx >= 0) hoverTargets[idx] = 1;
  }

  function handlePointerOut(ev) {
    const idx = findBubbleIndex(ev.target);
    if (idx < 0) return;
    if (ev.relatedTarget && anchors[idx].el && anchors[idx].el.contains(ev.relatedTarget)) return;
    hoverTargets[idx] = 0;
  }

  function ensureDelegatedListeners() {
    const nextGrid = document.getElementById('soc-pillars-grid');
    if (nextGrid === gridEl) return;
    if (gridEl) {
      gridEl.removeEventListener('pointerover', handlePointerOver);
      gridEl.removeEventListener('pointerout', handlePointerOut);
    }
    gridEl = nextGrid;
    if (gridEl) {
      gridEl.addEventListener('pointerover', handlePointerOver, { passive: true });
      gridEl.addEventListener('pointerout', handlePointerOut, { passive: true });
    }
  }

  function refreshLayout() {
    ensureDelegatedListeners();
    const nodes = document.querySelectorAll('#soc-pillars-grid .crystal-bubble');
    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      const a = anchors[i];
      const el = nodes[i] || null;
      if (!el) {
        a.el = null;
        a.innerEl = null;
        a.valid = false;
        continue;
      }
      a.el = el;
      a.innerEl = el.querySelector('.bubble-inner-text, .crystal-bubble-inner');
      a.valid = true;
    }
  }

  function setViewport(vw, vh, pixelRatio) {
    viewportW = Math.max(vw, 1);
    viewportH = Math.max(vh, 1);
    lockedPixelRatio = Math.max(pixelRatio, 0.001);
    bubbleMat.uniforms.uViewportW.value = viewportW;
    bubbleMat.uniforms.uViewportH.value = viewportH;
    bubbleMat.uniforms.uPixelRatio.value = lockedPixelRatio;
  }

  function resetTransforms() {
    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      const a = anchors[i];
      if (a.innerEl) a.innerEl.style.transform = '';
      if (a.el) {
        a.el.classList.remove('is-top-masking');
        a.el.style.removeProperty('--glaze-x');
        a.el.style.removeProperty('--glaze-y');
        a.el.style.removeProperty('--glaze-s');
        a.el.style.removeProperty('--mask-offset');
      }
      maskActive[i] = 0;
      hoverTargets[i] = 0;
      hoverCurrent[i] = 0;
    }
    hoverAttr.needsUpdate = true;
  }

  function syncAndUpdate(dt, elapsed, scrollDepth, camera, mouseSmooth, lowMotion, reducedMotion) {
    if (!inViewport || lowMotion) {
      if (group.visible) group.visible = false;
      return;
    }

    if (!anchors[0].el) {
      refreshLayout();
      if (!anchors[0].el) {
        group.visible = false;
        return;
      }
    }

    // Phase A: Batch read ALL 3 stationary outer anchors first (zero forced layout thrash, zero Y-lerp)
    let anyValid = false;
    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      const a = anchors[i];
      if (!a.el || !a.el.isConnected) {
        a.valid = false;
        continue;
      }
      const rect = a.el.getBoundingClientRect();
      if (rect.width <= 8 || rect.height <= 8) {
        a.valid = false;
        continue;
      }
      a.valid = true;
      anyValid = true;
      liveRectTop[i] = rect.top;
      liveCx[i] = rect.left + rect.width * 0.5;
      liveCy[i] = rect.top + rect.height * 0.5;
      liveRadius[i] = Math.min(rect.width, rect.height) * 0.495;
    }

    if (!anyValid) {
      group.visible = false;
      return;
    }

    group.visible = true;

    const vw = Math.max(window.innerWidth, 1);
    const vh = Math.max(window.innerHeight, 1);
    const finePtr = !reducedMotion && isDesktopPointer.matches;
    const parallaxX = finePtr ? (-mouseSmooth.x * 2.5) : 0;
    const parallaxY = finePtr ? (mouseSmooth.y * 2.2) : 0;
    const glazePx = finePtr ? (mouseSmooth.x * 1.6) : 0;
    const glazePy = finePtr ? (-mouseSmooth.y * 1.4) : 0;

    camera.getWorldDirection(_camDir);
    _lightVec.set(-0.24 + mouseSmooth.x * 0.14, 0.88 + mouseSmooth.y * 0.06, 0.41).normalize();

    const lerpRate = dt > 0 ? Math.min(1, dt * 8.5) : 0.18;

    // Phase B: Apply shared buoyancy + interior parallax + 1:1 camera-plane projection
    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      const a = anchors[i];
      hoverCurrent[i] += (hoverTargets[i] - hoverCurrent[i]) * lerpRate;
      const h = hoverCurrent[i];

      if (!a.valid) {
        _centerPos.set(0, 0, -100);
        _tmpScale.set(0, 0, 1);
        _tmpMat.compose(_centerPos, camera.quaternion, _tmpScale);
        bubbleMesh.setMatrixAt(i, _tmpMat);
        continue;
      }

      // Single source of truth for submerged buoyancy wave (shared by sphere + glaze + suspended text)
      const floatY = reducedMotion ? 0 : (Math.sin(elapsed * (0.85 + i * 0.12) + phases[i]) * 7.0);
      const floatX = reducedMotion ? 0 : (Math.cos(elapsed * (0.55 + i * 0.08) + phases[i] * 1.4) * 2.5);
      const tiltDeg = reducedMotion ? 0 : (Math.sin(elapsed * 0.65 + phases[i] + 0.8) * 0.75);
      const hoverLiftPx = -5.5 * h;
      const hoverScale = 1.0 + 0.03 * h;

      if (a.innerEl) {
        if (reducedMotion && h < 0.001) {
          a.innerEl.style.transform = '';
        } else {
          const tx = floatX * 1.15 + parallaxX;
          const ty = floatY * 1.12 + hoverLiftPx + parallaxY;
          a.innerEl.style.transform =
            'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) ' +
            'rotate(' + tiltDeg.toFixed(2) + 'deg) ' +
            'scale(' + hoverScale.toFixed(4) + ')';
        }
      }

      // Sync foreground glass reflection glaze (::after) & per-pixel top-edge dissolve
      a.el.style.setProperty('--glaze-x', (floatX + glazePx).toFixed(2) + 'px');
      a.el.style.setProperty('--glaze-y', (floatY + hoverLiftPx + glazePy).toFixed(2) + 'px');
      a.el.style.setProperty('--glaze-s', hoverScale.toFixed(4));

      const topEdgeY = liveRectTop[i] + floatY + hoverLiftPx - 6;
      if (topEdgeY < 162) {
        if (!maskActive[i]) {
          a.el.classList.add('is-top-masking');
          maskActive[i] = 1;
        }
        a.el.style.setProperty('--mask-offset', liveRectTop[i].toFixed(1) + 'px');
      } else if (maskActive[i]) {
        a.el.classList.remove('is-top-masking');
        a.el.style.removeProperty('--mask-offset');
        maskActive[i] = 0;
      }

      // Exact 1:1 live projection (ZERO Y-axis lerp)
      const cx = liveCx[i] + floatX;
      const cy = liveCy[i] + floatY + hoverLiftPx;

      const ndcX = (cx / vw) * 2 - 1;
      const ndcY = -(cy / vh) * 2 + 1;
      _rayPt.set(ndcX, ndcY, 0.5).unproject(camera);
      _rayDir.copy(_rayPt).sub(camera.position).normalize();
      const tCenter = BUBBLE_CAM_DIST / Math.max(_rayDir.dot(_camDir), 0.15);
      _centerPos.copy(camera.position).addScaledVector(_rayDir, tCenter);

      // Unproject top screen edge (cx, cy - rPx) onto the same camera-parallel plane for 1:1 circle radius
      const rPx = liveRadius[i] * hoverScale;
      const ndcYTop = -((cy - rPx) / vh) * 2 + 1;
      _rayPt.set(ndcX, ndcYTop, 0.5).unproject(camera);
      _rayDir.copy(_rayPt).sub(camera.position).normalize();
      const tTop = BUBBLE_CAM_DIST / Math.max(_rayDir.dot(_camDir), 0.15);
      _topPos.copy(camera.position).addScaledVector(_rayDir, tTop);

      const worldRadius = Math.max(_centerPos.distanceTo(_topPos), 0.01);
      _tmpScale.set(worldRadius, worldRadius, 1);
      _tmpMat.compose(_centerPos, camera.quaternion, _tmpScale);
      bubbleMesh.setMatrixAt(i, _tmpMat);
    }

    hoverAttr.needsUpdate = true;
    bubbleMesh.instanceMatrix.needsUpdate = true;

    const u = bubbleMat.uniforms;
    u.uTime.value = elapsed;
    u.uDepth.value = scrollDepth;
    u.uLightDir.value.copy(_lightVec);
    u.uPointer.value.copy(mouseSmooth);
  }

  if (sectionEl && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(function (entries) {
      inViewport = entries[0].isIntersecting;
      if (inViewport) {
        refreshLayout();
      } else {
        group.visible = false;
      }
    }, { rootMargin: '150px 0px', threshold: 0 });
    observer.observe(sectionEl);
  } else {
    inViewport = true;
  }

  function isVisible() {
    return inViewport;
  }

  function dispose() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (gridEl) {
      gridEl.removeEventListener('pointerover', handlePointerOver);
      gridEl.removeEventListener('pointerout', handlePointerOut);
      gridEl = null;
    }
    resetTransforms();
    quadGeo.dispose();
    bubbleMat.dispose();
  }

  return {
    group: group,
    refreshLayout: refreshLayout,
    setViewport: setViewport,
    resetTransforms: resetTransforms,
    syncAndUpdate: syncAndUpdate,
    isVisible: isVisible,
    dispose: dispose
  };
}
