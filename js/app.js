/**
 * Israel Batista Portfolio — State Machine, Accessibility & Optional Audio
 * States: INTRO_TRAILER -> TITLE_INTRO -> TITLE_IDLE -> PORTFOLIO_OPEN
 * Classic script (IIFE) for 100% compatibility with file:// and GitHub Pages.
 */
(function () {
  'use strict';

  /* ========================================================================
     CONFIGURATION FLAGS
     ======================================================================== */
  const ENABLE_INTRO_TRAILER = false; // Phase 2 hook for 3-act Sapphire-inspired intro
  const CONTACT_EMAIL = 'batistaquo@gmail.com'; // Public contact email (opens mailto + copies to clipboard)

  /* ========================================================================
     CONSTANTS & STATE
     ======================================================================== */
  const STATES = {
    INTRO_TRAILER: 'INTRO_TRAILER',
    TITLE_INTRO: 'TITLE_INTRO',
    TITLE_IDLE: 'TITLE_IDLE',
    PORTFOLIO_OPEN: 'PORTFOLIO_OPEN'
  };

  const SECTION_IDS = ['work', 'story', 'hire'];
  const DEFAULT_MAIL_SUBJECT = 'Cybersecurity Role — Israel Batista';

  let currentState = STATES.TITLE_INTRO;
  let activeSection = 'work';
  let introTimers = [];
  let flashTimer = null;
  let audioCtx = null;
  let audioEnabled = false;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = reducedMotionQuery.matches;

  /* ========================================================================
     DOM REFERENCES
     ======================================================================== */
  const body = document.body;
  const flashEl = document.getElementById('gba-flash');
  const introTrailerSlot = document.getElementById('intro-trailer-slot');
  const skipIntroBtn = document.getElementById('skip-intro-btn');
  const titleStage = document.getElementById('title-stage');
  const backCanvas = document.getElementById('bubbles-back');
  const frontCanvas = document.getElementById('bubbles-front');
  const pressStartBtn = document.getElementById('press-start-btn');
  const quickHireBtn = document.getElementById('quick-hire-btn');
  const portfolioShell = document.getElementById('portfolio-shell');
  const backToTitleBtn = document.getElementById('back-to-title-btn');
  const backToTitleMobileBtn = document.getElementById('back-to-title-mobile-btn');
  const directEmailBtn = document.getElementById('direct-email-btn');
  const directEmailSub = document.getElementById('direct-email-sub');
  const emailCopyStatus = document.getElementById('email-copy-status');

  const audioButtons = [
    document.getElementById('audio-toggle-btn'),
    document.getElementById('portfolio-audio-btn'),
    document.getElementById('portfolio-audio-desktop-btn')
  ].filter(Boolean);

  const tabButtons = Array.prototype.slice.call(document.querySelectorAll('[role="tab"][data-section]'));
  const panels = {
    work: document.getElementById('panel-work'),
    story: document.getElementById('panel-story'),
    hire: document.getElementById('panel-hire')
  };

  /* ========================================================================
     OPTIONAL SUBTLE UI AUDIO (Muted by default; explicit user unlock only)
     ======================================================================== */
  function ensureAudioContext() {
    if (audioCtx) return audioCtx;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, durationSec, gainPeak) {
    if (!audioEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak || 0.032, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  function syncAudioButtons() {
    audioButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', audioEnabled ? 'true' : 'false');
      btn.setAttribute('aria-label', audioEnabled ? 'Mute interface audio' : 'Unmute interface audio');
      const label = btn.querySelector('.audio-label');
      if (label) {
        label.textContent = audioEnabled ? 'SFX ON' : 'SFX OFF';
      }
    });
  }

  function toggleAudio() {
    audioEnabled = !audioEnabled;
    if (audioEnabled) {
      ensureAudioContext();
      playTone(523.25, 659.25, 0.14, 0.032);
    }
    syncAudioButtons();
  }

  /* ========================================================================
     TIMERS & FLASH EFFECT
     ======================================================================== */
  function clearIntroTimers() {
    while (introTimers.length > 0) {
      window.clearTimeout(introTimers.pop());
    }
  }

  function triggerFlash(durationMs) {
    if (!flashEl || isReducedMotion) return;
    if (flashTimer !== null) {
      window.clearTimeout(flashTimer);
      flashTimer = null;
    }
    flashEl.style.setProperty('--flash-duration', (durationMs || 260) + 'ms');
    flashEl.classList.remove('is-flashing');
    // Force reflow to restart animation reliably
    void flashEl.offsetWidth;
    flashEl.classList.add('is-flashing');
    flashTimer = window.setTimeout(function () {
      flashEl.classList.remove('is-flashing');
      flashTimer = null;
    }, (durationMs || 260) + 40);
  }

  function setState(nextState) {
    currentState = nextState;
    body.setAttribute('data-state', nextState);
  }

  function setIntroStep(step) {
    body.setAttribute('data-intro-step', String(step));
  }

  /* ========================================================================
     STATE MACHINE TRANSITIONS
     ======================================================================== */
  function startIntroTrailer() {
    clearIntroTimers();
    setState(STATES.INTRO_TRAILER);
    if (introTrailerSlot) {
      introTrailerSlot.hidden = false;
      introTrailerSlot.setAttribute('aria-hidden', 'false');
    }
    if (skipIntroBtn) {
      skipIntroBtn.focus();
    }
  }

  function skipIntro() {
    if (currentState === STATES.INTRO_TRAILER) {
      if (introTrailerSlot) {
        introTrailerSlot.hidden = true;
        introTrailerSlot.setAttribute('aria-hidden', 'true');
      }
      enterTitleIdle();
      return;
    }
    if (currentState === STATES.TITLE_INTRO) {
      enterTitleIdle();
    }
  }

  function startTitleIntro() {
    clearIntroTimers();

    if (introTrailerSlot) {
      introTrailerSlot.hidden = true;
      introTrailerSlot.setAttribute('aria-hidden', 'true');
    }

    if (isReducedMotion) {
      enterTitleIdle();
      return;
    }

    setState(STATES.TITLE_INTRO);
    setIntroStep(0);
    triggerFlash(260);

    // Calibrated Sapphire-inspired entrance (~2.15s total, skippable anytime)
    introTimers.push(window.setTimeout(function () {
      setIntroStep(1); // Logo appears centered with radial pulse & diagonal sheen
    }, 160));

    introTimers.push(window.setTimeout(function () {
      setIntroStep(2); // Logo rises to upper third & subtitle appears
    }, 1050));

    introTimers.push(window.setTimeout(function () {
      setIntroStep(3); // Abyss reveal + Guardian SVG + bubbles + circuit ignition
    }, 1350));

    introTimers.push(window.setTimeout(function () {
      enterTitleIdle(); // PRESS START activates with calm cadence
    }, 2150));
  }

  function enterTitleIdle() {
    clearIntroTimers();
    if (introTrailerSlot) {
      introTrailerSlot.hidden = true;
      introTrailerSlot.setAttribute('aria-hidden', 'true');
    }
    if (portfolioShell) {
      portfolioShell.hidden = true;
    }
    setIntroStep(3);
    setState(STATES.TITLE_IDLE);
  }

  function selectSection(sectionId, moveFocus) {
    const validId = SECTION_IDS.indexOf(sectionId) !== -1 ? sectionId : 'work';
    activeSection = validId;
    body.setAttribute('data-active-section', validId);

    tabButtons.forEach(function (tab) {
      const isSelected = tab.getAttribute('data-section') === validId;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (isSelected && moveFocus) {
        tab.focus();
      }
    });

    SECTION_IDS.forEach(function (id) {
      if (panels[id]) {
        panels[id].hidden = id !== validId;
      }
    });
  }

  function openPortfolio(sectionId) {
    clearIntroTimers();
    const target = SECTION_IDS.indexOf(sectionId) !== -1 ? sectionId : 'work';
    const wasOpen = currentState === STATES.PORTFOLIO_OPEN;

    if (!wasOpen) {
      triggerFlash(220);
      playTone(392.0, 587.33, 0.16, 0.036);
    }

    if (introTrailerSlot) {
      introTrailerSlot.hidden = true;
      introTrailerSlot.setAttribute('aria-hidden', 'true');
    }

    setIntroStep(3);
    selectSection(target, false);
    if (portfolioShell) {
      portfolioShell.hidden = false;
    }
    setState(STATES.PORTFOLIO_OPEN);
    window.scrollTo(0, 0);

    // Move keyboard focus cleanly into the active navigation tab
    const activeTab = document.getElementById('tab-' + target);
    if (activeTab) {
      window.setTimeout(function () {
        activeTab.focus({ preventScroll: true });
      }, 60);
    }
  }

  function returnToTitle() {
    playTone(440.0, 329.63, 0.14, 0.028);
    if (portfolioShell) {
      portfolioShell.hidden = true;
    }
    setIntroStep(3);
    setState(STATES.TITLE_IDLE);
    window.scrollTo(0, 0);
    if (pressStartBtn) {
      pressStartBtn.focus({ preventScroll: true });
    }
  }

  /* ========================================================================
     DIRECT EMAIL CONTACT (Zero fabricated email displayed)
     ======================================================================== */
  function initEmailControl() {
    if (!directEmailBtn) return;

    const cleanEmail = CONTACT_EMAIL.trim();
    if (cleanEmail && directEmailSub) {
      directEmailSub.textContent = cleanEmail + ' (click to email & copy)';
    }

    directEmailBtn.addEventListener('click', function () {
      const subject = encodeURIComponent(DEFAULT_MAIL_SUBJECT);
      if (cleanEmail) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(cleanEmail).then(function () {
            if (emailCopyStatus) {
              emailCopyStatus.textContent = 'Email copied to clipboard: ' + cleanEmail;
              emailCopyStatus.hidden = false;
            }
          }).catch(function () {});
        }
        window.location.href = 'mailto:' + cleanEmail + '?subject=' + subject;
      } else {
        window.location.href = 'mailto:?subject=' + subject;
      }
    });
  }

  /* ========================================================================
     EVENT LISTENERS
     ======================================================================== */
  function bindEvents() {
    // Skip hook for future 3-act intro trailer
    if (skipIntroBtn) {
      skipIntroBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        skipIntro();
      });
    }

    // Never trap user during TITLE_INTRO: click anywhere skips to TITLE_IDLE
    if (titleStage) {
      titleStage.addEventListener('click', function (event) {
        if (currentState !== STATES.TITLE_INTRO) return;
        const target = event.target;
        if (target && target.closest && (target.closest('#quick-hire-btn') || target.closest('#audio-toggle-btn'))) {
          return;
        }
        skipIntro();
      });
    }

    // PRESS START button
    if (pressStartBtn) {
      pressStartBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        if (currentState === STATES.TITLE_INTRO) {
          skipIntro();
          return;
        }
        openPortfolio('work');
      });
    }

    // Discreet recruiter shortcut: Hire Me / CV
    if (quickHireBtn) {
      quickHireBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        openPortfolio('hire');
      });
    }

    // Return to Title Screen buttons
    if (backToTitleBtn) {
      backToTitleBtn.addEventListener('click', returnToTitle);
    }
    if (backToTitleMobileBtn) {
      backToTitleMobileBtn.addEventListener('click', returnToTitle);
    }

    // Synced audio toggle buttons
    audioButtons.forEach(function (btn) {
      btn.addEventListener('click', function (event) {
        event.stopPropagation();
        toggleAudio();
      });
    });

    // Sidebar menu tab clicks & keyboard arrow navigation
    tabButtons.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        const targetSection = tab.getAttribute('data-section');
        if (targetSection !== activeSection) {
          playTone(587.33, 659.25, 0.08, 0.025);
        }
        selectSection(targetSection, false);
      });

      tab.addEventListener('keydown', function (event) {
        let nextIndex = null;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          nextIndex = (index + 1) % tabButtons.length;
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabButtons.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          const nextTab = tabButtons[nextIndex];
          playTone(587.33, 659.25, 0.07, 0.022);
          selectSection(nextTab.getAttribute('data-section'), true);
        }
      });
    });

    // Global keyboard shortcuts (Enter, Space, Escape)
    document.addEventListener('keydown', function (event) {
      const key = event.key;
      const target = event.target;
      const isInteractiveTarget = target && target.closest && target.closest('button, a, input, textarea, select');

      if (currentState === STATES.INTRO_TRAILER) {
        if (key === 'Enter' || key === ' ' || key === 'Escape') {
          event.preventDefault();
          skipIntro();
        }
        return;
      }

      if (currentState === STATES.TITLE_INTRO) {
        if (key === 'Enter' || key === ' ' || key === 'Escape') {
          if (target && target.closest && (target.closest('#quick-hire-btn') || target.closest('#audio-toggle-btn'))) {
            return;
          }
          event.preventDefault();
          skipIntro();
        }
        return;
      }

      if (currentState === STATES.TITLE_IDLE) {
        if ((key === 'Enter' || key === ' ') && !isInteractiveTarget) {
          event.preventDefault();
          openPortfolio('work');
        }
        return;
      }

      if (currentState === STATES.PORTFOLIO_OPEN) {
        if (key === 'Escape') {
          event.preventDefault();
          returnToTitle();
        }
      }
    });

    // React dynamically to system reduced-motion changes
    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', handleMotionPreferenceChange);
    } else if (reducedMotionQuery.addListener) {
      reducedMotionQuery.addListener(handleMotionPreferenceChange);
    }
  }

  function handleMotionPreferenceChange(event) {
    isReducedMotion = event.matches;
    if (window.AbyssalBubbles) {
      window.AbyssalBubbles.setReducedMotion(isReducedMotion);
    }
    if (isReducedMotion && currentState === STATES.TITLE_INTRO) {
      enterTitleIdle();
    }
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  function init() {
    if (window.AbyssalBubbles) {
      window.AbyssalBubbles.init(backCanvas, frontCanvas, { reducedMotion: isReducedMotion });
    }

    syncAudioButtons();
    initEmailControl();
    bindEvents();

    if (ENABLE_INTRO_TRAILER && !isReducedMotion) {
      startIntroTrailer();
    } else {
      startTitleIntro();
    }
  }

  init();
})();
