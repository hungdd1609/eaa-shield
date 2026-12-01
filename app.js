'use strict';

(function () {
  var THEME_STORAGE_KEY = 'eaa-shield-site-theme';
  var RING_CIRCUMFERENCE = 2 * Math.PI * 36; // r=36 -> 226.19

  function readSavedTheme() {
    try {
      var saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch (e) {
      // Ignore storage access restriction.
    }
    return null;
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {
      // Ignore storage access restriction.
    }
  }

  function getPreferredTheme() {
    var saved = readSavedTheme();
    if (saved) return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);

    var toggleBtn = document.getElementById('theme-toggle');
    var toggleLabel = document.getElementById('theme-toggle-label');
    if (toggleBtn) {
      var isDark = theme === 'dark';
      toggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      toggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light theme' : 'Switch to dark theme'
      );
      if (toggleLabel) {
        toggleLabel.textContent = isDark ? 'Light' : 'Dark';
      }
    }
  }

  function initThemeToggle() {
    applyTheme(getPreferredTheme());

    var toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme') || getPreferredTheme();
      var next = current === 'dark' ? 'light' : 'dark';
      saveTheme(next);
      applyTheme(next);
    });
  }

  function initMobileNav() {
    var header = document.getElementById('site-header');
    var navToggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('primary-nav');
    if (!header || !navToggle || !nav) return;

    header.setAttribute('data-nav-ready', 'true');

    function closeNav() {
      header.classList.remove('is-nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }

    navToggle.addEventListener('click', function () {
      var willOpen = !header.classList.contains('is-nav-open');
      header.classList.toggle('is-nav-open', willOpen);
      navToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('is-nav-open')) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  function initHeroPreview() {
    var stage = document.getElementById('preview-stage');
    var tabPanel = document.getElementById('tab-preview-panel');
    var tabPdf = document.getElementById('tab-preview-pdf');
    var panelAuditor = document.getElementById('panel-preview-auditor');
    var panelPdf = document.getElementById('panel-preview-pdf');
    var remediationBtn = document.getElementById('btn-toggle-remediation');

    if (!stage || !tabPanel || !tabPdf || !panelAuditor || !panelPdf) return;

    var tabs = [tabPanel, tabPdf];

    function activateTab(activeTab) {
      var isPanel = activeTab === tabPanel;

      tabPanel.setAttribute('aria-selected', isPanel ? 'true' : 'false');
      tabPanel.tabIndex = isPanel ? 0 : -1;
      tabPdf.setAttribute('aria-selected', isPanel ? 'false' : 'true');
      tabPdf.tabIndex = isPanel ? -1 : 0;

      panelAuditor.hidden = !isPanel;
      panelPdf.hidden = isPanel;
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab);
      });

      tab.addEventListener('keydown', function (event) {
        var nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          activateTab(tabs[nextIndex]);
          tabs[nextIndex].focus();
        }
      });
    });

    if (!remediationBtn) return;

    var ringProgress = document.getElementById('preview-ring-progress');
    var scoreNum = document.getElementById('preview-score-num');
    var statusBadge = document.getElementById('preview-status-badge');
    var deltaText = document.getElementById('preview-delta-text');
    var statCritical = document.getElementById('preview-stat-critical');
    var statSerious = document.getElementById('preview-stat-serious');
    var statModerate = document.getElementById('preview-stat-moderate');
    var statRules = document.getElementById('preview-stat-rules');
    var contrastCard = document.getElementById('mock-contrast-card');
    var contrastBadge = document.getElementById('mock-contrast-badge');
    var targetCard = document.getElementById('mock-target-card');
    var targetBadge = document.getElementById('mock-target-badge');
    var pdfScorePill = document.getElementById('pdf-score-pill');

    function renderRemediationState(isFixed) {
      var score = isFixed ? 96 : 64;
      var offset = RING_CIRCUMFERENCE * (1 - score / 100);

      stage.setAttribute('data-audit-mode', isFixed ? 'after' : 'before');
      remediationBtn.setAttribute('aria-pressed', isFixed ? 'true' : 'false');
      remediationBtn.textContent = isFixed
        ? 'Fixed: 96/100 (vs 64)'
        : 'Before Fix: 64/100 (vs 96)';

      if (ringProgress) {
        ringProgress.setAttribute('stroke-dasharray', RING_CIRCUMFERENCE.toFixed(2));
        ringProgress.setAttribute('stroke-dashoffset', offset.toFixed(2));
      }
      if (scoreNum) scoreNum.textContent = String(score);

      if (statusBadge) {
        statusBadge.textContent = isFixed ? 'Compliant Ready' : 'High EAA Legal Risk';
        statusBadge.className = isFixed ? 'badge badge-success' : 'badge badge-danger';
      }
      if (deltaText) {
        deltaText.textContent = isFixed
          ? 'Score improved from 64/100 to 96/100 after applying contrast & target-size fixes.'
          : 'Baseline scan detected 5 critical/serious issues blocking EAA readiness (64/100).';
      }

      if (statCritical) statCritical.textContent = isFixed ? '0' : '2';
      if (statSerious) statSerious.textContent = isFixed ? '0' : '3';
      if (statModerate) statModerate.textContent = '1';
      if (statRules) statRules.textContent = isFixed ? '7/8' : '3/8';

      if (contrastCard) {
        contrastCard.className = isFixed ? 'mock-issue-card is-fixed' : 'mock-issue-card is-warning';
      }
      if (contrastBadge) {
        contrastBadge.textContent = isFixed
          ? 'Auto AA Fix Verified (7.58:1)'
          : 'Fails 4.5:1 Ratio (2.56:1)';
        contrastBadge.className = isFixed ? 'badge badge-success' : 'badge badge-danger';
      }

      if (targetCard) {
        targetCard.className = isFixed ? 'mock-issue-card is-fixed' : 'mock-issue-card is-warning';
      }
      if (targetBadge) {
        targetBadge.textContent = isFixed
          ? 'New in WCAG 2.2 · >= 24×24px'
          : 'Fails 2.5.8 (18×18px)';
        targetBadge.className = isFixed ? 'badge badge-success' : 'badge badge-warning';
      }

      if (pdfScorePill) {
        pdfScorePill.textContent = isFixed ? '96 / 100 Ready' : '64 / 100 Baseline';
      }
    }

    remediationBtn.addEventListener('click', function () {
      var currentlyFixed = remediationBtn.getAttribute('aria-pressed') === 'true';
      renderRemediationState(!currentlyFixed);
    });
  }

  function initEaaCalculator() {
    var form = document.getElementById('eaa-calc-form');
    var employeesEl = document.getElementById('calc-employees');
    var turnoverEl = document.getElementById('calc-turnover');
    var balanceEl = document.getElementById('calc-balance');
    var euMarketEl = document.getElementById('calc-eu-market');
    var sectorEl = document.getElementById('calc-sector');
    var verdictBox = document.getElementById('eaa-calc-verdict');
    var verdictKicker = document.getElementById('eaa-calc-kicker');
    var verdictTitle = document.getElementById('eaa-calc-verdict-title');
    var verdictDesc = document.getElementById('eaa-calc-verdict-desc');
    var presetBtn = document.getElementById('btn-calc-micro-preset');

    if (
      !form ||
      !employeesEl ||
      !turnoverEl ||
      !balanceEl ||
      !euMarketEl ||
      !sectorEl ||
      !verdictBox ||
      !verdictTitle ||
      !verdictDesc
    ) {
      return;
    }

    function evaluate() {
      var employees = employeesEl.value;
      var turnover = turnoverEl.value;
      var balance = balanceEl.value;
      var euMarket = euMarketEl.value;
      var sector = sectorEl.value;

      var isMicroenterprise =
        employees === 'lt10' && (turnover === 'lte2m' || balance === 'lte2m');

      if (euMarket === 'no') {
        verdictBox.className = 'verdict-panel is-exempt';
        if (verdictKicker) verdictKicker.textContent = 'Territorial Scope Check';
        verdictTitle.textContent = 'Outside EU Territorial Scope (Non-EU B2C)';
        verdictDesc.textContent =
          'Directive (EU) 2019/882 applies to covered services and products placed on the EU consumer market regardless of headquarters location. If any EU Member State consumer can order from your site, choose Yes above.';
        return;
      }

      if (sector === 'hardware') {
        verdictBox.className = 'verdict-panel is-mandatory';
        if (verdictKicker) verdictKicker.textContent = 'Article 4(5) Scope Rule';
        verdictTitle.textContent = 'Mandatory EAA Compliance (Consumer Products / Terminals)';
        verdictDesc.textContent =
          'Under Article 4(5), the microenterprise exemption applies strictly to service providers—not manufacturers or importers of covered hardware or self-service terminals unless a formal disproportionate-burden assessment is documented.';
        return;
      }

      if (isMicroenterprise) {
        verdictBox.className = 'verdict-panel is-exempt';
        if (verdictKicker) verdictKicker.textContent = 'Directive (EU) 2019/882 Art. 4(5)';
        verdictTitle.textContent = 'Likely Microenterprise Service Exemption (Art. 4(5))';
        verdictDesc.textContent =
          'With fewer than 10 employees and annual turnover or balance sheet <= €2M, service providers qualify for the Art. 4(5) microenterprise exemption. WCAG 2.2 AA compliance is still recommended for checkout conversion, SEO, and B2B procurement.';
        return;
      }

      verdictBox.className = 'verdict-panel is-mandatory';
      if (verdictKicker) verdictKicker.textContent = 'Directive (EU) 2019/882 Assessment';
      verdictTitle.textContent = 'Mandatory EAA Compliance Required (Active Enforcement)';
      verdictDesc.textContent =
        'Enforcement began 28 June 2025 across EU Member States. Businesses with 10 or more employees or exceeding both €2M financial thresholds must meet EN 301 549 / WCAG 2.1–2.2 AA requirements and publish an EU Accessibility Statement.';
    }

    [employeesEl, turnoverEl, balanceEl, euMarketEl, sectorEl].forEach(function (select) {
      select.addEventListener('change', evaluate);
    });

    if (presetBtn) {
      presetBtn.addEventListener('click', function () {
        employeesEl.value = 'lt10';
        turnoverEl.value = 'lte2m';
        balanceEl.value = 'lte2m';
        euMarketEl.value = 'yes';
        sectorEl.value = 'ecommerce';
        evaluate();
      });
    }

    form.addEventListener('reset', function () {
      window.setTimeout(evaluate, 0);
    });

    evaluate();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initMobileNav();
    initHeroPreview();
    initEaaCalculator();
  });
})();
