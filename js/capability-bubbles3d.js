/**
 * CapabilityBubbles3D — True 3D WebGL Hollow-Core Bubbles (DOM-to-WebGL Sync)
 *  - One shared SphereGeometry(1, 36, 28) reused across 3 meshes (zero extra WebGL context)
 *  - Placed at mid-foreground Z-plane (BUBBLE_CAM_DIST = 7.2, world z ≈ -1.2) strictly
 *    IN FRONT of pelagic schooling fish (z = -7.3..-16) and manta ray (z = -15.5)
 *  - Custom single-pass GLSL ShaderMaterial (precision mediump float):
 *      * View-dependent Schlick Fresnel + razor-sharp rim (crystal-clear hollow core)
 *      * Primary Blinn-Phong specular + opposing caustic bounce lobe
 *      * Live coupling to the ocean scene's crepuscular god rays, caustics & Beer-Lambert depth
 *      * Subtle controlled thin-film interference (~18% mix on Fresnel perimeter)
 *      * Screen-space top-edge scroll dissolution matching HTML mask (70px -> 158px)
 *  - Zero per-frame heap allocations & strict IntersectionObserver viewport culling
 */

export function createCapabilityBubbles(THREE) {
  const BUBBLE_COUNT = 3;
  const BUBBLE_CAM_DIST = 7.2;

  const group = new THREE.Group();
  group.name = 'CapabilityBubbles3D';
  group.visible = false;

  const sphereGeo = new THREE.SphereGeometry(1, 36, 28);

  const phases = [0.0, 2.15, 4.25];
  const freqs = [0.76, 0.66, 0.72];
  const ampsPx = [6.0, 7.0, 6.2];

  const vertexShader = /* glsl */ `
    precision mediump float;
    uniform float uTime;
    uniform float uPhase;
    uniform float uHover;

    varying vec3 vNormalW;
    varying vec3 vWorldPos;
    varying vec3 vViewDir;

    void main() {
      // Subtle organic 3D surface-tension wobble (~1.4% - 2.1% radius) + damped hover ripple
      float w1 = sin(normal.x * 3.2 + normal.y * 2.6 + uTime * 1.12 + uPhase);
      float w2 = cos(normal.y * 3.8 - normal.z * 2.9 - uTime * 0.86 + uPhase * 1.7);
      float hoverRipple = sin(normal.y * 6.4 + uTime * 3.5 + uPhase) * uHover * 0.011;
      float disp = (w1 * 0.58 + w2 * 0.42) * (0.0145 + uHover * 0.0055) + hoverRipple;

      vec3 displaced = position + normal * disp;

      // Analytic surface-tension slope perturbation so specular & Fresnel shimmer organically
      vec3 slope = vec3(
        cos(normal.x * 3.2 + normal.y * 2.6 + uTime * 1.12 + uPhase) * 0.036,
        -sin(normal.y * 3.8 - normal.z * 2.9 - uTime * 0.86 + uPhase * 1.7) * 0.036,
        0.0
      ) * (1.0 + uHover * 0.45);
      vec3 nLocal = normalize(normal - slope);

      vec4 wp = modelMatrix * vec4(displaced, 1.0);
      vWorldPos = wp.xyz;
      vNormalW = normalize(mat3(modelMatrix) * nLocal);
      vViewDir = normalize(cameraPosition - wp.xyz);

      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = /* glsl */ `
    precision mediump float;
    uniform float uTime;
    uniform float uDepth;
    uniform float uPhase;
    uniform float uHover;
    uniform vec3 uLightDir;
    uniform vec2 uPointer;
    uniform float uViewportW;
    uniform float uViewportH;
    uniform float uPixelRatio;

    varying vec3 vNormalW;
    varying vec3 vWorldPos;
    varying vec3 vViewDir;

    void main() {
      vec3 N = normalize(vNormalW);
      vec3 V = normalize(vViewDir);

      // 1. Crystal-clear hollow center (alpha ~0.025 at center) + razor-sharp Schlick Fresnel rim
      float ndotv = clamp(dot(N, V), 0.0, 1.0);
      float fresnel  = pow(1.0 - ndotv, 3.2);
      float midRim   = pow(1.0 - ndotv, 5.2);
      float sharpRim = pow(1.0 - ndotv, 7.6);

      // 2. Live coupling to the 3D ocean's crepuscular god rays, caustics & Beer-Lambert depth
      vec2 resPx = vec2(max(uViewportW, 1.0), max(uViewportH, 1.0)) * max(uPixelRatio, 0.001);
      vec2 screenUv = clamp(gl_FragCoord.xy / resPx, 0.0, 1.0);
      float aspect = max(uViewportW, 1.0) / max(uViewportH, 1.0);

      float rayCoord = (screenUv.x - 0.5 + (1.0 - screenUv.y) * 0.26) * aspect;
      float waveA = sin(rayCoord * 10.5 + uTime * 0.22 + sin(screenUv.y * 2.1 - uTime * 0.14) * 0.42) * 0.5 + 0.5;
      float waveB = sin(rayCoord * 17.5 - uTime * 0.17 + 1.3) * 0.5 + 0.5;
      float godRay = pow(waveA * 0.58 + waveB * 0.42, 2.15);

      float ca = sin(screenUv.x * aspect * 5.0 + uTime * 0.36 + sin(screenUv.y * 4.2 - uTime * 0.24) + uPhase * 0.4);
      float cb = cos(screenUv.y * 4.6 - uTime * 0.28 + cos(screenUv.x * aspect * 3.8 + uTime * 0.20));
      float caustic = smoothstep(0.32, 1.0, (ca + cb) * 0.5);

      float depthAtten = exp(-uDepth * 1.15);
      float oceanLight = (0.76 + 0.36 * godRay + 0.24 * caustic) * depthAtten;

      // Primary crisp overhead Blinn-Phong specular reflection + softer opposing internal caustic bounce
      vec3 L1 = normalize(uLightDir);
      vec3 H1 = normalize(L1 + V);
      float ndoth1 = max(dot(N, H1), 0.0);
      float specPrimary = pow(ndoth1, 96.0) * 0.95;
      float specCrescent = pow(ndoth1, 24.0) * (0.14 + 0.20 * fresnel);

      vec3 L2 = normalize(vec3(-L1.x * 0.85, -0.72, 0.50));
      vec3 H2 = normalize(L2 + V);
      float specBounce = pow(max(dot(N, H2), 0.0), 22.0) * (0.13 + 0.26 * fresnel);

      // 3. Controlled thin-film interference (~18% mix strictly on Fresnel perimeter)
      vec3 irid = 0.5 + 0.5 * cos(6.28318 * (fresnel * 1.15 + uTime * 0.04 + uPhase * 0.12 + vec3(0.0, 0.14, 0.28)));
      vec3 deepCyan  = vec3(0.220, 0.741, 0.973); // #38BDF8
      vec3 cleanAqua = vec3(0.729, 0.902, 0.992); // #BAE6FD
      vec3 iceWhite  = vec3(0.878, 0.949, 0.996); // #E0F2FE

      vec3 baseRim = mix(deepCyan, cleanAqua, smoothstep(0.18, 0.86, fresnel));
      vec3 filmRim = mix(baseRim, irid * vec3(0.84, 0.96, 1.04), 0.18);

      float upperArc = smoothstep(-0.25, 0.92, N.y);
      float hoverGain = 1.0 + uHover * 0.22;

      vec3 col = vec3(0.025, 0.085, 0.175) * 0.30;
      col += filmRim * (fresnel * 0.48 + midRim * 0.34) * (0.80 + 0.34 * upperArc * oceanLight) * hoverGain;
      col += iceWhite * sharpRim * (0.54 + 0.30 * oceanLight) * hoverGain;
      col += mix(cleanAqua, vec3(0.98, 0.995, 1.0), 0.68) * specPrimary * oceanLight;
      col += cleanAqua * specCrescent * oceanLight * 0.80;
      col += mix(deepCyan, cleanAqua, 0.48) * specBounce * (0.76 + 0.28 * caustic) * depthAtten;

      float alpha = 0.024
        + fresnel * 0.23 * hoverGain
        + midRim * 0.25
        + sharpRim * 0.44
        + specPrimary * 0.80 * oceanLight
        + specCrescent * 0.18 * oceanLight
        + specBounce * 0.20;
      alpha = clamp(alpha, 0.0, 0.88);

      // 4. Synchronized top-edge scroll dissolution matching HTML mask (70px -> 158px from viewport top)
      float viewportYFromTop = uViewportH - (gl_FragCoord.y / max(uPixelRatio, 0.001));
      float topFade = smoothstep(70.0, 158.0, viewportYFromTop);
      alpha *= topFade;

      if (alpha < 0.004) discard;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  const meshes = [];
  const materials = [];
  const anchors = [];
  const hoverTargets = new Float32Array(BUBBLE_COUNT);
  const hoverCurrent = new Float32Array(BUBBLE_COUNT);

  for (let i = 0; i < BUBBLE_COUNT; i += 1) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.FrontSide,
      uniforms: {
        uTime: { value: 0 },
        uDepth: { value: 0 },
        uPhase: { value: phases[i] },
        uHover: { value: 0 },
        uLightDir: { value: new THREE.Vector3(-0.24, 0.88, 0.41).normalize() },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uViewportW: { value: Math.max(window.innerWidth, 1) },
        uViewportH: { value: Math.max(window.innerHeight, 1) },
        uPixelRatio: { value: 0.7 }
      },
      vertexShader: vertexShader,
      fragmentShader: fragmentShader
    });

    const mesh = new THREE.Mesh(sphereGeo, mat);
    mesh.renderOrder = 4;
    mesh.frustumCulled = false;
    group.add(mesh);

    meshes.push(mesh);
    materials.push(mat);
    anchors.push({ el: null, innerEl: null, docCx: 0, docCy: 0, radiusPx: 0, valid: false });
  }

  /* Pre-allocated reusable vectors (zero per-frame allocations) */
  const _camDir = new THREE.Vector3();
  const _rayPt = new THREE.Vector3();
  const _rayDir = new THREE.Vector3();
  const _topPos = new THREE.Vector3();
  const _lightVec = new THREE.Vector3();

  let viewportW = Math.max(window.innerWidth, 1);
  let viewportH = Math.max(window.innerHeight, 1);
  let lockedPixelRatio = 0.7;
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
    const sy = window.scrollY;
    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      const a = anchors[i];
      const el = nodes[i] || null;
      if (!el) {
        a.el = null;
        a.innerEl = null;
        a.valid = false;
        meshes[i].visible = false;
        continue;
      }
      const rect = el.getBoundingClientRect();
      a.el = el;
      a.innerEl = el.querySelector('.crystal-bubble-inner');
      a.docCx = rect.left + rect.width * 0.5;
      a.docCy = rect.top + sy + rect.height * 0.5;
      a.radiusPx = Math.min(rect.width, rect.height) * 0.49;
      a.valid = rect.width > 8 && rect.height > 8;
      meshes[i].visible = a.valid;
    }
  }

  function setViewport(vw, vh, pixelRatio) {
    viewportW = Math.max(vw, 1);
    viewportH = Math.max(vh, 1);
    lockedPixelRatio = Math.max(pixelRatio, 0.001);
    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      materials[i].uniforms.uViewportW.value = viewportW;
      materials[i].uniforms.uViewportH.value = viewportH;
      materials[i].uniforms.uPixelRatio.value = lockedPixelRatio;
    }
  }

  function resetTransforms() {
    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      if (anchors[i].innerEl) anchors[i].innerEl.style.transform = '';
      hoverTargets[i] = 0;
      hoverCurrent[i] = 0;
    }
  }

  function syncAndUpdate(dt, elapsed, scrollDepth, camera, mouseSmooth, lowMotion, reducedMotion) {
    if (!inViewport || lowMotion) {
      if (group.visible) group.visible = false;
      return;
    }

    if (!anchors[0].valid) {
      refreshLayout();
      if (!anchors[0].valid) {
        group.visible = false;
        return;
      }
    }

    group.visible = true;

    const vw = Math.max(window.innerWidth, 1);
    const vh = Math.max(window.innerHeight, 1);
    const sy = window.scrollY;

    camera.getWorldDirection(_camDir);
    _lightVec.set(-0.24 + mouseSmooth.x * 0.14, 0.88 + mouseSmooth.y * 0.06, 0.41).normalize();

    const lerpRate = dt > 0 ? Math.min(1, dt * 8.5) : 0.18;

    for (let i = 0; i < BUBBLE_COUNT; i += 1) {
      const a = anchors[i];
      const mesh = meshes[i];
      if (!a.valid) {
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;

      hoverCurrent[i] += (hoverTargets[i] - hoverCurrent[i]) * lerpRate;
      const floatY = reducedMotion
        ? 0
        : (Math.sin(elapsed * freqs[i] + phases[i]) * ampsPx[i] - hoverCurrent[i] * 5.0);

      if (a.innerEl) {
        a.innerEl.style.transform = floatY !== 0 ? ('translate3d(0,' + floatY.toFixed(2) + 'px,0)') : '';
      }

      const cx = a.docCx;
      const cy = a.docCy - sy + floatY;

      const ndcX = (cx / vw) * 2 - 1;
      const ndcY = -(cy / vh) * 2 + 1;
      _rayPt.set(ndcX, ndcY, 0.5).unproject(camera);
      _rayDir.copy(_rayPt).sub(camera.position).normalize();
      const tCenter = BUBBLE_CAM_DIST / Math.max(_rayDir.dot(_camDir), 0.15);
      mesh.position.copy(camera.position).addScaledVector(_rayDir, tCenter);

      // Unproject top screen edge (cx, cy - rPx) onto the same plane for exact 1:1 perspective radius
      const rPx = a.radiusPx * (1 + hoverCurrent[i] * 0.024);
      const ndcYTop = -((cy - rPx) / vh) * 2 + 1;
      _rayPt.set(ndcX, ndcYTop, 0.5).unproject(camera);
      _rayDir.copy(_rayPt).sub(camera.position).normalize();
      const tTop = BUBBLE_CAM_DIST / Math.max(_rayDir.dot(_camDir), 0.15);
      _topPos.copy(camera.position).addScaledVector(_rayDir, tTop);

      const worldRadius = mesh.position.distanceTo(_topPos) * 0.982;
      mesh.scale.setScalar(Math.max(worldRadius, 0.01));

      const u = materials[i].uniforms;
      u.uTime.value = elapsed;
      u.uDepth.value = scrollDepth;
      u.uHover.value = hoverCurrent[i];
      u.uLightDir.value.copy(_lightVec);
      u.uPointer.value.copy(mouseSmooth);
    }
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
    sphereGeo.dispose();
    for (let i = 0; i < materials.length; i += 1) {
      materials[i].dispose();
    }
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
