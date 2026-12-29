/**
 * PelagicLife3D — Cinematic Deep-Sea Wildlife Silhouettes (BBC Blue Planet feel)
 * Zero .glb downloads, zero CPU skeletal rigging, strictly 2 GPU draw calls:
 *  1. Distant Schooling Pelagic Fish (`InstancedMesh` — 1 draw call)
 *     - Sleek fusiform mackerel/jack silhouette with forked caudal tail fin
 *     - Carangiform tail undulation driven inside GLSL vertex shader
 *     - 3 calm loose shoals at mid-to-deep Z-depths
 *  2. Occasional Deep-Background Pelagic Manta Ray (`Mesh` — 1 draw call)
 *     - Sweeping pectoral wings with slow travelling wing-flap in vertex shader
 *     - Glides diagonally across deep water every ~16-22s; hidden between passes
 */

export function createPelagicLife(THREE) {
  const group = new THREE.Group();
  group.name = 'PelagicLife3D';

  const isMobile = window.innerWidth < 768;
  const fishCount = isMobile ? 14 : 22;

  const geometries = [];
  const materials = [];
  const textures = [];

  function trackGeo(g) { geometries.push(g); return g; }
  function trackMat(m) { materials.push(m); return m; }
  function trackTex(t) { textures.push(t); return t; }

  /* ========================================================================
     1. PROCEDURAL FUSIFORM PELAGIC FISH (head at +X, forked tail at -X)
     ======================================================================== */
  function buildFishGeometry() {
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const normals = [];
    const indices = [];

    // Fusiform body profile stations along X: [x, halfHeightY, halfWidthZ]
    const stations = [
      [0.62, 0.015, 0.012],
      [0.44, 0.095, 0.058],
      [0.20, 0.145, 0.078],
      [-0.08, 0.130, 0.068],
      [-0.36, 0.082, 0.042],
      [-0.58, 0.036, 0.018]
    ];

    const ringVerts = 6; // hex cross-section (sleek & very low poly)
    for (let s = 0; s < stations.length; s += 1) {
      const [x, hy, hz] = stations[s];
      for (let r = 0; r < ringVerts; r += 1) {
        const ang = (r / ringVerts) * Math.PI * 2;
        const y = Math.sin(ang) * hy;
        const z = Math.cos(ang) * hz;
        positions.push(x, y, z);
        const len = Math.hypot(y, z) || 1;
        normals.push(0, y / len, z / len);
      }
    }

    for (let s = 0; s < stations.length - 1; s += 1) {
      const a0 = s * ringVerts;
      const b0 = (s + 1) * ringVerts;
      for (let r = 0; r < ringVerts; r += 1) {
        const rn = (r + 1) % ringVerts;
        indices.push(a0 + r, b0 + r, b0 + rn);
        indices.push(a0 + r, b0 + rn, a0 + rn);
      }
    }

    // Forked pelagic caudal tail fin (flat blade in XY plane)
    const baseIdx = positions.length / 3;
    const tailVerts = [
      [-0.54, 0.03, 0],   // 0 root top
      [-0.54, -0.03, 0],  // 1 root bottom
      [-0.96, 0.24, 0],   // 2 upper fork tip
      [-0.76, 0.0, 0],    // 3 center notch
      [-0.96, -0.24, 0],  // 4 lower fork tip
      // Subtle dorsal fin
      [0.14, 0.135, 0],   // 5 dorsal front
      [-0.08, 0.27, 0],   // 6 dorsal tip
      [-0.22, 0.105, 0],  // 7 dorsal back
      // Subtle pectoral hints
      [0.24, -0.03, 0.06],  // 8 pec R root
      [0.02, -0.08, 0.20],  // 9 pec R tip
      [0.12, -0.05, 0.06],  // 10 pec R back
      [0.24, -0.03, -0.06], // 11 pec L root
      [0.02, -0.08, -0.20], // 12 pec L tip
      [0.12, -0.05, -0.06]  // 13 pec L back
    ];
    for (let i = 0; i < tailVerts.length; i += 1) {
      positions.push(tailVerts[i][0], tailVerts[i][1], tailVerts[i][2]);
      normals.push(0, 0.55, 0.84);
    }

    indices.push(
      baseIdx + 0, baseIdx + 2, baseIdx + 3,
      baseIdx + 0, baseIdx + 3, baseIdx + 1,
      baseIdx + 1, baseIdx + 3, baseIdx + 4,
      baseIdx + 5, baseIdx + 6, baseIdx + 7,
      baseIdx + 8, baseIdx + 9, baseIdx + 10,
      baseIdx + 11, baseIdx + 12, baseIdx + 13
    );

    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return trackGeo(geo);
  }

  const fishGeo = buildFishGeometry();
  const fishPhases = new Float32Array(fishCount);
  const fishSeeds = [];

  // 3 calm, loose pelagic shoals at mid-to-deep Z planes
  const shoals = [
    { cx: -7.5, cy: 2.3, cz: -8.5, dir: 1, speed: 0.72, scale: 0.78 },
    { cx: 8.2, cy: -1.8, cz: -11.5, dir: -1, speed: 0.56, scale: 0.92 },
    { cx: -1.5, cy: -3.2, cz: -14.8, dir: 1, speed: 0.44, scale: 1.05 }
  ];

  for (let i = 0; i < fishCount; i += 1) {
    const sh = shoals[i % shoals.length];
    const phase = Math.random() * Math.PI * 2;
    fishPhases[i] = phase;
    fishSeeds.push({
      shoal: i % shoals.length,
      ox: (Math.random() - 0.5) * 6.2,
      oy: (Math.random() - 0.5) * 2.1,
      oz: (Math.random() - 0.5) * 2.4,
      scale: sh.scale * (0.78 + Math.random() * 0.42),
      phase: phase,
      driftSpeed: 0.55 + Math.random() * 0.35
    });
  }

  fishGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(fishPhases, 1));

  const fishMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDepth: { value: 0 }
    },
    vertexShader: /* glsl */ `
      precision mediump float;
      attribute float aPhase;
      uniform float uTime;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying float vDist;
      varying vec2 vScreenUv;

      void main() {
        vec3 p = position;
        // Carangiform swimming undulation: rigid head (+X), graceful sinusoidal tail (-X)
        float tailMask = clamp((0.45 - p.x) / 1.4, 0.0, 1.0);
        float sway = sin(uTime * 3.4 + aPhase - p.x * 3.1) * tailMask * tailMask * 0.22;
        p.z += sway;

        vec4 worldPos = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vec4 mvPos = viewMatrix * worldPos;
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        vDist = max(-mvPos.z, 1.0);

        vec4 clip = projectionMatrix * mvPos;
        vScreenUv = (clip.xy / max(clip.w, 0.001)) * 0.5 + 0.5;
        gl_Position = clip;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform float uDepth;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying float vDist;
      varying vec2 vScreenUv;

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);

        // Deep pelagic silhouette palette (#050E1E -> #0C213D)
        vec3 darkBody = vec3(0.020, 0.055, 0.118);
        vec3 backTone = vec3(0.047, 0.129, 0.239);
        float upFactor = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(darkBody, backTone, upFactor * 0.85);

        // Faint overhead cyan-blue Fresnel rim catching upper back under god rays
        float fresnel = pow(1.0 - abs(dot(N, V)), 3.0);
        float godRayCatch = smoothstep(0.15, 0.95, upFactor) * exp(-uDepth * 1.45);
        col += vec3(0.22, 0.74, 0.97) * fresnel * godRayCatch * 0.28;

        // Exponential pelagic depth fog matching #040914 abyss
        vec3 fogCol = vec3(0.016, 0.035, 0.078);
        float fog = exp(-vDist * 0.068);
        col = mix(fogCol, col, fog);

        // Keep center behind Hero title/CTA calmer & dimmer for razor-sharp legibility
        vec2 c = (vScreenUv - vec2(0.5, 0.5)) * vec2(1.0, 1.25);
        float centerDim = mix(0.46, 1.0, smoothstep(0.18, 0.48, length(c)));
        float depthFade = mix(0.92, 0.42, uDepth);

        gl_FragColor = vec4(col, clamp(fog * centerDim * depthFade, 0.0, 0.88));
      }
    `
  }));

  const fishMesh = new THREE.InstancedMesh(fishGeo, fishMat, fishCount);
  fishMesh.frustumCulled = false;
  group.add(fishMesh);

  /* ========================================================================
     2. OCCASIONAL DEEP-BACKGROUND PELAGIC MANTA RAY SILHOUETTE
     ======================================================================== */
  function buildMantaGeometry() {
    const geo = new THREE.PlaneGeometry(3.4, 5.2, 10, 12);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i); // forward (+X) to rear/tail (-X)
      const z = pos.getZ(i); // wing span (-Z to +Z)
      const az = Math.abs(z) / 2.6;

      // Taper into sweeping pelagic manta pectoral wings
      const frontEdge = 1.25 * (1.0 - Math.pow(az, 0.9)) - az * 0.95;
      const backEdge = -0.95 * (1.0 - az * 0.72) - az * 0.35;
      const nx = (x / 1.7) * 0.5 + 0.5;
      let shapedX = backEdge + (frontEdge - backEdge) * nx;

      // Subtle trailing whip tail along center spine
      if (az < 0.08 && nx < 0.16) {
        shapedX -= (0.16 - nx) * 8.0 * (1.0 - az / 0.08);
      }

      // Gentle body dome thickening toward spine
      const bodyY = (1.0 - az) * 0.14 * Math.sin(nx * Math.PI);
      pos.setXYZ(i, shapedX, bodyY, z);
    }
    geo.computeVertexNormals();
    return trackGeo(geo);
  }

  const mantaGeo = buildMantaGeometry();
  const mantaMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDepth: { value: 0 },
      uAlpha: { value: 0 }
    },
    vertexShader: /* glsl */ `
      precision mediump float;
      uniform float uTime;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying float vDist;

      void main() {
        vec3 p = position;
        // Majestic slow travelling manta wing-flap
        float span = abs(p.z) / 2.6;
        p.y += sin(uTime * 1.15 - span * 2.2) * span * span * 0.85;

        vec4 wp = modelMatrix * vec4(p, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vec4 mv = viewMatrix * wp;
        vViewDir = normalize(cameraPosition - wp.xyz);
        vDist = max(-mv.z, 1.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform float uDepth;
      uniform float uAlpha;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying float vDist;

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);
        float fresnel = pow(1.0 - abs(dot(N, V)), 2.8);
        vec3 col = mix(vec3(0.018, 0.048, 0.105), vec3(0.045, 0.125, 0.230), clamp(N.y * 0.5 + 0.5, 0.0, 1.0));
        col += vec3(0.22, 0.74, 0.97) * fresnel * exp(-uDepth * 1.35) * 0.26;
        float fog = exp(-vDist * 0.055);
        gl_FragColor = vec4(col, clamp(fog * uAlpha * mix(0.68, 0.34, uDepth), 0.0, 0.65));
      }
    `
  }));

  const mantaMesh = new THREE.Mesh(mantaGeo, mantaMat);
  mantaMesh.visible = false;
  mantaMesh.scale.setScalar(1.35);
  group.add(mantaMesh);

  /* ========================================================================
     3. ABYSSAL BLACK SEADEVIL ANGLERFISH (Melanocetus johnsonii)
        Strictly depth-culled: visible = false whenever scrollDepth <= 0.70
     ======================================================================== */
  function buildAnglerTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 340;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    // Spread rayed caudal tail fin (-X)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(116, 178);
    ctx.quadraticCurveTo(64, 128, 22, 118);
    ctx.quadraticCurveTo(10, 180, 26, 246);
    ctx.quadraticCurveTo(72, 232, 116, 198);
    ctx.closePath();
    const tailGrad = ctx.createLinearGradient(116, 182, 16, 182);
    tailGrad.addColorStop(0, 'rgba(3, 6, 14, 0.96)');
    tailGrad.addColorStop(0.62, 'rgba(6, 14, 28, 0.68)');
    tailGrad.addColorStop(1, 'rgba(16, 36, 62, 0.24)');
    ctx.fillStyle = tailGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 0.9;
    for (let r = 0; r < 8; r += 1) {
      const f = r / 7;
      ctx.beginPath();
      ctx.moveTo(112, 182 + (f - 0.5) * 18);
      ctx.quadraticCurveTo(68, 144 + f * 78, 22, 126 + f * 108);
      ctx.stroke();
    }
    ctx.restore();

    // Soft rayed dorsal & anal fins
    function drawSmallFin(x0, y0, x1, y1, x2, y2, rays) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x1, y1, x2, y2);
      ctx.lineTo(x0 + 34, y0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(4, 10, 22, 0.78)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 0.85;
      for (let i = 0; i < rays; i += 1) {
        const t = i / Math.max(1, rays - 1);
        ctx.beginPath();
        ctx.moveTo(x0 + t * 28, y0);
        ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawSmallFin(136, 134, 124, 92, 174, 102, 5);   // dorsal
    drawSmallFin(140, 238, 130, 282, 178, 270, 5);  // anal

    // Clean, unmistakable matte-black female Black Seadevil silhouette (~45 deg gape)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(106, 186);
    ctx.bezierCurveTo(132, 114, 220, 82, 304, 106);   // high rounded dorsal cranium
    ctx.bezierCurveTo(348, 118, 382, 140, 396, 152);  // snout brow & upper jaw lip
    ctx.lineTo(312, 176);                             // deep mouth roof
    ctx.lineTo(400, 226);                             // dramatic upturned lower jaw tip (~45 deg)
    ctx.bezierCurveTo(368, 272, 294, 296, 212, 282);  // rounded bulbous belly
    ctx.bezierCurveTo(156, 272, 122, 234, 106, 186);
    ctx.closePath();

    const bodyGrad = ctx.createRadialGradient(298, 168, 18, 240, 196, 196);
    bodyGrad.addColorStop(0.0, '#091A30');
    bodyGrad.addColorStop(0.26, '#040914');
    bodyGrad.addColorStop(0.68, '#02040A');
    bodyGrad.addColorStop(1.0, '#010206');
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Crisp faint #122D4F upper dorsal rim contour
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(126, 158);
    ctx.bezierCurveTo(180, 104, 266, 94, 344, 118);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(18, 45, 79, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(396, 228);
    ctx.bezierCurveTo(360, 270, 292, 290, 222, 280);
    ctx.stroke();
    ctx.restore();

    // Glass-like curved translucent needle fangs silhouetted across open mouth
    ctx.save();
    ctx.strokeStyle = 'rgba(205, 238, 255, 0.68)';
    ctx.fillStyle = 'rgba(224, 242, 254, 0.30)';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 10; i += 1) {
      const f = i / 9;
      const bx = 316 + f * 76;
      const by = 172 - f * 18;
      const len = 12 + Math.sin(f * Math.PI) * 19 + (i % 3 === 0 ? 5 : 0);
      ctx.beginPath();
      ctx.moveTo(bx - 1.8, by);
      ctx.quadraticCurveTo(bx - 2.4, by + len * 0.56, bx - 6.0, by + len);
      ctx.quadraticCurveTo(bx + 0.8, by + len * 0.56, bx + 1.8, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    for (let i = 0; i < 12; i += 1) {
      const f = i / 11;
      const bx = 314 + f * 82;
      const by = 186 + f * 36;
      const len = 14 + Math.sin(f * Math.PI) * 24 + (i % 2 === 0 ? 6 : 0);
      ctx.beginPath();
      ctx.moveTo(bx - 1.9, by);
      ctx.quadraticCurveTo(bx - 2.0, by - len * 0.56, bx - 6.2, by - len);
      ctx.quadraticCurveTo(bx + 1.0, by - len * 0.56, bx + 1.9, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Small sunken eye with bright cyan lure glint
    ctx.save();
    ctx.beginPath();
    ctx.arc(322, 134, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = '#02050B';
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(324, 133, 1.9, 0, Math.PI * 2);
    ctx.fillStyle = '#E0F2FE';
    ctx.fill();
    ctx.restore();

    // Gill pectoral fin fan
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(250, 198);
    ctx.quadraticCurveTo(222, 182, 218, 208);
    ctx.quadraticCurveTo(230, 228, 260, 218);
    ctx.closePath();
    ctx.fillStyle = 'rgba(6, 16, 32, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 0.9;
    for (let r = 0; r < 5; r += 1) {
      const f = r / 4;
      ctx.beginPath();
      ctx.moveTo(252, 202);
      ctx.lineTo(220 + f * 8, 188 + f * 30);
      ctx.stroke();
    }
    ctx.restore();

    // Slender gracefully arched illicium stalk -> esca organ at (432, 108)
    ctx.save();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.68)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(314, 114);
    ctx.bezierCurveTo(332, 50, 396, 36, 432, 104);
    ctx.stroke();

    // Fine terminal esca filaments
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.76)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(432, 106); ctx.quadraticCurveTo(444, 94, 456, 98);
    ctx.moveTo(433, 108); ctx.quadraticCurveTo(448, 109, 458, 114);
    ctx.moveTo(431, 111); ctx.quadraticCurveTo(442, 122, 449, 130);
    ctx.stroke();

    // Painted esca bulb base (amplified volumetrically in GLSL)
    const escaGrad = ctx.createRadialGradient(432, 108, 0.5, 432, 108, 18);
    escaGrad.addColorStop(0.0, 'rgba(248, 250, 252, 1.0)');
    escaGrad.addColorStop(0.30, 'rgba(224, 242, 254, 0.88)');
    escaGrad.addColorStop(0.68, 'rgba(56, 189, 248, 0.36)');
    escaGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = escaGrad;
    ctx.beginPath();
    ctx.arc(432, 108, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return trackTex(tex);
  }

  const anglerTex = buildAnglerTexture();
  const anglerGeo = trackGeo(new THREE.PlaneGeometry(5.2, 3.45, 16, 6));
  const anglerMat = trackMat(new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uAlpha: { value: 0 },
      uTex: { value: anglerTex }
    },
    vertexShader: /* glsl */ `
      precision mediump float;
      uniform float uTime;
      varying vec2 vUv;
      varying vec2 vScreenUv;

      void main() {
        vUv = uv;
        vec3 p = position;
        // Slow eerie caudal-fin sway
        float tailMask = clamp((0.36 - uv.x) / 0.36, 0.0, 1.0);
        p.z += sin(uTime * 1.55 + uv.x * 7.0) * tailMask * 0.26;
        // Gentle bob on forward illicium / esca lure
        float lureMask = clamp((uv.x - 0.65) / 0.35, 0.0, 1.0);
        p.y += sin(uTime * 1.2 + 1.1) * lureMask * 0.09;

        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec4 mv = viewMatrix * wp;
        vec4 clip = projectionMatrix * mv;
        vScreenUv = (clip.xy / max(clip.w, 0.001)) * 0.5 + 0.5;
        gl_Position = clip;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform float uTime;
      uniform float uAlpha;
      uniform sampler2D uTex;
      varying vec2 vUv;
      varying vec2 vScreenUv;

      void main() {
        vec4 tex = texture2D(uTex, vUv);

        // Breathing bioluminescent esca pulse (~4.2s organic cycle)
        float pulse = 0.64 + 0.36 * (0.70 * sin(uTime * 1.50) + 0.30 * sin(uTime * 2.35 + 0.7));

        // Esca UV corresponds to canvas (432, 108) on 512x340
        vec2 lureUv = vec2(0.844, 0.682);
        vec2 delta = (vUv - lureUv) * vec2(1.5, 1.0);
        float d = length(delta);

        // 3-layer volumetric esca bloom: wide water scatter + medium cyan + bright core
        float wideHalo = exp(-d * 5.6) * smoothstep(0.46, 0.0, d) * pulse;
        float midGlow  = exp(-d * 14.0) * pulse;
        float core     = smoothstep(0.026, 0.0, d) * pulse;

        // Dynamic light spill onto snout, eye glint & translucent needle fangs
        float spill = mix(0.62, 1.85, exp(-d * 3.8) * pulse);
        vec3 bodyCol = tex.rgb * spill;
        vec3 glowCol = vec3(0.055, 0.647, 0.914) * wideHalo * 0.42
                     + vec3(0.220, 0.741, 0.973) * midGlow * 0.55
                     + vec3(0.878, 0.949, 0.996) * core * 1.05;

        float outAlpha = clamp((tex.a + wideHalo * 0.58 + midGlow * 0.62 + core * 0.90) * uAlpha, 0.0, 0.94);
        if (outAlpha < 0.008) discard;

        vec3 finalRgb = bodyCol * tex.a + glowCol;
        gl_FragColor = vec4(finalRgb, outAlpha);
      }
    `
  }));

  const anglerMesh = new THREE.Mesh(anglerGeo, anglerMat);
  anglerMesh.visible = false;
  anglerMesh.renderOrder = -2;
  group.add(anglerMesh);

  let anglerX = -6.2;
  let anglerDir = 1;
  let anglerY = 0.35;

  let mantaTimer = 6.0;      // First serene appearance ~6s after load
  let mantaProgress = -1;    // < 0 when waiting between passes
  let mantaDir = 1;
  let mantaStartY = -2.2;

  /* Pre-allocated reusable objects (zero per-frame allocations) */
  const tmpMat = new THREE.Matrix4();
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler();
  const tmpScale = new THREE.Vector3();

  function update(dt, elapsed, scrollDepth) {
    fishMat.uniforms.uTime.value = elapsed;
    fishMat.uniforms.uDepth.value = scrollDepth;

    // Update shoal positions with smooth wrap-around
    for (let s = 0; s < shoals.length; s += 1) {
      const sh = shoals[s];
      sh.cx += sh.dir * sh.speed * dt;
      if (sh.dir > 0 && sh.cx > 18.5) sh.cx = -18.5;
      if (sh.dir < 0 && sh.cx < -18.5) sh.cx = 18.5;
    }

    for (let i = 0; i < fishCount; i += 1) {
      const f = fishSeeds[i];
      const sh = shoals[f.shoal];
      const x = sh.cx + f.ox + Math.sin(elapsed * 0.32 + f.phase) * 0.45;
      const y = sh.cy + f.oy + Math.sin(elapsed * f.driftSpeed + f.phase) * 0.28;
      const z = sh.cz + f.oz;

      tmpPos.set(x, y, z);
      tmpEuler.set(0, sh.dir > 0 ? 0 : Math.PI, Math.sin(elapsed * 0.4 + f.phase) * 0.04);
      tmpQuat.setFromEuler(tmpEuler);
      tmpScale.set(f.scale, f.scale, f.scale);
      tmpMat.compose(tmpPos, tmpQuat, tmpScale);
      fishMesh.setMatrixAt(i, tmpMat);
    }
    fishMesh.instanceMatrix.needsUpdate = true;

    // Occasional graceful manta ray pass every ~16-22 seconds
    mantaMat.uniforms.uTime.value = elapsed;
    mantaMat.uniforms.uDepth.value = scrollDepth;

    if (mantaProgress < 0) {
      mantaTimer -= dt;
      if (mantaTimer <= 0) {
        mantaProgress = 0;
        mantaDir = Math.random() < 0.5 ? 1 : -1;
        mantaStartY = -2.8 + Math.random() * 4.0;
        mantaMesh.visible = true;
      }
    } else {
      mantaProgress += dt / 19.0; // Slow majestic ~19s diagonal glide
      if (mantaProgress >= 1.0) {
        mantaProgress = -1;
        mantaMesh.visible = false;
        mantaTimer = 16 + Math.random() * 6; // 16-22s wait
      } else {
        const x = mantaDir * (-19 + mantaProgress * 38);
        const y = mantaStartY + (mantaProgress - 0.5) * 2.6 + Math.sin(elapsed * 0.28) * 0.35;
        const z = -15.5;
        mantaMesh.position.set(x, y, z);
        mantaMesh.rotation.set(0.18, mantaDir > 0 ? 0.12 : Math.PI - 0.12, -0.08 * mantaDir);

        // Smooth fade in & fade out near screen edges
        const fade = Math.sin(mantaProgress * Math.PI);
        mantaMat.uniforms.uAlpha.value = Math.min(1, fade * 1.45);
      }
    }

    // Strict Depth-Band Culling for Abyssal Black Seadevil Anglerfish (scrollDepth > 0.70)
    if (scrollDepth <= 0.70) {
      if (anglerMesh.visible) anglerMesh.visible = false;
    } else {
      anglerMesh.visible = true;
      anglerX += anglerDir * 0.22 * dt;
      if (anglerDir > 0 && anglerX > -1.0) anglerDir = -1;
      else if (anglerDir < 0 && anglerX < -8.6) anglerDir = 1;

      const edgeDist = Math.min(anglerX - (-8.6), (-1.0) - anglerX);
      const turnFade = Math.max(0, Math.min(1, edgeDist / 1.4));
      const depthFade = Math.min(1, (scrollDepth - 0.70) / 0.10);

      anglerMesh.position.set(anglerX, anglerY + Math.sin(elapsed * 0.30) * 0.26, -7.8);
      anglerMesh.scale.set(anglerDir * 1.12, 1.12, 1.12);
      anglerMesh.rotation.set(0, 0, anglerDir * -0.04);
      anglerMat.uniforms.uTime.value = elapsed;
      anglerMat.uniforms.uAlpha.value = depthFade * turnFade * 0.92;
    }
  }

  function dispose() {
    for (let i = 0; i < geometries.length; i += 1) geometries[i].dispose();
    for (let i = 0; i < materials.length; i += 1) materials[i].dispose();
    for (let i = 0; i < textures.length; i += 1) textures[i].dispose();
  }

  return { group: group, update: update, dispose: dispose };
}
