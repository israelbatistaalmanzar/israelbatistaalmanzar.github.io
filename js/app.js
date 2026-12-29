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

  let activeChart = 'throughput';
  let activeWorkTab = 'projects';
  let activeAboutTab = 'timeline';
  let activeLocation = 'sdo';
  let activeFilter = 'all';
  let nextPinSelected = false;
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
  const workTabs = Array.prototype.slice.call(document.querySelectorAll('[data-work-tab]'));
  const panelProjects = document.getElementById('panel-projects');
  const panelTelemetry = document.getElementById('panel-telemetry');
  const aboutTabs = Array.prototype.slice.call(document.querySelectorAll('[data-about-tab]'));
  const panelTimeline = document.getElementById('panel-timeline');
  const panelFootprint = document.getElementById('panel-footprint');
  const expTimelineEl = document.getElementById('experience-timeline');
  const footerEmailBtn = document.getElementById('footer-email-btn');
  const footerEmailToast = document.getElementById('footer-email-toast');
  let emailToastTimer = null;
  const chartTabs = Array.prototype.slice.call(document.querySelectorAll('[data-chart-tab]'));
  const chartStage = document.getElementById('chart-stage');
  const chartTooltip = document.getElementById('chart-tooltip');

  const mapSvg = document.getElementById('world-footprint-svg');
  const mapHoverTooltip = document.getElementById('map-hover-tooltip');
  const mapInfoCard = document.getElementById('map-info-card');
  const mapQuickPills = Array.prototype.slice.call(document.querySelectorAll('[data-loc-btn]'));
  const chooseNextPinBtn = document.getElementById('choose-next-pin-btn');
  let mapPins = [];
  let selectedNextBlockId = null;

  const filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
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

    /* Single Primary CV Download Button (auto-swaps EN <-> ES PDF) */
    const cvInfo = DATA.contact.cv[lang] || DATA.contact.cv.en;
    if (primaryCvBtn) {
      primaryCvBtn.setAttribute('href', cvInfo.href);
      primaryCvBtn.setAttribute('download', cvInfo.download);
    }
    if (primaryCvLabel) primaryCvLabel.textContent = cvInfo.label;
    if (primaryCvSub) primaryCvSub.textContent = cvInfo.sub;
    if (hudCvBtn) {
      hudCvBtn.setAttribute('href', cvInfo.href);
      hudCvBtn.setAttribute('download', cvInfo.download);
    }
    if (hudCvLabel) hudCvLabel.textContent = cvInfo.shortLabel;

    /* Next-pin banner if active */
    if (nextPinSelected && nextPinBanner) {
      nextPinBanner.textContent = dict.hire.nextPinBanner;
      nextPinBanner.hidden = false;
    }

    /* Render dynamic lists & modules */
    renderRolesAndStory();
    renderExperienceTimeline();
    renderSocPillars();
    renderKpis();
    renderChart();
    renderMapInfo(activeLocation);
    renderProjects();
    renderServices();
    refreshFadeTargets();
  }

  function renderSocPillars() {
    if (!socPillarsGrid || !Array.isArray(DATA.socPillars)) return;
    socPillarsGrid.innerHTML = DATA.socPillars.map(function (p, i) {
      const copy = p[lang] || p.en;
      return '<div class="crystal-bubble-slot crystal-slot--' + (i + 1) + '">' +
        '<article class="crystal-bubble">' +
          '<div class="crystal-bubble-inner">' +
            '<h3 class="pillar-title">' + escapeHtml(copy.title) + '</h3>' +
            '<p class="bubble-stack-line">' + escapeHtml(copy.stack || '') + '</p>' +
          '</div>' +
        '</article>' +
      '</div>';
    }).join('');
  }

  function renderServices() {
    if (!servicesGrid || !Array.isArray(DATA.services)) return;
    const dict = getDict();
    const email = DATA.contact.email;
    const ctaLabel = (dict.services && dict.services.cta) || 'Request Scope';
    servicesGrid.innerHTML = DATA.services.map(function (s) {
      const copy = s[lang] || s.en;
      const tagsHtml = (s.tags || []).map(function (tg) {
        return '<span class="tag-pill">' + escapeHtml(tg) + '</span>';
      }).join('');
      const badgeHtml = copy.badge
        ? '<span class="service-signature-badge">' + escapeHtml(copy.badge) + '</span>'
        : '';
      const mailHref = 'mailto:' + email + '?subject=' + encodeURIComponent(s.subject || copy.title);
      return '<article class="glass-card service-card' + (s.signature ? ' is-signature' : '') + '">' +
        '<div class="service-top">' +
          '<h3 class="service-title">' + escapeHtml(copy.title) + '</h3>' +
          badgeHtml +
        '</div>' +
        '<p class="service-desc">' + escapeHtml(copy.desc) + '</p>' +
        '<div class="tag-list">' + tagsHtml + '</div>' +
        '<div class="service-foot">' +
          '<a class="service-cta" href="' + escapeHtml(mailHref) + '">' + escapeHtml(ctaLabel) + ' <span aria-hidden="true">&rarr;</span></a>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function renderExperienceTimeline() {
    if (!expTimelineEl || !Array.isArray(DATA.experienceTimeline)) return;
    expTimelineEl.innerHTML = DATA.experienceTimeline.map(function (item) {
      const copy = item[lang] || item.en;
      const hiClass = item.highlight ? ' is-current' : '';
      return '<article class="exp-item' + hiClass + '" role="listitem">' +
        '<span class="exp-node" aria-hidden="true"></span>' +
        '<div class="glass-card exp-card">' +
          '<div class="exp-meta-row">' +
            '<span class="exp-period">' + escapeHtml(copy.period) + '</span>' +
            '<span class="exp-location">' + escapeHtml(copy.location) + '</span>' +
          '</div>' +
          '<h3 class="exp-role">' + escapeHtml(copy.role) + ' <span class="exp-org">· ' + escapeHtml(copy.org) + '</span></h3>' +
          '<p class="exp-desc">' + escapeHtml(copy.desc) + '</p>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function switchWorkTab(tabId) {
    activeWorkTab = tabId === 'telemetry' ? 'telemetry' : 'projects';
    workTabs.forEach(function (tab) {
      const active = tab.getAttribute('data-work-tab') === activeWorkTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });
    if (panelProjects) panelProjects.hidden = activeWorkTab !== 'projects';
    if (panelTelemetry) panelTelemetry.hidden = activeWorkTab !== 'telemetry';
    if (activeWorkTab === 'telemetry') {
      renderChart();
    }
    refreshFadeTargets();
  }

  function switchAboutTab(tabId) {
    activeAboutTab = tabId === 'footprint' ? 'footprint' : 'timeline';
    aboutTabs.forEach(function (tab) {
      const active = tab.getAttribute('data-about-tab') === activeAboutTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });
    if (panelTimeline) panelTimeline.hidden = activeAboutTab !== 'timeline';
    if (panelFootprint) panelFootprint.hidden = activeAboutTab !== 'footprint';
    if (activeAboutTab === 'footprint') {
      renderMapInfo(activeLocation);
    }
    refreshFadeTargets();
  }

  function bindTabGroup(tabs, attrName, onSwitch) {
    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        playTone(523.25, 659.25, 0.07, 0.02);
        onSwitch(tab.getAttribute(attrName));
      });
      tab.addEventListener('keydown', function (ev) {
        if (!tabs.length) return;
        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          ev.preventDefault();
          const targetTab = tabs[nextIdx];
          targetTab.focus();
          onSwitch(targetTab.getAttribute(attrName));
        }
      });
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
          return '<li><span>' + escapeHtml(c.title) + '</span><span class="cred-meta">' + escapeHtml(c.meta) + '</span></li>';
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
     METRICS: KPI CARDS + 3-TAB SVG CHARTS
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

  function renderChart() {
    if (!chartStage) return;
    const dict = getDict();

    chartTabs.forEach(function (tab) {
      const active = tab.getAttribute('data-chart-tab') === activeChart;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (activeChart === 'throughput') {
      renderThroughputHistogram(dict);
    } else if (activeChart === 'category') {
      renderCategoryBars();
    } else {
      renderGrowthCards();
    }
  }

  function renderThroughputHistogram(dict) {
    const t = DATA.monthlyThroughput;
    const maxVal = Math.max.apply(null, t.met.map(function (v, i) { return v + t.backlog[i]; }));
    const svgW = 920;
    const svgH = 265;
    const padL = 42;
    const padR = 16;
    const padT = 26;
    const padB = 46;
    const innerW = svgW - padL - padR;
    const innerH = svgH - padT - padB;
    const slotW = innerW / t.labels.length;
    const barW = Math.max(12, slotW - 9);

    let gridLines = '';
    [0, 40, 80, 120, 160].forEach(function (tick) {
      if (tick > maxVal + 10) return;
      const y = padT + innerH - (tick / maxVal) * innerH;
      gridLines += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (svgW - padR) + '" y2="' + y.toFixed(1) + '" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3 4"/>';
      gridLines += '<text x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" fill="#7C8FA8" font-family="General Sans, Segoe UI, sans-serif" font-size="10">' + tick + '</text>';
    });

    let bars = '';
    t.labels.forEach(function (lbl, i) {
      const met = t.met[i];
      const back = t.backlog[i];
      const metH = (met / maxVal) * innerH;
      const backH = (back / maxVal) * innerH;
      const x = padL + i * slotW + (slotW - barW) / 2;
      const yMet = padT + innerH - metH;
      const yBack = yMet - backH;
      const isSprint = i === t.sprintIndex;

      bars += '<g class="hist-bar-group" tabindex="0" role="button" data-bar-idx="' + i + '" aria-label="' + escapeHtml(lbl) + ': ' + met + ' met SLA, ' + back + ' backlog burn-down">';
      bars += '<rect class="hist-bar-met" x="' + x.toFixed(1) + '" y="' + yMet.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(metH, 2).toFixed(1) + '" rx="2" fill="#0EA5E9"/>';
      if (back > 0) {
        bars += '<rect class="hist-bar-backlog" x="' + x.toFixed(1) + '" y="' + Math.max(padT, yBack).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(backH, 3).toFixed(1) + '" rx="2" fill="#F59E0B"/>';
      }
      if (isSprint) {
        bars += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (padT - 8) + '" text-anchor="middle" fill="#FCD34D" font-family="General Sans, Segoe UI, sans-serif" font-size="9" font-weight="700">110+ Remediated</text>';
      }
      if (i % 3 === 0 || isSprint) {
        bars += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (svgH - 22) + '" text-anchor="middle" fill="' + (isSprint ? '#FCD34D' : '#7C8FA8') + '" font-family="General Sans, Segoe UI, sans-serif" font-size="9.5">' + escapeHtml(lbl) + '</text>';
      }
      bars += '</g>';
    });

    chartStage.innerHTML =
      '<div class="chart-legend-inline">' +
        '<span><i class="legend-dot" style="background:#0EA5E9"></i>' + escapeHtml(dict.metrics.legendMet) + '</span>' +
        '<span><i class="legend-dot" style="background:#F59E0B"></i>' + escapeHtml(dict.metrics.legendBacklog) + '</span>' +
      '</div>' +
      '<svg class="histogram-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="24-month SLA throughput histogram">' +
        gridLines + bars +
      '</svg>';

    if (chartTooltip) chartTooltip.textContent = dict.metrics.sprintNote;

    chartStage.querySelectorAll('[data-bar-idx]').forEach(function (g) {
      function showInfo() {
        const idx = Number(g.getAttribute('data-bar-idx'));
        const lbl = t.labels[idx];
        const met = t.met[idx];
        const back = t.backlog[idx];
        const total = met + back;
        if (!chartTooltip) return;
        if (idx === t.sprintIndex) {
          chartTooltip.textContent = lang === 'es'
            ? lbl + ' — Hito: Sprint de Remediación (110+ vulnerabilidades heredadas cerradas sin caída operativa)'
            : lbl + ' — Milestone: Remediation Sprint (110+ legacy vulnerabilities cleared with zero downtime)';
        } else {
          chartTooltip.textContent = lang === 'es'
            ? lbl + ' — Tendencia mensual agregada (SLAs en objetivo + remediación)'
            : lbl + ' — Aggregated monthly trend (on-target SLAs + remediation)';
        }
      }
      g.addEventListener('mouseenter', showInfo);
      g.addEventListener('focus', showInfo);
    });
  }

  function renderCategoryBars() {
    chartStage.innerHTML = '<div class="category-bars">' +
      DATA.categorySla.map(function (c) {
        const copy = c[lang] || c.en;
        const isAmber = c.tone === 'amber';
        return '<div>' +
          '<div class="cat-row-top">' +
            '<span><span class="cat-code">' + escapeHtml(c.code) + '</span><span class="cat-name">' + escapeHtml(copy.name) + '</span></span>' +
            '<span class="cat-pct' + (isAmber ? ' cat-pct-amber' : '') + '">' + c.pct.toFixed(1) + '%</span>' +
          '</div>' +
          '<div class="cat-track"><div class="cat-fill' + (isAmber ? ' cat-fill-amber' : '') + '" style="width:' + c.pct + '%"></div></div>' +
          '<p class="cat-note">' + escapeHtml(copy.note) + '</p>' +
        '</div>';
      }).join('') +
    '</div>';

    if (chartTooltip) {
      chartTooltip.textContent = lang === 'es'
        ? 'Desempeño operativo agregado y sanitizado (2024–2026).'
        : 'Aggregated, OPSEC-sanitized operational SLA performance (2024–2026).';
    }
  }

  function renderGrowthCards() {
    chartStage.innerHTML = '<div class="growth-grid">' +
      DATA.growth.map(function (g) {
        const copy = g[lang] || g.en;
        const isAmber = g.tone === 'amber';
        const cols = g.points.map(function (pt) {
          const hPct = Math.max(12, Math.round((pt.value / g.max) * 100));
          return '<div class="growth-col">' +
            '<span class="growth-val">' + pt.value + (g.unit === '%' ? '%' : '') + '</span>' +
            '<div class="growth-rect' + (isAmber ? ' growth-rect-amber' : '') + '" style="height:' + hPct + '%"></div>' +
            '<span class="growth-lbl">' + escapeHtml(pt.label) + '</span>' +
          '</div>';
        }).join('');
        return '<div class="growth-card">' +
          '<div class="growth-top">' +
            '<p class="growth-title">' + escapeHtml(copy.name) + '</p>' +
            '<span class="growth-delta">' + escapeHtml(g.delta) + '</span>' +
          '</div>' +
          '<div class="growth-bars">' + cols + '</div>' +
          '<p class="cat-note">' + escapeHtml(copy.note) + '</p>' +
        '</div>';
      }).join('') +
    '</div>';

    if (chartTooltip) {
      chartTooltip.textContent = lang === 'es'
        ? 'Evolución operativa verificada y sanitizada (2024–2026).'
        : 'Sanitized, verified operational progression (2024–2026).';
    }
  }

  /* ========================================================================
     REAL ADM1 CHOROPLETH OPERATIONS MAP (zero runtime D3 / zero rAF)
     ======================================================================== */
  function buildChoroplethMap() {
    const MD = window.MAP_DATA;
    if (!mapSvg || !MD) return;

    const usStatesHtml = MD.us.states.map(function (s) {
      const cls = 'map-block' + (s.tier ? ' tier-1' : '') + (s.active ? ' is-active' : '');
      const locAttr = s.active ? ' data-loc="usa"' : '';
      return '<path class="' + cls + '" data-block-id="US-' + escapeHtml(s.id) + '" data-block-name="' + escapeHtml(s.name) + '" data-block-active="' + (s.active ? '1' : '0') + '"' + locAttr + ' tabindex="0" d="' + s.d + '"/>';
    }).join('');

    const domProvsHtml = MD.dom.provinces.map(function (p) {
      const cls = 'map-block' + (p.tier ? ' tier-1' : '') + (p.active ? ' is-active' : '');
      const locAttr = p.loc ? ' data-loc="' + escapeHtml(p.loc) + '"' : '';
      return '<path class="' + cls + '" data-block-id="DO-' + escapeHtml(p.id) + '" data-block-name="' + escapeHtml(p.name) + '" data-block-active="' + (p.active ? '1' : '0') + '"' + locAttr + ' tabindex="0" d="' + p.d + '"/>';
    }).join('');

    const usPin = MD.us.pin;
    const sdoPin = MD.dom.sdoPin;
    const scbPin = MD.dom.scbPin;
    const arcCtrlX = Math.round((usPin[0] + sdoPin[0]) * 0.5);
    const arcCtrlY = Math.min(usPin[1], sdoPin[1]) - 92;

    mapSvg.innerHTML =
      '<defs>' +
        '<clipPath id="usPanelClip"><rect x="14" y="38" width="546" height="364" rx="10"/></clipPath>' +
        '<clipPath id="domInsetClip"><rect x="580" y="38" width="326" height="364" rx="10"/></clipPath>' +
      '</defs>' +
      /* Dual cartographic panel frames */
      '<rect x="14" y="38" width="546" height="364" rx="10" fill="rgba(4, 10, 22, 0.72)" stroke="rgba(56, 189, 248, 0.22)" stroke-width="1"/>' +
      '<rect x="580" y="38" width="326" height="364" rx="10" fill="rgba(5, 13, 28, 0.86)" stroke="rgba(56, 189, 248, 0.36)" stroke-width="1.2"/>' +
      /* Headers — wide horizontal clearance so text never overlaps */
      '<text x="20" y="24" text-anchor="start" class="map-panel-header">USA · ADM1 STATES</text>' +
      '<text x="556" y="24" text-anchor="end" class="map-panel-sub">EST / UTC-4 ALIGNMENT</text>' +
      '<text x="584" y="24" text-anchor="start" class="map-panel-header">DOMINICAN REPUBLIC · ADM1</text>' +
      '<text x="904" y="24" text-anchor="end" class="map-panel-sub">18.49° N · 69.93° W</text>' +
      /* US Layer */
      '<g clip-path="url(#usPanelClip)">' +
        '<path class="map-graticule" d="' + MD.us.graticule + '"/>' +
        '<g class="map-us-states">' + usStatesHtml + '</g>' +
        '<path class="map-mesh-borders" d="' + MD.us.mesh + '"/>' +
      '</g>' +
      /* Dominican Republic ADM1 Inset + Haiti Context */
      '<g clip-path="url(#domInsetClip)">' +
        '<path class="map-graticule" d="' + MD.dom.graticule + '"/>' +
        '<path class="map-haiti" d="' + MD.dom.haiti + '"/>' +
        '<text x="598" y="230" class="map-muted-label">HT</text>' +
        '<g class="map-dom-provs">' + domProvsHtml + '</g>' +
      '</g>' +
      /* Geodesic arc connecting Santo Domingo <-> US East Coast */
      '<path class="map-flight-arc" d="M ' + sdoPin[0] + ' ' + sdoPin[1] + ' Q ' + arcCtrlX + ' ' + arcCtrlY + ' ' + usPin[0] + ' ' + usPin[1] + '"/>' +
      /* Projected Pin: US East Coast */
      '<g class="map-pin" data-loc="usa" tabindex="0" role="button" aria-label="United States — Remote Alignment">' +
        '<circle class="pin-ring" cx="' + usPin[0] + '" cy="' + usPin[1] + '" r="10"/>' +
        '<circle class="pin-dot" cx="' + usPin[0] + '" cy="' + usPin[1] + '" r="4.5"/>' +
        '<g transform="translate(' + (usPin[0] - 88) + ',' + (usPin[1] - 26) + ')">' +
          '<rect width="16" height="10" rx="1.5" fill="#F8FAFC"/>' +
          '<rect width="16" height="2" fill="#B22234"/>' +
          '<rect y="4" width="16" height="2" fill="#B22234"/>' +
          '<rect y="8" width="16" height="2" fill="#B22234"/>' +
          '<rect width="7" height="6" fill="#3C3B6E"/>' +
        '</g>' +
        '<text x="' + (usPin[0] - 68) + '" y="' + (usPin[1] - 18) + '" class="pin-label">USA · EST</text>' +
      '</g>' +
      /* Projected Pin: San Cristóbal (SCB) — leader line lower-left */
      '<g class="map-pin" data-loc="scb" tabindex="0" role="button" aria-label="San Cristóbal, Dominican Republic">' +
        '<line class="pin-leader" x1="' + scbPin[0] + '" y1="' + scbPin[1] + '" x2="' + (scbPin[0] - 28) + '" y2="' + (scbPin[1] + 32) + '"/>' +
        '<circle class="pin-ring" cx="' + scbPin[0] + '" cy="' + scbPin[1] + '" r="8"/>' +
        '<circle class="pin-dot" cx="' + scbPin[0] + '" cy="' + scbPin[1] + '" r="3.8"/>' +
        '<text x="' + (scbPin[0] - 32) + '" y="' + (scbPin[1] + 38) + '" text-anchor="end" class="pin-label">San Cristóbal</text>' +
      '</g>' +
      /* Projected Pin: Santo Domingo (SDO) — leader line upper-right + DR flag */
      '<g class="map-pin is-selected" data-loc="sdo" tabindex="0" role="button" aria-label="Santo Domingo, Dominican Republic">' +
        '<line class="pin-leader" x1="' + sdoPin[0] + '" y1="' + sdoPin[1] + '" x2="' + (sdoPin[0] + 22) + '" y2="' + (sdoPin[1] - 36) + '"/>' +
        '<circle class="pin-ring" cx="' + sdoPin[0] + '" cy="' + sdoPin[1] + '" r="9.5"/>' +
        '<circle class="pin-dot" cx="' + sdoPin[0] + '" cy="' + sdoPin[1] + '" r="4.5"/>' +
        '<g transform="translate(' + (sdoPin[0] + 26) + ',' + (sdoPin[1] - 46) + ')">' +
          '<rect width="15" height="10" rx="1.5" fill="#002D62"/>' +
          '<rect x="7.5" width="7.5" height="4.5" fill="#CE1126"/>' +
          '<rect y="5.5" width="7.5" height="4.5" fill="#CE1126"/>' +
          '<rect x="6" width="3" height="10" fill="#F8FAFC"/>' +
          '<rect y="3.5" width="15" height="3" fill="#F8FAFC"/>' +
        '</g>' +
        '<text x="' + (sdoPin[0] + 26) + '" y="' + (sdoPin[1] - 24) + '" text-anchor="start" class="pin-label">Santo Domingo</text>' +
      '</g>' +
      /* Next-Pin Amber Beacon */
      '<g id="next-pin-marker" class="map-pin-next" hidden>' +
        '<circle class="pin-ring-amber" cx="288" cy="200" r="13"/>' +
        '<circle class="pin-dot-amber" cx="288" cy="200" r="5"/>' +
        '<text x="288" y="180" text-anchor="middle" class="pin-label-amber">★ NEXT PIN</text>' +
      '</g>' +
      /* Bottom metadata bar */
      '<text x="20" y="422" class="map-panel-sub">SOURCES: US-ATLAS ADM1 · GEOBOUNDARIES DOM ADM1 (32 SUBDIVISIONS) · WORLD-ATLAS HT</text>' +
      '<text x="900" y="422" text-anchor="end" class="map-panel-sub">STATIC SVG · 0% IDLE CPU</text>';

    mapPins = Array.prototype.slice.call(mapSvg.querySelectorAll('.map-pin[data-loc]'));

    /* Bind hover tooltip + click interactivity on every ADM1 block */
    mapSvg.querySelectorAll('.map-block').forEach(function (blk) {
      const name = blk.getAttribute('data-block-name');
      const isAct = blk.getAttribute('data-block-active') === '1';
      const loc = blk.getAttribute('data-loc');
      const blockId = blk.getAttribute('data-block-id');

      function showTip() {
        if (!mapHoverTooltip) return;
        const statusTxt = isAct
          ? (lang === 'es' ? 'Activo / Alineado' : 'Active / Aligned')
          : (lang === 'es' ? 'Próxima oportunidad' : 'Open Opportunity');
        mapHoverTooltip.textContent = name + ' · ' + statusTxt;
        mapHoverTooltip.hidden = false;
      }

      function hideTip() {
        if (mapHoverTooltip) mapHoverTooltip.hidden = true;
      }

      function selectBlk() {
        if (loc) {
          selectedNextBlockId = null;
          playTone(493.88, 587.33, 0.08, 0.02);
          renderMapInfo(loc);
        } else {
          selectedNextBlockId = blockId;
          nextPinSelected = true;
          mapSvg.querySelectorAll('.map-block.is-next').forEach(function (el) { el.classList.remove('is-next'); });
          blk.classList.add('is-next');
          renderMapInfo('next', name);
        }
      }

      blk.addEventListener('mouseenter', showTip);
      blk.addEventListener('focus', showTip);
      blk.addEventListener('mouseleave', hideTip);
      blk.addEventListener('blur', hideTip);
      blk.addEventListener('click', selectBlk);
      blk.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectBlk();
        }
      });
    });

    mapPins.forEach(function (pin) {
      function select() {
        const locId = pin.getAttribute('data-loc');
        if (!locId) return;
        selectedNextBlockId = null;
        playTone(493.88, 587.33, 0.08, 0.02);
        renderMapInfo(locId);
      }
      pin.addEventListener('click', select);
      pin.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          select();
        }
      });
    });
  }

  function renderMapInfo(locId, customPlaceName) {
    const loc = DATA.locations[locId] || DATA.locations.sdo;
    activeLocation = loc.id;
    const copy = loc[lang] || loc.en;
    const isAmber = loc.id === 'next';

    mapPins.forEach(function (pin) {
      pin.classList.toggle('is-selected', pin.getAttribute('data-loc') === loc.id);
    });
    mapQuickPills.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-loc-btn') === loc.id);
    });
    if (mapSvg) {
      mapSvg.querySelectorAll('.map-block').forEach(function (blk) {
        const match = blk.getAttribute('data-loc') === loc.id;
        blk.classList.toggle('is-selected', match && !isAmber);
        if (!isAmber) blk.classList.remove('is-next');
      });
      if (isAmber && selectedNextBlockId) {
        const targetBlk = mapSvg.querySelector('[data-block-id="' + selectedNextBlockId + '"]');
        if (targetBlk) targetBlk.classList.add('is-next');
      }
    }

    const displayTitle = (isAmber && customPlaceName)
      ? customPlaceName + ' — ' + (lang === 'es' ? 'Próximo Pin' : 'Next Pin')
      : copy.title;

    if (mapInfoCard) {
      mapInfoCard.innerHTML =
        '<span class="map-status-pill' + (isAmber ? ' is-amber' : '') + '">' + escapeHtml(copy.status) + '</span>' +
        '<h3 class="map-info-title">' + escapeHtml(displayTitle) + '</h3>' +
        '<p class="map-info-role">' + escapeHtml(copy.role) + '</p>' +
        '<p class="map-info-desc">' + escapeHtml(copy.desc) + '</p>' +
        '<div class="map-info-meta"><span>' + escapeHtml(loc.coords) + '</span><span>' + escapeHtml(loc.volume) + '</span></div>';
    }
  }

  /* ========================================================================
     SCALABLE PROJECTS REGISTRY
     ======================================================================== */
  function renderProjects() {
    if (!projectsGrid) return;
    const dict = getDict();

    filterBtns.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-filter') === activeFilter);
    });

    const filtered = DATA.projects.filter(function (p) {
      return activeFilter === 'all' || p.category === activeFilter;
    });

    projectsGrid.innerHTML = filtered.map(function (p) {
      const copy = p[lang] || p.en;
      const tagsHtml = (p.tags || []).map(function (tg) {
        return '<span class="tag-pill">' + escapeHtml(tg) + '</span>';
      }).join('');

      const repoHtml = p.repoUrl
        ? '<a class="repo-link" href="' + escapeHtml(p.repoUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(dict.projects.viewRepo) + ' &#8599;</a>'
        : '';

      const pipeHtml = p.pipeline
        ? '<div class="pipeline-row">' + p.pipeline.map(function (st) {
            return '<div class="pipe-step"><span class="pipe-num">' + escapeHtml(st.num) + '</span>' +
              '<span class="pipe-code">' + escapeHtml(st.code) + '</span>' +
              '<p class="pipe-desc">' + escapeHtml(st[lang] || st.en) + '</p></div>';
          }).join('') + '</div>'
        : '';

      return '<article class="glass-card project-card' + (p.featured ? ' is-featured' : '') + '">' +
        '<div class="project-head">' +
          '<div>' +
            '<span class="project-badge">' + escapeHtml(copy.badge) + '</span>' +
            '<h3 class="project-title">' + escapeHtml(copy.title) + '</h3>' +
          '</div>' +
          repoHtml +
        '</div>' +
        '<div class="tag-list">' + tagsHtml + '</div>' +
        pipeHtml +
        '<div class="par-grid">' +
          '<div class="par-box"><p class="par-label">' + escapeHtml(dict.projects.lblProblem) + '</p><p class="par-text">' + escapeHtml(copy.problem) + '</p></div>' +
          '<div class="par-box"><p class="par-label">' + escapeHtml(dict.projects.lblArch) + '</p><p class="par-text">' + escapeHtml(copy.architecture) + '</p></div>' +
          '<div class="par-box par-box-result"><p class="par-label">' + escapeHtml(dict.projects.lblResult) + '</p><p class="par-text">' + escapeHtml(copy.result) + '</p></div>' +
        '</div>' +
      '</article>';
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
      '.crystal-bubble-slot',
      '.kpi-card',
      '.impact-tab-bar',
      '.impact-panel-lead',
      '.exp-card',
      '.filter-bar',
      '.registry-note',
      '.service-card',
      '.timeline-card',
      '.chart-tabs',
      '.chart-legend-inline',
      '.category-bars > div',
      '.growth-card',
      '.chart-tooltip',
      '.method-note',
      '.map-info-card',
      '.map-quick-pills',
      '#choose-next-pin-btn',
      '.project-head',
      '.tag-list',
      '.pipe-step',
      '.par-box',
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
    const FADE_START = 106;
    const FADE_END = 54;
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

    bindTabGroup(workTabs, 'data-work-tab', switchWorkTab);
    bindTabGroup(aboutTabs, 'data-about-tab', switchAboutTab);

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

    chartTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activeChart = tab.getAttribute('data-chart-tab');
        playTone(587.33, 659.25, 0.07, 0.02);
        renderChart();
        refreshFadeTargets();
      });
    });

    mapQuickPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedNextBlockId = null;
        playTone(493.88, 587.33, 0.08, 0.02);
        renderMapInfo(btn.getAttribute('data-loc-btn'));
      });
    });

    if (chooseNextPinBtn) {
      chooseNextPinBtn.addEventListener('click', function () {
        nextPinSelected = true;
        const marker = document.getElementById('next-pin-marker');
        if (marker) marker.hidden = false;
        renderMapInfo('next');
        if (nextPinBanner) {
          nextPinBanner.textContent = getDict().hire.nextPinBanner;
          nextPinBanner.hidden = false;
          refreshFadeTargets();
        }
        playTone(440, 659.25, 0.18, 0.032);
        window.setTimeout(function () {
          diveToSection('capabilities');
        }, 420);
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter');
        playTone(523.25, 587.33, 0.07, 0.02);
        renderProjects();
        refreshFadeTargets();
      });
    });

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
      if (ecoToggleBtn) ecoToggleBtn.setAttribute('aria-pressed', 'true');
    }
    buildChoroplethMap();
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
