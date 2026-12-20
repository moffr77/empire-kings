/* ===== ملوك الإمبراطورية — التشغيل ===== */
'use strict';

let __last=0,__lastTop=0,__dirty=true;

function splash(){
  const el=Q('#splash');
  if(!el)return;
  if(location.search.indexOf('test=1')>=0||location.search.indexOf('nosplash=1')>=0){el.classList.add('hidden');return;}
  el.classList.remove('hidden');
  /* شاشة بداية حقيقية: زر «ابدأ» هو اللي يفتح اللعبة */
  const go=()=>{
    if(el.classList.contains('out'))return;
    el.classList.add('out');
    setTimeout(()=>{el.classList.add('hidden');el.classList.remove('out');},450);
  };
  const b=Q('#spStart');
  if(b)b.onclick=go;
  el.onclick=e=>{if(e.target===el)go();};
  setTimeout(()=>{if(!el.classList.contains('hidden'))go();},9000);
}
function boot(){
  const had=load();
  if(!had)S=freshState();
  initHeroes();
  if(!S.quests)S.quests={};
  if(typeof rollDaily==='function')rollDaily();
  renderNav();
  if(typeof arDigitsWatch==='function')arDigitsWatch();  /* شبكة أمان: مفيش رقم لاتيني في الواجهة */
  renderAll();
  offlineGains();
  Q('#boot').classList.add('hidden');
  Q('#app').classList.remove('hidden');
  const lf=Q('#lordFace');
  if(lf&&typeof heroPortrait==='function'){try{lf.innerHTML=heroPortrait(0,34);}catch(e){}}
  Q('#lordBtn').onclick=openLord;
  Q('#sheetwrap').addEventListener('click',e=>{if(e.target.id==='sheetwrap')closeSheet();});
  setNav('city');
  /* صوت ضغطة + اهتزاز خفيف على أي زرار في اللعبة (مستمع واحد لكل الشاشات) */
  document.addEventListener('click',function(e){
    const t=e.target&&e.target.closest?e.target.closest('.btn,.nav,.res,.sic,.card[data-m],[data-up],[data-x],[data-gem],[data-rush],[data-ti],[data-spot]'):null;
    if(!t)return;
    if(typeof sfx==='function')sfx('tap');
    if(typeof vib==='function')vib(8);
  },true);
  __last=performance.now();
  requestAnimationFrame(loop);
  splash();
  setInterval(()=>{save();},4000);
  save();
  if(location.hash==='#debug'){
    setTimeout(function(){
      function R(sel){const e=Q(sel);if(!e)return sel+':none';const r=e.getBoundingClientRect();return sel+' top='+Math.round(r.top)+' h='+Math.round(r.height)+' w='+Math.round(r.width);}
      const out=[R('#topbar'),R('#lordBtn'),R('#resbar'),R('.res'),R('.stat'),R('#queues'),R('#stage'),R('#bottombar'),R('.nav')].join(' | ');
      const d=document.createElement('div');d.id='dbg';d.textContent='DBG '+out+' innerH='+window.innerHeight+' innerW='+window.innerWidth;
      document.body.appendChild(d);
    },600);
  }
  if(location.search.indexOf('test=1')>=0){
    const s=document.createElement('script');
    s.src='js/test.js';
    document.body.appendChild(s);
  }
}

function loop(ts){
  const dt=Math.min(2,(ts-__last)/1000);
  __last=ts;
  const before={...S.bld};
  const qDone=processQueues();
  tickEconomy(dt);
  if(typeof tickMarches==='function')tickMarches();
  let changed=false;
  for(const k in S.bld)if(S.bld[k]!==before[k])changed=true;
  if(changed)renderTurf();
  if(qDone){renderAll();refreshLiveViews();}
  if(ts-__lastTop>700){
    __lastTop=ts;
    renderTop();
    if(typeof questTick==='function')questTick();
    renderQueues();
    if(typeof renderRaidBar==='function')renderRaidBar();
    if(viewOpen)refreshLiveViews();
  }
  requestAnimationFrame(loop);
}
function refreshLiveViews(){
  if(!viewOpen)return;
  if(Q('#bcv'))return;
  const w=Q('#sheetwrap');
  if(w&&!w.classList.contains('hidden'))return;
  if(activeViewRefresh)activeViewRefresh();
}

/* أدوات للاختبار والتشخيص */
window.__T={
  get S(){return S;},
  give(n){
    RESK.forEach(k=>{S.res[k]=Math.min(totalCap()*2,(S.res[k]||0)+n);});
    renderAll();return S.res;
  },
  finish(){
    const t=now()-100000;
    S.bq.forEach(j=>{j.start=t;j.dur=1;});
    if(S.rq){S.rq.start=t;S.rq.dur=1;}
    if(S.tq){S.tq.start=t;S.tq.dur=1;}
    processQueues();renderAll();
  },
  build(key){return startBuild(key);},
  setBld(key,lv){S.bld[key]=lv;renderAll();},
  battleSkip(){if(window.__battleSkip)window.__battleSkip();},
  render(){renderAll();},
  state(){return JSON.parse(JSON.stringify(S));}
};

document.addEventListener('DOMContentLoaded',boot);
