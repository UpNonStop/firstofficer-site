/* Founder Bali story. Figures come from FO_REDEMPTIONS. Nothing is stored or sent. */
(function () {
  'use strict';
  var D = document, W = window;
  var DATA = W.FO_REDEMPTIONS;
  if (!DATA || !DATA.trips || !DATA.trips.length) return;
  var trips = DATA.trips;
  var bali = trips.filter(function (t) { return t.kind === 'flight' && t.to === 'Bali' && t.points; })[0];
  if (!bali) return;

  function $(s, r) { return (r || D).querySelector(s); }
  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function filled(v) { return v !== '' && v != null; }
  function taxes(t) {
    if (!filled(t.taxes)) return '';
    var cur = t.taxCurrency || '';
    var amount = t.taxCurrency === 'USD' ? usd(t.taxes) : fmt(t.taxes);
    return amount + (cur ? ' ' + cur : '');
  }
  function centsPerMile() {
    return ((bali.cashFare - bali.taxes) / bali.points) * 100;
  }

  function paintBali() {
    var cash = bali.cashFare;
    var taxesUsd = taxes(bali);
    var netMiles = cash - bali.taxes;
    var cpp = centsPerMile();
    var set = function (sel, text) { var el = $(sel); if (el) el.textContent = text; };
    set('#rd-bill-seats', usd(cash));
    set('#rd-bill-paid', usd(cash));
    set('#rd-bill-total', usd(cash));
    set('#rd-pass-title', 'Bali, ' + bali.seats + ' seats');
    set('#rd-pass-copy', 'The founder paid ' + taxesUsd + ' in taxes and ' + fmt(bali.points) + ' miles. The same seats sold for ' + usd(cash) + ' cash. Cash price checked.');
    set('#rd-tax', taxesUsd);
    set('#rd-miles', fmt(bali.points));
    set('#rd-seats', String(bali.seats));
    set('#rd-math-cash', usd(cash));
    set('#rd-math-tax', taxesUsd);
    set('#rd-math-floor', usd(bali.cashBackFloor));
    set('#rd-math-fee', usd(bali.awardBookingFee));
    set('#rd-math-net', usd(bali.netCashKept));
    set('#rd-kept', usd(bali.netCashKept) + ' kept');
    set('#rd-cpp', cpp.toFixed(1) + '¢');
    set('#rd-cpp-tot', cpp.toFixed(1) + '¢');
    set('#rd-cpp-net', usd(netMiles));
    set('#rd-cpp-cash', usd(cash));
    set('#rd-cpp-tax', taxesUsd);
    set('#rd-cpp-miles', fmt(bali.points));
    set('#rd-found-n', usd(bali.netCashKept) + ' kept');
    set('#rd-found-sub', 'Net cash kept on the founder Bali trip, after ' + taxesUsd + ' taxes and the optional ' + usd(bali.awardBookingFee) + ' award booking.');
    var rate = $('#rd-rate');
    if (rate) rate.textContent = 'Earn rate ' + Number(DATA.earnRate).toFixed(1) + ' points per $1, est.';
  }

  function stripStamps() {
    var nodes = D.querySelectorAll('.rd-stamp, .rd-stampcut, .rd-passport, img[src*="stamp"], img[src*="/stk/"]');
    for (var i = 0; i < nodes.length; i++) nodes[i].remove();
  }

  function renderLog() {
    var root = $('#rd-entries') || $('#rd-log');
    if (!root) return;
    root.innerHTML = '<ol class="rd-strip">' + trips.map(function (t, i) {
      var n = i + 1;
      if (t === bali) {
        return '<li class="is-bali"><span class="rd-slotn">' + n + '</span><b>Bali</b><em>' + esc(bali.seats) + ' seats. ' + fmt(bali.points) + ' miles. ' + esc(taxes(bali)) + ' taxes.</em></li>';
      }
      return '<li><span class="rd-slotn">' + n + '</span><em class="rd-logging">Logging soon</em></li>';
    }).join('') + '</ol>';
  }

  function tear() {
    var stage = $('#rd-stage');
    if (!stage || stage.classList.contains('is-torn')) return;
    stage.classList.add('is-torn');
    stage.style.setProperty('--tear', '0px');
    var live = $('#rd-live');
    if (live) live.textContent = 'Cash bill torn. The Bali cash price is $6,000, checked.';
    var hint = $('#rd-hint');
    if (hint) hint.hidden = true;
  }

  function bindTear() {
    var stage = $('#rd-stage'), bill = $('#rd-bill'), tab = $('#rd-tear');
    if (!stage || !bill) return;
    var startY = 0, dragging = false;
    function down(e) {
      if (stage.classList.contains('is-torn')) return;
      if (e.target.closest && e.target.closest('#rd-tear')) return;
      dragging = true;
      startY = (e.touches ? e.touches[0].clientY : e.clientY);
      if (bill.setPointerCapture && e.pointerId != null) bill.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (!dragging || stage.classList.contains('is-torn')) return;
      var y = (e.touches ? e.touches[0].clientY : e.clientY);
      var dy = Math.max(0, y - startY);
      stage.style.setProperty('--tear', dy + 'px');
      if (dy > 72) { dragging = false; tear(); }
    }
    function up() {
      if (!dragging) return;
      dragging = false;
      var dy = parseFloat(stage.style.getPropertyValue('--tear')) || 0;
      if (dy > 72) tear();
      else stage.style.setProperty('--tear', '0px');
    }
    bill.addEventListener('pointerdown', down);
    bill.addEventListener('pointermove', move);
    bill.addEventListener('pointerup', up);
    bill.addEventListener('pointercancel', up);
    if (tab) tab.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); tear(); });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(); }
    });
  }

  function durationText(spend) {
    var monthly = spend * DATA.earnRate;
    if (!(monthly > 0)) return '';
    var months = bali.points / monthly;
    if (months < 1) {
      var weeks = Math.max(0.1, Math.round(months * 52 / 12 * 10) / 10);
      return weeks + (weeks === 1 ? ' week' : ' weeks');
    }
    if (months < 24) {
      var m = Math.round(months * 10) / 10;
      return m + (m === 1 ? ' month' : ' months');
    }
    var y = Math.round(months / 12 * 10) / 10;
    return y + (y === 1 ? ' year' : ' years');
  }

  function bindSpend() {
    var input = $('#rd-spend');
    var out = $('#rd-weeks');
    if (!input || !out) return;
    function paint() {
      var raw = String(input.value || '').trim().replace(/[$,\s]/g, '');
      if (!raw) {
        out.textContent = 'Type a monthly card spend to see how long the Bali miles would take, est. Nothing you type is stored or sent.';
        input.removeAttribute('aria-invalid');
        return;
      }
      var spend = Number(raw);
      if (!isFinite(spend) || spend <= 0) {
        out.textContent = 'Enter a monthly spend above zero. Nothing you type is stored or sent.';
        input.setAttribute('aria-invalid', 'true');
        return;
      }
      input.removeAttribute('aria-invalid');
      out.innerHTML = 'At <b>' + usd(spend) + '</b> a month and <b>' + Number(DATA.earnRate).toFixed(1) + ' points per $1, est.</b>, those <b>' + fmt(bali.points) + '</b> miles take about <b>' + durationText(spend) + '</b> of spend you already make, est. Nothing you type is stored or sent.';
    }
    input.addEventListener('input', paint);
    input.addEventListener('change', paint);
    paint();
  }

  stripStamps();
  paintBali();
  renderLog();
  bindTear();
  bindSpend();
})();
