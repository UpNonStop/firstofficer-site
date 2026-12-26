/* Redemptions page: tear the cash bill, trade return, 824-receipt logbook. Nothing is stored or sent. */
(function () {
  'use strict';
  var D = document, W = window;
  var DATA = W.FO_REDEMPTIONS;
  if (!DATA) return;
  var REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) || D.documentElement.classList.contains('fo-still');
  var SPENDS = [25000, 35000, 50000, 75000, 100000, 150000, 200000];
  var TRADE_LABEL = {
    contractors: 'Contractors', dental: 'Dental Practices', law: 'Law Firms', ecommerce: 'E-Commerce',
    medical: 'Medical & Vet', agencies: 'Agencies', cpa: 'CPA Firms', restaurants: 'Restaurants & Hospitality',
    hvac: 'HVAC & Trades', trucking: 'Trucking & Logistics'
  };

  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function photoUrl(id) { return id ? 'img/rec/bg/' + id + '.webp' : ''; }

  /* STAND-IN hero math */
  var H = DATA.hero;
  function weeksFor(spend) {
    var pts = spend * H.earnRate;
    var weeks = H.miles / pts * (52 / 12);
    return Math.max(0.5, Math.round(weeks * 10) / 10);
  }

  function fillSpend() {
    var sel = $('#rd-spend');
    if (!sel) return;
    sel.innerHTML = SPENDS.map(function (n) {
      var lab = n >= 1000 ? '$' + (n / 1000) + 'K' : usd(n);
      return '<option value="' + n + '"' + (n === 75000 ? ' selected' : '') + '>' + lab + '</option>';
    }).join('');
    function paint() {
      var spend = +sel.value;
      var w = weeksFor(spend);
      var el = $('#rd-weeks');
      if (el) el.innerHTML = 'At <b>' + usd(spend) + '</b> a month, those <b>' + fmt(H.miles) + '</b> miles are about <b>' + w + '</b> weeks of bills you already pay, est. Nothing you pick is stored or sent.';
    }
    sel.addEventListener('change', paint);
    paint();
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
    if (live) live.textContent = 'Award ticket revealed. Founder trip, stand-in figures, est.';
    var hint = $('#rd-hint');
    if (hint) hint.hidden = true;
  }

  function bindTear() {
    var stage = $('#rd-stage'), bill = $('#rd-bill'), tab = $('#rd-tear');
    if (!stage || !bill) return;
    var startY = 0, dragging = false;
    function down(e) {
      if (stage.classList.contains('is-torn')) return;
      dragging = true;
      startY = (e.touches ? e.touches[0].clientY : e.clientY);
      bill.setPointerCapture && e.pointerId != null && bill.setPointerCapture(e.pointerId);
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
    bill.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('#rd-tear')) return;
      down(e);
    });
    bill.addEventListener('pointermove', move);
    bill.addEventListener('pointerup', up);
    bill.addEventListener('pointercancel', up);
    if (tab) tab.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); tear(); });
    bill.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(); }
    });
  }

  function tradeById(id) {
    for (var i = 0; i < DATA.trades.length; i++) if (DATA.trades[i].id === id) return DATA.trades[i];
    return DATA.trades[0];
  }

  function paintTrade(id) {
    var t = tradeById(id);
    var spend = t.spend;
    var ptsFloor = spend * t.floor;
    var ptsDesk = spend * t.routed;
    var cashFloor = ptsFloor * 0.01;
    var travel = ptsDesk * 0.016;
    var ros = travel / spend * 100;
    $$('.rd-pills button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-trade') === t.id ? 'true' : 'false'); });
    var found = $('#rd-found-n');
    if (found) found.textContent = usd(travel) + ' back';
    var sub = $('#rd-found-sub');
    if (sub) sub.textContent = 'a month in travel on ' + t.label.toLowerCase() + ' spend of ' + usd(spend) + ', est.';
    var eq = $('#rd-eq');
    if (!eq) return;
    eq.innerHTML =
      '<div class="rd-h"><b>Desk receipt</b><span>est.</span></div><div class="rd-dash"></div>' +
      step('01', 'Spend already on cards', usd(spend) + ' a month') +
      step('02', 'Points at the cash-back floor, ' + t.floor.toFixed(1) + 'x', fmt(ptsFloor)) +
      step('03', 'Points with the desk, ' + t.routed.toFixed(1) + 'x', fmt(ptsDesk)) +
      step('04', 'Cash-back floor at 1 cent', usd(cashFloor)) +
      step('05', 'Travel value at 1.6 cents', usd(travel)) +
      '<div class="rd-eq-tot"><span>Net return on spend</span><b>' + ros.toFixed(1) + '%</b></div>' +
      '<p class="rd-st">' + esc(t.bills) + '. Points per dollar times cents per point, est. Award space is never guaranteed.</p>';
  }
  function step(n, label, val) {
    return '<div class="rd-eq-step"><i>' + n + '</i><span>' + esc(label) + '</span><b>' + esc(val) + '</b></div>';
  }

  function bindTrades() {
    var host = $('#rd-pills');
    if (!host) return;
    host.innerHTML = DATA.trades.map(function (t, i) {
      return '<button type="button" data-trade="' + t.id + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + esc(t.label) + '</button>';
    }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) paintTrade(b.getAttribute('data-trade'));
    });
    paintTrade(DATA.trades[0].id);
    if (!REDUCE) confetti();
  }

  function confetti() {
    var box = $('#rd-conf');
    if (!box) return;
    var colors = ['#FA1896', '#107B49', '#BB4401', '#7149C9', '#085884'];
    var html = '';
    for (var i = 0; i < 18; i++) {
      html += '<i style="left:' + (6 + (i * 17) % 88) + '%;top:' + ((i * 13) % 30) + '%;background:' + colors[i % colors.length] + ';animation-delay:' + (i * 0.05) + 's"></i>';
    }
    box.innerHTML = html;
  }

  /* Illustrative ledger. Each template keeps destination, cabin, photo and math together. */
  var TEMPLATES = {
    business: [
      {dest:'Paris', photo:'09', cabin:'Business', who:'Agency', trade:'agencies', cash:7200, points:100000, taxes:420, program:'Flying Blue'},
      {dest:'Rome', photo:'22', cabin:'Business', who:'Contractor', trade:'contractors', cash:9800, points:140000, taxes:180, program:'Aeroplan'},
      {dest:'Tokyo', photo:'03', cabin:'Business', who:'Law firm', trade:'law', cash:6400, points:90000, taxes:210, program:'ANA Mileage Club'},
      {dest:'London', photo:'04', cabin:'Business', who:'CPA firm', trade:'cpa', cash:7100, points:95000, taxes:680, program:'Virgin Atlantic'},
      {dest:'Kyoto', photo:'05', cabin:'Business', who:'Restaurant', trade:'restaurants', cash:5200, points:70000, taxes:90, program:'JAL Mileage Bank'}
    ],
    first: [
      {dest:'Tokyo', photo:'17', cabin:'First', who:'Agency', trade:'agencies', cash:16800, points:160000, taxes:80, program:'JAL via American AAdvantage'},
      {dest:'London', photo:'04', cabin:'First', who:'Law firm', trade:'law', cash:14200, points:136000, taxes:740, program:'British Airways'},
      {dest:'Paris', photo:'09', cabin:'First', who:'Medical practice', trade:'medical', cash:15100, points:150000, taxes:390, program:'Air France'}
    ],
    family: [
      {dest:'Hawaii', photo:'24', cabin:'Economy, family of 4', who:'Dental practice', trade:'dental', cash:4800, points:120000, taxes:44, program:'Atmos Rewards'},
      {dest:'London', photo:'04', cabin:'Economy, family of 5', who:'HVAC company', trade:'hvac', cash:6200, points:150000, taxes:310, program:'United MileagePlus'},
      {dest:'Paris', photo:'09', cabin:'Economy, family of 4', who:'CPA firm', trade:'cpa', cash:5400, points:120000, taxes:260, program:'Flying Blue'}
    ],
    hotels: [
      {dest:'Maldives', photo:'21', cabin:'Overwater villa, 5 nights', who:'Agency', trade:'agencies', cash:8900, points:150000, taxes:0, program:'World of Hyatt'},
      {dest:'Santorini', photo:'02', cabin:'Caldera suite, 4 nights', who:'Law firm', trade:'law', cash:4200, points:80000, taxes:0, program:'Hilton Honors'},
      {dest:'Kyoto', photo:'05', cabin:'Garden ryokan, 3 nights', who:'Dental practice', trade:'dental', cash:2700, points:60000, taxes:0, program:'World of Hyatt'},
      {dest:'Bali', photo:'16', cabin:'Pool villa, 5 nights', who:'E-commerce', trade:'ecommerce', cash:3100, points:70000, taxes:0, program:'Hilton Honors'}
    ],
    bonus: [
      {dest:'Paris', photo:'09', cabin:'Business', who:'Agency', trade:'agencies', cash:6800, points:88000, taxes:410, program:'Flying Blue, 20 percent transfer bonus'},
      {dest:'Tokyo', photo:'03', cabin:'Business', who:'CPA firm', trade:'cpa', cash:5900, points:78000, taxes:240, program:'Virgin Atlantic, 30 percent transfer bonus'},
      {dest:'Rome', photo:'22', cabin:'Business', who:'Contractor', trade:'contractors', cash:8400, points:112000, taxes:160, program:'Avios, 30 percent transfer bonus'}
    ],
    stopover: [
      {dest:'Istanbul', photo:'18', cabin:'Economy with stopover', who:'Contractor', trade:'contractors', cash:1680, points:65000, taxes:120, program:'Aeroplan stopover'},
      {dest:'Paris', photo:'09', cabin:'Business open-jaw', who:'Agency', trade:'agencies', cash:6100, points:110000, taxes:380, program:'Flying Blue open-jaw'},
      {dest:'Tokyo', photo:'17', cabin:'Business with stopover', who:'Law firm', trade:'law', cash:7200, points:95000, taxes:140, program:'ANA stopover'}
    ],
    positioning: [
      {dest:'Positano', photo:'07', cabin:'Business via Naples', who:'Law firm', trade:'law', cash:3400, points:40500, taxes:210, program:'Iberia Avios'},
      {dest:'London', photo:'04', cabin:'Business', who:'CPA firm', trade:'cpa', cash:4100, points:50000, taxes:190, program:'Virgin Atlantic'},
      {dest:'Paris', photo:'09', cabin:'Business', who:'Agency', trade:'agencies', cash:3900, points:55000, taxes:230, program:'Flying Blue'}
    ],
    shorthaul: [
      {dest:'Hawaii', photo:'24', cabin:'Economy', who:'Dental practice', trade:'dental', cash:780, points:25000, taxes:12, program:'Atmos Rewards'},
      {dest:'New York', photo:'01', cabin:'Economy', who:'Agency', trade:'agencies', cash:420, points:15000, taxes:11, program:'JetBlue TrueBlue'},
      {dest:'London', photo:'04', cabin:'Economy hop', who:'Law firm', trade:'law', cash:260, points:9000, taxes:48, program:'Avios short haul'}
    ],
    lastminute: [
      {dest:'Tokyo', photo:'03', cabin:'Business', who:'Medical practice', trade:'medical', cash:5100, points:80000, taxes:95, program:'ANA, inside 7 days'},
      {dest:'Paris', photo:'09', cabin:'Business', who:'Agency', trade:'agencies', cash:4700, points:72000, taxes:360, program:'Flying Blue, inside 5 days'},
      {dest:'Rome', photo:'22', cabin:'Business', who:'HVAC company', trade:'hvac', cash:5600, points:88000, taxes:150, program:'Aeroplan, inside 10 days'}
    ],
    team: [
      {dest:'London', photo:'04', cabin:'Business, 2 seats', who:'HVAC company', trade:'hvac', cash:11200, points:150000, taxes:170, program:'Aeroplan'},
      {dest:'London', photo:'04', cabin:'Business, 3 seats', who:'Law firm', trade:'law', cash:18600, points:210000, taxes:980, program:'Virgin Atlantic'},
      {dest:'Tokyo', photo:'17', cabin:'Business, 2 seats', who:'E-commerce', trade:'ecommerce', cash:12800, points:160000, taxes:190, program:'ANA'}
    ],
    cashportal: [
      {dest:'New York', photo:'01', cabin:'Economy, portal', who:'Agency', trade:'agencies', cash:390, points:39000, taxes:0, program:'Capital One portal'},
      {dest:'Hawaii', photo:'24', cabin:'Economy, cash won', who:'Restaurant', trade:'restaurants', cash:640, points:0, taxes:0, program:'Cash fare, points kept'},
      {dest:'London', photo:'04', cabin:'Economy, portal', who:'Trucking company', trade:'trucking', cash:510, points:51000, taxes:0, program:'Chase portal'}
    ]
  };

  function rosOf(e) {
    var floor = (e.points || 0) * 0.01;
    var saved = Math.max(0, (e.cash || 0) - (e.taxes || 0));
    var spend = e.spend || Math.max(e.cash || 0, e.points || 0, 1);
    var ros = spend ? (saved / spend * 100) : 0;
    return {floor: floor, net: saved, saved: saved, ros: ros};
  }

  function savedLabel(e) {
    var cashWin = e.primary === 'cashportal' && !(e.points > 0);
    return usd(e.saved != null ? e.saved : Math.max(0, (e.cash || 0) - (e.taxes || 0))) + (cashWin ? ' saved vs transfer' : ' saved');
  }

  function buildEntries() {
    var published = DATA.published.map(function (e) {
      var m = rosOf({cash: e.cash, points: e.points, taxes: e.taxes, spend: e.spend, fee: 500});
      return {
        id: e.id, kind: 'published', title: e.title, use: e.use, trade: e.trade, tags: e.tags, primary: e.primary,
        cash: e.cash, points: e.points, taxes: e.taxes, spend: e.spend, fee: 500, program: e.program, play: e.play,
        url: e.url, photo: e.photo, dest: e.dest, cabin: e.cabin, floor: m.floor, net: m.net, saved: m.saved, ros: m.ros
      };
    });
    var used = {};
    DATA.tags.forEach(function (t) { used[t.id] = 0; });
    published.forEach(function (e) { used[e.primary] += 1; });
    var out = published.slice();
    DATA.tags.forEach(function (tag) {
      var need = tag.count - used[tag.id];
      var tpls = TEMPLATES[tag.id];
      for (var i = 0; i < need; i++) {
        var tpl = tpls[i % tpls.length];
        var bump = Math.floor(i / tpls.length);
        var cash = tpl.cash + bump * 40;
        var points = tpl.points + bump * 500;
        var taxes = tpl.taxes;
        var spend = Math.max(cash, points, Math.round(points / 2.2), 1);
        var m = rosOf({cash: cash, points: points, taxes: taxes, spend: spend, fee: 500});
        var title = tpl.cabin + ' to ' + tpl.dest;
        var use = tpl.who + ', ' + tpl.cabin.toLowerCase() + ' to ' + tpl.dest;
        out.push({
          id: 'ill-' + tag.id + '-' + i,
          kind: 'illustrative',
          title: title,
          use: use,
          trade: tpl.trade,
          tags: [tag.id],
          primary: tag.id,
          cash: cash,
          points: points,
          taxes: taxes,
          spend: spend,
          fee: 500,
          program: tpl.program,
          play: 'Illustrative desk slip. ' + tpl.who + ' spend routed toward ' + tpl.dest + ' in ' + tpl.cabin.toLowerCase() + '. Cash fare ' + usd(cash) + ', award taxes ' + usd(taxes) + ', est.',
          url: '',
          photo: tpl.photo,
          dest: tpl.dest,
          cabin: tpl.cabin,
          floor: m.floor,
          net: m.net,
          saved: m.saved,
          ros: m.ros
        });
      }
    });
    return out;
  }

  var ENTRIES = [];
  var state = {tag: 'all', q: '', shown: 12};

  function filtered() {
    var q = state.q.trim().toLowerCase();
    return ENTRIES.filter(function (e) {
      if (state.tag !== 'all' && e.primary !== state.tag) return false;
      if (!q) return true;
      var blob = (e.title + ' ' + e.use + ' ' + e.dest + ' ' + e.program).toLowerCase();
      return blob.indexOf(q) >= 0;
    });
  }

  var DEST_PHOTOS = {
    Paris: ['09'], Rome: ['22'], London: ['04'], Kyoto: ['05'], Tokyo: ['03', '17'],
    'New York': ['01'], Hawaii: ['24'], Santorini: ['02'], Positano: ['07', '13'],
    Bali: ['16'], Maldives: ['21', '00', '10', '15'], Istanbul: ['18'], Venice: ['14'],
    Japan: ['03', '05', '17']
  };
  var CITY_PHOTOS = { '01': 'New York', '02': 'Santorini', '03': 'Tokyo', '04': 'London', '05': 'Kyoto', '07': 'Positano', '09': 'Paris', '13': 'Positano', '14': 'Venice', '16': 'Bali', '17': 'Tokyo', '18': 'Istanbul', '21': 'Maldives', '22': 'Rome', '24': 'Hawaii' };
  var GENERIC_PHOTOS = ['06', '08', '11', '12', '19', '20', '23'];

  function photosFor(dest) {
    if (DEST_PHOTOS[dest]) return DEST_PHOTOS[dest].slice();
    return GENERIC_PHOTOS.slice();
  }

  function rotated(list, i) {
    if (!list.length) return list;
    var n = i % list.length;
    return list.slice(n).concat(list.slice(0, n));
  }

  function photoOk(dest, id) {
    var city = CITY_PHOTOS[id];
    return !city || city === dest;
  }

  function assignPhotos(list) {
    var cols = window.innerWidth >= 1100 ? 3 : window.innerWidth >= 760 ? 2 : 1;
    var used = [];
    return list.map(function (e, i) {
      var left = i % cols !== 0 ? used[i - 1] : '';
      var above = i >= cols ? used[i - cols] : '';
      var choices = rotated(photosFor(e.dest).filter(function (id) { return photoOk(e.dest, id); }), i);
      if (e.photo && photoOk(e.dest, e.photo) && choices.indexOf(e.photo) < 0) choices.unshift(e.photo);
      var pick = '';
      for (var n = 0; n < choices.length; n++) {
        if (choices[n] !== left && choices[n] !== above) { pick = choices[n]; break; }
      }
      if (!pick) {
        var extra = GENERIC_PHOTOS.concat(choices);
        for (var g = 0; g < extra.length; g++) {
          if (extra[g] !== left && extra[g] !== above && photoOk(e.dest, extra[g])) { pick = extra[g]; break; }
        }
      }
      if (!pick) pick = choices[0] || GENERIC_PHOTOS[i % GENERIC_PHOTOS.length];
      used[i] = pick;
      var copy = {};
      for (var k in e) copy[k] = e[k];
      copy.photo = pick;
      return copy;
    });
  }

  function cardHtml(e) {
    var img = e.photo ? '<img class="rd-card-photo" src="' + photoUrl(e.photo) + '" alt="Sunlit destination photograph" width="640" height="360" loading="lazy" decoding="async">' : '';
    var stub = e.cabin.split(',')[0];
    var rosTxt = (e.ros < 0.1 && e.saved > 0 ? 0.1 : e.ros).toFixed(1);
    return '<button type="button" class="rd-card" data-id="' + esc(e.id) + '">' +
      '<span class="rd-card-l">' + img +
      '<span class="rd-card-k">' + (e.kind === 'published' ? 'Published Daily Redemption' : 'Illustrative desk slip') + ' · ' + esc(e.dest) + '</span>' +
      '<b>' + esc(e.title) + '</b>' +
      '<span class="rd-card-use">' + esc(e.use) + '</span>' +
      '<span class="rd-saved">' + esc(savedLabel(e)) + '</span>' +
      '<span class="rd-card-n"><span><em>Cash value</em><b>' + usd(e.cash) + '</b></span><span><em>Spend</em><b>' + usd(e.spend) + '</b></span><span><em>Points + tax</em><b>' + fmt(e.points) + ' + ' + usd(e.taxes) + '</b></span><span><em>Net RoS est.</em><b>' + rosTxt + '%</b></span></span>' +
      '</span><span class="rd-card-s"><b>' + esc(stub) + '</b><i aria-hidden="true"></i></span></button>';
  }

  function paintLog() {
    var list = filtered();
    var grid = $('#rd-grid');
    var count = $('#rd-count');
    var more = $('#rd-more');
    var empty = $('#rd-empty');
    if (count) count.textContent = list.length + ' of ' + DATA.quarterlyTotal + ' receipts, est.';
    if (!grid) return;
    var slice = assignPhotos(list.slice(0, state.shown));
    grid.innerHTML = slice.map(cardHtml).join('');
    if (empty) empty.hidden = list.length > 0;
    if (more) more.hidden = state.shown >= list.length;
  }

  function bindLog() {
    ENTRIES = buildEntries();
    var tags = $('#rd-tags');
    if (tags) {
      tags.innerHTML = '<button type="button" data-tag="all" aria-pressed="true">All 824</button>' + DATA.tags.map(function (t) {
        return '<button type="button" data-tag="' + t.id + '" aria-pressed="false">' + esc(t.label) + ' · ' + t.count + '</button>';
      }).join('');
      tags.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        state.tag = b.getAttribute('data-tag');
        state.shown = 12;
        $$('#rd-tags button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        paintLog();
      });
    }
    var q = $('#rd-q');
    if (q) q.addEventListener('input', function () { state.q = q.value; state.shown = 12; paintLog(); });
    var more = $('#rd-more');
    if (more) more.addEventListener('click', function () { state.shown += 12; paintLog(); });
    var grid = $('#rd-grid');
    if (grid) grid.addEventListener('click', function (e) {
      var card = e.target.closest('.rd-card');
      if (card) openDraw(card.getAttribute('data-id'));
    });
    paintLog();
  }

  function openDraw(id) {
    var e = null;
    for (var i = 0; i < ENTRIES.length; i++) if (ENTRIES[i].id === id) e = ENTRIES[i];
    if (!e) return;
    var draw = $('#rd-draw'), scrim = $('#rd-scrim');
    var body = $('#rd-draw-body');
    var story = e.url ? '<a class="story" href="' + esc(e.url) + '">Read the full story on UpNonStop</a>' : '<p class="rd-fine">Illustrative example. Figures are estimates, ready for a live export.</p>';
    body.innerHTML =
      '<p class="chk">' + (e.kind === 'published' ? 'Published story' : 'Illustrative slip') + '</p>' +
      '<h2 id="rd-draw-title">' + esc(e.title) + '</h2>' +
      '<p class="lede">' + esc(e.use) + '. ' + esc(e.play) + '</p>' +
      '<div class="rd-eq"><div class="rd-h"><b>Spend to return</b><span>est.</span></div><div class="rd-dash"></div>' +
      step('01', 'Spend behind the points', usd(e.spend)) +
      step('02', 'Points used', fmt(e.points)) +
      step('03', 'Cash value of the same seats', usd(e.cash)) +
      step('04', '1 cent cash-back floor', usd(e.floor)) +
      step('05', 'Award taxes and fees', usd(e.taxes)) +
      step('06', 'Optional award search', usd(e.fee)) +
      '<div class="rd-eq-tot"><span>Net return on spend</span><b>' + e.ros.toFixed(1) + '%</b></div>' +
      '<p class="rd-st">' + esc(e.program) + '. Net cash kept after taxes, est.</p></div>' + story;
    draw.classList.add('on');
    scrim.classList.add('on');
    draw.hidden = false;
    scrim.hidden = false;
    $('#rd-draw-x').focus();
  }
  function closeDraw() {
    var draw = $('#rd-draw'), scrim = $('#rd-scrim');
    if (!draw) return;
    draw.classList.remove('on');
    scrim.classList.remove('on');
    draw.hidden = true;
    scrim.hidden = true;
  }
  function bindDraw() {
    var x = $('#rd-draw-x'), scrim = $('#rd-scrim');
    if (x) x.addEventListener('click', closeDraw);
    if (scrim) scrim.addEventListener('click', closeDraw);
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDraw(); });
  }

  fillSpend();
  bindTear();
  bindTrades();
  bindLog();
  bindDraw();
})();
