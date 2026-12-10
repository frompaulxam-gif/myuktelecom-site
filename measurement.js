(() => {
  'use strict';
  // Reports belong exclusively to the public UK Telecom site.
  if (!['myuktelecom.com', 'www.myuktelecom.com'].includes(location.hostname)) return;
  const devicePage = document.body.hasAttribute('data-device-page');
  const errorPage = document.body.hasAttribute('data-error-page');
  const servicePage = document.body.classList.contains('service-page') || /^\/(?:(?:iphone|samsung|google-pixel)-repairs|phone-(?:screen-repair|battery-replacement|charging-port-repair))-leicester(?:\/index\.html|\/)?$/.test(location.pathname);
  if (!servicePage && !['/', '/index.html', '/prices', '/prices/', '/prices/index.html'].includes(location.pathname)) return;
  const measurementId = 'G-4K58QCD72P';
  const pixelId = '3039433646410398';
  const storageKey = 'uktelecom-cookie-choices-v1';
  const form = document.querySelector('#cookie-choices');
  const settings = document.querySelector('#cookie-settings');
  const directPriceLink = document.querySelector('[data-price-handoff]');
  let googleStarted = false;
  let metaStarted = false;

  function readChoices() {
    try {
      const choice = JSON.parse(localStorage.getItem(storageKey));
      if (typeof choice?.analytics === 'boolean' && typeof choice?.marketing === 'boolean'
          && choice.expires > Date.now()) return choice;
    } catch {}
    return null;
  }

  let choices = readChoices();
  function loadScript(src) {
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'origin';
    script.src = src;
    document.head.append(script);
  }

  // Only campaign identifiers are allowed in measured landing URLs.
  function safeQuery(search) {
    return [...search].every(([key, value]) =>
      /^(utm_(source|medium|campaign|content|term|id)|fbclid|gclid|gbraid|wbraid)$/.test(key)
      && /^[A-Za-z0-9_.~ -]{1,250}$/.test(value)
      && !/(?:^|\D)0\d{9,10}(?:$|\D)/.test(value));
  }

  function startAllowedTags() {
    const url = new URL(location.href);
    const referrer = document.referrer ? new URL(document.referrer) : null;
    if (choices?.analytics && !googleStarted) {
      googleStarted = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied',
        ad_user_data:'denied', ad_personalization:'denied'});
      gtag('js', new Date());
      gtag('config', measurementId, {
        page_location: errorPage ? url.origin + '/404' : url.origin + url.pathname + (safeQuery(url.searchParams) ? url.search : ''),
        page_referrer: referrer?.origin || '',
        allow_google_signals: false, allow_ad_personalization_signals: false
      });
      loadScript('https://www.googletagmanager.com/gtag/js?id=' + measurementId);
    }
    // Meta reads the document URL itself. Skip pages with unexpected URL data.
    if (!errorPage && choices?.marketing && !metaStarted && safeQuery(url.searchParams)
        && /^($|#(home|repairs|visit|repairs-(iphone|samsung|google-pixel)))$/.test(url.hash)
        && (!referrer || safeQuery(referrer.searchParams))) {
      metaStarted = true;
      const fbq = window.fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      window._fbq = fbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq.queue = [];
      fbq('set', 'autoConfig', false, pixelId);
      fbq('init', pixelId);
      fbq('trackSingle', pixelId, 'PageView');
      loadScript('https://connect.facebook.net/en_US/fbevents.js');
    }
  }

  function track(gaEvent, metaEvent, source) {
    if (choices?.analytics && googleStarted) {
      gtag('event', gaEvent, {send_to:measurementId, contact_source:source});
    }
    if (choices?.marketing && metaStarted) {
      fbq('trackSingle', pixelId, metaEvent, {content_name:source});
    }
  }

  function clearCookies(pattern) {
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=')[0];
      if (!pattern.test(name)) continue;
      for (const domain of ['', '; Domain=' + location.hostname, '; Domain=myuktelecom.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + domain;
      }
    }
  }

  function save(analytics, marketing) {
    const revokeGoogle = googleStarted && !analytics;
    const revokeMeta = metaStarted && !marketing;
    choices = {analytics, marketing, expires: Date.now() + 180 * 86400000};
    try { localStorage.setItem(storageKey, JSON.stringify(choices)); } catch {}
    form.hidden = true;
    if (revokeGoogle) {
      window['ga-disable-' + measurementId] = true;
      clearCookies(/^_ga(?:_|$)/);
    }
    if (revokeMeta) {
      fbq('consent', 'revoke');
      clearCookies(/^_fb[pc]$/);
    }
    if (revokeGoogle || revokeMeta) { location.reload(); return; }
    startAllowedTags();
  }

  if (form) {
    const details = document.querySelector('#cookie-details');
    const more = document.querySelector('#cookie-more');
    const saveButton = form.querySelector('[value="save"]');

    function showDetails(expanded) {
      details.hidden = !expanded;
      more.hidden = expanded;
      more.setAttribute('aria-expanded', String(expanded));
      saveButton.hidden = !expanded;
      if (expanded) form.elements.analytics.focus();
    }

    function showChoices(expanded) {
      form.elements.analytics.checked = !!choices?.analytics;
      form.elements.marketing.checked = !!choices?.marketing;
      form.hidden = false;
      showDetails(expanded);
    }
    settings.hidden = false;
    more.addEventListener('click', () => showDetails(true));
    settings.addEventListener('click', () => showChoices(true));
    form.addEventListener('submit', event => {
      event.preventDefault();
      switch (event.submitter?.value) {
        case 'accept': save(true, true); break;
        case 'reject': save(false, false); break;
        case 'save': save(form.elements.analytics.checked, form.elements.marketing.checked); break;
      }
    });
    if (!choices) showChoices(false);
  }
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) location.reload();
  });
  startAllowedTags();
  const stages = new Set(['repair_brand_select', 'repair_model_select', 'repair_option_select']);
  function gaEvent(name, parameters = {}) {
    if (choices?.analytics && googleStarted) gtag('event', name, {send_to:measurementId, ...parameters});
  }
  // Capture before a picker button replaces its own DOM. Only fixed control IDs
  // enter the report. Text fields, URLs and cookie preference controls are excluded.
  function recordAction(control, suffix = '') {
    const name = 'ui_' + control.dataset.ui + suffix;
    if (/^ui_[a-z0-9_]{1,37}$/.test(name)) gaEvent(name);
  }
  function repairFaultEvent(prefix, code) {
    if (/^[a-z0-9_]{1,23}$/.test(code)) gaEvent(prefix + code);
  }
  document.addEventListener('click', event => {
    const control = event.target.closest?.('a[data-ui],button[data-ui],summary[data-ui]');
    if (control && !control.disabled) recordAction(control);
    if (control?.matches('[data-fault-contact]') && control.dataset.repairFault) {
      const prefix = control.protocol === 'tel:' ? 'fault_call_' : 'fault_whatsapp_';
      repairFaultEvent(prefix, control.dataset.repairFault);
    }
  }, true);
  document.addEventListener('change', event => {
    const control = event.target.closest?.('input[data-ui]');
    if (control) recordAction(control, control.type === 'checkbox' ? (control.checked ? '_on' : '_off') : '');
    if (event.target.matches?.('[data-fault-enquiry] #repair-fault') && event.target.value) {
      repairFaultEvent('fault_select_', event.target.value);
    }
  }, true);
  let modelSearchUsed = false;
  document.addEventListener('input', event => {
    if (event.target.id === 'model-search' && !modelSearchUsed && choices?.analytics && googleStarted) {
      modelSearchUsed = true;
      gaEvent('ui_model_search');
    }
  });
  document.addEventListener('uktelecom:repair-stage', event => {
    if (stages.has(event.detail)) gaEvent(event.detail);
  });
  const signup = document.querySelector('#diagnosis-form');
  let signupStarted = false;
  signup?.addEventListener('input', () => {
    if (!signupStarted && choices?.analytics && googleStarted) {
      signupStarted = true;
      gaEvent('signup_start');
    }
  });
  for (const step of ['offer_view', 'submit_attempt', 'save_error']) {
    document.addEventListener('uktelecom:' + step, () => gaEvent('signup_' + step));
  }
  const picker = document.querySelector('#picker');
  let pickerVisible = false;
  let pickerViewSent = false;
  function recordPickerView() {
    if (pickerVisible && googleStarted && !pickerViewSent) {
      pickerViewSent = true;
      gaEvent('repair_picker_view');
    }
  }
  if (picker) {
    new IntersectionObserver(entries => {
      pickerVisible = entries.some(entry => entry.isIntersecting);
      recordPickerView();
    }).observe(picker);
    form?.addEventListener('submit', recordPickerView);
  }
  document.addEventListener('uktelecom:signup-saved', () => {
    if (!googleStarted && !metaStarted) return;
    try {
      if (sessionStorage.getItem('uktelecom-signup-counted') === '1') return;
      sessionStorage.setItem('uktelecom-signup-counted', '1');
    } catch {}
    track('sign_up', 'CompleteRegistration', 'discount_popup');
  });
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    if (link.hostname === 'wa.me') {
      const source = link.closest('#signup-success') ? 'free_diagnosis'
        : link.closest('#picker') ? 'repair_picker' : devicePage ? 'model_detail' : servicePage ? 'repair_guide' : link.closest('.hero') ? 'home_hero' : 'shop_contact';
      track('whatsapp_click', 'Contact', source);
    } else if (link.hostname === 'www.google.com' && link.pathname.startsWith('/maps')) {
      track('directions_click', 'FindLocation', servicePage ? 'repair_guide' : 'shop_visit');
    } else if (link.protocol === 'tel:') {
      const source = link.closest('#picker') ? 'repair_picker' : devicePage ? 'model_detail' : servicePage ? 'repair_guide' : link.closest('.hero') ? 'home_hero' : 'shop_visit';
      track('phone_click', 'Contact', source);
    }
  });
  if (directPriceLink) {
    if (googleStarted || metaStarted) track('whatsapp_handoff', 'Contact', 'direct_prices');
    else location.replace(directPriceLink.href);
  }
})();
