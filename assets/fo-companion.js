/* First Officer Brain Companion — Phase 1 audited answers + Phase 2 live free-text with local fallback */
(function () {
  "use strict";

  var ENDPOINT_DEFAULT = "https://cuzuzzbezswvejnoskum.supabase.co/functions/v1/fo-web-companion";
  var TIMEOUT_DEFAULT = 3500;
  var DESKTOP_MQ = "(min-width: 960px)";
  var COMPANION_ALLOW_BANK_NAMES = false;
  var HYATT_TRANSFER_NOTE = "Some bank points move to World of Hyatt. The rate can depend on the card, so check it before you move anything.";
  var DISCLOSURE = "Answers are automated. Typed questions are sent to be answered.";
  var COMPLIANCE_COPY = "Before we start, a quick note: I'm an automated educational tool from First Officer by UpNonStop, not financial, credit, tax, or legal advice, and independent of any bank, airline, or hotel program. Figures are estimates, rules and award space can change with no guarantees, and please keep card numbers, passwords, and personal account details out of chat.";
  var COMPLIANCE_COPY_MOBILE = "Before we start: I'm an automated educational tool from First Officer, not financial, credit, tax, or legal advice, independent of banks, airlines, and hotels, with no guarantees.";
  var COMPLIANCE_COPY_MOBILE_MORE = "Figures are estimates, rules and award space can shift, and please keep card numbers, passwords, and account details out of chat.";

  var ICONS = {
    calc: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="15" x2="8.01" y2="15"/><line x1="12" y1="15" x2="12.01" y2="15"/><line x1="16" y1="15" x2="16.01" y2="15"/></svg>',
    desk: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    pricing: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    call: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    shield: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    book: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    chev: '<svg class="foc-prompt-chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    minus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>'
  };

  var manifest = null;
  var page = null;
  var pagePath = "";
  var CORNER_KEY = "fo-companion-corner";
  var HIDDEN_KEY = "fo-companion-icon";
  var CORNERS = { br: 1, bl: 1, tr: 1, tl: 1 };
  var DRAG_THRESHOLD = 6;
  var state = {
    open: false,
    turns: [],
    busy: false,
    scrollCtx: null,
    section: "",
    askSeq: 0,
    corner: "br",
    complianceOpen: false
  };
  var dragCtl = {
    active: false,
    moved: false,
    suppressClick: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    origLeft: 0,
    origTop: 0,
    grabDX: 0,
    grabDY: 0,
    dockDX: 0,
    dockDY: 0
  };
  var whisperCtl = {
    timer: null,
    hovering: false,
    dismissed: false,
    order: [],
    idx: 0,
    holdMs: 5000,
    gapMs: 2800
  };

  function assetBase() {
    var scripts = document.querySelectorAll('script[src*="fo-companion.js"]');
    var src = scripts.length ? scripts[scripts.length - 1].getAttribute("src") : "assets/fo-companion.js";
    return src.replace(/assets\/fo-companion\.js(?:[?#].*)?$/, "");
  }

  function currentFile() {
    var path = (location.pathname || "/").split("?")[0];
    if (path.indexOf("/legal/") !== -1 || path.indexOf("/vault/") !== -1 || path.indexOf("/auth/") !== -1) {
      return path.replace(/^\//, "");
    }
    var file = path.split("/").pop() || "";
    if (!file || file === "/") return "index.html";
    if (file.indexOf(".") === -1) file += ".html";
    return file;
  }

  function isExcluded(file) {
    if (!manifest) return true;
    var prefixes = manifest.excludePrefixes || [];
    for (var i = 0; i < prefixes.length; i++) {
      if (file.indexOf(prefixes[i]) === 0) return true;
    }
    var list = manifest.exclude || [];
    for (var j = 0; j < list.length; j++) {
      if (file === list[j]) return true;
    }
    return !manifest.pages[file];
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sanitizeAnswer(html) {
    var raw = String(html == null ? "" : html);
    var parts = raw.split(/(<\/?strong>)/i);
    var out = "";
    for (var i = 0; i < parts.length; i++) {
      if (/^<\/?strong>$/i.test(parts[i])) out += parts[i].toLowerCase();
      else out += esc(parts[i]);
    }
    return out.replace(/[→←]/g, "");
  }

  function isDesktop() {
    return window.matchMedia ? window.matchMedia(DESKTOP_MQ).matches : window.innerWidth >= 960;
  }

  function isMobile() {
    return !isDesktop();
  }

  function avatarSrc() {
    return assetBase() + ((manifest && manifest.avatar) || "img/fo-av.png");
  }

  function launcherHtml() {
    return (
      '<div class="foc-launcher-wrap">' +
        '<button type="button" class="foc-launcher" data-foc-open aria-label="Open First Officer Companion">' +
          '<span class="foc-ring-track"></span>' +
          '<span class="foc-ring-spin"></span>' +
          '<span class="foc-av-circle"><img src="' + esc(avatarSrc()) + '" alt="First Officer" width="44" height="44" draggable="false"></span>' +
          '<span class="foc-typing-cap" aria-hidden="true"><span></span><span></span><span></span></span>' +
        "</button>" +
        '<button type="button" class="foc-launcher-dismiss" data-foc-launcher-dismiss aria-label="Hide companion">×</button>' +
      "</div>"
    );
  }

  function activeContext() {
    if (page && page.id === "home" && state.scrollCtx) return state.scrollCtx;
    return { pill: page.contextPill, whisper: page.whisper };
  }

  function whispersDismissed() {
    try { return sessionStorage.getItem("fo-companion-whispers") === "off"; } catch (e) { return false; }
  }

  function markWhispersOff() {
    whisperCtl.dismissed = true;
    try { sessionStorage.setItem("fo-companion-whispers", "off"); } catch (e) {}
  }

  function launcherHidden() {
    try { return sessionStorage.getItem(HIDDEN_KEY) === "off"; } catch (e) { return false; }
  }

  function markLauncherHidden() {
    try { sessionStorage.setItem(HIDDEN_KEY, "off"); } catch (e) {}
  }

  function shuffleList(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function whisperPool() {
    var seen = {};
    var out = [];
    function add(line) {
      var text = String(line || "").replace(/[→←]/g, "").replace(/\s+/g, " ").trim();
      if (!text || seen[text]) return;
      seen[text] = true;
      out.push(text);
    }
    (page && page.whispers ? page.whispers : []).forEach(add);
    if (page && page.whisper) add(page.whisper);
    var ctx = page ? activeContext() : null;
    if (ctx && ctx.whisper) add(ctx.whisper);
    return out.slice(0, 6);
  }

  function currentWhisperText() {
    if (!whisperCtl.order.length) whisperCtl.order = shuffleList(whisperPool());
    if (!whisperCtl.order.length) return (page && page.whisper) || "Ask First Officer";
    return whisperCtl.order[whisperCtl.idx % whisperCtl.order.length];
  }

  function stopWhisperLoop() {
    if (whisperCtl.timer) {
      clearTimeout(whisperCtl.timer);
      whisperCtl.timer = null;
    }
  }

  function setWhisperVisible(on) {
    var bubble = document.querySelector(".foc-whisper");
    var wrap = document.querySelector(".foc-whisper-wrap");
    if (!bubble) return;
    bubble.classList.toggle("is-in", !!on);
    if (wrap) wrap.classList.toggle("is-in", !!on);
    bubble.setAttribute("aria-hidden", on ? "false" : "true");
    if (wrap) wrap.setAttribute("aria-hidden", on ? "false" : "true");
  }

  function paintWhisperText() {
    var el = document.querySelector(".foc-whisper-text");
    if (el) el.textContent = currentWhisperText();
  }

  function scheduleWhisper(fn, ms) {
    stopWhisperLoop();
    whisperCtl.timer = setTimeout(fn, ms);
  }

  function runWhisperCycle() {
    if (state.open || launcherHidden() || whisperCtl.dismissed || whispersDismissed()) {
      stopWhisperLoop();
      setWhisperVisible(false);
      return;
    }
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    paintWhisperText();
    setWhisperVisible(true);
    scheduleWhisper(function fadeOut() {
      if (whisperCtl.hovering) {
        scheduleWhisper(fadeOut, 400);
        return;
      }
      setWhisperVisible(false);
      scheduleWhisper(function nextIn() {
        whisperCtl.idx += 1;
        if (whisperCtl.idx >= whisperCtl.order.length) {
          whisperCtl.order = shuffleList(whisperPool());
          whisperCtl.idx = 0;
        }
        runWhisperCycle();
      }, reduce ? 400 : whisperCtl.gapMs);
    }, reduce ? 5200 : whisperCtl.holdMs);
  }

  function startWhisperLoop() {
    stopWhisperLoop();
    whisperCtl.dismissed = whispersDismissed();
    whisperCtl.hovering = false;
    whisperCtl.order = shuffleList(whisperPool());
    whisperCtl.idx = 0;
    whisperCtl.holdMs = 4500 + Math.round(Math.random() * 1000);
    whisperCtl.gapMs = 2500 + Math.round(Math.random() * 500);
    if (state.open || launcherHidden() || whisperCtl.dismissed) {
      setWhisperVisible(false);
      return;
    }
    scheduleWhisper(runWhisperCycle, 700);
  }

  function readCorner() {
    try {
      var saved = localStorage.getItem(CORNER_KEY);
      if (saved && CORNERS[saved]) return saved;
    } catch (e) {}
    return "br";
  }

  function saveCorner(corner) {
    state.corner = CORNERS[corner] ? corner : "br";
    try { localStorage.setItem(CORNER_KEY, state.corner); } catch (e) {}
  }

  function headerOffset() {
    var raw = getComputedStyle(document.documentElement).getPropertyValue("--foc-header");
    var n = parseFloat(raw);
    return isNaN(n) ? 120 : n;
  }

  function edgePad() {
    return isMobile() ? 12 : 16;
  }

  function bottomPad() {
    var pad = edgePad();
    if (!isMobile()) return pad;
    var raw = getComputedStyle(document.documentElement).getPropertyValue("--foc-mcta-h");
    var cta = parseFloat(raw);
    if (!isNaN(cta) && cta > 8) return Math.max(pad, cta + 12);
    return Math.max(pad, 58);
  }

  function cornerPoint(corner) {
    var pad = edgePad();
    var size = 48;
    var top = headerOffset() + 12;
    var right = window.innerWidth - pad - size / 2;
    var left = pad + size / 2;
    var bottom = window.innerHeight - bottomPad() - size / 2;
    if (corner === "bl") return { x: left, y: bottom };
    if (corner === "tr") return { x: right, y: top + size / 2 };
    if (corner === "tl") return { x: left, y: top + size / 2 };
    return { x: right, y: bottom };
  }

  function nearestCorner(cx, cy) {
    var best = "br";
    var bestD = Infinity;
    ["br", "bl", "tr", "tl"].forEach(function (corner) {
      var p = cornerPoint(corner);
      var d = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy);
      if (d < bestD) {
        bestD = d;
        best = corner;
      }
    });
    return best;
  }

  function applyDockCorner(dock) {
    if (!dock) return;
    dock.setAttribute("data-foc-corner", state.corner || "br");
    dock.classList.remove("is-dragging");
    dock.style.left = "";
    dock.style.top = "";
    dock.style.right = "";
    dock.style.bottom = "";
    var whisperWrap = dock.querySelector(".foc-whisper-wrap");
    if (whisperWrap) whisperWrap.style.display = "";
  }

  function activeDock() {
    return document.querySelector("[data-foc-dock], [data-foc-mob-dock]");
  }

  function resetTopics() {
    state.askSeq += 1;
    state.turns = [];
    state.busy = false;
    state.open = true;
    render(false);
    var body = document.querySelector("[data-foc-body], .foc-mob-body");
    if (body) body.scrollTop = 0;
  }

  function whisperHtml() {
    if (whisperCtl.dismissed || whispersDismissed()) return "";
    return (
      '<div class="foc-whisper-wrap" data-foc-whisper>' +
        '<button type="button" class="foc-whisper" data-foc-open aria-label="Open First Officer Companion">' +
          '<span class="foc-whisper-text">' + esc(currentWhisperText()) + "</span>" +
          '<span class="foc-whisper-tail" aria-hidden="true"></span>' +
        "</button>" +
        '<button type="button" class="foc-whisper-dismiss" data-foc-whisper-dismiss aria-label="Close prompt">×</button>' +
      "</div>"
    );
  }

  function linkOf(item) {
    return (item && item.link) || (manifest.links && manifest.links.calc) || {
      title: "Open the Spend Calculator",
      subtitle: "Estimate missed upside in 20 seconds",
      href: "calculator.html",
      path: "calculator.html",
      icon: "calc",
      cta: "Open"
    };
  }

  function resolveHref(link) {
    var href = (link && (link.href || link.path)) || "calculator.html";
    if (/^https?:/i.test(href)) {
      try {
        var u = new URL(href);
        if (/firstofficer\.upnonstop\.com$/i.test(u.hostname)) return u.pathname.replace(/^\//, "") + u.search + u.hash;
      } catch (e) {}
    }
    return href;
  }

  function findPreloaded(raw) {
    var l = String(raw || "").trim().toLowerCase();
    if (!l || !manifest) return null;
    var lists = [page.questions];
    Object.keys(manifest.pages).forEach(function (k) {
      if (manifest.pages[k] !== page) lists.push(manifest.pages[k].questions || []);
    });
    for (var i = 0; i < lists.length; i++) {
      var qs = lists[i] || [];
      for (var j = 0; j < qs.length; j++) {
        var item = qs[j];
        if ((item.q && item.q.toLowerCase() === l) || (item.shortQ && item.shortQ.toLowerCase() === l)) return item;
        if (item.followUps) {
          for (var f = 0; f < item.followUps.length; f++) {
            if (String(item.followUps[f]).toLowerCase() === l) {
              var nested = findExactQuestion(item.followUps[f]);
              if (nested) return nested;
            }
          }
        }
      }
    }
    return null;
  }

  function findExactQuestion(raw) {
    var l = String(raw || "").trim().toLowerCase();
    var keys = Object.keys(manifest.pages);
    for (var k = 0; k < keys.length; k++) {
      var qs = manifest.pages[keys[k]].questions || [];
      for (var j = 0; j < qs.length; j++) {
        if (qs[j].q.toLowerCase() === l || (qs[j].shortQ && qs[j].shortQ.toLowerCase() === l)) return qs[j];
      }
    }
    return null;
  }

  function parseDollar(str) {
    var m = String(str).match(/\$\s*([\d,]+(?:\.\d+)?)\s*(k|m)?\b/i);
    if (!m) return null;
    var n = parseFloat(m[1].replace(/,/g, ""));
    if (isNaN(n)) return null;
    if (m[2] && m[2].toLowerCase() === "k") n *= 1000;
    if (m[2] && m[2].toLowerCase() === "m") n *= 1000000;
    return n;
  }

  function parsePct(str) {
    var m = String(str).match(/(\d+(?:\.\d+)?)\s*%/);
    return m ? parseFloat(m[1]) : null;
  }

  function fmtMoney(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  function localAnswer(raw) {
    var q = String(raw || "").trim();
    var l = q.toLowerCase();
    var exact = findPreloaded(q);
    if (exact) {
      return {
        q: q,
        answer: exact.answer,
        shortAnswer: exact.shortAnswer || exact.answer,
        link: exact.link,
        followUps: exact.followUps || []
      };
    }

    var links = manifest.links;
    if (/\b(japan|tokyo|kyoto|ana|jal|haneda|narita)\b/.test(l)) {
      return {
        q: q,
        answer: "Japan business class is one of the best transfer sweet spots left. <strong>Virgin Atlantic</strong> for ANA, <strong>Air Canada Aeroplan</strong>, and <strong>British Airways Avios</strong> for Japan Airlines routinely deliver <strong>4¢ to 7¢ per point</strong>, est. Award seats drop either <strong>330 to 355 days out</strong> or inside <strong>14 days</strong>.",
        shortAnswer: "Japan business class shines via <strong>Aeroplan</strong>, <strong>Avios</strong>, and <strong>Virgin Atlantic</strong> at <strong>4¢ to 7¢</strong> per point, est.",
        link: links.book,
        followUps: ["Can we book 4 business seats together?", "What could $50K/mo in spend fly?"]
      };
    }
    if (/\b(dubai|emirates|qatar|qsuite|qsuites|doha|abu dhabi|etihad)\b/.test(l)) {
      return {
        q: q,
        answer: "For the Middle East, <strong>Qatar Airways Qsuites</strong> via Avios is usually the sharpest play. Emirates can look tempting, but heavy surcharges often cut the real point value. Check the current transfer rate before you move anything.",
        shortAnswer: "<strong>Qatar Qsuites</strong> via Avios usually beats Emirates on value because surcharges stay lower.",
        link: links.product,
        followUps: ["Japan business class", "What happens on the 20-min call?"]
      };
    }
    if (/\$\s*0\b|\bno\s+card|\bzero\s+on\s+card|\blow\s+(card|spend)/.test(l)) {
      return {
        q: q,
        answer: "If almost nothing goes on business cards today, <strong>do not pay $550/mo for First Officer yet</strong>. Move fee-free recurring expenses onto a clean 2% business card, and revisit the desk once monthly card spend climbs past <strong>$25K to $40K</strong>.",
        shortAnswer: "At <strong>$0 on cards</strong>, skip $550/mo for now. Start with a clean 2% card until spend passes <strong>$25K to $40K</strong>.",
        link: links.calc,
        followUps: ["When does a 2% card actually win?", "Which contractor expenses earn without fees?"]
      };
    }
    if (/\b(bill|invoice|fee|surcharge|ach|wire|supply house)\b/.test(l) && !/\b(550|500|itinerary)\b/.test(l)) {
      var amt = parseDollar(q);
      var pct = parsePct(q);
      if (amt && pct) {
        var feeCost = amt * (pct / 100);
        var earn2 = amt * 0.02;
        var diff = Math.abs(feeCost - earn2);
        var verdict = pct > 2
          ? "On a <strong>" + fmtMoney(amt) + " bill</strong> at a <strong>" + pct + "% fee</strong>, you would pay <strong>" + fmtMoney(feeCost) + "</strong> vs. <strong>" + fmtMoney(earn2) + "</strong> back on a 2% card. Free ACH wins by <strong>" + fmtMoney(diff) + "</strong> unless a welcome bonus or transfer strategy clears " + pct + "%."
          : "On a <strong>" + fmtMoney(amt) + " bill</strong> at a <strong>" + pct + "% fee</strong>, the fee is <strong>" + fmtMoney(feeCost) + "</strong>. A 2% card breaks even, and a stronger transfer strategy can put you ahead.";
        return {
          q: q,
          answer: verdict,
          shortAnswer: verdict,
          link: links.calc,
          followUps: ["Which contractor expenses earn without fees?", "What happens on the 20-min call?"]
        };
      }
      return {
        q: q,
        answer: "The First Officer rule on vendor fees is simple: <strong>never pay a 3% surcharge on a 2% card</strong>. Keep fee-heavy invoices on free ACH unless you are clearing a high-value welcome bonus or targeting 3.5¢+ transfer redemptions.",
        shortAnswer: "<strong>Never pay a 3% fee on a 2% card.</strong> Keep surcharged bills on free ACH unless the return clearly clears the fee.",
        link: links.calc,
        followUps: ["Should I include payroll in spend?", "Book my Found Money Call"]
      };
    }
    if (/\b(amex|american express|chase|capital one|bilt|wallet|which card|best card|which wallet)\b/.test(l)) {
      var walletAnswer = COMPANION_ALLOW_BANK_NAMES
        ? "A two-card wallet often covers business spend well. " + HYATT_TRANSFER_NOTE
        : "A two-card wallet often covers business spend well. Match each bill to the card that earns most on that merchant, and keep points flexible until a trip is real. " + HYATT_TRANSFER_NOTE;
      return {
        q: q,
        answer: walletAnswer,
        shortAnswer: "Match each bill to the card that earns most on it. " + HYATT_TRANSFER_NOTE,
        link: links.calc,
        followUps: ["Will I need a dozen new credit cards?", "Why is World of Hyatt so hard to beat?"]
      };
    }
    if (/\b(550|500|price|pricing|worth it|cost|break.?even)\b/.test(l)) {
      return {
        q: q,
        answer: "First Officer is <strong>$550/mo flat</strong> for ongoing strategy, card routing, alerts, and desk access, plus an optional <strong>$500 flat</strong> only when we book an award itinerary. Around <strong>$40K+/mo</strong> in business card spend makes the fee straightforward to out-earn, est.",
        shortAnswer: "<strong>$550/mo flat</strong> covers the desk. The optional <strong>$500</strong> applies only per booked award itinerary.",
        link: links.pricing,
        followUps: ["What happens on the 20-min call?", "Test your spend in the Calculator"]
      };
    }
    if (/\b(hotel|hyatt|hilton|ihg|resort|stay|nights)\b/.test(l)) {
      return {
        q: q,
        answer: "<strong>World of Hyatt</strong> remains a strong option for predictable award charts and zero resort fees on award nights. " + HYATT_TRANSFER_NOTE + " Keep bank points flexible until live room space is confirmed.",
        shortAnswer: "<strong>World of Hyatt</strong> leads on predictable charts and zero resort fees on award nights. " + HYATT_TRANSFER_NOTE,
        link: links.product,
        followUps: ["Transfer to Hyatt before checking space?", "How much spend for 5 Category 7 nights?"]
      };
    }
    if (/\b(security|read.?only|bank|password|plaid|touch|safe)\b/.test(l) && manifest.pages["trust.html"]) {
      var t = manifest.pages["trust.html"].questions[0];
      return { q: q, answer: t.answer, shortAnswer: t.shortAnswer, link: t.link, followUps: t.followUps };
    }
    if (/\b(day one|onboard|first week|setup)\b/.test(l) && manifest.pages["day-one.html"]) {
      var d = manifest.pages["day-one.html"].questions[0];
      return { q: q, answer: d.answer, shortAnswer: d.shortAnswer, link: d.link, followUps: d.followUps };
    }
    if (/\b(call|meet|book|20.?min|found money)\b/.test(l) && manifest.pages["pricing.html"]) {
      var c = manifest.pages["pricing.html"].questions[2];
      return { q: q, answer: c.answer, shortAnswer: c.shortAnswer, link: c.link, followUps: c.followUps };
    }
    return {
      q: q,
      answer: "The real answer depends on how much of your monthly spend lands on <strong>business cards without surcharges</strong> and whether you value <strong>business-class flights</strong> or <strong>World of Hyatt stays</strong> more. Run a 20-second estimate in the Calculator, or bring one statement to a free 20-minute call.",
      shortAnswer: "It comes down to fee-free monthly card spend and whether you prefer business-class flights or World of Hyatt stays.",
      link: links.calc,
      followUps: ["What could $50K/mo in spend fly?", "What happens on the 20-min call?"]
    };
  }

  function endpoint() {
    return window.FO_COMPANION_ENDPOINT || (manifest && manifest.endpoint) || ENDPOINT_DEFAULT;
  }

  function liveHost() {
    if (window.FO_COMPANION_FORCE_LIVE === true) return true;
    if (window.FO_COMPANION_FORCE_LIVE === false) return false;
    var host = (location.hostname || "").toLowerCase();
    return host === "firstofficer.upnonstop.com" || /(^|\.)upnonstop\.com$/.test(host);
  }

  function liveDisabled() {
    try { return sessionStorage.getItem("fo-companion-live") === "off"; } catch (e) { return false; }
  }

  function markLiveOff() {
    try { sessionStorage.setItem("fo-companion-live", "off"); } catch (e) {}
  }

  function timeoutMs() {
    return window.FO_COMPANION_TIMEOUT_MS || (manifest && manifest.timeoutMs) || TIMEOUT_DEFAULT;
  }

  function historyPayload() {
    return state.turns.slice(-6).map(function (t) {
      return { q: t.q, answer: String(t.answer || "").replace(/<[^>]+>/g, "") };
    });
  }

  function normalizeRemote(data, question) {
    if (!data || typeof data !== "object") return null;
    var answer = data.answer || data.text || data.message || data.reply;
    if (!answer) return null;
    var link = data.link || (manifest.links && manifest.links.calc);
    if (typeof link === "string") {
      link = {
        title: data.linkTitle || "Open",
        subtitle: data.linkSubtitle || "",
        href: link,
        path: link,
        icon: "desk",
        cta: "Open"
      };
    }
    return {
      q: question,
      answer: String(answer),
      shortAnswer: String(data.shortAnswer || answer),
      link: link,
      followUps: Array.isArray(data.followUps) ? data.followUps.slice(0, 2) : (page.questions || []).slice(0, 2).map(function (x) { return x.shortQ || x.q; })
    };
  }

  function askLive(question) {
    if (!liveHost() || liveDisabled()) {
      return Promise.resolve(localAnswer(question));
    }
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, timeoutMs());
    var body = {
      pagePath: pagePath,
      pageTitle: page.title || document.title,
      section: state.section || "",
      question: question,
      history: historyPayload(),
      surface: isMobile() ? "mobile_web" : "desktop_web"
    };
    return fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error("companion http " + res.status);
      return res.json();
    }).then(function (data) {
      var norm = normalizeRemote(data, question);
      if (!norm) throw new Error("companion empty");
      return norm;
    }).catch(function () {
      markLiveOff();
      return localAnswer(question);
    }).then(function (result) {
      clearTimeout(timer);
      return result;
    });
  }

  function complianceHref() {
    return assetBase() + "disclaimer.html";
  }

  function complianceIconHtml() {
    return '<span class="foc-compliance-ico" aria-hidden="true">' + ICONS.shield + "</span>";
  }

  function complianceNoticeHtml(mobile) {
    var href = esc(complianceHref());
    if (mobile) {
      var open = !!state.complianceOpen;
      return (
        '<aside class="foc-compliance foc-mob-compliance' + (open ? " is-open" : "") + '" data-foc-compliance role="note">' +
          '<div class="foc-compliance-copy">' +
            "<p>" + esc(COMPLIANCE_COPY_MOBILE) +
              ' <button type="button" class="foc-compliance-more" data-foc-compliance-more aria-expanded="' + (open ? "true" : "false") + '">' +
                (open ? "Less" : "Details") +
              "</button>" +
            "</p>" +
            '<div class="foc-mob-compliance-rest">' +
              "<p>" + esc(COMPLIANCE_COPY_MOBILE_MORE) + ' <a href="' + href + '">Important information</a></p>' +
            "</div>" +
          "</div>" +
        "</aside>"
      );
    }
    return (
      '<aside class="foc-compliance" data-foc-compliance role="note">' +
        complianceIconHtml() +
        '<div class="foc-compliance-copy">' +
          "<p>" + esc(COMPLIANCE_COPY) + ' <a href="' + href + '">Important information</a></p>' +
        "</div>" +
      "</aside>"
    );
  }

  function promptButtons(mobile) {
    return (page.questions || []).map(function (item) {
      var label = mobile ? (item.shortQ || item.q) : item.q;
      return (
        '<button type="button" class="' + (mobile ? "foc-mob-prompt-btn" : "foc-prompt-btn") + '" data-foc-qid="' + esc(item.id) + '">' +
          '<span class="' + (mobile ? "foc-mob-prompt-left" : "foc-prompt-left") + '">' +
            '<span class="' + (mobile ? "foc-mob-pdot" : "foc-prompt-dot") + '"></span>' +
            '<span class="' + (mobile ? "foc-mob-ptext" : "foc-prompt-text") + '">' + esc(label) + "</span>" +
          "</span>" +
          ICONS.chev +
        "</button>"
      );
    }).join("");
  }

  function linkCard(item, mobile) {
    var link = linkOf(item);
    var href = resolveHref(link);
    if (mobile) {
      return (
        '<a class="foc-mob-link" href="' + esc(href) + '">' +
          '<span class="foc-mob-link-ico">' + (ICONS[link.icon] || ICONS.calc) + "</span>" +
          '<span class="foc-mob-link-copy">' +
            '<span class="foc-mob-link-title">' + esc(link.title) + "</span>" +
            '<span class="foc-mob-link-sub">' + esc(link.subtitle) + "</span>" +
          "</span>" +
          '<span class="foc-mob-link-pill">' + esc(link.cta || "Open") + "</span>" +
        "</a>"
      );
    }
    return (
      '<a class="foc-link-card" href="' + esc(href) + '">' +
        '<span class="foc-link-icon">' + (ICONS[link.icon] || ICONS.calc) + "</span>" +
        '<span class="foc-link-copy">' +
          '<span class="foc-link-title">' + esc(link.title) + "</span>" +
          '<span class="foc-link-sub">' + esc(link.subtitle) + "</span>" +
        "</span>" +
        '<span class="foc-link-pill">' + esc(link.cta || "Open") + "</span>" +
      "</a>"
    );
  }

  function renderDesktop(scrollBottom) {
    var root = document.getElementById("fo-companion-root");
    if (!root) return;
    document.body.classList.toggle("foc-companion-hidden", launcherHidden());
    if (launcherHidden()) {
      root.innerHTML = "";
      stopWhisperLoop();
      return;
    }
    var ctx = activeContext();
    var dock;
    if (!state.open) {
      dock =
        '<div class="foc-dock" data-foc-dock data-foc-corner="' + esc(state.corner || "br") + '">' +
          '<div class="foc-min-row">' +
            whisperHtml() +
            launcherHtml() +
          "</div>" +
        "</div>";
    } else {
      var bodyHtml;
      if (!state.turns.length) {
        bodyHtml =
          complianceNoticeHtml(false) +
          '<p class="foc-opener">' + esc(page.opener) + "</p>" +
          '<div class="foc-section-label">Popular on this page</div>' +
          '<div class="foc-prompts">' + promptButtons(false) + "</div>";
      } else {
        var turnsHtml = state.turns.map(function (item, idx) {
          return (
            '<div class="foc-turn" data-foc-turn="' + idx + '">' +
              '<div class="foc-asked-wrap"><div class="foc-asked">' + esc(item.q) + "</div></div>" +
              '<p class="foc-answer">' + sanitizeAnswer(item.answer) + "</p>" +
              linkCard(item, false) +
            "</div>"
          );
        }).join("");
        var last = state.turns[state.turns.length - 1];
        var followUps = (last.followUps && last.followUps.length)
          ? last.followUps.slice(0, 2)
          : page.questions.filter(function (x) { return x.q !== last.q; }).slice(0, 2).map(function (x) { return x.shortQ || x.q; });
        var moreHtml = followUps.map(function (fq) {
          return (
            '<button type="button" class="foc-more-btn" data-foc-followup="' + esc(fq) + '">' +
              "<span>" + esc(fq) + "</span>" + ICONS.chev +
            "</button>"
          );
        }).join("");
        bodyHtml = complianceNoticeHtml(false) + turnsHtml +
          (state.busy ? '<p class="foc-status">Checking the desk…</p>' : "") +
          '<div class="foc-more"><div class="foc-section-label" style="margin:0 0 2px;">Keep exploring</div>' + moreHtml + "</div>";
      }
      dock =
        '<div class="foc-dock" data-foc-dock data-foc-corner="' + esc(state.corner || "br") + '">' +
          '<section class="foc-panel" data-advisor-surface aria-label="First Officer Companion">' +
            '<header class="foc-head">' +
              '<div class="foc-head-id">' +
                '<span class="foc-head-avatar"><img src="' + esc(avatarSrc()) + '" alt="" width="34" height="34"></span>' +
                '<div class="foc-head-meta">' +
                  '<span class="foc-head-name">First Officer</span>' +
                  '<span class="foc-ctx-badge" data-foc-ctx><span class="foc-live-dot"></span><span>' + esc(ctx.pill) + "</span></span>" +
                "</div>" +
              "</div>" +
              '<div class="foc-head-actions">' +
                (state.turns.length ? '<button type="button" class="foc-btn-ghost" data-foc-topics>Topics</button>' : "") +
                '<button type="button" class="foc-btn-min" data-foc-close aria-label="Minimize">' + ICONS.minus + "</button>" +
              "</div>" +
            "</header>" +
            '<div class="foc-body" data-foc-body>' + bodyHtml + "</div>" +
            '<div class="foc-composer">' +
              '<form class="foc-form" data-foc-form>' +
                '<input class="foc-input" type="text" data-foc-input placeholder="Ask First Officer anything..." autocomplete="off" maxlength="280" />' +
                '<button type="submit" class="foc-send"' + (state.busy ? " disabled" : "") + ">Ask</button>" +
              "</form>" +
              '<p class="foc-disclosure" data-foc-disclosure>' + esc(DISCLOSURE) + "</p>" +
            "</div>" +
          "</section>" +
        "</div>";
    }
    root.innerHTML = dock;
    bind(root);
    applyDockCorner(root.querySelector("[data-foc-dock]"));
    if (!state.open) startWhisperLoop();
    else stopWhisperLoop();
    if (scrollBottom) {
      var b = root.querySelector("[data-foc-body]");
      if (b) {
        /* Keep the opening compliance notice in view on the first answer. */
        if (state.turns.length <= 1) b.scrollTop = 0;
        else b.scrollTop = b.scrollHeight;
      }
    }
  }

  function renderMobile() {
    var root = document.getElementById("fo-companion-root");
    if (!root) return;
    document.body.classList.toggle("foc-companion-hidden", launcherHidden());
    if (launcherHidden()) {
      root.innerHTML = "";
      stopWhisperLoop();
      syncMobileChrome();
      return;
    }
    var ctx = activeContext();
    var active = state.turns.length ? state.turns[state.turns.length - 1] : null;
    var inner;
    if (!state.open) {
      inner = '<div class="foc-min-row">' + whisperHtml() + launcherHtml() + "</div>";
    } else {
      var bodyHtml;
      if (!active) {
        bodyHtml = complianceNoticeHtml(true) + '<div class="foc-mob-prompts">' + promptButtons(true) + "</div>";
      } else {
        bodyHtml =
          complianceNoticeHtml(true) +
          '<p class="foc-mob-answer">' + sanitizeAnswer(active.shortAnswer || active.answer) + "</p>" +
          linkCard(active, true) +
          (state.busy ? '<p class="foc-status">Checking the desk…</p>' : "");
      }
      inner =
        '<section class="foc-mob-card' + (active ? " is-answer" : "") + '" data-advisor-surface aria-label="First Officer Companion">' +
          '<header class="foc-mob-head">' +
            '<div class="foc-mob-id">' +
              '<span class="foc-mob-av"><img src="' + esc(avatarSrc()) + '" alt="" width="24" height="24"></span>' +
              '<span class="foc-mob-ctx" data-foc-ctx><span class="foc-mob-dot"></span><span>' + esc(ctx.pill) + "</span></span>" +
            "</div>" +
            '<div class="foc-mob-actions">' +
              (active ? '<button type="button" class="foc-mob-back" data-foc-back>Back</button>' : "") +
              (state.turns.length ? '<button type="button" class="foc-mob-back" data-foc-topics>Topics</button>' : "") +
              '<button type="button" class="foc-mob-min" data-foc-close aria-label="Minimize">' + ICONS.minus + "</button>" +
            "</div>" +
          "</header>" +
          '<div class="foc-mob-body">' + bodyHtml + "</div>" +
          '<div class="foc-mob-composer">' +
            '<form class="foc-mob-form" data-foc-form>' +
              '<input class="foc-mob-input" type="text" data-foc-input placeholder="Ask First Officer..." autocomplete="off" maxlength="280" />' +
              '<button type="submit" class="foc-mob-send"' + (state.busy ? " disabled" : "") + ">Ask</button>" +
            "</form>" +
              '<p class="foc-disclosure foc-mob-disclosure" data-foc-disclosure>' + esc(DISCLOSURE) + "</p>" +
          "</div>" +
        "</section>";
    }
    root.innerHTML = '<div class="foc-mob-dock' + (state.open ? " is-open" : " is-min") + '" data-foc-mob-dock data-foc-corner="' + esc(state.corner || "br") + '">' + inner + "</div>";
    bind(root);
    applyDockCorner(root.querySelector("[data-foc-mob-dock]"));
    if (!state.open) startWhisperLoop();
    else stopWhisperLoop();
    syncMobileChrome();
  }

  function render(scrollBottom) {
    if (isDesktop()) renderDesktop(scrollBottom);
    else renderMobile();
  }

  function pushTurn(item, live) {
    state.turns.push(item);
    state.busy = false;
    render(true);
    if (live && typeof gtag === "function") {
      try { gtag("event", "companion_ask", { page_path: location.pathname, transport_type: "beacon" }); } catch (e) {}
    }
  }

  function handleQuestion(raw, fromChip) {
    var q = String(raw || "").trim();
    if (!q || state.busy) return;
    if (fromChip) {
      var exact = findPreloaded(q);
      if (exact) {
        pushTurn({
          q: exact.q,
          answer: exact.answer,
          shortAnswer: exact.shortAnswer || exact.answer,
          link: exact.link,
          followUps: exact.followUps || []
        }, false);
        return;
      }
    }
    var localExact = findPreloaded(q);
    if (localExact && fromChip !== false && findExactQuestion(q)) {
      pushTurn({
        q: q,
        answer: localExact.answer,
        shortAnswer: localExact.shortAnswer || localExact.answer,
        link: localExact.link,
        followUps: localExact.followUps || []
      }, false);
      return;
    }
    state.busy = true;
    state.open = true;
    state.askSeq += 1;
    var seq = state.askSeq;
    render(true);
    askLive(q).then(function (result) {
      if (seq !== state.askSeq) return;
      pushTurn(result, true);
    });
  }

  function bind(root) {
    root.querySelectorAll("[data-foc-open]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        if (e.target && e.target.closest && (e.target.closest("[data-foc-whisper-dismiss]") || e.target.closest("[data-foc-launcher-dismiss]"))) return;
        if (dragCtl.suppressClick) {
          dragCtl.suppressClick = false;
          e.preventDefault();
          return;
        }
        state.open = true;
        stopWhisperLoop();
        render(false);
        var inp = document.querySelector("[data-foc-input]");
        if (inp && isDesktop()) setTimeout(function () { inp.focus(); }, 40);
      });
    });
    var launcher = root.querySelector(".foc-launcher");
    if (launcher) bindLauncherDrag(launcher);
    var whisper = root.querySelector("[data-foc-whisper]");
    if (whisper) {
      whisper.addEventListener("mouseenter", function () { whisperCtl.hovering = true; });
      whisper.addEventListener("mouseleave", function () { whisperCtl.hovering = false; });
      whisper.addEventListener("focusin", function () { whisperCtl.hovering = true; });
      whisper.addEventListener("focusout", function () { whisperCtl.hovering = false; });
    }
    var dismiss = root.querySelector("[data-foc-whisper-dismiss]");
    if (dismiss) {
      dismiss.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
      });
      dismiss.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        markWhispersOff();
        stopWhisperLoop();
        render(false);
      });
    }
    var iconDismiss = root.querySelector("[data-foc-launcher-dismiss]");
    if (iconDismiss) {
      iconDismiss.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
      });
      iconDismiss.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        markLauncherHidden();
        stopWhisperLoop();
        state.open = false;
        render(false);
      });
    }
    var closeBtn = root.querySelector("[data-foc-close]");
    if (closeBtn) closeBtn.addEventListener("click", function () {
      state.open = false;
      render(false);
    });
    var topics = root.querySelector("[data-foc-topics]");
    if (topics) topics.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      resetTopics();
    });
    var back = root.querySelector("[data-foc-back]");
    if (back) back.addEventListener("click", function () {
      state.turns.pop();
      render(false);
    });
    root.querySelectorAll("[data-foc-qid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qid = btn.getAttribute("data-foc-qid");
        var found = (page.questions || []).filter(function (x) { return x.id === qid; })[0];
        if (found) {
          pushTurn({
            q: found.q,
            answer: found.answer,
            shortAnswer: found.shortAnswer || found.answer,
            link: found.link,
            followUps: found.followUps || []
          }, false);
        }
      });
    });
    root.querySelectorAll("[data-foc-followup]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleQuestion(btn.getAttribute("data-foc-followup"), true);
      });
    });
    var form = root.querySelector("[data-foc-form]");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = root.querySelector("[data-foc-input]");
        var val = (inp && inp.value || "").trim();
        if (!val) return;
        if (inp) inp.value = "";
        handleQuestion(val, false);
      });
    }
    var more = root.querySelector("[data-foc-compliance-more]");
    if (more) {
      more.addEventListener("click", function (e) {
        e.preventDefault();
        state.complianceOpen = !state.complianceOpen;
        var note = root.querySelector("[data-foc-compliance]");
        if (note) note.classList.toggle("is-open", state.complianceOpen);
        more.setAttribute("aria-expanded", state.complianceOpen ? "true" : "false");
        more.textContent = state.complianceOpen ? "Less" : "Details";
      });
    }
  }

  function updateHomeScroll() {
    if (!page || page.id !== "home" || !page.sections) return;
    var ids = Object.keys(page.sections);
    var current = "top";
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (!el) continue;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.42) current = ids[i];
    }
    var next = page.sections[current] || null;
    state.section = current === "top" ? "" : current;
    var prev = state.scrollCtx ? state.scrollCtx.pill : null;
    var nextPill = next ? next.pill : page.contextPill;
    if (prev !== nextPill) {
      state.scrollCtx = current === "top" ? null : next;
      var badge = document.querySelector("[data-foc-ctx] span:last-child");
      if (badge) badge.textContent = state.scrollCtx ? state.scrollCtx.pill : page.contextPill;
      if (!state.open) {
        whisperCtl.order = shuffleList(whisperPool());
        whisperCtl.idx = 0;
      }
    }
  }

  function measureHeader() {
    var header = document.getElementById("fo-header");
    var h = 108;
    if (header && header.shadowRoot) {
      var nav = header.shadowRoot.querySelector(".nav");
      var tick = header.shadowRoot.querySelector(".tick");
      var bottom = 0;
      if (nav) bottom = Math.max(bottom, nav.getBoundingClientRect().bottom);
      if (tick) bottom = Math.max(bottom, tick.getBoundingClientRect().bottom);
      if (bottom > 0) h = Math.round(bottom);
    } else if (header) {
      var rect = header.getBoundingClientRect();
      if (rect.bottom > 0) h = Math.round(rect.bottom);
    }
    document.documentElement.style.setProperty("--foc-header", h + 12 + "px");
  }

  function findMobileCta() {
    var light = document.querySelector(".mcta.show, #hdock, .hdock");
    if (light) return light;
    var header = document.getElementById("fo-header");
    if (header && header.shadowRoot) {
      return header.shadowRoot.querySelector(".mcta.show, #hdock, .hdock");
    }
    return null;
  }

  function syncMobileChrome() {
    var mcta = findMobileCta();
    var shown = false;
    var ctaH = 0;
    if (mcta) {
      var cs = window.getComputedStyle(mcta);
      var rect = mcta.getBoundingClientRect();
      shown = cs.display !== "none" && cs.visibility !== "hidden" && rect.height > 8;
      if (shown) ctaH = Math.round(rect.height);
    }
    document.body.classList.toggle("foc-mcta-on", shown);
    document.body.classList.toggle("foc-companion-open", !!state.open && isMobile());
    document.body.classList.toggle("foc-companion-answer", !!state.open && isMobile() && state.turns.length > 0);
    if (shown) {
      document.documentElement.style.setProperty("--foc-mcta-h", Math.max(64, ctaH) + "px");
    } else {
      document.documentElement.style.removeProperty("--foc-mcta-h");
    }
    var dock = document.querySelector("[data-foc-mob-dock]");
    if (!dock || !window.visualViewport) return;
    var kb = Math.max(0, window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop);
    if (kb > 40) dock.style.bottom = (kb + 10) + "px";
    else dock.style.bottom = "";
  }

  function bindLauncherDrag(launcher) {
    function onPointerMove(e) {
      if (!dragCtl.active || e.pointerId !== dragCtl.pointerId) return;
      var dx = e.clientX - dragCtl.startX;
      var dy = e.clientY - dragCtl.startY;
      if (!dragCtl.moved && (dx * dx + dy * dy) < DRAG_THRESHOLD * DRAG_THRESHOLD) return;
      var dock = activeDock();
      if (!dock) return;
      if (!dragCtl.moved) {
        dragCtl.moved = true;
        stopWhisperLoop();
        setWhisperVisible(false);
        var whisperWrap = dock.querySelector(".foc-whisper-wrap");
        if (whisperWrap) whisperWrap.style.display = "none";
        var wrap = launcher.closest(".foc-launcher-wrap") || launcher;
        var wrapRect = wrap.getBoundingClientRect();
        var dockRect = dock.getBoundingClientRect();
        dragCtl.grabDX = e.clientX - wrapRect.left;
        dragCtl.grabDY = e.clientY - wrapRect.top;
        dragCtl.dockDX = wrapRect.left - dockRect.left;
        dragCtl.dockDY = wrapRect.top - dockRect.top;
      }
      dock.classList.add("is-dragging");
      document.body.classList.add("foc-launcher-dragging");
      var nextLeft = e.clientX - dragCtl.grabDX - dragCtl.dockDX;
      var nextTop = e.clientY - dragCtl.grabDY - dragCtl.dockDY;
      var minTop = Math.max(8, headerOffset());
      var minLeft = 8;
      var maxLeft = Math.max(minLeft, window.innerWidth - dock.offsetWidth - 8);
      var maxTop = Math.max(minTop, window.innerHeight - dock.offsetHeight - 8);
      dock.style.left = Math.min(maxLeft, Math.max(minLeft, nextLeft)) + "px";
      dock.style.top = Math.min(maxTop, Math.max(minTop, nextTop)) + "px";
      dock.style.right = "auto";
      dock.style.bottom = "auto";
    }
    function endDrag(e) {
      if (!dragCtl.active || (e && e.pointerId !== dragCtl.pointerId)) return;
      var moved = dragCtl.moved;
      dragCtl.active = false;
      dragCtl.moved = false;
      dragCtl.pointerId = null;
      document.body.classList.remove("foc-launcher-dragging");
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", endDrag);
      document.removeEventListener("pointercancel", endDrag);
      var dock = activeDock();
      if (!dock) return;
      if (!moved) {
        applyDockCorner(dock);
        return;
      }
      dragCtl.suppressClick = true;
      var launcherBox = launcher.getBoundingClientRect();
      saveCorner(nearestCorner(launcherBox.left + launcherBox.width / 2, launcherBox.top + launcherBox.height / 2));
      applyDockCorner(dock);
      startWhisperLoop();
    }
    launcher.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      if (e.target && e.target.closest && e.target.closest("[data-foc-launcher-dismiss]")) return;
      var dock = activeDock();
      if (!dock || state.open) return;
      e.preventDefault();
      dragCtl.active = true;
      dragCtl.moved = false;
      dragCtl.pointerId = e.pointerId;
      dragCtl.startX = e.clientX;
      dragCtl.startY = e.clientY;
      try { launcher.setPointerCapture(e.pointerId); } catch (err) {}
      document.addEventListener("pointermove", onPointerMove);
      document.addEventListener("pointerup", endDrag);
      document.addEventListener("pointercancel", endDrag);
    });
  }

  function mount() {
    if (document.getElementById("fo-companion-root")) return;
    state.corner = readCorner();
    var root = document.createElement("div");
    root.id = "fo-companion-root";
    document.body.appendChild(root);
    if (page.id === "home") document.body.classList.add("foc-home");
    document.body.classList.add("foc-companion-mounted");
    measureHeader();
    render(false);
    window.addEventListener("scroll", function () {
      updateHomeScroll();
      syncMobileChrome();
      measureHeader();
    }, { passive: true });
    window.addEventListener("resize", function () {
      measureHeader();
      render(false);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", syncMobileChrome);
      window.visualViewport.addEventListener("scroll", syncMobileChrome);
    }
    updateHomeScroll();
    syncMobileChrome();

    window.FOCompanion = {
      open: function () {
        try { sessionStorage.removeItem(HIDDEN_KEY); } catch (e) {}
        state.open = true;
        render(false);
      },
      close: function () { state.open = false; render(false); },
      ask: function (q) {
        try { sessionStorage.removeItem(HIDDEN_KEY); } catch (e) {}
        state.open = true;
        handleQuestion(q, false);
      },
      localAnswer: localAnswer,
      page: function () { return pagePath; }
    };
  }

  function loadCss() {
    if (document.getElementById("fo-companion-css")) return;
    var link = document.createElement("link");
    link.id = "fo-companion-css";
    link.rel = "stylesheet";
    link.href = assetBase() + "assets/fo-companion.css";
    document.head.appendChild(link);
  }

  function start() {
    pagePath = currentFile();
    var url = assetBase() + "assets/fo-companion-manifest.json";
    fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("manifest");
      return r.json();
    }).then(function (data) {
      manifest = data;
      if (isExcluded(pagePath)) return;
      page = manifest.pages[pagePath];
      if (!page) return;
      loadCss();
      mount();
    }).catch(function () {
      /* Quiet fail: never break the host page if the companion assets are missing. */
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
