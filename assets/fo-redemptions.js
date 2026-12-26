(function(){
  var D = window.FO_REDEMPTIONS;
  if(!D) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce) document.documentElement.classList.add("fo-still");

  function $(id){ return document.getElementById(id); }
  function money(n){
    var v = Math.round(Number(n)||0);
    return "$" + v.toLocaleString("en-US");
  }
  function money2(n){
    return "$" + (Number(n)||0).toLocaleString("en-US",{minimumFractionDigits:0,maximumFractionDigits:0});
  }
  function pts(n){ return Math.round(Number(n)||0).toLocaleString("en-US"); }

  /* Hero tear */
  var stage = $("tear-stage");
  var bill = $("cash-bill");
  var tab = $("tear-tab");
  var torn = false;
  var tear = 0;
  function setTear(v, instant){
    tear = Math.max(0, Math.min(1, v));
    stage.style.setProperty("--tear", String(tear));
    if(tear >= 0.92){
      torn = true;
      tear = 1;
      stage.style.setProperty("--tear", "1");
      bill.classList.add("gone");
      stage.classList.add("torn");
      tab.setAttribute("aria-pressed", "true");
      tab.textContent = "Bill opened";
      $("tear-status").textContent = "The cash bill is open. The award ticket is underneath.";
    } else {
      torn = false;
      bill.classList.remove("gone");
      stage.classList.remove("torn");
      tab.setAttribute("aria-pressed", "false");
      tab.textContent = "Tear the bill";
    }
    if(instant || reduce) bill.style.transition = "none";
  }
  function tearOpen(){ setTear(1, true); }
  tab.addEventListener("click", function(){ if(!torn) tearOpen(); });
  tab.addEventListener("keydown", function(e){
    if(e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowRight"){
      e.preventDefault(); tearOpen();
    }
    if(e.key === "Home" || e.key === "Escape"){ e.preventDefault(); setTear(0, true); }
  });
  var dragging = false, startY = 0, startTear = 0;
  function ptrY(e){ return e.touches ? e.touches[0].clientY : e.clientY; }
  function onDown(e){
    if(reduce){ tearOpen(); return; }
    dragging = true;
    startY = ptrY(e);
    startTear = tear;
    tab.setPointerCapture && e.pointerId != null && tab.setPointerCapture(e.pointerId);
  }
  function onMove(e){
    if(!dragging) return;
    var dy = ptrY(e) - startY;
    setTear(startTear + dy / 220);
    e.preventDefault();
  }
  function onUp(){
    if(!dragging) return;
    dragging = false;
    if(tear > 0.45) tearOpen(); else setTear(0);
  }
  tab.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  tab.addEventListener("touchstart", onDown, {passive:true});
  window.addEventListener("touchmove", onMove, {passive:false});
  window.addEventListener("touchend", onUp);

  /* Spend slider, local only */
  var spendEl = $("spend");
  var spendOut = $("spend-out");
  var weeksEl = $("weeks-copy");
  function weeksFor(spend, earn, miles){
    var perMonth = spend * earn;
    if(perMonth <= 0) return 0;
    return (miles / perMonth) * 4.345;
  }
  function renderSpend(){
    var spend = Number(spendEl.value);
    spendOut.textContent = money(spend);
    var miles = D.hero.miles; /* STAND-IN: swap with real trip figures */
    var w1 = weeksFor(spend, D.hero.floorEarn, miles);
    var w2 = weeksFor(spend, D.hero.routedEarn, miles);
    weeksEl.textContent = "At " + money(spend) + " a month (1x floor vs 2.3x routed), " + pts(miles) + " miles takes about " + w1.toFixed(1) + " weeks on the floor, or " + w2.toFixed(1) + " weeks routed, of bills you already pay, est.";
    state.spend = spend;
    renderBridge();
    if(state.openId) fillDrawer(state.openId);
  }
  spendEl.addEventListener("input", renderSpend);

  /* Return on Spend bridge */
  var state = { spend: 75000, trade: "contractors", tag: "", q: "", sort: "ros", page: 1, per: 12, openId: null };
  var tradeBox = $("trade-chips");
  D.trades.forEach(function(t){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.dataset.trade = t.id;
    b.setAttribute("aria-pressed", t.id === state.trade ? "true" : "false");
    b.textContent = t.label;
    b.addEventListener("click", function(){
      state.trade = t.id;
      spendEl.value = String(t.spend);
      Array.prototype.forEach.call(tradeBox.querySelectorAll(".chip"), function(c){
        c.setAttribute("aria-pressed", c.dataset.trade === t.id ? "true" : "false");
      });
      renderSpend();
    });
    tradeBox.appendChild(b);
  });

  function tradeById(id){
    for(var i=0;i<D.trades.length;i++) if(D.trades[i].id===id) return D.trades[i];
    return D.trades[0];
  }
  function renderBridge(){
    var t = tradeById(state.trade);
    var spend = state.spend;
    var year = spend * 12;
    var floorPts = year * t.floor;
    var routedPts = year * t.routed;
    var floorVal = floorPts * 0.01;
    var routedCpp = 0.045; /* illustrative premium redemption, est. */
    var routedVal = routedPts * routedCpp;
    var fee = D.awardFee;
    var net = Math.max(0, routedVal - fee);
    var floorRos = (floorVal / year) * 100;
    var deskRos = (net / year) * 100;
    $("bridge-trade").textContent = t.label;
    $("bridge-bills").textContent = t.bills;
    $("floor-spend").textContent = money(year);
    $("floor-pts").textContent = pts(floorPts);
    $("floor-val").textContent = money(floorVal);
    $("floor-ros").textContent = floorRos.toFixed(1) + "%";
    $("desk-spend").textContent = money(year);
    $("desk-pts").textContent = pts(routedPts);
    $("desk-val").textContent = money(routedVal);
    $("desk-fee").textContent = money(fee);
    $("desk-net").textContent = money(net);
    $("desk-ros").textContent = deskRos.toFixed(1) + "%";
    $("desk-cpp").textContent = (deskRos).toFixed(1) + " cents per $1, est.";
    var max = Math.max(floorVal, net, 1);
    $("floor-bar").style.setProperty("--w", Math.max(8, (floorVal/max)*100) + "%");
    $("desk-bar").style.setProperty("--w", Math.max(8, (net/max)*100) + "%");
  }

  /* Tags */
  var tagBox = $("tag-chips");
  var allChip = document.createElement("button");
  allChip.type = "button";
  allChip.className = "chip";
  allChip.dataset.tag = "";
  allChip.setAttribute("aria-pressed", "true");
  allChip.innerHTML = "All receipts <small>824</small>";
  allChip.addEventListener("click", function(){ state.tag = ""; state.page = 1; syncTags(); renderLog(); });
  tagBox.appendChild(allChip);
  D.tags.forEach(function(tag){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.dataset.tag = tag.id;
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = tag.label + " <small>" + tag.count + "</small>";
    b.addEventListener("click", function(){ state.tag = tag.id; state.page = 1; syncTags(); renderLog(); });
    tagBox.appendChild(b);
  });
  function syncTags(){
    Array.prototype.forEach.call(tagBox.querySelectorAll(".chip"), function(c){
      c.setAttribute("aria-pressed", c.dataset.tag === state.tag ? "true" : "false");
    });
  }

  var tradeFilter = $("trade-filter");
  D.trades.forEach(function(t){
    var o = document.createElement("option");
    o.value = t.id; o.textContent = t.label;
    tradeFilter.appendChild(o);
  });
  $("search").addEventListener("input", function(){ state.q = this.value.trim().toLowerCase(); state.page = 1; renderLog(); });
  tradeFilter.addEventListener("change", function(){ state.tradeFilter = this.value; state.page = 1; renderLog(); });
  $("sort").addEventListener("change", function(){ state.sort = this.value; state.page = 1; renderLog(); });

  function filtered(){
    var q = state.q;
    var tf = state.tradeFilter || "";
    var tag = state.tag;
    var rows = D.entries.filter(function(e){
      if(tag && e.primary !== tag) return false;
      if(tf && e.trade !== tf) return false;
      if(q && e.search.indexOf(q) < 0) return false;
      return true;
    });
    rows.sort(function(a,b){
      if(state.sort === "saved") return b.saved - a.saved;
      if(state.sort === "spend") return a.spend - b.spend;
      return b.ros - a.ros;
    });
    return rows;
  }

  function cardHtml(e){
    var max = Math.max(e.floor, e.saved, 1);
    var floorW = Math.max(6, (e.floor / max) * 100);
    var valW = Math.max(6, (Math.max(e.saved,0) / max) * 100);
    var kind = e.kind === "published" ? "<span class='pill pub'>Published story</span>" : "<span class='pill'>Illustrative, est.</span>";
    var tagPills = e.tags.map(function(id){
      var lab = id;
      for(var i=0;i<D.tags.length;i++) if(D.tags[i].id===id) lab = D.tags[i].label;
      return "<span class='pill'>" + lab + "</span>";
    }).join("");
    return "<button type='button' class='card' data-id='" + e.id + "'>" +
      "<div class='tags-mini'>" + kind + tagPills + "</div>" +
      "<h3>" + e.title + "</h3>" +
      "<p class='use'>" + e.use + "</p>" +
      "<div class='cmp'>" +
        "<div class='lab'><span>1 cent cash-back floor</span><span>" + money(e.floor) + "</span></div>" +
        "<div class='bar'><i style='--w:" + floorW + "%'></i></div>" +
        "<div class='lab'><span>Redemption value</span><span>" + money(e.saved) + "</span></div>" +
        "<div class='bar'><i style='--w:" + valW + "%;background:#FA1896'></i></div>" +
      "</div>" +
      "<div class='rosline'><span>Cash " + money(e.cash) + "</span><span>Net RoS " + e.ros.toFixed(1) + "%, est.</span></div>" +
    "</button>";
  }

  function renderLog(){
    var rows = filtered();
    var pages = Math.max(1, Math.ceil(rows.length / state.per));
    if(state.page > pages) state.page = pages;
    var start = (state.page - 1) * state.per;
    var slice = rows.slice(start, start + state.per);
    $("log-count").textContent = rows.length + " receipts in this view. Illustrative quarterly desk ledger, est., plus published stories.";
    $("log-grid").innerHTML = slice.map(cardHtml).join("") || "<p>No receipts match that search.</p>";
    $("page-label").textContent = "Page " + state.page + " of " + pages;
    $("prev").disabled = state.page <= 1;
    $("next").disabled = state.page >= pages;
  }

  $("log-grid").addEventListener("click", function(e){
    var btn = e.target.closest(".card");
    if(!btn) return;
    openDrawer(btn.dataset.id);
  });
  $("prev").addEventListener("click", function(){ state.page--; renderLog(); $("logbook").scrollIntoView({behavior: reduce ? "auto" : "smooth"}); });
  $("next").addEventListener("click", function(){ state.page++; renderLog(); $("logbook").scrollIntoView({behavior: reduce ? "auto" : "smooth"}); });

  var back = $("drawer-back");
  var drawer = $("drawer");
  function entryById(id){
    for(var i=0;i<D.entries.length;i++) if(D.entries[i].id===id) return D.entries[i];
    return null;
  }
  function fillDrawer(id){
    var e = entryById(id);
    if(!e) return;
    var spend = state.spend;
    var earn = tradeById(state.trade).routed;
    var months = e.points ? (e.points / (spend * earn)) : 0;
    var weeks = months * 4.345;
    $("d-title").textContent = e.title;
    $("d-use").textContent = e.use + (e.kind === "published" ? ". Published Daily Redemption." : ". Illustrative example, est.");
    $("d-spend").textContent = money(e.spend);
    $("d-points").textContent = pts(e.points);
    $("d-cash").textContent = money(e.cash);
    $("d-floor").textContent = money(e.floor);
    $("d-taxes").textContent = money(e.taxes);
    $("d-fee").textContent = money(e.fee);
    $("d-net").textContent = money(e.net);
    $("d-ros").textContent = e.ros.toFixed(1) + "%, est.";
    $("d-play").textContent = e.play;
    var link = $("d-link");
    if(e.url){ link.hidden = false; link.href = e.url; }
    else { link.hidden = true; }
    $("d-speed").textContent = e.points
      ? "At " + money(spend) + " a month, routed near " + earn.toFixed(1) + "x, this receipt takes about " + weeks.toFixed(1) + " weeks of bills you already pay, est."
      : "This receipt used cash. Points stayed in the tank, est.";
  }
  function openDrawer(id){
    state.openId = id;
    fillDrawer(id);
    back.classList.add("open");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    $("drawer-close").focus();
  }
  function closeDrawer(){
    state.openId = null;
    back.classList.remove("open");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }
  $("drawer-close").addEventListener("click", closeDrawer);
  back.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function(e){ if(e.key === "Escape") closeDrawer(); });
  $("d-speed-btn").addEventListener("click", function(){
    closeDrawer();
    $("spend").focus();
    $("hero").scrollIntoView({behavior: reduce ? "auto" : "smooth"});
  });

  renderSpend();
  renderLog();
  setTear(0, true);
})();
