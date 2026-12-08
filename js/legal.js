/* Lakisivujen yritystiedot tulevat tiedostosta js/config.js, samoin kuin etusivulla. */
(function () {
  var C = window.TINT || {};
  document.querySelectorAll('[data-cfg]').forEach(function (el) { el.textContent = C[el.dataset.cfg] || ''; });
  document.querySelectorAll('[data-cfg-href]').forEach(function (el) {
    var v = C[el.dataset.cfg] || '';
    el.href = el.dataset.cfgHref === 'tel' ? 'tel:' + v.replace(/\s/g, '') : 'mailto:' + v;
  });
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
