/* Посадка из рекламы цифры + счётчик шагов (14.12.2026, владелец: «да, все три»).
   1) Пришёл по ссылке цифры (utm_campaign=digital… или #create-digital) — в начале формы строка
      «Printable digital file · £4.99 — fill in…», страница встаёт на форму, а не на печать за £34.99.
   2) Шаги: открыл → увидел блок цифры → тронул дату → начал вводить место → нажал «Купить».
      ⛔Ничего личного: без cookie и хранилища, без введённых значений; случайный номер живёт только в памяти вкладки.
      Приёмник — Worker skn-ev (репозиторий SKN, workers/ev), чтение — tools/funnel_steps.py там же. */
(function () {
  var EV = 'https://skn-ev.shopcienty-uk.workers.dev/ev';
  var path = location.pathname;
  var P = /family/.test(path) ? 'family' : (/couple/.test(path) ? 'couple' : 'natal');
  var C = '';
  try { C = (new URLSearchParams(location.search).get('utm_campaign') || '').slice(0, 40); } catch (e) {}
  var DIG = location.hash === '#create-digital' || /^digital/.test(C);
  var V = Math.random().toString(36).slice(2, 10);
  var M = (window.matchMedia && matchMedia('(max-width: 700px)').matches) ? 'mob' : 'desk';
  var sent = {};
  function ev(s) {
    if (sent[s]) return;
    sent[s] = 1;
    var b = 's=' + s + '&p=' + P + '&c=' + encodeURIComponent(C) + '&v=' + V + '&m=' + M;
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(EV, new Blob([b], { type: 'application/x-www-form-urlencoded' }))) return;
    } catch (e) {}
    try { fetch(EV, { method: 'POST', body: b, mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }); } catch (e) {}
  }
  function landHint() {
    var card = document.querySelector('#create .cfg.card');
    var tabs = card && card.querySelector('.prodtabs');
    if (!card || !tabs || card.querySelector('.og-land-digital')) return;
    var what = P === 'family' ? 'first names and birthdays' : (P === 'couple' ? 'both birth dates, times and places' : 'date, time and place of birth');
    var box = document.createElement('div');
    box.className = 'og-land-digital';
    box.style.cssText = 'margin:0 0 18px;padding:12px 14px;border:1px solid var(--copper,#b87333);border-radius:4px;' +
      'background:rgba(184,115,51,.08);text-align:left';
    box.innerHTML = '<div style="font:500 11.5px/1.4 \'IBM Plex Mono\',monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--copper,#b87333);margin-bottom:4px">' +
      'Printable digital file · £4.99</div>' +
      '<div style="font:400 14px/1.5 \'IBM Plex Sans\',sans-serif;opacity:.85">Fill in the ' + what +
      ' below, then tap “Get the digital file”. Ready in about 10 minutes.</div>';
    tabs.insertAdjacentElement('afterend', box);
    /* на телефоне у натальной карты липнет превью (.np-col): ставим строку под шапку, потом сдвигаем
       на величину перекрытия липкими полосами */
    function cover() {
      var hb = box.getBoundingClientRect(), worst = 0;
      ['header', '.np-col'].forEach(function (sel) {
        var el = document.querySelector(sel);
        if (!el || !/sticky|fixed/.test(getComputedStyle(el).position)) return;
        var r = el.getBoundingClientRect();
        if (r.top <= hb.top && r.bottom > hb.top - 8) worst = Math.max(worst, r.bottom + 8 - hb.top);
      });
      return worst;
    }
    function go() {
      var hd = document.querySelector('header');
      var hh = hd && /sticky|fixed/.test(getComputedStyle(hd).position) ? hd.getBoundingClientRect().height : 0;
      window.scrollTo({ top: box.getBoundingClientRect().top + window.pageYOffset - hh - 8 });
      setTimeout(function () { var w = cover(); if (w > 0) window.scrollBy(0, -w); }, 60);
    }
    setTimeout(go, 350);
    setTimeout(go, 1200);
  }
  function watchDigital() {
    var tries = 0;
    var t = setInterval(function () {
      var box = document.getElementById('og-digital');
      if (!box && ++tries < 40) return;
      clearInterval(t);
      if (!box || !('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (x) { return x.isIntersecting; })) { ev('seen_digital'); io.disconnect(); }
      }, { threshold: 0.5 });
      io.observe(box);
    }, 250);
  }
  function start() {
    ev('land');
    if (DIG) landHint();
    watchDigital();
    document.addEventListener('change', function (e) {
      if (e.isTrusted && e.target && e.target.type === 'date' && e.target.closest && e.target.closest('#create')) ev('date');
    }, true);
    document.addEventListener('input', function (e) {
      var id = e.target && e.target.id || '';
      if (e.isTrusted && /^(ns-place|cp-[ab]-place)$/.test(id)) ev('place');
    }, true);
    document.addEventListener('click', function (e) {
      if (!e.isTrusted || !e.target || !e.target.closest) return;
      if (e.target.closest('#og-digital-buy')) ev('buy_digital');
      else if (e.target.closest('#ns-buy,#fc-buy,#cp-buy')) ev('buy_print');
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
