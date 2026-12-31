/* A client's own bank page: allow it, link the bank on Plaid's own page, come back, see the first look.
   Nothing of Plaid's loads here, nothing kept is used past 75 minutes, and no figure is kept on the device. */
(function(){
"use strict";
var FN="https://cuzuzzbezswvejnoskum.supabase.co/functions/v1/",DESK="https://wa.me/16199404040",WA=DESK+"?text=CONNECT";
var W=window,root=document.getElementById("main"),S=null,C=null,timer=null,run=0,shut=0;
var MIN=6e4,PROOF=9*MIN,VISIT=75*MIN;

/* ---- small helpers ---- */
/* storage can be blocked: got() then finds nothing, and the link stays in the address bar */
function put(k,v,ms,wide){var s=JSON.stringify({v:v,x:Date.now()+ms});try{sessionStorage.setItem("fo.cx."+k,s)}catch(e){}if(wide)try{localStorage.setItem("fo.cx."+k,s)}catch(e){}}
function got(k){var r=null;["sessionStorage","localStorage"].forEach(function(n){if(r)return;try{var st=W[n],o=JSON.parse(st.getItem("fo.cx."+k)||"null");if(o&&o.x>Date.now())r=o.v;else if(o)st.removeItem("fo.cx."+k)}catch(e){}});return r}
function drop(k){try{sessionStorage.removeItem("fo.cx."+k)}catch(e){}try{localStorage.removeItem("fo.cx."+k)}catch(e){}}
function el(tag,attrs){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){var v=attrs[k];if(v==null||v===false)return;if(k==="on")n.addEventListener("click",v);else if(k==="html")n.innerHTML=v;else if(k==="style")n.style.cssText=v;else n.setAttribute(k,v===true?"":v)});for(var i=2;i<arguments.length;i++){var c=arguments[i];(Array.isArray(c)?c:[c]).forEach(function(x){if(x!=null&&x!==false)n.appendChild(typeof x==="string"?document.createTextNode(x):x)})}return n}
function view(busy){clearTimeout(timer);run++;root.textContent="";root.setAttribute("aria-busy",busy?"true":"false");for(var i=1;i<arguments.length;i++)if(arguments[i])root.appendChild(arguments[i]);var h=root.querySelector("h1");if(h)h.tabIndex=-1;(h||root).focus({preventScroll:true});W.scrollTo(0,0)}
function head(a,b){return el("h1",{},a+" ",el("em",{},b))}
function lede(t){return el("p",{class:"cx-lede"},t)}
function note(t){return el("p",{class:"cx-note"},t)}
function btn(t,fn,quiet){return el("button",{type:"button",class:"cx-btn"+(quiet?" q":""),on:fn},t)}
function link(t,href,quiet){return el("a",{class:"cx-btn"+(quiet?" q":""),href:href},t)}
/* a message is words alone, or {ok:true,t:words} for good news */
/* what a disconnect leaves alone */
var STAY="Cards and balances you told us directly stay.";
function box(m){return m?el("p",{class:"cx-err"+(m.ok?" ok":""),role:m.ok?"status":"alert"},m.t||m):null}
function say(host,m){var o=host.querySelector(".cx-err");if(o)o.remove();if(m)host.appendChild(box(m))}
var CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',BANK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 12 5l8 4.5M5 9.5h14M6.5 9.5V17M10.2 9.5V17M13.8 9.5V17M17.5 9.5V17M4.5 19.5h15"/></svg>';
function money(c){return (Number(c||0)/100).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0})}
function wait(ms){return new Promise(function(ok){setTimeout(ok,ms)})}
/* every call ends within 20 seconds. No answer, or a dropped one, is s:0 */
function call(path,body){
  var c=new AbortController(),late=setTimeout(function(){c.abort()},W.foLimit||2e4),o={signal:c.signal};
  if(body){o.method="POST";o.headers={"Content-Type":"application/json"};o.body=JSON.stringify(body)}
  return fetch(FN+path,o).then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{s:r.status,j:j||{}}})}).catch(function(){return{s:0,j:{error:"offline"}}}).then(function(r){clearTimeout(late);return r});
}
function down(r){return !r.s||r.s>=500}
function dead(r){return r.s===401&&(r.j.error==="invalid_or_expired_token")}

/* ---- the link they came with ---- */
/* It is kept by this tab and taken out of the address bar. The way back from Plaid brings a second one, good only for finishing
   that one link, so the first is kept beside it for starting another bank or taking one off. */
