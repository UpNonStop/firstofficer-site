/* Kiss and Tell. The album and every detail come from FO_KISS. */
(function () {
  'use strict';

  var DATA = window.FO_KISS;
  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('fo-still');
  var filters = { type: '', program: '', cabin: '', region: '' };
  var highFirst = true;
  var lastFocus = null;

  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function verdictFor(score) {
    if (score >= 75) return 'Worth it';
    if (score >= 50) return 'Fine';
    return 'Not worth it';
  }
  function markerLeft(score) {
    var clamped = Math.max(0, Math.min(100, score));
    var no = 1.2, fine = 0.7, yes = 1, total = no + fine + yes;
    if (clamped < 50) return (clamped / 50) * (no / total) * 100;
    if (clamped < 75) return ((no / total) + ((clamped - 50) / 25) * (fine / total)) * 100;
    return (((no + fine) / total) + ((clamped - 75) / 25) * (yes / total)) * 100;
  }
  function figures(entry) {
    var rate = Number(DATA.earnRate) || 2;
    var spend = Number(DATA.assumedMonthlySpend) || 10000;
    var cpp = ((entry.cashFare - entry.taxes) / entry.points) * 100;
    var months = entry.points / (spend * rate);
    return {
      cash: usd(entry.cashFare),
      cpp: cpp.toFixed(1) + '¢',
      oop: ((entry.taxes / entry.cashFare) * 100).toFixed(1) + '%',
      store: usd(entry.points * 0.01),
      ret: (rate * cpp).toFixed(1) + '¢',
      months: months.toFixed(months % 1 ? 1 : 0),
      spend: usd(spend),
      rate: String(rate)
    };
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function stampPicture(entry, big) {
    var pic = document.createElement('picture');
    if (entry.stampWebp) {
      var source = document.createElement('source');
      source.type = 'image/webp';
      source.srcset = entry.stampWebp;
      pic.appendChild(source);
    }
    var img = document.createElement('img');
    img.src = entry.stamp;
    img.alt = entry.stampAlt;
    img.decoding = 'async';
    if (big) img.width = 640;
    pic.appendChild(img);
    return pic;
  }

  function kpiTable(entry) {
    var fig = figures(entry);
    var table = el('table', 'kt-table');
    var cap = el('caption', '', 'Booking figures, with the spend assumption labeled on its own row.');
    table.appendChild(cap);
    var thead = document.createElement('thead');
    var hr = document.createElement('tr');
    var lineHead = el('th', '', 'Line');
    lineHead.setAttribute('scope', 'col');
    hr.appendChild(lineHead);
    var figHead = el('th', '', 'Figure');
    figHead.setAttribute('scope', 'col');
    hr.appendChild(figHead);
    thead.appendChild(hr);
    table.appendChild(thead);
    var body = document.createElement('tbody');
    [
      ['Cash avoided', fig.cash],
      ['Cents per point', fig.cpp],
      ['Out of pocket, share of cash', fig.oop],
      ['Card-store value at 1¢', fig.store],
      ['Return per $1 at 2 pts/$1', fig.ret],
      ['Months of spend', fig.months]
    ].forEach(function (row) {
      var tr = document.createElement('tr');
      var th = el('th', '', row[0]);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(el('td', '', row[1]));
      body.appendChild(tr);
    });
    var assume = document.createElement('tr');
    assume.className = 'kt-assume';
    var ath = el('th', '', 'Assumption, labeled');
    ath.setAttribute('scope', 'row');
    assume.appendChild(ath);
    assume.appendChild(el('td', '', fig.spend + ' a month at ' + fig.rate + ' points per $1'));
    body.appendChild(assume);
    table.appendChild(body);
    var note = el('p', 'kt-note', 'The months figure uses that labeled assumption. It is not a figure from the booking. Out of pocket is the taxes. Real, not typical. Individual results vary.');
    var wrap = document.createElement('div');
    wrap.appendChild(table);
    wrap.appendChild(note);
    return wrap;
  }

  function iiwiBlock(entry) {
    var score = entry.iiwi.score;
    var verdict = verdictFor(score);
    var box = el('div', 'kt-iiwi');
    box.appendChild(el('p', 'kt-mono', 'Is it worth it'));
    box.appendChild(el('h2', '', 'Five pillars. One score.'));
    var board = el('div', 'kt-iiwi-board');
    var ring = el('div', 'kt-ring-wrap');
    ring.innerHTML = '<svg class="kt-ring" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><circle cx="100" cy="100" r="82" fill="none" stroke="#FA1896" stroke-width="16"></circle></svg>';
    var copy = el('div', 'kt-ring-copy');
    copy.appendChild(el('p', 'kt-score', String(score)));
    copy.appendChild(el('p', 'kt-verdict', verdict));
    copy.appendChild(el('p', 'kt-outof', 'out of 100'));
    ring.appendChild(copy);
    board.appendChild(ring);
    var bar = el('div', 'kt-verdict-bar');
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', 'Verdict bar. The sample score ' + score + ' sits in ' + verdict + '.');
    var track = el('div', 'kt-verdict-track');
    track.appendChild(el('span', 'kt-zone kt-zone-no', 'NOT WORTH IT'));
    track.appendChild(el('span', 'kt-zone kt-zone-fine', 'FINE'));
    track.appendChild(el('span', 'kt-zone kt-zone-yes', 'WORTH IT'));
    var marker = el('i', 'kt-marker');
    marker.style.left = markerLeft(score) + '%';
    track.appendChild(marker);
    bar.appendChild(track);
    board.appendChild(bar);
    var list = el('ul', 'kt-pillars');
    entry.iiwi.pillars.forEach(function (pillar) {
      var li = el('li', 'kt-pillar');
      li.setAttribute('data-tone', pillar.tone);
      li.appendChild(el('span', '', pillar.name));
      var meter = document.createElement('i');
      meter.style.setProperty('--w', pillar.score + '%');
      meter.setAttribute('aria-hidden', 'true');
      li.appendChild(meter);
      li.appendChild(el('b', '', String(pillar.score)));
      list.appendChild(li);
    });
    board.appendChild(list);
    box.appendChild(board);
    box.appendChild(el('p', 'kt-note', 'The score and the five pillars are mockup sample values.'));
    return box;
  }

  function steps(entry) {
    var list = el('ol', 'kt-steps');
    (entry.journey || []).forEach(function (item, i) {
      var li = document.createElement('li');
      if (i >= 2) li.className = 'kt-step-hot';
      li.appendChild(el('p', 'kt-mono', item.step));
      li.appendChild(el('p', '', item.line));
      list.appendChild(li);
    });
    return list;
  }

  function detailBody(entry, withStamp) {
    var body = document.createElement('div');
    body.appendChild(el('p', 'kt-sample', 'MOCKUP SAMPLE'));
    if (withStamp) {
      var art = el('div', 'kt-sheet-stamp');
      art.appendChild(stampPicture(entry, true));
      body.appendChild(art);
    }
    var title = el('h2', '', entry.destination);
    title.id = 'kt-sheet-title';
    body.appendChild(title);
    var facets = [entry.type, entry.program, entry.cabin, entry.region].filter(Boolean);
    if (facets.length) {
      var meta = el('p', 'kt-facets');
      facets.forEach(function (facet) { meta.appendChild(el('span', 'kt-facet', facet)); });
      body.appendChild(meta);
    }
    body.appendChild(el('p', 'kt-mono', 'The client'));
    var name = el('h3', 'kt-client-name');
    name.appendChild(el('span', '', entry.clientType));
    var place = el('span', 'kt-place');
    place.appendChild(el('span', 'kt-dot', '·'));
    place.lastChild.setAttribute('aria-hidden', 'true');
    place.appendChild(document.createTextNode(' '));
    place.appendChild(el('span', '', entry.location));
    name.appendChild(place);
    body.appendChild(name);
    body.appendChild(el('p', 'kt-bubble', entry.brief));
    body.appendChild(el('p', 'kt-mono', 'The past'));
    body.appendChild(el('p', 'kt-past-line', entry.past));
    body.appendChild(el('p', 'kt-mono', 'The journey'));
    body.appendChild(steps(entry));
    body.appendChild(el('p', 'kt-mono', 'The numbers'));
    body.appendChild(kpiTable(entry));
    body.appendChild(iiwiBlock(entry));
    return body;
  }

  function visibleStamps() {
    return DATA.stamps.filter(function (stamp) {
      return (!filters.type || stamp.type === filters.type)
        && (!filters.program || stamp.program === filters.program)
        && (!filters.cabin || stamp.cabin === filters.cabin)
        && (!filters.region || stamp.region === filters.region);
    }).sort(function (a, b) {
      return highFirst ? b.iiwi.score - a.iiwi.score : a.iiwi.score - b.iiwi.score;
    });
  }

  function renderAlbum() {
    var rail = document.getElementById('kt-album');
    var count = document.getElementById('kt-count');
    if (!rail) return;
    var rows = visibleStamps();
    rail.innerHTML = '';
    rows.forEach(function (stamp) {
      var btn = el('button', 'kt-stamp');
      btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      var art = el('span', 'kt-stamp-art');
      art.appendChild(stampPicture(stamp, false));
      btn.appendChild(art);
      var chip = el('span', 'kt-scorechip', String(stamp.iiwi.score));
      chip.setAttribute('aria-hidden', 'true');
      btn.appendChild(chip);
      btn.appendChild(el('strong', '', stamp.destination));
      btn.appendChild(el('span', 'kt-stamp-meta', stamp.type));
      btn.setAttribute('aria-label', stamp.destination + ' stamp, IIWI ' + stamp.iiwi.score + '. Open the detail.');
      btn.addEventListener('click', function () { openSheet(stamp, btn); });
      rail.appendChild(btn);
    });
    if (count) count.textContent = rows.length === 1 ? '1 stamp' : rows.length + ' stamps';
    if (!rows.length) rail.appendChild(el('p', 'kt-note', 'No stamp matches that set.'));
  }

  function unique(key) {
    var seen = {};
    var out = [];
    DATA.stamps.forEach(function (stamp) {
      if (stamp[key] && !seen[stamp[key]]) {
        seen[stamp[key]] = true;
        out.push(stamp[key]);
      }
    });
    return out;
  }

  function renderFilters() {
    var root = document.getElementById('kt-filters');
    if (!root) return;
    root.innerHTML = '';
    [
      ['type', 'Redemption type'],
      ['program', 'Program'],
      ['cabin', 'Cabin'],
      ['region', 'Region']
    ].forEach(function (pair) {
      var row = el('div', 'kt-filter');
      row.appendChild(el('b', '', pair[1]));
      var all = el('button', 'kt-textbtn', 'All');
      all.type = 'button';
      all.setAttribute('aria-pressed', filters[pair[0]] ? 'false' : 'true');
      all.addEventListener('click', function () {
        filters[pair[0]] = '';
        renderFilters();
        renderAlbum();
      });
      row.appendChild(all);
      unique(pair[0]).forEach(function (value) {
        var btn = el('button', 'kt-textbtn', value);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', filters[pair[0]] === value ? 'true' : 'false');
        btn.addEventListener('click', function () {
          filters[pair[0]] = filters[pair[0]] === value ? '' : value;
          renderFilters();
          renderAlbum();
        });
        row.appendChild(btn);
      });
      root.appendChild(row);
    });
  }

  function focusables(panel) {
    return [].slice.call(panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(function (node) {
      return !node.disabled && node.offsetParent !== null;
    });
  }

  function openSheet(stamp, opener) {
    var sheet = document.getElementById('kt-sheet');
    var panel = sheet.querySelector('.kt-sheet-panel');
    var body = document.getElementById('kt-sheet-body');
    lastFocus = opener || document.activeElement;
    body.innerHTML = '';
    body.appendChild(detailBody(stamp, true));
    sheet.hidden = false;
    document.body.classList.add('kt-lock');
    document.getElementById('main').setAttribute('inert', '');
    panel.focus();
  }

  function closeSheet() {
    var sheet = document.getElementById('kt-sheet');
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.body.classList.remove('kt-lock');
    document.getElementById('main').removeAttribute('inert');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function bindSheet() {
    var sheet = document.getElementById('kt-sheet');
    var panel = sheet.querySelector('.kt-sheet-panel');
    document.getElementById('kt-sheet-close').addEventListener('click', closeSheet);
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet) closeSheet();
    });
    document.addEventListener('keydown', function (e) {
      if (sheet.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSheet();
        return;
      }
      if (e.key !== 'Tab') return;
      var nodes = focusables(panel);
      if (!nodes.length) return;
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  function fillBali() {
    var bali = DATA.featured;
    if (!bali) return;
    var type = document.querySelector('[data-bali-type]');
    var place = document.querySelector('[data-bali-place]');
    var brief = document.querySelector('[data-bali-brief]');
    var past = document.querySelector('[data-bali-past]');
    if (type) type.textContent = bali.clientType;
    if (place) place.textContent = bali.location;
    if (brief) brief.textContent = bali.brief;
    if (past) past.textContent = bali.past;
    var stepRoot = document.querySelector('[data-bali-steps]');
    if (stepRoot) stepRoot.replaceWith(steps(bali));
    var kpi = document.querySelector('[data-bali-kpis]');
    if (kpi) {
      kpi.innerHTML = '';
      kpi.appendChild(el('p', 'kt-mono', 'The numbers'));
      kpi.appendChild(kpiTable(bali));
    }
    var iiwi = document.querySelector('[data-bali-iiwi]');
    if (iiwi) {
      iiwi.innerHTML = '';
      iiwi.appendChild(iiwiBlock(bali));
    }
  }

  function dressFooter() {
    var foot = document.getElementById('fo-footer');
    if (!foot || !foot.shadowRoot) return;
    var fine = foot.shadowRoot.querySelector('.fine');
    if (fine) fine.textContent = 'Real, not typical. Individual results vary. An educational tool, not a licensed financial advisor, investment advisor or fiduciary.';
  }

  if (DATA && DATA.stamps) {
    renderFilters();
    renderAlbum();
    fillBali();
    bindSheet();
    var sort = document.getElementById('kt-sort');
    if (sort) sort.addEventListener('click', function () {
      highFirst = !highFirst;
      sort.textContent = highFirst ? 'Sorted by IIWI, highest first' : 'Sorted by IIWI, lowest first';
      sort.setAttribute('aria-pressed', highFirst ? 'true' : 'false');
      renderAlbum();
    });
  }
  dressFooter();
  setTimeout(dressFooter, 400);
  setTimeout(dressFooter, 1200);

  var a = document.querySelector('.kt-layer-a');
  var b = document.querySelector('.kt-layer-b');
  var kisses = document.querySelector('.kt-kisses');
  var bloom = document.querySelector('.kt-bloom');
  if (!a || !b || reduce) return;
  var px = 0, py = 0, tx = 0, ty = 0, raf = 0;
  function paint() {
    raf = 0;
    var y = window.scrollY || 0;
    px += (tx - px) * 0.08;
    py += (ty - py) * 0.08;
    a.style.transform = 'translate3d(' + (px * 0.42) + 'px,' + (y * -0.035 + py * 0.42) + 'px,0)';
    b.style.transform = 'translate3d(' + (px * -0.62) + 'px,' + (y * -0.07 + py * -0.48) + 'px,0)';
    if (kisses) kisses.style.transform = 'translate3d(' + (px * 0.28) + 'px,' + (y * -0.02 + py * 0.28) + 'px,0)';
    if (bloom) bloom.style.marginLeft = (px * 0.18) + 'px';
    if (Math.abs(tx - px) > 0.1 || Math.abs(ty - py) > 0.1) raf = requestAnimationFrame(paint);
  }
  function ask() { if (!raf) raf = requestAnimationFrame(paint); }
  addEventListener('scroll', ask, { passive: true });
  if (matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', function (e) {
      tx = (e.clientX / innerWidth - 0.5) * 34;
      ty = (e.clientY / innerHeight - 0.5) * 22;
      ask();
    }, { passive: true });
  }
  ask();
})();
