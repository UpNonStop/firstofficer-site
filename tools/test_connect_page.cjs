// The bank page, walked in a stand-in browser. The stand-in desk answers in the order and shape of fo-plaid-link,
// fo-connection-state and fo-webauthn: the link first, then the plan, then the switch, then the phone's proof, then the action.
//   NODE_PATH=<with jsdom> node tools/test_connect_page.cjs [site folder]
const {JSDOM}=require("jsdom"),fs=require("fs"),path=require("path"),root=process.argv[2]||path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8"),raw=read("connect.html"),js=read("assets/fo-connect.js"),css=read("assets/fo-connect.css");
// jsdom reads <noscript> even with scripts on; a browser does not
const html=raw.replace(/<noscript>[\s\S]*?<\/noscript>/g,"").replace(/<link rel="(?:stylesheet|preload)"[^>]*>/g,"").replace(/<script src[^>]*><\/script>/,"");
let bad=0,n=0;const ok=(w,c,x)=>{n++;if(!c)bad++;console.log((c?"pass ":"FAIL ")+w+(c?"":"  "+JSON.stringify(x===undefined?"":x).slice(0,400)))};
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),TICK=15;
// the words on record (crm.consent_wording, plaid_read web-v1)
const WORDS="What the desk can see. Transactions, merchant names and category codes, statement balances and card names, for the accounts you choose. It reads up to a year of past transactions, then new ones. What the desk cannot do. Move money, pay bills, open or close accounts, apply for credit, or sign in as you. Who helps the desk. To read statements and write replies, First Officer uses an AI language service run by an outside provider, named in our privacy policy. It gets only the parts each job needs and cannot train on your data. The privacy policy says what it may keep and for how long. How long we keep it. While the account is connected. Disconnect and we stop reading it and delete what we read. I allow read-only access to the accounts I choose.";
const READY={ok:true,status:"ready",purchases:214,from:"2026-10-04",to:"2026-12-30",totalCents:4821090,kinds:[{kind:"Advertising",cents:2210000,purchases:40,mostOn:"Visa ending 4242"},{kind:"Travel",cents:900000,purchases:12,mostOn:null}]};
/* a bank as the database holds it: the label, the stored status, whether a first read came in, and whether the last read was turned away */
const bank=(account,x)=>({account,status:"active",read:true,out:false,...x}),chase=bank("Chase (item_c1)"),amex=bank("Amex (item_a1)",{status:"reauth_required"}),noname=bank("item_n9");
const idOf=a=>(/\(([^()]+)\)\s*$/.exec(a)||[0,a])[1],nameOf=a=>a.replace(/\s*\([^()]+\)\s*$/,""),signIn=b=>b.status==="reauth_required"||b.out;

/* The servers, each as it really answers.
   fo-connection-state knows the stored status alone. fo-plaid-link's state also knows a first read that never came in and a read the
   bank turned away: "connected", "syncing" or "reauth_required", in the order of the label. Its first look names the banks without the id.
   links: "first*" opens everything. "back*" is the way back from Plaid: finalize, state, first look, and reconnected for its own bank only,
   d.link and d.again being what it was made for. Anything else has run out.
   d.bank walks what Plaid's session says on each finalize: "open", "left", "notice" (the notice has it, not stored yet), "done".
   d.live is the function from before this page. */
