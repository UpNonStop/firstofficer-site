// The bank page, walked in a stand-in browser with a stand-in server. node connect.test.cjs <site folder>
const {JSDOM}=require("jsdom"),fs=require("fs"),path=require("path"),root=process.argv[2];
const html=fs.readFileSync(path.join(root,"connect.html"),"utf8").replace(/<link rel="(?:stylesheet|preload)"[^>]*>/g,"").replace(/<script src[^>]*><\/script>/,""),js=fs.readFileSync(path.join(root,"assets/fo-connect.js"),"utf8");
let bad=0,n=0;const ok=(w,c,x)=>{n++;if(!c)bad++;console.log((c?"pass ":"FAIL ")+w+(c?"":"  "+JSON.stringify(x||"").slice(0,300)))};
const WORDS="What the desk can see. Transactions and names. What the desk cannot do. Move money. Who helps the desk. An outside provider. The privacy policy says what it may keep and for how long. How long we keep it. While connected. I allow read-only access to the accounts I choose.";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function page(url,srv,o={}){
  const calls=[],gone=[];
  const d=new JSDOM(html,{url:"https://firstofficer.upnonstop.com/connect"+url,runScripts:"outside-only",pretendToBeVisual:true}),w=d.window;
  Object.entries(o.session||{}).forEach(([k,v])=>w.sessionStorage.setItem("fo.cx."+k,JSON.stringify({v,x:Date.now()+6e4})));
  w.foTick=o.tick||15;w.foGo=u=>gone.push(u);w.scrollTo=()=>{};
  if(!o.nokey){w.PublicKeyCredential=function(){};const b=()=>new Uint8Array([1,2,250]).buffer;Object.defineProperty(w.navigator,"credentials",{value:{create:async a=>{calls.push(["key","create",a]);if(o.shut)throw Object.assign(new Error("x"),{name:"NotAllowedError"});return{id:"c",rawId:b(),type:"public-key",response:{clientDataJSON:b(),attestationObject:b()}}},get:async a=>{calls.push(["key","get",a]);return{id:"c",rawId:b(),type:"public-key",response:{clientDataJSON:b(),authenticatorData:b(),signature:b(),userHandle:null}}}}})}
  w.fetch=async(u,i)=>{const body=i&&i.body?JSON.parse(i.body):null,fn=String(u).split("/v1/")[1].split("?")[0];calls.push([fn,body&&body.action,body]);
    if(o.offline)throw new Error("offline");
    let r=srv[(fn==="fo-plaid-link"||fn==="fo-webauthn")?body.action:fn];if(typeof r==="function")r=r(body,calls);
    if(!r)r=fn==="fo-webauthn"?(body.action==="options"?{ok:true,mode:o.mode||"register",challenge_ref:"r1",options:{challenge:"AQL6",user:{id:"AQI"},excludeCredentials:[],allowCredentials:[{id:"AQI",type:"public-key"}]}}:{ok:true,mfa:"proof"}):{ok:false,error:"none",_s:404};
    const s=r._s||200;return{status:s,ok:s<400,json:async()=>r}};
  w.eval(js);await sleep(o.settle||60);
  const t=()=>w.document.getElementById("main").textContent,b=x=>[...w.document.querySelectorAll("#main button,#main a")].find(e=>e.textContent===x);
  return{w,t,b,calls,gone,tap:async x=>{const e=b(x);if(!e)throw new Error("no button "+x+" in: "+t().slice(0,200));e.click();await sleep(60)},did:a=>calls.filter(c=>c[1]===a)};
}
const conn=(accounts=[],status="available")=>({tier:"signature",persona:{first_name:"Dana"},rungs:{spend:{status,accounts}}});
const base=()=>({state:{ok:true,consent:false,version:"web-v1",words:WORDS},"fo-connection-state":conn(),consent:{ok:true},create_link_token:{ok:true,hosted_link_url:"https://secure.plaid.com/hl/abc",link_token:"link-1"},first_look:{ok:true,status:"reading"}});
const READY={ok:true,status:"ready",purchases:214,days:88,totalCents:4821090,kinds:[{kind:"Advertising",cents:2210000,purchases:40,mostOn:"Visa 4242"},{kind:"Travel",cents:900000,purchases:12,mostOn:null}]};
const safe=(name,f)=>f().catch(e=>ok(name+" (ran)",false,e.message));
Promise.all([
safe("start",async()=>{const p=await page("?t=tok",base()),d=p.w.document;
  ok("the owner's name and the bank words show",/Dana, connect your bank/.test(p.t())&&/What the desk cannot do\. Move money\./.test(p.t()),p.t());
  ok("the words are the ones on record, none dropped",(d.getElementById("cx-words").textContent.replace(/\s+/g," ")+" "+d.querySelector(".cx-tick").textContent).replace(/\s/g,"")===WORDS.replace(/\s/g,""),d.getElementById("cx-words").textContent);
  const y=d.getElementById("cx-yes");ok("the box starts empty and the button waits for it",!y.checked&&p.b("Choose your bank").disabled);
  p.b("Choose your bank").click();await sleep(30);ok("nothing is recorded without the tick",!p.did("consent").length&&!p.gone.length);
  y.click();y.dispatchEvent(new p.w.Event("change"));await p.tap("Choose your bank");
  const order=p.calls.map(c=>c[1]).filter(x=>["create","verify","consent","create_link_token"].includes(x));
  ok("phone check, then the yes, then the bank, in that order",order.join()==="create,verify,consent,create_link_token",order);
  ok("the yes carries the version read",p.did("consent")[0][2].version==="web-v1"&&p.did("consent")[0][2].granted===true&&p.did("consent")[0][2].mfa==="proof");
  ok("and it opens Plaid's own page",p.gone[0]==="https://secure.plaid.com/hl/abc",p.gone);
  ok("the link is kept for the way back, no proof on disk",/link-1/.test(p.w.localStorage.getItem("fo.cx.link"))&&!p.w.localStorage.getItem("fo.cx.mfa"));}),
safe("app",async()=>{const s=base();s.state.consent=true;const p=await page("?t=tok&from=app#m=appproof",s);
  ok("from the app: the proof leaves the address bar",p.w.location.hash===""&&!/appproof/.test(p.w.location.href));
  ok("already allowed: only the button",/You already allowed this/.test(p.t())&&!p.w.document.getElementById("cx-yes"));
  await p.tap("Choose your bank");ok("no second phone check",!p.did("options").length&&!p.did("create").length&&p.did("create_link_token")[0][2].mfa==="appproof");
  ok("a way back to the app shows",!p.w.document.getElementById("cx-app").hidden);}),
safe("evil",async()=>{const s=base();s.state.consent=true;s.create_link_token={ok:true,hosted_link_url:"https://plaid.com.evil.example/x",link_token:"l"};const p=await page("?t=tok",s);await p.tap("Choose your bank");ok("it opens nothing but Plaid",!p.gone.length&&/Nothing was linked/.test(p.t()),p.t());}),
safe("shut",async()=>{const s=base();s.state.consent=true;const p=await page("?t=tok",s,{shut:true});await p.tap("Choose your bank");ok("phone check closed: says so, can try again",/closed before it finished/.test(p.t())&&!p.b("Choose your bank").disabled&&!p.did("create_link_token").length,p.t());}),
safe("nokey",async()=>{const s=base();s.state.consent=true;const p=await page("?t=tok",s,{nokey:true});await p.tap("Choose your bank");ok("a window that can't check: sends to the phone's own browser",/Safari or Chrome/.test(p.t()),p.t());}),
safe("stale",async()=>{const s=base();s.state.consent=true;let k=0;s.create_link_token=()=>k++?{ok:true,hosted_link_url:"https://secure.plaid.com/hl/2",link_token:"l2"}:{_s:401,ok:false,error:"mfa_required"};const p=await page("?t=tok#m=old",s,{mode:"authenticate"});await p.tap("Choose your bank");ok("an old proof is checked again, once",p.did("get").length===1&&p.gone[0]==="https://secure.plaid.com/hl/2",p.calls.map(c=>c[1]));}),
safe("words",async()=>{const s=base();s.consent={_s:422,ok:false,error:"stale_version"};const p=await page("?t=tok",s),y=p.w.document.getElementById("cx-yes");y.click();y.dispatchEvent(new p.w.Event("change"));await p.tap("Choose your bank");ok("the words changed meanwhile: asked again, box empty",/words changed/.test(p.t())&&!p.w.document.getElementById("cx-yes").checked&&!p.gone.length,p.t());}),
safe("expired",async()=>{const s=base();s.state={_s:401,ok:false,error:"invalid_or_expired_token"};const p=await page("?t=tok",s);ok("a link that ran out says how to get a fresh one",/has run out/.test(p.t())&&/Reply CONNECT/.test(p.t()));const a=await page("?t=tok&from=app",s);ok("and in the app it says the app's way",/tap Connect your bank/.test(a.t())&&!/CONNECT/.test(a.t()),a.t());}),
safe("off",async()=>{const s=base();s.state={_s:404,ok:false,error:"off"};const p=await page("?t=tok",s);ok("switched off: honest, and no bank button",/isn't open yet/.test(p.t())&&!p.b("Choose your bank"),p.t());}),
safe("offline",async()=>{const p=await page("?t=tok",base(),{offline:true});ok("no connection: says so with a retry",/couldn't load/.test(p.t())&&!!p.b("Try again"),p.t());}),
safe("full",async()=>{const s=base();s["fo-connection-state"]=conn([],"at_capacity");const p=await page("?t=tok",s);ok("no spot left: says so",/Every bank spot is taken/.test(p.t()),p.t());}),
safe("finish",async()=>{const s=base();let k=0;s.finalize=()=>++k<3?{_s:404,ok:false,error:"no_public_token_yet"}:{ok:true,stored:1,look:"lookproof"};s["fo-connection-state"]=conn([{account:"Chase (item_x1)",status:"active"}],"active");let f=0;s.first_look=()=>++f<3?{ok:true,status:"reading"}:READY;
  const p=await page("?t=tok2&status=connected_spend&finalize=1",s,{session:{link:"link-1"},settle:260});
  ok("back from the bank: waits for Plaid, then linked",k===3&&/Your bank is linked/.test(p.t()),[k,p.t()]);
  ok("the bank shows by its name, no internal id",/Chase/.test(p.t())&&!/item_x1/.test(p.t()));
  ok("the first look arrives by itself",/\$48,211/.test(p.t())&&/214 purchases over the last 88 days/.test(p.t())&&/Mostly on Visa 4242/.test(p.t()),p.t());
  ok("the look used its own proof",p.did("first_look")[0][2].mfa==="lookproof");
  ok("a reload won't finish twice",!/finalize/.test(p.w.location.href)&&!p.w.localStorage.getItem("fo.cx.link"));}),
safe("closed",async()=>{const s=base();s.finalize={_s:404,ok:false,error:"no_public_token_yet"};const p=await page("?t=tok2&finalize=1",s,{session:{link:"link-1"},settle:320});ok("closed early: nothing linked, and why",/Nothing is linked yet/.test(p.t())&&p.did("finalize").length===8,p.t());await p.tap("Start over");ok("start over goes to the start",/connect your bank/.test(p.t()),p.t());}),
safe("webhook first",async()=>{const s=base();s.finalize={_s:409,ok:false,error:"token_already_used"};s["fo-connection-state"]=conn([{account:"Chase (i)",status:"active"}],"active");const p=await page("?t=tok2&finalize=1",s,{session:{link:"link-1"}});ok("already linked by the notice: shown as linked, not an error",/is linked/.test(p.t()),p.t());ok("no proof: figures wait for the phone check",!!p.b("Show my first look")&&!p.did("first_look").length);s.first_look=READY;await p.tap("Show my first look");await sleep(60);ok("then they show",/\$48,211/.test(p.t()),p.t());}),
safe("again",async()=>{const s=base();s.state.consent=true;s["fo-connection-state"]=conn([{account:"Amex (i9)",status:"reauth_required"}],"active");const p=await page("?t=tok#m=pp",s);ok("a bank that signed out says so",/wants you to sign in again/.test(p.t()),p.t());await p.tap("Sign in again");ok("sign in again opens that bank",p.did("create_link_token")[0][2].reconnect==="Amex (i9)"&&p.gone.length===1);
  let done=false;s.reconnected=()=>done?{ok:true}:{_s:409,ok:false,error:"still_signed_out"};const r=await page("?t=tok3&status=reconnected_spend&again=1",s,{session:{again:"Amex (i9)",mfa:"pp"}});ok("closed early: not called back",/still wants a sign-in/.test(r.t()),r.t());
  done=true;s["fo-connection-state"]=conn([{account:"Amex (i9)",status:"active"}],"active");const g=await page("?t=tok3&again=1",s,{session:{again:"Amex (i9)"}});ok("no proof: one check first",/One last check/.test(g.t())&&!g.did("reconnected").length,g.t());await g.tap("Finish signing in again");ok("then it's back",g.did("reconnected")[0][2].item==="Amex (i9)"&&/Connected, read-only/.test(g.t()),g.t());}),
safe("off again",async()=>{const s=base();s.state.consent=true;s["fo-connection-state"]=conn([{account:"Amex (i9)",status:"active"}],"active");const p=await page("?t=tok",s);await p.tap("Disconnect");ok("disconnect asks once and says what happens",/stops the reading and deletes what was read/.test(p.t())&&!p.gone.length);await p.tap("Keep it");ok("keep it keeps it",!p.gone.length&&!!p.b("Disconnect"));await p.tap("Disconnect");await p.tap("Yes, disconnect");ok("yes disconnects that bank",/action=disconnect&account=Amex%20\(i9\)&t=tok$/.test(p.gone[0]),p.gone);
  s["fo-connection-state"]=conn();const a=await page("?t=tok&status=disconnected",s);ok("and it says it's done",/Disconnected\./.test(a.t()),a.t());}),
]).then(()=>{
  const all=html+js;ok("no other host, dash or exclamation in the copy",!/[\u2014\u2013\u2015]/.test(all)&&!/[a-z]!["\s<]/.test(js.replace(/!==?/g,""))&&!/cdn\.plaid/.test(all));
  console.log(`${n-bad} of ${n}`);process.exit(bad?1:0)});
