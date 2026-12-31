/* Kiss & Tell. Figures come from FO_REDEMPTIONS. Nothing is stored or sent. */
(function () {
  'use strict';
  var DATA = window.FO_REDEMPTIONS;
  if (!DATA || !DATA.trips || !DATA.trips.length) return;
  var bali = DATA.trips.filter(function (t) { return t.kind === 'flight' && t.to === 'Bali' && t.points; })[0];
  if (!bali) return;

  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function taxes() {
    var cur = bali.taxCurrency || '';
    var amount = bali.taxCurrency === 'USD' ? usd(bali.taxes) : fmt(bali.taxes);
    return amount + (cur ? ' ' + cur : '');
  }
  function set(sel, text) {
    var el = document.querySelector(sel);
    if (el) el.textContent = text;
  }
  var cpp = ((bali.cashFare - bali.taxes) / bali.points) * 100;
  set('[data-kt="seats"]', String(bali.seats));
  set('[data-kt="miles"]', fmt(bali.points));
  set('[data-kt="taxes"]', taxes());
  set('[data-kt="cash"]', usd(bali.cashFare));
  set('[data-kt="cash-strike"]', usd(bali.cashFare));
  set('[data-kt="cpp"]', cpp.toFixed(1) + '¢');
  set('[data-kt="floor"]', usd(bali.cashBackFloor));
  set('[data-kt="fee"]', usd(bali.awardBookingFee));
  set('[data-kt="net"]', usd(bali.netCashKept));
  set('[data-kt="paid"]', fmt(bali.points) + ' miles');
})();