function desk(d={}){
  d=Object.assign({live:false,on:true,tier:"signature",consent:true,banks:[],bank:["done"],looks:[{ok:true,status:"reading"}],version:"web-v1",proofs:["proof","appproof","lookproof"],stored:false,adds:{...chase,read:false},link:"link-1",again:null,over:{}},d);
  const no=(s,error,more)=>({_s:s,ok:false,error,...more}),next=a=>a.length>1?a.shift():a[0],put=f=>{d.banks=d.banks.map(b=>({...b,...f(b)}))};
  d.stateRows=()=>[...d.banks].sort((a,b)=>a.account<b.account?-1:1).map(b=>({provider:"plaid",account:b.account,status:signIn(b)?"reauth_required":b.read?"connected":"syncing"}));
  const look=()=>{
    if(!d.banks.length)return no(404,"no_bank");
    const j={desk_next:false,readyBy:null,accounts:[],...next(d.looks)};
    if(j.status==="sign_in"){put(()=>({out:true}));j.banks=d.banks.map(b=>nameOf(b.account)).sort()}
    if(j.status==="empty"||j.status==="ready"&&!j.more_coming)put(b=>signIn(b)?{}:{read:true});
    return j;
  };
  d.answer=(fn,body,url)=>{
    const over=d.over[body?body.action:fn];if(over){const r=typeof over==="function"?over(body):over;if(r)return r}
    if(fn==="fo-connection-state"){
      const on=d.banks.filter(b=>b.status==="active").length;
      return /^first/.test(url.searchParams.get("t")||"")?{tier:d.tier,persona:{first_name:"Dana"},rungs:{snapshots:{status:"available",enabled:true,cap:0,connected:0},inbox:{status:"available",enabled:true,cap:50,connected:0,accounts:[]},
        spend:{status:d.tier!=="signature"?"locked_tier":on?"active":"available",enabled:d.tier==="signature",cap:50,connected:on,accounts:d.banks.map(b=>({provider:"plaid",account:b.account,status:b.status}))}}}:{_s:401,error:"invalid_or_expired_token"};
    }
    const t=body.t||"",a=body.action,proved=d.proofs.includes(body.mfa),back=/^back/.test(t)&&!d.live&&["finalize","reconnected","state","first_look"].includes(a);
    if(!/^first/.test(t)&&!back&&!(d.live&&/^back/.test(t)))return no(401,"invalid_or_expired_token");
    if(fn==="fo-webauthn")return a==="options"?{ok:true,mode:d.mode||"register",challenge_ref:"r1",options:{challenge:"AQL6",user:{id:"AQI"},excludeCredentials:[],allowCredentials:[{id:"AQI",type:"public-key"}]}}:{ok:true,mfa:"proof"};
    if(d.tier!=="signature")return no(403,"locked_tier");
    if(d.live){
      if(a!=="finalize"&&!proved)return no(401,"mfa_required");
      if(a!=="finalize")return no(400,"unknown_action");
      if(!body.link_token)return no(400,"missing_link_token");
      return d.stored?no(409,"token_already_used"):(d.stored=true,d.banks=d.banks.concat(d.adds),{ok:true,stored:1});
    }
    if(!d.on&&["state","first_look"].includes(a))return no(404,"off");
    if(a==="state")return{ok:true,consent:d.consent,version:d.version,words:WORDS,persona:{first_name:"Dana"},rungs:{spend:{status:"available",accounts:d.stateRows()}}};
    if(a==="first_look")return!proved&&!(back&&d.stored)?no(401,"mfa_required"):d.consent?look():no(403,"consent_required");
    const itsOwn=back&&a==="reconnected"&&d.again&&idOf(body.item||"")===idOf(d.again);
    if(a!=="finalize"&&!itsOwn&&!proved)return no(401,"mfa_required");
    if(a==="consent"){if(body.version!==d.version)return no(422,"bad_version");d.consent=body.granted===true;return{ok:true}}
    if(a==="create_link_token"){
      if(body.reconnect){if(!d.banks.some(b=>b.account===body.reconnect))return no(404,"unknown_item");d.again=body.reconnect}
      else if(!d.consent)return no(403,"consent_required");
      return{ok:true,hosted_link_url:"https://secure.plaid.com/hl/abc",link_token:"link-1"};
    }
    if(a==="finalize"){
      const done=already=>({ok:true,stored:1,...(already?{already}:{}),look:"lookproof"});
      if(!body.link_token&&!back)return no(400,"missing_link_token");
      if(body.link_token&&body.link_token!==d.link)return no(403,"not_theirs");
      if(d.stored)return done(true);
      if(!body.link_token)return no(404,"no_public_token_yet",{closed:false});
      const s=next(d.bank);
      if(s==="open")return no(404,"no_public_token_yet",{closed:false});
      if(s==="left")return no(404,"no_public_token_yet",{closed:true});
      if(!d.consent)return no(403,"consent_required");
      if(s==="notice")return no(202,"still_linking");
      d.stored=true;d.banks=d.banks.concat(d.adds);return done();
    }
    if(a==="reconnected"){const b=d.banks.find(x=>x.account===body.item);if(!b)return no(404,"unknown_item");if(d.signedOut)return no(409,"still_signed_out");d.banks=d.banks.map(x=>x===b?{...b,status:"active",out:false}:x);return{ok:true}}
    return no(400,"unknown_action");
  };
  return d;
}
const NOTALLOWED=()=>Object.assign(new Error("x"),{name:"NotAllowedError"});
async function page(url,d,o={}){
  const calls=[],gone=[],copied=[],w=new JSDOM(html,{url:"https://firstofficer.upnonstop.com/connect"+url,runScripts:"outside-only",pretendToBeVisual:true}).window,D=w.document;
  Object.entries(o.tab||{}).forEach(([k,v])=>w.sessionStorage.setItem(k,v));Object.entries(o.disk||{}).forEach(([k,v])=>w.localStorage.setItem(k,v));
  Object.entries(o.kept||{}).forEach(([k,v])=>w.sessionStorage.setItem("fo.cx."+k,JSON.stringify({v,x:Date.now()+6e4})));
  w.foTick=TICK;w.foLimit=o.limit||2000;w.foGo=u=>gone.push(u);w.scrollTo=()=>{};
  if(o.clip)Object.defineProperty(w.navigator,"clipboard",{value:{writeText:async x=>{if(o.clip==="refused")throw NOTALLOWED();copied.push(x)}}});
  const p={w,D,calls,gone,copied,shut:o.shut||0};
  if(!o.nokey){const b=()=>new Uint8Array([1,2,250]).buffer,key=k=>async a=>{calls.push(["key",k,a]);if(p.shut-->0)throw NOTALLOWED();return{id:"c",rawId:b(),type:"public-key",response:{clientDataJSON:b(),attestationObject:b(),authenticatorData:b(),signature:b(),userHandle:null}}};
    w.PublicKeyCredential=function(){};Object.defineProperty(w.navigator,"credentials",{value:{create:key("create"),get:key("get")}})}
  w.fetch=(u,i={})=>new Promise((yes,no)=>{
    const at=new URL(u),fn=at.pathname.split("/v1/")[1],body=i.body?JSON.parse(i.body):null;calls.push([fn,body&&body.action,body]);
    if(i.signal)i.signal.addEventListener("abort",()=>no(new Error("aborted")));
    const r=d.answer(fn,body,at);if(r==="hang")return;if(r==="drop")return no(new TypeError("Failed to fetch"));
    setTimeout(()=>yes({status:r._s||200,ok:(r._s||200)<400,json:async()=>{const{_s,...j}=r;return j}}),0)});
  w.eval(js);
  Object.assign(p,{t:()=>D.getElementById("main").textContent.replace(/\s+/g," "),h:()=>(D.querySelector("#main h1")||{textContent:""}).textContent,
    b:x=>[...D.querySelectorAll("#main button,#main a")].find(e=>e.textContent===x),did:a=>calls.filter(c=>c[1]===a),
    till:async(f,ms=1500)=>{const e=Date.now()+ms;while(Date.now()<e){if(f())return true;await sleep(5)}return false},
    tap:async x=>{const e=p.b(x);if(!e)throw new Error("no button "+x+" in: "+p.t().slice(0,300));e.click();await sleep(60)},
    allow:()=>{const y=D.getElementById("cx-yes");y.click();y.dispatchEvent(new w.Event("change"))},
    hrefs:()=>[...D.querySelectorAll("#main a")].map(a=>a.getAttribute("href")),states:()=>[...D.querySelectorAll(".cx-bn small")].map(x=>x.textContent),
    note:()=>(D.querySelector("#main .cx-err")||{textContent:""}).textContent,
    tab:()=>Object.fromEntries(Object.keys(w.sessionStorage).map(k=>[k,w.sessionStorage.getItem(k)])),disk:()=>Object.fromEntries(Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)]))});
  await sleep(o.settle||60);return p;
}
const BACK="?t=back1&status=connected_spend&finalize=1",safe=(name,f)=>()=>f().catch(e=>ok(name+" (ran)",false,e.message));
/* to Plaid and back in the same tab, as a phone does it */
async function round(d,o={}){const p=await page("?t=first1",d);if(p.D.getElementById("cx-yes"))p.allow();await p.tap(d.banks.length?"Connect another":"Choose your bank");return page(BACK,d,{tab:p.tab(),disk:p.disk(),settle:o.settle||120})}

