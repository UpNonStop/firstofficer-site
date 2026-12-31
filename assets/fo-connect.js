/* A client's own bank page: allow it, link the bank on Plaid's own page, come back, see the first look.
   Nothing of Plaid's loads here, nothing is stored past an hour, and no figure is kept on the device. */
(function(){
"use strict";
var FN="https://cuzuzzbezswvejnoskum.supabase.co/functions/v1/",WA="https://wa.me/16199404040?text=CONNECT";
var q=new URLSearchParams(location.search),T=q.get("t")||"",W=window,root=document.getElementById("main"),S=null,C=null,timer=null,run=0;
if(!T)return;

/* ---- small helpers ---- */
function put(k,v,ms,wide){var s=JSON.stringify({v:v,x:Date.now()+ms});try{sessionStorage.setItem("fo.cx."+k,s)}catch(e){}if(wide)try{localStorage.setItem("fo.cx."+k,s)}catch(e){}}
function got(k){var r=null;[W.sessionStorage,W.localStorage].forEach(function(st){if(r)return;try{var o=JSON.parse(st.getItem("fo.cx."+k)||"null");if(o&&o.x>Date.now())r=o.v;else if(o)st.removeItem("fo.cx."+k)}catch(e){}});return r}
function drop(k){try{sessionStorage.removeItem("fo.cx."+k)}catch(e){}try{localStorage.removeItem("fo.cx."+k)}catch(e){}}
function el(tag,attrs){var n=document.createElement(tag);Object.keys(attrs||{}).forEach(function(k){var v=attrs[k];if(v==null||v===false)return;if(k==="on")n.addEventListener("click",v);else if(k==="html")n.innerHTML=v;else if(k==="style")n.style.cssText=v;else n.setAttribute(k,v===true?"":v)});for(var i=2;i<arguments.length;i++){var c=arguments[i];(Array.isArray(c)?c:[c]).forEach(function(x){if(x!=null&&x!==false)n.appendChild(typeof x==="string"?document.createTextNode(x):x)})}return n}
function view(busy){clearTimeout(timer);run++;root.textContent="";root.setAttribute("aria-busy",busy?"true":"false");for(var i=1;i<arguments.length;i++)if(arguments[i])root.appendChild(arguments[i]);var h=root.querySelector("h1");if(h){h.tabIndex=-1;try{h.focus({preventScroll:true})}catch(e){}}W.scrollTo&&W.scrollTo(0,0)}
function head(a,b){return el("h1",{},a+" ",el("em",{},b))}
function lede(t){return el("p",{class:"cx-lede"},t)}
function note(t){return el("p",{class:"cx-note"},t)}
function btn(t,fn,quiet){return el("button",{type:"button",class:"cx-btn"+(quiet?" q":""),on:fn},t)}
function say(host,t){var o=host.querySelector(".cx-err");if(o)o.remove();if(t)host.appendChild(el("p",{class:"cx-err",role:"alert"},t))}
var CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="#15803D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',BANK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 12 5l8 4.5M5 9.5h14M6.5 9.5V17M10.2 9.5V17M13.8 9.5V17M17.5 9.5V17M4.5 19.5h15"/></svg>';
function money(c){return (Number(c||0)/100).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0})}
function call(fn,body){return fetch(FN+fn,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{s:r.status,j:j||{}}})},function(){return{s:0,j:{error:"offline"}}})}
function plaid(action,more){var b={action:action,t:T};Object.keys(more||{}).forEach(function(k){b[k]=more[k]});return call("fo-plaid-link",b)}
function wait(ms){return new Promise(function(ok){setTimeout(ok,ms)})}

