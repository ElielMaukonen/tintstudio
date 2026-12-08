/* Tint Studio – sivuston toiminnot ja animaatiot.
   Yritystiedot tulevat tiedostosta js/config.js */
(function () {
  var C = window.TINT || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Yritystiedot configista ---------- */
  $$('[data-cfg]').forEach(function (el) { el.textContent = C[el.dataset.cfg] || ''; });
  $$('[data-cfg-href]').forEach(function (el) {
    var v = C[el.dataset.cfg] || '';
    el.href = el.dataset.cfgHref === 'tel' ? 'tel:' + v.replace(/\s/g, '') : 'mailto:' + v;
  });
  /* ---------- Kalentio ----------
     Varausnapit vierittävät sivun ajanvaraukseen ja avaavat sen oikealla palvelulla.
     data-palvelu valitsee palvelun valmiiksi (?palvelu=<id>). */
  var palv = C.kalentioPalvelut || {};
  var tunnus = (C.kalentioTunnus && C.kalentioTunnus !== 'TODO') ? C.kalentioTunnus : '';
  var KALENTIO = 'https://kalentio.fi';
  function kalentioUrl(key, embed) {
    var q = [];
    if (palv[key]) q.push('palvelu=' + encodeURIComponent(palv[key]));
    if (embed) q.push('upotus=1');
    return KALENTIO + '/' + encodeURIComponent(tunnus) + (q.length ? '?' + q.join('&') : '');
  }
  var booking = $('#booking'), frame = null;
  function loadBooking(key) {
    if (!tunnus) return;
    if (!frame) {
      frame = document.createElement('iframe');
      frame.title = 'Tint Studion ajanvaraus (Kalentio)';
      booking.replaceChildren(frame);
    }
    frame.src = kalentioUrl(key, true);
  }
  if (!tunnus) {
    booking.classList.add('empty');
    booking.textContent = 'Ajanvaraus avautuu pian. Ota sillä välin yhteyttä puhelimella tai lomakkeella.';
  } else {
    $('#bookingLoad').addEventListener('click', function () { loadBooking(''); });
  }
  /* Kalentio kertoo upotuksen korkeuden, jotta kehys on aina sisällön kokoinen */
  window.addEventListener('message', function (e) {
    if (e.origin !== KALENTIO || !frame || !e.data || e.data.type !== 'kalentio:height') return;
    var h = Math.max(400, Math.min(4000, +e.data.height || 0));
    frame.style.height = h + 'px';
  });
  $$('.js-book').forEach(function (a) {
    a.href = tunnus ? kalentioUrl(a.dataset.palvelu, false) : '#varaa';
    if (!tunnus) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      loadBooking(a.dataset.palvelu || '');
      $('#varaa').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  $$('.js-book-link').forEach(function (a) { a.href = tunnus ? kalentioUrl('', false) : '#yhteys'; });
  $$('.js-ig').forEach(function (a) { a.href = C.instagram || '#'; });
  $$('.js-tt').forEach(function (a) { a.href = C.tiktok || '#'; });
  $('#year').textContent = new Date().getFullYear();
  $('#formKey').value = C.lomakeAvain || '';

  /* ---------- Intro (näytetään kerran per käynti) ---------- */
  var intro = $('#intro');
  function start() { document.body.classList.remove('loading'); document.body.classList.add('ready'); }
  if (reduce || sessionStorage.getItem('introSeen')) { intro.remove(); start(); }
  else {
    sessionStorage.setItem('introSeen', '1');
    var skipped = false;
    function finish() { if (skipped) return; skipped = true; intro.classList.add('done'); start(); setTimeout(function () { intro.remove(); }, 1100); }
    setTimeout(finish, 1300);
    /* Intron voi ohittaa klikkaamalla tai millä tahansa näppäimellä */
    intro.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });
  }

  /* ---------- Mobiilivalikko ---------- */
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#nav a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); });
  });

  /* ---------- Vieritys: yläpalkki, edistymispalkki, parallaksi ---------- */
  var header = $('.site-header'), bar = $('#progress'), sticky = $('.sticky-book');
  var words = $$('.bgword, .hero-bgword'), lastY = 0, ticking = false;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 30);
    header.classList.toggle('hide', y > lastY && y > 500 && !nav.classList.contains('open'));
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (sticky) sticky.classList.toggle('show', y > innerHeight * 0.7);
    if (!reduce) words.forEach(function (w) {
      var r = w.parentElement.getBoundingClientRect();
      w.style.transform = 'translateX(' + (r.top * 0.25).toFixed(1) + 'px)';
    });
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* Aktiivinen valikkolinkki */
  var links = $$('#nav a');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) secIO.observe(s); });
  }

  /* ---------- Hiiri: valokeila, magneettinapit, kallistuvat kortit ---------- */
  if (fine && !reduce) {
    var spot = $('#spot');
    window.addEventListener('mousemove', function (e) { spot.style.left = e.clientX + 'px'; spot.style.top = e.clientY + 'px'; }, { passive: true });

    $$('.magnet').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.25) + 'px');
        el.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.35) + 'px');
      });
      el.addEventListener('mouseleave', function () { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
    });

    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((x - 0.5) * 10) + 'deg');
        el.style.setProperty('--rx', ((0.5 - y) * 10) + 'deg');
        el.style.setProperty('--mx', x * 100 + '%');
        el.style.setProperty('--my', y * 100 + '%');
      });
      el.addEventListener('mouseleave', function () { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- Tummennustasot ----------
     vlt = valonläpäisy %, priv/heat/night = mittarit 0–100.
     Lakihuomiot: Traficomin rakennemääräys, tuulilasi ja etusivuikkunat väh. 70 %, jälkiasennettu kalvo kielletty. */
  var LEVELS = [
    { vlt: 5,   name: 'Limo',          priv: 98, heat: 90, night: 25, desc: 'Todella tumma. Maksimaalinen yksityisyys ja kova look. Vain taka-alueelle.', law: 'Vain takaikkunoihin. Ei sallittu tuulilasiin eikä etusivuikkunoihin.' },
    { vlt: 20,  name: 'Tumma',         priv: 85, heat: 75, night: 45, desc: 'Selvästi tumma ja tyylikäs. Hyvä yksityisyys ja kuumuuden esto.',           law: 'Takaikkunat ja takasivuikkunat.' },
    { vlt: 35,  name: 'Keskitumma',    priv: 65, heat: 60, night: 65, desc: 'Tasapaino lookin ja näkyvyyden välillä. Suosituin valinta takalaseihin.',   law: 'Takaikkunat ja takasivuikkunat.' },
    { vlt: 50,  name: 'Vaalea',        priv: 45, heat: 48, night: 80, desc: 'Hillitty sävy. Vähentää häikäisyä ja kuumuutta, ulkonäkö pysyy lähes vakiona.', law: 'Takaikkunat ja takasivuikkunat. Etuikkunoihin kalvo ei ole sallittu.' },
    { vlt: 70,  name: 'Kirkas suoja',  priv: 20, heat: 35, night: 92, desc: 'Lähes näkymätön. Suodattaa UV-säteilyä ja lämpöä ilman että ulkonäkö muuttuu.', law: 'Takaikkunat ja takasivuikkunat. Tuulilasiin ja etusivuikkunoihin jälkiasennettu kalvo ei ole sallittu.' },
    { vlt: 100, name: 'Ei kalvoa',     priv: 0,  heat: 0,  night: 100, desc: 'Alkuperäinen lasi ilman kalvoa. Liu\'uta vasemmalle ja katso ero.',      law: '' }
  ];
  function tintOf(vlt) { return Math.min(0.96, 1 - vlt / 100); }

  var range = $('#tintRange'), car = $('#tinterCar'), readout = $('.readout'), chips = $$('.chips button');
  function setTint() {
    var i = +range.value, L = LEVELS[i];
    car.style.setProperty('--tint', tintOf(L.vlt).toFixed(2));
    $('#vltNum').textContent = L.vlt === 100 ? '—' : L.vlt;
    range.setAttribute('aria-valuetext', L.vlt === 100 ? 'Ei kalvoa' : L.vlt + ' prosenttia, ' + L.name);
    $('#vltName').textContent = L.name;
    $('#tintDesc').textContent = L.desc;
    $('#tintLaw').textContent = L.law;
    $('#tintLaw').style.visibility = L.law ? 'visible' : 'hidden';
    $('#mPriv').style.width = L.priv + '%';
    $('#mHeat').style.width = L.heat + '%';
    $('#mNight').style.width = L.night + '%';
    chips.forEach(function (c) { var on = +c.dataset.i === i; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    readout.classList.remove('bump'); void readout.offsetWidth; readout.classList.add('bump');
  }
  range.addEventListener('input', setTint);
  chips.forEach(function (c) { c.addEventListener('click', function () { range.value = c.dataset.i; setTint(); }); });
  setTint();

  /* Hero-auto vaihtaa tummennusta itsestään */
  var heroCar = $('.hero-car'), heroBadge = $('.hero-badge'), hi = 0;
  if (!reduce) setInterval(function () {
    hi = (hi + 1) % 5;
    var L = LEVELS[hi];
    heroCar.style.setProperty('--tint', tintOf(L.vlt).toFixed(2));
    heroBadge.querySelector('b').textContent = L.vlt;
    heroBadge.querySelector('span').textContent = L.name;
  }, 2600);

  /* ---------- Laskurit ---------- */
  function countUp(el) {
    var to = +el.dataset.to, t0 = null, dur = 1400;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Sisääntuloanimaatiot ---------- */
  var targets = $$('.reveal, .reveal-l');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add('in');
        $$('.count', x.target).forEach(countUp);
        io.unobserve(x.target);
      });
    }, { threshold: 0.15 });
    targets.forEach(function (el) { io.observe(el); });
  } else { targets.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- Kartta: ladataan vasta napin painalluksella (GDPR) ---------- */
  $('#mapLoad').addEventListener('click', function () {
    var m = C.kartta || { lat: 60.17, lon: 24.94 }, d = 0.006;
    var bbox = [m.lon - d * 2, m.lat - d, m.lon + d * 2, m.lat + d].join(',');
    var f = document.createElement('iframe');
    f.src = 'https://www.openstreetmap.org/export/embed.html?bbox=' + bbox + '&layer=mapnik&marker=' + m.lat + ',' + m.lon;
    f.title = 'Tint Studion sijainti kartalla';
    f.loading = 'lazy';
    $('#map').replaceChildren(f);
  });

  /* ---------- Yhteydenottolomake (Web3Forms) ---------- */
  var form = $('#contactForm'), msg = $('#formMsg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.style.color = ''; msg.textContent = 'Lähetetään…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.success) throw new Error(j.message);
        form.reset(); msg.style.color = '#fff'; msg.textContent = 'Kiitos! Palaamme asiaan pian.';
      })
      .catch(function () {
        msg.style.color = 'var(--red)';
        msg.textContent = 'Lähetys epäonnistui. Soita tai lähetä sähköpostia: ' + (C.email || '');
      });
  });
})();
