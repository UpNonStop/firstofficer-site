/* fo-calc-year.js: the year test behind Basic and Go advanced. One state, one painter, so the two can't disagree.
   The test: can a year of points, business and personal cards together, cover a year of First Officer?
     cost   12 x $550 + one $500 booking = $7,100
     points monthly spend x 12 x 1.5 (low) or 2 (high) per $1, plus welcome points in the first year
     value  points x cents a point, low and high (FO_REDEMPTION_BASIS.types)
   Fits = even the low estimate covers the year. Close call = only the high one does. Not yet = neither does.
   Loads after fo-calc-core.js, before fo-calc-adv.js. Nothing typed here is stored or sent. Every figure is an estimate. */
(function(){
'use strict';
var C=window.FO_CALC,BS=window.FO_REDEMPTION_BASIS;if(!C||!BS)return;
var FEE=550,TRIP=500,YEAR=FEE*12+TRIP,PLO=1.5,PHI=2,CAP=2e6,
  W={lo:1e5,hi:2e5,minLo:8000,minHi:15000}, /* welcome points: first business card asks about $8,000 in 3 months; a second $15,000 */
  ST={m3:{n:'By month 3',m:3,w:1},y1:{n:'Year one',m:12,w:1},y2:{n:'Every year after',m:12,w:0}},
  V={ok:{s:'✓',t:'Fits.'},mid:{s:'≈',t:'Close call.'},no:{s:'×',t:'Not yet.'},none:{s:'·',t:''}};
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s)).filter(function(e){return !e.closest('#deep')})};
var PHN=window.matchMedia?matchMedia('(max-width:760px)'):{matches:false};
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function usd(n){n=Math.round(n);return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US')}
function r10(n){return Math.round(n/10)*10}
function u10(n){return usd(r10(n))}
function cc(n){return (+n).toFixed(2).replace(/0$/,'')+'¢'}
function sg(n){n=r10(n);return (n<0?'−$':'+$')+Math.abs(n).toLocaleString('en-US')}
function up50(n){return usd(Math.ceil(n/50-1e-9)*50)}
function kp(n){return n>=1e6?(n/1e6).toFixed(2).replace(/\.?0+$/,'')+'M':n>=1000?Math.round(n/1000)+'K':''+Math.round(n)}
function cents(n){return Math.round(n*100)}
function verdict(lo,hi,cost){return cents(lo)>=cents(cost)?'ok':cents(hi)>=cents(cost)?'mid':'no'}
/* ---- the one sum ---- */
function year(o){var s=ST[o.stage]||ST.y2,u=C.U(o.use||'mix'),q=o.biz*3,
  wl=s.w&&q>=W.minLo?W.lo:0,wh=s.w?(q>=W.minHi?W.hi:q>=W.minLo?W.lo:0):0,sp=(o.biz+o.pers)*s.m,
  pl=sp*PLO+wl,ph=sp*PHI+wh,lo=pl*u.floor/100,hi=ph*u.ceil/100;
  return {spend:sp,pl:pl,ph:ph,lo:lo,hi:hi,cost:YEAR,v:verdict(lo,hi,YEAR),wl:wl,wh:wh,u:u,s:s,cash:sp*.02}}
/* the business spend where the color changes, with the personal spend held where it is */
var RK={no:0,mid:1,ok:2};
function from(o,rank){var a=0,b=CAP;function ok(x){return RK[year({biz:x,pers:o.pers,stage:o.stage,use:o.use}).v]>=rank}
  if(ok(0))return 0;if(!ok(b))return Infinity;while(b-a>.01){var m=(a+b)/2;if(ok(m))b=m;else a=m}return b}
/* ---- typed money: 11,000 / 11000 / $11K / 1.5m. Words, minus signs and broken commas are told, never guessed ---- */
function parse(s){var t=String(s==null?'':s).trim().toLowerCase().replace(/[\s$]/g,'');if(!t)return {v:0,blank:1};
  if(/^[\d.,]*\d[\d.,]*[km]?$/.test(t)&&((/,/.test(t)&&!/^\d{1,3}(,\d{3})+(\.\d{0,2})?$/.test(t))||/\.\d{3,}$/.test(t)))return {e:'Check the commas and dots. Type it like 11,000.'};
  var m=t.replace(/,/g,'').match(/^(\d+\.?\d*|\.\d+)(k|m)?$/);if(!m)return {e:/^[-−(]/.test(t)?'Use a number above zero.':'Type a number, like 11000 or 11K.'};
  var v=Math.round(+m[1]*(m[2]==='k'?1e3:m[2]==='m'?1e6:1));return v>CAP?{e:'That is over $2 million a month. Check the number.'}:{v:v}}
/* ---- state ---- */
var q=C.qp,S={biz:C.sp>0?Math.min(CAP,C.sp):8000,pers:q.personal!=null&&!parse(q.personal).e?parse(q.personal).v:(C.sp>0?0:3000),stage:ST[q.when]?q.when:'y2',use:'mix',err:{},stack:null},subs=[];
function set(p,src){for(var k in p)S[k]=p[k];paint();subs.forEach(function(f){f(S,src)})}
/* ---- painting: every [data-y] on the page, Basic and Go advanced alike ---- */
function T(n,h){$$('[data-y="'+n+'"]').forEach(function(e){if(e._h!==h){e._h=h;e.innerHTML=h}})}
function sign(el,v){el.className='fys '+v;el.textContent=V[v].s}
function pc(x){return Math.max(0,Math.min(100,x))}
/* how many times over it covers the year, rounded down so 1.0x never shows for a miss */
function cv(x){x=Math.max(0,x/YEAR);return (x>=100?Math.floor(x+1e-9).toLocaleString('en-US'):(Math.floor(x*10+1e-9)/10).toFixed(1))+'×'}
var CLS={ok:'fit',mid:'meh',no:'no',none:'meh'};
function paint(){var tot=S.biz+S.pers,bad=!!(S.err.biz||S.err.pers),empty=!bad&&!tot,off=bad||empty,r=year(S),v=off?'none':r.v,z1=from(S,1),z2=from(S,2),mid=r10((r.lo+r.hi)/2);
  $$('[data-fy]').forEach(function(e){e.classList.toggle('fyempty',off);e.setAttribute('data-v',v);['fit','meh','no'].forEach(function(c){e.classList.toggle(c,CLS[v]===c)});e.classList.toggle('big',!off&&mid>=1e4);e.classList.toggle('fyxl',!off&&mid>=1e5)});
  T('mid',bad?'Check the amount':empty?'Add an amount':'~'+usd(mid));T('cov',off?'':cv(mid));T('covr',off?'':cv(r.lo)+' to '+cv(r.hi));T('net',off?'':sg(mid-YEAR));
  T('wa',off?'':'worth of points '+(S.stage==='m3'?'by month 3':S.stage==='y1'?'in your first year':'in a year')+', est.');
  T('range',bad?'Check the amount':empty?'Add an amount':u10(r.lo)+'<i>to</i>'+u10(r.hi));
  T('what',bad?'Fix the amount above and the answer comes back.':empty?'Type what goes on cards in a typical month, business and personal.':
    kp(r.pl)+' to '+kp(r.ph)+' points, est.'+(S.stage==='m3'?' You would have paid '+usd(FEE*3+TRIP)+' by then.':''));
  /* barometer */
  var M=YEAR*Math.max(2,Math.ceil(r.hi*1.08/YEAR)),up=S.stack!=null&&!off?(S.stack*r.s.m+S.pers*r.s.m*PHI+r.wh)*r.u.ceil/100:null;
  if(up!=null&&up>M)M=YEAR*Math.ceil(up*1.04/YEAR);
  $$('.fyb').forEach(function(b){var a=pc(r.lo/M*100),w=Math.max(1.2,pc(r.hi/M*100)-a),y=YEAR/M*100,m=pc(mid/M*100),B=function(c,l,x){var e=$(c,b);if(e){e.style.left=l+'%';e.style.width=Math.max(0,x)+'%'}};a=Math.min(a,98.8);
    B('.base',0,Math.min(m,y));B('.over',y,m-y);B('.short',Math.min(m,y),y-m);B('.fyr',a,Math.min(w,100-a));$('.fyr',b).className='fyr '+(off?'no':r.v);
    var c=$('.fyc',b);c.style.left=y+'%';c.classList.toggle('lo',y<26);
    var t=$('.fyup',b);if(t){t.style.display=up==null?'none':'';if(up!=null)t.style.left=pc(up/M*100)+'%'}
    b.setAttribute('aria-label',off?'':V[r.v].t+' Worth '+u10(r.lo)+' to '+u10(r.hi)+', est., against '+usd(YEAR)+' for the year.')});
  T('max',usd(M));
  /* verdict */
  $$('[data-ysign]').forEach(function(e){sign(e,v)});
  T('vt',bad?'Check the amount.':empty?'Nothing to test yet.':V[r.v].t);
  var tail=tot>C.BIG?' Above $250K a month, the desk sizes it on the call.':'';
  T('vp',off?'':(r.v==='ok'?'Even the low estimate covers the '+usd(YEAR)+' a year costs, by about '+u10(r.lo-YEAR)+'.':
    r.v==='mid'?'Only the high estimate covers the '+usd(YEAR)+' a year costs, by about '+u10(Math.max(0,r.hi-YEAR))+'. The low one misses by about '+u10(YEAR-r.lo)+'.':
    'Even the high estimate misses the '+usd(YEAR)+' a year costs, by about '+u10(YEAR-r.hi)+'. <a href="freebies.html">Get the Freebies</a>')+tail);
  T('err-biz',S.err.biz||'');T('err-pers',S.err.pers||'');
  T('basis','Counted at 1.5 to 2 points for each $1, business and personal cards together, and '+cc(r.u.floor)+' to '+cc(r.u.ceil)+' a point ('+r.u.short.toLowerCase()+'), est.');
  T('welcome',off||!r.s.w?'':r.wl?'Counts 100K to 200K welcome points, if you are approved for new business cards and meet their spend.':'No welcome points counted: a new business card usually asks for about $8,000 of business spend in 3 months.');
  T('cash','For comparison, a flat 2% card would pay about <b>'+u10(r.cash)+'</b> in cash on the same spend, on its own.');
  T('up',up==null?'':'Every line on the sample cards below, est.: about <b>'+u10(up)+'</b>. It takes perfect card use, so we don\'t plan on it and it never changes the color.');
  T('left',off?'':sg(r.lo-YEAR)+' to '+sg(r.hi-YEAR));T('pts',off?'':kp(r.pl)+' to '+kp(r.ph));T('kp',off?'':'~'+kp((r.pl+r.ph)/2));
  T('biz',usd(S.biz));T('pers',usd(S.pers));T('tot',usd(tot));
  var f1=z1+S.pers,f2=z2+S.pers;
  T('fitfrom',up50(f2));
  var sq=function(c,t){return '<span><i style="background:var(--'+c+')"></i>'+t+'</span>'},al=S.pers>0;
  T('from',al&&z2<=0?sq('ok','Your personal cards alone already reach the <b>Fits</b> line'):sq('mid',al&&z1<=0?'Personal cards alone reach a close call':'Close call from <b>'+up50(f1)+'</b>')+sq('ok','Fits from <b>'+up50(f2)+'</b> a month, both&nbsp;cards&nbsp;together'));
  /* tabs, each with its own answer */
  $$('.fyt button').forEach(function(b){var k=b.getAttribute('data-st'),on=k===S.stage;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;
    var w=off?'none':year({biz:S.biz,pers:S.pers,stage:k,use:S.use}).v;sign($('.fys',b),w);b.setAttribute('aria-label',ST[k].n+(off?'':': '+V[w].t))});
  /* spend strip: the two spends where the color changes */
  $$('.fyz').forEach(function(z){var ZM=Math.max(30000,Math.ceil(f2*1.25/5000)*5000),t=$$('.fee',z),f=$('.fill',z);
    f.style.width=pc(tot/ZM*100)+'%';f.className='fill '+(off?'no':r.v);t[0].style.left=pc(f1/ZM*100)+'%';t[1].style.left=pc(f2/ZM*100)+'%';$('.csh b',z).textContent='You: '+usd(tot)});
  basic(z1,z2)}
/* ================= BASIC: two boxes and two sliders ================= */
var bv=$('#bv'),bs=$('#bs'),pv=$('#pv'),ps=$('#ps');
var SEG=[[0,0],[550,20000],[800,50000],[1000,250000]],SP=[500,1000,5000],SMAX=250000,PMAX=30000;
function p2v(p){for(var i=0;i<3;i++){var a=SEG[i],b=SEG[i+1];if(p<=b[0])return Math.round((a[1]+(p-a[0])/(b[0]-a[0])*(b[1]-a[1]))/SP[i])*SP[i]}return SMAX}
function v2p(v){v=Math.max(0,Math.min(SMAX,v));for(var i=0;i<3;i++){var a=SEG[i],b=SEG[i+1];if(v<=b[1])return a[0]+(v-a[1])/(b[1]-a[1])*(b[0]-a[0])}return 1000}
function show(el,v){if(document.activeElement!==el||el._auto)el.value=v.toLocaleString('en-US');el.classList.toggle('lg',el.value.length>7)}
function basic(z1,z2){if(!bv)return;
  if(!S.err.biz)show(bv,S.biz);if(!S.err.pers){show(pv,S.pers)}
  bv.setAttribute('aria-invalid',!!S.err.biz);pv.setAttribute('aria-invalid',!!S.err.pers);
  bs.value=Math.round(v2p(S.biz));bs.setAttribute('aria-valuetext',(S.biz>=SMAX?'$250,000 or more':usd(S.biz))+' a month');
  bs.style.setProperty('--p',v2p(S.biz)/10+'%');
  var L=PHN.matches?22:18;[z1,z2].forEach(function(z,i){var g=$('.fyg'+(i+1)),p=v2p(z)/10;if(!g)return;g.style.left=p+'%';g.style.display=p>0&&p<96?'':'none';g.classList.toggle('mute',i?p<8:p<L)});
  $$('#bas .bsx [data-t]').forEach(function(e){var t=+e.getAttribute('data-t'),a=v2p(z1)/10,b=v2p(z2)/10;e.style.visibility=(t>b-6&&t<b+L)||(t<a+6&&t>a-L)?'hidden':''});
  ps.value=Math.min(PMAX,S.pers);ps.setAttribute('aria-valuetext',usd(S.pers)+' a month');
  ps.style.setProperty('--p',pc(S.pers/PMAX*100)+'%');
  var ax=$('#pvx');if(ax){ax.setAttribute('aria-invalid',!!S.err.pers);if(!S.err.pers&&document.activeElement!==ax)ax.value=S.pers.toLocaleString('en-US')}}
function typed(el,key){el.addEventListener('input',function(){halt();el._auto=false;var p=parse(el.value),o={err:errs(key,p.e)};if(!p.e)o[key]=p.v;set(o,'basic')});
  el.addEventListener('focus',function(){el.select()});
  el.addEventListener('blur',function(){if(!S.err[key])el.value=S[key].toLocaleString('en-US')})}
function errs(k,m){var e={biz:S.err.biz,pers:S.err.pers};e[k]=m||null;return e}
function clearErr(k){return {err:errs(k)}}
function mix(a,b){for(var k in b)a[k]=b[k];return a}
if(bv){typed(bv,'biz');typed(pv,'pers');if($('#pvx'))typed($('#pvx'),'pers');
  bs.addEventListener('input',function(){halt();set(mix(clearErr('biz'),{biz:p2v(+bs.value)}),'basic')});
  bs.addEventListener('keydown',function(e){var k=e.key,d=k==='ArrowRight'||k==='ArrowUp'?1:k==='ArrowLeft'||k==='ArrowDown'?-1:0;if(!d&&k!=='Home'&&k!=='End')return;e.preventDefault();halt();
    var b=Math.min(S.biz,SMAX),st=b<20000||(b===20000&&d<0)?500:b<50000||(b===50000&&d<0)?1000:5000;
    set(mix(clearErr('biz'),{biz:k==='Home'?0:k==='End'?SMAX:Math.max(0,Math.min(SMAX,d>0?Math.floor(b/st)*st+st:Math.ceil(b/st)*st-st))}),'basic')});
  ps.addEventListener('input',function(){halt();set(mix(clearErr('pers'),{pers:+ps.value}),'basic')})}
$$('.fyt').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(b){halt();set({stage:b.getAttribute('data-st')},'stage')}});
  g.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;if(!d)return;e.preventDefault();var k=['m3','y1','y2'],n=k[(k.indexOf(S.stage)+d+3)%3];set({stage:n},'stage');var b=$('[data-st="'+n+'"]',g);if(b)b.focus()})});
