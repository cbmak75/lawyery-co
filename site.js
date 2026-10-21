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
  var KEY = 'lawyery-cookie-choice';
  var choice = null;
  try { choice = window.localStorage.getItem(KEY); } catch (err) { choice = null; }

  function record(value) {
    try { window.localStorage.setItem(KEY, value); } catch (err) { /* storage blocked */ }
  }

  function buildBar() {
    var bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookie choices');
    bar.innerHTML =
      '<div class="cookie-inner">' +
        '<p>This site uses only the storage needed to make it work and to remember this choice. ' +
        'We set no advertising or tracking cookies. ' +
        '<a href="privacy-and-cookies.html">Privacy and cookies</a></p>' +
        '<div class="cookie-btns">' +
          '<button type="button" class="cookie-accept">Accept</button>' +
          '<button type="button" class="cookie-essential">Essential only</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);

    requestAnimationFrame(function () { bar.classList.add('show'); });

    function dismiss(value) {
      record(value);
      bar.classList.remove('show');
      setTimeout(function () { bar.remove(); }, 260);
    }
    bar.querySelector('.cookie-accept').addEventListener('click', function () { dismiss('accepted'); });
    bar.querySelector('.cookie-essential').addEventListener('click', function () { dismiss('essential'); });
  }

  if (choice !== 'accepted' && choice !== 'essential') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', buildBar);
    } else {
      buildBar();
    }
  }

  /* Any future analytics must be gated on this returning true. */
  window.lawyeryConsent = function () {
    try { return window.localStorage.getItem(KEY) === 'accepted'; } catch (err) { return false; }
  };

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
