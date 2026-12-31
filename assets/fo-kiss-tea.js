/* Kiss and Tell. The album, the comparison, and every detail come from FO_KISS. */
(function () {
  'use strict';

  var DATA = window.FO_KISS;
  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('fo-still');
  var filters = { type: '', program: '', cabin: '', region: '' };
  var highFirst = true;
  var compareKey = 'iiwi';
  var compareDir = 'desc';
  var lastFocus = null;
  var activeId = '';

  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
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
      cashRaw: entry.cashFare,
      cpp: cpp.toFixed(1) + '¢',
      cppRaw: cpp,
      oop: ((entry.taxes / entry.cashFare) * 100).toFixed(1) + '%',
      oopRaw: (entry.taxes / entry.cashFare) * 100,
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
    function addSource(media, type, srcset) {
      if (!srcset) return;
      var source = document.createElement('source');
      if (media) source.media = media;
      if (type) source.type = type;
      source.srcset = srcset;
      pic.appendChild(source);
    }
    addSource('(min-width: 768px)', 'image/webp', entry.stampHorizontalWebp);
    addSource('(min-width: 768px)', '', entry.stampHorizontal);
    addSource('', 'image/webp', entry.stampVerticalWebp);
    var img = document.createElement('img');
    var desktop = window.matchMedia && matchMedia('(min-width: 768px)').matches;
    img.src = desktop ? entry.stampHorizontal : entry.stampVertical;
    img.alt = entry.stampAlt;
    img.decoding = 'async';
    if (desktop) {
      img.width = big ? 800 : 400;
      img.height = big ? 640 : 320;
    } else {
      img.width = big ? 640 : 320;
      img.height = big ? 800 : 400;
    }
    pic.appendChild(img);
    return pic;
  }

  function syncStampOrientation() {
    var desktop = window.matchMedia && matchMedia('(min-width: 768px)').matches;
    document.querySelectorAll('.kt-stamp-art picture, .kt-sheet-stamp picture').forEach(function (pic) {
      var img = pic.querySelector('img');
      if (!img) return;
      var stamp = null;
      var host = pic.closest('[data-story]');
      var id = host ? host.getAttribute('data-story') : activeId;
      if (id && DATA.stamps) {
        DATA.stamps.forEach(function (entry) { if (entry.id === id) stamp = entry; });
      }
      if (!stamp) return;
      img.src = desktop ? stamp.stampHorizontal : stamp.stampVertical;
    });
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
    var rows = [
      ['Cash avoided', fig.cash],
      ['Cents per point', fig.cpp],
      [entry.oopLabel || 'Out of pocket, share of cash', fig.oop],
      ['Card-store value at 1¢', fig.store],
      ['Return per $1 at 2 pts/$1', fig.ret],
      ['Months of spend', fig.months]
    ];
    if (entry.positioningFare) rows.push(['Positioning flight, paid in cash', usd(entry.positioningFare)]);
    rows.forEach(function (row) {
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
    var note = el('p', 'kt-note', 'The months figure uses that labeled assumption. It is not a figure from the booking. Out of pocket is the taxes, or the cash portion when the stay was points and cash. Real, not typical. Individual results vary.');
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
    box.appendChild(el('p', 'kt-note', 'The IIWI score belongs to this redemption. The score and the five pillars are mockup sample values.'));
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
    if (withStamp && entry.stampVertical) {
      var art = el('div', 'kt-sheet-stamp');
      art.appendChild(stampPicture(entry, true));
      body.appendChild(art);
    } else if (entry.photo) {
      var photo = el('figure', 'kt-sheet-photo');
      var photoImg = document.createElement('img');
      photoImg.src = entry.photo;
      photoImg.alt = entry.photoAlt || entry.destination;
      photo.appendChild(photoImg);
      if (entry.photoCaption) photo.appendChild(el('figcaption', '', entry.photoCaption));
      body.appendChild(photo);
    }
    var title = el('h2', '', entry.destination);
    title.id = 'kt-sheet-title';
    title.setAttribute('tabindex', '-1');
    body.appendChild(title);
    if (entry.date) body.appendChild(el('p', 'kt-date', entry.date));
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
      var caption = el('span', 'kt-stamp-caption');
      var chip = el('span', 'kt-scorechip', String(stamp.iiwi.score));
      chip.setAttribute('aria-hidden', 'true');
      caption.appendChild(chip);
      caption.appendChild(el('strong', '', stamp.destination));
      caption.appendChild(el('span', 'kt-stamp-meta', stamp.type));
      btn.appendChild(caption);
      btn.setAttribute('data-story', stamp.id);
      btn.setAttribute('aria-pressed', activeId === stamp.id ? 'true' : 'false');
      btn.setAttribute('aria-label', stamp.destination + ' stamp. ' + stamp.type + ' redemption. IIWI ' + stamp.iiwi.score + ' for this redemption. Open the story.');
      btn.addEventListener('click', function () { openStory(stamp, btn); });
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

  function compareValue(stamp, key) {
    var fig = figures(stamp);
    if (key === 'destination') return stamp.destination;
    if (key === 'type') return stamp.type;
    if (key === 'date') return stamp.date;
    if (key === 'cpp') return fig.cppRaw;
    if (key === 'cash') return fig.cashRaw;
    if (key === 'oop') return fig.oopRaw;
    return stamp.iiwi.score;
  }

  function sortedCompare() {
    return DATA.stamps.slice().sort(function (a, b) {
      var av = compareValue(a, compareKey);
      var bv = compareValue(b, compareKey);
      var cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
      return compareDir === 'asc' ? cmp : -cmp;
    });
  }

  function renderCompare() {
    var root = document.getElementById('kt-compare');
    if (!root) return;
    root.innerHTML = '';
    var table = el('table', 'kt-compare-table');
    var cap = el('caption', '', 'Comparison of the ten sample stamp stories.');
    table.appendChild(cap);
    var thead = document.createElement('thead');
    var hr = document.createElement('tr');
    [
      ['destination', 'Destination'],
      ['type', 'Type'],
      ['date', 'Date'],
      ['cpp', 'Cents per point'],
      ['cash', 'Cash avoided'],
      ['oop', 'Out of pocket'],
      ['iiwi', 'IIWI']
    ].forEach(function (col) {
      var th = document.createElement('th');
      th.setAttribute('scope', 'col');
      var btn = el('button', 'kt-textbtn', col[1]);
      btn.type = 'button';
      var active = compareKey === col[0];
      th.setAttribute('aria-sort', active ? (compareDir === 'asc' ? 'ascending' : 'descending') : 'none');
      if (active) btn.setAttribute('aria-pressed', 'true');
      btn.addEventListener('click', function () {
        if (compareKey === col[0]) compareDir = compareDir === 'asc' ? 'desc' : 'asc';
        else {
          compareKey = col[0];
          compareDir = (col[0] === 'destination' || col[0] === 'type' || col[0] === 'date') ? 'asc' : 'desc';
        }
        renderCompare();
      });
      th.appendChild(btn);
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var body = document.createElement('tbody');
    sortedCompare().forEach(function (stamp) {
      var fig = figures(stamp);
      var tr = document.createElement('tr');
      var dest = document.createElement('th');
      dest.setAttribute('scope', 'row');
      var open = el('button', 'kt-textbtn kt-compare-open', stamp.destination);
      open.type = 'button';
      open.setAttribute('aria-haspopup', 'dialog');
      open.setAttribute('data-story', stamp.id);
      open.addEventListener('click', function () { openStory(stamp, open); });
      dest.appendChild(open);
      tr.appendChild(dest);
      [stamp.type, stamp.date, fig.cpp, fig.cash, fig.oop, String(stamp.iiwi.score)].forEach(function (value) {
        tr.appendChild(el('td', '', value));
      });
      body.appendChild(tr);
    });
    table.appendChild(body);
    root.appendChild(table);
  }

  function focusables(panel) {
    return [].slice.call(panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(function (node) {
      return !node.disabled && node.offsetParent !== null;
    });
  }

  function setActiveStory(id) {
    activeId = id || '';
    document.querySelectorAll('[data-story]').forEach(function (node) {
      var on = !!activeId && node.getAttribute('data-story') === activeId;
      node.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) node.setAttribute('aria-current', 'true');
      else node.removeAttribute('aria-current');
    });
  }

  function clearDetail() {
    var body = document.getElementById('kt-sheet-body');
    if (body) body.innerHTML = '';
    var title = document.getElementById('kt-sheet-title');
    if (title) title.textContent = '';
  }

  function fill(story) {
    var body = document.getElementById('kt-sheet-body');
    clearDetail();
    if (!body || !story) return;
    body.appendChild(detailBody(story, !!story.stampVertical));
    setActiveStory(story.id);
  }

  function openStory(story, opener) {
    var sheet = document.getElementById('kt-sheet');
    var panel = sheet.querySelector('.kt-sheet-panel');
    lastFocus = opener || document.activeElement;
    fill(story);
    sheet.hidden = false;
    document.body.classList.add('kt-lock');
    document.getElementById('main').setAttribute('inert', '');
    panel.scrollTop = 0;
    var heading = document.getElementById('kt-sheet-title');
    if (heading) heading.focus();
    else panel.focus();
  }

  function closeSheet() {
    var sheet = document.getElementById('kt-sheet');
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.body.classList.remove('kt-lock');
    document.getElementById('main').removeAttribute('inert');
    clearDetail();
    setActiveStory('');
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
      var heading = document.getElementById('kt-sheet-title');
      if (heading) nodes.unshift(heading);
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
    var openBali = document.getElementById('kt-bali-open');
    if (openBali) {
      openBali.setAttribute('data-story', bali.id);
      openBali.setAttribute('aria-pressed', 'false');
      openBali.addEventListener('click', function () { openStory(bali, openBali); });
    }
  }

  function dressFooter() {
    var foot = document.getElementById('fo-footer');
    if (!foot || !foot.shadowRoot) return;
    var fine = foot.shadowRoot.querySelector('.fine');
    if (fine) fine.textContent = 'Real, not typical. Individual results vary. An educational tool, not a licensed financial advisor, investment advisor or fiduciary.';
  }

  function tintChrome() {
    var header = document.getElementById('fo-header');
    if (!header || !header.shadowRoot || header.shadowRoot.getElementById('kt-tint')) return;
    var style = document.createElement('style');
    style.id = 'kt-tint';
    style.textContent = '.tick.chat span.lg{background:#FAF6EE}';
    header.shadowRoot.appendChild(style);
  }

  if (DATA && DATA.stamps) {
    renderFilters();
    renderAlbum();
    renderCompare();
    fillBali();
    bindSheet();
    if (window.matchMedia) {
      var orientMq = matchMedia('(min-width: 768px)');
      var onOrient = function () {
        renderAlbum();
        syncStampOrientation();
      };
      if (orientMq.addEventListener) orientMq.addEventListener('change', onOrient);
      else if (orientMq.addListener) orientMq.addListener(onOrient);
    }
    var sort = document.getElementById('kt-sort');
    if (sort) sort.addEventListener('click', function () {
      highFirst = !highFirst;
      sort.textContent = highFirst ? 'Sorted by IIWI, highest first' : 'Sorted by IIWI, lowest first';
      sort.setAttribute('aria-pressed', highFirst ? 'true' : 'false');
      renderAlbum();
    });
  }
  dressFooter();
  tintChrome();
  setTimeout(function () { dressFooter(); tintChrome(); }, 400);
  setTimeout(function () { dressFooter(); tintChrome(); }, 1200);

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