/* one after the other: they are timed */
(async list=>{for(const f of list)await f()})([
safe("start",async()=>{const d=desk({consent:false}),p=await page("?t=first1",d);
  ok("the owner's name and the bank words show",/Dana, connect your bank/.test(p.t())&&/What the desk cannot do\. Move money, pay bills/.test(p.t()),p.t());
  ok("the words are the ones on record, none dropped",(p.D.getElementById("cx-words").textContent+p.D.querySelector(".cx-tick").textContent).replace(/\s/g,"")===WORDS.replace(/\s/g,""));
  ok("the box starts empty and the button waits for it",!p.D.getElementById("cx-yes").checked&&p.b("Choose your bank").disabled);
  p.b("Choose your bank").click();await sleep(30);ok("nothing is recorded without the tick",!p.did("consent").length&&!p.gone.length);
  p.allow();await p.tap("Choose your bank");
  const order=p.calls.map(c=>c[1]).filter(x=>["create","verify","consent","create_link_token"].includes(x));
  ok("phone check, then the yes, then the bank, in that order",order.join()==="create,verify,consent,create_link_token",order);
  const c=p.did("consent")[0][2];ok("the yes carries the version read",c.version==="web-v1"&&c.granted===true&&c.mfa==="proof",c);
  ok("and it opens Plaid's own page",p.gone[0]==="https://secure.plaid.com/hl/abc",p.gone);
  ok("the link is kept for the way back; no proof and no bank page link on disk",/link-1/.test(p.disk()["fo.cx.link"])&&!p.disk()["fo.cx.mfa"]&&!/first1/.test(JSON.stringify(p.disk())),p.disk());
  ok("the page says the desk is software, and promises no time",/The desk is software/.test(p.t())&&!/minutes after|brings? your first/i.test(p.t()+js),p.t());}),
safe("app",async()=>{const p=await page("?t=first1&from=app#m=appproof",desk());
  ok("from the app: link and proof leave the address bar",p.w.location.href==="https://firstofficer.upnonstop.com/connect",p.w.location.href);
  ok("already allowed: only the button",/You already allowed this/.test(p.t())&&!p.D.getElementById("cx-yes"));
  await p.tap("Choose your bank");ok("no second phone check",!p.did("options").length&&!p.did("create").length&&p.did("create_link_token")[0][2].mfa==="appproof");
  ok("a way back to the app shows",!p.D.getElementById("cx-app").hidden);
  const q=await page("?t=first2",desk(),{tab:p.tab(),disk:p.disk()});ok("a later WhatsApp link in the same browser is not called the app's",q.D.getElementById("cx-app").hidden&&!/"app"/.test(q.disk()["fo.cx.from"]||""),q.disk());}),
safe("evil",async()=>{const p=await page("?t=first1",desk({over:{create_link_token:{ok:true,hosted_link_url:"https://plaid.com.evil.example/x",link_token:"l"}}}));await p.tap("Choose your bank");ok("it opens nothing but Plaid",!p.gone.length&&/Nothing was linked/.test(p.t()),p.t());}),
safe("stale proof",async()=>{const p=await page("?t=first1#m=old",desk({mode:"authenticate"}));await p.tap("Choose your bank");ok("an old proof is checked again, once",p.did("get").length===1&&p.gone.length===1,p.calls.map(c=>c[1]));}),

/* 1 */
safe("1 closed early",async()=>{const d=desk({consent:true,banks:[chase],bank:["left"]}),p=await round(d);
  ok("1 closed early with a bank already there: nothing new was linked, said plainly",/Nothing new was linked/.test(p.h())&&!/is linked/.test(p.t())&&p.did("finalize").length===1,[p.h(),p.did("finalize").length]);
  await p.tap("Start again");ok("1 start again uses the link they opened first",/Your bank connections/.test(p.h())&&!!p.b("Connect another"),p.t());await p.tap("Connect another");ok("1 and it opens Plaid again",p.gone.length===1&&p.did("create_link_token")[0][2].t==="first1",p.did("create_link_token"));
  const q=await page(BACK,desk({bank:["left"]}),{kept:{link:"link-1",had:[]}});ok("1 closed early and the first link is gone: a fresh link is the way",/Nothing new was linked/.test(q.h())&&/Reply CONNECT/.test(q.t())&&!q.b("Start again"),q.t());}),
safe("1 used token",async()=>{const d=desk({banks:[chase],over:{finalize:{_s:409,ok:false,error:"token_already_used"}}}),p=await round(d,{settle:250});
  ok("1 a used token is not a bank linked",!/is linked/.test(p.t())&&/We don't see your bank yet/.test(p.h()),p.t());
  const e=desk({over:{finalize:b=>{e.banks=[chase];return{_s:409,ok:false,error:"token_already_used"}}}}),q=await round(e,{settle:250});ok("1 unless the list shows a bank that was not there before",/Your bank is linked/.test(q.h()),q.t());}),
safe("1 waits",async()=>{const d=desk({bank:["open","open","notice","notice","notice","notice","notice","notice","notice","done"],looks:[{ok:true,status:"reading"},{ok:true,status:"reading"},READY]}),p=await round(d,{settle:100});await p.till(()=>/\$48,211/.test(p.t()));
  ok("1 not there yet and still linking: it keeps asking, then linked",p.did("finalize").length===10&&/Your bank is linked/.test(p.h()),[p.did("finalize").length,p.h()]);
  ok("the bank shows by its name, no internal id",/Chase/.test(p.t())&&!/item_c1/.test(p.t()));
  ok("the first look arrives by itself, with the way back's own link",/\$48,211/.test(p.t())&&p.did("first_look")[0][2].t==="back1"&&!p.did("create").length,p.t());
  ok("a reload won't finish twice",p.w.location.href==="https://firstofficer.upnonstop.com/connect"&&!p.disk()["fo.cx.link"]&&!/"leg":"finalize"/.test(p.tab()["fo.cx.t"]),p.tab());
  const r=await page("",d,{tab:p.tab()});ok("and shows the bank, not a new link",/Your bank connections/.test(r.h())&&!r.did("finalize").length,r.h());}),
safe("1 server trouble",async()=>{let k=0;const d=desk({over:{finalize:()=>++k<4?[{_s:503,ok:false,error:"try_again"},"drop",{_s:400,ok:false,error:"plaid_500"}][k-1]:null}}),p=await round(d,{settle:200});ok("1 a 503, a dropped call or Plaid's hiccup: asks again",k===4&&/Your bank is linked/.test(p.h()),[k,p.h()]);}),
safe("1 never",async()=>{const d=desk({bank:["open"]}),p=await round(d,{settle:100});await p.till(()=>/don't see/.test(p.h()));ok("1 no answer after a while: no claim either way",/We don't see your bank yet/.test(p.h())&&p.did("finalize").length===20&&!!p.b("Check again"),[p.t(),p.did("finalize").length]);d.bank=["done"];await p.tap("Check again");ok("1 check again finds it",await p.till(()=>/Your bank is linked/.test(p.h())),p.h());}),
safe("1 yes taken back",async()=>{const d=desk(),p=await page("?t=first1",d);await p.tap("Choose your bank");d.consent=false;const q=await page(BACK,d,{tab:p.tab(),disk:p.disk()});ok("1 the yes was taken back meanwhile: said, and asked for again",/yes was taken back/.test(q.note())&&!!q.D.getElementById("cx-yes")&&!q.D.getElementById("cx-yes").checked,q.t());}),
/* 2 */
safe("2 other browser",async()=>{const d=desk(),p=await page(BACK,d,{settle:40});ok("2 another browser: looks for the bank and says why",/Linking your bank/.test(p.h())&&/different browser/.test(p.t()),p.t());d.banks=[bank("Chase (item_c1)",{read:false})];d.stored=true;ok("2 a bank that turns up is linked",await p.till(()=>/Your bank is linked/.test(p.h())),p.h());
  const q=await page(BACK,desk(),{settle:40});await q.till(()=>/don't see/.test(q.h()));ok("2 none turns up: explained, after about 30 seconds of asking",/We don't see your bank yet/.test(q.h())&&q.did("finalize").length===10&&!q.did("finalize").some(b=>b.link_token),q.t());
  const o=await page(BACK.replace("back1","first1"),desk({live:true}),{settle:40});await o.till(()=>/don't see/.test(o.h()));ok("2 a desk that can't tell by the way back: watched for in the list instead",/We don't see your bank yet/.test(o.h())&&o.did("finalize").length===1&&o.calls.filter(c=>c[0]==="fo-connection-state").length>=10,[o.did("finalize").length,o.t()]);
  const r=await page(BACK,desk({banks:[chase]}),{settle:40});await r.till(()=>/connections/.test(r.h()));ok("2 a bank that was there all along is not called new",/Your bank connections/.test(r.h())&&/can't tell which bank is new/.test(r.note()),r.t());
  ok("2 with only the way back in hand, nothing is offered that it can't do",!r.b("Connect another")&&!r.b("Disconnect")&&/open a fresh link/.test(r.t()),r.t());}),
/* 3 */
safe("3 back button",async()=>{const p=await page("?t=first1",desk());await p.tap("Choose your bank");ok("the button is off while Plaid opens",p.D.querySelector("#main button").disabled);
  const show=x=>{const e=new p.w.Event("pageshow");Object.defineProperty(e,"persisted",{value:x});p.w.dispatchEvent(e)};
  show(false);await sleep(30);ok("3 an ordinary load is left alone",p.did("state").length===1);show(true);await sleep(60);ok("3 brought back by the back button: read again, the button works",!!p.b("Choose your bank")&&!p.b("Choose your bank").disabled&&p.did("state").length===2,p.t());
  const r=await page("",desk(),{tab:p.tab()});ok("3 and so does a full reload, with no link in the address",/connect your bank/.test(r.h()),r.h());}),
/* 4 */
safe("4 state drops",async()=>{const d=desk();const p0=await page("?t=first1",d);await p0.tap("Choose your bank");d.over.state="drop";const p=await page(BACK,d,{tab:p0.tab(),disk:p0.disk(),settle:120});
  ok("4 linked, then the state call drops: linked stays said",/Your bank is linked/.test(p.h())&&!/Nothing was linked/.test(p.t()),p.t());delete d.over.state;await p.tap("Load the list");ok("4 and the list loads on a tap",/Chase/.test(p.t())&&/Your bank is linked/.test(p.h()),p.t());
  const e=desk(),e0=await page("?t=first1",e);await e0.tap("Choose your bank");e.over["fo-connection-state"]=e.over.state={_s:401,error:"invalid_or_expired_token"};const x=await page(BACK,e,{tab:e0.tab(),disk:e0.disk(),settle:120});ok("4 linked as the link ran out: linked stays said, no button that can't work",/Your bank is linked/.test(x.h())&&/link has run out, so your banks aren't listed/.test(x.t())&&!x.b("Load the list"),x.t());
  const q=await page("?t=first1",desk({over:{state:"drop","fo-connection-state":"drop"}}));ok("4 no connection: says so with a retry, and claims nothing",/couldn't load/.test(q.h())&&!!q.b("Try again")&&!/Nothing was linked/.test(q.t()),q.t());}),
/* 5 */
safe("5 plan",async()=>{const p=await page("?t=first1",desk({tier:"classic"}));ok("5 a plan with no bank link: the plan screen, no retry",/isn't open on your account yet/.test(p.h())&&/plan doesn't include/.test(p.t())&&!p.b("Try again"),p.t());
  const q=await page("?t=first1",desk({banks:[chase],over:{create_link_token:{_s:403,ok:false,error:"at_capacity"}}}));await q.tap("Connect another");ok("no spot left: says so",/Every bank spot/.test(q.t()),q.t());}),
/* 6 */
safe("6 before the release",async()=>{const p=await page("?t=first1",desk({live:true})),a=p.b("See what the desk sees today");ok("6 today's function: not open yet, not run out",/isn't open yet/.test(p.h())&&!/run out/.test(p.t())&&!p.b("Choose your bank"),p.t());
  ok("6 and the page that shows their connections is one tap away",!!a&&a.getAttribute("href")==="trust.html?t=first1#sees",a&&a.href);
  const m=await page("?t=first1&status=connected",desk({live:true}));ok("6 an inbox connected today still hears it",/Your inbox is connected/.test(m.note())&&/isn't open yet/.test(m.h()),m.t());
  const o=await page("?t=first1",desk({on:false}));ok("6 switched off reads the same",/isn't open yet/.test(o.h()),o.t());
  const x=await page("?t=old",desk());ok("6 a link that ran out says how to get a fresh one",/has run out/.test(x.h())&&/Reply CONNECT/.test(x.t()));const y=await page("?t=old&from=app",desk());ok("and in the app it says the app's way",/tap Connect your bank/.test(y.t())&&!/CONNECT/.test(y.t()),y.t());}),
/* 7 */
...[["a 503",{_s:503,ok:false,error:"try_again"}],["a dropped connection","drop"]].map(([w,r])=>safe("7 "+w,async()=>{const p=await page("?t=first1#m=proof",desk({consent:false,over:{consent:r}}));p.allow();await p.tap("Choose your bank");
  ok("7 "+w+" on the yes is not changed words",!/words changed/.test(p.t())&&/couldn't record your yes/.test(p.note())&&p.D.getElementById("cx-yes").checked&&!p.b("Choose your bank").disabled&&!p.gone.length,p.note());})),
safe("7 words",async()=>{const d=desk({consent:false}),p=await page("?t=first1",d);d.version="web-v2";p.allow();await p.tap("Choose your bank");ok("7 the words did change: asked again, box empty",/words changed/.test(p.note())&&!p.D.getElementById("cx-yes").checked&&!p.gone.length,p.t());
  d.consent=true;const q=await page("?t=first1",d);d.consent=false;await q.tap("Choose your bank");ok("7 the yes is gone at the bank step: asked for, and not called changed words",/needs your yes/.test(q.note())&&!/words changed/.test(q.t())&&!!q.D.getElementById("cx-yes"),q.t());}),
/* 8 */
safe("8 what it can read",async()=>{const p=await round(desk({looks:[READY]}));ok("8 linked says what the words on record say",/purchases, statement balances and card names on the accounts you chose/.test(p.t())&&!/nothing else/.test(p.t()),p.t());}),
/* 9 */
safe("9 no link",async()=>{const p=await page("?oauth_state_id=abc",desk());ok("9 back from a bank without a link: the way back in",/sent you back/.test(p.h())&&/Reply CONNECT/.test(p.t())&&!p.calls.length,p.t());
  const q=await page("?finalize=1",desk());ok("9 finalize without a link: run out, not a blank page",/has run out/.test(q.h()),q.t());
  const r=await page("?oauth_state_id=abc",desk(),{kept:{t:{t:"first1",back:false,leg:""}}});ok("9 with the link still in this tab it carries on",/connect your bank/.test(r.h())&&/sent you back/.test(r.note()),r.t());
  const s=await page("?t=first1",desk({over:{state:"hang","fo-connection-state":"hang"}}),{limit:50,settle:150});ok("9 a call that never answers ends, with a retry",/couldn't load/.test(s.h())&&!!s.b("Try again"),s.t());
  const late=new JSDOM(raw).window.document,tag=late.querySelector("script[src]");ok("9 no script: words and a way on, in the page itself",/taking longer than usual/.test(late.querySelector(".cx-late").textContent)&&!!tag&&/\.cx-stuck \.cx-late\{visibility:visible/.test(css)&&/<noscript><div[\s\S]*needs JavaScript/.test(raw));}),
safe("9 gate",async()=>{const code=/<script id="cx-gate">([\s\S]*?)<\/script>/.exec(raw)[1];let heard=null;const run=(search,kept)=>{let to=null;new Function("location","sessionStorage","addEventListener",code)({search,replace:u=>to=u},{getItem:()=>kept},(k,f,early)=>{if(k==="error"&&early)heard=f});return to};
  ok("a visitor with no link goes to the Trust page",run("",null)==="trust.html#connect"&&run("?utm=1",null)==="trust.html#connect");ok("a reload of a client's page, and every way back, stays",[["","x"],["?status=expired",null],["?t=a",null],["?oauth_state_id=a",null],["?finalize=1",null]].every(([s,k])=>run(s,k)===null));
  const page0={className:""},was=global.document;global.document={documentElement:page0};if(heard)heard({target:{tagName:"IMG"}});const img=page0.className;if(heard)heard({target:{tagName:"SCRIPT"}});global.document=was;
  ok("the page's own script not loading shows the way on at once, a picture doesn't",!img&&page0.className==="cx-stuck",page0)}),
/* 10 */
safe("10 disconnect",async()=>{const d=desk({banks:[chase]}),p=await page("?t=first1",d);await p.tap("Disconnect");ok("disconnect asks once and says what happens",/Disconnecting Chase stops the reading and deletes what was read\. Cards and balances you told us directly stay\./.test(p.t())&&!p.gone.length&&p.D.activeElement.textContent==="Yes, disconnect");
  await p.tap("Keep it");ok("keep it: the warning goes and the keyboard stays there",!p.gone.length&&!p.note()&&p.D.activeElement===p.b("Disconnect"),[p.note(),p.D.activeElement.outerHTML.slice(0,80)]);
  await p.tap("Disconnect");await p.tap("Yes, disconnect");ok("yes disconnects that bank",/action=disconnect&account=Chase%20\(item_c1\)&t=first1$/.test(p.gone[0]),p.gone);
  const go=(u,x={})=>page(u,x.d||desk({banks:[chase]}),{tab:p.tab()});
  const a=await go("?t=first1&status=disconnected",{d:desk()});ok("10 disconnected: by name, as good news",/Chase is disconnected\..*deleted what it read\. Cards and balances you told us directly stay\.$/.test(a.note())&&!!a.D.querySelector(".cx-err.ok"),a.note());
  const a2=await go("?status=disconnected",{d:desk()});ok("10 also when the server sends no link back",/Chase is disconnected/.test(a2.note())&&/connect your bank/.test(a2.h()),a2.t());
  const a3=await page("?t=first1&status=disconnected",desk());ok("10 an inbox taken off claims no deletion",/^Disconnected\. The desk stopped reading it\. Cards and balances you told us directly stay\.$/.test(a3.note()),a3.note());
  const e=await go("?status=expired");ok("10 expired: the bank is still connected, and how to go on",/run out/.test(e.h())&&/nothing was disconnected/.test(e.t())&&/Reply CONNECT/.test(e.t()),e.t());const e2=await page("?status=expired",desk());ok("10 the same with nothing kept",/nothing was disconnected/.test(e2.t()),e2.t());
  for(const [s,w] of [["failed",/didn't go through/],["error",/didn't go through/],["connected",/inbox is connected/],["cancelled",/stopped before the end/],["used",/used once already/]]){const x=await go("?t=first1&status="+s);ok("10 status "+s,w.test(x.note())&&x.w.location.search==="",[x.note(),x.w.location.search])}
  const x=await page("?t=first1&status=constructor",desk());ok("10 a made-up status is nothing",!x.note()&&/connect your bank/.test(x.h()),x.t());
  const y=await page("?t=old&status=disconnected",desk());ok("10 disconnected on the link's last minute: still said",/Disconnected/.test(y.note())&&/run out/.test(y.h()),y.t());}),
/* 11 */
safe("11 ready",async()=>{const p=await round(desk({looks:[READY]}));ok("11 the dates of the purchases, never the last so many days",/214 purchases from Oct 4 to Dec 30, 2026, net of refunds, from your linked accounts\./.test(p.t())&&!/over the last/.test(p.t())&&/Mostly on Visa ending 4242/.test(p.t()),p.t());
  ok("11 the desk's list is named only when there is one",!/desk's list/.test(p.t()));const a=p.did("first_look").length;await sleep(100);ok("11 and it stops asking",p.did("first_look").length===a);
  const q=await round(desk({looks:[{...READY,from:"2025-11-02",to:"2026-01-05",desk_next:true}]}));ok("11 two years: both named",/from Nov 2, 2025 to Jan 5, 2026/.test(q.t())&&/on the desk's list/.test(q.t()),q.t());}),
safe("11 more coming",async()=>{const p=await round(desk({looks:[{...READY,more_coming:true},{...READY,more_coming:true},{...READY,more_coming:true},{...READY,purchases:300,totalCents:6000000}]}),{settle:90});
  ok("11 a bank still being read: the first numbers, then the rest",await p.till(()=>/\$60,000/.test(p.t()))&&p.did("first_look").length===4&&!/Another bank/.test(p.t()),p.t());
  const q=await round(desk({looks:[{...READY,more_coming:true}]}),{settle:60});ok("11 and it says so meanwhile",/Another bank is still being read/.test(q.t())&&/\$48,211/.test(q.t()),q.t());await sleep(18*TICK+200);const a=q.did("first_look").length;await sleep(100);ok("11 it stops there too, numbers kept",q.did("first_look").length===a&&/\$48,211/.test(q.t()));}),
safe("11 endings",async()=>{const one=async(look,o)=>{const p=await round(desk(look._s?{over:{first_look:look},...o}:{looks:[look],...o}));const a=p.did("first_look").length;await sleep(100);return{p,once:a===1&&p.did("first_look").length===1,t:p.t()}};
  let r=await one({ok:true,status:"empty"});ok("11 empty: said once, done",r.once&&/found no purchases/.test(r.t),r.t);
  r=await one({ok:true,status:"sign_in"});ok("11 sign in: the bank is named",r.once&&/Chase needs you to sign in again/.test(r.t),r.t);
  r=await one({_s:403,ok:false,error:"consent_required"});ok("11 a 403 stops at once, and claims no yes was ever given",r.once&&/no yes on record/.test(r.t)&&!/taken back/.test(r.t),r.t);
  r=await one({_s:404,ok:false,error:"no_bank"});ok("11 the bank went away meanwhile: not called linked",r.once&&/No bank is linked now/.test(r.t)&&!/stays linked/.test(r.t),r.t);
  r=await one({_s:404,ok:false,error:"off"});ok("11 a 404 stops at once",r.once&&/isn't open yet/.test(r.t),r.t);
  r=await one({_s:401,ok:false,error:"invalid_or_expired_token"});ok("11 the link ran out: the bank stays linked",r.once&&/Your bank stays linked/.test(r.t),r.t);}),
safe("11 never settles",async()=>{const p=await round(desk({looks:[{ok:true,status:"reading"}]}),{settle:60});ok("11 reading says so",/Reading your purchases now/.test(p.t()),p.t());
  let rewrites=0;new p.w.MutationObserver(()=>rewrites++).observe(p.D.querySelector(".cx-look"),{childList:true,subtree:true,characterData:true});await sleep(100);ok("the page is not redrawn, or spoken, on every poll",rewrites===0&&p.did("first_look").length>3,rewrites);
  await sleep(18*TICK+150);const a=p.did("first_look").length;await sleep(150);ok("11 it stops after about 3 minutes, with true words and a way to look again",p.did("first_look").length===a&&a<=19&&/hasn't sent your purchases yet/.test(p.t())&&!!p.b("Check again"),[a,p.did("first_look").length,p.t()]);
  await p.tap("Check again");ok("11 check again asks again",p.did("first_look").length>a);}),
safe("11 phone check",async()=>{const d=desk({banks:[chase],looks:[READY]}),p=await page("?t=first1",d);ok("no proof: figures wait for the phone check",!!p.b("Show my first look")&&!p.did("first_look").length);await p.tap("Show my first look");ok("then they show, and the keyboard is on them",/\$48,211/.test(p.t())&&p.D.activeElement.textContent==="Your first look",p.t());
  const q=await page(BACK,desk({banks:[chase]}),{kept:{link:"link-1",had:[]},settle:120});ok("a way back the server won't show figures to asks for the phone, and never loops",q.did("first_look").length<=20,q.did("first_look").length);}),
/* 12 */
safe("12 passkey",async()=>{const p=await page("?t=first1&from=app",desk(),{shut:2,clip:true});await p.tap("Choose your bank");ok("the phone check closed once: says so, can try again",/closed before it finished/.test(p.note())&&!p.b("Choose your bank").disabled&&!p.did("create_link_token").length,p.t());
  await p.tap("Choose your bank");ok("12 the second time: another browser, or the desk",/Safari or Chrome/.test(p.h())&&!!p.b("Copy this link")&&p.b("Message the desk").getAttribute("href")==="https://wa.me/16199404040",p.t());
  await p.tap("Copy this link");ok("12 the copied link is whole, though the address bar no longer has it",p.copied[0]==="https://firstofficer.upnonstop.com/connect?t=first1&from=app"&&!!p.b("Copied"),p.copied);
  await p.tap("Try again here");await p.tap("Choose your bank");ok("12 and here still works for a phone that can",p.gone.length===1,p.t());
  const q=await page("?t=first1",desk(),{nokey:true,clip:"refused"});await q.tap("Choose your bank");ok("a window that can't check at all: straight there",/Safari or Chrome/.test(q.h()),q.t());await q.tap("Copy this link");const f=q.D.querySelector(".cx-url");ok("12 copying refused: the link is shown, selected",!!f&&f.value==="https://firstofficer.upnonstop.com/connect?t=first1"&&f.selectionEnd===f.value.length,q.t());}),
safe("again",async()=>{const U="?t=back2&status=reconnected_spend&again=1",go=async d=>{const p=await page("?t=first1#m=proof",d);await p.tap("Sign in again");return p},late=k=>{const t={...k};delete t["fo.cx.mfa"];delete t["fo.cx.start"];return t};
  let d=desk({banks:[amex]}),p=await go(d);ok("sign in again opens that bank",p.did("create_link_token")[0][2].reconnect==="Amex (item_a1)"&&p.gone.length===1);
  d.signedOut=true;const r=await page(U,d,{tab:p.tab(),disk:p.disk()});ok("closed early: not called back",/Amex still wants a sign-in/.test(r.note())&&r.states()[0]==="Your bank wants you to sign in again",r.t());
  d=desk({banks:[amex]});p=await go(d);const g=await page(U,d,{tab:late(p.tab()),disk:p.disk()});ok("2a over 15 minutes at the bank: the way back alone finishes it, no phone check",/Amex is connected again/.test(g.note())&&/Connected, read-only/.test(g.t())&&!g.did("options").length&&g.did("reconnected")[0][2].t==="back2"&&!g.did("reconnected")[0][2].mfa,g.t());
  ok("2a and what the ended link can't open is not offered",!g.b("Show my first look")&&/first look opens from a fresh link/.test(g.t()),g.t());
  d=desk({banks:[amex,bank("Citi (item_i1)",{out:true}),chase]});await go(d);d.again="Citi (item_i1)";const o=await page(U,d);ok("2a another browser: the bank it was made for is found and finished",/Citi is connected again/.test(o.note())&&o.states().join("|")==="Your bank wants you to sign in again|Connected, read-only|Connected, read-only",[o.note(),o.states()]);
  d=desk({banks:[amex,bank("Citi (item_i1)",{out:true})]});p=await go(d);d.again="Citi (item_i1)";const k=await page(U,d,{tab:p.tab(),disk:p.disk()});ok("2a two pages open: the bank kept here is the other page's, the right one is finished",/Citi is connected again/.test(k.note()),[k.note(),k.states()]);
  d=desk({banks:[amex]});p=await go(d);d.again=null;const f=await page(U,d,{tab:Object.fromEntries(Object.entries(p.tab()).filter(([n])=>n!=="fo.cx.mfa")),disk:p.disk()});ok("2a refused: then the phone is asked",/One last check/.test(f.h())&&f.did("reconnected").length===1,f.t());await f.tap("Finish signing in again");ok("2a and that finishes it",/Amex is connected again/.test(f.note())&&f.did("reconnected").at(-1)[2].mfa==="proof",f.t());
  d=desk({banks:[amex]});p=await go(d);d.again=null;const f2=await page(U,d,{tab:late(p.tab()),disk:p.disk()});ok("2a refused and the first link is over: no dead end, a fresh link is the way",/couldn't tell which bank/.test(f2.note())&&/Reply CONNECT/.test(f2.t())&&!f2.b("Finish signing in again"),f2.t());
  d=desk({banks:[chase]});const w=await page(U,d);ok("2a the bank told the desk first: said, nothing asked",/no bank here is asking for a new sign-in/.test(w.note())&&!w.did("reconnected").length,w.t());
  let n=0;d=desk({banks:[amex],over:{reconnected:()=>++n<3?{_s:503,ok:false,error:"try_again"}:null}});p=await go(d);const y=await page(U,d,{tab:p.tab(),disk:p.disk(),settle:150});ok("2a the desk stumbles twice: asked again by itself",n===3&&/Amex is connected again/.test(y.note()),[n,y.t()]);
  d=desk({banks:[amex],over:{reconnected:"drop"}});p=await go(d);const z=await page(U,d,{tab:p.tab(),disk:p.disk(),settle:150});ok("2a no answer at all: claims nothing, and can be asked again",/couldn't confirm it yet/.test(z.h())&&!!z.b("Check again"),z.t());delete d.over.reconnected;await z.tap("Check again");await z.till(()=>/connected again/.test(z.note()));ok("2a and then it is",/Amex is connected again/.test(z.note()),z.t());
  const x=await page("?t=old&status=reconnected_spend&again=1",desk({banks:[amex]}));ok("2a the way back ran out too: says so, and what a fresh link shows",/has run out/.test(x.h())&&/fresh link shows how your bank stands/.test(x.note()),x.t());}),
safe("states",async()=>{const d=desk({banks:[bank("Chase (c)",{read:false}),bank("Amex (a)"),bank("Citi (i)",{out:true})]}),p=await page("?t=first1",d);
  ok("1a each bank's own state, a turned away read included, and the way to sign in again",p.states().join("|")==="Connected, read-only|Linked, first read under way|Your bank wants you to sign in again"&&!!p.b("Sign in again"),p.states());ok("1a one question to the desk for a visit",p.calls.length<=2,p.calls.map(c=>c[1]||c[0]));
  const e=desk({banks:[bank("Amex (item_a1)",{read:false})],looks:[...Array(8).fill({ok:true,status:"reading"}),{ok:true,status:"sign_in"}]}),q=await page("?t=first1#m=proof",e,{settle:0});ok("1a a first read under way is not called connected",await q.till(()=>/first read under way/.test(q.t()))&&!/Connected, read-only/.test(q.t()),q.t());
  ok("1a the look finds the bank wants a sign-in: the list says it too, with the button",await q.till(()=>/Your bank wants you to sign in again/.test(q.states()[0]))&&/Amex needs you to sign in again/.test(q.t())&&!!q.b("Sign in again"),q.t());
  const f=desk({banks:[bank("Amex (item_a1)",{read:false})],looks:[{ok:true,status:"reading"},{ok:true,status:"reading"},READY]}),g=await page("?t=first1#m=proof",f,{settle:20});g.b("Disconnect").click();ok("1a the first read ends: the list says connected",await g.till(()=>g.states()[0]==="Connected, read-only"),g.states());ok("1a and a question they were answering stays open",!!g.b("Yes, disconnect"),g.t());}),
/* the second list of findings */
safe("3a no yes",async()=>{const d=desk({banks:[chase],consent:false,looks:[READY]}),p=await page("?t=first1",d);
  ok("3a a bank linked with no yes on record: said as it is, never taken back or connected",/no yes on record/.test(p.t())&&!/taken back/.test(p.t())&&!/Connected, read-only/.test(p.t())&&p.states()[0]==="Linked, not being read",p.t());
  ok("3a the way to say yes is for that bank, with the words, and links no other",!!p.b("Allow reading")&&p.b("Allow reading").disabled&&!p.b("Connect another")&&!p.b("Show my first look")&&/What the desk cannot do/.test(p.t()),p.t());
  p.allow();await p.tap("Allow reading");await p.till(()=>/\$48,211/.test(p.t()));const c=p.did("consent");ok("3a it records the yes, opens no bank, and the look follows",c.length===1&&c[0][2].granted===true&&c[0][2].version==="web-v1"&&!p.did("create_link_token").length&&!p.gone.length&&/yes is on record/.test(p.note())&&/Connected, read-only/.test(p.t())&&/\$48,211/.test(p.t()),p.t());
  const e=desk({banks:[chase],consent:false}),q=await page("?t=first1#m=proof",e);e.version="web-v2";q.allow();await q.tap("Allow reading");ok("3a the words changed: asked again",/words changed/.test(q.note())&&!q.D.getElementById("cx-yes").checked&&!e.consent,q.t());
  const f=desk({banks:[chase],consent:false,over:{consent:"drop"}}),r=await page("?t=first1#m=proof",f);r.allow();await r.tap("Allow reading");ok("3a not recorded: said, and the button works again",/couldn't record your yes/.test(r.note())&&!r.b("Allow reading").disabled,r.t());
  const g=desk({banks:[chase]}),s=await page("?t=first1#m=proof",g,{settle:40});g.consent=false;await s.till(()=>/no yes on record/.test(s.t()));ok("3a taken back while the page is open: the look stops, with the way to the words",/no yes on record/.test(s.t())&&!!s.b("Read the words"),s.t());await s.tap("Read the words");ok("3a and they show",!!s.b("Allow reading"),s.t());}),
safe("4a no name",async()=>{const d=desk({banks:[noname]}),p=await page("?t=first1",d);ok("4a a bank with no name is your bank, its id never shown",/Your bank/.test(p.D.querySelector(".cx-bn").textContent)&&!/item_n9/.test(p.D.body.textContent+p.D.querySelector(".cx-acts").innerHTML),p.t());
  await p.tap("Disconnect");ok("4a in a sentence too, and the server gets the id",/Disconnecting your bank stops/.test(p.t())&&p.D.querySelector("#main").innerHTML.indexOf("item_n9")<0,p.t());await p.tap("Yes, disconnect");ok("4a the right bank is taken off",/account=item_n9&/.test(p.gone[0]),p.gone);
  const q=await page("?t=first1#m=proof",desk({banks:[noname],looks:[{ok:true,status:"sign_in"}]}));ok("4a nor in the first look",/Your bank needs you to sign in again/.test(q.t())&&!/item_n9/.test(q.t()),q.t());}),
safe("5a two pages",async()=>{const d=desk({link:"link-A",stored:true,banks:[chase],looks:[READY]}),p=await page(BACK,d,{kept:{link:"link-1",had:[]},settle:120});ok("5a the link kept here is the other page's: the way back finds its own bank",/Your bank is linked/.test(p.h())&&p.did("finalize").map(c=>c[2].link_token||"-").join()==="link-1,-",[p.h(),p.did("finalize")]);
  ok("5a and the other page's link is left for it",/link-1/.test(p.tab()["fo.cx.link"]),p.tab());
  const e=desk({link:"link-A"}),q=await page(BACK,e,{kept:{link:"link-1",had:[]},settle:60});e.stored=true;e.banks=[chase];ok("5a the notice is slower: it keeps asking until it is there",await q.till(()=>/Your bank is linked/.test(q.h())),q.t());}),
safe("6a back to the thread",async()=>{const W="https://wa.me/16199404040",p=await round(desk({looks:[READY]}));ok("6a after a bank is linked the thread opens empty",p.b("Back to WhatsApp").getAttribute("href")===W,p.hrefs());
  const q=await page("?t=first1",desk({banks:[chase]}));ok("6a on a later visit too",q.b("Back to WhatsApp").getAttribute("href")===W,q.hrefs());const r=await page("?t=old",desk());ok("6a a link that ran out opens it with CONNECT typed",r.b("Back to WhatsApp").getAttribute("href")===W+"?text=CONNECT",r.hrefs());}),
safe("7a neither word",async()=>{const both=p=>p.hrefs().some(h=>/^https:\/\/wa\.me/.test(h))&&p.hrefs().includes("firstofficer://bank-done")&&!p.b("Back to WhatsApp")&&!p.b("Back to the app"),d=desk({stored:true,banks:[chase],looks:[READY]});
  const p=await page(BACK,d,{settle:120});ok("7a linked, back in another browser: words that fit the app and the thread",/is linked/.test(p.h())&&both(p)&&/tap Connect your bank in the app/.test(p.t())&&/Reply CONNECT/.test(p.t()),p.t());
  const q=await page("?t=old2&status=connected_spend&finalize=1",desk());ok("7a run out there: the same",/run out/.test(q.h())&&both(q)&&/tap Connect your bank in the app/.test(q.t()),q.t());
  const a=await page("?t=first1&from=app#m=appproof",desk());await a.tap("Choose your bank");const b=await page(BACK,desk(),{tab:a.tab(),disk:a.disk(),settle:120});ok("7a the same browser still knows it was the app",!!b.b("Back to the app")&&!b.b("Back to WhatsApp"),b.t());}),
safe("storage",async()=>{const w=new JSDOM(html,{url:"https://firstofficer.upnonstop.com/connect?t=first1",runScripts:"outside-only",pretendToBeVisual:true}).window,d=desk();["sessionStorage","localStorage"].forEach(k=>Object.defineProperty(w,k,{get(){throw new Error("blocked")}}));w.scrollTo=()=>{};w.fetch=async(u,i)=>{const at=new URL(u),r=d.answer(at.pathname.split("/v1/")[1],i.body?JSON.parse(i.body):null,at);return{status:r._s||200,json:async()=>r}};w.eval(js);await sleep(60);
  ok("storage blocked: the page works and the link stays in the address, so a reload does too",/connect your bank/.test(w.document.getElementById("main").textContent)&&w.location.search==="?t=first1",w.location.href);}),
]).then(()=>{
  const all=raw+js,doc=new JSDOM(raw).window.document,main=doc.getElementById("main");
  ok("no other host, dash or exclamation in the copy",!/[\u2014\u2013\u2015]/.test(all)&&!/[a-z]!["\s<]/.test(js.replace(/!==?/g,""))&&!/cdn\.plaid/.test(all));
  /* the page's own rule on what may run, held against everything the page, its styles and its script bring in */
  const csp=doc.querySelector('meta[http-equiv="Content-Security-Policy"]'),rule=Object.fromEntries((csp?csp.getAttribute("content"):"").split(";").map(x=>x.trim().split(/\s+/)).map(([k,...v])=>[k,v])),HOME="https://firstofficer.upnonstop.com/";
  const may=(kind,url)=>{const u=new URL(url,HOME);return(rule[kind]||rule["default-src"]||["*"]).some(x=>x==="*"||x==="'self'"&&u.origin===new URL(HOME).origin||x===u.protocol||/^https:/.test(x)&&u.href.startsWith(x))},mark=(kind,text)=>(rule[kind]||[]).includes("'sha256-"+require("crypto").createHash("sha256").update(text).digest("base64")+"'");
  const at=(q,a)=>[...doc.querySelectorAll(q)].map(e=>e.getAttribute(a)),urls=(f,dir)=>[...read(f).matchAll(/url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)/g)].map(m=>m[1]||m[2]||m[3]).map(u=>/^data:/.test(u)?u:new URL(u,HOME+dir).href),sheets=at('link[rel="stylesheet"]',"href"),inCss=sheets.flatMap(f=>urls(f,"assets/"));
  const needs=[...at("script[src]","src").map(u=>["script-src",u]),...sheets.map(u=>["style-src",u]),...at('link[rel="preload"][as="font"]',"href").map(u=>["font-src",u]),...at('img,link[rel~="icon"],link[rel="apple-touch-icon"]',"src").concat(at('link[rel~="icon"],link[rel="apple-touch-icon"]',"href")).filter(Boolean).map(u=>["img-src",u]),...inCss.map(u=>[/\.woff2$/.test(u)?"font-src":"img-src",u]),["connect-src",/var FN="([^"]+)"/.exec(js)[1]+"fo-plaid-link"],["connect-src",/var FN="([^"]+)"/.exec(js)[1]+"fo-connection-state?t=x"]];
  ok("9a the page allows only what it names, and everything it needs is allowed",(rule["default-src"]||[]).join()==="'none'"&&needs.length>12&&needs.every(([k,u])=>may(k,u)),needs.filter(([k,u])=>!may(k,u)));
  ok("9a nothing else may run or be sent to",!!csp&&!/unsafe|\*/.test(csp.getAttribute("content"))&&!may("script-src","https://evil.example/x.js")&&!may("connect-src","https://evil.example/")&&!may("connect-src","https://cuzuzzbezswvejnoskum.supabase.co/rest/v1/")&&!may("form-action","https://firstofficer.upnonstop.com/")&&!may("frame-src",HOME));
  ok("9a it is set ahead of the first script, whose text it knows, as it does the one style",!!csp&&!!(csp.compareDocumentPosition(doc.querySelector("script,style,link"))&4)&&[...doc.querySelectorAll("script:not([src])")].every(x=>mark("script-src",x.textContent))&&[.../<style>([\s\S]*?)<\/style>/g[Symbol.matchAll](raw)].every(m=>mark("style-src",m[1])));
  ok("9a no code or style sits in a tag, in the page or in what the script draws",![...doc.querySelectorAll("*")].some(e=>[...e.attributes].some(a=>/^on|^style$/i.test(a.name)))&&!/(?:\son\w+|\sstyle)=/.test(js)&&!/\beval\(|new Function|javascript:/.test(js)&&at("form","action").length===0);
  ok("the release mark is there",!!doc.querySelector('meta[name="fo-connect"][content="2"]'));
  ok("the legal line is the site's own",/not a licensed financial advisor, investment advisor or fiduciary\./.test(doc.querySelector("footer").textContent));
  ok("one live region, not the whole page",!main.closest("[aria-live]")&&!main.hasAttribute("aria-live"));
  const v=k=>new RegExp("--"+k+":(#[0-9A-Fa-f]{6})").exec(css)[1],L=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4).reduce((a,c,i)=>a+c*[.2126,.7152,.0722][i],0),C=(a,b)=>{const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const tints=[...css.matchAll(/radial-gradient\([^#]*(#[0-9A-F]{6})/g)].map(m=>m[1]),grad=/\.cx h1 em\{[^}]*linear-gradient\(96deg,var\(--(\w+)\),var\(--(\w+)\)\)/.exec(css);
  ok("headings reach 3 to 1 and small text 4.5 to 1 on the darkest tint",tints.length===2&&tints.every(t=>C(v(grad[1]),t)>=3&&C(v(grad[2]),t)>=3&&C(v("mute"),t)>=4.5&&C(v("body"),t)>=4.5),tints.map(t=>[C(v(grad[1]),t),C(v("mute"),t)]));
  ok("text follows the reader's own text size",!/font-size:[\d.]+px|font:\d+ [\d.]+px|clamp\(\d+px/.test(css));
  console.log(`${n-bad} of ${n}`);process.exit(bad?1:0)});
