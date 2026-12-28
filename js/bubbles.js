/**
 * AbyssalBubbles — Ultra-light Dual-Depth Canvas 2D Engine
 * Single requestAnimationFrame loop driving distant & foreground bubbles
 * with sinusoidal drift, DPR cap (<= 2), visibilitychange pause (0% CPU in background),
 * and full prefers-reduced-motion support.
 * Classic script (IIFE) for 100% compatibility with file:// and GitHub Pages.
 */
(function (global) {
  'use strict';

  let backCanvas = null;
  let frontCanvas = null;
  let backCtx = null;
  let frontCtx = null;
  let backBubbles = [];
  let frontBubbles = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let isPaused = false;
  let isReducedMotion = false;
  let resizeTimer = null;
  let initialized = false;

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function createBubble(layer, randomY) {
    const isFront = layer === 'front';
    const radius = isFront ? randomRange(7, 17) : randomRange(2.2, 5.6);
    return {
      baseX: randomRange(0.03 * width, 0.97 * width),
      x: 0,
      y: randomY ? randomRange(0, height) : height + radius + randomRange(8, height * 0.25),
      radius: radius,
      speedY: isFront ? randomRange(22, 46) : randomRange(9, 21),
      swayAmp: isFront ? randomRange(10, 26) : randomRange(4, 11),
      swayFreq: isFront ? randomRange(0.55, 1.15) : randomRange(0.35, 0.75),
      phase: randomRange(0, Math.PI * 2),
      alpha: isFront ? randomRange(0.20, 0.36) : randomRange(0.10, 0.22)
    };
  }

  function populateBubbles() {
    const isMobile = width < 640;
    // Strict cap: max 32 total on desktop, 20 on mobile
    const backCount = isMobile ? 10 : 16;
    const frontCount = isMobile ? 10 : 16;

    backBubbles = [];
    frontBubbles = [];

    for (let i = 0; i < backCount; i += 1) {
      const b = createBubble('back', true);
      b.x = b.baseX + Math.sin(elapsed * b.swayFreq + b.phase) * b.swayAmp;
      backBubbles.push(b);
    }

    for (let i = 0; i < frontCount; i += 1) {
      const b = createBubble('front', true);
      b.x = b.baseX + Math.sin(elapsed * b.swayFreq + b.phase) * b.swayAmp;
      frontBubbles.push(b);
    }
  }

  function resizeCanvases() {
    if (!backCanvas || !frontCanvas) return;
    width = Math.max(window.innerWidth, 1);
    height = Math.max(window.innerHeight, 1);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [backCanvas, frontCanvas].forEach(function (canvas) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
    });

    backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    populateBubbles();
    renderFrame();
  }

  function updateLayer(list, layer, dt) {
    for (let i = 0; i < list.length; i += 1) {
      const b = list[i];
      b.y -= b.speedY * dt;
      b.x = b.baseX + Math.sin(elapsed * b.swayFreq + b.phase) * b.swayAmp;

      if (b.y + b.radius < -20) {
        const next = createBubble(layer, false);
        b.baseX = next.baseX;
        b.y = next.y;
        b.radius = next.radius;
        b.speedY = next.speedY;
        b.swayAmp = next.swayAmp;
        b.swayFreq = next.swayFreq;
        b.phase = next.phase;
        b.alpha = next.alpha;
        b.x = b.baseX + Math.sin(elapsed * b.swayFreq + b.phase) * b.swayAmp;
      }
    }
  }

  function drawBackBubbles() {
    backCtx.clearRect(0, 0, width, height);
    for (let i = 0; i < backBubbles.length; i += 1) {
      const b = backBubbles[i];
      backCtx.beginPath();
      backCtx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      backCtx.fillStyle = 'rgba(56, 189, 248, ' + (b.alpha * 0.42).toFixed(3) + ')';
      backCtx.fill();
      backCtx.lineWidth = 0.8;
      backCtx.strokeStyle = 'rgba(125, 211, 252, ' + b.alpha.toFixed(3) + ')';
      backCtx.stroke();
    }
  }

  function drawFrontBubbles() {
    frontCtx.clearRect(0, 0, width, height);
    for (let i = 0; i < frontBubbles.length; i += 1) {
      const b = frontBubbles[i];
      // Translucent shell
      frontCtx.beginPath();
      frontCtx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      frontCtx.fillStyle = 'rgba(56, 189, 248, ' + (b.alpha * 0.16).toFixed(3) + ')';
      frontCtx.fill();

      // Crisp outer rim
      frontCtx.lineWidth = 1.15;
      frontCtx.strokeStyle = 'rgba(125, 211, 252, ' + Math.min(b.alpha + 0.18, 0.54).toFixed(3) + ')';
      frontCtx.stroke();

      // Specular crescent highlight inside bubble
      frontCtx.beginPath();
      frontCtx.arc(
        b.x - b.radius * 0.24,
        b.y - b.radius * 0.24,
        b.radius * 0.52,
        Math.PI * 1.08,
        Math.PI * 1.56
      );
      frontCtx.lineWidth = Math.max(1.1, b.radius * 0.12);
      frontCtx.lineCap = 'round';
      frontCtx.strokeStyle = 'rgba(248, 250, 252, ' + Math.min(b.alpha + 0.24, 0.62).toFixed(3) + ')';
      frontCtx.stroke();
    }
  }

  function renderFrame() {
    if (!backCtx || !frontCtx) return;
    drawBackBubbles();
    drawFrontBubbles();
  }

  function tick(now) {
    if (isPaused || isReducedMotion || document.hidden) {
      rafId = null;
      return;
    }

    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    updateLayer(backBubbles, 'back', dt);
    updateLayer(frontBubbles, 'front', dt);
    renderFrame();

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId !== null || isPaused || isReducedMotion || document.hidden || !initialized) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleResize() {
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
    }
    resizeTimer = window.setTimeout(function () {
      resizeTimer = null;
      resizeCanvases();
    }, 120);
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      stopLoop();
    } else if (!isPaused && !isReducedMotion) {
      startLoop();
    }
  }

  function init(backEl, frontEl, options) {
    if (!backEl || !frontEl) return;
    destroy();

    backCanvas = backEl;
    frontCanvas = frontEl;
    backCtx = backCanvas.getContext('2d');
    frontCtx = frontCanvas.getContext('2d');
    if (!backCtx || !frontCtx) return;

    isReducedMotion = Boolean(options && options.reducedMotion);
    isPaused = false;
    initialized = true;

    resizeCanvases();
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!isReducedMotion && !document.hidden) {
      startLoop();
    }
  }

  function setReducedMotion(value) {
    isReducedMotion = Boolean(value);
    if (isReducedMotion) {
      stopLoop();
      renderFrame();
    } else if (!isPaused && !document.hidden) {
      startLoop();
    }
  }

  function pause() {
    isPaused = true;
    stopLoop();
  }

  function resume() {
    isPaused = false;
    if (!isReducedMotion && !document.hidden) {
      startLoop();
    }
  }

  function destroy() {
    stopLoop();
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
      resizeTimer = null;
    }
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    backBubbles = [];
    frontBubbles = [];
    backCanvas = null;
    frontCanvas = null;
    backCtx = null;
    frontCtx = null;
    initialized = false;
  }

  global.AbyssalBubbles = {
    init: init,
    setReducedMotion: setReducedMotion,
    pause: pause,
    resume: resume,
    destroy: destroy
  };
})(window);
