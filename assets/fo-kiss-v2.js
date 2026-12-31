/* Kiss and Tell directions. Figures come from FO_REDEMPTIONS. Nothing is stored or sent. */
(function () {
  'use strict';
  var DATA = window.FO_REDEMPTIONS;
  if (!DATA || !DATA.trips) return;
  var bali = DATA.trips.filter(function (t) { return t.kind === 'flight' && t.to === 'Bali' && t.points; })[0];
  if (!bali) return;

  var ASSUMED_SPEND = 10000;
  var rate = Number(DATA.earnRate) || 2;
  var cpp = ((bali.cashFare - bali.taxes) / bali.points) * 100;
  var oop = (bali.taxes / bali.cashFare) * 100;
  var perDollar = rate * cpp;
  var months = bali.points / (ASSUMED_SPEND * rate);

  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function set(sel, text) {
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = text; });
  }

  set('[data-k="seats"]', String(bali.seats));
  set('[data-k="miles"]', fmt(bali.points));
  set('[data-k="taxes"]', bali.taxCurrency === 'USD' ? usd(bali.taxes) + ' USD' : fmt(bali.taxes));
  set('[data-k="cash"]', usd(bali.cashFare));
  set('[data-k="cpp"]', cpp.toFixed(1) + '¢');
  set('[data-k="oop"]', oop.toFixed(1) + '%');
  set('[data-k="store"]', usd(bali.cashBackFloor));
  set('[data-k="return"]', perDollar.toFixed(1) + '¢');
  set('[data-k="months"]', months.toFixed(0));
  set('[data-k="spend"]', usd(ASSUMED_SPEND));
  set('[data-k="rate"]', rate.toFixed(1));
  set('[data-k="date"]', bali.when ? bali.when : 'Trip date not in the log');
  set('[data-k="cabin"]', bali.cabinOrNights ? bali.cabinOrNights : 'Cabin not in the log');
  set('[data-k="program"]', bali.program ? bali.program : 'Program not in the log');

  function dressFooter() {
    var foot = document.getElementById('fo-footer');
    if (!foot || !foot.shadowRoot) return;
    var fine = foot.shadowRoot.querySelector('.fine');
    if (fine) fine.textContent = 'Real, not typical. Individual results vary. An educational tool, not a licensed financial advisor, investment advisor or fiduciary.';
    if (!foot.shadowRoot.getElementById('kx-foot')) {
      var style = document.createElement('style');
      style.id = 'kx-foot';
      style.textContent = '.dr{display:none!important}';
      foot.shadowRoot.appendChild(style);
    }
  }
  dressFooter();
  setTimeout(dressFooter, 400);
  setTimeout(dressFooter, 1200);

  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('fo-still');

  document.querySelectorAll('[data-reveal]').forEach(function (el) {
    if (reduce) { el.classList.add('is-in'); return; }
    var reveal = function () {
      if (scrollY < 24 && el.getBoundingClientRect().top < innerHeight) return;
      if (el.getBoundingClientRect().top < innerHeight * 0.72) {
        el.classList.add('is-in');
        removeEventListener('scroll', reveal);
      }
    };
    addEventListener('scroll', reveal, { passive: true });
    reveal();
  });

  var route = document.querySelector('[data-route]');
  if (route && route.getTotalLength) {
    var len = route.getTotalLength();
    route.style.strokeDasharray = String(len);
    route.style.strokeDashoffset = reduce ? '0' : String(len);
    if (!reduce) {
      var draw = function () {
        var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        var p = Math.min(1, Math.max(0, scrollY / max));
        route.style.strokeDashoffset = String(len * (1 - Math.max(0.08, p)));
      };
      addEventListener('scroll', draw, { passive: true });
      draw();
    }
  }

  var rail = document.querySelector('[data-rail]');
  if (rail) {
    var links = Array.prototype.slice.call(rail.querySelectorAll('a'));
    var mark = function () {
      var current = links[0];
      links.forEach(function (link) {
        var target = document.querySelector(link.getAttribute('href'));
        if (target && target.getBoundingClientRect().top < innerHeight * 0.45) current = link;
      });
      links.forEach(function (link) { link.setAttribute('aria-current', link === current ? 'true' : 'false'); });
    };
    addEventListener('scroll', mark, { passive: true });
    mark();
  }

  var board = document.querySelector('[data-board]');
  if (!board) return;

  var table = board.querySelector('[data-rows]');
  if (table) {
    for (var i = 0; i < 11; i++) {
      var empty = document.createElement('div');
      empty.className = 'kc-empty';
      empty.setAttribute('data-row', '');
      empty.setAttribute('data-empty', '1');
      empty.innerHTML = '<span>Logging soon</span>';
      table.appendChild(empty);
    }
  }

  var story = document.getElementById('story');
  var lastFocus = null;
  function openStory() {
    if (!story) return;
    lastFocus = document.activeElement;
    story.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var close = story.querySelector('[data-close-story]');
    if (close) close.focus();
  }
  function closeStory() {
    if (!story) return;
    story.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  board.querySelectorAll('[data-open-story]').forEach(function (btn) {
    btn.addEventListener('click', openStory);
  });
  if (story) {
    story.querySelector('[data-close-story]').addEventListener('click', closeStory);
    story.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeStory(); return; }
      if (e.key !== 'Tab') return;
      var focusable = story.querySelectorAll('button, a[href]');
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  var state = { region: 'all', type: 'all', cabin: 'all', program: 'all', sort: 'date' };
  function apply() {
    board.querySelectorAll('[data-row]').forEach(function (row) {
      var empty = row.getAttribute('data-empty') === '1';
      var show = empty || (
        (state.region === 'all' || row.getAttribute('data-region') === state.region) &&
        (state.type === 'all' || row.getAttribute('data-type') === state.type) &&
        (state.cabin === 'all' || row.getAttribute('data-cabin') === state.cabin) &&
        (state.program === 'all' || row.getAttribute('data-program') === state.program)
      );
      row.hidden = !show;
    });
  }
  board.querySelectorAll('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-filter');
      state[key] = btn.getAttribute('data-value');
      board.querySelectorAll('[data-filter="' + key + '"]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      apply();
    });
  });
  board.querySelectorAll('[data-sort]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.sort = btn.getAttribute('data-sort');
      board.querySelectorAll('[data-sort]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      if (!table) return;
      var rows = Array.prototype.slice.call(table.querySelectorAll('[data-row]'));
      rows.sort(function (a, b) {
        var ae = a.getAttribute('data-empty') === '1';
        var be = b.getAttribute('data-empty') === '1';
        if (ae !== be) return ae ? 1 : -1;
        if (ae) return 0;
        if (state.sort === 'cash') return bali.cashFare - bali.cashFare;
        if (state.sort === 'cpp') return cpp - cpp;
        return String(bali.when || '').localeCompare(String(bali.when || ''));
      });
      rows.forEach(function (row) { table.appendChild(row); });
    });
  });
})();
