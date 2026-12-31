/* Founder proof page. Logbook and lessons render from FO_REDEMPTIONS. Nothing is stored or sent. */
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
  function show(v, baliRow) { return filled(v) ? esc(v) : (baliRow ? 'Not on this draft' : 'Coming soon'); }
  function taxes(t, baliRow) {
    if (!filled(t.taxes)) return baliRow ? 'Not on this draft' : 'Coming soon';
    var cur = t.taxCurrency || '';
    var amount = t.taxCurrency === 'USD' ? usd(t.taxes) : fmt(t.taxes);
    return amount + (cur ? ' ' + cur : '');
  }
  function isBali(t) { return t === bali; }

  function paintBali() {
    var cash = bali.cashFare;
    var taxesUsd = bali.taxCurrency === 'USD' ? usd(bali.taxes) : fmt(bali.taxes);
    var set = function (sel, text) { var el = $(sel); if (el) el.textContent = text; };
    set('#rd-pass-title', (bali.to || 'Bali') + ', ' + bali.seats + ' seats');
    set('#rd-pass-copy', 'The founder paid ' + taxesUsd + ' in taxes and ' + fmt(bali.points) + ' miles. The same seats sold for ' + usd(cash) + ' cash. Cash price checked.');
    set('#rd-tax', taxesUsd);
    set('#rd-miles', fmt(bali.points));
    set('#rd-cash', usd(cash));
    set('#rd-kept', usd(bali.netCashKept) + ' kept');
    set('#rd-math-cash', usd(cash));
    set('#rd-math-tax', taxesUsd);
    set('#rd-math-floor', usd(bali.cashBackFloor));
    set('#rd-math-fee', usd(bali.awardBookingFee));
    set('#rd-math-net', usd(bali.netCashKept));
    set('#rd-bill-seats', usd(cash));
    set('#rd-bill-paid', usd(cash));
    set('#rd-bill-total', usd(cash));
    set('#rd-found-n', usd(bali.netCashKept) + ' kept');
    set('#rd-found-sub', 'Net cash kept on the founder Bali trip, after ' + taxesUsd + ' taxes and the optional ' + usd(bali.awardBookingFee) + ' award booking.');
    var rate = $('#rd-rate');
    if (rate) rate.textContent = 'Earn rate ' + Number(DATA.earnRate).toFixed(1) + ' points per $1, est.';
  }

  function flightRow(t, n) {
    var baliRow = isBali(t);
    var cell = function (label, value) {
      return '<td data-label="' + label + '">' + value + '</td>';
    };
    if (!baliRow && !filled(t.to) && !filled(t.points)) {
      return '<tr class="soon"><td data-label="Entry" colspan="10"><span class="rd-soon">' + esc(t.note || ('Entry ' + n + ' · coming soon')) + '</span></td></tr>';
    }
    return '<tr class="' + (baliRow ? 'bali' : '') + '">' +
      cell('Entry', String(n)) +
      cell('When', show(t.when, baliRow)) +
      cell('From and to', show([t.from, t.to].filter(filled).join(' to '), baliRow)) +
      cell('Via', show(t.via, baliRow)) +
      cell('Airline', show(t.airlineOrHotel, baliRow)) +
      cell('Cabin', show(t.cabinOrNights, baliRow)) +
      cell('Seats', show(t.seats, baliRow)) +
      cell('Points', filled(t.points) ? fmt(t.points) : show('', baliRow)) +
      cell('Program', show(t.program, baliRow)) +
      cell('Taxes', esc(taxes(t, baliRow))) +
      '</tr>';
  }

  function stayCard(t, n) {
    var open = !filled(t.airlineOrHotel) && !filled(t.points);
    var title = open ? (t.note || ('Entry ' + n + ' · coming soon')) : ('Entry ' + n + ' · ' + t.airlineOrHotel);
    var bits = [];
    if (filled(t.when)) bits.push(t.when);
    if (filled(t.to)) bits.push(t.to);
    if (filled(t.cabinOrNights)) bits.push(t.cabinOrNights + ' nights');
    if (filled(t.points)) bits.push(fmt(t.points) + ' points');
    if (filled(t.taxes)) bits.push(taxes(t));
    var body = open
      ? 'Hotel stay slot. No hotel, place, nights, points or extra is filled in yet.'
      : (bits.join('. ') + (t.note ? '. ' + t.note : ''));
    return '<article class="rd-key"><b>' + esc(title) + '</b><span>' + esc(body) + '</span><span class="rd-stamp-mini">' + (open ? 'Coming soon' : 'Founder stay') + '</span></article>';
  }

  function renderLog() {
    var root = $('#rd-log');
    if (!root) return;
    var flights = trips.filter(function (t) { return t.kind === 'flight'; });
    var stays = trips.filter(function (t) { return t.kind === 'stay'; });
    var rows = flights.map(function (t, i) { return flightRow(t, i + 1); }).join('');
    var cards = stays.map(function (t, i) { return stayCard(t, flights.length + i + 1); }).join('');
    var photo = DATA.photo || '';
    root.innerHTML =
      '<figure class="rd-bali">' +
        (photo ? '<img src="' + esc(photo) + '" alt="Bali rice terraces at sunrise" width="1600" height="1000">' : '') +
        '<div><span class="rd-found-tag">Found</span><b>Entry 1 · ' + esc(bali.to || 'Bali') + '</b>' +
        '<p>' + esc(bali.seats) + ' seats. ' + fmt(bali.points) + ' miles. Taxes ' + esc(taxes(bali, true)) + '. Cash price checked at ' + usd(bali.cashFare) + '. Month, route, airline and program are not on this draft.</p>' +
        '<figcaption>Bali rice terraces. Landscape from the site library, not the founder photo.</figcaption></div>' +
      '</figure>' +
      '<h3>Flight log</h3>' +
      '<table class="rd-table"><thead><tr><th>Entry</th><th>When</th><th>From and to</th><th>Via</th><th>Airline</th><th>Cabin</th><th>Seats</th><th>Points</th><th>Program</th><th>Taxes</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<h3 class="rd-keys-h">Hotel stays</h3>' +
      '<div class="rd-keys">' + cards + '</div>';
  }

  function renderLessons() {
    var root = $('#rd-lessons');
    if (!root || !DATA.lessons) return;
    root.innerHTML = DATA.lessons.map(function (lesson, i) {
      return '<article class="rd-lesson stand"><span class="chk">Lesson 0' + (i + 1) + ' · stand-in</span><h3>' + esc(lesson.title) + '</h3><p>' + esc(lesson.text) + '</p></article>';
    }).join('');
  }

  function tear() {
    var stage = $('#rd-stage');
    if (!stage || stage.classList.contains('is-torn')) return;
    stage.classList.add('is-torn');
    stage.style.setProperty('--tear', '0px');
    var pass = stage.querySelector('.rd-pass');
    if (pass) { pass.style.position = 'relative'; pass.style.opacity = '1'; pass.style.pointerEvents = 'auto'; }
    var bill = $('#rd-bill');
    if (bill) bill.setAttribute('aria-hidden', 'true');
    var live = $('#rd-live');
    if (live) live.textContent = 'Bali award ticket revealed. Cash price checked.';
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

  paintBali();
  renderLog();
  renderLessons();
  bindTear();
  bindSpend();
})();
