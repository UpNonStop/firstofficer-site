/* Founder redemptions draft. Tear the bill, spend pace, map, logbook. Nothing is stored or sent. */
(function () {
  "use strict";
  var D = document, W = window;
  var DATA = W.FO_REDEMPTIONS;
  if (!DATA) return;
  var SPENDS = [25000, 35000, 50000, 75000, 100000, 150000, 200000];

  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function usd(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  var H = DATA.hero;
  function weeksFor(spend) {
    var pts = spend * H.earnRate;
    var weeks = H.miles / pts * (52 / 12);
    return Math.max(0.5, Math.round(weeks * 10) / 10);
  }

  function fillSpend() {
    var sel = $("#rd-spend");
    if (!sel) return;
    sel.innerHTML = SPENDS.map(function (n) {
      var lab = n >= 1000 ? "$" + (n / 1000) + "K" : usd(n);
      return '<option value="' + n + '"' + (n === 75000 ? " selected" : "") + ">" + lab + "</option>";
    }).join("");
    function paint() {
      var spend = +sel.value;
      var w = weeksFor(spend);
      var el = $("#rd-weeks");
      if (el) el.innerHTML = "At <b>" + usd(spend) + "</b> a month, and <b>" + H.earnRate + "</b> point per dollar, those <b>" + fmt(H.miles) + "</b> miles are about <b>" + w + "</b> weeks of bills you already pay, est. Nothing you pick is stored or sent.";
    }
    sel.addEventListener("change", paint);
    paint();
  }

  function tear() {
    var stage = $("#rd-stage");
    if (!stage || stage.classList.contains("is-torn")) return;
    stage.classList.add("is-torn");
    stage.style.setProperty("--tear", "0px");
    var pass = stage.querySelector(".rd-pass");
    if (pass) { pass.style.position = "relative"; pass.style.opacity = "1"; pass.style.pointerEvents = "auto"; }
    var bill = $("#rd-bill");
    if (bill) bill.setAttribute("aria-hidden", "true");
    var live = $("#rd-live");
    if (live) live.textContent = "Award ticket revealed. Founder trip, stand-in figures, est.";
    var hint = $("#rd-hint");
    if (hint) hint.hidden = true;
  }

  function bindTear() {
    var stage = $("#rd-stage"), bill = $("#rd-bill"), tab = $("#rd-tear");
    if (!stage || !bill) return;
    var startY = 0, dragging = false;
    function down(e) {
      if (stage.classList.contains("is-torn")) return;
      dragging = true;
      startY = (e.touches ? e.touches[0].clientY : e.clientY);
      bill.setPointerCapture && e.pointerId != null && bill.setPointerCapture(e.pointerId);
    }
    function move(e) {
      if (!dragging || stage.classList.contains("is-torn")) return;
      var y = (e.touches ? e.touches[0].clientY : e.clientY);
      var dy = Math.max(0, y - startY);
      stage.style.setProperty("--tear", dy + "px");
      if (dy > 72) { dragging = false; tear(); }
    }
    function up() {
      if (!dragging) return;
      dragging = false;
      var dy = parseFloat(stage.style.getPropertyValue("--tear")) || 0;
      if (dy > 72) tear();
      else stage.style.setProperty("--tear", "0px");
    }
    bill.addEventListener("pointerdown", function (e) {
      if (e.target.closest && e.target.closest("#rd-tear")) return;
      down(e);
    });
    bill.addEventListener("pointermove", move);
    bill.addEventListener("pointerup", up);
    bill.addEventListener("pointercancel", up);
    if (tab) tab.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); tear(); });
    bill.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tear(); }
    });
  }

  function project(ll) {
    var x = (ll[1] + 180) / 360 * 1000;
    var y = (90 - ll[0]) / 180 * 500;
    return [x, y];
  }

  function inPoly(lon, lat, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      var hit = ((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-6) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function landDots() {
    /* Coarse continent outlines, enough for a light dotted map. */
    var lands = [
      [[-168, 71], [-140, 70], [-125, 55], [-124, 48], [-123, 38], [-117, 32], [-110, 24], [-97, 16], [-90, 14], [-83, 9], [-80, 8], [-81, 25], [-80, 32], [-75, 35], [-70, 42], [-67, 45], [-60, 47], [-56, 52], [-64, 60], [-78, 62], [-88, 64], [-95, 69], [-120, 74], [-156, 71]],
      [[-80, 12], [-77, 8], [-75, 10], [-70, 12], [-67, 10], [-62, 8], [-60, 5], [-50, 0], [-48, -5], [-35, -6], [-35, -8], [-39, -15], [-48, -25], [-53, -33], [-58, -38], [-65, -55], [-68, -55], [-74, -50], [-75, -45], [-72, -40], [-71, -30], [-71, -18], [-77, -12], [-79, -2], [-80, 8]],
      [[-10, 36], [-9, 42], [-8, 43], [-1, 43], [3, 42], [3, 40], [-5, 36], [10, 37], [12, 42], [14, 41], [16, 39], [18, 40], [20, 39], [24, 38], [26, 41], [28, 41], [29, 41], [28, 36], [36, 36], [36, 42], [28, 45], [24, 45], [22, 40], [19, 42], [14, 45], [12, 44], [8, 44], [3, 43], [0, 49], [-2, 51], [-5, 50], [-5, 58], [-2, 58], [5, 62], [10, 64], [12, 66], [16, 69], [25, 71], [28, 70], [30, 70], [28, 65], [24, 60], [22, 57], [14, 55], [12, 54], [8, 54], [8, 57], [10, 58], [5, 59], [8, 63], [5, 62], [-5, 58], [-8, 55], [-6, 52], [-10, 52], [-10, 36]],
      [[-17, 21], [-16, 15], [-16, 12], [-10, 6], [-5, 5], [5, 4], [9, 4], [10, 2], [9, -1], [12, -5], [13, -12], [12, -17], [14, -22], [18, -34], [20, -35], [26, -34], [32, -29], [35, -24], [40, -15], [43, -12], [51, -12], [43, -2], [41, 2], [43, 11], [51, 12], [43, 12], [39, 15], [32, 31], [25, 32], [20, 32], [10, 33], [10, 37], [3, 36], [-2, 35], [-6, 35], [-10, 31], [-13, 28], [-17, 21]],
      [[28, 41], [32, 36], [35, 33], [36, 30], [43, 13], [48, 14], [52, 17], [56, 26], [59, 25], [57, 22], [60, 25], [62, 25], [66, 25], [70, 22], [73, 20], [77, 8], [80, 10], [80, 15], [77, 8], [80, 6], [88, 21], [92, 21], [97, 16], [98, 8], [100, 6], [102, 2], [104, 1], [109, 1], [109, 7], [105, 10], [109, 13], [109, 20], [106, 20], [108, 14], [109, 11], [120, 15], [122, 18], [120, 23], [122, 30], [122, 37], [126, 35], [128, 35], [129, 37], [132, 43], [135, 45], [140, 46], [142, 47], [142, 50], [140, 54], [135, 54], [142, 59], [156, 62], [163, 66], [170, 70], [180, 69], [180, 65], [170, 60], [162, 58], [160, 55], [156, 51], [142, 46], [135, 35], [128, 35], [126, 33], [122, 30], [120, 22], [110, 20], [108, 16], [105, 10], [100, 7], [98, 8], [97, 16], [94, 16], [92, 21], [88, 22], [80, 15], [77, 8], [73, 16], [70, 21], [66, 25], [62, 25], [57, 27], [56, 26], [52, 27], [48, 30], [44, 38], [40, 37], [36, 36], [32, 36], [28, 41]],
      [[113, -22], [114, -28], [115, -34], [118, -35], [123, -34], [129, -32], [136, -35], [140, -38], [145, -38], [150, -37], [153, -32], [153, -28], [146, -19], [145, -15], [142, -11], [136, -12], [132, -12], [129, -14], [125, -14], [122, -18], [114, -22]],
      [[166, -46], [168, -46], [174, -41], [178, -38], [178, -37], [175, -37], [174, -41], [167, -46]],
      [[-180, -72], [-120, -74], [-60, -72], [0, -70], [60, -72], [120, -74], [180, -72], [180, -78], [-180, -78]]
    ];
    var html = "";
    for (var y = 10; y < 490; y += 8) {
      for (var x = 8; x < 992; x += 8) {
        var lon = x / 1000 * 360 - 180;
        var lat = 90 - y / 500 * 180;
        for (var i = 0; i < lands.length; i++) {
          if (inPoly(lon, lat, lands[i])) {
            html += '<circle class="land" cx="' + x + '" cy="' + y + '" r="1.55"/>';
            break;
          }
        }
      }
    }
    return html;
  }

  function arcPath(a, b, c) {
    var p1 = project(a), p2 = project(b);
    var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 - 40;
    if (c) {
      var pv = project(c);
      return "M" + p1[0] + " " + p1[1] + " Q" + pv[0] + " " + pv[1] + " " + p2[0] + " " + p2[1];
    }
    return "M" + p1[0] + " " + p1[1] + " Q" + mx + " " + my + " " + p2[0] + " " + p2[1];
  }

  function paintMap() {
    var svg = $("#rd-map");
    if (!svg) return;
    var html = landDots();
    DATA.flights.forEach(function (f) {
      html += '<path class="arc" data-n="' + f.n + '" d="' + arcPath(f.fromLL, f.toLL, f.viaLL) + '"/>';
      var a = project(f.fromLL), b = project(f.toLL);
      html += '<text class="num" x="' + (a[0] + 4) + '" y="' + (a[1] - 6) + '">' + f.n + "</text>";
    });
    DATA.stays.forEach(function (s) {
      var p = project(s.ll);
      html += '<circle class="pin" data-n="' + s.n + '" cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>';
      html += '<text class="num" x="' + (p[0] + 8) + '" y="' + (p[1] - 6) + '">' + s.n + "</text>";
    });
    svg.innerHTML = html;
  }

  function routeText(f) {
    return f.from + " to " + f.to + (f.via ? ", via " + f.via : ", nonstop");
  }

  function paintLog() {
    var body = $("#rd-log-body");
    var cards = $("#rd-cards");
    if (body) {
      body.innerHTML = DATA.flights.map(function (f) {
        return '<tr data-n="' + f.n + '" tabindex="0">' +
          '<td class="n">' + f.n + "</td>" +
          "<td>" + esc(f.when) + '<span class="rd-chip">Stand-in</span></td>' +
          "<td>" + esc(routeText(f)) + "</td>" +
          "<td>" + esc(f.airline) + (f.cabin ? ", " + esc(f.cabin) : "") + "</td>" +
          "<td>" + f.seats + "</td>" +
          "<td>" + fmt(f.points) + " " + esc(f.unit) + "<br>" + esc(f.program) + "</td>" +
          "<td>" + esc(f.taxes) + "</td>" +
          "</tr>";
      }).join("");
    }
    if (cards) {
      cards.innerHTML = DATA.flights.map(function (f) {
        return '<button type="button" class="rd-fcard" data-n="' + f.n + '">' +
          '<span class="n">Flight ' + f.n + " · Stand-in · " + esc(f.when) + "</span>" +
          "<b>" + esc(routeText(f)) + "</b>" +
          "<span>" + esc(f.airline) + (f.cabin ? ", " + esc(f.cabin) : "") + ", " + f.seats + " seats</span>" +
          "<span>" + fmt(f.points) + " " + esc(f.unit) + " on " + esc(f.program) + ", taxes " + esc(f.taxes) + "</span>" +
          (f.cashChecked ? "<span>Cash price checked on this trip only. The full sum is on the torn bill.</span>" : "<span>No cash value on this entry.</span>") +
          "</button>";
      }).join("");
    }
  }

  function paintKeys() {
    var host = $("#rd-keys");
    if (!host) return;
    host.innerHTML = DATA.stays.map(function (s) {
      return '<button type="button" class="rd-key" data-n="' + s.n + '">' +
        '<span class="k">Stay ' + s.n + " · Stand-in · " + esc(s.when) + "</span>" +
        "<b>" + esc(s.hotel) + "</b>" +
        "<p>" + esc(s.place) + ", " + s.nights + " nights, " + fmt(s.points) + " points for the stay" +
        (s.extra ? ". " + esc(s.extra) : "") + ".</p></button>";
    }).join("");
  }

  function paintLessons() {
    var host = $("#rd-lessons");
    if (!host) return;
    var flights = DATA.flights.slice().sort(function (a, b) { return a.points - b.points; });
    var low = flights[0], high = flights[flights.length - 1];
    var taxLow = DATA.flights[5], taxHigh = DATA.flights[3];
    var cheap = DATA.stays[1], dear = DATA.stays[2];
    host.innerHTML =
      '<article class="rd-lesson"><em>Lesson 1</em><b>Distance changes the miles price.</b><p>Stand-in flight ' + low.n + " used " + fmt(low.points) + " " + esc(low.unit) + ". Stand-in flight " + high.n + " used " + fmt(high.points) + " " + esc(high.unit) + ". Same logbook, two different prices.</p></article>" +
      '<article class="rd-lesson"><em>Lesson 2</em><b>Taxes can be the bigger surprise.</b><p>Stand-in flight ' + taxLow.n + " shows taxes of " + esc(taxLow.taxes) + ". Stand-in flight " + taxHigh.n + " shows taxes of " + esc(taxHigh.taxes) + ". The miles are not the whole bill.</p></article>" +
      '<article class="rd-lesson"><em>Lesson 3</em><b>A night in one program can cost three times another.</b><p>Stand-in stay ' + cheap.n + " is " + fmt(cheap.points / cheap.nights) + " points a night. Stand-in stay " + dear.n + " is " + fmt(dear.points / dear.nights) + " points a night.</p></article>";
  }

  function mark(n) {
    $$("[data-n]").forEach(function (el) {
      el.classList.toggle("is-on", el.getAttribute("data-n") === String(n));
    });
  }

  function bindPick() {
    D.addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest("[data-n]");
      if (el) mark(el.getAttribute("data-n"));
    });
    D.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var el = e.target.closest && e.target.closest("tr[data-n]");
      if (!el) return;
      e.preventDefault();
      mark(el.getAttribute("data-n"));
    });
  }

  fillSpend();
  bindTear();
  paintMap();
  paintLog();
  paintKeys();
  paintLessons();
  bindPick();
})();
