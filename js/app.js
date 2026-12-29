/**
 * Israel Batista — Single-Page Underwater Portfolio Controller
 * Features:
 *  - Seamless Title Screen -> Enter / PRESS START smooth dive to #hire-me
 *  - Bilingual EN / ES switcher (default EN) + dynamic single primary CV download button
 *  - 3-Tab Verified SVG Metrics & 24-Month Histogram (OPSEC-safe)
 *  - Ultra-light Interactive SVG Footprint Map (DO: SDO/SCB + US + "Choose Next Pin")
 *  - Scalable Data-Driven Project Grid & Category Filter (reads js/data.js)
 *  - Optional Web Audio tones (muted by default)
 */
(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  /* ========================================================================
     STATE & DOM REFERENCES
     ======================================================================== */
  let lang = 'en';
  try {
    const saved = window.localStorage.getItem('ib_portfolio_lang');
    if (saved === 'es' || saved === 'en') lang = saved;
  } catch (e) {}

  let panelMode = 'overview'; // 'overview' | 'region' | 'open'
  let activeRegionKey = 'sdo';
  let activeMapPill = 'overview';
  let highlightedRegionKeys = [];
  let selectedOpenPlaceName = '';
  let expandedProjectId = null;
  let expandedServiceId = null;
  let expandedExpId = null;
  let leafletMap = null;
  let leafletGeoLayer = null;
  let leafletLoadingPromise = null;
  let selectedOpenLayer = null;
  let activeHoverLayer = null;
  let sharedHoverTooltip = null;
  let audioCtx = null;
  let audioEnabled = false;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = reducedMotionQuery.matches;

  const oceanPulse = document.getElementById('ocean-pulse');
  const topScrollVeil = document.getElementById('top-scroll-veil');
  const surfaceNav = document.getElementById('surfaceNav');
  const pressStartBtn = document.getElementById('press-start-btn');
  const bubbleShockwave = document.getElementById('bubble-shockwave');
  const bubbleBurstLayer = document.getElementById('bubble-burst-layer');
  const heroStage = document.getElementById('hero-stage');

  /* Pooled one-shot bubble burst state */
  const BURST_COUNT = 18;
  let burstDroplets = null;
  let isBubblePopping = false;
  let bubbleRestoreTimer = null;

  /* Cached zero-reflow top-edge alpha fade arrays */
  let fadeEls = [];
  let fadeMetric = new Float32Array(0);
  let fadeIsBottom = new Uint8Array(0);
  let fadeState = new Uint8Array(0);
  let fadeResizeTimer = null;

  const langOptBtns = Array.prototype.slice.call(document.querySelectorAll('[data-lang-opt]'));
  const ecoToggleBtn = document.getElementById('ecoToggle');
  const audioToggleBtn = document.getElementById('audioToggle');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  let ecoMode = false;
  try {
    ecoMode = window.localStorage.getItem('ib_portfolio_eco') === '1';
  } catch (e) {}

  const hudCvBtn = document.getElementById('hud-cv-btn');
  const hudCvLabel = document.getElementById('hud-cv-label');
  const primaryCvBtn = document.getElementById('primary-cv-btn');
  const primaryCvLabel = document.getElementById('primary-cv-label');
  const primaryCvSub = document.getElementById('primary-cv-sub');

  const directEmailBtn = document.getElementById('direct-email-btn');
  const emailCopyStatus = document.getElementById('email-copy-status');
  const nextPinBanner = document.getElementById('next-pin-banner');

  const kpiGrid = document.getElementById('kpi-grid');
  const socPillarsGrid = document.getElementById('soc-pillars-grid');
  const servicesGrid = document.getElementById('services-grid');
  const aboutSection = document.getElementById('about');
  const unifiedPanelEl = document.getElementById('unified-territory-panel');
  const footerEmailBtn = document.getElementById('footer-email-btn');
  const footerEmailToast = document.getElementById('footer-email-toast');
  let emailToastTimer = null;

  const mapContainer = document.getElementById('footprint-leaflet-map');
  const mapLazyStatus = document.getElementById('map-lazy-status');
  const mapQuickPills = Array.prototype.slice.call(document.querySelectorAll('[data-loc-btn]'));

  const projectsGrid = document.getElementById('projects-grid');

  const hireRolesList = document.getElementById('hire-roles-list');
  const credsList = document.getElementById('creds-list');
  const frameworksList = document.getElementById('frameworks-list');
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('.surface-links a[data-section]'));
  let spySectionsCache = [];

  /* ========================================================================
     UTILITIES
     ======================================================================== */
  function getDict() {
    return DATA.i18n[lang] || DATA.i18n.en;
  }

  function getNested(obj, path) {
    return path.split('.').reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : undefined;
    }, obj);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function triggerPulse() {
    if (!oceanPulse || isReducedMotion) return;
    oceanPulse.classList.remove('is-active');
    void oceanPulse.offsetWidth;
    oceanPulse.classList.add('is-active');
  }

  function diveToSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;
    triggerPulse();
    playTone(392.0, 587.33, 0.16, 0.032);
    target.scrollIntoView({ behavior: isReducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  /* ========================================================================
     OPTIONAL SUBTLE UI AUDIO (Muted by default)
     ======================================================================== */
  function ensureAudioContext() {
    if (audioCtx) return audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, durationSec, gainPeak) {
    if (!audioEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak || 0.03, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  /* ========================================================================
     BILINGUAL i18n + DYNAMIC SINGLE CV SWITCH
     ======================================================================== */
  function applyLanguage() {
    const dict = getDict();
    document.documentElement.lang = lang;
    document.body.setAttribute('data-lang', lang);

    langOptBtns.forEach(function (btn) {
      const active = btn.getAttribute('data-lang-opt') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    /* Static text nodes */
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const val = getNested(dict, el.getAttribute('data-i18n'));
      if (typeof val === 'string') el.textContent = val;
    });

    /* SVG text labels */
    document.querySelectorAll('[data-i18n-svg]').forEach(function (el) {
      const val = getNested(dict, el.getAttribute('data-i18n-svg'));
      if (typeof val === 'string') el.textContent = val;
    });

    /* CV links open in new browser tab (no forced auto-download) */
    const cvInfo = DATA.contact.cv[lang] || DATA.contact.cv.en;
    if (primaryCvBtn) {
      primaryCvBtn.setAttribute('href', cvInfo.href);
      primaryCvBtn.removeAttribute('download');
      primaryCvBtn.setAttribute('target', '_blank');
      primaryCvBtn.setAttribute('rel', 'noopener noreferrer');
    }
    if (primaryCvLabel) primaryCvLabel.textContent = cvInfo.label;
    if (primaryCvSub) primaryCvSub.textContent = cvInfo.sub;
    if (hudCvBtn) {
      hudCvBtn.setAttribute('href', cvInfo.href);
      hudCvBtn.removeAttribute('download');
      hudCvBtn.setAttribute('target', '_blank');
      hudCvBtn.setAttribute('rel', 'noopener noreferrer');
    }
    if (hudCvLabel) hudCvLabel.textContent = cvInfo.shortLabel;

    /* Render dynamic lists & modules */
    renderRolesAndStory();
    renderSocPillars();
    renderKpis();
    renderUnifiedPanel();
    renderProjects();
    renderServices();
    refreshFadeTargets();
  }

  function renderSocPillars() {
    if (!socPillarsGrid || !Array.isArray(DATA.socPillars)) return;
    socPillarsGrid.innerHTML = DATA.socPillars.map(function (p, i) {
      const copy = p[lang] || p.en;
      return '<div class="crystal-bubble-slot crystal-slot--' + (i + 1) + '">' +
        '<article class="crystal-bubble capability-bubble">' +
          '<div class="crystal-bubble-inner bubble-inner-text">' +
            '<h3 class="pillar-title">' + escapeHtml(copy.title) + '</h3>' +
            '<p class="bubble-stack-line">' + escapeHtml(copy.stack || '') + '</p>' +
          '</div>' +
        '</article>' +
      '</div>';
    }).join('');
  }

  function buildServiceMailto(serviceTitle) {
    const email = DATA.contact.email;
    let subject;
    let body;
    if (lang === 'es') {
      subject = 'Solicitud de Servicio: ' + serviceTitle + ' — [Nombre / Empresa]';
      body = 'Hola Israel,\n\n' +
        'Me interesa solicitar información y alcance para el servicio de ' + serviceTitle + '.\n\n' +
        '- Empresa / Proyecto: \n' +
        '- Contexto o necesidad principal: \n' +
        '- Plazo estimado: \n\n' +
        'Quedo atento/a para coordinar una breve llamada o intercambio por correo.\n\n' +
        'Saludos,';
    } else {
      subject = 'Service Inquiry: ' + serviceTitle + ' — [Name / Company]';
      body = 'Hi Israel,\n\n' +
        'I would like to request scope and availability details for ' + serviceTitle + '.\n\n' +
        '- Company / Project: \n' +
        '- Primary context or goal: \n' +
        '- Estimated timeline: \n\n' +
        'Looking forward to connecting via email or scheduling a brief call.\n\n' +
        'Best regards,';
    }
    return 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function renderServices() {
    if (!servicesGrid || !Array.isArray(DATA.services)) return;
    const dict = getDict();
    const ctaLabel = (dict.services && dict.services.cta) || 'Request Scope';
    servicesGrid.innerHTML = DATA.services.map(function (s) {
      const copy = s[lang] || s.en;
      const isOpen = expandedServiceId === s.id;
      const badgeHtml = copy.badge
        ? '<span class="service-signature-badge">' + escapeHtml(copy.badge) + '</span>'
        : '';
      const toolsLine = (s.tags || []).join(' · ');
      const mailHref = buildServiceMailto(copy.title);
      return '<article class="service-row' + (isOpen ? ' is-open' : '') + (s.signature ? ' is-signature' : '') + '" data-service-id="' + escapeHtml(s.id) + '">' +
        '<button type="button" class="service-row-trigger" data-service-toggle="' + escapeHtml(s.id) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-controls="srv-panel-' + escapeHtml(s.id) + '">' +
          '<span class="service-row-heading">' +
            '<span class="service-title">' + escapeHtml(copy.title) + '</span>' +
            badgeHtml +
          '</span>' +
          '<span class="service-row-icon" aria-hidden="true">+</span>' +
        '</button>' +
        '<div id="srv-panel-' + escapeHtml(s.id) + '" class="service-collapse' + (isOpen ? ' is-open' : '') + '">' +
          '<div class="service-collapse-inner">' +
            '<p class="service-desc">' + escapeHtml(copy.desc) + '</p>' +
            '<p class="service-tools-line">' + escapeHtml(toolsLine) + '</p>' +
            '<div class="service-foot">' +
              '<a class="service-cta" href="' + escapeHtml(mailHref) + '">' + escapeHtml(ctaLabel) + ' <span aria-hidden="true">&rarr;</span></a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function buildNextPinMailto(placeName) {
    const email = DATA.contact.email;
    let subject;
    let body;
    if (placeName) {
      if (lang === 'es') {
        subject = 'Próxima Base de Operaciones — ' + placeName + ' (Israel Batista)';
        body = 'Hola Israel,\n\n' +
          'Vi tu portafolio y me gustaría conversar sobre una oportunidad remota o presencial vinculada a ' + placeName + '.\n\n' +
          '- Empresa / Equipo: \n' +
          '- Rol o necesidad principal: \n\n' +
          'Quedo atento para coordinar.\n\nSaludos,';
      } else {
        subject = 'Next Base of Operations — ' + placeName + ' (Israel Batista)';
        body = 'Hi Israel,\n\n' +
          'I viewed your portfolio and would like to connect about a remote or on-site opportunity connected to ' + placeName + '.\n\n' +
          '- Company / Team: \n' +
          '- Role or primary focus: \n\n' +
          'Looking forward to hearing from you.\n\nBest regards,';
      }
    } else if (lang === 'es') {
      subject = 'Oportunidad de Ciberseguridad — Próximo Destino en el Mapa (Israel Batista)';
      body = 'Hola Israel,\n\nMe gustaría conversar sobre una oportunidad para sumar a nuestro equipo en tu mapa.\n\nSaludos,';
    } else {
      subject = 'Security Opportunity — Next Pin on Map (Israel Batista)';
      body = 'Hi Israel,\n\nI would like to connect about a security opportunity to add our team to your map.\n\nBest regards,';
    }
    return 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function renderUnifiedPanel() {
    mapQuickPills.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-loc-btn') === activeMapPill);
    });
    if (!unifiedPanelEl) return;

    const dict = getDict();
    const mapDict = dict.map || {};
    const storyDict = dict.story || {};

    /* State C: Open Territory Invite (Hides ALL experience entries) */
    if (panelMode === 'open') {
      const placeName = selectedOpenPlaceName || mapDict.openDefaultName || 'this region';
      const msg = (mapDict.openMsg || "I haven't worked in {name} yet — you can make this my next base of operations.").replace('{name}', placeName);
      const ctaText = (mapDict.openCta || 'Put {name} on this map').replace('{name}', placeName);
      unifiedPanelEl.innerHTML =
        '<button type="button" class="panel-reset-btn" data-panel-reset="1">' + escapeHtml(mapDict.resetOpen || '← Back to all experience') + '</button>' +
        '<div class="open-territory-view">' +
          '<span class="map-status-pill is-amber">' + escapeHtml(mapDict.openBadge || 'Open Territory') + '</span>' +
          '<h3 class="open-territory-title">' + escapeHtml(placeName) + '</h3>' +
          '<p class="open-territory-msg">' + escapeHtml(msg) + '</p>' +
          '<p class="open-territory-meta">' + escapeHtml(mapDict.openMeta || 'Remote or On-Site · Ready to Deploy') + '</p>' +
          '<a href="' + escapeHtml(buildNextPinMailto(placeName)) + '" class="open-territory-cta">' +
            '<span aria-hidden="true">&#9733;</span> ' +
            '<span>' + escapeHtml(ctaText) + '</span> ' +
            '<span aria-hidden="true">&rarr;</span>' +
          '</a>' +
        '</div>';
      return;
    }

    /* State B: Filtered Worked Region (Shows ONLY roles for selected city/region) */
    if (panelMode === 'region') {
      const loc = DATA.locations[activeRegionKey] || DATA.locations.sdo;
      const copy = loc[lang] || loc.en;
      const entriesHtml = (copy.entries || []).map(function (entry) {
        const skillsHtml = entry.skills
          ? '<p class="exp-acc-skills">' + escapeHtml(entry.skills) + '</p>'
          : '';
        return '<article class="region-role-card">' +
          '<div class="map-role-head">' +
            '<span class="map-role-org">' + escapeHtml(entry.org) + '</span>' +
            '<span class="map-role-period">' + escapeHtml(entry.period) + '</span>' +
          '</div>' +
          '<p class="region-role-title">' + escapeHtml(entry.role) + '</p>' +
          '<p class="region-role-desc">' + escapeHtml(entry.desc) + '</p>' +
          skillsHtml +
        '</article>';
      }).join('');

      unifiedPanelEl.innerHTML =
        '<button type="button" class="panel-reset-btn" data-panel-reset="1">' + escapeHtml(mapDict.resetRegion || '← Show all experience (World)') + '</button>' +
        '<span class="map-status-pill">' + escapeHtml(copy.status) + '</span>' +
        '<h3 class="exp-sidebar-heading region-panel-title">' + escapeHtml(copy.title) + '</h3>' +
        '<p class="region-panel-coords">' + escapeHtml(loc.coords) + (loc.metaRight ? ' · ' + escapeHtml(loc.metaRight) : '') + '</p>' +
        '<div class="region-roles-stack">' + entriesHtml + '</div>' +
        '<a href="' + escapeHtml(buildNextPinMailto('')) + '" class="next-pin-cta">' +
          '<span class="next-pin-star" aria-hidden="true">&#9733;</span> ' +
          '<span>' + escapeHtml(mapDict.ctaNextPin || 'You choose the next pin on this map') + '</span> ' +
          '<span aria-hidden="true">&rarr;</span>' +
        '</a>';
      return;
    }

    /* State A: Default World / Overview (All 4 collapsible experiences) */
    const rowsHtml = (DATA.experienceTimeline || []).map(function (item) {
      const copy = item[lang] || item.en;
      const isOpen = expandedExpId === item.id;
      const hiClass = item.highlight ? ' is-current' : '';
      const progHtml = copy.progression
        ? '<span class="exp-progression">' + escapeHtml(copy.progression) + '</span>'
        : '';
      const orgHtml = copy.org
        ? ' <span class="exp-org">· ' + escapeHtml(copy.org) + '</span>'
        : '';
      const skillsText = copy.skills || item.skills || '';
      const skillsHtml = skillsText
        ? '<p class="exp-acc-skills">' + escapeHtml(skillsText) + '</p>'
        : '';
      return '<article class="exp-acc-row' + hiClass + (isOpen ? ' is-open' : '') + '" data-exp-id="' + escapeHtml(item.id) + '" role="listitem">' +
        '<button type="button" class="exp-acc-trigger" data-exp-toggle="' + escapeHtml(item.id) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-controls="exp-panel-' + escapeHtml(item.id) + '">' +
          '<span class="exp-acc-head">' +
            '<span class="exp-meta-row">' +
              '<span class="exp-period">' + escapeHtml(copy.period) + '</span>' +
              progHtml +
              '<span class="exp-location">' + escapeHtml(copy.location) + '</span>' +
            '</span>' +
            '<span class="exp-acc-title">' + escapeHtml(copy.role) + orgHtml + '</span>' +
          '</span>' +
          '<span class="exp-acc-icon" aria-hidden="true">+</span>' +
        '</button>' +
        '<div id="exp-panel-' + escapeHtml(item.id) + '" class="exp-acc-collapse' + (isOpen ? ' is-open' : '') + '">' +
          '<div class="exp-acc-collapse-inner">' +
            '<p class="exp-desc">' + escapeHtml(copy.desc) + '</p>' +
            skillsHtml +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    unifiedPanelEl.innerHTML =
      '<p class="section-kicker exp-sidebar-kicker">' + escapeHtml(storyDict.expKicker || 'CAREER TRAJECTORY // ALL LOCATIONS') + '</p>' +
      '<h3 class="exp-sidebar-heading">' + escapeHtml(storyDict.expTitle || 'Experience') + '</h3>' +
      '<div class="exp-accordion" role="list">' + rowsHtml + '</div>' +
      '<a href="' + escapeHtml(buildNextPinMailto('')) + '" class="next-pin-cta">' +
        '<span class="next-pin-star" aria-hidden="true">&#9733;</span> ' +
        '<span>' + escapeHtml(mapDict.ctaNextPin || 'You choose the next pin on this map') + '</span> ' +
        '<span aria-hidden="true">&rarr;</span>' +
      '</a>';
  }

  function resetToOverview(shouldFly) {
    panelMode = 'overview';
    activeMapPill = 'overview';
    expandedExpId = null;
    selectedOpenLayer = null;
    selectedOpenPlaceName = '';
    highlightedRegionKeys = [];
    clearActiveHover();
    renderUnifiedPanel();
    restyleGeoLayers();
    refreshFadeTargets();
    if (shouldFly) {
      ensureLeafletMap().then(function () {
        restyleGeoLayers();
        flyToMapTarget('overview');
      });
    }
  }

  function selectWorkedRegion(key, shouldFly) {
    panelMode = 'region';
    activeRegionKey = key;
    activeMapPill = key;
    expandedExpId = null;
    selectedOpenLayer = null;
    selectedOpenPlaceName = '';
    highlightedRegionKeys = [key];
    clearActiveHover();
    renderUnifiedPanel();
    restyleGeoLayers();
    refreshFadeTargets();
    if (shouldFly) {
      ensureLeafletMap().then(function () {
        restyleGeoLayers();
        flyToMapTarget(key);
      });
    }
  }

  function selectOpenTerritory(layer, placeName) {
    panelMode = 'open';
    activeMapPill = '';
    expandedExpId = null;
    selectedOpenLayer = layer;
    selectedOpenPlaceName = placeName;
    highlightedRegionKeys = [];
    clearActiveHover();
    renderUnifiedPanel();
    restyleGeoLayers();
    refreshFadeTargets();
  }

  function syncMapToExperience(item) {
    if (!item) return;
    selectedOpenLayer = null;
    selectedOpenPlaceName = '';
    const target = item.mapTarget || 'jabil-dr';
    if (target === 'jabil-dr') {
      highlightedRegionKeys = ['sdo', 'scb'];
    } else if (target === 'md-us') {
      highlightedRegionKeys = ['md'];
    } else {
      highlightedRegionKeys = ['sdo'];
    }
    restyleGeoLayers();
    ensureLeafletMap().then(function () {
      if (!leafletMap) return;
      restyleGeoLayers();
      if (target === 'jabil-dr') {
        leafletMap.flyToBounds(MAP_JABIL_DR_BOUNDS, { padding: [24, 24], duration: 0.9 });
      } else if (target === 'contraloria-sdo') {
        leafletMap.flyTo([18.476, -69.915], 11, { duration: 0.9 });
      } else if (target === 'outplex-sdo') {
        leafletMap.flyTo([18.486, -69.931], 10, { duration: 0.9 });
      } else if (target === 'md-us') {
        leafletMap.flyTo([38.55, -76.10], 7, { duration: 0.9 });
      }
    });
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        fallbackCopyText(text);
      });
    }
    fallbackCopyText(text);
    return Promise.resolve();
  }

  function fallbackCopyText(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
  }

  function renderRolesAndStory() {
    const dict = getDict();
    if (hireRolesList) {
      hireRolesList.innerHTML = dict.hire.roles
        .map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; })
        .join('');
    }
    if (credsList) {
      credsList.innerHTML = dict.story.creds
        .map(function (c) {
          return '<li><span class="cred-title">' + escapeHtml(c.title) + '</span><span class="cred-meta">' + escapeHtml(c.meta) + '</span></li>';
        })
        .join('');
    }
    if (frameworksList) {
      frameworksList.innerHTML = dict.story.fws
        .map(function (f) {
          return '<div class="fw-item"><span class="fw-code">' + escapeHtml(f.code) + '</span><p>' + escapeHtml(f.desc) + '</p></div>';
        })
        .join('');
    }
  }

  /* ========================================================================
     METRICS: RISK-FOCUSED KPI CARDS
     ======================================================================== */
  function renderKpis() {
    if (!kpiGrid) return;
    kpiGrid.innerHTML = DATA.kpis.map(function (k) {
      const copy = k[lang] || k.en;
      const cls = k.tone === 'amber' ? 'kpi-card kpi-card-amber' : 'kpi-card';
      return '<div class="' + cls + '">' +
        '<p class="kpi-value">' + escapeHtml(k.value) + '<span>' + escapeHtml(k.suffix) + '</span></p>' +
        '<p class="kpi-label">' + escapeHtml(copy.label) + '</p>' +
        '<p class="kpi-detail">' + escapeHtml(copy.detail) + '</p>' +
      '</div>';
    }).join('');
  }

  /* ========================================================================
     UNIFIED 2D INTERACTIVE GLOBAL WORLD MAP (Strictly lazy-loaded via IO)
     ======================================================================== */
  const MAP_OVERVIEW_BOUNDS = [[-24, -120], [54, 24]];
  const MAP_JABIL_DR_BOUNDS = [[18.20, -70.40], [18.74, -69.52]];
  const MAP_DR_BOUNDS = [[17.48, -72.02], [19.98, -68.30]];

  function loadStylesheetOnce(href) {
    return new Promise(function (resolve, reject) {
      const existing = document.querySelector('link[href="' + href + '"]');
      if (existing) { resolve(); return; }
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.crossOrigin = 'anonymous';
      link.onload = resolve;
      link.onerror = reject;
      document.head.appendChild(link);
    });
  }

  function loadScriptOnce(src) {
    return new Promise(function (resolve, reject) {
      if (window.L) { resolve(); return; }
      const existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.crossOrigin = 'anonymous';
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function buildGeodesicArc(fromLatLng, toLatLng, steps) {
    const pts = [];
    const midLat = (fromLatLng[0] + toLatLng[0]) * 0.5 + 1.8;
    const midLng = (fromLatLng[1] + toLatLng[1]) * 0.5 + 5.6;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const u = 1 - t;
      pts.push([
        u * u * fromLatLng[0] + 2 * u * t * midLat + t * t * toLatLng[0],
        u * u * fromLatLng[1] + 2 * u * t * midLng + t * t * toLatLng[1]
      ]);
    }
    return pts;
  }

  function getRegionStyle(feature, isSelected, isHover) {
    const props = feature.properties || {};
    const key = props.regionKey;
    if (isSelected || isHover) {
      return {
        fillColor: '#F59E0B',
        fillOpacity: 0.32,
        color: '#F59E0B',
        weight: 1.8
      };
    }
    if (key) {
      return {
        fillColor: '#38BDF8',
        fillOpacity: 0.34,
        color: '#38BDF8',
        weight: 1.5
      };
    }
    return {
      fillColor: '#0F203A',
      fillOpacity: 0.42,
      color: 'rgba(125, 211, 252, 0.22)',
      weight: 0.8
    };
  }

  function isLayerSelected(layer) {
    const props = layer && layer.feature && layer.feature.properties;
    if (!props) return false;
    if (props.regionKey) {
      return panelMode !== 'open' && highlightedRegionKeys.indexOf(props.regionKey) !== -1;
    }
    return panelMode === 'open' && selectedOpenLayer === layer;
  }

  function clearActiveHover() {
    if (activeHoverLayer) {
      activeHoverLayer.setStyle(getRegionStyle(activeHoverLayer.feature, isLayerSelected(activeHoverLayer), false));
      activeHoverLayer = null;
    }
    if (leafletMap && sharedHoverTooltip) {
      leafletMap.closeTooltip(sharedHoverTooltip);
    }
  }

  function restyleGeoLayers() {
    if (!leafletGeoLayer) return;
    leafletGeoLayer.eachLayer(function (layer) {
      const props = layer.feature && layer.feature.properties;
      if (!props) return;
      layer.setStyle(getRegionStyle(layer.feature, isLayerSelected(layer), false));
    });
  }

  function flyToMapTarget(key) {
    if (!leafletMap) return;
    if (key === 'overview') {
      leafletMap.flyToBounds(MAP_OVERVIEW_BOUNDS, { padding: [18, 18], duration: 0.85 });
    } else if (key === 'sdo') {
      leafletMap.flyToBounds(MAP_DR_BOUNDS, { padding: [18, 18], duration: 0.85 });
    } else if (key === 'scb') {
      leafletMap.flyTo([18.44, -70.11], 9, { duration: 0.85 });
    } else if (key === 'md') {
      leafletMap.flyTo([38.72, -76.45], 7, { duration: 0.85 });
    }
  }

  function ensureLeafletMap() {
    if (!mapContainer) return Promise.resolve();
    if (leafletMap) {
      window.setTimeout(function () {
        if (leafletMap) leafletMap.invalidateSize();
      }, 60);
      return Promise.resolve();
    }
    if (leafletLoadingPromise) return leafletLoadingPromise;

    leafletLoadingPromise = Promise.all([
      loadStylesheetOnce('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.css'),
      loadScriptOnce('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.js'),
      fetch('./data/footprint-adm1.json').then(function (r) {
        if (!r.ok) throw new Error('GeoJSON HTTP ' + r.status);
        return r.json();
      })
    ]).then(function (results) {
      const geojson = results[2];
      const L = window.L;
      if (!L || !mapContainer) return;

      if (mapLazyStatus && mapLazyStatus.parentNode) {
        mapLazyStatus.parentNode.removeChild(mapLazyStatus);
      }

      /* 100% Pure-Vector Transparent Leaflet Map (Zero Raster Tiles, Zero API Keys, Zero Noisy POIs) */
      leafletMap = L.map(mapContainer, {
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: true,
        minZoom: 2,
        maxZoom: 11,
        worldCopyJump: false
      });

      if (leafletMap.attributionControl) {
        leafletMap.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a>');
      }

      sharedHoverTooltip = L.tooltip({
        sticky: false,
        direction: 'top',
        offset: [0, -10],
        opacity: 1,
        className: 'abyssal-leaflet-tooltip',
        interactive: false
      });

      leafletMap.on('zoomstart movestart mouseout', clearActiveHover);
      mapContainer.addEventListener('mouseleave', clearActiveHover);

      leafletMap.fitBounds(MAP_OVERVIEW_BOUNDS, { padding: [18, 18] });

      leafletGeoLayer = L.geoJSON(geojson, {
        style: function (feat) {
          const k = feat.properties && feat.properties.regionKey;
          const isSel = k && panelMode !== 'open' && highlightedRegionKeys.indexOf(k) !== -1;
          return getRegionStyle(feat, isSel, false);
        },
        onEachFeature: function (feat, layer) {
          const props = feat.properties || {};
          const name = props.name || 'Region';
          const isWorked = Boolean(props.regionKey);

          layer.on('mouseover', function (ev) {
            if (activeHoverLayer && activeHoverLayer !== layer) {
              activeHoverLayer.setStyle(getRegionStyle(activeHoverLayer.feature, isLayerSelected(activeHoverLayer), false));
            }
            activeHoverLayer = layer;
            layer.setStyle(getRegionStyle(feat, isLayerSelected(layer), true));
            const tag = isWorked
              ? (lang === 'es' ? 'Trabajado' : 'Worked')
              : (lang === 'es' ? 'Territorio Disponible' : 'Open Territory');
            sharedHoverTooltip
              .setContent(escapeHtml(name) + ' · ' + escapeHtml(tag))
              .setLatLng(ev.latlng);
            leafletMap.openTooltip(sharedHoverTooltip);
          });

          layer.on('mousemove', function (ev) {
            if (activeHoverLayer === layer && sharedHoverTooltip && leafletMap.hasLayer(sharedHoverTooltip)) {
              sharedHoverTooltip.setLatLng(ev.latlng);
            }
          });

          layer.on('mouseout', function () {
            if (activeHoverLayer === layer) {
              clearActiveHover();
            } else {
              layer.setStyle(getRegionStyle(feat, isLayerSelected(layer), false));
            }
          });

          layer.on('click', function () {
            clearActiveHover();
            playTone(493.88, 587.33, 0.08, 0.02);
            if (isWorked) {
              selectWorkedRegion(props.regionKey, false);
            } else {
              selectOpenTerritory(layer, name);
            }
          });
        }
      }).addTo(leafletMap);

      // Subtle dashed geodesic arc linking Santo Domingo <-> Ocean City, Maryland
      L.polyline(buildGeodesicArc([18.4861, -69.9312], [38.3365, -75.0849], 36), {
        color: '#7DD3FC',
        weight: 1.7,
        opacity: 0.72,
        dashArray: '5 6',
        interactive: false
      }).addTo(leafletMap);

      // Interactive glowing beacons on worked hubs
      const beacons = [
        { coords: [18.4861, -69.9312], key: 'sdo', r: 6.5 },
        { coords: [18.4167, -70.1066], key: 'scb', r: 5.5 },
        { coords: [38.3365, -75.0849], key: 'md', r: 6.5 }
      ];
      beacons.forEach(function (b) {
        const marker = L.circleMarker(b.coords, {
          radius: b.r,
          color: '#E0F2FE',
          weight: 1.8,
          fillColor: '#38BDF8',
          fillOpacity: 0.92
        }).addTo(leafletMap);
        marker.on('click', function () {
          clearActiveHover();
          playTone(493.88, 587.33, 0.08, 0.02);
          selectWorkedRegion(b.key, true);
        });
      });

      window.setTimeout(function () {
        if (leafletMap) leafletMap.invalidateSize();
      }, 120);
    }).catch(function () {
      leafletLoadingPromise = null;
      if (mapLazyStatus) {
        mapLazyStatus.textContent = lang === 'es'
          ? 'No se pudo cargar el mapa interactivo.'
          : 'Unable to load interactive map.';
      }
    });

    return leafletLoadingPromise;
  }

  /* ========================================================================
     FRAMELESS CATEGORIZED PROJECT INDEX + CRYSTAL-BUBBLE TRIAD ACCORDION
     ======================================================================== */
  function buildTriadSvg() {
    return '<div class="triad-svg-wrap" aria-hidden="true">' +
      '<svg class="triad-svg" viewBox="0 0 760 112" preserveAspectRatio="xMidYMid meet">' +
        '<defs>' +
          '<linearGradient id="triadBaseGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
            '<stop offset="0%" stop-color="rgba(125,211,252,0.24)"/>' +
            '<stop offset="100%" stop-color="rgba(253,230,138,0.32)"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<line x1="380" y1="10" x2="190" y2="100" stroke="rgba(125,211,252,0.24)" stroke-width="1"/>' +
        '<line x1="380" y1="10" x2="570" y2="100" stroke="rgba(125,211,252,0.24)" stroke-width="1"/>' +
        '<line x1="190" y1="100" x2="570" y2="100" stroke="url(#triadBaseGrad)" stroke-width="1"/>' +
        '<circle cx="380" cy="10" r="3" fill="#7DD3FC"/>' +
        '<circle cx="190" cy="100" r="3" fill="#7DD3FC"/>' +
        '<circle cx="570" cy="100" r="3" fill="#FCD34D"/>' +
      '</svg>' +
    '</div>';
  }

  function renderProjects() {
    if (!projectsGrid) return;
    const dict = getDict();
    const groups = [
      { key: 'automation', label: dict.projects.catAuto || '01 · Automation' },
      { key: 'vm', label: dict.projects.catVm || '02 · Vulnerability Management' },
      { key: 'infra', label: dict.projects.catInfra || '03 · Infrastructure' }
    ];

    projectsGrid.innerHTML = groups.map(function (grp) {
      const items = DATA.projects.filter(function (p) { return p.category === grp.key; });
      if (!items.length) return '';
      const rowsHtml = items.map(function (p) {
        const copy = p[lang] || p.en;
        const isOpen = expandedProjectId === p.id;
        const summary = (p.tags || []).slice(0, 3).join(' · ');
        const allSkills = (p.tags || []).join(' · ');
        const repoHtml = p.repoUrl
          ? '<a class="repo-link" href="' + escapeHtml(p.repoUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(dict.projects.viewRepo) + ' &#8599;</a>'
          : '';

        return '<article class="proj-index-row' + (isOpen ? ' is-open' : '') + '" data-proj-id="' + escapeHtml(p.id) + '">' +
          '<button type="button" class="proj-row-trigger" data-proj-toggle="' + escapeHtml(p.id) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" aria-controls="proj-panel-' + escapeHtml(p.id) + '">' +
            '<span class="proj-row-main">' +
              '<span class="proj-row-title">' + escapeHtml(copy.title) + '</span>' +
              '<span class="proj-row-meta">' + escapeHtml(summary) + '</span>' +
            '</span>' +
            '<span class="proj-row-icon" aria-hidden="true">+</span>' +
          '</button>' +
          '<div id="proj-panel-' + escapeHtml(p.id) + '" class="proj-collapse' + (isOpen ? ' is-open' : '') + '">' +
            '<div class="proj-collapse-inner">' +
              '<div class="triad-layout">' +
                '<div class="triad-bubble triad-bubble--apex">' +
                  '<span class="triad-kicker">' + escapeHtml(dict.projects.triadProblem || '01 · PROBLEM') + '</span>' +
                  '<p class="triad-text">' + escapeHtml(copy.problem) + '</p>' +
                '</div>' +
                buildTriadSvg() +
                '<span class="triad-mobile-stem" aria-hidden="true"></span>' +
                '<div class="triad-base-row">' +
                  '<div class="triad-bubble triad-bubble--left">' +
                    '<span class="triad-kicker">' + escapeHtml(dict.projects.triadSolution || '02 · HOW I SOLVED IT') + '</span>' +
                    '<p class="triad-text">' + escapeHtml(copy.architecture) + '</p>' +
                  '</div>' +
                  '<span class="triad-mobile-stem triad-mobile-stem--amber" aria-hidden="true"></span>' +
                  '<div class="triad-bubble triad-bubble--right">' +
                    '<span class="triad-kicker triad-kicker--amber">' + escapeHtml(dict.projects.triadResult || '03 · RESULT') + '</span>' +
                    '<p class="triad-text">' + escapeHtml(copy.result) + '</p>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="proj-expanded-foot">' +
                '<p class="proj-skills-line"><span>' + escapeHtml(dict.projects.lblSkills || 'Skills & Tools') + ':</span> ' + escapeHtml(allSkills) + '</p>' +
                repoHtml +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>';
      }).join('');

      return '<div class="proj-cat-group">' +
        '<h3 class="proj-cat-heading">' + escapeHtml(grp.label) + '</h3>' +
        '<div class="proj-cat-list">' + rowsHtml + '</div>' +
      '</div>';
    }).join('');
  }

  /* ========================================================================
     ZERO-REFLOW TOP-EDGE SCROLL ALPHA DISSOLVE (0.0ms forced layout on scroll)
     ======================================================================== */
  function refreshFadeTargets() {
    const sy = window.scrollY;
    // Restore previous styles cleanly before measuring
    for (let i = 0; i < fadeEls.length; i += 1) {
      fadeEls[i].style.opacity = '';
      fadeEls[i].style.transform = '';
    }

    const atomicSelector = [
      '#hero-stage .hero-eyebrow',
      '#hero-stage .hero-title',
      '#hero-stage .hero-subtitle',
      '#hero-stage .hero-meta-chips',
      '#bubble-cta-stage',
      '#hero-stage .hero-hint',
      '.ocean-section .section-kicker',
      '.ocean-section .section-title',
      '.ocean-section .section-lead',
      '.about-bio',
      '#next-pin-banner:not([hidden])',
      'body.eco-bubble-fallback .crystal-bubble-slot',
      '.kpi-card',
      '.projects-subheader',
      '.impact-panel-lead',
      '.exp-sidebar-kicker',
      '.exp-sidebar-heading',
      '.exp-acc-row',
      '.projects-index-intro',
      '.proj-cat-heading',
      '.proj-index-row',
      '.service-row',
      '.timeline-card',
      '.unified-territory-panel',
      '.panel-reset-btn',
      '.region-role-card',
      '.open-territory-view',
      '.map-quick-pills',
      '.next-pin-cta',
      '.story-bottom-grid .card-heading',
      '.credential-list li',
      '.fw-item'
    ].join(',');

    const allNodes = Array.prototype.slice.call(document.querySelectorAll(atomicSelector + ', .glass-card'))
      .filter(function (el) { return el.offsetParent !== null; });

    // Deduplicate and measure EVERY tracked element strictly by rect.bottom + sy
    // so tall containers (bubbles, cards) stay at opacity: 1 while scrolling upward
    // and dissolve continuously pixel-by-pixel under #top-scroll-veil.
    const seen = new Set();
    const uniqueNodes = [];
    for (let i = 0; i < allNodes.length; i += 1) {
      if (!seen.has(allNodes[i])) {
        seen.add(allNodes[i]);
        uniqueNodes.push(allNodes[i]);
      }
    }

    const total = uniqueNodes.length;
    fadeEls = new Array(total);
    fadeMetric = new Float32Array(total);
    fadeIsBottom = new Uint8Array(total);
    fadeState = new Uint8Array(total);

    for (let i = 0; i < total; i += 1) {
      const el = uniqueNodes[i];
      const rect = el.getBoundingClientRect();
      fadeEls[i] = el;
      fadeMetric[i] = rect.bottom + sy;
      fadeIsBottom[i] = 1;
      fadeState[i] = 2;
    }

    // Refresh deterministic scroll-spy section bounds in the same layout pass
    spySectionsCache = navLinks.map(function (a) {
      const id = a.getAttribute('data-section');
      const sec = document.getElementById(id);
      if (!sec) return null;
      const r = sec.getBoundingClientRect();
      return { id: id, top: r.top + sy, bottom: r.bottom + sy };
    }).filter(Boolean);

    updateTopEdgeFade(sy);
    updateScrollSpy(sy);
    if (window.AbyssalOcean3D && window.AbyssalOcean3D.refreshCapabilityBubbles) {
      window.AbyssalOcean3D.refreshCapabilityBubbles();
    }
  }

  function updateScrollSpy(sy) {
    if (!navLinks.length || !spySectionsCache.length) return;
    const heroH = heroStage ? heroStage.offsetHeight : window.innerHeight;
    if (sy < heroH * 0.52) {
      navLinks.forEach(function (a) {
        a.classList.remove('is-active');
        a.removeAttribute('aria-current');
      });
      return;
    }

    const docH = document.documentElement.scrollHeight;
    let activeId = spySectionsCache[0].id;
    if (sy + window.innerHeight >= docH - 24) {
      activeId = spySectionsCache[spySectionsCache.length - 1].id;
    } else {
      const probeY = sy + window.innerHeight * 0.45;
      let bestDist = Infinity;
      for (let i = 0; i < spySectionsCache.length; i += 1) {
        const s = spySectionsCache[i];
        if (probeY >= s.top && probeY < s.bottom) {
          activeId = s.id;
          break;
        }
        const dist = Math.min(Math.abs(probeY - s.top), Math.abs(probeY - s.bottom));
        if (dist < bestDist) {
          bestDist = dist;
          activeId = s.id;
        }
      }
    }

    navLinks.forEach(function (a) {
      const active = a.getAttribute('data-section') === activeId;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function updateTopEdgeFade(sy) {
    if (topScrollVeil) {
      topScrollVeil.classList.toggle('is-active', sy > 18);
    }
    const FADE_START = 158;
    const FADE_END = 70;
    const SPAN = FADE_START - FADE_END;

    for (let i = 0; i < fadeEls.length; i += 1) {
      const edgeY = fadeMetric[i] - sy;
      const el = fadeEls[i];
      if (edgeY >= FADE_START) {
        if (fadeState[i] !== 2) {
          el.style.opacity = '';
          el.style.transform = '';
          fadeState[i] = 2;
        }
      } else if (edgeY <= FADE_END) {
        if (fadeState[i] !== 0) {
          el.style.opacity = '0';
          fadeState[i] = 0;
        }
      } else {
        const t = (edgeY - FADE_END) / SPAN;
        el.style.opacity = t.toFixed(3);
        fadeState[i] = 1;
      }
    }
  }

  /* ========================================================================
     ONE-SHOT SELF-TERMINATING BUBBLE POP & RESTORE (0% lingering CPU)
     ======================================================================== */
  function ensureBurstPool() {
    if (burstDroplets || !bubbleBurstLayer) return burstDroplets || [];
    burstDroplets = [];
    for (let i = 0; i < BURST_COUNT; i += 1) {
      const drop = document.createElement('span');
      drop.className = 'burst-droplet';
      bubbleBurstLayer.appendChild(drop);
      burstDroplets.push(drop);
    }
    return burstDroplets;
  }

  function restoreStartBubble() {
    if (bubbleRestoreTimer !== null) {
      window.clearTimeout(bubbleRestoreTimer);
      bubbleRestoreTimer = null;
    }
    if (pressStartBtn) pressStartBtn.classList.remove('is-popping');
    isBubblePopping = false;
  }

  function popStartBubbleAndDive() {
    if (isReducedMotion || ecoMode || !pressStartBtn) {
      diveToSection('capabilities');
      return;
    }
    if (isBubblePopping) return;
    isBubblePopping = true;

    playTone(340, 860, 0.08, 0.028);
    pressStartBtn.classList.remove('is-popping');
    void pressStartBtn.offsetWidth;
    pressStartBtn.classList.add('is-popping');

    if (bubbleShockwave) {
      bubbleShockwave.classList.remove('is-active');
      void bubbleShockwave.offsetWidth;
      bubbleShockwave.classList.add('is-active');
    }

    const drops = ensureBurstPool();
    const rx0 = (pressStartBtn.offsetWidth || 180) * 0.44;
    const ry0 = (pressStartBtn.offsetHeight || 48) * 0.44;

    for (let i = 0; i < drops.length; i += 1) {
      const d = drops[i];
      const ang = (i / drops.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const dist = 46 + Math.random() * 68;
      const bx0 = Math.cos(ang) * rx0;
      const by0 = Math.sin(ang) * ry0;
      const bx1 = bx0 + Math.cos(ang) * dist;
      const by1 = by0 + Math.sin(ang) * dist - 26;
      const size = 4.5 + Math.random() * 6.0;
      const delay = Math.round(Math.random() * 32);

      d.classList.remove('is-active');
      d.style.setProperty('--bx0', bx0.toFixed(1) + 'px');
      d.style.setProperty('--by0', by0.toFixed(1) + 'px');
      d.style.setProperty('--bx1', bx1.toFixed(1) + 'px');
      d.style.setProperty('--by1', by1.toFixed(1) + 'px');
      d.style.setProperty('--bsize', size.toFixed(1) + 'px');
      d.style.setProperty('--bdelay', delay + 'ms');
      void d.offsetWidth;
      d.classList.add('is-active');
    }

    window.setTimeout(function () {
      diveToSection('capabilities');
    }, 145);

    window.setTimeout(function () {
      if (bubbleShockwave) bubbleShockwave.classList.remove('is-active');
      for (let i = 0; i < drops.length; i += 1) {
        drops[i].classList.remove('is-active');
      }
      isBubblePopping = false;
    }, 450);

    if (bubbleRestoreTimer !== null) window.clearTimeout(bubbleRestoreTimer);
    bubbleRestoreTimer = window.setTimeout(restoreStartBubble, 850);
  }

  /* ========================================================================
     SCROLL DEPTH & ACTIVE NAV
     ======================================================================== */
  function updateScrollState() {
    const doc = document.documentElement;
    const sy = window.scrollY;
    const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
    const depth = Math.max(0, Math.min(1, sy / maxScroll));
    const heroH = heroStage ? heroStage.offsetHeight : window.innerHeight;
    const scrolledPastHero = sy > heroH - 72;
    doc.style.setProperty('--scroll-depth', depth.toFixed(3));
    if (surfaceNav) {
      surfaceNav.classList.toggle('is-scrolled', scrolledPastHero);
    }
    updateScrollSpy(sy);
    if (sy > heroH * 0.65 && pressStartBtn && pressStartBtn.classList.contains('is-popping')) {
      restoreStartBubble();
    }
    if (sy === 0 && window.location.hash) {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) {}
    }
    updateTopEdgeFade(sy);
    window.__OCEAN_SCROLL_DEPTH__ = depth;
    if (window.AbyssalOcean3D && window.AbyssalOcean3D.setScrollDepth) {
      window.AbyssalOcean3D.setScrollDepth(depth);
    }
  }

  /* ========================================================================
     EVENTS
     ======================================================================== */
  function bindEvents() {
    if (pressStartBtn) {
      pressStartBtn.addEventListener('click', function () {
        popStartBubbleAndDive();
      });
    }

    document.querySelectorAll('.footer-top-link, .surface-brand').forEach(function (el) {
      el.addEventListener('click', function () {
        restoreStartBubble();
      });
    });

    /* Enter / Space when on Hero dives directly into #hire-me */
    document.addEventListener('keydown', function (event) {
      const key = event.key;
      const target = event.target;
      const isInteractive = target && target.closest && target.closest('button, a, input, textarea, select, [role="button"]');
      if (isInteractive) return;
      if ((key === 'Enter' || key === ' ') && heroStage && window.scrollY < heroStage.offsetHeight * 0.55) {
        event.preventDefault();
        popStartBubbleAndDive();
      }
    });

    langOptBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextLang = btn.getAttribute('data-lang-opt');
        if (nextLang !== 'en' && nextLang !== 'es') return;
        if (nextLang === lang) return;
        lang = nextLang;
        try { window.localStorage.setItem('ib_portfolio_lang', lang); } catch (e) {}
        playTone(523.25, 659.25, 0.09, 0.024);
        applyLanguage();
      });
    });

    if (ecoToggleBtn) {
      ecoToggleBtn.addEventListener('click', function () {
        ecoMode = !ecoMode;
        try { window.localStorage.setItem('ib_portfolio_eco', ecoMode ? '1' : '0'); } catch (e) {}
        document.body.classList.toggle('is-low-motion', ecoMode);
        document.body.classList.toggle('eco-mode', ecoMode);
        document.body.classList.toggle('eco-bubble-fallback', ecoMode);
        ecoToggleBtn.setAttribute('aria-pressed', ecoMode ? 'true' : 'false');
        if (window.AbyssalOcean3D && window.AbyssalOcean3D.setLowMotion) {
          window.AbyssalOcean3D.setLowMotion(ecoMode);
        }
      });
    }

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', function () {
        const open = mobileToggle.getAttribute('aria-expanded') === 'true';
        mobileToggle.setAttribute('aria-expanded', String(!open));
        mobileDrawer.hidden = open;
      });
      mobileDrawer.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          mobileToggle.setAttribute('aria-expanded', 'false');
          mobileDrawer.hidden = true;
        });
      });
    }

    document.addEventListener('visibilitychange', function () {
      document.body.classList.toggle('is-paused', document.hidden);
    });

    /* Pause all CSS animations inside #hero-stage whenever scrolled out of view */
    if (heroStage && 'IntersectionObserver' in window) {
      const heroObs = new IntersectionObserver(function (entries) {
        heroStage.classList.toggle('is-offscreen', !entries[0].isIntersecting);
      }, { threshold: 0.01 });
      heroObs.observe(heroStage);
    }

    /* Run crystal bubble float animations ONLY while Section 01 is in viewport */
    const capabilitiesSec = document.getElementById('capabilities');
    if (capabilitiesSec && 'IntersectionObserver' in window) {
      const capObs = new IntersectionObserver(function (entries) {
        capabilitiesSec.classList.toggle('in-view', entries[0].isIntersecting);
      }, { threshold: 0 });
      capObs.observe(capabilitiesSec);
    } else if (capabilitiesSec) {
      capabilitiesSec.classList.add('in-view');
    }

    if (audioToggleBtn) {
      audioToggleBtn.addEventListener('click', function () {
        audioEnabled = !audioEnabled;
        audioToggleBtn.setAttribute('aria-pressed', audioEnabled ? 'true' : 'false');
        audioToggleBtn.setAttribute('aria-label', audioEnabled ? 'Mute interface audio' : 'Unmute interface audio');
        if (audioEnabled) {
          ensureAudioContext();
          playTone(523.25, 659.25, 0.14, 0.03);
        }
      });
    }

    if (directEmailBtn) {
      directEmailBtn.addEventListener('click', function () {
        const email = DATA.contact.email;
        const subject = encodeURIComponent('Cybersecurity Role — Israel Batista');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(function () {
            if (emailCopyStatus) {
              emailCopyStatus.textContent = getDict().hire.copied;
              emailCopyStatus.hidden = false;
              refreshFadeTargets();
            }
          }).catch(function () {});
        }
        window.location.href = 'mailto:' + email + '?subject=' + subject;
      });
    }

    /* Strictly lazy-load Leaflet + World/US/DR GeoJSON when approaching #about */
    if (aboutSection && 'IntersectionObserver' in window) {
      const mapObs = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        mapObs.disconnect();
        ensureLeafletMap();
      }, { rootMargin: '360px 0px' });
      mapObs.observe(aboutSection);
    }

    if (unifiedPanelEl) {
      unifiedPanelEl.addEventListener('click', function (ev) {
        const resetBtn = ev.target && ev.target.closest ? ev.target.closest('[data-panel-reset]') : null;
        if (resetBtn) {
          playTone(493.88, 587.33, 0.08, 0.02);
          resetToOverview(true);
          return;
        }
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-exp-toggle]') : null;
        if (!btn) return;
        const eid = btn.getAttribute('data-exp-toggle');
        const nextOpen = expandedExpId === eid ? null : eid;
        expandedExpId = nextOpen;
        playTone(493.88, 659.25, 0.08, 0.02);

        unifiedPanelEl.querySelectorAll('.exp-acc-row').forEach(function (row) {
          const isOpen = row.getAttribute('data-exp-id') === expandedExpId;
          row.classList.toggle('is-open', isOpen);
          const trigger = row.querySelector('[data-exp-toggle]');
          const panel = row.querySelector('.exp-acc-collapse');
          if (trigger) trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          if (panel) panel.classList.toggle('is-open', isOpen);
        });

        const item = (DATA.experienceTimeline || []).find(function (it) { return it.id === eid; });
        if (item) syncMapToExperience(item);
        refreshFadeTargets();
        window.setTimeout(refreshFadeTargets, 340);
      });
    }

    if (footerEmailBtn) {
      footerEmailBtn.addEventListener('click', function () {
        const email = DATA.contact.email;
        copyTextToClipboard(email);
        if (footerEmailToast) {
          footerEmailToast.textContent = (getDict().footer && getDict().footer.emailCopied) || 'Email copied';
          footerEmailToast.classList.add('is-visible');
          if (emailToastTimer !== null) window.clearTimeout(emailToastTimer);
          emailToastTimer = window.setTimeout(function () {
            footerEmailToast.classList.remove('is-visible');
            emailToastTimer = null;
          }, 2000);
        }
      });
    }

    mapQuickPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-loc-btn');
        playTone(493.88, 587.33, 0.08, 0.02);
        if (key === 'overview') {
          resetToOverview(true);
        } else {
          selectWorkedRegion(key, true);
        }
      });
    });

    if (projectsGrid) {
      projectsGrid.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-proj-toggle]') : null;
        if (!btn) return;
        const pid = btn.getAttribute('data-proj-toggle');
        const nextOpen = expandedProjectId === pid ? null : pid;
        expandedProjectId = nextOpen;
        playTone(523.25, 659.25, 0.07, 0.018);

        projectsGrid.querySelectorAll('.proj-index-row').forEach(function (row) {
          const isOpen = row.getAttribute('data-proj-id') === expandedProjectId;
          row.classList.toggle('is-open', isOpen);
          const trigger = row.querySelector('[data-proj-toggle]');
          const panel = row.querySelector('.proj-collapse');
          if (trigger) trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          if (panel) panel.classList.toggle('is-open', isOpen);
        });
        refreshFadeTargets();
        window.setTimeout(refreshFadeTargets, 340);
      });
    }

    if (servicesGrid) {
      servicesGrid.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-service-toggle]') : null;
        if (!btn) return;
        const sid = btn.getAttribute('data-service-toggle');
        const nextOpen = expandedServiceId === sid ? null : sid;
        expandedServiceId = nextOpen;
        playTone(523.25, 659.25, 0.07, 0.018);

        servicesGrid.querySelectorAll('.service-row').forEach(function (row) {
          const isOpen = row.getAttribute('data-service-id') === expandedServiceId;
          row.classList.toggle('is-open', isOpen);
          const trigger = row.querySelector('[data-service-toggle]');
          const panel = row.querySelector('.service-collapse');
          if (trigger) trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          if (panel) panel.classList.toggle('is-open', isOpen);
        });
        refreshFadeTargets();
        window.setTimeout(refreshFadeTargets, 340);
      });
    }

    window.addEventListener('resize', function () {
      if (fadeResizeTimer !== null) window.clearTimeout(fadeResizeTimer);
      fadeResizeTimer = window.setTimeout(function () {
        fadeResizeTimer = null;
        refreshFadeTargets();
      }, 200);
    }, { passive: true });

    let scrollTicking = false;
    window.addEventListener('scroll', function () {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(function () {
        updateScrollState();
        scrollTicking = false;
      });
    }, { passive: true });

    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', function (e) {
        isReducedMotion = e.matches;
        if (window.AbyssalOcean3D && window.AbyssalOcean3D.setReducedMotion) {
          window.AbyssalOcean3D.setReducedMotion(isReducedMotion);
        }
      });
    }
  }

  /* ========================================================================
     SOCIAL PNG ERROR FALLBACK (ensures zero broken images ever appear)
     ======================================================================== */
  function bindSocialFallbacks() {
    document.querySelectorAll('.seabed-social-img').forEach(function (img) {
      function swap() {
        const parent = img.closest('.seabed-social-btn');
        if (parent) parent.classList.add('is-fallback');
      }
      img.addEventListener('error', swap, { once: true });
      if (img.complete && img.naturalWidth === 0) swap();
    });
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  function init() {
    if (ecoMode) {
      document.body.classList.add('is-low-motion');
      document.body.classList.add('eco-mode');
      document.body.classList.add('eco-bubble-fallback');
      if (ecoToggleBtn) ecoToggleBtn.setAttribute('aria-pressed', 'true');
    }
    if (footerEmailBtn && DATA.contact && DATA.contact.email) {
      footerEmailBtn.setAttribute('href', 'mailto:' + DATA.contact.email);
      footerEmailBtn.setAttribute('title', 'Email — ' + DATA.contact.email);
    }
    bindEvents();
    bindSocialFallbacks();
    applyLanguage();
    updateScrollState();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshFadeTargets).catch(function () {});
    }
    if (window.initSeabedFooter) window.initSeabedFooter();
  }

  init();
})();