/* ---- where they came from ---- */
if(q.get("from")==="app")put("app",1,36e5,true);
var APP=!!got("app");
var m=/[#&]m=([^&]+)/.exec(location.hash);
if(m){put("mfa",decodeURIComponent(m[1]),54e4);history.replaceState(null,"",location.pathname+location.search)}
if(APP)document.getElementById("cx-app").hidden=false;
function home(quiet){return APP?el("a",{class:"cx-btn"+(quiet?" q":""),href:"firstofficer://bank-done"},"Back to the app"):el("a",{class:"cx-btn"+(quiet?" q":""),href:WA},"Back to WhatsApp")}

/* ---- it's them: the app already checked, or the phone's own face, finger or code ---- */
function un(s){s=s.replace(/-/g,"+").replace(/_/g,"/");s+="===".slice((s.length+3)%4);var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function b64(b){if(!b)return null;var u=new Uint8Array(b),s="";for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function Stop(k){this.k=k}
/* asked for ahead of the tap, so the phone's check opens on the tap itself (Safari wants that) */
var ready=null;
function warm(){if(!got("mfa")&&W.PublicKeyCredential&&!(ready&&ready.x>Date.now()))ready={x:Date.now()+12e4,p:call("fo-webauthn",{action:"options",t:T})}}
async function me(){
  var had=got("mfa");if(had)return had;
  if(!W.PublicKeyCredential||!navigator.credentials)throw new Stop("nokey");
  var o=ready&&ready.x>Date.now()?await ready.p:null;ready=null;
  if(!o||!o.j.ok)o=await call("fo-webauthn",{action:"options",t:T});
  if(o.s===401)throw new Stop("gone");if(!o.j.ok)throw new Stop("again");
  var p=o.j.options,c;p.challenge=un(p.challenge);if(p.user)p.user.id=un(p.user.id);
  ["excludeCredentials","allowCredentials"].forEach(function(k){(p[k]||[]).forEach(function(x){x.id=un(x.id)})});
  try{c=o.j.mode==="register"?await navigator.credentials.create({publicKey:p}):await navigator.credentials.get({publicKey:p})}catch(e){throw new Stop(e&&e.name==="NotAllowedError"?"closed":"nokey")}
  if(!c)throw new Stop("closed");
  var r=c.response,out={id:c.id,rawId:b64(c.rawId),type:c.type,clientExtensionResults:c.getClientExtensionResults?c.getClientExtensionResults():{}};
  out.response=o.j.mode==="register"?{clientDataJSON:b64(r.clientDataJSON),attestationObject:b64(r.attestationObject),transports:r.getTransports?r.getTransports():[]}:{clientDataJSON:b64(r.clientDataJSON),authenticatorData:b64(r.authenticatorData),signature:b64(r.signature),userHandle:b64(r.userHandle)};
  var v=await call("fo-webauthn",{action:"verify",t:T,challenge_ref:o.j.challenge_ref,response:out});
  if(v.s===401&&v.j.error==="invalid_or_expired_token")throw new Stop("gone");
  if(!v.j.ok||!v.j.mfa)throw new Stop("notyou");
  put("mfa",v.j.mfa,54e4);return v.j.mfa;
}
var SAY={closed:"That check was closed before it finished. Nothing was linked. Try again when you're ready.",notyou:"Your phone's check didn't go through. Nothing was linked. Try once more.",again:"We couldn't reach the desk just now. Nothing was linked. Try again in a minute."};
async function guarded(b,host,work){
  var was=b.textContent;b.disabled=true;b.textContent="One moment";say(host,"");
  try{
    var r=await work(await me());
    if(r&&r.s===401&&r.j.error==="mfa_required"){drop("mfa");r=await work(await me())}
    if(r&&r.s===401)throw new Stop("gone");
    return r;
  }catch(e){
    var k=e instanceof Stop?e.k:"again";
    if(k==="gone"){gone();return null}if(k==="nokey"){nokey();return null}
    b.disabled=false;b.textContent=was;say(host,SAY[k]||SAY.again);return null;
  }
}

/* ---- to the bank ---- */
async function toBank(b,host,again){
  var said=again?null:S&&!S.consent?S.version:null;
  var r=await guarded(b,host,async function(proof){
    if(said){var c=await plaid("consent",{mfa:proof,granted:true,version:said});if(!c.j.ok)return c.s===401?c:{s:c.s,j:{error:"words"}};said=null;S.consent=true}
    return plaid("create_link_token",again?{mfa:proof,reconnect:again}:{mfa:proof});
  });
  if(!r)return;
  var u=null;try{u=new URL(r.j.hosted_link_url)}catch(e){}
  if(r.j.ok&&u&&u.protocol==="https:"&&/(^|\.)plaid\.com$/.test(u.hostname)){
    put("link",r.j.link_token,36e5,true);if(again)put("again",again,36e5,true);else drop("again");
    b.textContent="Opening your bank";go(u.href);return;
  }
  var e=r.j.error;
  if(e==="words"||e==="consent_required"){return load("Those words changed since you opened this page. Read them once more and allow it again.")}
  if(e==="at_capacity"||e==="locked_tier")return full(e);
  b.disabled=false;b.textContent=again?"Sign in again":"Choose your bank";
  say(host,"The bank's sign-in didn't open. Nothing was linked. Try again in a minute.");
}
function go(u){(W.foGo||function(x){location.assign(x)})(u)}

/* ---- pages ---- */
function gone(){view(false,head("This link","has run out"),lede(APP?"Links to this page last a few minutes, to keep your account safe. Go back to the app and tap Connect your bank for a fresh one.":"Links to this page last a few minutes, to keep your account safe. Reply CONNECT in your First Officer thread and a fresh one comes back."),el("div",{},home()))}
function nokey(){var b=btn("Copy this link",function(){var done=function(){b.textContent="Copied"};navigator.clipboard?navigator.clipboard.writeText(location.href).then(done,function(){b.textContent="Press and hold the address to copy it"}):b.textContent="Press and hold the address to copy it"});view(false,head("Open this in","Safari or Chrome"),lede("Before a bank links, your phone checks it's you with your face, your finger or your passcode. The window you're in can't run that check. Open the same link in your phone's own browser."),el("div",{},b,home(true)))}
function full(k){view(false,head("Bank linking isn't open","on your account yet"),lede(k==="at_capacity"?"Every bank spot is taken right now. Nothing was linked. The desk can tell you when one opens.":"Your plan doesn't include bank linking yet. The desk can tell you what it needs."),el("div",{},home()))}
function trouble(){view(false,head("We couldn't","load your page"),lede("Nothing was linked or changed. Check your connection and try again."),el("div",{},btn("Try again",function(){load()}),home(true)))}
function off(){view(false,head("Bank linking","isn't open yet"),lede("Nothing was linked or changed. The desk is still getting this page ready."),el("div",{},home()),note("Until then, you can send a statement to your First Officer thread and the desk reads it."))}
function words(){
  var w=String(S.words||"").trim(),cut=w.lastIndexOf(". ")+2,last=w.slice(cut),body=w.slice(0,cut).trim();
  var box=el("div",{class:"cx-words",id:"cx-words"});
  body.split(/ (?=(?:What the desk|Who helps|How long we)[^.]*\. )/).forEach(function(p){var h=/^((?:What the desk|Who helps|How long we)[^.]*\.) (.*)$/.exec(p);box.appendChild(h?el("p",{},el("b",{},h[1])," "+h[2]):el("p",{},p))});
  return{box:box,last:last};
}
function start(msg){
  var first=C&&C.persona&&C.persona.first_name,card=el("div",{class:"cx-card"}),b;
  var three=el("ul",{class:"cx-three"},["You sign in on your bank's own screen. We never see your password.","Read-only. No money moves and nothing on the account changes.","Your first look at where the money goes, minutes after it links."].map(function(t){return el("li",{},el("span",{html:CHECK,style:"display:flex"}),el("span",{},t))}));
  if(S.consent){b=btn("Choose your bank",function(){toBank(b,card)});card.append(el("h2",{},"You already allowed this"),note("Your yes to read-only access is on record. Pick your bank and sign in there."),b)}
  else{
    var w=words(),tick=el("input",{type:"checkbox",id:"cx-yes"});b=btn("Choose your bank",function(){if(tick.checked)toBank(b,card)});b.disabled=true;
    tick.addEventListener("change",function(){b.disabled=!tick.checked;if(tick.checked)warm()});
    card.append(el("h2",{},"What you're allowing"),w.box,el("label",{class:"cx-tick",for:"cx-yes"},tick,el("span",{},w.last)),b,note(got("mfa")?"Next, Plaid opens and you sign in to your bank there.":"Next, your phone checks it's you. Then Plaid opens and you sign in to your bank there."));
  }
  view(false,head(first?first+", connect":"Connect","your bank"),lede("Link the bank or card you spend on most. The desk reads the purchases and finds what your points could be doing."),three,card);
  if(msg)say(card,msg);
}
function shown(a){return String(a||"Your bank").replace(/\s*\([^()]*\)\s*$/,"")||"Your bank"}
function banks(msg,look){
  var acc=C.rungs.spend.accounts,card=el("div",{class:"cx-card"}),ul=el("ul",{class:"cx-banks"});
  acc.forEach(function(a){
    var bad=a.status!=="active",li=el("li",{}),name=shown(a.account),act=el("span",{style:"display:flex;gap:8px;flex-wrap:wrap"});
    function calm(){act.textContent="";if(bad){var r=el("button",{type:"button",class:"cx-mini p",on:function(){toBank(r,card,a.account)}},"Sign in again");act.append(r)}act.append(el("button",{type:"button",class:"cx-mini","aria-label":"Disconnect "+name,on:ask},"Disconnect"))}
    function ask(){act.textContent="";var y=el("button",{type:"button",class:"cx-mini p",on:function(){y.disabled=true;y.textContent="Disconnecting";go(FN+"fo-plaid-link?action=disconnect&account="+encodeURIComponent(a.account)+"&t="+encodeURIComponent(T))}},"Yes, disconnect");act.append(y,el("button",{type:"button",class:"cx-mini",on:calm},"Keep it"));say(card,"Disconnecting "+name+" stops the reading and deletes what was read.");y.focus()}
    calm();li.append(el("span",{class:"cx-ico",html:BANK}),el("span",{class:"cx-bn"},name,el("small",{class:bad?"w":null},bad?"Your bank wants you to sign in again":"Connected, read-only")),act);ul.append(li);
  });
  var more=btn("Connect another",function(){if(S.consent)toBank(more,card);else start()},true);
  card.append(el("h2",{},acc.length===1?"Your bank":"Your banks"),ul,more);
  var lk=el("div",{class:"cx-card cx-look"});
  view(false,look?head("Your bank","is linked"):head("Your bank","connections"),lede(look?"The desk can see your purchases now, and nothing else. You can take it back here any time.":"What the desk can read today. Add one or take one back any time."),lk,card,el("div",{},home(!look)));
  if(msg)say(card,msg);
  first(lk,run);
}
/* the first look: their own purchases, added up by the database, never estimated */
function first(host,mine){
  var proof=got("look")||got("mfa"),n=0;
  function shell(){host.textContent="";for(var i=0;i<arguments.length;i++)host.append(arguments[i])}
  if(!proof){var b=btn("Show my first look",function(){guarded(b,host,async function(){return null}).then(function(){if(got("mfa"))first(host,mine)})});shell(el("p",{class:"cx-k"},"Your first look"),el("h2",{},"Where the money went, from your bank's own records"),note("Your phone checks it's you before any figure shows."),b);return}
  function reading(t){shell(el("p",{class:"cx-k"},"Your first look"),el("p",{class:"cx-sub"},t),el("div",{style:"margin-top:20px","aria-hidden":"true"},el("span",{class:"cx-sk w60"}),el("span",{class:"cx-sk w90"}),el("span",{class:"cx-sk w75"})))}
  reading("Reading your purchases now. Most banks take a few minutes.");
  (async function ask(){
    var r=await plaid("first_look",{mfa:proof});if(mine!==run)return;n++;
    if(r.s===401){if(r.j.error==="mfa_required"){drop("look");drop("mfa");first(host,mine)}else shell(el("p",{class:"cx-k"},"Your first look"),el("p",{class:"cx-sub"},"This link has run out. Your bank stays linked, and your first look waits for you "+(APP?"in the app.":"on a fresh link: reply CONNECT in your thread.")));return}
    var j=r.j;
    if(j.ok&&j.status==="ready"){
      if(!j.purchases){shell(el("p",{class:"cx-k"},"Your first look"),el("p",{class:"cx-sub"},"This bank shows no purchases yet. Add the card you spend on most and it shows here."));return}
      var kinds=(j.kinds||[]).slice(0,5),top=Math.max.apply(null,kinds.map(function(k){return k.cents}).concat([1]));
      shell(el("p",{class:"cx-k"},"Your first look"),el("p",{class:"cx-big"},money(j.totalCents)),el("p",{class:"cx-sub"},Number(j.purchases).toLocaleString("en-US")+(j.purchases===1?" purchase":" purchases")+" over the last "+j.days+(j.days===1?" day":" days")+", from your bank's own records."),
        el("ul",{class:"cx-bars"},kinds.map(function(k){return el("li",{},el("div",{class:"r"},el("span",{},k.kind),el("b",{},money(k.cents))),el("i",{style:"--w:"+Math.max(3,Math.round(k.cents/top*100))+"%","aria-hidden":"true"}),k.mostOn?el("small",{},"Mostly on "+k.mostOn):null)})),
        note("Your desk reads these next and brings your first 3 fixes."));return;
    }
    if(j.ok&&j.status==="delayed")reading("Your bank is still sending your purchases. They show here as soon as they are in.");
    if(n<90)timer=setTimeout(ask,(W.foTick||1e4)*(n<18?1:6));
  })();
}
/* back from Plaid */
async function finish(){
  var lt=got("link"),li=["Your bank said yes","Linking it to your desk","Your first look"].map(function(t,i){return el("li",{class:i===0?"d":i===1?"n":""},t)});
  if(!lt){return load()}
  view(true,head("Linking","your bank"),lede("This takes a few seconds. Keep this page open."),el("div",{class:"cx-card"},el("ol",{class:"cx-steps"},li)));
  var mine=run;
  for(var n=0;n<8;n++){
    var r=await plaid("finalize",{link_token:lt});if(mine!==run)return;
    if(r.j.ok||r.j.error==="token_already_used"){if(r.j.look)put("look",r.j.look,54e4);drop("link");tidy();return load(null,true)}
    if(r.s===401)return gone();
    if(r.s===403||r.s===400)break;
    await wait(W.foTick?W.foTick:3e3);
  }
  view(false,head("Nothing is","linked yet"),lede("If you closed your bank's page before the end, that's why, and nothing was read. If you finished it, your bank may need another minute."),el("div",{},btn("Check again",function(){finish()}),btn("Start over",function(){drop("link");tidy();load()},true)));
}
async function back(){
  var item=got("again");tidy();if(!item)return load();
  if(!got("mfa")){
    warm();var card=el("div",{class:"cx-card"}),b=btn("Finish signing in again",function(){settle(b,card,item)});card.append(el("h2",{},shown(item)),note("Your phone checks it's you, then your bank is back."),b);
    return view(false,head("One last","check"),lede("You're back from your bank. Confirm it's you and the reading starts again."),card);
  }
  var c2=el("div",{class:"cx-card"}),b2=btn("One moment",function(){settle(b2,c2,item)});c2.append(b2);view(true,head("Bringing","your bank back"),lede("This takes a few seconds."),c2);settle(b2,c2,item);
}
async function settle(b,card,item){
  var r=await guarded(b,card,function(proof){return plaid("reconnected",{mfa:proof,item:item})});if(!r)return;
  if(r.j.ok){drop("again");return load("",false)}
  load(r.j.error==="still_signed_out"?"Your bank still wants a sign-in, so it isn't being read. If you closed its page early, tap Sign in again.":"We couldn't confirm that with your bank just now. Try again in a minute.");
}
function tidy(){history.replaceState(null,"",location.pathname+"?t="+encodeURIComponent(T))}
async function load(msg,look){
  if(!look&&S)view(true,el("div",{class:"cx-card cx-wait"},el("span",{class:"cx-sk w60"}),el("span",{class:"cx-sk w90"})));
  var a=await Promise.all([plaid("state"),fetch(FN+"fo-connection-state?t="+encodeURIComponent(T)).then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{s:r.status,j:j}})},function(){return{s:0,j:{}}})]);
  if(a[0].s===401||a[1].s===401)return gone();
  if(a[0].s===404)return off();
  if(!a[0].j.ok||a[1].s!==200||!a[1].j.rungs||!a[1].j.rungs.spend)return trouble();
  S=a[0].j;C=a[1].j;var sp=C.rungs.spend;
  warm();
  if((sp.accounts||[]).length)return banks(msg,look);
  if(sp.status==="at_capacity"||sp.status==="locked_tier")return full(sp.status);
  start(msg);
}
var st=q.get("status");
if(q.get("finalize")==="1")finish();
else if(q.get("again")==="1")back();
else{if(st)tidy();load(st==="disconnected"?"Disconnected. The desk stopped reading it and deleted what it read.":st==="error"?"That didn't go through. Nothing changed. Try again in a minute.":"")}
})();
