/* lawyery.co shared behaviour: menu dismissal and cookie consent */
(function () {
  'use strict';

  /* ---------- MENU ---------- */
  var header = document.querySelector('header.nav');
  var toggle = header && header.querySelector('.menu-toggle');
  var links  = header && header.querySelector('.nav-links');

  function closeMenu() {
    if (!links || !links.classList.contains('open')) return;
    links.classList.remove('open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var fly = document.querySelector('.rev-flyout.open');
      if (fly) fly.classList.remove('open');
    });
  }

  if (links && toggle) {
    // click anywhere outside the header closes the menu
    document.addEventListener('click', function (e) {
      if (!links.classList.contains('open')) return;
      if (header.contains(e.target)) return;
      closeMenu();
    });
    // escape closes it
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    // choosing a destination closes it
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    // scrolling away closes it
    window.addEventListener('scroll', function () {
      if (links.classList.contains('open')) closeMenu();
    }, { passive: true });
  }

  /* ---------- COOKIE CONSENT ---------- */
  /* The key is versioned. Choices made under the old wording (which said
     the site set no analytics) do not cover Google Analytics, so everyone
     is asked again under the new wording. */
  var KEY = 'lawyery-cookie-choice-v2';
  var GA_ID = 'G-0EZJTGKG0L';
  var choice = null;
  try { choice = window.localStorage.getItem(KEY); } catch (err) { choice = null; }
  try { window.localStorage.removeItem('lawyery-cookie-choice'); } catch (err) { /* ignore */ }

  function record(value) {
    choice = value;
    try { window.localStorage.setItem(KEY, value); } catch (err) { /* storage blocked */ }
  }

  /* Google Analytics: loaded only after Accept, never before. */
  var gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, {
      /* never send query strings or fragments to Google */
      page_location: window.location.origin + window.location.pathname,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  /* Withdrawing consent: stop sending and remove the Analytics cookies. */
  function clearAnalytics() {
    window['ga-disable-' + GA_ID] = true;
    var host = window.location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0) {
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  /* Record clicks on the booking button as a named event, so enquiries
     can be traced back to the page that produced them. */
  document.addEventListener('click', function (e) {
    if (!gaLoaded || !window.gtag) return;
    var a = e.target.closest && e.target.closest('a[href*="acuityscheduling.com"]');
    if (!a) return;
    window.gtag('event', 'book_consultation', {
      page_path: window.location.pathname,
      transport_type: 'beacon'
    });
  });

  function buildBar() {
    if (document.querySelector('.cookie-bar')) return;
    var bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookie choices');
    bar.innerHTML =
      '<div class="cookie-inner">' +
        '<p>With your permission we use Google Analytics cookies to see how visitors use this site. ' +
        'Essential only sets nothing beyond a record of this choice. ' +
        '<a href="privacy-and-cookies.html">Privacy and cookies</a></p>' +
        '<div class="cookie-btns">' +
          '<button type="button" class="cookie-accept">Accept analytics</button>' +
          '<button type="button" class="cookie-essential">Essential only</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);

    requestAnimationFrame(function () { bar.classList.add('show'); });

    function dismiss(value) {
      record(value);
      if (value === 'accepted') { loadAnalytics(); } else { clearAnalytics(); }
      bar.classList.remove('show');
      setTimeout(function () { bar.remove(); }, 260);
    }
    bar.querySelector('.cookie-accept').addEventListener('click', function () { dismiss('accepted'); });
    bar.querySelector('.cookie-essential').addEventListener('click', function () { dismiss('essential'); });
  }

  function whenReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  if (choice === 'accepted') {
    loadAnalytics();
  } else if (choice !== 'essential') {
    whenReady(buildBar);
  }

  /* Reopens the banner so a visitor can change their mind. */
  window.lawyeryCookieSettings = function () { buildBar(); };
  whenReady(function () {
    document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); buildBar(); });
    });
  });

  window.lawyeryConsent = function () { return choice === 'accepted'; };

  /* ---------- REVIEWS FLYOUT ---------- */
  var FEED = 'https://www.lawyery.online/?widget=true';

  function buildFlyout() {
    if (document.querySelector('.rev-flyout')) return;

    var wrap = document.createElement('div');
    wrap.className = 'rev-flyout';
    wrap.innerHTML =
      '<button type="button" class="rev-tab" aria-expanded="false" aria-controls="rev-panel">' +
        '<span class="star">&#9733;</span>Reviews' +
      '</button>' +
      '<div class="rev-panel" id="rev-panel" role="dialog" aria-label="Client reviews">' +
        '<div class="rev-head">' +
          '<h4>What clients say</h4>' +
          '<button type="button" class="rev-close" aria-label="Close reviews">&times;</button>' +
        '</div>' +
        '<div class="rev-body"></div>' +
        '<div class="rev-foot"><a href="reviews.html">Leave a review of your own &rarr;</a></div>' +
      '</div>';
    document.body.appendChild(wrap);

    var tab   = wrap.querySelector('.rev-tab');
    var body  = wrap.querySelector('.rev-body');
    var close = wrap.querySelector('.rev-close');
    var timer = null;
    var loaded = false;

    function loadFeed() {
      if (loaded) return;
      loaded = true;
      var f = document.createElement('iframe');
      f.src = FEED;
      f.title = 'Recent client reviews';
      f.loading = 'lazy';
      f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      body.appendChild(f);
    }

    function open() {
      clearTimeout(timer);
      closeMenu();
      loadFeed();
      wrap.classList.add('open');
      tab.setAttribute('aria-expanded', 'true');
    }
    function shut() {
      wrap.classList.remove('open');
      tab.setAttribute('aria-expanded', 'false');
    }

    // hover opens on pointer devices, with a short grace period on leaving
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      wrap.addEventListener('mouseenter', open);
      wrap.addEventListener('mouseleave', function () {
        timer = setTimeout(shut, 400);
      });
    }
    // click or tap always works
    tab.addEventListener('click', function (e) {
      e.stopPropagation();
      if (wrap.classList.contains('open')) { shut(); } else { open(); }
    });
    close.addEventListener('click', shut);
    tab.addEventListener('focus', open);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') shut();
    });
    document.addEventListener('click', function (e) {
      if (wrap.classList.contains('open') && !wrap.contains(e.target)) shut();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildFlyout);
  } else {
    buildFlyout();
  }

})();

/* ---------- CONCIERGE ---------- */
(function(){var s=document.createElement('script');s.src='/concierge.js';s.defer=true;document.head.appendChild(s);})();
