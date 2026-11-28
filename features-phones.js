/* Features-telefoons 2 t/m 4: nagebouwde app-schermen (scrollen, tikken, uitleg)
   plus een demo die één keer vanzelf afspeelt zodra de telefoon in beeld komt.
   Elk scherm: <div class="fp-screen" data-fp> ... elementen met data-tip (uitleg)
   en data-step="1,2,3" (volgorde van de demo). data-toggle: klasse is-on aan/uit bij tikken. */
(function () {
  var screens = document.querySelectorAll('#features .fp-screen[data-fp]');
  if (!screens.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BASE = 276;
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  screens.forEach(setup);

  function setup(screen) {
    var zoomEl = screen.querySelector('.fp-zoom');
    var scroller = screen.querySelector('.fp-scroll');
    var dev = screen.closest('.feature-device');
    if (!zoomEl || !scroller || !dev) return;

    /* inhoud meeschalen met de breedte van de telefoon */
    function fit() {
      var w = screen.clientWidth, h = screen.clientHeight;
      if (!w || !h) return;
      var z = w / BASE;
      zoomEl.style.zoom = z;
      zoomEl.style.height = (h / z) + 'px';
    }
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(screen);
    else window.addEventListener('resize', fit);

    /* datum van vandaag, zoals in de app: "SAT · 28 NOV" */
    try {
      var d = new Date();
      screen.querySelectorAll('[data-today]').forEach(function (el) {
        el.textContent = DAYS[d.getDay()].toUpperCase() + ' · ' + d.getDate() + ' ' + MONTHS[d.getMonth()].toUpperCase();
      });
      screen.querySelectorAll('[data-today-mixed]').forEach(function (el) {
        el.textContent = DAYS[d.getDay()] + ' · ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
      });
    } catch (e) {}

    /* ringen en balken vullen zodra de telefoon in beeld komt */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { screen.classList.add('is-in'); io.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(screen);
    } else screen.classList.add('is-in');

    /* uitleg-ballonnetje (buiten de telefoon, zodat het niet wordt afgeknipt) */
    var host = dev.parentNode;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var tip = document.createElement('div');
    tip.className = 'fp-tip';
    tip.setAttribute('role', 'tooltip');
    host.appendChild(tip);
    var timer = null;
    function show(el, text) {
      clearTimeout(timer);
      tip.textContent = text || el.getAttribute('data-tip');
      tip.classList.add('is-on');
      var s = host.getBoundingClientRect(), r = el.getBoundingClientRect();
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var x = r.left + r.width / 2 - s.left - w / 2;
      x = Math.max(-40, Math.min(x, s.width - w + 40));
      var y = r.top - s.top - h - 8;
      if (r.top - h - 8 < 70) y = r.bottom - s.top + 8;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    }
    function hide() { clearTimeout(timer); tip.classList.remove('is-on'); }
    /* Logscherm (onderaan omhoog), zoals in de app: openen, gewicht aanpassen, opslaan */
    var sheet = null;
    function openSheet(id) {
      sheet = screen.querySelector('#' + id);
      if (!sheet) return;
      hide();
      sheet.classList.add('is-open');
      sheet.setAttribute('aria-hidden', 'false');
    }
    function closeSheet() {
      if (!sheet) return;
      sheet.classList.remove('is-open');
      sheet.setAttribute('aria-hidden', 'true');
    }
    function act(el) {
      if (el.hasAttribute('data-toggle')) el.classList.toggle('is-on');
      if (el.hasAttribute('data-open')) {
        if (el.classList.contains('is-on')) return;   /* al gelogd */
        openSheet(el.getAttribute('data-open'));
      }
      if (el.hasAttribute('data-inc')) {
        var v = el.parentNode.querySelector('[data-val]');
        var n = parseFloat(v.getAttribute('data-val')) + parseFloat(el.getAttribute('data-inc'));
        v.setAttribute('data-val', n);
        v.textContent = n;
      }
      if (el.hasAttribute('data-close')) closeSheet();
      if (el.hasAttribute('data-save')) {
        var t = screen.querySelector(el.getAttribute('data-save'));
        if (t) t.classList.add('is-on');
        var txt = screen.querySelector(el.getAttribute('data-save-text'));
        var kg = sheet && sheet.querySelector('[data-val]');
        if (txt && kg) {
          var v2 = kg.getAttribute('data-val');
          var so = txt.querySelector('.fw-s'), co = txt.querySelector('.fw-c');
          if (so) so.textContent = el.getAttribute('data-save-solo').replace('{kg}', v2);
          if (co) co.textContent = el.getAttribute('data-save-couple').replace('{kg}', v2);
        }
        closeSheet();
      }
    }
    /* na opslaan: uitleg bij de knop van de oefening (het logscherm is dan weg) */
    function afterSave(el) {
      var t = screen.querySelector(el.getAttribute('data-save')) || el;
      setTimeout(function () { show(t, el.getAttribute('data-tip')); }, 420);
    }
    screen.querySelectorAll('[data-open], [data-close], [data-save]:not([data-tip]), [data-inc]:not([data-tip])').forEach(function (el) {
      el.addEventListener('click', function () { act(el); });
    });
    screen.querySelectorAll('[data-tip]').forEach(function (el) {
      el.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') show(el); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') hide(); });
      el.addEventListener('focus', function () { show(el); });
      el.addEventListener('blur', hide);
      el.addEventListener('click', function () {
        act(el);
        if (el.hasAttribute('data-save')) { afterSave(el); timer = setTimeout(hide, 2600); return; }
        show(el);
        timer = setTimeout(hide, 2600);
      });
    });
    scroller.addEventListener('scroll', function () {
      if (!screen.classList.contains('is-demo')) hide();
    }, { passive: true });

    if (reduce || !('IntersectionObserver' in window)) return;
    demo(screen, zoomEl, scroller, show, hide, act, afterSave);
  }

  /* Demo: vloeiend scrollen (CSS-overgang), vinger tikt, uitleg verschijnt.
     Klikken, tikken of een toets in de telefoon stopt de demo meteen. */
  function demo(screen, zoomEl, scroller, show, hide, act, afterSave) {
    var stopped = false, waits = [], curY = 0;
    var EASE = 'cubic-bezier(.45, 0, .2, 1)';
    var kids = Array.prototype.slice.call(scroller.children);
    var steps = Array.prototype.slice.call(screen.querySelectorAll('[data-step]'))
      .sort(function (a, b) { return a.getAttribute('data-step') - b.getAttribute('data-step'); });
    if (!steps.length) return;
    var finger = document.createElement('span');
    finger.className = 'fp-finger';
    finger.setAttribute('aria-hidden', 'true');
    zoomEl.appendChild(finger);

    function wait(ms) { return new Promise(function (res) { waits.push(setTimeout(res, ms)); }); }
    function topIn(el) { var y = 0; while (el && el !== scroller) { y += el.offsetTop; el = el.offsetParent; } return y; }
    function leftIn(el) { var x = 0; while (el && el !== scroller) { x += el.offsetLeft; el = el.offsetParent; } return x; }
    function maxY() { return Math.max(0, scroller.scrollHeight - scroller.clientHeight); }
    function center(el) { return topIn(el) - (scroller.clientHeight - el.offsetHeight) / 2; }
    function glide(y, ms) {
      y = Math.max(0, Math.min(y, maxY()));
      var dist = Math.abs(y - curY);
      curY = y;
      if (dist < 2) return wait(0);
      ms = ms || Math.max(900, Math.min(2200, dist * 7));
      kids.forEach(function (k) {
        k.style.transition = 'transform ' + ms + 'ms ' + EASE;
        k.style.transform = 'translate3d(0,' + (-curY) + 'px,0)';
      });
      return wait(ms + 40);
    }
    function settle() {
      var y = curY;
      try { y = -new DOMMatrixReadOnly(getComputedStyle(kids[0]).transform).m42; } catch (e) {}
      kids.forEach(function (k) { k.style.transition = 'none'; k.style.transform = ''; });
      screen.classList.remove('is-demo');
      scroller.scrollTop = y;
    }
    function stop() {
      if (stopped) return;
      stopped = true;
      waits.forEach(clearTimeout);
      finger.classList.remove('is-on', 'is-press');
      if (screen.classList.contains('is-demo')) { hide(); settle(); }
    }
    ['click', 'keydown'].forEach(function (t) { screen.addEventListener(t, stop); });

    /* positie binnen de telefoon: in de scrollende pagina, of in het logscherm erboven */
    function place(el) {
      if (scroller.contains(el)) {
        finger.style.left = (leftIn(el) + el.offsetWidth / 2) + 'px';
        finger.style.top = (scroller.offsetTop + topIn(el) - curY + el.offsetHeight / 2) + 'px';
        return;
      }
      var x = 0, y = 0, e = el;
      while (e && e !== zoomEl) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
      finger.style.left = (x + el.offsetWidth / 2) + 'px';
      finger.style.top = (y + el.offsetHeight / 2) + 'px';
    }
    async function tap(el, noTip) {
      if (stopped) return;
      place(el);
      finger.classList.add('is-on');
      await wait(450); if (stopped) return;
      finger.classList.add('is-press');
      el.classList.add('fp-pressed');
      act(el);
      await wait(160); if (stopped) return;
      finger.classList.remove('is-press');
      el.classList.remove('fp-pressed');
      if (!noTip) show(el);
      await wait(350); if (stopped) return;
      finger.classList.remove('is-on');
    }
    /* Log: logscherm schuift omhoog, gewicht +, opslaan, scherm weg, oefening klaar */
    async function tapOpen(el) {
      await tap(el, true); if (stopped) return;
      var sh = screen.querySelector('#' + el.getAttribute('data-open'));
      if (!sh) return;
      await wait(650); if (stopped) return;
      var sub = Array.prototype.slice.call(sh.querySelectorAll('[data-sheet-step]'))
        .sort(function (a, b) { return a.getAttribute('data-sheet-step') - b.getAttribute('data-sheet-step'); });
      for (var k = 0; k < sub.length; k++) {
        var save = sub[k].hasAttribute('data-save');
        await tap(sub[k], save); if (stopped) return;
        if (save) { afterSave(sub[k]); await wait(500); }
        await wait(2100); if (stopped) return;
        hide(); await wait(250); if (stopped) return;
      }
    }

    async function run() {
      screen.classList.add('is-demo');
      await wait(1400); if (stopped) return;
      for (var i = 0; i < steps.length; i++) {
        await glide(center(steps[i])); if (stopped) return;
        await wait(200);
        if (steps[i].hasAttribute('data-open')) { await tapOpen(steps[i]); if (stopped) return; continue; }
        await tap(steps[i]); await wait(2400); if (stopped) return;
        hide(); await wait(250); if (stopped) return;
      }
      await glide(0); if (stopped) return;
      await wait(200);
      show(screen, 'Your turn: scroll and tap around.');
      await wait(3200); if (stopped) return;
      hide();
      stopped = true;
      settle();
    }

    var seen = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { seen.disconnect(); run(); }
    }, { threshold: 0.5 });
    seen.observe(screen);
  }
})();