var q=new URLSearchParams(location.search),status=q.get("status"),here=q.get("t")||"",leg=q.get("finalize")==="1"?"finalize":q.get("again")==="1"?"again":"";
if(here){
  put("t",{t:here,back:!!leg,leg:leg},VISIT);
  if(!leg)put("start",here,15*MIN);
}
var kept=got("t"),visit=here?{t:here,back:!!leg,leg:leg}:kept||{t:"",back:false,leg:leg},T=visit.t;
/* where the link was opened from. Back from the bank in another browser nothing says it: FROM is empty and the words fit both */
var FROM=here&&!leg&&!status?(q.get("from")==="app"?"app":"thread"):got("from")||"",APP=FROM==="app";
if(FROM&&here)put("from",FROM,VISIT,true);
var m=/[#&]m=([^&]+)/.exec(location.hash);
if(m)put("mfa",decodeURIComponent(m[1]),PROOF);
if(!here||(kept&&kept.t===here))history.replaceState(null,"",location.pathname);
else if(m)history.replaceState(null,"",location.pathname+location.search);
function done(){visit.leg="";if(got("t"))put("t",visit,VISIT);else history.replaceState(null,"",location.pathname+"?t="+encodeURIComponent(T))}
function canStart(){return !visit.back||!!got("start")}
function firstLink(){return got("start")||T}
function plaid(action,more){return call("fo-plaid-link",Object.assign({action:action,t:T},more))}
/* starting, allowing and taking off: with the link they opened first, then with this one */
async function act(fn,body){
  var r=null,ts=[got("start"),T].filter(function(t,i,a){return t&&a.indexOf(t)===i});
  for(var i=0;i<ts.length;i++){r=await call(fn,Object.assign({t:ts[i]},body));if(!dead(r))return r;if(ts[i]===got("start"))drop("start")}
  return r;
}
if(APP)document.getElementById("cx-app").hidden=false;
/* back to where they came from. asks: the page tells them to ask for a fresh link, so the thread opens with CONNECT typed */
function home(quiet,asks){
  var wa=asks?WA:DESK,app="firstofficer://bank-done";
  if(FROM)return APP?link("Back to the app",app,quiet):link("Back to WhatsApp",wa,quiet);
  return el("p",{class:"cx-note"},"Go back to First Officer ",el("a",{href:wa},"in WhatsApp")," or ",el("a",{href:app},"in the app"),".");
}
function fresh(){return APP?"Go back to the app and tap Connect your bank for a fresh one.":FROM?"Reply CONNECT in your First Officer thread and a fresh one comes back.":"Reply CONNECT in your First Officer thread, or tap Connect your bank in the app, and a fresh one comes."}
/* what the desk has from them today, on the Trust page: the only page that shows it */
function ledger(){return link("See what the desk sees today","trust.html?t="+encodeURIComponent(firstLink())+"#sees",true)}

/* ---- it's them: the app already checked, or the phone's own face, finger or code ---- */
function un(s){s=s.replace(/-/g,"+").replace(/_/g,"/");s+="===".slice((s.length+3)%4);var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function b64(b){if(!b)return null;var u=new Uint8Array(b),s="";for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function Stop(k){this.k=k}
/* asked for ahead of the tap, so the phone's check opens on the tap itself (Safari wants that) */
var ready=null;
function warm(){if(!got("mfa")&&canStart()&&W.PublicKeyCredential&&!(ready&&ready.x>Date.now()))ready={x:Date.now()+2*MIN,p:act("fo-webauthn",{action:"options"})}}
async function me(){
  var had=got("mfa");if(had)return had;
  if(!W.PublicKeyCredential||!navigator.credentials)throw new Stop("nokey");
  var o=ready&&ready.x>Date.now()?await ready.p:null;ready=null;
  if(!o||!o.j.ok)o=await act("fo-webauthn",{action:"options"});
  if(dead(o))throw new Stop("gone");if(!o.j.ok)throw new Stop("again");
  var p=o.j.options,c;p.challenge=un(p.challenge);if(p.user)p.user.id=un(p.user.id);
  ["excludeCredentials","allowCredentials"].forEach(function(k){(p[k]||[]).forEach(function(x){x.id=un(x.id)})});
  try{c=o.j.mode==="register"?await navigator.credentials.create({publicKey:p}):await navigator.credentials.get({publicKey:p})}
  catch(e){if(!e||e.name!=="NotAllowedError")throw new Stop("nokey")}
  /* closed by them, or a window inside another app that can't run it: they look the same, so the second time offers a way out */
  if(!c)throw new Stop(++shut>1?"nokey":"closed");
  shut=0;
  var r=c.response,out={id:c.id,rawId:b64(c.rawId),type:c.type,clientExtensionResults:c.getClientExtensionResults?c.getClientExtensionResults():{}};
  out.response=o.j.mode==="register"?{clientDataJSON:b64(r.clientDataJSON),attestationObject:b64(r.attestationObject),transports:r.getTransports?r.getTransports():[]}:{clientDataJSON:b64(r.clientDataJSON),authenticatorData:b64(r.authenticatorData),signature:b64(r.signature),userHandle:b64(r.userHandle)};
  var v=await act("fo-webauthn",{action:"verify",challenge_ref:o.j.challenge_ref,response:out});
  if(dead(v))throw new Stop("gone");if(down(v))throw new Stop("again");
  if(!v.j.ok||!v.j.mfa)throw new Stop("notyou");
  put("mfa",v.j.mfa,PROOF);return v.j.mfa;
}
var SAY={closed:"That check was closed before it finished. Nothing changed. Try again when you're ready.",notyou:"Your phone's check didn't go through. Nothing changed. Try once more.",again:"We couldn't reach the desk just now. Try again in a minute."};
/* one press, with the phone's check first. The answer of work, or null when it stopped and said so */
async function guarded(b,host,work,onGone){
  var was=b.textContent;b.disabled=true;b.textContent="One moment";say(host,"");
  try{
    var r=await work(await me());
    if(r.s===401&&r.j.error==="mfa_required"){drop("mfa");r=await work(await me())}
    if(dead(r))throw new Stop("gone");if(r.s===401){drop("mfa");throw new Stop("notyou")}
    return r;
  }catch(e){
    if(!(e instanceof Stop)){console.error(e);e=new Stop("again")}
    if(e.k==="gone"){(onGone||gone)();return null}if(e.k==="nokey"){nokey();return null}
    b.disabled=false;b.textContent=was;say(host,SAY[e.k]);return null;
  }
}

/* ---- to the bank ---- */
var CHANGED="Those words changed since you opened this page. Read them once more and allow it again.";
function consent(proof,version){return act("fo-plaid-link",{action:"consent",mfa:proof,granted:true,version:version})}
/* the yes alone, for a bank that is linked already */
async function allow(b,host){
  var was=b.textContent,r=await guarded(b,host,function(proof){return consent(proof,S.version)});
  if(!r)return;
  if(r.j.ok)return load({ok:true,t:"Your yes is on record. The desk can read "+(list().length>1?"your banks":"your bank")+" now."});
  if(r.j.error==="bad_version")return load(CHANGED);
  if(r.j.error==="locked_tier")return full("locked_tier");
  b.disabled=false;b.textContent=was;say(host,"We couldn't record your yes just now, so nothing changed. Try again in a minute.");
}
async function toBank(b,host,again){
  var said=!again&&S&&!S.consent?S.version:null,was=b.textContent,step="consent";
  var r=await guarded(b,host,async function(proof){
    if(said){var c=await consent(proof,said);if(!c.j.ok)return c;said=null;S.consent=true}
    step="link";return act("fo-plaid-link",Object.assign({action:"create_link_token",mfa:proof},again?{reconnect:again}:null));
  });
  if(!r)return;
  var u=null;try{u=new URL(r.j.hosted_link_url)}catch(e){/* no address, or not one: it is refused below */}
  if(step==="link"&&r.j.ok&&u&&u.protocol==="https:"&&/(^|\.)plaid\.com$/.test(u.hostname)){
    put("link",r.j.link_token,60*MIN,true);put("had",list().map(item),60*MIN,true);if(again)put("again",again,60*MIN,true);else drop("again");
    b.textContent="Opening your bank";go(u.href);return;
  }
  var e=r.j.error;
  if(e==="bad_version")return load(CHANGED);
  if(e==="consent_required")return load("The desk needs your yes before a bank links. Read the words and allow it again.");
  if(e==="at_capacity"||e==="locked_tier")return full(e);
  b.disabled=false;b.textContent=was;
  say(host,step==="consent"?"We couldn't record your yes just now, so nothing was linked. Try again in a minute.":"The bank's sign-in didn't open. Nothing was linked. Try again in a minute.");
}
function go(u){(W.foGo||function(x){location.assign(x)})(u)}

/* ---- pages ---- */
function gone(msg){view(false,head("This link","has run out"),lede("Links to this page last a few minutes, to keep your account safe. "+fresh()),box(msg),el("div",{},home(false,true)))}
function pickUp(a,b,t){view(false,head(a,b),lede(t+" To start again you need a fresh link. "+fresh()),el("div",{},home(false,true)))}
/* the address bar no longer holds the link, so where copying is refused it is shown, selected */
function nokey(){
  var again=shut>1,url=location.origin+location.pathname+"?t="+encodeURIComponent(firstLink())+(APP?"&from=app":""),row=el("div",{}),b=btn("Copy this link",function(){
    function byHand(){var f=row.querySelector("input");if(!f){f=el("input",{class:"cx-url",readonly:true,"aria-label":"Your link",value:url});row.appendChild(f)}f.focus();f.select();b.textContent="Copy the link below"}
    if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){b.textContent="Copied"},byHand);else byHand();
  });
  row.append(b);if(again)row.append(btn("Try again here",function(){shut=0;load()},true));
  view(false,head("Open this in","Safari or Chrome"),lede((again?"That check didn't finish twice, and some windows inside other apps can't run it. ":"The window you're in can't run the check that it's you, with your face, your finger or your passcode. ")+"Copy this link and open it in your phone's own browser."),row,note(el("span",{},"Still stuck? ",el("a",{href:DESK},"Message the desk"),".")));
}
function full(k,msg){view(false,head("Bank linking isn't open","on your account yet"),lede(k==="at_capacity"?"Every bank spot on your plan is in use, so no new bank was linked. The desk can tell you what opens one.":"Your plan doesn't include bank linking yet. The desk can tell you what it needs."),box(msg),el("div",{},APP?home():link("Message the desk",DESK),ledger()))}
function trouble(msg){view(false,head("We couldn't","load your page"),lede("This page didn't reach the desk, so it can't show where things stand. Check your connection, or try again in a minute."),box(msg),el("div",{},btn("Try again",function(){load(msg)}),home(true)))}
function off(msg){view(false,head("Bank linking","isn't open yet"),lede("The desk is still getting it ready. What it has from you today is one tap away."),box(msg),el("div",{},ledger(),home(true)),note("Until then, you can send a statement to your First Officer thread and the desk reads it."))}
function words(){
  var w=S.words.trim(),cut=w.lastIndexOf(". ")+2,last=w.slice(cut),body=w.slice(0,cut).trim();
  var into=el("div",{class:"cx-words",id:"cx-words"});
  body.split(/ (?=(?:What the desk|Who helps|How long we)[^.]*\. )/).forEach(function(p){var h=/^((?:What the desk|Who helps|How long we)[^.]*\.) (.*)$/.exec(p);into.appendChild(h?el("p",{},el("b",{},h[1])," "+h[2]):el("p",{},p))});
  return{box:into,last:last};
}
/* the words, the box and the button that waits for it */
function ask(card,label,go,next){
  var w=words(),tick=el("input",{type:"checkbox",id:"cx-yes"}),b=btn(label,function(){if(tick.checked)go(b)});b.disabled=true;
  tick.addEventListener("change",function(){b.disabled=!tick.checked;if(tick.checked)warm()});
  card.append(el("h2",{},"What you're allowing"),w.box,el("label",{class:"cx-tick",for:"cx-yes"},tick,el("span",{},w.last)),b,note(got("mfa")?next[0]:next[1]));
}
function start(msg){
  var first=C.persona&&C.persona.first_name,card=el("div",{class:"cx-card"}),b;
  var three=el("ul",{class:"cx-three"},["You sign in on your bank's own screen. We never see your password.","Read-only. No money moves and nothing on the account changes.","A first look at where the money goes, once your bank sends the purchases."].map(function(t){return el("li",{},el("span",{html:CHECK,style:"display:flex"}),el("span",{},t))}));
  if(S.consent){b=btn("Choose your bank",function(){toBank(b,card)});card.append(el("h2",{},"You already allowed this"),note("Your yes to read-only access is on record. Pick your bank and sign in there."),b)}
  else ask(card,"Choose your bank",function(y){toBank(y,card)},["Next, Plaid opens and you sign in to your bank there.","Next, your phone checks it's you. Then Plaid opens and you sign in to your bank there."]);
  view(false,head(first?first+", connect":"Connect","your bank"),lede("Link the bank or card you spend on most. The desk is software: it reads the purchases and looks for what your points could be doing."),box(msg),three,card);
}
function list(){return (C&&C.rungs.spend.accounts)||[]}
/* a bank is kept as "Chase (Plaid's id)", or as the id alone when Plaid gave no name: an id is never shown */
function shown(a){var m=/^(.*\S)\s*\([^()]*\)\s*$/.exec(a||"");return m?m[1]:"Your bank"}
function mid(name){return name==="Your bank"?"your bank":name}
function item(a){var i=/\(([^()]+)\)\s*$/.exec(a.account);return i?i[1]:a.account}
function reading(a){return a.status==="syncing"}
function out(a){return !reading(a)&&a.status!=="active"&&a.status!=="connected"}
/* one bank on the list. show() is called again when a look finds that it stands differently now */
function row(a,card){
  var name=shown(a.account),li=el("li",{}),on=el("span",{class:"cx-acts"}),how=el("small",{}),asking=false;
  var cut=el("button",{type:"button",class:"cx-mini","aria-label":"Disconnect "+mid(name),on:sure},"Disconnect");
  function calm(){asking=false;on.textContent="";if(out(a)){var r=el("button",{type:"button",class:"cx-mini p","aria-label":"Sign in again to "+mid(name),on:function(){toBank(r,card,a.account)}},"Sign in again");on.append(r)}on.append(cut)}
  function sure(){
    asking=true;on.textContent="";
    var y=el("button",{type:"button",class:"cx-mini p",on:function(){y.disabled=true;y.textContent="Disconnecting";put("cut",name,5*MIN);go(FN+"fo-plaid-link?action=disconnect&account="+encodeURIComponent(a.account)+"&t="+encodeURIComponent(firstLink()))}},"Yes, disconnect");
    on.append(y,el("button",{type:"button",class:"cx-mini",on:function(){say(li,"");calm();cut.focus()}},"Keep it"));say(li,"Disconnecting "+mid(name)+" stops the reading and deletes what was read. "+STAY);y.focus();
  }
  function show(now){
    var no=S&&!S.consent,same=on.firstChild&&out(a)===out(now),held=document.activeElement===cut;a=now;
    how.className=out(a)||no?"w":"";how.textContent=out(a)?"Your bank wants you to sign in again":no?"Linked, not being read":reading(a)?"Linked, first read under way":"Connected, read-only";
    if(canStart()&&!same&&!asking){calm();if(held)cut.focus()}
  }
  li.append(el("span",{class:"cx-ico",html:BANK}),el("span",{class:"cx-bn"},name,how),on);show(a);
  return{account:a.account,li:li,show:show};
}
/* the banks on the page. look: a bank linked just now, so whatever else fails, that stays said */
function banks(msg,look,over){
  var acc=list(),one=acc.length===1,no=!!S&&!S.consent,my,card=el("div",{class:"cx-card"}),lk=el("div",{class:"cx-card cx-look"}),yes=null,rows=acc.map(function(a){return row(a,card)});
  card.append(el("h2",{},one?"Your bank":"Your banks"));
  if(acc.length)card.append(el("ul",{class:"cx-banks"},rows.map(function(r){return r.li})));else if(over)card.append(note("This link has run out, so your banks aren't listed here. "+fresh()));else card.append(note("The list of your banks didn't load."),btn("Load the list",function(){load(msg,look)},true));
  if(acc.length&&!canStart())card.append(note("To add a bank, sign in again or take one back, open a fresh link. "+fresh()));
  else if(acc.length&&!no){var more=btn("Connect another",function(){toBank(more,card)},true);card.append(more)}
  /* no yes on record, or one taken back: the desk's answer is the same for both, and so are the words */
  if(no){
    if(canStart()){yes=el("div",{class:"cx-card"});ask(yes,"Allow reading",function(b){allow(b,yes)},["This records your yes. No new bank is added.","Your phone checks it's you, then your yes is recorded. No new bank is added."])}
    return view(false,head("Your bank","connections"),lede("There's no yes on record for reading "+(one?"your bank, so the desk isn't reading it. ":"your banks, so the desk isn't reading them. ")+(yes?"You can allow it here, or take the bank back.":"You can allow it from a fresh link.")),box(msg),yes,card,el("div",{},home(true)));
  }
  view(false,look?head("Your bank","is linked"):head("Your bank","connections"),lede(look?"The desk can read the purchases, statement balances and card names on the accounts you chose. It can't move money, and you can take it back any time.":"What the desk can read today. Add one or take one back any time."),box(msg),lk,card,el("div",{},home(!look)));
  my=run;
  first(lk,my,async function(){
    var r=await plaid("state");if(my!==run||!r.j.ok||!r.j.rungs)return;
    S=C=r.j;list().forEach(function(a){rows.forEach(function(x){if(x.account===a.account)x.show(a)})});
  });
}

/* ---- the first look: their own purchases, added up by the database, never estimated ---- */
var DAY={month:"short",day:"numeric",timeZone:"UTC"},DAYS=Object.assign({year:"numeric"},DAY);
function span(from,to){
  if(!from||!to)return "";
  var a=new Date(from+"T00:00:00Z"),b=new Date(to+"T00:00:00Z"),end=b.toLocaleDateString("en-US",DAYS);
  return from===to?" on "+end:" from "+a.toLocaleDateString("en-US",from.slice(0,4)===to.slice(0,4)?DAY:DAYS)+" to "+end;
}
function facts(j){
  var kinds=(j.kinds||[]).slice(0,5),top=Math.max.apply(null,kinds.map(function(k){return k.cents}).concat([1]));
  return[el("p",{class:"cx-big"},money(j.totalCents)),el("p",{class:"cx-sub"},Number(j.purchases).toLocaleString("en-US")+(j.purchases===1?" purchase":" purchases")+span(j.from,j.to)+", net of refunds, from your linked accounts."),
    el("ul",{class:"cx-bars"},kinds.map(function(k){return el("li",{},el("div",{class:"r"},el("span",{},k.kind),el("b",{},money(k.cents))),el("i",{style:"--w:"+(k.cents>0?Math.max(3,Math.round(k.cents/top*100)):0)+"%","aria-hidden":"true"}),k.mostOn?el("small",{},"Mostly on "+k.mostOn):null)})),
    j.more_coming?note("Another bank is still being read. Its purchases are not in this total yet."):null,
    j.desk_next?note("This is on the desk's list to go through."):null];
}
/* relist reads again how each bank stands: the look is what finds out that a first read ended, or that a bank wants a sign-in */
function first(host,my,relist){
  var title=el("h2",{class:"cx-k",tabindex:"-1"},"Your first look"),body=el("div",{}),live=el("p",{class:"cx-sr",role:"status"}),key="",seen=false,t0,tick=W.foTick||1e4;
  host.append(title,body,live);
  /* only a change is drawn and only a change is spoken */
  function paint(k,said,parts){if(k===key)return;key=k;body.textContent="";body.append.apply(body,parts.filter(Boolean));live.textContent=said}
  function sub(t){return el("p",{class:"cx-sub"},t)}
  function stop(t,more){paint(t,t,[el("p",{class:"cx-sub","aria-hidden":"true"},t),more])}
  function runOut(){stop("This link has run out. Your bank stays linked, and your first look opens from a fresh link. "+fresh())}
  function waiting(){paint("reading","",[sub("Reading your purchases now. Some banks take a few minutes to send them."),el("div",{class:"cx-reads","aria-hidden":"true"},el("span",{class:"cx-sk w60"}),el("span",{class:"cx-sk w90"}),el("span",{class:"cx-sk w75"}))])}
  function begin(){t0=Date.now();waiting();look()}
  function locked(){
    if(!canStart())return runOut();
    var b=btn("Show my first look",function(){guarded(b,body,async function(){return{s:200,j:{}}},runOut).then(function(r){if(r&&my===run){title.focus();begin()}})});
    paint("locked","",[el("p",{class:"cx-t"},"Where the money went, from your linked accounts"),note("Your phone checks it's you before any figure shows."),b]);
  }
  function stale(status){return list().some(function(a){return status==="sign_in"?!out(a):reading(a)})}
  async function look(){
    var r=await plaid("first_look",{mfa:got("look")||got("mfa")||undefined}),j=r.j;if(my!==run)return;
    if(r.s===401&&j.error==="mfa_required"){drop("look");drop("mfa");return locked()}
    if(r.s===401)return runOut();
    if(r.s===403)return j.error==="consent_required"?stop("There's no yes on record for reading your bank, so the desk isn't reading it.",canStart()?btn("Read the words",function(){load()},true):null):stop("Your plan doesn't include the first look yet. The desk can tell you what it needs.");
    if(j.error==="no_bank")return stop("No bank is linked now, so there is nothing to show.",btn("Load the page again",function(){load()},true));
    if(r.s===404||j.error==="unknown_action")return stop("The first look isn't open yet. Your bank stays linked.");
    if(j.ok&&j.status!=="reading"&&stale(j.status))relist();
    if(j.ok&&j.status==="sign_in"){
      var who=(j.banks||[]).map(function(n){return list().some(function(a){return a.account===n})?"Your bank":n}).filter(function(n,i,all){return all.indexOf(n)===i});
      return stop((who.map(function(n,i){return i?mid(n):n}).join(", ")||"Your bank")+(who.length>1?" need":" needs")+" you to sign in again before the desk can read the purchases."+(canStart()?"":" That takes a fresh link. "+fresh()));
    }
    if(j.ok&&(j.status==="empty"||(j.status==="ready"&&!j.purchases)))return stop("The desk read your linked accounts and found no purchases there. If the spending is on another card, add that one.");
    if(j.ok&&j.status==="ready"){
      var said=seen?"Your first look has new purchases.":"Your first look is in: "+money(j.totalCents)+".";seen=true;
      paint(JSON.stringify([j.totalCents,j.purchases,j.from,j.to,j.kinds,j.more_coming,j.desk_next]),said,facts(j));
      if(!j.more_coming)return;
    }
    if(Date.now()-t0<18*tick){timer=setTimeout(look,tick);return}
    if(stale())relist();
    if(!seen)stop(j.ok?"Your bank hasn't sent your purchases yet, and some take longer. Your bank stays linked. You can close this page and look again later.":"We couldn't read your first look just now. Your bank stays linked.",btn("Check again",function(){title.focus();begin()},true));
  }
  /* the way back from Plaid opens the look of the bank just linked; any other visit asks the phone first */
  if(visit.back||got("look")||got("mfa"))begin();else locked();
}

/* ---- back from Plaid ---- */
/* a bank that was not there when they left for Plaid. Without that list, nothing is new */
function isNew(had){return !!had&&list().some(function(a){return had.indexOf(item(a))<0})}
/* how things stand: the bank page's own answer (S). The function from before this page doesn't have it: then the list alone, from the desk */
async function accounts(){
  var r=await plaid("state"),d=/^(mfa_required|unknown_action|off)$/.test(r.j.error)?await call("fo-connection-state?t="+encodeURIComponent(T)):r;
  S=r.j.ok?r.j:null;C=d.s===200&&d.j.rungs&&d.j.rungs.spend?d.j:null;return r;
}
async function finish(){
  /* another browser than the one they left from has no link of its own: the way back names it for the desk */
  var lt=got("link"),here=!!lt,had=got("had"),asks=here||visit.back,tick=W.foTick||3e3,r,my;
  function over(){if(lt){drop("link");drop("had")}done()}
  function linked(){if(r.j.look)put("look",r.j.look,PROOF);over();return load(null,true)}
  view(true,head("Linking","your bank"),lede(here?"This can take a minute. Keep this page open.":"This looks like a different browser than the one you started in, so the page is looking for your bank. This can take half a minute."),el("div",{class:"cx-card"},el("ol",{class:"cx-steps"},["Back from your bank","Linking it to your desk","Your first look"].map(function(t,i){return el("li",{class:i===0?"d":i===1?"n":""},t)}))));
  my=run;
  for(var n=0;n<(here?20:10);n++){
    if(n)await wait(tick);
    if(asks){
      r=await plaid("finalize",lt?{link_token:lt}:{});if(my!==run)return;
      /* two bank pages were open and the link kept here is the other one's: this way back names its own */
      if(lt&&r.j.error==="not_theirs"){lt=null;n--;continue}
      if(!lt&&(r.s===400||r.j.error==="not_theirs")){asks=false;n--;continue}
      if(r.s===200&&r.j.ok)return linked();
      if(dead(r))return gone();
      if(r.j.closed===true)return closed();
      if(r.j.error==="consent_required"){over();return load("Your yes was taken back, so the bank was not linked and nothing was read.")}
      if(r.j.error==="locked_tier")return full("locked_tier");
      if(r.s===403||r.s===409)break;
    }else{
      r=await accounts();if(my!==run)return;
      if(dead(r))return gone();
      if(isNew(had))return linked();if(C&&!had)had=list().map(item);
    }
  }
  if(asks){r=await accounts();if(my!==run)return;if(isNew(had))return linked()}
  if(!here&&list().length){done();return load("This looks like a different browser than the one you started in, so the page can't tell which bank is new. If yours isn't in the list, it may need a few more minutes.")}
  view(false,head("We don't see","your bank yet"),lede("If you left your bank's page before the end, nothing new was linked. If you finished there, it may need another minute."),el("div",{},btn("Check again",finish),canStart()?btn("Start over",startOver,true):home(true)));
}
function startOver(){drop("link");drop("had");done();return load()}
function closed(){
  if(!canStart()){drop("link");done();return pickUp("Nothing new","was linked","You left your bank's page before the end, so no bank was added and nothing was read.")}
  view(false,head("Nothing new","was linked"),lede("You left your bank's page before the end, so no bank was added and nothing was read."),el("div",{},btn("Start again",startOver),home(true)));
}

/* ---- back from signing in to a bank again ---- */
var SIGNED="If you finished signing in, a fresh link shows how your bank stands.";
function refused(r){return r.s===401&&r.j.error==="mfa_required"}
/* The way back is good for the one bank it was made for and is refused for any other, so it needs no phone check. The bank they
   left for is asked first, then each one that wants a sign-in: another browser, or a second page, doesn't know which it was. */
async function back(){
  view(true,head("Bringing","your bank back"),lede("This takes a few seconds."),el("div",{class:"cx-card cx-wait"},el("span",{class:"cx-sk w60"}),el("span",{class:"cx-sk w90"})));
  var my=run,id=got("again"),left=[],r=null;
  async function took(account){var x=await again(account);if(refused(x))return false;r=x;id=account;return true}
  if(!id||!await took(id)){
    var a=await accounts();if(my!==run)return;
    if(dead(a))return gone(SIGNED);
    if(down(a))return unsure();
    left=list().filter(out).map(function(b){return b.account});
    for(var i=0;i<left.length&&!r;i++)if(left[i]!==id)await took(left[i]);
  }
  if(my!==run)return;
  if(r)return settled(r,id);
  /* nothing wants a sign-in any more: the bank told the desk itself */
  if(!left.length){done();drop("again");return load(list().length?{ok:true,t:"You're back from your bank, and no bank here is asking for a new sign-in."}:null)}
  if(left.indexOf(id)<0)id=left.length===1?left[0]:null;
  if(!id||!canStart()){done();return load("We couldn't tell which bank you signed in to. If one here still asks for it, sign in to it again.")}
  var card=el("div",{class:"cx-card"}),b=btn("Finish signing in again",async function(){var x=await guarded(b,card,function(proof){return act("fo-plaid-link",{action:"reconnected",mfa:proof,item:id})});if(x)settled(x,id)});
  warm();card.append(el("h2",{},shown(id)),note("Your phone checks it's you, then the desk asks your bank."),b);
  view(false,head("One last","check"),lede("You're back from your bank. Confirm it's you and the reading can start again."),card);
}
/* the bank or the desk may not answer the first time */
async function again(account){for(var n=1,r;;n++){r=await plaid("reconnected",{item:account});if(!down(r)||n===3)return r;await wait(W.foTick||3e3)}}
function unsure(){view(false,head("We couldn't","confirm it yet"),lede("The desk couldn't ask your bank just now, so it can't say if the sign-in went through."),el("div",{},btn("Check again",back),home(true)))}
function settled(r,id){
  if(dead(r))return gone(SIGNED);
  if(down(r))return unsure();
  done();drop("again");
  if(r.j.ok)return load({ok:true,t:shown(id)+" is connected again."});
  load(r.j.error==="still_signed_out"?shown(id)+" still wants a sign-in, so it isn't being read. If you closed its page early, sign in again.":null);
}

/* ---- opening the page ---- */
async function load(msg,look){
  if(run)view(true,el("div",{class:"cx-card cx-wait"},el("p",{class:"cx-sr"},"Loading"),el("span",{class:"cx-sk w60"}),el("span",{class:"cx-sk w90"})));
  var my=run,s=await accounts(),over=dead(s);if(my!==run)return;
  if(look)return banks(msg,true,over);
  if(over)return gone(msg);
  if(s.s===403)return full("locked_tier",msg);
  /* 404: switched off. 401 mfa_required: the function from before this page existed */
  if(s.s===404||s.s===401)return off(msg);
  if(!S||!C||!(S.consent||S.words))return trouble(msg);
  if(list().length){warm();return banks(msg)}
  if(!canStart())return pickUp("No bank","is linked yet",(msg?(msg.t||msg):"This page could only finish the link you started."));
  warm();start(msg);
}
/* what a step on another page came back with. Disconnect goes through the server and comes back here, as connecting an inbox does */
function told(){
  var cut=got("cut");drop("cut");
  var say={
    connected:{ok:true,t:"Your inbox is connected, read-only."},
    disconnected:{ok:true,t:cut?cut+" is disconnected. The desk stopped reading it and deleted what it read. "+STAY:"Disconnected. The desk stopped reading it. "+STAY},
    cancelled:"You stopped before the end, so nothing was connected.",
    used:"That link was used once already, so nothing new was connected. "+fresh(),
    failed:"That didn't go through. Try again in a minute.",
    error:"That didn't go through. Try again in a minute."
  };
  return Object.prototype.hasOwnProperty.call(say,status)?say[status]:null;
}
function arrive(){
  if(status==="expired")return view(false,head("That link","had run out"),lede("So nothing was disconnected, and the bank is still linked. "+fresh()+" You can disconnect it from there."),el("div",{},home(false,true)));
  var msg=told();status="";
  if(!T&&msg)return view(false,head("Your","connections"),box(msg),el("div",{},home()));
  if(!T&&q.has("oauth_state_id"))return pickUp("Your bank","sent you back","This page opened without your link, so it can't finish the sign-in. If your bank's own window is still open, finish there.");
  if(!T)return gone();
  if(visit.leg==="finalize")return finish();
  if(visit.leg==="again")return back();
  load(msg||(q.has("oauth_state_id")?"Your bank sent you back to this page. If it isn't shown as linked here, choose it once more.":null));
}
/* the back button can bring the page back as it was left, with its button still off: read everything again */
W.addEventListener("pageshow",function(e){if(e.persisted){q=new URLSearchParams();arrive()}});
arrive();
})();
