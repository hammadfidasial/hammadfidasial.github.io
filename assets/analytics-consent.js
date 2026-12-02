(() => {
  'use strict';

  const measurementId = 'G-35WBL2C89E';
  const storageKey = 'hh-analytics-consent-v1';
  const disableKey = 'ga-disable-' + measurementId;
  const siteHost = 'hammadfidasial.github.io';
  if (window.location.hostname !== siteHost) return;

  let choice;
  try { choice = localStorage.getItem(storageKey); } catch {}
  let started = false;

  const panel = document.createElement('section');
  panel.className = 'analytics-notice';
  panel.setAttribute('aria-labelledby', 'analytics-title');
  panel.innerHTML = `
    <h2 id="analytics-title">Website analytics</h2>
    <p>Allow Analytics to measure page visits and clicks on contact options. You can change your choice in Analytics preferences.</p>
    <div class="analytics-actions">
      <button type="button" class="button primary" data-analytics-choice="allow">Allow analytics</button>
      <button type="button" class="button secondary" data-analytics-choice="decline">Decline</button>
    </div>`;
  panel.hidden = true;
  document.body.append(panel);

  function track() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    gtag('js', new Date());
    let referrer = '';
    try {
      const source = new URL(document.referrer);
      if (source.origin !== location.origin && ['http:', 'https:'].includes(source.protocol)) referrer = source.origin;
    } catch {}
    gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: referrer,
      page_title: document.title
    });
    gtag('event', 'page_view');

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.append(script);
  }

  function clearCookies() {
    const names = document.cookie.split(';').map(entry => entry.trim().split('=', 1)[0]);
    for (const name of names) {
      if (!/^_ga(?:_[A-Z0-9]+)?$/i.test(name)) continue;
      document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + siteHost + '; Secure; SameSite=Lax';
    }
  }

  function apply(next) {
    choice = next;
    window[disableKey] = next !== 'allow';
    if (next === 'allow') {
      if (started) window.gtag('consent', 'update', {analytics_storage: 'granted'});
      else track();
    } else if (next === 'decline') {
      if (started) window.gtag('consent', 'update', {analytics_storage: 'denied'});
      clearCookies();
    }
  }

  let restoreFocus;
  document.querySelectorAll('[data-analytics-preferences]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      restoreFocus = button;
      panel.hidden = false;
      panel.querySelector('button').focus();
    });
  });

  panel.addEventListener('click', event => {
    const next = event.target.closest('[data-analytics-choice]')?.dataset.analyticsChoice;
    if (!next) return;
    try { localStorage.setItem(storageKey, next); } catch {}
    apply(next);
    panel.hidden = true;
    if (restoreFocus) restoreFocus.focus();
  });

  document.addEventListener('click', event => {
    const method = event.target.closest('[data-contact-method]')?.dataset.contactMethod;
    if (choice === 'allow' && started && ['email', 'phone', 'whatsapp'].includes(method)) {
      window.gtag('event', 'contact_click', {contact_method: method});
    }
  }, {capture: true});

  apply(choice);
  panel.hidden = choice === 'allow' || choice === 'decline';
})();