/* Watch it run: $2,000 to $24,000 once, orange to yellow to green, any touch stops it */
var run=$('#brun'),raf=0,running=false;
function halt(){if(!running)return;running=false;cancelAnimationFrame(raf);run.classList.remove('on');run.setAttribute('aria-pressed','false');$('span',run).textContent='Watch it run'}
if(run)run.addEventListener('click',function(){if(running){halt();return}var a=2000,b=24000;if(RM){set({biz:b,err:{}},'basic');return}
  running=true;run.classList.add('on');run.setAttribute('aria-pressed','true');$('span',run).textContent='Running · tap to stop';var t0=null;
  function f(ts){if(!running)return;if(t0==null)t0=ts;var p=Math.min(1,(ts-t0)/4200);set({biz:Math.round((a+(b-a)*p)/500)*500,err:{}},'basic');if(p<1)raf=requestAnimationFrame(f);else{halt();$('span',run).textContent='Run it again'}}
  raf=requestAnimationFrame(f)});
['pointerdown','keydown','wheel','touchstart'].forEach(function(ev){window.addEventListener(ev,function(e){if(running&&!run.contains(e.target))halt()},{capture:true,passive:true})});
/* scroll to Go advanced, and the pill's one-time pulse */
function toAdv(sm){halt();var el=$('#advs');if(!el)return;scrollTo({top:el.getBoundingClientRect().top+scrollY-70,behavior:sm&&!RM?'smooth':'auto'})}
var pill=$('#bgo');$$('a[href="#advs"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();if(pill)pill.classList.add('seen');toAdv(true)})});
if(/[?&#](m=adv|ex=[a-z])/i.test(location.href))setTimeout(function(){toAdv(false)},60);
window.FO_YEAR={state:S,set:set,on:function(f){subs.push(f)},year:year,verdict:verdict,parse:parse,from:from,paint:paint,YEAR:YEAR,CAP:CAP,typed:typed,p2v:p2v,v2p:v2p};
paint();
})();

