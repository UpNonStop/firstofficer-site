/* First Officer Brain Companion, Phase 1 audited answers + Phase 2 live free-text with local fallback */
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
  /* Short label on the bubble that stands in for the full note once a visitor has been shown it. */
  var NOTE_LABEL = "Educational tool, not financial advice";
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
  /* Shown-once marker. Holds a fingerprint of the note's wording, so new wording shows the full note again. */
  var NOTE_KEY = "fo-companion-note";
  /* This tab only: open or closed, the conversation, a half-typed question. Gone when the tab closes, never sent. */
  var SESSION_KEY = "fo-companion-session";
  var MANIFEST_KEY = "fo-companion-manifest";
  var NOTE_READ_MS = 2000;
  var MAX_TURNS = 20;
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
    noteSeen: false,
    noteShownAt: 0,
    noteOpen: false,
    draft: "",
    pending: "",
    showLast: false,
    scroll: 0,
    arrived: false
  };
  var paintedOpen = false;
  var paintedDesktop = null;
  var leaving = false;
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

  function noteFingerprint() {
    var text = COMPLIANCE_COPY + COMPLIANCE_COPY_MOBILE + COMPLIANCE_COPY_MOBILE_MORE;
    var h = 5381;
    for (var i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  function readNoteSeen() {
    var want = noteFingerprint();
    try { if (localStorage.getItem(NOTE_KEY) === want) return true; } catch (e) {}
    try { if (sessionStorage.getItem(NOTE_KEY) === want) return true; } catch (e) {}
    return false;
  }

  /* The full note counts as shown once it was on screen and the visitor moved on:
     asked something, or closed the box or left the page after a moment to read it. */
  function settleNote(needsTime) {
    if (state.noteSeen || !state.noteShownAt) return;
    if (needsTime && Date.now() - state.noteShownAt < NOTE_READ_MS) return;
    state.noteSeen = true;
    try { localStorage.setItem(NOTE_KEY, noteFingerprint()); } catch (e) {
      try { sessionStorage.setItem(NOTE_KEY, noteFingerprint()); } catch (err) {}
    }
  }

  var ASK_MAX = 1000;
  var PII_REFUSAL = "Please don't send card numbers, account numbers, Social Security numbers, emails, phone numbers, passwords, or codes here. Ask the rewards question without those details.";
  var SECRET_REFUSAL = "Please don't send passwords or codes here. We've removed it from our records. Change that password now to be safe.";

  /* Card numbers, account numbers, SSNs, passwords and similar PII never render or leave this tab in the clear. */
  function scrub(text) {
    return String(text == null ? "" : text)
      .replace(/(?:\d[ -]?){12,19}/g, "[removed]")
      .replace(/\b\d{3}[- ]\d{2}[- ]\d{4}\b/g, "[removed]")
      .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[removed]")
      .replace(/(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/g, "[removed]")
      .replace(/\b(?:account(?: number)?|acct)\b[:\s#-]*\d{6,17}\b/gi, "[removed]")
      .replace(/\b(?:password|passwd|pin|cvv|cvc|otp|one[-\s]?time(?: code)?)\b.*$/gi, "[removed]");
  }

  function hasPii(text) {
    var raw = String(text == null ? "" : text);
    return scrub(raw) !== raw;
  }

  function piiRefusal(text) {
    return /\b(?:password|passwd|pin|cvv|cvc|otp|one[-\s]?time(?: code)?)\b/i.test(String(text || ""))
      ? SECRET_REFUSAL
      : PII_REFUSAL;
  }

  function saveSession() {
    if (!page) return;
    var data = {
      v: 1,
      page: pagePath,
      open: !!state.open,
      draft: scrub(state.draft),
      pending: scrub(state.pending),
      showLast: !!state.showLast,
      scroll: state.scroll || 0,
      turns: state.turns.slice(-MAX_TURNS).map(function (t) {
        return { q: scrub(t.q), answer: scrub(t.answer), shortAnswer: scrub(t.shortAnswer), link: t.link, followUps: t.followUps, page: t.page };
      })
    };
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function loadSession() {
    var data = null;
    try { data = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (e) {}
    if (!data || data.v !== 1) return;
    state.open = !!data.open && !launcherHidden();
    state.turns = (Array.isArray(data.turns) ? data.turns : []).filter(function (t) {
      return t && typeof t.q === "string" && typeof t.answer === "string";
    });
    state.draft = typeof data.draft === "string" ? data.draft : "";
    state.pending = typeof data.pending === "string" ? data.pending : "";
    state.busy = false;
    state.arrived = data.page !== pagePath;
    state.showLast = state.arrived ? false : !!data.showLast;
    state.scroll = state.arrived ? 0 : (Number(data.scroll) || 0);
  }

  /* A question that was still being answered when the page changed is asked again here. */
  function resumePending() {
    var q = state.pending;
    state.pending = "";
    if (q && q.indexOf("[removed]") === -1) handleQuestion(q, false);
  }

  function pageLabel(file) {
    var p = manifest && manifest.pages[file];
    return (p && p.label) || "";
  }

  function lastTurn() {
    return state.turns.length ? state.turns[state.turns.length - 1] : null;
  }

  /* True when the visitor carried a conversation here from another page. */
  function onNewPage() {
    var last = lastTurn();
    return !!last && !!last.page && last.page !== pagePath;
  }

  /* Phones show one thing at a time: this page's prompts, or an answer. */
  function mobileShowsAnswer() {
    return state.busy || (state.turns.length > 0 && (!onNewPage() || state.showLast));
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
      var text = String(line || "").replace(/[→←]/g, "").replace(/[ \t\n\r\f]+/g, " ").replace(/optional \$500/g, "optional\u00a0$500").trim();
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

  function rectsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function rectInView(r) {
    return r.width >= 2 && r.height >= 2 && r.bottom >= 0 && r.top <= window.innerHeight;
  }

  function clipToAncestors(el, rect) {
    var box = { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    var node = el;
    while (node && node !== document.body) {
      var style = window.getComputedStyle(node);
      var clips = style.overflow !== "visible" || style.overflowX !== "visible" || style.overflowY !== "visible";
      if (clips) {
        var cr = node.getBoundingClientRect();
        box.left = Math.max(box.left, cr.left);
        box.right = Math.min(box.right, cr.right);
        box.top = Math.max(box.top, cr.top);
        box.bottom = Math.min(box.bottom, cr.bottom);
      }
      node = node.parentElement;
    }
    box.width = box.right - box.left;
    box.height = box.bottom - box.top;
    return box;
  }

  function nodeHitsRect(box) {
    var root = document.querySelector("main") || document.body;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !String(node.nodeValue).trim()) continue;
      if (node.parentElement && node.parentElement.closest("#fo-companion-root")) continue;
      var parent = node.parentElement;
      var parentBox = parent ? parent.getBoundingClientRect() : null;
      var parentStyle = parent ? window.getComputedStyle(parent) : null;
      if (parentStyle && (parentStyle.visibility === "hidden" || parentStyle.display === "none" || Number(parentStyle.opacity) === 0)) continue;
      if (parentBox && (parentBox.width < 2 || parentBox.height < 2)) continue;
      var range = document.createRange();
      range.selectNodeContents(node);
      var rects = range.getClientRects();
      for (var i = 0; i < rects.length; i++) {
        var textBox = rects[i];
        if (parentBox && (parentStyle.overflow === "hidden" || parentStyle.overflowX === "hidden" || (parentStyle.clip && parentStyle.clip !== "auto"))) {
          var left = Math.max(textBox.left, parentBox.left);
          var right = Math.min(textBox.right, parentBox.right);
          var top = Math.max(textBox.top, parentBox.top);
          var bottom = Math.min(textBox.bottom, parentBox.bottom);
          if (right - left < 2 || bottom - top < 2) continue;
          textBox = { left: left, right: right, top: top, bottom: bottom };
        }
        textBox = clipToAncestors(parent, textBox);
        if (rectInView(textBox) && rectsOverlap(box, textBox)) return true;
      }
    }
    var controls = root.querySelectorAll("input, select, textarea, button, a, img, label.chip, .chip");
    for (var c = 0; c < controls.length; c++) {
      var el = controls[c];
      if (el.closest("#fo-companion-root")) continue;
      var r = clipToAncestors(el, el.getBoundingClientRect());
      if (rectInView(r) && rectsOverlap(box, r)) return true;
    }
    return false;
  }

  function bookingChipsInView() {
    if (isDesktop()) return false;
    var chips = document.querySelectorAll("#cbform .chip");
    for (var i = 0; i < chips.length; i++) {
      if (rectInView(chips[i].getBoundingClientRect())) return true;
    }
    return false;
  }

  function boxHitsBookingChips(box) {
    var chips = document.querySelectorAll("#cbform .chip");
    for (var i = 0; i < chips.length; i++) {
      var r = clipToAncestors(chips[i], chips[i].getBoundingClientRect());
      if (rectInView(r) && rectsOverlap(box, r)) return true;
    }
    return false;
  }

  function whisperHitsContent() {
    if (bookingChipsInView()) return true;
    var bubble = document.querySelector(".foc-whisper");
    if (!bubble) return false;
    var br = bubble.getBoundingClientRect();
    if (br.width < 2 || br.height < 2) return false;
    return nodeHitsRect(br);
  }

  function launcherHitsContent() {
    var launcher = document.querySelector(".foc-launcher");
    if (!launcher) return false;
    var box = launcher.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return false;
    return nodeHitsRect(box) || boxHitsBookingChips(box);
  }

  function openCardHitsChips() {
    var card = document.querySelector(".foc-mob-card");
    if (!card) return false;
    var box = card.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return false;
    return boxHitsBookingChips(box);
  }

  function headerBottom() {
    var header = document.getElementById("fo-header");
    var bottom = 0;
    if (header) {
      var box = header.getBoundingClientRect();
      if (box.bottom > 0 && box.top < 80) bottom = box.bottom;
      if (header.shadowRoot) {
        var nav = header.shadowRoot.querySelector(".nav");
        if (nav) {
          var navBox = nav.getBoundingClientRect();
          if (navBox.bottom > 0 && navBox.top < 80) bottom = Math.max(bottom, navBox.bottom);
        }
      }
    }
    return bottom;
  }

  function topVisibleChip() {
    var top = Infinity;
    var chips = document.querySelectorAll("#cbform .chip");
    for (var i = 0; i < chips.length; i++) {
      var r = chips[i].getBoundingClientRect();
      if (rectInView(r)) top = Math.min(top, r.top);
    }
    return top;
  }

  function setCardMax(px) {
    if (px > 0) document.documentElement.style.setProperty("--foc-card-max", Math.round(px) + "px");
    else document.documentElement.style.removeProperty("--foc-card-max");
  }

  function setLauncherLift(px) {
    document.documentElement.style.setProperty("--foc-launcher-lift", Math.max(0, px) + "px");
  }

  function clearLauncherFromContent() {
    var dock = activeDock();
    var previousTransition = dock ? dock.style.transition : "";
    /* The dock eases bottom over 180ms. Measure the lifted place immediately. */
    if (dock) dock.style.transition = "none";
    document.body.classList.remove("foc-launcher-top");
    document.body.classList.remove("foc-card-shift-top");
    setCardMax(0);
    if (launcherHidden()) {
      setLauncherLift(0);
      document.body.classList.remove("foc-launcher-clear");
      if (dock) dock.style.transition = previousTransition;
      return;
    }
    if (state.open) {
      setLauncherLift(0);
      document.body.classList.remove("foc-launcher-clear");
      if (!isDesktop() && bookingChipsInView()) {
        var head = parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue("--foc-header")) || headerBottom() || 108;
        var chipTop = topVisibleChip();
        var needTop = head + 352;
        /* On a short phone the chips can sit too high for the open card. Move them down so both stay usable. */
        if (chipTop < needTop) {
          window.scrollBy(0, chipTop - needTop);
          chipTop = topVisibleChip();
        }
        var room = chipTop - head - 16;
        /* Keep the open card on screen and above the chips, instead of lifting it off the top. */
        if (room >= 280) {
          document.body.classList.add("foc-card-shift-top");
          setCardMax(Math.min(336, room));
        } else {
          if (dock) void dock.offsetHeight;
          var cardLift = 0;
          var cardMax = Math.max(0, window.innerHeight - head - 180);
          /* head here is the reserved header band, matching the open card's top offset. */
          while (openCardHitsChips() && cardLift < cardMax) {
            cardLift += 24;
            setLauncherLift(cardLift);
            if (dock) void dock.offsetHeight;
            var card = document.querySelector(".foc-mob-card");
            if (card && card.getBoundingClientRect().top < head + 8) {
              setLauncherLift(Math.max(0, cardLift - 24));
              break;
            }
          }
        }
        if (dock) void dock.offsetHeight;
      }
      if (dock) dock.style.transition = "none";
      return;
    }
    setLauncherLift(0);
    if (dock) void dock.offsetHeight;
    var lift = 0;
    var maxLift = bookingChipsInView() ? Math.max(0, window.innerHeight - 140) : Math.round(window.innerHeight * 0.62);
    while (launcherHitsContent() && lift < maxLift) {
      lift += 24;
      setLauncherLift(lift);
      if (dock) void dock.offsetHeight;
    }
    var still = launcherHitsContent();
    if (still && bookingChipsInView()) {
      setLauncherLift(0);
      document.body.classList.add("foc-launcher-top");
      if (dock) void dock.offsetHeight;
      still = launcherHitsContent();
    }
    /* Keep the round button on screen. Hide it only when it would still cover copy. */
    document.body.classList.toggle("foc-launcher-clear", still && !bookingChipsInView());
    if (still && !bookingChipsInView()) setLauncherLift(0);
    /* Leave the dock still, so the lift does not slide across the line it just cleared. */
    if (dock) dock.style.transition = "none";
  }

  function dismissHitsChoice() {
    var btn = document.querySelector(".foc-launcher-dismiss");
    if (!btn || isDesktop()) return false;
    var box = btn.getBoundingClientRect();
    /* A hidden close button still has a box, so the choice can scroll away and bring it back. */
    if (box.width < 2 || box.height < 2) return false;
    var chips = document.querySelectorAll("#cbform .chip");
    for (var i = 0; i < chips.length; i++) {
      var r = chips[i].getBoundingClientRect();
      if (rectInView(r) && rectsOverlap(box, r)) return true;
    }
    return false;
  }

  function syncDismissClearance() {
    document.body.classList.toggle("foc-dismiss-clear", dismissHitsChoice());
  }

  function syncWhisperClearance() {
    clearLauncherFromContent();
    syncDismissClearance();
    if (state.open || launcherHidden() || whisperCtl.dismissed || whispersDismissed()) {
      document.body.classList.remove("foc-whisper-clear");
      return;
    }
    var hide = whisperHitsContent();
    document.body.classList.toggle("foc-whisper-clear", hide);
    /* Hide the bubble while it would cover copy, and show it again when the copy moves away. */
    if (hide) paintWhisperShown(false);
    else if (whisperCtl.shown) paintWhisperShown(true);
  }

  function paintWhisperShown(on) {
    var bubble = document.querySelector(".foc-whisper");
    var wrap = document.querySelector(".foc-whisper-wrap");
    if (!bubble) return;
    if (on && document.body.classList.contains("foc-whisper-clear")) on = false;
    bubble.classList.toggle("is-in", !!on);
    if (wrap) wrap.classList.toggle("is-in", !!on);
    bubble.setAttribute("aria-hidden", on ? "false" : "true");
    if (wrap) wrap.setAttribute("aria-hidden", on ? "false" : "true");
  }

  function setWhisperVisible(on) {
    var bubble = document.querySelector(".foc-whisper");
    var wrap = document.querySelector(".foc-whisper-wrap");
    if (!bubble) return;
    whisperCtl.shown = !!on;
    if (on && document.body.classList.contains("foc-whisper-clear")) on = false;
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
    syncWhisperClearance();
    /* The bubble settles 8px upward as it fades in. Recheck after that move. */
    scheduleWhisper(function recheckClearance() {
      syncWhisperClearance();
      scheduleWhisper(fadeOut, reduce ? 2400 : 4200);
    }, 420);
    function fadeOut() {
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
    }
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
    state.pending = "";
    state.showLast = false;
    state.scroll = 0;
    state.open = true;
    render(false);
    var body = document.querySelector("[data-foc-body], .foc-mob-body");
    if (body) body.scrollTop = 0;
  }

  function whisperHtml() {
    if (whisperCtl.dismissed || whispersDismissed()) return "";
    return (
      '<div class="foc-whisper-wrap" data-foc-whisper>' +
        '<button type="button" class="foc-whisper" data-foc-open>' +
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
    if (/^\s*(?:javascript|data|vbscript):/i.test(href)) return "calculator.html";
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
        answer: "Not yet. At this spend even the high estimate falls short of a year's cost, est. Send a new monthly number when it changes.",
        shortAnswer: "Not yet. At this spend even the high estimate falls short of a year's cost, est. Send a new monthly number when it changes.",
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
        answer: "First Officer is $550/mo flat for ongoing strategy, card routing, alerts, and desk access, plus an optional $500 flat only when we book an award itinerary. From about $17,500 a month on cards, even the low estimate covers the year, est.",
        shortAnswer: "<strong>$550/mo flat</strong> covers the desk. The optional\u00a0<strong>$500</strong> applies only per booked award itinerary.",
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
      return { q: scrub(t.q), answer: scrub(String(t.answer || "").replace(/<[^>]+>/g, "")) };
    });
  }

  function normalizeRemote(data, question) {
    if (!data || typeof data !== "object") return null;
    var answer = data.answer || data.text || data.message || data.reply;
    if (!answer) return null;
    var link = data.linkCard || data.link || (manifest.links && manifest.links.calc);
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
      q: scrub(question),
      answer: String(answer),
      shortAnswer: String(data.shortAnswer || answer),
      link: link,
      followUps: Array.isArray(data.followUps) ? data.followUps.slice(0, 3) : (page.questions || []).slice(0, 2).map(function (x) { return x.shortQ || x.q; })
    };
  }

  function askLive(question) {
    if (!liveHost() || liveDisabled()) {
      return Promise.resolve(localAnswer(question));
    }
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timedOut = false;
    var timer = setTimeout(function () { timedOut = true; if (ctrl) ctrl.abort(); }, timeoutMs());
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
    }).catch(function (err) {
      function fallBack() { markLiveOff(); return localAnswer(question); }
      if (timedOut || !(err instanceof TypeError)) return fallBack();
      /* Leaving the page cancels the request too. Wait a beat: if we are on our way out, the next page asks again. */
      return new Promise(function (resolve) {
        setTimeout(function () { if (!leaving) resolve(fallBack()); }, 600);
      });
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

  function noteBubbleHtml(mobile) {
    if (!state.noteSeen) return "";
    var copy = mobile ? COMPLIANCE_COPY_MOBILE + " " + COMPLIANCE_COPY_MOBILE_MORE : COMPLIANCE_COPY;
    var open = !!state.noteOpen;
    return (
      '<div class="foc-note' + (open ? " is-open" : "") + '" data-foc-note>' +
        '<button type="button" class="foc-note-pill" data-foc-note-toggle aria-expanded="' + (open ? "true" : "false") + '" aria-controls="foc-note-pop">' +
          '<span class="foc-note-ico" aria-hidden="true">' + ICONS.shield + "</span>" +
          "<span>" + esc(NOTE_LABEL) + "</span>" +
          '<span class="foc-note-chev" aria-hidden="true">' + ICONS.chev + "</span>" +
        "</button>" +
        '<div class="foc-note-pop" id="foc-note-pop" data-foc-compliance role="note"' + (open ? "" : " hidden") + ">" +
          "<p>" + esc(copy) + ' <a href="' + esc(complianceHref()) + '">Important information</a></p>' +
          '<button type="button" class="foc-note-x" data-foc-note-close aria-label="Close note">×</button>' +
        "</div>" +
      "</div>"
    );
  }

  function setNoteOpen(on) {
    state.noteOpen = !!on;
    var note = document.querySelector("[data-foc-note]");
    if (!note) return;
    note.classList.toggle("is-open", state.noteOpen);
    note.querySelector("[data-foc-note-toggle]").setAttribute("aria-expanded", state.noteOpen ? "true" : "false");
    note.querySelector(".foc-note-pop").hidden = !state.noteOpen;
  }

  function complianceNoticeHtml(mobile) {
    if (state.noteSeen) return "";
    if (!state.noteShownAt) state.noteShownAt = Date.now();
    var href = esc(complianceHref());
    if (mobile) {
      return (
        '<aside class="foc-compliance foc-mob-compliance is-open" data-foc-compliance role="note">' +
          '<div class="foc-compliance-copy">' +
            "<p>" + esc(COMPLIANCE_COPY_MOBILE) + "</p>" +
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

  function pageDivider(text) {
    return '<div class="foc-divider"><span>' + esc(text) + "</span></div>";
  }

  function pendingHtml() {
    return (
      '<div class="foc-turn" data-foc-pending>' +
        '<div class="foc-asked-wrap"><div class="foc-asked">' + esc(scrub(state.pending)) + "</div></div>" +
        '<p class="foc-status">Checking the desk…</p>' +
      "</div>"
    );
  }

  /* The box only pops in when the visitor opens it. Carried to a new page, or updated in place, it holds still. */
  function motionClass() {
    if (!paintedOpen && !state.arrived) return "";
    return " is-still" + (state.arrived ? " is-arriving" : "");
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
      var pageHtml =
        '<p class="foc-opener">' + esc(page.opener) + "</p>" +
        '<div class="foc-section-label">Popular on this page</div>' +
        '<div class="foc-prompts">' + promptButtons(false) + "</div>";
      if (!state.turns.length && !state.busy) {
        bodyHtml = complianceNoticeHtml(false) + pageHtml;
      } else if (!state.busy && onNewPage() && !state.showLast) {
        /* New page: its own content leads, with the conversation one click away. */
        bodyHtml = complianceNoticeHtml(false) + pageHtml +
          '<button type="button" class="foc-more-btn foc-resume" data-foc-last>' +
            "<span>Continue your chat from " + esc(pageLabel(lastTurn().page)) + "</span>" + ICONS.chev +
          "</button>";
      } else {
        var turnsHtml = state.turns.map(function (item, idx) {
          var before = idx ? state.turns[idx - 1].page : item.page;
          return (
            (idx && item.page !== before ? pageDivider("On " + pageLabel(item.page)) : "") +
            '<div class="foc-turn" data-foc-turn="' + idx + '">' +
              '<div class="foc-asked-wrap"><div class="foc-asked">' + esc(scrub(item.q)) + "</div></div>" +
              '<p class="foc-answer">' + sanitizeAnswer(item.answer) + "</p>" +
              linkCard(item, false) +
            "</div>"
          );
        }).join("");
        var tailHtml;
        if (state.busy) {
          tailHtml = pendingHtml();
        } else if (onNewPage()) {
          tailHtml = '<div class="foc-newpage">' + pageDivider("Now on " + pageLabel(pagePath)) + pageHtml + "</div>";
        } else {
          var last = lastTurn();
          var followUps = (last.followUps && last.followUps.length)
            ? last.followUps.slice(0, 3)
            : page.questions.filter(function (x) { return x.q !== last.q; }).slice(0, 2).map(function (x) { return x.shortQ || x.q; });
          tailHtml = '<div class="foc-more"><div class="foc-section-label" style="margin:0 0 2px;">Keep exploring</div>' +
            followUps.map(function (fq) {
              return (
                '<button type="button" class="foc-more-btn" data-foc-followup="' + esc(fq) + '">' +
                  "<span>" + esc(fq) + "</span>" + ICONS.chev +
                "</button>"
              );
            }).join("") + "</div>";
        }
        bodyHtml = complianceNoticeHtml(false) + turnsHtml + tailHtml;
      }
      dock =
        '<div class="foc-dock" data-foc-dock data-foc-corner="' + esc(state.corner || "br") + '">' +
          '<section class="foc-panel' + motionClass() + '" data-advisor-surface role="dialog" aria-modal="false" aria-label="First Officer Companion">' +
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
            noteBubbleHtml(false) +
            '<div class="foc-body" data-foc-body>' + bodyHtml + "</div>" +
            '<div class="foc-composer">' +
              '<form class="foc-form" data-foc-form>' +
                '<label class="foc-sr" for="foc-input">Ask First Officer a question</label><input id="foc-input" class="foc-input" type="text" data-foc-input placeholder="Ask First Officer anything..." autocomplete="off" maxlength="' + ASK_MAX + '" aria-label="Ask First Officer a question" />' +
                '<button type="submit" class="foc-send"' + (state.busy ? " disabled" : "") + ">Ask</button>" +
              "</form>" +
              '<p class="foc-count" data-foc-count hidden></p>' +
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
    var b = root.querySelector("[data-foc-body]");
    if (!b) return;
    var target = null;
    if (scrollBottom) {
      /* Bring the newest question to the top of the box, unless the full note is still up. */
      target = root.querySelector("[data-foc-pending]") || root.querySelector('[data-foc-turn="' + (state.turns.length - 1) + '"]');
      if (!state.noteSeen && state.turns.length <= 1) target = b.firstChild;
    }
    if (target) b.scrollTop = target.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - 12;
    else b.scrollTop = state.scroll || 0;
    state.scroll = b.scrollTop;
    b.addEventListener("scroll", function () { state.scroll = b.scrollTop; }, { passive: true });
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
    var answerView = mobileShowsAnswer();
    var active = answerView && !state.busy ? lastTurn() : null;
    var inner;
    if (!state.open) {
      inner = '<div class="foc-min-row">' + whisperHtml() + launcherHtml() + "</div>";
    } else {
      var bodyHtml;
      if (state.busy) {
        bodyHtml = complianceNoticeHtml(true) + pendingHtml();
      } else if (!active) {
        bodyHtml =
          complianceNoticeHtml(true) +
          (state.noteSeen ? '<p class="foc-opener foc-mob-opener">' + esc(page.opener) + "</p>" : "") +
          '<div class="foc-mob-prompts">' + promptButtons(true) + "</div>";
      } else {
        var mobileFollowUps = (active.followUps && active.followUps.length)
          ? active.followUps.slice(0, 3)
          : [];
        bodyHtml =
          complianceNoticeHtml(true) +
          '<div class="foc-asked-wrap"><div class="foc-asked">' + esc(scrub(active.q)) + "</div></div>" +
          '<p class="foc-mob-answer">' + sanitizeAnswer(active.shortAnswer || active.answer) + "</p>" +
          linkCard(active, true) +
          (mobileFollowUps.length
            ? '<div class="foc-more foc-mob-more"><div class="foc-section-label" style="margin:0 0 2px;">Keep exploring</div>' +
              mobileFollowUps.map(function (fq) {
                return (
                  '<button type="button" class="foc-more-btn" data-foc-followup="' + esc(fq) + '">' +
                    "<span>" + esc(fq) + "</span>" + ICONS.chev +
                  "</button>"
                );
              }).join("") + "</div>"
            : "");
      }
      inner =
        '<section class="foc-mob-card' + (answerView ? " is-answer" : "") + motionClass() + '" data-advisor-surface role="dialog" aria-modal="false" aria-label="First Officer Companion">' +
          '<header class="foc-mob-head">' +
            '<div class="foc-mob-id">' +
              '<span class="foc-mob-av"><img src="' + esc(avatarSrc()) + '" alt="" width="24" height="24"></span>' +
              '<span class="foc-mob-ctx" data-foc-ctx><span class="foc-mob-dot"></span><span>' + esc(ctx.pill) + "</span></span>" +
            "</div>" +
            '<div class="foc-mob-actions">' +
              (active ? '<button type="button" class="foc-mob-back" data-foc-back>Back</button>' : "") +
              (active ? '<button type="button" class="foc-mob-back" data-foc-topics>Topics</button>' : "") +
              (!answerView && state.turns.length ? '<button type="button" class="foc-mob-back" data-foc-last>Last answer</button>' : "") +
              '<button type="button" class="foc-mob-min" data-foc-close aria-label="Minimize">' + ICONS.minus + "</button>" +
            "</div>" +
          "</header>" +
          noteBubbleHtml(true) +
          '<div class="foc-mob-body">' + bodyHtml + "</div>" +
          '<div class="foc-mob-composer">' +
            '<form class="foc-mob-form" data-foc-form>' +
              '<label class="foc-sr" for="foc-mob-input">Ask First Officer a question</label><input id="foc-mob-input" class="foc-mob-input" type="text" data-foc-input placeholder="Ask First Officer..." autocomplete="off" maxlength="' + ASK_MAX + '" aria-label="Ask First Officer a question" />' +
              '<button type="submit" class="foc-mob-send"' + (state.busy ? " disabled" : "") + ">Ask</button>" +
            "</form>" +
              '<p class="foc-count" data-foc-count hidden></p>' +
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
    var old = document.querySelector("[data-foc-input]");
    var hadFocus = !!old && document.activeElement === old;
    var selStart = hadFocus ? old.selectionStart : 0;
    var selEnd = hadFocus ? old.selectionEnd : 0;
    if (isDesktop()) renderDesktop(scrollBottom);
    else renderMobile();
    paintedOpen = state.open;
    paintedDesktop = isDesktop();
    state.arrived = false;
    var inp = document.querySelector("[data-foc-input]");
    if (inp) {
      inp.value = state.draft;
      if (hadFocus) {
        inp.focus({ preventScroll: true });
        try { inp.setSelectionRange(selStart, selEnd); } catch (e) {}
      }
    }
    saveSession();
  }

  function pushTurn(item, live) {
    item.page = pagePath;
    state.turns.push(item);
    state.busy = false;
    state.pending = "";
    state.showLast = false;
    render(true);
    if (live && typeof gtag === "function") {
      try { gtag("event", "companion_ask", { page_path: location.pathname, transport_type: "beacon" }); } catch (e) {}
    }
  }

  function handleQuestion(raw, fromChip) {
    var original = String(raw || "").trim();
    var q = scrub(original);
    if (!original || state.busy) return;
    settleNote(false);
    state.noteOpen = false;
    if (hasPii(original)) {
      pushTurn({
        q: q,
        answer: piiRefusal(original),
        shortAnswer: piiRefusal(original),
        link: (manifest.links && manifest.links.trust) || (manifest.links && manifest.links.calc),
        followUps: ["How does read-only access work?", "What happens on the 20-min call?"]
      }, false);
      return;
    }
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
    state.pending = q;
    state.open = true;
    state.askSeq += 1;
    var seq = state.askSeq;
    render(true);
    askLive(q).then(function (result) {
      if (seq !== state.askSeq) return;
      pushTurn(result, true);
    });
  }

  function closeBox() {
    settleNote(true);
    state.open = false;
    state.noteOpen = false;
    render(false);
  }

  function closeFromUi() {
    closeBox();
    var launch = document.querySelector(".foc-launcher");
    if (launch) launch.focus({ preventScroll: true });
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
    if (closeBtn) closeBtn.addEventListener("click", closeFromUi);
    var topics = root.querySelector("[data-foc-topics]");
    if (topics) topics.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      resetTopics();
    });
    var back = root.querySelector("[data-foc-back]");
    if (back) back.addEventListener("click", function () {
      if (state.showLast) state.showLast = false;
      else state.turns.pop();
      render(false);
    });
    var lastBtn = root.querySelector("[data-foc-last]");
    if (lastBtn) lastBtn.addEventListener("click", function () {
      state.showLast = true;
      render(true);
    });
    var input = root.querySelector("[data-foc-input]");
    if (input) {
      function paintCount(note) {
        var el = root.querySelector("[data-foc-count]");
        if (!el) return;
        var n = input.value.length;
        if (note) {
          el.hidden = false;
          el.textContent = note;
          el.classList.add("is-limit");
          return;
        }
        if (n < ASK_MAX - 80) {
          el.hidden = true;
          el.textContent = "";
          el.classList.remove("is-limit");
          return;
        }
        el.hidden = false;
        el.classList.toggle("is-limit", n >= ASK_MAX);
        el.textContent = n + " of " + ASK_MAX + " characters";
      }
      input.addEventListener("input", function () {
        state.draft = input.value;
        paintCount("");
        saveSession();
      });
      input.addEventListener("paste", function (e) {
        var paste = "";
        try { paste = (e.clipboardData || window.clipboardData).getData("text") || ""; } catch (err) {}
        var start = input.selectionStart || 0;
        var end = input.selectionEnd || 0;
        var next = input.value.slice(0, start) + paste + input.value.slice(end);
        if (next.length <= ASK_MAX) return;
        e.preventDefault();
        input.value = next.slice(0, ASK_MAX);
        state.draft = input.value;
        paintCount("That message was longer than " + ASK_MAX + " characters, so the extra text was not added.");
        saveSession();
      });
      paintCount("");
    }
    var noteToggle = root.querySelector("[data-foc-note-toggle]");
    if (noteToggle) {
      noteToggle.addEventListener("click", function () { setNoteOpen(!state.noteOpen); });
      root.querySelector("[data-foc-note-close]").addEventListener("click", function () {
        setNoteOpen(false);
        noteToggle.focus({ preventScroll: true });
      });
    }
    root.querySelectorAll("[data-foc-qid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qid = btn.getAttribute("data-foc-qid");
        var found = (page.questions || []).filter(function (x) { return x.id === qid; })[0];
        if (found && !state.busy) {
          settleNote(false);
          state.noteOpen = false;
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
        if (state.busy) return;
        if (inp) inp.value = "";
        state.draft = "";
        handleQuestion(val, false);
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
    document.body.classList.toggle("foc-companion-answer", !!state.open && isMobile() && mobileShowsAnswer());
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

  function isTypingField(el) {
    if (!el || !el.tagName) return false;
    if (/^(TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable) return true;
    return el.tagName === "INPUT" && !/^(checkbox|radio|range|button|submit|reset|color|file|image)$/i.test(el.type || "");
  }

  function bindPageEvents(root) {
    window.addEventListener("pagehide", function () {
      leaving = true;
      if (state.open) settleNote(true);
      saveSession();
    });
    /* Back and forward can bring a page back exactly as it was left. Catch it up with what happened since. */
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      leaving = false;
      state.askSeq += 1;
      state.noteSeen = readNoteSeen();
      state.noteOpen = false;
      loadSession();
      render(false);
      resumePending();
    });
    document.addEventListener("click", function (e) {
      if (!state.noteOpen) return;
      if (e.target && e.target.closest && e.target.closest("[data-foc-note]")) return;
      setNoteOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (state.noteOpen) {
        setNoteOpen(false);
        var pill = document.querySelector("[data-foc-note-toggle]");
        if (pill) pill.focus({ preventScroll: true });
        return;
      }
      if (!state.open) return;
      closeFromUi();
    });
    /* On a phone, step aside while the visitor types in the page's own form, then come back. */
    var asideTimer = null;
    document.addEventListener("focusin", function (e) {
      var el = e.composedPath ? e.composedPath()[0] : e.target;
      if (root.contains(el) || !isTypingField(el)) return;
      clearTimeout(asideTimer);
      document.body.classList.add("foc-companion-aside");
      setWhisperVisible(false);
    });
    document.addEventListener("focusout", function () {
      clearTimeout(asideTimer);
      asideTimer = setTimeout(function () { document.body.classList.remove("foc-companion-aside"); }, 220);
    });
  }

  function mount() {
    if (document.getElementById("fo-companion-root")) return;
    state.corner = readCorner();
    state.noteSeen = readNoteSeen();
    loadSession();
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
      syncWhisperClearance();
    }, { passive: true });
    window.setInterval(syncWhisperClearance, 280);
    window.addEventListener("resize", function () {
      measureHeader();
      /* Rebuild only when crossing between the phone and desktop layouts. A keyboard or address bar sliding in is not a reason to. */
      if (paintedDesktop !== isDesktop()) render(false);
      else syncMobileChrome();
      syncWhisperClearance();
    });
    bindPageEvents(root);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", syncMobileChrome);
      window.visualViewport.addEventListener("scroll", syncMobileChrome);
    }
    updateHomeScroll();
    syncMobileChrome();
    resumePending();

    window.FOCompanion = {
      open: function () {
        try { sessionStorage.removeItem(HIDDEN_KEY); } catch (e) {}
        state.open = true;
        render(false);
      },
      close: closeBox,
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

  function whenStyled(fn) {
    var link = document.getElementById("fo-companion-css");
    var ran = false;
    function go() { if (!ran) { ran = true; fn(); } }
    var ready = false;
    try { ready = !link || !!link.sheet; } catch (e) { ready = true; }
    if (ready) { go(); return; }
    link.addEventListener("load", go);
    link.addEventListener("error", go);
    setTimeout(go, 1500);
  }

  function useManifest(data) {
    manifest = data;
    if (isExcluded(pagePath)) return;
    page = manifest.pages[pagePath];
    if (!page) return;
    loadCss();
    whenStyled(function () {
      if (!document.getElementById("fo-companion-root")) mount();
    });
  }

  function start() {
    pagePath = currentFile();
    var url = assetBase() + "assets/fo-companion-manifest.json";
    /* Pages after the first start from this tab's copy, so an open box is back at once. The file itself is still checked every time. */
    var cached = null;
    try { cached = sessionStorage.getItem(MANIFEST_KEY); } catch (e) {}
    if (cached) {
      try { useManifest(JSON.parse(cached)); } catch (e) { cached = null; }
    }
    fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("manifest");
      return r.text();
    }).then(function (text) {
      if (text === cached) return;
      var data = JSON.parse(text);
      try { sessionStorage.setItem(MANIFEST_KEY, text); } catch (e) {}
      if (!document.getElementById("fo-companion-root")) { useManifest(data); return; }
      manifest = data;
      if (isExcluded(pagePath)) {
        document.getElementById("fo-companion-root").remove();
        document.body.classList.remove("foc-companion-mounted", "foc-companion-open", "foc-companion-answer");
        return;
      }
      page = manifest.pages[pagePath];
      render(false);
    }).catch(function () {
      /* Quiet fail: never break the host page if the companion assets are missing. */
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
