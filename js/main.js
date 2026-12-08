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
     Kaikki "Varaa aika" -napit (.js-book) avaavat Kalention varaussivun uuteen välilehteen.
     data-palvelu="avain" valitsee palvelun valmiiksi (?palvelu=<id>, id:t configissa). */
  var palv = C.kalentioPalvelut || {};
  var tunnus = (C.kalentioTunnus && C.kalentioTunnus !== 'TODO') ? C.kalentioTunnus : '';
  $$('.js-book').forEach(function (a) {
    if (!tunnus) { a.href = '#yhteys'; a.removeAttribute('target'); return; }
    var key = a.dataset.palvelu;
    a.href = 'https://kalentio.fi/' + encodeURIComponent(tunnus) + (palv[key] ? '?palvelu=' + encodeURIComponent(palv[key]) : '');
    a.target = '_blank'; a.rel = 'noopener';
  });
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

  /* Ulkoa katsottuna kalvo peittää sisätilan: mitä pienempi VLT, sitä tummempi lasi */
  function tintOut(vlt) { return vlt >= 100 ? 0 : Math.min(0.97, 0.4 + (1 - vlt / 100) * 0.62); }
  /* Puhelimella rajataan lähemmäs, jotta ikkunat erottuvat */
  var tsvg = document.getElementById('tintSvg');
  if (tsvg && matchMedia('(max-width:760px)').matches) tsvg.setAttribute('viewBox', '170 165 560 444');
  var svg = $('#tintSvg'), seg = $('.seg'), chips = $$('.seg button'), cur = 2;
  function setTint(i) {
    cur = i; var L = LEVELS[i];
    var t = tintOut(L.vlt);
    svg.style.setProperty('--tint', t.toFixed(2));
    /* Asetetaan suoraan SVG-attribuuteiksi: toimii myös Safarissa */
    $('#filmShade').setAttribute('opacity', (t * 0.96).toFixed(2));
    $('#filmRefl').setAttribute('opacity', t ? (0.04 + (1 - t) * 0.3).toFixed(2) : '0');
    seg.style.setProperty('--i', i);
    $('#vltNum').textContent = L.vlt === 100 ? '100' : L.vlt;
    $('#vltName').textContent = L.name;
    $('#tagFilm').textContent = L.vlt === 100 ? 'Ei kalvoa' : 'Kalvo ' + L.vlt + ' %';
    $('#tintDesc').textContent = L.desc;
    $('#tintLaw').textContent = L.law;
    $('#tintLaw').style.visibility = L.law ? '' : 'hidden';
    $('#mPriv').style.width = L.priv + '%';
    $('#mHeat').style.width = L.heat + '%';
    $('#mNight').style.width = L.night + '%';
    chips.forEach(function (c) { var on = +c.dataset.i === i; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { setTint(+c.dataset.i); }); });
  /* Nuolinäppäimet vaihtavat sävyä, kun jokin sävynappi on valittuna */
  seg.addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return; e.preventDefault();
    var n = Math.max(0, Math.min(LEVELS.length - 1, cur + d)); setTint(n); chips[n].focus();
  });
  /* Lukitaan tekstien korkeus pisimmän sävyn mukaan, jotta paneeli ja kuva
     eivät muuta kokoa sävyä vaihdettaessa */
  function lockHeights() {
    [['#tintDesc', 'desc'], ['#tintLaw', 'law']].forEach(function (a) {
      var el = $(a[0]), keep = el.textContent, max = 0;
      el.style.minHeight = '0';
      LEVELS.forEach(function (L) { el.textContent = L[a[1]] || ' '; max = Math.max(max, el.offsetHeight); });
      el.textContent = keep; el.style.minHeight = max + 'px';
    });
  }
  lockHeights();
  var lhT; addEventListener('resize', function () { clearTimeout(lhT); lhT = setTimeout(lockHeights, 150); });
  setTint(2);

  /* Vertailun jakaja: vasemmalla lasi ilman kalvoa, oikealla kalvo */
  var split = $('#split'), divider = $('#divider'), filmClip = $('#filmClip');
  function setSplit() {
    var v = +split.value;
    divider.style.left = v + '%';
    /* SVG skaalautuu laatikkoon (slice): muunnetaan näytön % SVG-koordinaateiksi */
    var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = Math.max(r.width / vb.width, r.height / vb.height);
    var x = vb.x + (v / 100 * r.width - (r.width - vb.width * k) / 2) / k;
    filmClip.setAttribute('x', x.toFixed(1));
  }
  split.addEventListener('input', setSplit);
  window.addEventListener('resize', setSplit);
  setSplit();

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

/* UKK: isolla näytöllä vastaus näytetään oikean puolen paneelissa */
(function () {
  var sec = document.getElementById('ukk'), list = document.getElementById('faq'), panel = document.getElementById('faqPanel');
  if (!sec || !list || !panel) return;
  var items = [].slice.call(list.querySelectorAll('details')), mq = matchMedia('(min-width:961px)'), cur = 0;
  function show(i, anim) {
    cur = i;
    items.forEach(function (d, j) { d.classList.toggle('cur', j === i); var sm = d.querySelector('summary'); if (j === i) sm.setAttribute('aria-current', 'true'); else sm.removeAttribute('aria-current'); });
    var fill = function () {
      document.getElementById('faqN').textContent = (i + 1) + ' / ' + items.length;
      document.getElementById('faqH').textContent = items[i].querySelector('.faq-q').textContent;
      document.getElementById('faqA').textContent = items[i].querySelector('p').textContent;
      panel.classList.remove('swap');
    };
    if (anim) { panel.classList.add('swap'); setTimeout(fill, 180); } else fill();
  }
  items.forEach(function (d, i) {
    d.querySelector('summary').addEventListener('click', function (e) {
      if (!mq.matches) return;
      e.preventDefault(); if (i !== cur) show(i, true);
    });
  });
  function mode() {
    var on = mq.matches; sec.classList.toggle('tabs', on); panel.hidden = !on;
    if (on) { items.forEach(function (d) { d.open = false; }); show(cur, false); }
  }
  mq.addEventListener ? mq.addEventListener('change', mode) : mq.addListener(mode);
  mode();
})();
