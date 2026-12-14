// The book on the home page. Pages are <section class="pg"> inside .pages.
// On wide screens they're paired into two-sided leaves that fold around a spine;
// on phones every page is its own leaf. Click, drag, swipe, or use the arrow keys.
(function () {
  var stage = document.querySelector('.stage');
  if (!stage) return;
  var src = [].slice.call(document.querySelectorAll('.pages > .pg'));
  var book = stage.querySelector('.book');
  var prevB = document.querySelector('[data-prev]'), nextB = document.querySelector('[data-next]');
  var label = document.querySelector('.ctrl__label'), bar = document.querySelector('.ctrl__bar i');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = reduce ? 0 : 900;
  var mode = '', leaves = [], flipped = 0, seq = 0, pw = 0;

  function max() { return mode === 'double' ? leaves.length : leaves.length - 1; }
  // page index (into src) shown as "the" page for the current state
  function current() {
    if (mode === 'single') return flipped;
    if (flipped === 0) return 0;
    if (flipped >= leaves.length) return src.length - 1;
    return 2 * flipped - 1;
  }
  function stateFor(p) { return mode === 'single' ? p : (p === 0 ? 0 : Math.ceil(p / 2)); }

  function build(keepPage) {
    var w = stage.clientWidth;
    var next = w < 820 ? 'single' : 'double';
    if (next !== mode) {
      mode = next;
      book.className = 'book book--' + mode;
      book.innerHTML = ''; leaves = [];
      var n = mode === 'double' ? Math.ceil(src.length / 2) : src.length;
      for (var i = 0; i < n; i++) {
        var leaf = document.createElement('div'); leaf.className = 'leaf';
        var f = document.createElement('div'); f.className = 'face front';
        var b = document.createElement('div'); b.className = 'face back';
        if (mode === 'double') { f.appendChild(src[2 * i]); if (src[2 * i + 1]) b.appendChild(src[2 * i + 1]); }
        else { f.appendChild(src[i]); b.className += ' blank'; }
        leaf.appendChild(f); leaf.appendChild(b); book.appendChild(leaf); leaves.push(leaf);
      }
      flipped = Math.min(stateFor(keepPage || 0), max());
      leaves.forEach(function (l, i) { rest(l, i); });
    }
    size();
    update();
  }

  function size() {
    var per = mode === 'double' ? 2 : 1;
    var PW = mode === 'double' ? 500 : 430;
    var availW = stage.clientWidth - (mode === 'double' ? 64 : 20);
    var availH = stage.clientHeight - (mode === 'double' ? 48 : 20);
    var s = Math.min(availW / (per * PW), availH / 700, 1.3);
    var PH = Math.max(700, Math.min(availH / s, mode === 'double' ? 820 : 900));
    s = Math.min(s, availH / PH);
    book.style.width = per * PW + 'px';
    book.style.height = PH + 'px';
    book.dataset.scale = s;
    pw = PW * s;
    position();
  }
  function position() {
    var s = book.dataset.scale || 1, shift = 0;
    if (mode === 'double') {
      if (flipped === 0) shift = -25;
      else if (flipped >= leaves.length) shift = 25;
    }
    book.style.transform = 'translate(-50%,-50%) scale(' + s + ') translateX(' + shift + '%)';
  }

  function rest(l, i) {
    var on = i < flipped;
    l.classList.toggle('flipped', on);
    l.style.transform = on ? 'rotateY(-180deg)' : 'rotateY(0deg)';
    l.style.zIndex = on ? i + 1 : leaves.length - i;
  }

  function update() {
    leaves.forEach(function (l, i) {
      var front = l.children[0], back = l.children[1];
      var showFront = i === flipped, showBack = i === flipped - 1 && mode === 'double';
      setVis(front, showFront); setVis(back, showBack);
    });
    position();
    var p = current(), pg = src[p];
    var name = pg.getAttribute('data-title') || '';
    var folio = pg.getAttribute('data-folio');
    if (label) label.textContent = (folio ? 'p. ' + folio + ' · ' : '') + name;
    if (bar) bar.style.width = (max() ? flipped / max() * 100 : 0) + '%';
    if (prevB) prevB.disabled = flipped === 0;
    if (nextB) nextB.disabled = flipped >= max();
    var id = pg.id;
    if (history.replaceState) history.replaceState(null, '', id && p > 0 ? '#' + id : location.pathname);
  }
  function setVis(face, on) {
    if (on) { face.removeAttribute('inert'); face.removeAttribute('aria-hidden'); }
    else { face.setAttribute('inert', ''); face.setAttribute('aria-hidden', 'true'); }
  }

  function turn(leaf, i, toFlipped) {
    leaf.style.zIndex = 1000 + (++seq);
    leaf.classList.remove('turning'); void leaf.offsetWidth; leaf.classList.add('turning');
    leaf.style.transform = toFlipped ? 'rotateY(-180deg)' : 'rotateY(0deg)';
    var mySeq = seq;
    setTimeout(function () {
      leaf.classList.remove('turning');
      if (+leaf.style.zIndex === 1000 + mySeq) rest(leaf, i);
    }, DUR + 40);
  }
  function next() { if (flipped >= max()) return; var i = flipped++; turn(leaves[i], i, true); update(); }
  function prev() { if (flipped <= 0) return; var i = --flipped; turn(leaves[i], i, false); update(); }
  function go(p) {
    var target = Math.max(0, Math.min(stateFor(p), max()));
    var step = function () {
      if (flipped === target) return;
      flipped < target ? next() : prev();
      setTimeout(step, reduce ? 0 : 110);
    };
    step();
  }
  window.jaBook = { go: go, next: next, prev: prev };

  if (prevB) prevB.addEventListener('click', prev);
  if (nextB) nextB.addEventListener('click', next);

  // in-book links: <a href="#work"> jumps to that page
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var idx = src.findIndex ? src.findIndex(function (s) { return s.id === id; }) : -1;
    if (idx > -1) { e.preventDefault(); go(idx); }
  });

  document.addEventListener('keydown', function (e) {
    if (window.jaPalette && window.jaPalette.isOpen()) return;
    var t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(src.length - 1); }
  });

  // drag / swipe / tap to turn
  var d = null;
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('a,button,input,iframe,[data-copy]')) return;
    d = { x: e.clientX, y: e.clientY, dx: 0, leaf: null, dir: 0, id: e.pointerId };
  });
  stage.addEventListener('pointermove', function (e) {
    if (!d || e.pointerId !== d.id) return;
    d.dx = e.clientX - d.x;
    if (!d.dir) {
      if (Math.abs(d.dx) < 8 || Math.abs(d.dx) < Math.abs(e.clientY - d.y)) return;
      d.dir = d.dx < 0 ? 1 : -1;
      if (d.dir === 1 && flipped < max()) d.i = flipped;
      else if (d.dir === -1 && flipped > 0) d.i = flipped - 1;
      else { d.dir = 2; return; }
      d.leaf = leaves[d.i];
      d.leaf.classList.add('drag'); d.leaf.style.zIndex = 1000 + (++seq);
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    }
    if (!d.leaf) return;
    var span = mode === 'double' ? pw * 1.6 : pw * 1.2;
    var r = Math.max(0, Math.min(1, Math.abs(d.dx) / span));
    var deg = d.dir === 1 ? -180 * r : -180 + 180 * r;
    d.leaf.style.transform = 'rotateY(' + deg + 'deg)';
  });
  function end(e) {
    if (!d || (e && e.pointerId !== d.id)) return;
    var dd = d; d = null;
    if (dd.leaf) {
      dd.leaf.classList.remove('drag');
      var span = mode === 'double' ? pw * 1.6 : pw * 1.2;
      var commit = Math.abs(dd.dx) > span * 0.22;
      if (dd.dir === 1) { if (commit) { flipped++; } turn(dd.leaf, dd.i, commit); }
      else { if (commit) { flipped--; } turn(dd.leaf, dd.i, !commit); }
      update();
      return;
    }
    // a tap: right side turns forward, left side turns back
    if (!dd.dir && e && e.type === 'pointerup') {
      var r = book.getBoundingClientRect();
      var mid = mode === 'double' ? r.left + r.width / 2 : r.left + r.width * 0.3;
      if (e.clientX < r.left - 40 || e.clientX > r.right + 40) return;
      e.clientX >= mid ? next() : prev();
    }
  }
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  // open to the page in the URL, if any
  var start = 0;
  if (location.hash) {
    var h = location.hash.slice(1);
    src.forEach(function (s, i) { if (s.id === h) start = i; });
  }
  document.documentElement.classList.add('js');
  build(start);
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { build(current()); }, 120);
  });
})();
