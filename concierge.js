/* Lawyery concierge: a guiding layer over the whole ecosystem.
   Runs entirely in the browser. No cookies, no tracking, no AI calls.
   Architected so each capability is a named action, ready for a
   supervised model to drive the same actions later. */
(function () {
  'use strict';
  if (window.__lawyeryConcierge) return;
  window.__lawyeryConcierge = true;

  var BOOK = 'https://app.acuityscheduling.com/schedule.php?owner=20670613';
  var PHONE = '+44 (0)20 3576 1275';
  var PHONE_HREF = 'tel:+442035761275';
  var EMAIL = 'info@lawyery.co';
  var INDEX_URL = '/concierge-index.json';

  /* ---------- styles ---------- */
  var css = ''
  + '.cg-tab{position:fixed;right:0;bottom:96px;z-index:960;background:#0f4d3a;color:#fdfcf9;font:600 12px/1 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:12px 10px;border-radius:8px 0 0 8px;writing-mode:vertical-rl;cursor:pointer;border:0;box-shadow:0 4px 14px rgba(0,0,0,.25)}'
  + '.cg-tab:hover{background:#0a3a2c}'
  + '.cg-panel{position:fixed;right:0;bottom:0;top:auto;z-index:970;width:min(400px,100vw);height:min(560px,100dvh);background:#faf8f3;border:1px solid #ddd6c7;border-right:0;border-radius:14px 0 0 0;box-shadow:-8px 0 30px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden}'
  + '.cg-panel.open{display:flex}'
  + '.cg-head{background:#0f4d3a;color:#fdfcf9;padding:14px 16px;display:flex;align-items:flex-start;gap:10px}'
  + '.cg-head h3{margin:0;font:600 17px/1.2 Newsreader,serif}'
  + '.cg-head p{margin:2px 0 0;font:400 11px/1.4 Inter,sans-serif;color:#d9e6df}'
  + '.cg-close{margin-left:auto;background:none;border:0;color:#fdfcf9;font-size:20px;cursor:pointer;line-height:1;padding:2px 6px}'
  + '.cg-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}'
  + '.cg-msg{max-width:88%;padding:10px 13px;border-radius:12px;font:400 14px/1.5 Inter,sans-serif}'
  + '.cg-msg.bot{background:#fdfcf9;border:1px solid #ddd6c7;color:#15130e;border-radius:12px 12px 12px 4px}'
  + '.cg-msg.you{background:#0f4d3a;color:#fdfcf9;align-self:flex-end;border-radius:12px 12px 4px 12px}'
  + '.cg-msg.urgent{border-left:4px solid #a8823c}'
  + '.cg-msg a{color:#0f4d3a;font-weight:600;text-decoration:underline}'
  + '.cg-msg .src{display:block;margin-top:6px;font-size:11px;color:#6a6355}'
  + '.cg-chips{display:flex;flex-wrap:wrap;gap:7px;padding:0 14px 10px}'
  + '.cg-chip{background:#fdfcf9;border:1px solid #a8823c;color:#15130e;font:500 12px/1 Inter,sans-serif;border-radius:999px;padding:8px 12px;cursor:pointer}'
  + '.cg-chip:hover{background:#0f4d3a;color:#fdfcf9;border-color:#0f4d3a}'
  + '.cg-form{display:flex;gap:8px;padding:10px 14px;border-top:1px solid #ddd6c7;background:#f3efe6}'
  + '.cg-form input{flex:1;border:1px solid #ddd6c7;border-radius:8px;padding:10px 12px;font:400 14px Inter,sans-serif;background:#fdfcf9;color:#15130e}'
  + '.cg-form button{background:#0f4d3a;color:#fdfcf9;border:0;border-radius:8px;padding:10px 16px;font:600 13px Inter,sans-serif;cursor:pointer}'
  + '.cg-foot{padding:7px 14px 9px;font:400 10.5px/1.4 Inter,sans-serif;color:#6a6355;background:#f3efe6}'
  + '@media(max-width:480px){.cg-panel{width:100vw;height:100dvh;border-radius:0}.cg-tab{bottom:72px}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- actions registry (stage two will drive these as tools) ---------- */
  var ACTIONS = {
    book:  function () { window.open(BOOK, '_blank', 'noopener'); },
    call:  function () { window.location.href = PHONE_HREF; },
    go:    function (url) { if (url.charAt(0) === '/') { window.location.href = url; } else { window.open(url, '_blank', 'noopener'); } }
  };

  /* ---------- synonyms ---------- */
  var SYN = {
    ilr: 'settlement indefinite leave remain', indefinite: 'settlement ilr', settle: 'settlement',
    sponsorship: 'sponsor licence', license: 'licence', visas: 'visa', lawyer: 'solicitor',
    revoked: 'revocation', suspended: 'suspension', cancelled: 'revocation',
    spouse: 'partner family', husband: 'partner family', wife: 'partner family', fiance: 'partner family',
    startup: 'innovator founder business', entrepreneur: 'innovator founder', endorsement: 'innovator founder endorsing',
    cost: 'fees pricing price', costs: 'fees pricing', charge: 'fees pricing', quote: 'fees pricing',
    filipino: 'pinoy tagalog', filipina: 'pinoy tagalog', nurse: 'healthcare pinoy', nurses: 'healthcare pinoy',
    carer: 'care worker healthcare', divorce: 'family law', custody: 'child arrangements family',
    fired: 'dismissal employment', sacked: 'dismissal employment', redundancy: 'employment settlement agreement',
    tourist: 'visit visitor', holiday: 'visit visitor', chatbot: 'ai', robot: 'ai machine',
    citizenship: 'british citizenship naturalisation', passport: 'british citizenship',
    deadline: 'urgent', detained: 'urgent detention', cos: 'certificate sponsorship',
    employer: 'sponsor business', employee: 'worker', hire: 'sponsor recruit', hiring: 'sponsor recruit'
  };

  var URGENT = /\b(revok\w*|suspend\w*|curtail\w*|60 days?|detention|detained|removal|deport\w*|refus\w* .{0,20}days|expir\w*|running out|urgent|this week|tomorrow)\b/i;

  /* ---------- state ---------- */
  var idx = null, panel, log, input;

  function loadIndex(cb) {
    if (idx) return cb();
    fetch(INDEX_URL).then(function (r) { return r.json(); }).then(function (j) { idx = j.entries; cb(); })
      .catch(function () { idx = []; cb(); });
  }

  /* ---------- scoring ---------- */
  function tokens(s) {
    s = s.toLowerCase().replace(/[^a-z0-9\s.-]/g, ' ');
    var out = [];
    s.split(/\s+/).forEach(function (w) {
      if (!w || w.length < 2) return;
      out.push(w);
      if (SYN[w]) SYN[w].split(' ').forEach(function (x) { out.push(x); });
    });
    return out;
  }
  function score(entry, qtok) {
    var hay = (entry.k + ' ' + entry.t).toLowerCase();
    var body = entry.a.toLowerCase();
    var s = 0;
    qtok.forEach(function (w) {
      if (hay.indexOf(' ' + w) >= 0 || hay.indexOf(w) === 0) s += 3;
      else if (hay.indexOf(w.slice(0, Math.max(4, w.length - 2))) >= 0) s += 1.5;
      else if (body.indexOf(w) >= 0) s += 1;
    });
    return s;
  }
  function search(q, n) {
    var qt = tokens(q);
    return idx.map(function (e) { return [score(e, qt), e]; })
      .filter(function (p) { return p[0] >= 3; })
      .sort(function (a, b) { return b[0] - a[0]; })
      .slice(0, n || 3);
  }

  /* ---------- rendering ---------- */
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function say(html, cls) {
    var d = document.createElement('div');
    d.className = 'cg-msg ' + (cls || 'bot');
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function settle(a) { if (a) log.scrollTop = Math.max(0, a.offsetTop - 8); }
  function link(e) {
    var src = e.u.indexOf('gov.uk') >= 0 ? 'Source: GOV.UK' : (e.u.charAt(0) === '/' ? 'On this site' : 'Part of our ecosystem');
    return '<b>' + esc(e.t) + '</b><br>' + esc(e.a) + '<br><a href="' + e.u + '"' + (e.u.charAt(0) === '/' ? '' : ' target="_blank" rel="noopener"') + '>Open the page &rarr;</a><span class="src">' + src + '</span>';
  }
  function offerHelp() {
    say('You can also <a href="' + BOOK + '" target="_blank" rel="noopener">book a consultation</a>, call <a href="' + PHONE_HREF + '">' + PHONE + '</a> or email <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.');
  }

  /* ---------- intents ---------- */
  var CHIPS = [
    ['I’m an employer', 'spl'],
    ['I’m a founder', 'inf'],
    ['Settlement or ILR', 'pers'],
    ['Family or partner visa', 'pers'],
    ['Our approach to AI', 'ain'],
    ['Fees', 'price'],
    ['Speak to someone', '@book']
  ];
  function handleChip(target) {
    if (target === '@book') {
      say('The quickest route is a consultation with a named solicitor. <a href="' + BOOK + '" target="_blank" rel="noopener">Book online</a>, call <a href="' + PHONE_HREF + '">' + PHONE + '</a>, or email <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.');
      return;
    }
    var e = idx.filter(function (x) { return x.id === target; })[0];
    if (e) say(link(e));
    if (target === 'spl') { var s2 = idx.filter(function (x) { return x.id === 'sserve'; })[0]; if (s2) say(link(s2)); }
    if (target === 'inf') { var i2 = idx.filter(function (x) { return x.id === 'ilaw'; })[0]; if (i2) say(link(i2)); }
    if (target === 'pers') { var u2 = idx.filter(function (x) { return x.id === 'ukset'; })[0]; if (u2) say(link(u2)); }
  }

  function handleText(q) {
    var anchor = say(esc(q), 'you');
    if (URGENT.test(q)) {
      say('That sounds time-critical. If a licence has been suspended or revoked, or a deadline is close, please do not reply to the Home Office before taking advice. Call us now on <a href="' + PHONE_HREF + '">' + PHONE + '</a> or <a href="' + BOOK + '" target="_blank" rel="noopener">book the first available consultation</a>.', 'bot urgent');
    }
    var hits = search(q, 3);
    if (!hits.length) {
      say('I could not match that to one of our pages, and I would rather send you to a person than guess.');
      offerHelp();
      settle(anchor);
      return;
    }
    say(link(hits[0][1]));
    if (hits[1] && hits[1][0] > hits[0][0] * 0.55) say(link(hits[1][1]));
    if (hits[2] && hits[2][0] > hits[0][0] * 0.55) say(link(hits[2][1]));
    settle(anchor);
  }

  /* ---------- page-aware greeting ---------- */
  function greeting() {
    var p = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    var map = {
      '/sponsor-licence': 'You are reading about sponsor licences. Tell me where you are in the journey, or pick a route below.',
      '/business-immigration': 'You are in our employer pages. Ask me anything about sponsorship, or pick a route below.',
      '/innovator-founder': 'Looking at the Innovator Founder route? Ask away, or try the free pre-check at ukinnovator.online.',
      '/personal-immigration': 'You are in our personal immigration pages. Ask about any route, or pick one below.',
      '/pinoy-lawyers': 'Kumusta! Ask me anything about visas, settlement or family matters, or pick a route below.',
      '/pricing': 'Our fees are fixed and published. Ask about the cost of anything we do.'
    };
    return map[p] || 'Welcome to Lawyery. Tell me what brings you here and I will take you to the right page.';
  }

  /* ---------- build ---------- */
  var tab = document.createElement('button');
  tab.className = 'cg-tab';
  tab.textContent = 'Need a hand?';
  tab.setAttribute('aria-label', 'Open the Lawyery concierge');
  document.body.appendChild(tab);

  panel = document.createElement('div');
  panel.className = 'cg-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Lawyery concierge');
  panel.innerHTML = ''
    + '<div class="cg-head"><div><h3>Lawyery concierge</h3><p>Signposts, not advice. Runs in your browser; nothing you type leaves it.</p></div><button class="cg-close" aria-label="Close">&times;</button></div>'
    + '<div class="cg-log"></div>'
    + '<div class="cg-chips"></div>'
    + '<form class="cg-form"><input type="text" maxlength="300" placeholder="e.g. ILR after 5 years, licence revoked, spouse visa" aria-label="Ask the concierge"><button type="submit">Go</button></form>'
    + '<div class="cg-foot">General information from our own pages, not legal advice. For advice on your matter, speak to a solicitor.</div>';
  document.body.appendChild(panel);

  log = panel.querySelector('.cg-log');
  input = panel.querySelector('input');
  var chipsEl = panel.querySelector('.cg-chips');
  CHIPS.forEach(function (c) {
    var b = document.createElement('button');
    b.className = 'cg-chip';
    b.type = 'button';
    b.textContent = c[0];
    b.addEventListener('click', function () { var a = say(esc(c[0]), 'you'); loadIndex(function () { handleChip(c[1]); settle(a); }); });
    chipsEl.appendChild(b);
  });

  var opened = false;
  function openPanel() {
    panel.classList.add('open');
    tab.style.display = 'none';
    loadIndex(function () {
      if (!opened) { say(esc(greeting())); opened = true; }
      input.focus();
    });
  }
  function closePanel() { panel.classList.remove('open'); tab.style.display = ''; }

  tab.addEventListener('click', openPanel);
  panel.querySelector('.cg-close').addEventListener('click', closePanel);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });
  document.addEventListener('click', function (e) { if (!panel.classList.contains('open')) return; if (panel.contains(e.target) || tab.contains(e.target)) return; closePanel(); });
  panel.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) return;
    input.value = '';
    loadIndex(function () { handleText(q); });
  });
})();
