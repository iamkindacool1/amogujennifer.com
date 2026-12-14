// Home page: drag the stickers around the mat, a "You" cursor, and keycaps you can type on.
(function () {
  var mat = document.querySelector('.mat');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* stickers: drag anywhere (positions are % so they survive resizes) */
  document.querySelectorAll('.st').forEach(function (el) {
    var box = el.offsetParent, d = null;
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      box = el.offsetParent;
      var r = el.getBoundingClientRect();
      d = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      el.classList.add('dragging'); el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (!d) return;
      var b = box.getBoundingClientRect();
      var x = Math.max(-20, Math.min(b.width - el.offsetWidth + 20, e.clientX - b.left - d.dx));
      var y = Math.max(-20, Math.min(b.height - el.offsetHeight + 20, e.clientY - b.top - d.dy));
      el.style.left = (x / b.width * 100) + '%';
      el.style.top = (y / b.height * 100) + '%';
    });
    function up() { if (!d) return; d = null; el.classList.remove('dragging'); }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });

  /* the "You" cursor follows the mouse over the mat */
  var cur = document.querySelector('.youcur');
  if (mat && cur && !reduce) {
    var tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    var loop = function () {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      cur.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) ? requestAnimationFrame(loop) : 0;
    };
    mat.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = mat.getBoundingClientRect();
      tx = e.clientX - b.left + 14; ty = e.clientY - b.top + 14;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }

  /* keycaps: click them, or type the letters on your keyboard */
  var keys = {};
  document.querySelectorAll('.key').forEach(function (k) {
    var c = k.getAttribute('data-key');
    (keys[c] = keys[c] || []).push(k);
  });
  var typed = '', NAME = 'JENNIFER';
  function press(k) {
    k.classList.add('down');
    setTimeout(function () { k.classList.remove('down'); }, 140);
  }
  function feed(c) {
    var want = NAME.charAt(typed.length);
    typed = c === want ? typed + c : (c === NAME.charAt(0) ? c : '');
    if (typed === NAME) {
      typed = '';
      var all = document.querySelectorAll('.key');
      all.forEach(function (k, i) { setTimeout(function () { press(k); }, 80 * i); });
      setTimeout(function () {
        var t = document.querySelector('.toast');
        if (t) { t.textContent = 'Hi! You spelled it right.'; t.classList.add('on'); setTimeout(function () { t.classList.remove('on'); }, 2000); }
      }, 80 * all.length);
    }
  }
  document.querySelectorAll('.key').forEach(function (k) {
    k.addEventListener('click', function () { press(k); feed(k.getAttribute('data-key')); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    if (window.jaPalette && window.jaPalette.isOpen()) return;
    var c = (e.key || '').toUpperCase();
    if (keys[c]) {
      // press the next matching key in order, so "N" alternates between the two Ns
      var list = keys[c], idx = 0;
      var pos = typed.length;
      if (NAME.charAt(pos) === c) {
        var count = NAME.slice(0, pos).split(c).length - 1;
        idx = Math.min(count, list.length - 1);
      }
      press(list[idx]); feed(c);
    }
  });
})();
