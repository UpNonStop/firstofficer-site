/* fo-calc-deep-math.js: the sums behind "Your real situation". No page code in here, so it can be tested on its own.
   Rule one: with nothing answered, every figure equals fo-calc-year.js to the cent, so Basic and Go advanced can't disagree.
   Each answer then replaces one planning average. window.FO_DEEP = {CARDS, PROG, KIND, blank, calc, route}. Every figure is an estimate.

   CARD FACTS. Rates, caps and fees come from First Officer's own card records, read again on the issuer's page where the note says so.
     r  every bucket: [points per $1, yearly cap or 0, line ids or '*']      base  what everything else earns
     o  welcome offer: [points, spend needed, months]                        ok  1 = that offer was seen on the issuer's page
     k  where the rates were read ('' = not verified yet)                     p  program   cash:1 = pays cash unless an unlocking card is held
   An offer that isn't ok:1 counts in the high estimate only. Rates that need the issuer's own travel site are left out. */
(function(){
'use strict';
var C=window.FO_CALC,W={lo:1e5,hi:2e5,minLo:8000,minHi:15000},FEE=550,TRIP=500,BANK=1.7;
/* programs: [name, planning cents a point, kind]  b = bank points that move to partners, t = airline or hotel, c = cash */
var PROG={chase:['Chase Ultimate Rewards',1.7,'b'],amex:['Amex Membership Rewards',1.7,'b'],cap1:['Capital One miles',1.7,'b'],citi:['Citi ThankYou points',1.7,'b'],bilt:['Bilt points',1.8,'b'],wf:['Wells Fargo Rewards',1.45,'b'],
  aa:['American AAdvantage',1.45,'t'],as:['Alaska Atmos Rewards',1.6,'t'],ua:['United MileagePlus',1.2,'t'],dl:['Delta SkyMiles',1.1,'t'],wn:['Southwest Rapid Rewards',1.3,'t'],b6:['JetBlue TrueBlue',1.3,'t'],av:['Avios',1.2,'t'],ac:['Air Canada Aeroplan',1.4,'t'],fb:['Flying Blue',1.3,'t'],sq:['Singapore KrisFlyer',1.3,'t'],vs:['Virgin Atlantic',1.4,'t'],ek:['Emirates Skywards',1.05,'t'],
  hy:['World of Hyatt',1.55,'t'],mb:['Marriott Bonvoy',.73,'t'],hh:['Hilton Honors',.4,'t'],ihg:['IHG One Rewards',.59,'t'],wy:['Wyndham Rewards',.6,'t'],cash:['Cash back',1,'c']};
var TRAV=['air','hotel','car','transit'],TEL=['net','phone'];
var CARDS={
 ibp:{n:'Ink Business Preferred',b:'Chase',w:'biz',fee:95,p:'chase',un:'chase',base:1,r:[[3,150000,['ship','adsOn'].concat(TEL,TRAV)]],o:[100000,8000,3],ok:1,k:'Chase\'s page, Dec 26',t:'3x on shipping, travel, internet, cable, phone and search or social ads, up to $150K a year together, then 1x'},
 ibc:{n:'Ink Business Cash',b:'Chase',w:'biz',fee:0,p:'chase',cash:1,base:1,r:[[5,25000,['office'].concat(TEL)],[2,25000,['fuel','meals']]],o:[75000,6000,3],ok:1,k:'Chase\'s page, Dec 25',t:'5x at office supply stores and on internet, cable and phone, up to $25K a year; 2x on gas and restaurants, up to $25K a year; then 1x'},
 ibu:{n:'Ink Business Unlimited',b:'Chase',w:'biz',fee:0,p:'chase',cash:1,base:1.5,r:[],o:[75000,6000,3],ok:1,k:'Chase\'s page, Dec 26',t:'1.5x on everything, no cap'},
 srb:{n:'Sapphire Reserve for Business',b:'Chase',w:'biz',fee:795,p:'chase',un:'chase',base:1,r:[[4,0,['air','hotel']],[3,1000000,['adsOn']]],o:[200000,30000,6],ok:0,k:'Chase\'s page, Dec 26',t:'4x on flights and hotels booked direct; 3x on search and social ads, up to $1M a year; 1x on the rest'},
 abg:{n:'Business Gold',b:'Amex',w:'biz',fee:375,p:'amex',base:1,top2:{r:4,cap:150000,c:{ads:['adsOn','adsTv'],tech:['soft','cloud','elec'],dining:['meals'],gas:['fuel'],transit:['transit'],wireless:['phone']}},r:[[4,150000,'top2']],o:[200000,15000,3],ok:0,k:'Amex\'s terms, Dec 12',t:'4x on your top 2 of 6 categories each month, up to $150K a year together, then 1x'},
 bbp:{n:'Blue Business Plus',b:'Amex',w:'biz',fee:0,p:'amex',base:1,r:[[2,50000,'*']],o:[15000,5000,3],ok:0,k:'',t:'2x on everything, up to $50K a year, then 1x'},
 bpl:{n:'Business Platinum',b:'Amex',w:'biz',fee:895,p:'amex',base:1,r:[[2,2000000,['soft','cloud','ship','build','elec']]],o:[150000,20000,3],ok:0,k:'Amex\'s terms, Dec 19',t:'2x on software, cloud, shipping, building supply and electronics, up to $2M a year together; 1x on the rest'},
 cvb:{n:'Venture Business',b:'Capital One',w:'biz',fee:95,p:'cap1',base:2,r:[],o:[100000,10000,3],ok:1,k:'Capital One\'s page, Oct 25',t:'2x on everything, no cap'},
 cvx:{n:'Venture X Business',b:'Capital One',w:'biz',fee:395,p:'cap1',base:2,r:[],o:[150000,40000,4],ok:1,k:'Capital One\'s page, Oct 27',t:'2x on everything, no cap'},
 csc:{n:'Spark Cash Plus',b:'Capital One',w:'biz',fee:150,p:'cash',base:2,r:[],o:[200000,30000,3],ok:1,k:'Capital One\'s page, Oct 27',t:'2% cash back on everything, no cap'},
 aab:{n:'AAdvantage Business',b:'Citi',w:'biz',fee:99,fw:1,p:'aa',base:1,r:[[2,0,TEL.concat(['fuel','ev'])]],o:[75000,5000,5],ok:1,ko:'our card records, Dec 26',k:'our card records, Dec 26',t:'2x on telecom, cable, gas and EV charging; 1x on the rest. American flights earn 2x and aren\'t counted here'},
 dgb:{n:'Delta Gold Business',b:'Amex',w:'biz',fee:150,fw:1,p:'dl',base:1,r:[[2,50000,['ship']],[2,50000,['adsOn']],[2,0,['meals']]],o:[85000,6000,6],ok:0,k:'',t:'2x on restaurants, and on US shipping and US ads up to $50K a year each; 1x on the rest'},
 xb:{n:'Another business card',b:'',w:'biz',fee:0,p:'chase',base:1,r:[],own:1,o:[0,0,3],ok:0,k:'own',t:'Your own numbers'},
 csp:{n:'Sapphire Preferred',b:'Chase',w:'pers',fee:95,p:'chase',un:'chase',base:1,r:[[3,0,['dine','gas']],[2,0,['fly','stay']]],o:[75000,5000,3],ok:1,k:'Chase\'s page, Dec 26',t:'3x on dining, gas and EV charging; 2x on travel; 1x on the rest'},
 csr:{n:'Sapphire Reserve',b:'Chase',w:'pers',fee:795,p:'chase',un:'chase',base:1,r:[[4,0,['fly','stay']],[3,0,['dine']]],o:[100000,6000,3],ok:1,k:'Chase\'s page, Dec 25',t:'4x on flights and hotels booked direct; 3x on dining; 1x on the rest'},
 cfu:{n:'Freedom Unlimited',b:'Chase',w:'pers',fee:0,p:'chase',cash:1,base:1.5,r:[[3,0,['dine']]],o:[20000,500,3],ok:1,k:'Chase\'s page, Dec 26',t:'3x on dining and drugstores; 1.5x on the rest'},
 agc:{n:'Gold Card',b:'Amex',w:'pers',fee:325,p:'amex',base:1,r:[[4,50000,['dine']],[4,25000,['groc']],[3,0,['fly']]],o:[100000,8000,6],ok:0,k:'Amex\'s terms, Dec 19',t:'4x at restaurants up to $50K a year and at US supermarkets up to $25K a year; 3x on flights; 1x on the rest'},
 apl:{n:'Platinum Card',b:'Amex',w:'pers',fee:895,p:'amex',base:1,r:[[5,0,['fly']]],o:[175000,12000,6],ok:0,k:'Amex\'s terms, Dec 17',t:'5x on flights booked direct; 1x on the rest'},
 cv:{n:'Venture Rewards',b:'Capital One',w:'pers',fee:95,p:'cap1',base:2,r:[],o:[75000,4000,3],ok:1,k:'Capital One\'s page, Oct 26',t:'2x on everything, no cap'},
 cx:{n:'Venture X',b:'Capital One',w:'pers',fee:395,p:'cap1',base:2,r:[],o:[75000,4000,3],ok:0,k:'Capital One\'s page, Oct 26',t:'2x on everything, no cap'},
 csm:{n:'Strata Premier',b:'Citi',w:'pers',fee:95,p:'citi',un:'citi',base:1,r:[[3,0,['dine','groc','gas','fly','stay']]],o:[60000,4000,3],ok:1,ko:'our card records, Dec 17',k:'Citi\'s page, Oct 27',t:'3x on restaurants, supermarkets, gas, flights and hotels; 1x on the rest'},
 cdc:{n:'Double Cash',b:'Citi',w:'pers',fee:0,p:'citi',cash:1,base:2,r:[],o:[20000,1500,6],ok:0,k:'Citi\'s page, Oct 27',t:'2% on everything: 1% when you buy, 1% when you pay'},
 wac:{n:'Active Cash',b:'Wells Fargo',w:'pers',fee:0,p:'cash',base:2,r:[],o:[20000,500,3],ok:0,k:'',t:'2% cash back on everything'},
 bpd:{n:'Bilt Palladium',b:'Bilt',w:'pers',fee:495,p:'bilt',base:2,r:[],o:[50000,4000,3],ok:0,k:'',t:'2x on everyday spend'},
 xp:{n:'Another personal card',b:'',w:'pers',fee:0,p:'chase',base:1,r:[],own:1,o:[0,0,3],ok:0,k:'own',t:'Your own numbers'}};
/* trips: cents a point at the low and high end, est. "prem" uses the planned-bookings range until business class has its own checked one */
var KIND={prem:{n:'Premium, business or first class',lo:2.3,hi:2.7},econ:{n:'Economy flights',lo:1,hi:1.4},hotel:{n:'Hotel nights',lo:1.55,hi:2.3}};
var PC=[['dine','Restaurants',15],['groc','Supermarkets',15],['gas','Gas and EV charging',5],['fly','Flights',7],['stay','Hotels',5],['rest','Everything else',53]];
function blank(){return {cards:[],own:{},use:{biz:'best',pers:'best'},cash:'cash',split:null,F:0,Fp:3,M:0,Mp:3,busy:[],k:2,start:0,bal:[],nw:'plan',nc:[],trips:[]}}
/* ---- the best home for every dollar: each line goes where it is worth most, inside each yearly cap (a small exact flow) ---- */
function flow(P,B){var N=P.length,m=B.length,V=N+m+2,T=V-1,E=[],adj=[],v;for(v=0;v<V;v++)adj.push([]);
  function add(u,w,c,k){adj[u].push(E.length);E.push({u:u,v:w,c:c,k:k});adj[w].push(E.length);E.push({u:w,v:u,c:0,k:-k})}
  var ix=[];P.forEach(function(g,j){add(0,1+j,g.a,0);B.forEach(function(b,k){if(b.l==='*'||b.l.indexOf(g.id)>-1){ix.push([j,k,E.length]);add(1+j,1+N+k,g.a,-b.r*b.v)}})});
  B.forEach(function(b,k){add(1+N+k,T,b.cap||1e15,0)});
  for(var z=0;z<900;z++){var d=[],pe=[],q=[0],iq=[];for(v=0;v<V;v++)d.push(Infinity);d[0]=0;
    while(q.length){var u=q.shift();iq[u]=0;for(var i=0;i<adj[u].length;i++){var e=E[adj[u][i]];if(e.c>1e-7&&d[u]+e.k<d[e.v]-1e-10){d[e.v]=d[u]+e.k;pe[e.v]=adj[u][i];if(!iq[e.v]){iq[e.v]=1;q.push(e.v)}}}}
    if(!(d[T]<-1e-10))break;var f=Infinity;for(v=T;v;v=E[pe[v]].u)f=Math.min(f,E[pe[v]].c);for(v=T;v;v=E[pe[v]].u){E[pe[v]].c-=f;E[pe[v]^1].c+=f}}
  return ix.map(function(x){return {j:x[0],k:x[1],a:E[x[2]^1].c}}).filter(function(x){return x.a>1e-6})}
function route(cards,lines,pairIn){var best=null,P=[],by={};
  /* lines that qualify for the same buckets are pooled */
  function sig(id){return cards.map(function(c){return c.r.map(function(b){return b[2]==='top2'?Object.keys(c.top2.c).filter(function(g){return c.top2.c[g].indexOf(id)>-1}).join(''):b[2]==='*'||b[2].indexOf(id)>-1?1:0}).join('')}).join('|')}
  lines.forEach(function(l){if(!(l.a>0))return;var s=sig(l.id);if(by[s]==null){by[s]=P.length;P.push({id:l.id,a:0,ids:[]})}var g=P[by[s]];g.a+=l.a;g.ids.push(l.id)});
  var t2=cards.filter(function(c){return c.top2})[0],pairs=[[]];
  if(t2){if(pairIn)pairs=[pairIn];else{var ks=Object.keys(t2.top2.c).filter(function(g){return lines.some(function(l){return l.a>0&&t2.top2.c[g].indexOf(l.id)>-1})});
    if(ks.length)pairs=ks.length===1?[[ks[0]]]:[];ks.forEach(function(a,i){for(var j=i+1;j<ks.length;j++)pairs.push([a,ks[j]])})}}
  pairs.forEach(function(pr){var B=[];cards.forEach(function(c,ci){c.r.forEach(function(b){var l=b[2]==='top2'?pr.reduce(function(s,g){return s.concat(c.top2.c[g])},[]):b[2];B.push({c:ci,r:b[0],cap:b[1],l:l,v:c.v})});B.push({c:ci,r:c.base,cap:0,l:'*',v:c.v,base:1})});
    var f=flow(P,B),val=0;f.forEach(function(x){val+=x.a*B[x.k].r*B[x.k].v});if(!best||val>best.val+1e-9)best={val:val,f:f,B:B,pair:pr}});
  var out={pts:{},card:cards.map(function(){return {a:0,pts:0,bk:[]}}),pair:best?best.pair:[]};
  if(best)best.f.forEach(function(x){var b=best.B[x.k],c=cards[b.c],o=out.card[b.c],p=x.a*b.r;out.pts[c.p]=(out.pts[c.p]||0)+p;o.a+=x.a;o.pts+=p;if(b.cap)o.bk.push({r:b.r,cap:b.cap,a:x.a})});
  return out}
/* ---- amounts are kept as raw points, points counted at bank value, and cash ---- */
function amt(){return {raw:0,eq:0,cash:0}}
function put(o,p,n,use){var g=PROG[p];o.raw+=n;if(g[2]==='c'||(use==='cash'&&g[2]==='b'))o.cash+=n/100;else if(use!=='cash')o.eq+=n*g[1]/BANK;return o}
function plus(a,b,k){k=k==null?1:k;a.raw+=b.raw*k;a.eq+=b.eq*k;a.cash+=b.cash*k;return a}
function val(o,c){return o.eq*c/100+o.cash}
function ownv(p,n,how){var g=PROG[p];return n*(g[2]==='b'&&how==='cash'?1:g[1])/100}
/* a card as it works for this owner: its own numbers, and whether its cash back can become points */
function live(id,D,un){var c=CARDS[id],x=c.own?D.own[id]||{}:null,o={id:id,n:c.n,w:c.w,p:c.p,fee:c.fee,base:c.base,r:c.r,top2:c.top2,un:c.un};
  if(x){o.p=x.p||c.p;o.fee=x.fee||0;var r=x.r==null?1:x.r;if(x.cap>0){o.base=Math.min(1,r);o.r=[[r,x.cap,'*']]}else o.base=r;if(x.n)o.n=x.n}
  if(c.cash&&un.indexOf(c.p)<0){o.p='cash';o.locked=1}o.v=PROG[o.p][1];return o}
function wts(D){var w=[],s=0,i;for(i=0;i<12;i++){var v=D.busy.indexOf((D.start+i)%12)>-1?D.k:1;w.push(v);s+=v}return w.map(function(v){return v*12/s})}
function splitOf(D,pers){var w=PC.map(function(c){return D.split&&D.split[c[0]]!=null?D.split[c[0]]:c[2]}),s=w.reduce(function(a,b){return a+b},0);if(!s){w[5]=1;s=1}return PC.map(function(c,i){return {id:c[0],a:pers*w[i]/s}})}
/* ---- new cards: does this owner's spend meet each offer, and when would the points post ---- */
function offers(D,biz,pers,w,un){var av={biz:[],pers:[]},t;for(t=0;t<30;t++){av.biz.push(biz*w[t%12]);av.pers.push(pers*w[t%12])}
  return D.nc.map(function(x,i){return {x:x,i:i}}).sort(function(a,b){return a.x.mo-b.x.mo||a.i-b.i}).map(function(z){var x=z.x,c=CARDS[x.id],o=c.own?[x.pts||0,x.sp||0,x.ms||3]:c.o,lc=live(x.id,D,un),res={i:z.i,id:x.id,n:c.n,pts:o[0],need:o[1],ms:o[2],mo:x.mo,ok:c.own?1:c.ok,p:c.own?(x.p||'chase'):lc.p,locked:lc.locked,fee:c.own?0:c.fee,fw:c.fw,w:c.w};
    if(D.cards.indexOf(x.id)>-1&&!c.own)res.no='held';else if(x.had)res.no='had';
    if(res.no)return res;
    var need=o[1],met=need<=0?x.mo:0,pool=av[c.w];for(t=x.mo-1;t<x.mo-1+o[2]&&!met;t++){var k=Math.min(pool[t],need);pool[t]-=k;need-=k;if(need<.005)met=t+1}
    if(!met){res.no='short';res.short=need;return res}res.met=met;res.post=met+2;if(res.post>24)res.late=1;return res}).sort(function(a,b){return a.i-b.i})}
/* ---- the whole thing. o: {biz,pers,stage,use,lines:[{id,a,tr,cash}],D, and test overrides: floor, plo, wx} ---- */
function calc(o){var D=o.D,use=o.use||'mix',u=C.U(use),fl=o.floor||u.floor,ce=u.ceil,w=wts(D),SIDE=[['lo',fl],['hi',ce]],
  held=D.cards,un=held.map(function(i){return CARDS[i].un}).filter(Boolean),unN=un.concat(D.nw==='pick'?D.nc.filter(function(x){return !x.had}).map(function(x){return CARDS[x.id].un}).filter(Boolean):[]),
  L=held.map(function(i){return live(i,D,un)}),bz=L.filter(function(c){return c.w==='biz'}),ps=L.filter(function(c){return c.w==='pers'}),ls=0;
  o.lines.forEach(function(l){ls+=l.a});
  var bl=o.lines.map(function(l){return {id:l.id,a:ls?l.a/ls*o.biz*12:0,tr:l.tr,cash:l.cash}});if(!ls&&o.biz)bl=[{id:'other',a:o.biz*12,tr:1}];
  var pl=splitOf(D,o.pers*12),R={},yr=[{},{}],fees={lo:0,hi:0,now:0},now=0,nowPts=0,af=0,info={};
  function pool(k,cs,lines,S){var pb,bestR,nowR;SIDE.forEach(function(s){var a=put(amt(),'chase',S*(s[0]==='lo'?(o.plo||1.5):2),use);R[k+s[0]]=a});
    if(cs.length){bestR=route(cs,lines,o.pair);var m=cs.filter(function(c){return c.id===D.use[k]})[0];nowR=m?route([m],lines,o.pair):bestR;
      [['lo',nowR,fl],['hi',bestR,ce]].forEach(function(z){var h=amt();for(var p in z[1].pts)put(h,p,z[1].pts[p],use);if(val(h,z[2])>val(R[k+z[0]],z[2])+1e-9){R[k+z[0]]=h;info[k+z[0]]=1}});
      for(var p in nowR.pts){now+=ownv(p,nowR.pts[p],D.cash);nowPts+=nowR.pts[p]}info[k]={best:bestR,now:nowR,cs:cs}}
    else lines.forEach(function(l){var n=l.a*(k==='biz'?l.tr:1);nowPts+=n;now+=l.cash?n/100:ownv('chase',n,D.cash)})}
  pool('biz',bz,bl,o.biz*12);pool('pers',ps,pl,o.pers*12);
  /* suppliers that add a card fee, and spend that could move: each counts only in the years its points are worth more than the fee */
  var F=Math.min(D.F||0,o.biz)*12,ph=o.biz?F/(o.biz*12):0,ff=F*(D.Fp||0)/100,mf=(D.M||0)*12*(D.Mp||0)/100;fees.now=ff;
  function mix(s,kF,kM){var a=amt();plus(a,R['biz'+s],kF?1:1-ph);plus(a,R['pers'+s]);if(kM)put(a,'chase',D.M*12*(s==='lo'?(o.plo||1.5):2),use);return {a:a,f:(kF?ff:0)+(kM?mf:0),kF:kF,kM:kM}}
  L.forEach(function(c){af+=c.fee});
  /* one-time things, by month */
  var ev=[];D.bal.forEach(function(b){if(!(b.n>0))return;var a=put(amt(),b.p,b.n,use);ev.push({t:1,lo:a,hi:a,now:ownv(b.p,b.n,D.cash),k:'bal'})});
  var wl=0,wh=0,of=[];
  if(D.nw==='plan'){var q=o.biz*3;wl=q>=W.minLo?W.lo:0;wh=q>=W.minHi?W.hi:wl;if(wh)ev.push({t:3,lo:put(amt(),'chase',wl,use),hi:put(amt(),'chase',wh,use),k:'wel'})}
  else if(D.nw==='pick'){of=offers(D,o.biz,o.pers,w,unN);of.forEach(function(c){if(c.no==='held')return;ev.push({t:c.mo,fee:c.fw?0:c.fee});if(c.mo+12<=24)ev.push({t:c.mo+12,fee:c.fee});
    if(!c.no&&!c.late){var a=put(amt(),c.p,c.pts,use);ev.push({t:c.post,lo:c.ok?a:amt(),hi:a,k:'wel'})}})}
  if(o.wx)ev.push({t:3,lo:put(amt(),'chase',o.wx,use),hi:put(amt(),'chase',o.wx,use),k:'wel'});
  /* a year's points, spent on its trips first, the rest at the way the points are used */
  function trips(y){return use==='cash'?[]:D.trips.filter(function(t){return t.y==='all'||+t.y===y+1})}
  function cost(y){var b=0;trips(y).forEach(function(t){b+=t.bk});return FEE*12+TRIP*Math.max(1,b)}
  function worth(a,y,s){var v=a.cash,eq=a.eq;trips(y).forEach(function(t){var c=KIND[t.kind][s],pr=t.price*t.n,need=pr/c*100;if(!(need>0)||(t.kind==='hotel'?t.sur||0:(t.sur||0)*t.n)>=pr)return;var k=Math.min(eq,need);v+=k*c/100-(t.kind==='hotel'?t.sur||0:(t.sur||0)*t.n)*k/need;eq-=k});return v+eq*(s==='lo'?fl:ce)/100}
  function evs(a,y,m,s){var f=0;ev.forEach(function(e){if(e.t>y*12&&e.t<=y*12+m){if(e[s])plus(a,e[s]);if(e.fee)f+=e.fee}});return f}
  [0,1].forEach(function(y){SIDE.forEach(function(z){var s=z[0],T={};
    (F?[0,1]:[1]).forEach(function(kF){(D.M>0?[0,1]:[0]).forEach(function(kM){var c=mix(s,kF,kM),a=plus(amt(),c.a);evs(a,y,12,s);c.w=worth(a,y,s);T[kF+''+kM]=c;if(!yr[y][s]||c.w-c.f>yr[y][s].w-yr[y][s].f+1e-9)yr[y][s]=c})});
    var q=yr[y][s];if(y===(o.stage==='m3'||o.stage==='y1'?0:1)){if(F)info['F'+s]={v:T['1'+q.kM].w-T['0'+q.kM].w,fee:ff,keep:!!q.kF};if(D.M>0)info['M'+s]={v:T[q.kF+'1'].w-T[q.kF+'0'].w,fee:mf,keep:!!q.kM}}})});
  function upto(y,m,s){var a=amt(),f=0,sw=0,i;for(i=0;i<m;i++)sw+=w[i];plus(a,yr[y][s].a,sw/12);f+=yr[y][s].f*sw/12+af+evs(a,y,m,s);return {a:a,v:m?worth(a,y,s)-f:0,f:m?f:0}}
  function nowTo(y,m){var sw=0,i,n;for(i=0;i<m;i++)sw+=w[i];n=(now-fees.now)*sw/12-(m?af:0);ev.forEach(function(e){if(e.now&&e.t>y*12&&e.t<=y*12+m)n+=e.now});return n}
  function stage(k){var y=k==='y2'?1:0,m=k==='m3'?3:12,a=upto(y,m,'lo'),b=upto(y,m,'hi'),n=nowTo(y,m),c=cost(y);
    return {lo:a.v,hi:b.v,pl:a.a.raw,ph:b.a.raw,cost:c,v:window.FO_YEAR.verdict(a.v,b.v,c),now:n,alo:a.v-n,ahi:b.v-n,av:window.FO_YEAR.verdict(a.v-n,b.v-n,c),fees:b.f}}
  var r=stage(o.stage||'y2');r.st=stage;r.info=info;r.offers=of;r.af=af;r.u=u;r.nowPts=nowPts;r.w=w;r.yr=yr;
  r.months=function(){var out=[],a1=upto(0,12,'lo').v,b1=upto(0,12,'hi').v,n1=nowTo(0,12),c1=cost(0),c2=cost(1),t;
    for(t=1;t<=24;t++){var y=t>12?1:0,m=t-y*12,A=upto(y,m,'lo'),B=upto(y,m,'hi');out.push({t:t,lo:A.v+(y?a1:0),hi:B.v+(y?b1:0),now:nowTo(y,m)+(y?n1:0),cost:(y?c1+c2-FEE*12:c1-FEE*12)+FEE*(y?m:t)})}return out};
  /* the month each trip's points are there, if they are saved for the trips in this order */
  r.reach=function(){var cl=[],ch=[],t;for(t=1;t<=24;t++){var y=t>12?1:0,m=t-y*12;cl.push(upto(y,m,'lo').a.eq+(y?upto(0,12,'lo').a.eq:0));ch.push(upto(y,m,'hi').a.eq+(y?upto(0,12,'hi').a.eq:0))}
    var nl=0,nh=0,res={};[0,1].forEach(function(y){trips(y).forEach(function(tr){var pr=tr.price*tr.n,k=KIND[tr.kind];nl+=pr/k.lo*100;nh+=pr/k.hi*100;var i=D.trips.indexOf(tr);if(res[i])return;
      function f(c,n){for(var z=0;z<24;z++)if(c[z]>=n-1e-6)return z+1;return 0}res[i]={needHi:pr/k.lo*100,needLo:pr/k.hi*100,early:f(ch,nh),late:f(cl,nl)}})});return res};
  return r}
window.FO_DEEP={CARDS:CARDS,PROG:PROG,KIND:KIND,PC:PC,W:W,blank:blank,calc:calc,route:route,live:live,splitOf:splitOf,wts:wts};
})();
