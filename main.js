// amogujennifer.com: day/night, ⌘K quick-jump, copy email, Nashville clock, scroll-in.
(function () {
  var root = document.documentElement;
  var EMAIL = '__EMAIL__';

  /* ---------- day / night ---------- */
  function setTheme(next) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('ja-mode', next); } catch (e) {}
    syncTheme();
  }
  function syncTheme() {
    var night = root.getAttribute('data-theme') === 'night';
    document.querySelectorAll('.mode').forEach(function (b) {
      b.setAttribute('aria-label', night ? 'Switch to day mode' : 'Switch to night mode');
      b.setAttribute('aria-pressed', night ? 'true' : 'false');
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', night ? '#0D0D0E' : '#F4F3EF');
  }
  function toggleTheme() { setTheme(root.getAttribute('data-theme') === 'night' ? 'day' : 'night'); }
  syncTheme();
  document.querySelectorAll('.mode').forEach(function (b) { b.addEventListener('click', toggleTheme); });

  /* ---------- toast + copy email ---------- */
  var toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  var tt;
  function say(msg) {
    toast.textContent = msg; toast.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2200);
  }
  function copyEmail() {
    var done = function () { say('Copied ' + EMAIL); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(EMAIL).then(done, function () { location.href = 'mailto:' + EMAIL; });
    } else { location.href = 'mailto:' + EMAIL; }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (b) { e.preventDefault(); copyEmail(); }
  });

  /* ---------- ⌘K quick-jump ---------- */
  var here = location.pathname.replace(/\/index\.html$/, '/');
  var cmds = [
    { t: 'Home', s: 'page', go: '/' },
    { t: 'The book', s: 'page', go: '/book.html' },
    { t: 'Work', s: 'page', go: '/experience.html' },
    { t: 'SEYA', s: 'page', go: '/venture.html' },
    { t: 'Notes', s: 'page', go: '/notes.html' },
    { t: 'Now: playlist + what I’m into', s: 'page', go: '/now.html' },
    { t: 'How I made this', s: 'page', go: '/colophon.html' },
    { t: 'First Analysis', s: 'job', go: '/experience.html#first-analysis' },
    { t: 'Integrus Partners', s: 'job', go: '/experience.html#integrus' },
    { t: 'Alden Advisors', s: 'job', go: '/experience.html#alden' },
    { t: 'Dallas Venture Capital', s: 'job', go: '/experience.html#dvc' },
    { t: 'EverGold Search Fund', s: 'job', go: '/experience.html#evergold' },
    { t: 'Copy my email', s: 'action', run: copyEmail },
    { t: 'Email me', s: 'action', go: 'mailto:' + EMAIL },
    { t: 'LinkedIn', s: 'link', go: 'https://www.linkedin.com/in/amogujennifer/' },
    { t: 'Switch day / night', s: 'action', run: toggleTheme }
  ];
  var pal = document.createElement('div');
  pal.className = 'cmdk';
  pal.innerHTML = '<div class="cmdk__box" role="dialog" aria-modal="true" aria-label="Jump to">' +
    '<input class="cmdk__in" type="text" placeholder="Jump to a page, a job, or copy my email…" aria-label="Search" aria-controls="cmdk-list" autocomplete="off" spellcheck="false">' +
    '<ul class="cmdk__list" id="cmdk-list" role="listbox"></ul>' +
    '<div class="cmdk__foot"><span>↑↓ move</span><span>↵ open</span><span>esc close</span></div></div>';
  document.body.appendChild(pal);
  var input = pal.querySelector('input'), list = pal.querySelector('ul');
  var shown = [], sel = 0, lastFocus = null;

  function render() {
    var q = input.value.trim().toLowerCase();
    shown = cmds.filter(function (c) { return !q || (c.t + ' ' + c.s).toLowerCase().indexOf(q) > -1; });
    if (sel >= shown.length) sel = 0;
    list.innerHTML = shown.length ? '' : '<li class="cmdk__empty">Nothing here. Try “work” or “email”.</li>';
    shown.forEach(function (c, i) {
      var li = document.createElement('li');
      li.id = 'cmdk-' + i; li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === sel ? 'true' : 'false');
      li.innerHTML = '<span></span><small></small>';
      li.firstChild.textContent = c.t; li.lastChild.textContent = c.s;
      li.addEventListener('mousemove', function () { if (sel !== i) { sel = i; mark(); } });
      li.addEventListener('click', function () { run(c); });
      list.appendChild(li);
    });
    input.setAttribute('aria-activedescendant', shown.length ? 'cmdk-' + sel : '');
  }
  function mark() {
    [].forEach.call(list.children, function (li, i) { li.setAttribute('aria-selected', i === sel ? 'true' : 'false'); });
    var cur = list.children[sel]; if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', 'cmdk-' + sel);
  }
  function open() {
    lastFocus = document.activeElement;
    pal.classList.add('open'); input.value = ''; sel = 0; render();
    input.focus();
  }
  function close() { pal.classList.remove('open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function run(c) {
    close();
    if (c.run) return c.run();
    var parts = c.go.split('#');
    if (c.go.charAt(0) === '/' && parts[0] === here && parts[1]) { location.hash = parts[1]; return; }
    location.href = c.go;
  }
  window.jaPalette = { open: open, isOpen: function () { return pal.classList.contains('open'); } };
  input.addEventListener('input', function () { sel = 0; render(); });
  pal.addEventListener('click', function (e) { if (e.target === pal) close(); });
  document.addEventListener('keydown', function (e) {
    var isOpen = pal.classList.contains('open');
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); isOpen ? close() : open(); return; }
    if (!isOpen) {
      var t = e.target, typing = t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName));
      if (e.key === '/' && !typing) { e.preventDefault(); open(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[sel]) run(shown[sel]); }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
  });
  document.querySelectorAll('[data-cmdk]').forEach(function (b) { b.addEventListener('click', open); });
  var hint = document.querySelector('.k-hint kbd');
  if (hint && !/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) hint.textContent = 'Ctrl K';

  /* ---------- Nashville clock ---------- */
  var clocks = document.querySelectorAll('[data-clock]');
  if (clocks.length) {
    var fmt = function () {
      try {
        return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' }).format(new Date()).toLowerCase();
      } catch (e) { return ''; }
    };
    var tick = function () { var v = fmt(); clocks.forEach(function (c) { c.textContent = v; }); };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- scroll-in ---------- */
  var items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
