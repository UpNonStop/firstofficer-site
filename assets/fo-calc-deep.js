/* fo-calc-deep.js: "Your real situation" under Go advanced. Four short steps, one answer, 24 months.
   It reads the spend from FO_YEAR (the same two figures Basic uses) and the lines from fo-calc-adv.js, and sums with fo-calc-deep-math.js.
   Nothing typed here is stored or sent. Every figure is an estimate. */
(function(){
'use strict';
var Y=window.FO_YEAR,C=window.FO_CALC,M=window.FO_DEEP,root=document.getElementById('deep');if(!Y||!M||!root)return;
var $=function(s,r){return (r||root).querySelector(s)},$$=function(s,r){return [].slice.call((r||root).querySelectorAll(s))};
var CARDS=M.CARDS,PROG=M.PROG,KIND=M.KIND,D=M.blank(),err={},mon=12,R=null,ERRS={},PH=window.matchMedia?matchMedia('(max-width:760px)'):{matches:false};
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var V={ok:{s:'✓',t:'Fits.'},mid:{s:'≈',t:'Close call.'},no:{s:'×',t:'Not yet.'},none:{s:'·',t:''}},ST={m3:'By month 3',y1:'Year one',y2:'Every year after'};
D.start=(new Date().getMonth()+1)%12;
function usd(n){n=Math.round(n);return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')}
function r10(n){return Math.round(n/10)*10}
function u10(n){return usd(r10(n))}
function sg(n){n=r10(n);return (n<0?'−$':'+$')+Math.abs(n).toLocaleString('en-US')}
function kp(n){n=Math.round(n);return n>=1e6?(n/1e6).toFixed(2).replace(/\.?0+$/,'')+'M':n>=1000?Math.round(n/1000)+'K':''+n}
function cc(n){return (+n).toFixed(2).replace(/0$/,'')+'¢'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pc(x){return Math.max(0,Math.min(100,x))}
function pl(n,a,b){return n+' '+(n===1?a:b||a+'s')}
function mname(t){return MN[(D.start+t-1)%12]}
function sign(v){return '<b class="fys '+v+'" aria-hidden="true">'+V[v].s+'</b>'}
/* typed numbers. kind: money, points, pct, rate, int */
var LIM={money:[2e6,'That is over $2 million. Check the number.'],points:[5e7,'That is over 50 million points. Check the number.'],pct:[10,'Card fees are rarely over 10%. Check the number.'],rate:[20,'Type a rate from 0 to 20.'],int:[60,'Type a number from 1 to 60.']};
function parse(s,k){if(k==='pct'||k==='rate'){var t=String(s).trim().replace(/[%x\s]/gi,'');if(!t)return {v:0};if(!/^(\d+\.?\d*|\.\d+)$/.test(t))return {e:'Type a number, like 3 or 2.9.'};return +t>LIM[k][0]?{e:LIM[k][1]}:{v:+t}}
  if(k==='int'){var i=String(s).trim();if(!/^\d+$/.test(i)||+i<1)return {e:'Type a whole number, 1 or more.'};return +i>LIM.int[0]?{e:LIM.int[1]}:{v:+i}}
  if(k==='points'){var c=String(s==null?'':s).trim().toLowerCase().replace(/[\s,]|points?|pts|miles/g,'');if(!c)return {v:0};var m=c.match(/^(\d+\.?\d*|\.\d+)(k|m)?$/);if(!m)return {e:'Type a number, like 120000 or 120K.'};var v=Math.round(+m[1]*(m[2]==='k'?1e3:m[2]==='m'?1e6:1));return v>LIM.points[0]?{e:LIM.points[1]}:{v:v}}
  var p=Y.parse(s);return p.e?{e:p.e.replace(' a month','')}:{v:p.v||0}}
function fmt(v,k){return k==='pct'||k==='rate'?String(v):(+v||0).toLocaleString('en-US')}
/* one box: label, unit, value, and where it lives in D */
function box(id,lab,v,k,pre,post,cls){return '<div class="fdf '+(cls||'')+'"><label for="fd-'+id+'">'+lab+'</label><div class="xla">'+(pre?'<span aria-hidden="true">'+pre+'</span>':'')+'<input id="fd-'+id+'" data-in="'+id+'" data-kd="'+k+'" type="text" inputmode="'+(k==='pct'||k==='rate'?'decimal':'text')+'" autocomplete="off" value="'+fmt(v,k)+'" aria-describedby="fde-'+id+'">'+(post?'<small>'+post+'</small>':'')+'</div><p class="fyerr" id="fde-'+id+'" role="alert"></p></div>'}
function pick(id,lab,opts,v,cls){return '<div class="fdf '+(cls||'')+'"><label for="fd-'+id+'">'+lab+'</label><div class="fdsel"><select id="fd-'+id+'" data-sel="'+id+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(String(o[0])===String(v)?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select></div></div>'}
function radios(id,lab,opts,v){return '<div class="fdr" role="radiogroup" aria-label="'+lab+'">'+opts.map(function(o){var on=o[0]===v;return '<button type="button" role="radio" data-rad="'+id+'" data-v="'+o[0]+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'"'+(on?' class="on"':'')+'><b>'+o[1]+'</b><small>'+o[2]+'</small></button>'}).join('')+'</div>'}
var BANKS=Object.keys(PROG);
/* ---------------- step 1: the cards ---------------- */
function chips(w){return Object.keys(CARDS).filter(function(k){return CARDS[k].w===w}).map(function(k){var c=CARDS[k],on=D.cards.indexOf(k)>-1;return '<button type="button" class="fdc'+(on?' on':'')+'" data-card="'+k+'" aria-pressed="'+on+'"><i aria-hidden="true"></i><span><b>'+c.n+'</b><small>'+(c.own?'Type its own rate and fee':c.b+' · '+(c.fee?'$'+c.fee+' a year':'no annual fee'))+'</small></span></button>'}).join('')}
function seen(c){return c.k==='own'?'<em class="fdk own">Your own numbers</em>':c.k?'<em class="fdk">Rates checked '+(/^our/.test(c.k)?'in ':'on ')+c.k+'</em>':'<em class="fdk un">Not verified yet</em>'}
function held(){return D.cards.map(function(k){var c=CARDS[k],x=D.own[k]||{};
  return '<li class="fdh" data-h="'+k+'"><div class="fdht"><b>'+c.n+'</b><span>'+(c.own?'':c.fee?'$'+c.fee+' a year':'No annual fee')+'</span><button type="button" class="fdx" data-card="'+k+'" aria-label="Remove '+c.n+'">Remove</button></div>'+
  (c.own?'<div class="fdg g4">'+pick('own.'+k+'.p','It earns',BANKS.map(function(p){return [p,PROG[p][0]]}),x.p||c.p)+box('own.'+k+'.r','Points for each $1',x.r==null?1:x.r,'rate','','x')+box('own.'+k+'.cap','Yearly cap, 0 if none',x.cap||0,'money','$')+box('own.'+k+'.fee','Annual fee',x.fee||0,'money','$')+'</div>':'<p>'+c.t+'.</p>')+
  '<div class="fdm" data-m="'+k+'"></div>'+seen(c)+'</li>'}).join('')}
function use(w,lab){var L=D.cards.filter(function(k){return CARDS[k].w===w});return L.length<2?'':pick('use.'+w,lab,[['best','Whichever of my cards earns more']].concat(L.map(function(k){return [k,'Mostly '+CARDS[k].n]})),D.use[w])}
function s1(){return '<div class="fdb"><h4>Business cards you hold</h4><div class="fdcs">'+chips('biz')+'</div><h4>Personal cards you hold</h4><div class="fdcs">'+chips('pers')+'</div>'+
  (D.cards.length?'<h4>How they work for you</h4><ul class="fdhs">'+held()+'</ul>':'')+
  '<div class="fdg g2" data-if="use">'+use('biz','Business spend today goes on')+use('pers','Personal spend today goes on')+'</div>'+
  (D.cards.some(function(k){return CARDS[k].w==='pers'})?'<details class="fdd"'+(D._sp?' open':'')+' data-dd="_sp"><summary>Split your personal spend</summary><p class="fdp">We start from an example split. Change any amount and the personal total follows.</p><div class="fdg g3">'+M.splitOf(D,Y.state.pers).map(function(s,i){return box('split.'+s.id,M.PC[i][1],Math.round(s.a),'money','$','a month')}).join('')+'</div></details>':'')+
  '<h4>What you do with your points today</h4>'+radios('cash','What you do with your points today',[['cash','Cash out','Bank points at about 1¢ each'],['self','Book trips on my own','At a plain value for each program']],D.cash)+'</div>'}
/* ---------------- step 2: how the money moves ---------------- */
function s2(){return '<div class="fdb"><h4>Suppliers that add a fee when you pay by card</h4><div class="fdg g2">'+box('F','Paid to them by card, a month',D.F,'money','$')+box('Fp','The fee they add',D.Fp,'pct','','%')+'</div><p class="fdn" data-d="nF"></p>'+
  '<h4>Paid by transfer or check, but a card is accepted</h4><div class="fdg g2">'+box('M','Could move to a card, a month',D.M,'money','$')+box('Mp','Fee for using a card',D.Mp,'pct','','%')+'</div><p class="fdn" data-d="nM"></p>'+
  '<h4>Your busy months</h4><p class="fdp">Tap the months when you spend more. The year\'s total stays the same.</p><div class="fdms" role="group" aria-label="Busy months">'+MN.map(function(m,i){var on=D.busy.indexOf(i)>-1;return '<button type="button" data-mo="'+i+'" aria-pressed="'+on+'"'+(on?' class="on"':'')+'>'+m+'</button>'}).join('')+'</div>'+
  '<div class="fdg g2">'+pick('k','A busy month is',[[1.5,'1.5 times a quiet one'],[2,'2 times a quiet one'],[3,'3 times a quiet one'],[5,'5 times a quiet one']],D.k)+pick('start','Month 1 is',MN.map(function(m,i){return [i,m]}),D.start)+'</div><p class="fdn" data-d="nB"></p></div>'}
/* ---------------- step 3: points now, points coming ---------------- */
function s3(){var none=D.nw!=='pick';
  return '<div class="fdb"><h4>Points you already have</h4>'+(D.bal.length?'<ul class="fdrs">'+D.bal.map(function(b,i){return '<li class="fdtr"><div class="fdg g2">'+pick('bal.'+i+'.p','Program',BANKS.map(function(p){return [p,PROG[p][0]]}),b.p)+box('bal.'+i+'.n',PROG[b.p][2]==='c'?'Balance, in cents':'Points',b.n,'points')+'</div><p class="fdn" data-d="nb'+i+'"></p><button type="button" class="fdx" data-del="bal.'+i+'" aria-label="Remove '+PROG[b.p][0]+'">Remove</button></li>'}).join('')+'</ul>':'')+
  '<div class="xact"><button type="button" class="fda" data-add="bal">+ Add a program</button></div>'+
  '<h4>New cards in the next 2 years</h4>'+radios('nw','New cards',[['plan','Our planning figure','100K to 200K welcome points in year one'],['none','No new cards','No welcome points'],['pick','My own list','Cards I am thinking about']],D.nw)+
  (none?'<p class="fdn">'+(D.nw==='plan'?'Same as Basic: only if you are approved and meet the spend. Pick "My own list" to test real offers against your own spend.':'Only your spend and the points you already have are counted.')+'</p>':
   (D.nc.length?'<ul class="fdrs">'+D.nc.map(function(x,i){var c=CARDS[x.id];return '<li class="fdnc">'+'<div class="fdg gn">'+pick('nc.'+i+'.id','Card',Object.keys(CARDS).map(function(k){return [k,(CARDS[k].b?CARDS[k].b+' ':'')+CARDS[k].n]}),x.id)+pick('nc.'+i+'.mo','Opened in month',(function(){var a=[];for(var t=1;t<=24;t++)a.push([t,t+' ('+mname(t)+')']);return a})(),x.mo)+'<button type="button" class="fdx" data-del="nc.'+i+'" aria-label="Remove '+c.n+'">Remove</button></div>'+
     (c.own?'<div class="fdg g4">'+pick('nc.'+i+'.p','It earns',BANKS.filter(function(p){return PROG[p][2]!=='c'}).map(function(p){return [p,PROG[p][0]]}),x.p||'chase')+box('nc.'+i+'.pts','Welcome points',x.pts||0,'points')+box('nc.'+i+'.sp','Spend needed',x.sp||0,'money','$')+box('nc.'+i+'.ms','Months to do it',x.ms||3,'int')+'</div>':'')+
     '<button type="button" class="fdt'+(x.had?' on':'')+'" data-had="'+i+'" aria-pressed="'+!!x.had+'"><i aria-hidden="true"></i>I had this card before</button><p class="fdn" data-d="nn'+i+'"></p></li>'}).join('')+'</ul>':'')+
   '<div class="xact"><button type="button" class="fda" data-add="nc">+ Add a card to test</button></div><p class="fdp">Offers change and approval is the bank\'s decision. This tests a card you name; it doesn\'t suggest one.</p>')+'</div>'}
/* ---------------- step 4: trips ---------------- */
function s4(){return '<div class="fdb"><p class="fdp">Add the trips you would take. Type what each one costs in cash today. The starting numbers are examples.</p>'+(D.trips.length?'<ul class="fdrs">'+D.trips.map(function(t,i){var h=t.kind==='hotel';return '<li class="fdtr"><div class="fdg g2">'+pick('trips.'+i+'.kind','Trip and cabin',Object.keys(KIND).map(function(k){return [k,KIND[k].n]}),t.kind)+pick('trips.'+i+'.y','When',[['all','Every year'],['1','Year one only'],['2','Year two only']],t.y)+'</div><div class="fdg g4">'+
   box('trips.'+i+'.price',h?'Cash price a night':'Cash price, each traveler',t.price,'money','$')+box('trips.'+i+'.n',h?'Nights':'Travelers',t.n,'int')+box('trips.'+i+'.sur',h?'Resort or other fees, total':'Taxes and surcharges, each',t.sur,'money','$')+box('trips.'+i+'.bk','Bookings, $500 each',t.bk,'int')+'</div><p class="fdn" data-d="nt'+i+'"></p><button type="button" class="fdx" data-del="trips.'+i+'" aria-label="Remove trip '+(i+1)+'">Remove</button></li>'}).join('')+'</ul>':'')+
   '<div class="xact"><button type="button" class="fda" data-add="trips">+ Add a trip</button></div><h4>Cash out against travel</h4><p class="fdn" data-d="cvt"></p></div>'}
var STEPS=[['c','Cards you hold',s1],['m','Fees, busy months and spend off cards',s2],['p','Points you have, and new cards',s3],['t','Your trips',s4]];
/* ---------------- frame ---------------- */
$('#fdsteps').innerHTML=STEPS.map(function(s,i){return '<details class="fds" data-s="'+s[0]+'"'+(i?'':' open')+'><summary><span class="xgn fdst"><b>'+s[1]+'</b><small>Optional · step '+(i+1)+' of 4</small></span><span class="fdsm" data-d="sum-'+s[0]+'"></span></summary><div data-body="'+s[0]+'"></div><div class="fdnx xact">'+(i<3?'<button type="button" data-next="'+STEPS[i+1][0]+'">Next: '+STEPS[i+1][1].toLowerCase()+'</button>':'<button type="button" data-next="ans">See your answer</button>')+'</div></details>'}).join('');
function draw(k){STEPS.forEach(function(s){if(!k||s[0]===k)$('[data-body="'+s[0]+'"]').innerHTML=s[2]()});for(var id in ERRS)if(!document.getElementById('fd-'+id))delete ERRS[id];else show(id,ERRS[id])}
function show(id,e){var i=document.getElementById('fd-'+id),p=document.getElementById('fde-'+id);if(i)i.setAttribute('aria-invalid',!!e);if(p)p.textContent=e||''}
function put(path,v){var a=path.split('.'),o=D;for(var i=0;i<a.length-1;i++){if(o[a[i]]==null)o[a[i]]={};o=o[a[i]]}o[a[a.length-1]]=v}
/* ---------------- events ---------------- */
var qd=0;function later(){clearTimeout(qd);qd=setTimeout(paint,60)}
root.addEventListener('input',function(e){var id=e.target.getAttribute('data-in');if(e.target.id==='fdmon'){mon=+e.target.value;readout();return}if(!id)return;var p=parse(e.target.value,e.target.getAttribute('data-kd'));
  if(p.e){ERRS[id]=p.e;show(id,p.e);later();return}delete ERRS[id];show(id,'');
  if(id.indexOf('split.')===0){if(!D.split){D.split={};M.splitOf(D,Y.state.pers).forEach(function(s){D.split[s.id]=s.a})}else{var cur=M.splitOf(D,Y.state.pers);D.split={};cur.forEach(function(s){D.split[s.id]=s.a})}
    D.split[id.slice(6)]=p.v;var t=0;for(var k in D.split)t+=D.split[k];t=Math.round(t);if(t>Y.CAP){ERRS[id]='That takes personal spend over $2 million a month.';show(id,ERRS[id]);return}D._mine=1;Y.set({pers:t,err:{biz:Y.state.err.biz}},'deep');return}
  put(id,p.v);later()});
root.addEventListener('focusin',function(e){if(e.target.getAttribute&&e.target.getAttribute('data-in')&&e.target.select)e.target.select()});
root.addEventListener('focusout',function(e){var id=e.target.getAttribute&&e.target.getAttribute('data-in');if(!id||ERRS[id])return;var k=e.target.getAttribute('data-kd'),p=parse(e.target.value,k);if(!p.e)e.target.value=fmt(p.v,k)});
root.addEventListener('change',function(e){var id=e.target.getAttribute('data-sel');if(!id)return;var v=e.target.value,a=id.split('.');
  if(id==='k'||id==='start'||a[2]==='mo')v=+v;put(id,v);
  if(a[0]==='trips'&&a[2]==='kind'){var t=D.trips[+a[1]],x=EX[v];t.price=x[0];t.n=x[1];t.sur=x[2]}
  if(id==='start'||a[2]==='kind'||a[2]==='id'||a[2]==='p'||id==='start'){redraw(id)}paint()});
var EX={prem:[3000,2,150],econ:[450,2,30],hotel:[450,5,0]};
function redraw(id){var f=document.activeElement&&document.activeElement.id;draw();if(f){var el=document.getElementById(f);if(el)el.focus()}}
root.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!root.contains(b))return;var g=function(n){return b.getAttribute(n)},v;
  if(v=g('data-card')){var i=D.cards.indexOf(v);if(i>-1){D.cards.splice(i,1);['biz','pers'].forEach(function(w){if(D.use[w]===v)D.use[w]='best'});delete D.own[v]}else{D.cards.push(v);if(CARDS[v].own)D.own[v]={p:'chase',r:1,cap:0,fee:0}}
    draw('c');draw('p');focus('.fdc[data-card="'+v+'"]')}
  else if(v=g('data-rad')){D[v]=g('data-v');var s=v==='cash'?'c':'p';if(v==='nw'&&D.nw==='pick'&&!D.nc.length)D.nc.push({id:'ibp',mo:1,had:false});draw(s);focus('[data-rad="'+v+'"][data-v="'+D[v]+'"]')}
  else if(v=g('data-mo')){var m=+v,z=D.busy.indexOf(m);if(z>-1)D.busy.splice(z,1);else D.busy.push(m);b.classList.toggle('on',z<0);b.setAttribute('aria-pressed',z<0)}
  else if(v=g('data-add')){if(D[v].length>=(v==='trips'?6:12))return;D[v].push(v==='bal'?{p:['amex','chase','cap1','citi','aa','dl','ua','hy','mb','hh','bilt','av'][D.bal.length%12],n:0}:v==='nc'?{id:['ibp','cvb','ibu','csp','ibc'][D.nc.length%5],mo:Math.min(24,1+D.nc.length*4),had:false}:{kind:['prem','hotel','econ'][D.trips.length%3],price:EX[['prem','hotel','econ'][D.trips.length%3]][0],n:EX[['prem','hotel','econ'][D.trips.length%3]][1],sur:EX[['prem','hotel','econ'][D.trips.length%3]][2],bk:1,y:'all'});
    draw(v==='trips'?'t':'p');focus('#fd-'+v+'\\.'+(D[v].length-1)+'\\.'+(v==='bal'?'n':v==='nc'?'id':'price'))}
  else if(v=g('data-del')){var a=v.split('.');D[a[0]].splice(+a[1],1);for(var k in ERRS)if(k.indexOf(a[0]+'.')===0)delete ERRS[k];draw(a[0]==='trips'?'t':'p');focus('[data-add="'+a[0]+'"]')}
  else if((v=g('data-had'))!=null){var x=D.nc[+v];x.had=!x.had;b.classList.toggle('on',x.had);b.setAttribute('aria-pressed',x.had)}
  else if(v=g('data-next')){go(v);return}
  else if(v=g('data-pd')){Y.set({stage:v},'deep');return}
  else if(b.id==='fdex'){example();return}
  else if(b.id==='fdclr'){var st=(new Date().getMonth()+1)%12;D=M.blank();D.start=st;ERRS={};draw();window.FO_DEEP_STATE=D}
  else return;paint()});
root.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0,b=e.target;if(!d||b.getAttribute('role')!=='radio')return;var L=$$('[role=radio]',b.parentNode),n=L[(L.indexOf(b)+d+L.length)%L.length];e.preventDefault();var pd=n.getAttribute('data-pd');n.click();var f=pd?$('[data-pd="'+pd+'"]'):null;if(f)f.focus()});
root.addEventListener('toggle',function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-dd');if(k)D[k]=e.target.open},true);
function focus(s){var el;try{el=$(s)}catch(x){}if(el)el.focus({preventScroll:true})}
function go(k){var el=k==='ans'?$('#fdans'):$('.fds[data-s="'+k+'"]');if(k!=='ans'){$$('.fds').forEach(function(d){d.open=d===el})}
  var y=el.getBoundingClientRect().top+scrollY-(PH.matches?120:80),RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;scrollTo({top:y,behavior:RM?'auto':'smooth'});var f=k==='ans'?null:$('summary',el);if(f)f.focus({preventScroll:true})}
function example(){var s=D.start;D=M.blank();D.start=s;D.cards=['abg','ibp','ibc','csp'];D.F=1500;D.Fp=2.5;D.M=3000;D.Mp=2.5;D.busy=[10,11];D.bal=[{p:'amex',n:90000},{p:'chase',n:60000},{p:'hh',n:140000}];D.nw='pick';D.nc=[{id:'cvb',mo:2,had:false}];D.trips=[{kind:'prem',price:3800,n:2,sur:150,bk:1,y:'all'},{kind:'hotel',price:450,n:5,sur:0,bk:1,y:'1'}];ERRS={};window.FO_DEEP_STATE=D;draw();paint()}
/* ---------------- the answer ---------------- */
function lines(){var L=window.FO_LINES,o=[];if(!L)return o;C.LN.forEach(function(l){var k=L.mix()==='ex'?L.T[l.id]:(L.T[l.id]==='none'?'none':L.mix());if(k==='none'||!(L.A[l.id]>0))return;var t=C.TR[k];o.push({id:l.id,a:L.A[l.id],tr:t[2],cash:/^c/.test(k)})});return o}
function opt(x){var S=Y.state,o={biz:S.biz,pers:S.pers,stage:S.stage,use:S.use,D:D,lines:LN};for(var k in x)o[k]=x[k];return o}
function alt(ch){var d={};for(var k in D)d[k]=D[k];for(k in ch)d[k]=ch[k];return d}
var LN=[];
function T(n,h){var e=$('[data-d="'+n+'"]');if(e&&e._h!==h){e._h=h;e.innerHTML=h}}
function changed(){var B=M.blank();return {cards:D.cards.length>0,cash:D.cash!==B.cash,fee:D.F>0||D.M>0||D.busy.length>0,bal:D.bal.some(function(b){return b.n>0}),nw:D.nw!=='plan',trips:D.trips.length>0}}
function anyc(){var c=changed();for(var k in c)if(c[k])return true;return false}
function cv(x,c){x=Math.max(0,x/c);return (x>=100?Math.floor(x+1e-9).toLocaleString('en-US'):(Math.floor(x*10+1e-9)/10).toFixed(1))+'×'}
function md(lo,hi){return r10((lo+hi)/2)}
/* the site's own bar: gray up to the fee, pink past it, hatched while short; the colored strip above it is the range */
function bar(lo,hi,cost,v,lab,yl){var mx=Math.max(cost*2,Math.ceil(hi*1.08/1000)*1000),a=pc(Math.max(0,lo)/mx*100),b=pc(Math.max(0,hi)/mx*100),w=Math.max(1.2,b-a),y=cost/mx*100,m=pc(Math.max(0,md(lo,hi))/mx*100);a=Math.min(a,98.8);
  return '<div class="cbal fyb" role="img" aria-label="'+lab+' '+V[v].t+' '+u10(lo)+' to '+u10(hi)+', est., against '+usd(cost)+'."><div class="cbt"><i class="base" style="width:'+Math.min(m,y)+'%"></i><i class="over" style="left:'+y+'%;width:'+Math.max(0,m-y)+'%"></i><i class="short" style="left:'+Math.min(m,y)+'%;width:'+Math.max(0,y-m)+'%"></i><i class="fyr '+v+'" style="left:'+a+'%;width:'+Math.min(w,100-a)+'%"></i><i class="mark fyc'+(y<26?' lo':'')+'" style="left:'+y+'%"><span>'+usd(cost)+' '+yl+'</span></i></div><div class="cbx"><span>$0</span><span>'+usd(mx)+'</span></div></div>'}
function rng(a,b){return Math.round(a/10)===Math.round(b/10)?u10(a):u10(a)+'<i>to</i>'+u10(b)}
function paint(){LN=lines();var S=Y.state,bad=!!(S.err.biz||S.err.pers),anyBad=0;for(var k in ERRS)anyBad++;
  var empty=!bad&&!(S.biz+S.pers)&&!D.bal.some(function(b){return b.n>0})&&!D.M,off=bad||empty,yl=S.stage==='y2'?'a year':'for year one',i;
  R=M.calc(opt());root.classList.toggle('fdoff',off);root.setAttribute('data-v',off?'none':R.v);var AN=$('#fdans'),MI=$('[data-d="mini"]'),m0=md(R.lo,R.hi);[AN,MI].forEach(function(e){e.classList.toggle('fit',!off&&R.v==='ok');e.classList.toggle('meh',off||R.v==='mid');e.classList.toggle('no',!off&&R.v==='no')});AN.classList.toggle('big',!off&&Math.abs(m0)>=1e4);AN.classList.toggle('fyxl',!off&&Math.abs(m0)>=1e5);
  /* tabs, each with its own range and sign */
  $('#fdtabs').innerHTML=['m3','y1','y2'].map(function(s){var r=R.st(s),on=s===S.stage;return '<button type="button" role="radio" data-pd="'+s+'" aria-checked="'+on+'" tabindex="'+(on?0:-1)+'"'+(on?' class="on"':'')+'><span>'+ST[s]+'</span>'+sign(off?'none':r.v)+'<small>'+(off?'':u10(r.lo)+' to '+u10(r.hi))+'</small></button>'}).join('');
  if(off){T('ans','<p class="fdbig">'+(bad?'Check the amount':'Add an amount')+'</p><p class="fdp">'+(bad?'Fix the monthly spend above and the answer comes back.':'Type what goes on cards in a typical month, at the top or in the lines above.')+'</p>');T('mini','');T('wide','');sums();return}
  var base=Y.year({biz:S.biz,pers:S.pers,stage:S.stage,use:S.use}),ch=anyc();
  T('mini','<div><small>Worth, est.</small><b>~'+usd(m0)+'</b></div><div><small>Covers it</small><b class="rx">'+cv(m0,R.cost)+'</b></div><div><small>'+ST[S.stage]+'</small><b class="v">'+sign(R.v)+'<span>'+V[R.v].t+'</span></b></div>');
  T('ans','<div class="chead"><div class="cfind"><small>All your points, est.</small><b>~'+usd(m0)+'</b><span><em class="fyn">'+rng(R.lo,R.hi)+'</em></span></div><div class="cvs">vs</div><div class="cfee"><small>'+(S.stage==='y2'?'The year':'Year one')+'</small><b>'+usd(R.cost)+'</b><span>12 months, '+pl((R.cost-6600)/500,'booking')+'</span></div></div>'+
    (R.fees>0?'<p class="xcf">'+u10(R.fees)+' of card and supplier fees already taken off, est.</p>':'')+
    bar(R.lo,R.hi,R.cost,R.v,'All your points.',yl)+
    '<dl class="ckpi"><div class="net"><dt>Over or under</dt><dd>'+sg(m0-R.cost)+'</dd><dd class="fo-sub"><small>'+sg(R.lo-R.cost)+' to '+sg(R.hi-R.cost)+'</small></dd></div><div class="ret"><dt>Covers it</dt><dd>'+cv(m0,R.cost)+'</dd><dd class="fo-sub"><small>'+cv(R.lo,R.cost)+' to '+cv(R.hi,R.cost)+'</small></dd></div><div class="lft"><dt>Points</dt><dd>~'+kp((R.pl+R.ph)/2)+'</dd><dd class="fo-sub"><small>'+kp(R.pl)+(kp(R.pl)===kp(R.ph)?'':' to '+kp(R.ph))+'</small></dd></div></dl>'+
    '<div class="cv fyv"><h3>'+sign(R.v)+'<strong>'+V[R.v].t+'</strong></h3><p>'+words(R)+'</p></div>'+
    '<div class="fdadd"><div class="csh"><span>What the desk adds over your cards today</span></div><p class="fdrow"><b>~'+usd(md(R.alo,R.ahi))+'</b><span>'+sign(R.av)+V[R.av].t+' <em>'+rng(R.alo,R.ahi)+'</em></span></p>'+bar(R.alo,R.ahi,R.cost,R.av,'What the desk adds.',yl)+
    '<p class="fdp">Today your points come to about <b>'+u10(R.now)+'</b>'+(R.af?' after card fees':'')+', '+(D.cash==='cash'?'cashed out':'booked on your own')+', est.'+(D.cards.length?'':' That uses how each line is paid in the list above. Pick your cards in step 1 to make it yours.')+'</p></div>'+
    '<p class="fy2">'+evid()+'</p><p class="fdbas">'+(ch?'Spend alone, as in Basic: <b>'+u10(base.lo)+' to '+u10(base.hi)+'</b>. '+V[base.v].t+' Your answers moved it.':'No answers changed yet, so this is the same as Basic: <b>'+V[base.v].t.replace('.','')+'</b>.')+'</p>'+(anyBad?'<p class="fyerr">One box needs a fix. Until then we use its last good number.</p>':''));
  sums();notes();wide(base,ch)}
function words(r){var c=usd(r.cost),yr=Y.state.stage==='y2'?' a year costs':' year one costs',bk=(r.cost-6600)/500;
  return (r.v==='ok'?'Even the low estimate covers the '+c+yr+', by about '+u10(r.lo-r.cost)+'.':r.v==='mid'?'Only the high estimate covers the '+c+yr+', by about '+u10(Math.max(0,r.hi-r.cost))+'. The low one misses by about '+u10(r.cost-r.lo)+'.':'Even the high estimate misses the '+c+yr+', by about '+u10(r.cost-r.hi)+'.')+(bk>1?' That counts '+bk+' bookings at $500.':'')}
function evid(){var c=changed(),n=0,k;for(k in c)if(c[k])n++;var un=D.cards.filter(function(k){return !CARDS[k].k}).length,uo=R.offers.filter(function(o){return !o.no&&!o.ok}).length;
  return '<b>Early estimate.</b> '+(n?n+' of 6 answers are your own. The rest are our planning numbers.':'Every answer below spend is still our planning number.')+(un?' '+pl(un,'card')+' here '+(un===1?'isn\'t':'aren\'t')+' verified yet.':'')+(uo?' '+pl(uo,'welcome offer')+' we couldn\'t confirm '+(uo===1?'counts':'count')+' in the high number only.':'')+' Your real statements make it likely. A trip booked on your points makes it proven.'}
function sums(){var n=D.cards.length,s=[];T('sum-c',n?pl(n,'card')+', '+(R.af?usd(R.af)+' a year in annual fees':'no annual fees')+(D.cash==='self'?'. You book your own trips':''):D.cash==='self'?'You book your own trips':'Skipped: spend counts at our planning rates');
  if(D.F)s.push(usd(D.F)+' a month with a card fee');if(D.M)s.push(usd(D.M)+' could move to a card');if(D.busy.length)s.push(pl(D.busy.length,'busy month'));T('sum-m',s.join('. ')||'Skipped: no fees, steady months');
  var b=D.bal.filter(function(x){return x.n>0}).length,g=R.offers.filter(function(o){return !o.no&&!o.late}).length;T('sum-p',(b?pl(b,'balance'):'No balances')+'. '+(D.nw==='plan'?'New cards at our planning figure':D.nw==='none'?'No new cards':g+' of '+pl(D.nc.length,'new card')+' would earn its offer'));
  var t=D.trips.length;T('sum-t',t?pl(t,'trip')+'. '+(Y.state.use==='cash'?'Not used: you picked cash out':D.trips.reduce(function(a,x){return a+x.bk},0)+' bookings at $500').replace(/^1 bookings/,'1 booking'):'Skipped: one booking a year at $500')}
/* the short line under each answer */
function notes(){var f=R.info,x,use=Y.state.use;
  D.cards.forEach(function(k){var e=$('[data-m="'+k+'"]');if(!e)return;var w=f[CARDS[k].w],ci=w?w.cs.map(function(c){return c.id}).indexOf(k):-1,h='';if(ci>-1){var c=w.cs[ci],b=w.best.card[ci],cap={};b.bk.forEach(function(q){var i=q.r+'|'+q.cap;cap[i]=cap[i]||{r:q.r,cap:q.cap,a:0};cap[i].a+=q.a});
      h=(b.a>1?'<p><b>'+usd(b.a/12)+'</b> a month fits here best, about <b>'+kp(b.pts/12)+'</b> '+(c.p==='cash'?'cents back':'points')+'.</p>':'<p>Your other cards earn more on all of your spend.</p>')+
      Object.keys(cap).map(function(i){var q=cap[i];return '<div class="fdcap"><span>'+q.r+'x space used</span><i role="img" aria-label="'+Math.round(q.a/q.cap*100)+'% of the yearly cap"><b style="width:'+pc(q.a/q.cap*100)+'%"></b></i><small>'+usd(q.a)+' of '+usd(q.cap)+' a year</small></div>'}).join('')+
      (c.locked?'<p>Counted as cash back at 1¢. With a '+(c.p==='cash'&&CARDS[k].p==='citi'?'Strata Premier':'Sapphire Preferred, Sapphire Reserve or Ink Business Preferred')+', the same earnings become points that move to airlines and hotels.</p>':'')+(k==='abg'&&w.best.pair.length?'<p>Your top 2: '+w.best.pair.map(function(p){return {ads:'ads',tech:'software and electronics',dining:'restaurants',gas:'gas',transit:'transit',wireless:'wireless phone'}[p]}).join(', plus ')+'.</p>':'')}
    if(e._h!==h){e._h=h;e.innerHTML=h}});
  x=[f.Flo,f.Fhi];T('nF',D.F&&x[0]?(D.F>Y.state.biz?'That is more than your business card spend, so we count '+usd(Y.state.biz)+' a month. ':'')+'The fee costs about <b>'+u10(x[0].fee)+'</b> a year. Those points are worth '+u10(x[0].v)+' to '+u10(x[1].v)+'. '+(x[0].keep?'Worth keeping on the card.':x[1].keep?'Only worth it at the high end, so the low estimate pays them another way.':'Not worth it, so the plan pays them another way.'):'Part of the business spend above. Leave it at $0 if nobody adds a fee.');
  x=[f.Mlo,f.Mhi];T('nM',D.M&&x[0]?'Adds '+u10(x[0].v)+' to '+u10(x[1].v)+' of points a year for '+u10(x[0].fee)+' in fees. '+(x[0].keep?'Worth moving.':x[1].keep?'Only worth it at the high end.':'Not worth moving, so it isn\'t counted.'):'Rent, taxes or suppliers you pay by transfer. Leave it at $0 if you\'re not sure.');
  T('nB',D.busy.length===12||!D.busy.length?'Every month is the same: '+usd(Y.state.biz+Y.state.pers)+'.':'A busy month is about <b>'+usd((Y.state.biz+Y.state.pers)*Math.max.apply(0,R.w))+'</b> on cards and a quiet one about <b>'+usd((Y.state.biz+Y.state.pers)*Math.min.apply(0,R.w))+'</b>.');
  D.bal.forEach(function(b,i){var g=PROG[b.p],lo=R.u.floor*g[1]/1.7,hi=R.u.ceil*g[1]/1.7;T('nb'+i,!(b.n>0)?'Type the balance from your account.':g[2]==='c'?'Worth '+usd(b.n/100)+' in cash.':use==='cash'?(g[2]==='b'?'Worth about '+u10(b.n/100)+' cashed out.':'Airline and hotel points can\'t be cashed out, so they count as $0 here.'):'Worth about '+u10(b.n*lo/100)+' to '+u10(b.n*hi/100)+' on planned trips, at '+cc(lo)+' to '+cc(hi)+' a point. Counted in year one.')});
  R.offers.forEach(function(o){var c=CARDS[o.id];T('nn'+o.i,o.no==='held'?'You hold this card now, so no welcome points are counted.':o.no==='had'?'Welcome points taken out: '+(c.b==='Amex'?'Amex usually gives each card\'s offer once.':c.b==='Citi'||c.b==='Capital One'?c.b+' usually makes you wait 48 months after the last one.':'most banks limit an offer if you had the card before.'):
    o.pts<=0?'Type the offer and the spend it asks for.':o.no==='short'?'<b>Out of reach.</b> It asks for '+usd(o.need)+' in '+pl(o.ms,'month')+'. Your '+(o.w==='biz'?'business':'personal')+' spend falls short by about '+usd(o.short)+'.':
    '<b>'+(o.locked?usd(o.pts/100)+' cash back':kp(o.pts)+' points')+'</b> for '+usd(o.need)+' in '+pl(o.ms,'month')+'. Your spend meets it in month '+o.met+(o.late?', and it posts after month 24, so it isn\'t counted.':' and the points post around month '+o.post+'.')+(c.own?'':o.ok?' Offer checked '+(c.ko?'in '+c.ko:'on '+c.k)+'.':' <em class="fdk un">Offer not verified</em> Counted in the high number only.'))});
  var re=R.reach();D.trips.forEach(function(t,i){var q=re[i],k=KIND[t.kind];T('nt'+i,use==='cash'?'You picked cash out above, so trips aren\'t booked on points.':!q||!(t.price*t.n>0)?'Type the cash price.':'Cash price <b>'+usd(t.price*t.n)+'</b>, about '+kp(q.needLo)+' to '+kp(q.needHi)+' points at '+cc(k.lo)+' to '+cc(k.hi)+' each. '+(q.early?'Your points reach it '+(q.early===q.late?'in month '+q.early:'between month '+q.early+' and '+(q.late?'month '+q.late:'after month 24'))+'.':'Your points don\'t reach it inside 24 months.'))});
  var S=Y.state,a=M.calc(opt({use:'cash'})),b=S.use==='cash'?M.calc(opt({use:'mix'})):R;T('cvt','The same points cashed out: about <b>'+(r10(a.lo)===r10(a.hi)?u10(a.lo):u10(a.lo)+' to '+u10(a.hi))+'</b>. On '+(S.use==='cash'?'planned bookings':'trips')+': <b>'+u10(b.lo)+' to '+u10(b.hi)+'</b>. Both are after fees, est., for the period picked in your answer.')}
/* ---------------- the wide part: 24 months, what turns it green, what moves it ---------------- */
var SER=null;
function wide(base,ch){SER=R.months();
  T('wide','<div class="xoh"><div class="clab"><span>Your next 24 months, est.</span></div><h3 class="h3">When your points pass the cost.</h3><p>A running total, month by month, against what First Officer costs and what your cards do today.</p></div><div class="fdw1"><div class="fdhd"><p class="fdlg"><span><i class="b"></i>Your points, low to high</span><span><i class="c"></i>First Officer\'s cost</span><span><i class="n"></i>Your cards today</span></p></div><div id="fdch"></div><label class="fdmo" for="fdmon"><span>Slide through the months</span><input id="fdmon" class="bsl" type="range" min="1" max="24" step="1" value="'+mon+'" style="--p:'+(mon-1)/23*100+'%"></label><p class="fdro" id="fdro" aria-live="polite"></p>'+
    '<details class="fdd"><summary>See every month as a table</summary><div class="fdtb"><table><thead><tr><th scope="col">Month</th><th scope="col">Low</th><th scope="col">High</th><th scope="col">Cost</th><th scope="col">Today</th></tr></thead><tbody>'+SER.map(function(m){return '<tr><th scope="row">'+m.t+' · '+mname(m.t)+'</th><td>'+u10(m.lo)+'</td><td>'+u10(m.hi)+'</td><td>'+usd(m.cost)+'</td><td>'+u10(m.now)+'</td></tr>'}).join('')+'</tbody></table></div></details></div>'+
    '<div class="fdw2"><div><h4>'+(R.v==='ok'?'What keeps it green':'What would turn it green')+'</h4>'+green()+'</div><div><h4>What moves your answer most</h4>'+moves()+'</div></div>'+(ch?'<div class="fdw3"><h4>From Basic\'s answer to yours</h4>'+bridge(base)+'</div>':''));
  chart();readout()}
function kd(n){return (n<0?'−':'')+'$'+(Math.abs(n)>=1e6?(Math.abs(n)/1e6).toFixed(1).replace(/\.0$/,'')+'M':Math.abs(n)>=1000?(Math.abs(n)/1000).toFixed(Math.abs(n)<1e4&&n%1000?1:0)+'K':Math.abs(n))}
function chart(){var el=$('#fdch');if(!el||!SER)return;var ph=PH.matches,W=ph?350:1100,H=ph?270:330,fz=ph?12:13.5,l=ph?48:58,r=ph?64:104,t=14,b=30,mx=0;SER.forEach(function(m){mx=Math.max(mx,m.hi,m.cost,m.now)});
  var st=[500,1000,2000,2500,5000,10000,20000,25000,50000,100000,200000,250000,500000,1e6,2e6,5e6].filter(function(s){return mx/s<=4.6})[0]||1e7,top=Math.ceil(mx*1.03/st)*st,X=function(m){return l+(m-1)/23*(W-l-r)},Yy=function(v){return t+(1-Math.max(0,Math.min(top,v))/top)*(H-t-b)},g='',i;
  for(i=0;i<=top+1;i+=st)g+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+Yy(i)+'" y2="'+Yy(i)+'" stroke="#DCCFB9"/><text x="'+(l-8)+'" y="'+(Yy(i)+4)+'" text-anchor="end" font-size="'+fz+'" fill="#4A4550">'+kd(i)+'</text>';
  (ph?[1,6,12,18,24]:[1,3,6,9,12,15,18,21,24]).forEach(function(m){g+='<text x="'+X(m)+'" y="'+(H-8)+'" text-anchor="middle" font-size="'+fz+'" fill="#4A4550">'+(ph?m:m+' · '+mname(m))+'</text>'});
  function P(k){return SER.map(function(m,i){return (i?'L':'M')+X(m.t).toFixed(1)+' '+Yy(m[k]).toFixed(1)}).join('')}
  var band=P('hi')+SER.slice().reverse().map(function(m){return 'L'+X(m.t).toFixed(1)+' '+Yy(m.lo).toFixed(1)}).join('')+'Z',e=SER[23],lb=[['High',e.hi,'p'],['Low',e.lo,'p'],['Cost',e.cost,'k'],['Today',e.now,'n']].map(function(q){return {n:q[0],y:Yy(q[1])+4,c:q[2]}}).sort(function(a,c){return a.y-c.y});
  for(i=1;i<4;i++)if(lb[i].y-lb[i-1].y<15)lb[i].y=lb[i-1].y+15;var ov=lb[3].y-(H-b+4);if(ov>0)for(i=3;i>=0;i--){lb[i].y-=ov;if(i&&lb[i].y-ov-lb[i-1].y>=0&&lb[i].y-lb[i-1].y>=15)break}
  for(i=2;i>=0;i--)if(lb[i+1].y-lb[i].y<15)lb[i].y=lb[i+1].y-15;
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Running totals over 24 months, est. By month 24 your points come to '+u10(e.lo)+' to '+u10(e.hi)+', against '+usd(e.cost)+' in First Officer costs."><g>'+g+'</g><line x1="'+X(12.5)+'" x2="'+X(12.5)+'" y1="'+t+'" y2="'+(H-b)+'" stroke="#B9A98D" stroke-dasharray="3 4"/><path d="'+band+'" fill="#FA1896" fill-opacity=".2"/><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+P('hi')+'" stroke="#FA1896" stroke-width="2.5"/><path d="'+P('lo')+'" stroke="#C30E6E" stroke-width="2.5"/><path d="'+P('now')+'" stroke="#6E6675" stroke-width="2" stroke-dasharray="6 6"/><path d="'+P('cost')+'" stroke="#141216" stroke-width="3"/></g>'+lb.map(function(q){return '<text x="'+(W-r+10)+'" y="'+q.y+'" font-size="'+fz+'" font-weight="700" fill="#141216">'+q.n+'</text>'}).join('')+'<g id="fdcur"></g></svg>';
  el._g={X:X,Y:Yy,t:t,b:H-b,l:l,r:W-r,W:W};cur();
  var s=$('svg',el);function mv(ev){var q=s.getBoundingClientRect(),x=(ev.clientX-q.left)/q.width*W;mon=Math.max(1,Math.min(24,Math.round((x-l)/(W-l-r)*23)+1));var n=$('#fdmon');if(n)n.value=mon;readout()}
  s.addEventListener('pointermove',function(ev){if(ev.pointerType!=='touch')mv(ev)});s.addEventListener('pointerdown',mv)}
function cur(){var el=$('#fdch'),g=$('#fdcur');if(!g||!el._g)return;var q=el._g,m=SER[mon-1],x=q.X(m.t);g.innerHTML='<line x1="'+x+'" x2="'+x+'" y1="'+q.t+'" y2="'+q.b+'" stroke="#141216" stroke-width="1.5"/>'+[['hi','#FA1896'],['lo','#C30E6E'],['cost','#141216']].map(function(k){return '<circle cx="'+x+'" cy="'+q.Y(m[k[0]])+'" r="5" fill="'+k[1]+'" stroke="#F3ECDF" stroke-width="2"/>'}).join('')}
function readout(){var m=SER&&SER[mon-1],e=$('#fdro'),n=$('#fdmon');if(!m||!e)return;cur();if(n)n.style.setProperty('--p',(mon-1)/23*100+'%');
  /* the month from which it stays ahead, not a passing touch */
  function from(k){var i=24;while(i&&SER[i-1][k]>=SER[i-1].cost)i--;return i<24?i+1:0}var h=from('hi'),l=from('lo');
  e.innerHTML='<span><b>Month '+m.t+', '+mname(m.t)+'.</b> '+u10(m.lo)+' to '+u10(m.hi)+' of points so far, against '+usd(m.cost)+' paid so far. '+(l===1?'Even the low estimate stays ahead of the cost all the way.':l?'From month '+l+' on, even the low estimate stays ahead of the cost.':h?(h===1?'The high estimate stays ahead of the cost all the way':'From month '+h+' on, the high estimate stays ahead of the cost')+'. The low one is behind at month 24.':'Both estimates are behind the cost at month 24.')+'</span>'}
/* one change at a time that makes even the low estimate cover the cost */
function solve(f,a,b){function ok(x){var r=M.calc(f(x));return r.v==='ok'}if(!ok(b))return null;if(ok(a))return a;for(var i=0;i<26&&b-a>1e-4*Math.max(1,b);i++){var m=(a+b)/2;if(ok(m))b=m;else a=m}return b}
function li(t,p,far){return '<li'+(far?' class="far"':'')+'><b>'+t+'</b><span>'+p+'</span></li>'}
function green(){var S=Y.state,pr=R.info.biz&&R.info.biz.best.pair&&R.info.biz.best.pair.length?R.info.biz.best.pair:null,h='',x;
  if(R.v==='ok'){x=solve(function(b){return opt({biz:b,pair:pr})},0,S.biz);return '<ul class="fdgr">'+li('Room to spare','The low estimate is about '+u10(R.lo-R.cost)+' over the cost.')+(S.biz&&x!=null?li('Business spend',x<50?'It stays green on what is left, even with no business spend on cards.':'It stays green down to about '+usd(Math.ceil(x/50)*50)+' a month, with everything else the same.'):'')+li('Booked trips, not cash','The color rests on planned bookings. Plain cash out gives about '+u10(M.calc(opt({use:'cash'})).lo)+'.')+'</ul>'}
  x=solve(function(b){return opt({biz:b,pair:pr})},S.biz,250000);if(x!=null)h+=li('More spend on cards','About '+usd(Math.ceil((x-S.biz)/50)*50)+' more a month on business cards, '+usd(Math.ceil(x/50)*50)+' in all.');
  x=S.use==='cash'?null:solve(function(c){return opt({floor:c})},R.u.floor,8);if(x!=null)h+=li('Better bookings','Trips worth '+cc(Math.ceil(x*100)/100)+' a point even at the low end. We plan on '+cc(R.u.floor)+' to '+cc(R.u.ceil)+'.',x>R.u.ceil);
  x=solve(function(c){return opt({plo:c})},1.5,5);if(x!=null)h+=li('More points for each $1',(Math.ceil(x*100)/100)+' points at the low end. We plan on 1.5 to 2.',x>2);
  if(S.stage!=='y2'){x=solve(function(c){return opt({wx:c})},0,2e6);if(x!=null)h+=li('One-time points','About '+kp(Math.ceil(x/1000)*1000)+' more points '+(S.stage==='m3'?'by month 3':'in year one')+', from balances or welcome offers you meet.')}
  if(D.trips.length&&S.use!=='cash'&&M.calc(opt({D:alt({trips:D.trips.map(function(t){var o={};for(var k in t)o[k]=t[k];o.bk=0;return o})})})).v==='ok')h+=li('Fewer bookings','One booking a year instead of '+(R.cost-6600)/500+'.');
  return h?'<p class="fdp">Any one of these would do it on its own, est.</p><ul class="fdgr">'+h+'</ul>'+(/class="far"/.test(h)?'<p class="fdp">The faded ones are past what we plan on.</p>':''):'<p class="fdp">No single change gets the low estimate there. It takes two together, like more spend and new points.</p>'}
function mid(r){return (r.lo+r.hi)/2}
function moves(){var S=Y.state,m=mid(R)-R.cost,L=[];function add(n,o,w){var r=M.calc(o),d=mid(r)-r.cost-m;if(Math.abs(d)>=5)L.push({n:n,d:d,w:w})}
  if(S.biz)add('Business spend',opt({biz:S.biz*.8}),'if it were 20% lower');if(S.pers)add('Personal spend',opt({pers:S.pers*.8}),'if it were 20% lower');
  if(S.use!=='cash')add('How you use the points',opt({use:'cash'}),'if you cashed out');else add('How you use the points',opt({use:'mix'}),'if the desk booked your trips');
  if(D.cards.length)add('Cards you hold',opt({D:alt({cards:[]})}),'if we used planning rates and no card fees');
  if(D.F)add('Supplier card fees',opt({D:alt({F:0})}),'if they added no fee');if(D.M)add('Spend you could move',opt({D:alt({M:0})}),'if it stayed off cards');
  if(D.bal.some(function(b){return b.n>0}))add('Points you already have',opt({D:alt({bal:[]})}),'if you had none');
  if(D.nw!=='none')add('New cards',opt({D:alt({nw:'none'})}),'if you opened none');if(D.trips.length)add('Your trips',opt({D:alt({trips:[]})}),'if you had none planned');
  L.sort(function(a,b){return Math.abs(b.d)-Math.abs(a.d)});L=L.slice(0,5);var mx=L.length?Math.abs(L[0].d):1;
  return L.length?'<p class="fdp">The middle of your range, if one answer were different.</p><ol class="fdmv">'+L.map(function(x){return '<li><span><b>'+x.n+'</b><small>'+x.w+'</small></span><em>'+sg(x.d)+'</em><i><u style="width:'+Math.max(2,Math.abs(x.d)/mx*100)+'%"></u></i></li>'}).join('')+'</ol>':'<p class="fdp">Nothing to compare yet.</p>'}
function bridge(base){var B=M.blank(),S=Y.state,cur={},prev={lo:base.lo,hi:base.hi},rows=[['Basic\'s answer',null,u10(base.lo)+' to '+u10(base.hi),V[base.v].t]];for(var k in B)cur[k]=B[k];cur.start=D.start;
  [['Your cards and their fees',['cards','own','use','split']],['Supplier fees, spend you move, busy months',['F','Fp','M','Mp','busy','k']],['Points you already have',['bal']],['New cards',['nw','nc']],['Your trips',['trips']]].forEach(function(s){s[1].forEach(function(k){cur[k]=D[k]});var c={};for(var k in cur)c[k]=cur[k];var r=M.calc(opt({D:c})),a=r.lo-prev.lo,b=r.hi-prev.hi;if(Math.abs(a)>=5||Math.abs(b)>=5)rows.push([s[0],1,sg(a)+' at the low end',sg(b)+' at the high end']);prev=r});
  rows.push(['Your answer',null,u10(R.lo)+' to '+u10(R.hi),V[R.v].t]);
  return '<ul class="fdbr">'+rows.map(function(r){return '<li'+(r[1]?'':' class="e"')+'><b>'+r[0]+'</b><span>'+r[2]+'</span><span>'+r[3]+'</span></li>'}).join('')+'</ul><p class="fdp">'+ST[S.stage]+', after fees, est.'+(R.cost!==7100?' The cost side is '+usd(R.cost)+' instead of $7,100, for your extra bookings.':'')+'</p>'}
/* spend moved, up top or in the lines */
Y.on(function(s,src){if(src!=='deep'||!D._mine)syncSplit();D._mine=0;later()});
function syncSplit(){M.splitOf(D,Y.state.pers).forEach(function(s){var e=document.getElementById('fd-split.'+s.id);if(e&&document.activeElement!==e)e.value=fmt(Math.round(s.a))})}
if(PH.addEventListener)PH.addEventListener('change',function(){chart()});
window.FO_DEEP_STATE=D;window.FO_DEEP_UI={paint:paint,get:function(){return {D:D,R:R}},example:example,draw:draw};
draw();paint();
})();

