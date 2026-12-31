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
  function show(v) { return filled(v) ? esc(v) : ''; }
  function taxes(t) {
    if (!filled(t.taxes)) return '';
    var cur = t.taxCurrency || '';
    var amount = t.taxCurrency === 'USD' ? usd(t.taxes) : fmt(t.taxes);
    return amount + (cur ? ' ' + cur : '');
  }
  function route(t) {
    if (filled(t.from) && filled(t.to)) return t.from + ' to ' + t.to;
    if (filled(t.to)) return t.to;
    if (filled(t.from)) return t.from;
    return '';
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
      return '<tr class="soon"><td colspan="10"><span class="rd-slotn">' + n + '</span><span class="rd-logging">Logging soon</span></td></tr>';
    }
    return '<tr class="' + (baliRow ? 'bali' : '') + '">' +
      cell('No.', String(n)) +
      cell('Date', show(t.when)) +
      cell('Route', show(route(t))) +
      cell('Via', show(t.via)) +
      cell('Airline', show(t.airlineOrHotel)) +
      cell('Cabin', show(t.cabinOrNights)) +
      cell('Seats', show(t.seats)) +
      cell('Miles', filled(t.points) ? fmt(t.points) : '') +
      cell('Program', show(t.program)) +
      cell('Taxes', esc(taxes(t))) +
      '</tr>';
  }

  function stayCard(t, n) {
    var open = !filled(t.airlineOrHotel) && !filled(t.points);
    if (open) {
      return '<article class="rd-key blank"><i class="rd-key-stripe" aria-hidden="true"></i><i class="rd-key-hole" aria-hidden="true"></i><span class="rd-slotn">' + n + '</span><span class="rd-logging">Logging soon</span></article>';
    }
    var bits = [];
    if (filled(t.when)) bits.push(t.when);
    if (filled(t.to)) bits.push(t.to);
    if (filled(t.cabinOrNights)) bits.push(t.cabinOrNights + ' nights');
    if (filled(t.points)) bits.push(fmt(t.points) + ' points');
    if (filled(t.taxes)) bits.push(taxes(t));
    return '<article class="rd-key"><i class="rd-key-stripe" aria-hidden="true"></i><i class="rd-key-hole" aria-hidden="true"></i><b>' + esc(t.airlineOrHotel) + '</b><span>' + esc(bits.join('. ')) + '</span></article>';
  }

  function renderLog() {
    var root = $('#rd-log');
    if (!root) return;
    var flights = trips.filter(function (t) { return t.kind === 'flight'; });
    var stays = trips.filter(function (t) { return t.kind === 'stay'; });
    var rows = flights.map(function (t, i) { return flightRow(t, i + 1); }).join('');
    var cards = stays.map(function (t, i) { return stayCard(t, flights.length + i + 1); }).join('');
    var photo = DATA.photo || '';
    var stamps = [
      ['wa/stamp-01.png', 'Reykjavik destination stamp'],
      ['wa/stamp-02.png', 'Honolulu destination stamp'],
      ['wa/stamp-03.png', 'New York destination stamp'],
      ['wa/stamp-04.png', 'London destination stamp'],
      ['wa/stamp-05.png', 'Lisbon destination stamp'],
      ['wa/stamp-06.png', 'Sydney destination stamp']
    ];
    var photos = [
      ['img/rec/bg/02.webp', 'Santorini blue domes'],
      ['img/rec/bg/07.webp', 'Positano at dusk'],
      ['img/rec/bg/09.webp', 'Paris and the Eiffel Tower'],
      ['img/rec/bg/24.webp', 'Hawaii shoreline']
    ];
    root.innerHTML =
      '<div class="rd-visuals" aria-hidden="false">' +
        '<div class="rd-photos">' + photos.map(function (p) {
          return '<figure><img src="' + p[0] + '" alt="' + p[1] + '" width="640" height="400"></figure>';
        }).join('') + '</div>' +
        '<div class="rd-stamps">' + stamps.map(function (s) {
          return '<span class="rd-stampcut"><img src="' + s[0] + '" alt="' + s[1] + '" width="1080" height="1080"></span>';
        }).join('') + '</div>' +
      '</div>' +
      '<figure class="rd-bali">' +
        (photo ? '<img src="' + esc(photo) + '" alt="Bali rice terraces at sunrise" width="1600" height="1000">' : '') +
        '<div><b>Bali</b>' +
        '<p>' + esc(bali.seats) + ' seats. ' + fmt(bali.points) + ' miles. Taxes ' + esc(taxes(bali)) + '. Cash price ' + usd(bali.cashFare) + ' checked.</p>' +
        '<figcaption>Bali rice terraces.</figcaption></div>' +
      '</figure>' +
      '<h3>Flight log</h3>' +
      '<div class="rd-book"><table class="rd-table"><thead><tr><th>No.</th><th>Date</th><th>Route</th><th>Via</th><th>Airline</th><th>Cabin</th><th>Seats</th><th>Miles</th><th>Program</th><th>Taxes</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<h3 class="rd-keys-h" id="stays">Hotel stays</h3>' +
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
