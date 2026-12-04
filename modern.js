// modern.js – hoort bij modern.css (4 december 2026)
// Doet drie kleine dingen, verder niets:
// 1. Titels en kaarten schuiven zacht in beeld tijdens het scrollen.
// 2. Een zachte lichtvlek volgt de muis over de kaarten (alleen met muis).
// 3. De vaag-strook bovenaan verschijnt pas na de hero.
// 4. Levendig: kleurwolken, kleurverloop op één woord, rechte voortgangslijn onderin de header, kantelende kaarten.
// 5. Story: de verhaallijn loopt vol tijdens het scrollen.
// 6. Pricing: past in één scherm.
// 7. Menuknoppen: elke sectie landt direct onder de header.
// 8. "Sound familiar?" past in één scherm.
// 9. Menuknop Features: de eerste telefoon staat helemaal in beeld.
//    De teksten zelf veranderen nooit.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- 1. Inschuiven bij scrollen ----
  var REVEAL = [
    '#sync > .cf-label', '#sync .cf-bento__title', '#sync .cf-bento__lead', '#sync .cf-tile',
    '#features .features-intro .cf-label', '#features .section-title-lg',
    '#testimonials .cf-tst__head > *', '#testimonials .cf-quote',
    '#cf-pricing > .cf-label', '#cf-pricing .cf-price__title', '#cf-pricing .cf-price__lead', '#cf-pricing .cf-plan',
    '#story .cf-story__subtitle', '#story .cf-founder', '#story .cf-belief', '#story .cf-vision',
    '#faq .cf-faq__intro > *', '#cta .cf-join__pitch > *', '#cta .cf-join__card'
  ];
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('m-js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('m-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    var groups = {};
    document.querySelectorAll(REVEAL.join(',')).forEach(function (el) {
      // al in beeld bij het laden? Dan niet verbergen.
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return;
      // kaarten in dezelfde rij komen kort na elkaar binnen
      var key = el.parentElement ? (el.parentElement.className || el.parentElement.id || 'x') : 'x';
      groups[key] = (groups[key] || 0) + 1;
      el.style.setProperty('--m-delay', Math.min((groups[key] - 1) * 0.08, 0.4) + 's');
      el.classList.add('m-reveal');
      io.observe(el);
    });
    // vangnet: na 4 s alles zichtbaar, voor het geval een element nooit in beeld komt
    setTimeout(function () {
      document.querySelectorAll('.m-reveal:not(.m-in)').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add('m-in');
      });
    }, 4000);
  }

  // ---- 2. Lichtvlek die de muis volgt ----
  var SPOT = [
    ['#sync .cf-tile', ''], ['#testimonials .cf-quote', ''], ['#cf-pricing .cf-plan:not(.cf-plan--soon)', 'warm'],
    ['#story .cf-belief', ''], ['#story .cf-founder', ''], ['#cta .cf-join__card', 'warm']
  ];
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    SPOT.forEach(function (pair) {
      document.querySelectorAll(pair[0]).forEach(function (card) {
        if (card.querySelector(':scope > .m-spot')) return;
        var s = document.createElement('span');
        s.className = 'm-spot' + (pair[1] ? ' m-spot--' + pair[1] : '');
        s.setAttribute('aria-hidden', 'true');
        card.insertBefore(s, card.firstChild);
        card.classList.add('m-has-spot');
        card.addEventListener('pointermove', function (ev) {
          var b = card.getBoundingClientRect();
          s.style.setProperty('--mx', (ev.clientX - b.left) + 'px');
          s.style.setProperty('--my', (ev.clientY - b.top) + 'px');
        });
      });
    });
  }

  // ---- 3. Vaag-strook pas na de hero ----
  var hero = document.getElementById('home');
  function onScroll() {
    var past = hero ? hero.getBoundingClientRect().bottom < 80 : window.scrollY > 400;
    root.classList.toggle('m-past-hero', past);
    // telefoon: de "Join the waitlist"-balk pas tonen als je voorbij de knoppen in de hero bent
    root.classList.toggle('m-hero-visible', !!hero && hero.getBoundingClientRect().bottom > window.innerHeight * 0.35);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- 4a. Kleurwolken in een paar secties ----
  function blobs(sel, variant) {
    var el = document.querySelector(sel);
    if (!el || el.querySelector(':scope > .m-blobs')) return;
    var b = document.createElement('span');
    b.className = 'm-blobs' + (variant ? ' m-blobs--' + variant : '');
    b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<span class="m-blob"></span><span class="m-blob"></span><span class="m-blob"></span><span class="m-blob"></span>';
    el.insertBefore(b, el.firstChild);
  }
  blobs('#home', 'orbit');
  blobs('#features', 'tall');
  blobs('#testimonials');
  blobs('#story .cf-vision', 'warm m-blobs--lively');
  blobs('#cta', 'lively m-blobs--extra');

  // ---- 4b. Laatste woord van de hero-titel krijgt een bewegend kleurverloop ----
  var title = document.getElementById('cf-hero-title');
  if (title && !title.querySelector('.m-grad') && title.childNodes.length === 1 && title.firstChild.nodeType === 3) {
    var t = title.textContent;
    var cut = t.lastIndexOf(' ');
    if (cut > 0) {
      title.textContent = t.slice(0, cut + 1);
      var w = document.createElement('span');
      w.className = 'm-grad';
      w.textContent = t.slice(cut + 1);
      title.appendChild(w);
    }
  }


  // ---- 4e. Hero: kleurwolken draaien rond de telefoon ----
  var heroEl = document.getElementById('home');
  function placeOrbit() {
    var b = heroEl && heroEl.querySelector('.m-blobs--orbit');
    var st = heroEl && heroEl.querySelector('.cf-stage');
    if (!b || !st) return;
    var hr = heroEl.getBoundingClientRect(), sr = st.getBoundingClientRect();
    if (!hr.width || !hr.height) return;
    b.style.setProperty('--ox', ((sr.left + sr.width / 2 - hr.left) / hr.width * 100).toFixed(2) + '%');
    b.style.setProperty('--oy', ((sr.top + sr.height / 2 - hr.top) / hr.height * 100).toFixed(2) + '%');
  }
  if (heroEl) {
    var po;
    window.addEventListener('resize', function () { clearTimeout(po); po = setTimeout(placeOrbit, 150); });
    window.addEventListener('load', placeOrbit);
    placeOrbit(); setTimeout(placeOrbit, 800);
  }

  // ---- 4c. Voortgang: rechte lijn onderin de header, van links naar rechts ----
  if (!reduce) {
    var NS = 'http://www.w3.org/2000/svg';
    var hp = null, hpPath = null, hpTrack = null, hpTick = false;
    var drawRing = function (h) {
      var w = h.offsetWidth, ht = h.offsetHeight;
      var rad = parseFloat(getComputedStyle(h).borderTopLeftRadius) || ht / 2;
      var r = Math.min(rad, ht / 2);
      // rechte lijn onderin de header, binnen de ronde hoeken
      var yb = ht - 2.5, xs = Math.max(r * 0.9, 24), xe = Math.min(w - r * 0.9, w - 24);
      var d = 'M' + xs + ',' + yb + ' H' + xe;
      hp.setAttribute('viewBox', '0 0 ' + w + ' ' + ht);
      hpPath.setAttribute('d', d);
      hpTrack.setAttribute('d', d);
      var g = hp.querySelector('linearGradient');
      if (g) { g.setAttribute('gradientUnits', 'userSpaceOnUse'); g.setAttribute('x1', xs); g.setAttribute('x2', xe); g.setAttribute('y1', yb); g.setAttribute('y2', yb); }
    };
    var setRing = function () {
      hpTick = false;
      if (!hpPath) return;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      hpPath.style.strokeDashoffset = (1 - p).toFixed(4);
      hp.classList.toggle('m-hprog--on', p > 0.002);
    };
    var initRing = function () {
      var h = document.querySelector('.site-header');
      if (!h || h.querySelector('.m-hprog')) return !!h;
      hp = document.createElementNS(NS, 'svg');
      hp.setAttribute('class', 'm-hprog');
      hp.setAttribute('aria-hidden', 'true');
      hp.setAttribute('preserveAspectRatio', 'none');
      hp.innerHTML = '<defs><linearGradient id="m-hprog-g" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#5B1E2D"/><stop offset=".5" stop-color="#7C2C3A"/><stop offset="1" stop-color="#7A8FAE"/></linearGradient></defs>';
      hpTrack = document.createElementNS(NS, 'path');
      hpTrack.setAttribute('class', 'm-hprog__track');
      hp.appendChild(hpTrack);
      hpPath = document.createElementNS(NS, 'path');
      hpPath.setAttribute('pathLength', '1');
      hpPath.setAttribute('class', 'm-hprog__bar');
      hp.appendChild(hpPath);
      h.appendChild(hp);
      drawRing(h);
      if ('ResizeObserver' in window) new ResizeObserver(function () { drawRing(h); }).observe(h);
      setRing();
      return true;
    };
    if (!initRing()) {
      var tries = 0, iv = setInterval(function () { if (initRing() || ++tries > 50) clearInterval(iv); }, 100);
    }
    window.addEventListener('scroll', function () {
      if (!hpTick) { hpTick = true; requestAnimationFrame(setRing); }
    }, { passive: true });
    window.addEventListener('resize', setRing);
  }

  // ---- 4d. Kaarten kantelen licht mee met de muis ----
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('#sync .cf-tile, #testimonials .cf-quote, #story .cf-belief').forEach(function (card) {
      card.classList.add('m-tilt');
      card.addEventListener('pointermove', function (ev) {
        var b = card.getBoundingClientRect();
        var x = (ev.clientX - b.left) / b.width - 0.5;
        var y = (ev.clientY - b.top) / b.height - 0.5;
        card.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
        card.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // ---- 5. Story: de lijn loopt vol tijdens het scrollen, stippen lichten op ----
  var storyBody = document.querySelector('#story .cf-story__body');
  var moments = document.querySelectorAll('#story .cf-moment');
  if (storyBody) {
    var storyTick = false;
    var setStory = function () {
      storyTick = false;
      var mark = window.innerHeight * 0.62;
      if (reduce) { storyBody.style.setProperty('--sp', 1); moments.forEach(function (m) { m.classList.add('m-reached'); }); return; }
      var r = storyBody.getBoundingClientRect();
      var p = r.height ? (mark - r.top) / r.height : 0;
      storyBody.style.setProperty('--sp', Math.max(0, Math.min(1, p)).toFixed(4));
      var last = null;
      moments.forEach(function (m) {
        var on = m.getBoundingClientRect().top + 34 < mark;
        m.classList.toggle('m-reached', on);
        if (on) last = m;
      });
      moments.forEach(function (m) { m.classList.toggle('m-current', m === last); });
    };
    window.addEventListener('scroll', function () {
      if (!storyTick) { storyTick = true; requestAnimationFrame(setStory); }
    }, { passive: true });
    window.addEventListener('resize', setStory);
    setStory();
  }

  // ---- 6. Pricing: hele kaart in één scherm, en de menuknop toont de hele kaart ----
  var price = document.getElementById('cf-pricing');
  var priceFit = document.getElementById('cf-price-fit');
  function headerBottom() {
    var h = document.querySelector('.site-header');
    return h ? Math.min(h.getBoundingClientRect().bottom, 90) : 80;
  }
  function fitPricing() {
    if (!price || !priceFit) return;
    priceFit.style.zoom = '';
    if (window.innerWidth <= 960) return;
    var avail = window.innerHeight - 80 - 16; // header (gescrold) + lucht
    var fitH = priceFit.getBoundingClientRect().height;
    var extra = price.getBoundingClientRect().height - fitH;
    var minZ = window.innerHeight < 780 ? 0.64 : 0.7;
    var z = Math.max(minZ, Math.min(1, (avail - extra) / fitH));
    if (z < 0.999) priceFit.style.zoom = z.toFixed(3);
    // kleiner maken laat tekst minder afbreken: zo nodig in een paar stapjes weer iets groter
    for (var k = 0; k < 6 && z < 1; k++) {
      var nz = Math.min(1, z + 0.03);
      priceFit.style.zoom = nz.toFixed(3);
      if (price.getBoundingClientRect().height > avail) { priceFit.style.zoom = z.toFixed(3); break; }
      z = nz;
    }
    if (z >= 0.999) priceFit.style.zoom = '';
  }
  if (price && priceFit) {
    var ft;
    window.addEventListener('resize', function () { clearTimeout(ft); ft = setTimeout(fitPricing, 300); });
    window.addEventListener('load', function () { setTimeout(fitPricing, 900); });
    setTimeout(fitPricing, 1200);
  }

  // ---- 7. Menuknoppen in de header: elke sectie landt netjes direct onder de header ----
  var NAV_TARGET = { features: 'features', plans: 'cf-pricing', 'cf-pricing': 'cf-pricing', story: 'story', faq: 'faq', cta: 'cta' };
  var NAV_GAP = 80; // header (68 px als je gescrold bent) + 12 px lucht
  function pageTopOf(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || window.innerWidth <= 960) return;
    var m = /^\/?#([\w-]+)$/.exec(a.getAttribute('href') || '');
    if (!m || !NAV_TARGET[m[1]]) return;
    if (location.pathname !== '/' && location.pathname !== '/index.html') return;
    var sec = document.getElementById(NAV_TARGET[m[1]]);
    if (!sec) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (sec.id === 'cf-pricing') fitPricing();
    var y = pageTopOf(sec) - NAV_GAP;
    // Features: zo scrollen dat de eerste telefoon helemaal in beeld staat (titel erboven zolang er ruimte is)
    if (sec.id === 'features') {
      var dev = sec.querySelector('.feature-row-1 .feature-device');
      if (dev) {
        var dTop = pageTopOf(dev);
        var dH = dev.offsetHeight;
        var fitsWithTitle = (dTop - y) + dH <= window.innerHeight - 16;
        if (!fitsWithTitle) y = dTop - NAV_GAP - 16; // telefoon direct onder de header, titel net erboven
      }
    }
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', '#' + m[1]);
  }, true);

  // ---- 8. "Sound familiar?": past op lage schermen in één scherm (kaartjes iets kleiner) ----
  var tst = document.getElementById('testimonials');
  var tstGrid = tst && tst.querySelector('.cf-tst__grid');
  function fitTst() {
    if (!tst || !tstGrid) return;
    tstGrid.style.zoom = '';
    if (window.innerWidth <= 1024) return;
    var avail = window.innerHeight - NAV_GAP - 24;
    var over = tst.getBoundingClientRect().height - avail;
    if (over <= 0) return;
    var gh = tstGrid.getBoundingClientRect().height;
    var z = Math.max(0.75, (gh - over) / gh);
    tstGrid.style.zoom = z.toFixed(3);
  }
  if (tst) {
    var tt;
    window.addEventListener('resize', function () { clearTimeout(tt); tt = setTimeout(fitTst, 300); });
    window.addEventListener('load', fitTst);
    setTimeout(fitTst, 1000);
  }

})();
