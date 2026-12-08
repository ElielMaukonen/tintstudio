/* Tint Studio – sivuston toiminnot.
   Yritystiedot tulevat tiedostosta js/config.js */
(function () {
  var C = window.TINT || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  /* ---------- Työt: kuvat tiedostosta js/config.js (tyot-lista) ---------- */
  var gallery = $('#gallery');
  (C.tyot || []).forEach(function (t) {
    var f = document.createElement('figure'); f.className = 'shot';
    var img = document.createElement('img');
    img.src = t.kuva; img.alt = t.auto + (t.savy ? ', tummennus ' + t.savy : ''); img.loading = 'lazy';
    var cap = document.createElement('figcaption'); cap.textContent = t.auto;
    if (t.savy) { var sp = document.createElement('span'); sp.textContent = t.savy; cap.appendChild(sp); }
    f.append(img, cap); gallery.appendChild(f);
  });

  /* ---------- Mobiilivalikko ---------- */
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#nav a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); });
  });

  /* ---------- Vieritys: yläpalkin viiva ja mobiilin varausnappi ---------- */
  var header = $('.site-header'), sticky = $('.sticky-book'), ticking = false;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    if (sticky) sticky.classList.toggle('show', y > innerHeight * 0.7);
    ticking = false;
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

  /* ---------- Tummennustasot ----------
     vlt = valonläpäisy %, priv/heat/night = suuntaa antavat mittarit 0–100.
     Lakihuomiot: Traficomin rakennemääräys, tuulilasi ja etusivuikkunat väh. 70 %, jälkiasennettu kalvo kielletty. */
  var REAR = 'Takasivuikkunat ja takalasi. Tuulilasiin ja etusivuikkunoihin kalvoa ei saa asentaa.';
  var LEVELS = [
    { vlt: 5,   name: 'Limo',         priv: 98, heat: 90, night: 25,  desc: 'Lähes musta. Sisälle ei näe päivälläkään, ja peruutus pimeällä vaatii tottumista.', law: REAR },
    { vlt: 20,  name: 'Tumma',        priv: 85, heat: 75, night: 45,  desc: 'Selvästi tumma. Hyvä yksityisyys ja vähemmän kuumuutta kesällä.', law: REAR },
    { vlt: 35,  name: 'Keskitumma',   priv: 65, heat: 60, night: 65,  desc: 'Tasapaino ulkonäön ja näkyvyyden välillä. Sävy erottuu, mutta pimeällä näkee vielä hyvin.', law: REAR },
    { vlt: 50,  name: 'Vaalea',       priv: 45, heat: 48, night: 80,  desc: 'Hillitty sävy. Vähentää häikäisyä ja kuumuutta, ulkonäkö muuttuu vain vähän.', law: REAR },
    { vlt: 70,  name: 'Kirkas suoja', priv: 20, heat: 35, night: 92,  desc: 'Lähes huomaamaton. Suodattaa UV-säteilyä ja lämpöä ilman, että ulkonäkö muuttuu.', law: REAR },
    { vlt: 100, name: 'Ei kalvoa',    priv: 0,  heat: 0,  night: 100, desc: 'Alkuperäinen lasi ilman kalvoa. Vertaa tummempiin sävyihin.', law: '' }
  ];
  /* Kalvon peittävyys kuvassa: 5 % ≈ lähes musta, 70 % = kevyt sävy */
  function tintOf(vlt) { return vlt >= 100 ? 0 : Math.min(0.94, 0.12 + (1 - vlt / 100) * 0.86); }

  var range = $('#tintRange'), svg = $('#tintSvg'), chips = $$('.chips button');
  function setTint() {
    var i = +range.value, L = LEVELS[i];
    svg.style.setProperty('--tint', tintOf(L.vlt).toFixed(2));
    $('#vltNum').textContent = L.vlt;
    range.setAttribute('aria-valuetext', L.vlt === 100 ? 'Ei kalvoa' : L.vlt + ' prosenttia, ' + L.name);
    $('#vltName').textContent = L.name;
    $('#tintDesc').textContent = L.desc;
    $('#tintLaw').textContent = L.law;
    $('#tintLaw').hidden = !L.law;
    $('#mPriv').style.width = L.priv + '%';
    $('#mHeat').style.width = L.heat + '%';
    $('#mNight').style.width = L.night + '%';
    chips.forEach(function (c) { var on = +c.dataset.i === i; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
  }
  range.addEventListener('input', setTint);
  chips.forEach(function (c) { c.addEventListener('click', function () { range.value = c.dataset.i; setTint(); }); });
  setTint();
  /* Etusivun sävymallisto avaa valitun sävyn valitsimessa */
  $$('.swatch a').forEach(function (a) { a.addEventListener('click', function () { range.value = a.dataset.i; setTint(); }); });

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
        form.reset(); msg.style.color = ''; msg.textContent = 'Kiitos, viesti on lähetetty. Vastaamme pian.';
      })
      .catch(function () {
        msg.style.color = '#ff6b74';
        msg.textContent = 'Lähetys epäonnistui. Soita tai lähetä sähköpostia: ' + (C.email || '');
      });
  });
})();
