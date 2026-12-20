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
    setTimeout(()=>{if(typeof afterSplash==='function')afterSplash();},430);
  };
  const b=Q('#spStart');
  if(b)b.onclick=go;
  el.onclick=e=>{if(e.target===el)go();};
  setTimeout(()=>{if(!el.classList.contains('hidden'))go();},9000);
}
function boot(){
  const had=load();
  if(!had)S=freshState();
  if(had&&!S.diff){S.diff='normal';S.diffApplied=1;S.diffChosen=1;}
  initHeroes();
  if(!S.quests)S.quests={};
  if(typeof rollDaily==='function')rollDaily();
  renderNav();
  if(typeof arDigitsWatch==='function')arDigitsWatch();  /* شبكة أمان: مفيش رقم لاتيني في الواجهة */
  renderAll();
  offlineGains();
  const bv=Q('#bootVer');if(bv)bv.textContent='الإصدار '+ar(APP_VER);
  Q('#boot').classList.add('hidden');
  Q('#app').classList.remove('hidden');
  const lf=Q('#lordFace');
  if(lf&&typeof heroPortrait==='function'){try{lf.innerHTML=heroPortrait(0,34);}catch(e){}}
  Q('#lordBtn').onclick=openLord;
  const bb=Q('#bldBtn');if(bb)bb.onclick=openBuildList;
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

/* ===== القائمة الرئيسية + اختيار الصعوبة ===== */
const DIFFS={
  easy:{ar:'سهل',tag:'تبني بهدوء وتتعلّم من غير ضغط',mul:.72,loot:1.2,res:1.35,
        note:'جيرانك أضعف ٢٨٪، وتبدأ بموارد أكتر ٣٥٪'},
  normal:{ar:'عادي',tag:'التوازن اللي اللعبة متصممة عليه',mul:1,loot:1,res:1,
        note:'جيرانك ومواردك زي ما هما'},
  hard:{ar:'صعب',tag:'للي فاهم اللعبة وعايز خصوم أقوى',mul:1.3,loot:.95,res:.8,
        note:'جيرانك أقوى ٣٠٪، وتبدأ بموارد أقل ٢٠٪'}
};
const DIFF_IC={easy:'shield',normal:'swords',hard:'flame'};
function diffDef(){return DIFFS[S.diff]||DIFFS.normal;}
function applyDiff(){
  if(S.diffApplied)return;
  const d=diffDef();
  (S.nb||[]).forEach(n=>{
    n.might=Math.round(n.might*d.mul);n.wallHp=Math.round(n.wallHp*d.mul);
    n.traps=Math.round(n.traps*d.mul);
    Object.keys(n.loot||{}).forEach(k=>{n.loot[k]=Math.round(n.loot[k]*d.loot);});
  });
  RESK.forEach(k=>{S.res[k]=Math.round(S.res[k]*d.res);});
  S.diffApplied=1;
}
const MENU_BTNS=[
  {id:'play',ic:'castle',ar:'العب',sub:'ادخل مدينتك وكمّل بنيانك',wide:1,play:1},
  {id:'army',ic:'helmet',ar:'الجيش',sub:'درّب جنودك'},
  {id:'heroes',ic:'hero',ar:'الأبطال',sub:'قوّي أبطالك'},
  {id:'nb',ic:'map',ar:'الخريطة',sub:'اغزُ جيرانك'},
  {id:'quests',ic:'check',ar:'المهام',sub:'مكافآت جواهر'},
  {id:'more',ic:'gear',ar:'المزيد',sub:'تقارير وإحصائيات'},
  {id:'settings',ic:'crown',ar:'الإعدادات',sub:'صوت ومظهر ونسخة'}
];
function renderMenu(){
  const top=Q('#mnTop');
  if(top){
    let h=RESK.map(k=>'<div class="mn-res">'+icon(k,'ric')+'<b>'+fmtFull(Math.floor(S.res[k]||0))+'</b></div>').join('');
    h+='<div class="mn-res">'+icon('gem','ric')+'<b>'+fmtFull(S.gems||0)+'</b></div>';
    top.innerHTML=h;
  }
  const bq=Q('#mnBtns');
  if(bq)bq.innerHTML=MENU_BTNS.map(b=>'<button class="mn-btn'+(b.wide?' wide':'')+(b.play?' play':'')+'" data-mn="'+b.id+'">'+
    '<span class="mn-ic">'+icon(b.ic,'sic')+'</span>'+
    '<span class="mn-tx"><b>'+b.ar+'</b><span>'+b.sub+'</span></span></button>').join('');
  QA('[data-mn]').forEach(b=>b.onclick=()=>menuGo(b.dataset.mn));
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#menu'));
}
function showMenu(){
  renderMenu();
  const d=Q('#diff');if(d)d.classList.add('hidden');
  const m=Q('#menu');if(m)m.classList.remove('hidden');
  if(typeof sfx==='function')sfx('tap');
}
function menuGo(id){
  const m=Q('#menu');if(m)m.classList.add('hidden');
  if(id==='play')return;
  if(id==='quests')return openQuests();
  if(id==='settings')return openSettings();
  navTo(id);
}
function showDiff(){
  const m=Q('#menu');if(m)m.classList.add('hidden');
  const L=Q('#dfList');
  if(L)L.innerHTML=Object.keys(DIFFS).map(k=>{const d=DIFFS[k];
    return '<div class="df-card"><span class="mn-ic">'+icon(DIFF_IC[k],'sic')+'</span>'+
      '<span class="mn-tx"><b>'+d.ar+'</b><span class="tiny">'+d.tag+'<br>'+d.note+'</span></span>'+
      '<button class="btn gold df-go" data-df="'+k+'">اختيار</button></div>';}).join('');
  QA('[data-df]').forEach(b=>b.onclick=()=>pickDiff(b.dataset.df));
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#diff'));
  const e=Q('#diff');if(e)e.classList.remove('hidden');
}
function pickDiff(id){
  S.diff=DIFFS[id]?id:'normal';
  if(!S.nb||!S.nb.length)S.nb=freshNeighbors();
  S.diffApplied=0;
  applyDiff();
  S.diffChosen=1;
  save();
  if(typeof renderAll==='function')renderAll();
  if(!S.tut){showTut();}else{showMenu();}
}
function afterSplash(){
  if(location.search.indexOf('test=1')>=0||location.search.indexOf('nosplash=1')>=0)return;
  if(!S.diffChosen)return showDiff();
  if(!S.tut)return showTut();
  showMenu();
}

/* ===== الترحيب / التعليم أول مرة ===== */
const TUT=[
  {ic:'crown',h:'دي مملكتك',t:'الهدف بسيط: قلعة قوية وجيش يفتح الخريطة. كل حاجة بتتبني بخمس موارد: طعام وخشب وحجر وخام وذهب، والمباني هي اللي بتنتجها.'},
  {ic:'hammer',h:'ابدأ بالبناء',t:'من شاشة المدينة اضغط على أي مبنى فاضي وابنيه. المزرعة والمنشار والمخزن هما أول حاجة، من غيرهم مفيش موارد ولا مخزن يكفي.'},
  {ic:'helmet',h:'درّب جيشك',t:'من الثكنة. عشر جنود كفاية تبدأ بيهم، وكل جندي بياخد وقت وموارد. سيبهم يتدرّبوا وارجع تستلم.'},
  {ic:'map',h:'اغزُ جارك',t:'من الخريطة اختار جار أضعف منك، ابعت جيشك، وارجع بالغنيمة. الغنيمة أسرع طريق للتطوير. والجيران بيغزوك كمان، فخلّي عندك جيش يحمي.'},
  {ic:'gem',h:'مفيش دفع ولا إنترنت',t:'الجواهر بتتجمع من المهام والمراحل والزعماء بس. اللعبة كلها على جهازك، وشغالة من غير نت.'}
];
let __tuI=0;
function renderTut(){
  const s=TUT[__tuI];if(!s)return;
  const set=(id,v)=>{const e=Q(id);if(e)e.innerHTML=v;};
  set('#tuStep','خطوة '+ar(__tuI+1)+' من '+ar(TUT.length));
  set('#tuIc',icon(s.ic,'sic'));
  set('#tuH',s.h);
  set('#tuT',s.t);
  set('#tuDots',TUT.map((_,i)=>'<i class="'+(i<=__tuI?'on':'')+'"></i>').join(''));
  const nx=Q('#tuNext');
  if(nx)nx.textContent=(__tuI===TUT.length-1)?'يلا نبدأ':'التالي';
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#tut'));
}
function showTut(){
  __tuI=0;renderTut();
  const t=Q('#tut');if(t)t.classList.remove('hidden');
  const nx=Q('#tuNext');if(nx)nx.onclick=()=>{ if(__tuI<TUT.length-1){__tuI++;sfx('tap');renderTut();} else finishTut(); };
  const sk=Q('#tuSkip');if(sk)sk.onclick=()=>finishTut();
}
function finishTut(){
  S.tut=1;save();
  const t=Q('#tut');if(t)t.classList.add('hidden');
  showMenu();
}

/* ===== قائمة البناء ===== */
const BL_THUMB={castle:'art-b-castle',wall:'art-b-wall',farm:'art-b-farm',lumber:'art-b-sawmill',
  mine:'art-b-mine',barracks:'art-b-barracks',market:'art-b-market'};
function bldThumb(k){
  const a=BL_THUMB[k];
  return a?'<span class="bl-th"><img src="img/'+a+'.png" alt=""></span>'
           :'<span class="bl-th">'+icon('castle','sic')+'</span>';
}
function openBuildList(){
  setNav('city');
  const keys=Object.keys(BLD);
  const built=keys.filter(k=>(S.bld[k]||0)>0).length;
  let html='<div class="vhead">'+backBtn()+'<h2>البناء</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('hammer','sic')+ar(built)+' من '+ar(keys.length)+'</span></div>';
  html+='<div class="bl-list">';
  keys.forEach(k=>{
    const d=BLD[k], lv=S.bld[k]||0, maxed=lv>=d.max;
    const unl=d.unlock||0, locked=!lv&&unl>bldLv('castle');
    let right;
    if(maxed)right='<span class="bl-ok">أقصى مستوى</span>';
    else if(locked)right='<span class="bl-lock">يُفتح عند القلعة '+ar(unl)+'</span>';
    else{const c=cost(k,lv+1);
      right=Object.keys(c).map(r=>'<span class="bl-c">'+icon(r,'sic')+fmtFull(c[r])+'</span>').join('');}
    const label=maxed?'مكتمل':(lv?'طوّر':'ابنِ');
    html+='<div class="bl-row" data-bk="'+k+'" style="cursor:pointer">'+bldThumb(k)+
      '<span class="bl-mid"><b>'+d.ar+'</b><span class="bl-lv">'+(lv?'المستوى '+ar(lv):'لسه فاضي')+'</span></span>'+
      '<span class="bl-right">'+right+'</span>'+
      '<span class="btn sm '+(maxed||locked?'ghost':'gold')+' bl-go">'+label+'</span></div>';
  });
  html+='</div>';
  renderView(html,openBuildList);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  QA('[data-bk]').forEach(r=>r.onclick=()=>openBuilding(r.dataset.bk));
}

/* ===== شاشة المخزن ===== */
function openStorage(){
  setNav('more');
  const cap=storageCap(), v=S.bld.vault||0, prot=vaultProtect();
  const full=RESK.filter(k=>(S.res[k]||0)>=cap*0.95);
  let html='<div class="vhead">'+backBtn()+'<h2>المخزن</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('chest','sic')+fmtFull(cap)+' لكل مورد</span></div>';
  html+='<div class="card"><div class="row"><b style="font-size:12px">الموارد</b><span class="sp"></span>'+
    (full.length?'<span class="chip r">'+ar(full.length)+' قريب من الامتلاء</span>':'<span class="chip g">فيه مكان</span>')+'</div>';
  RESK.forEach(k=>{
    const v2=Math.floor(S.res[k]||0), p=Math.min(100,Math.round(v2/cap*100));
    const st=p>=95?'قريب من الامتلاء':p>=60?'متوسط':'فيه مكان';
    html+='<div class="st-row"><span class="st-ic">'+icon(k,'sic')+'</span>'+
      '<span class="st-mid"><b>'+RES[k].ar+'</b>'+
        '<span class="st-bar"><i class="'+(p>=95?'hot':'')+'" style="width:'+p+'%"></i></span></span>'+
      '<span class="st-num"><b>'+fmtFull(v2)+'</b><span>'+ar(p)+'٪</span></span></div>';
  });
  html+='</div>';
  html+='<div class="card" style="margin-top:7px"><div class="row">'+icon('shield','sic')+
    '<b style="font-size:12px">المستودع</b><span class="sp"></span>'+
    '<span class="chip">المستوى '+ar(v)+'</span></div>'+
    '<div class="tiny" style="margin-top:5px;line-height:1.6">كل مستوى في المستودع بيحمي <b class="gold">'+fmtFull(1500)+'</b> من كل مورد من الغزو، وكمان بيزوّد سعة التخزين.</div>'+
    '<div class="st-row" style="margin-top:6px"><span class="st-ic">'+icon('shield','sic')+'</span>'+
      '<span class="st-mid"><b>محمي من الغزو</b><span class="tiny">لكل مورد على حدة</span></span>'+
      '<span class="st-num"><b>'+fmtFull(prot)+'</b></span></div>'+
    (function(){const unl=BLD.vault.unlock||0, locked=!v&&unl>bldLv('castle');
      if(locked)return '<button class="btn block" id="stUp" disabled style="margin-top:8px;opacity:.62">'+
        'يُفتح عند القلعة '+ar(unl)+'</button>';
      return '<button class="btn gold block" id="stUp" style="margin-top:8px">'+
        (v?'طوّر المستودع':'ابنِ المستودع')+'</button>';})()+'</div>';
  renderView(html,openStorage);
  const up=Q('#stUp');if(up&&!up.disabled)up.onclick=()=>openBuilding('vault');
}

/* ===== شاشة المزرعة / الإنتاج ===== */
function openFarm(){
  setNav('more');
  const cap=storageCap();
  const prods=Object.keys(BLD).filter(k=>BLD[k].prod);
  let total=0;
  const rows=prods.map(k=>{
    const lv=S.bld[k]||0, r=lv?prodRateEff(k,lv):0;
    total+=r;
    return {k,lv,r};
  }).sort((a,b)=>b.r-a.r);
  let html='<div class="vhead">'+backBtn()+'<h2>المزرعة</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('food','sic')+fmtFull(total)+' في الساعة</span></div>';
  html+='<div class="card"><div class="row">'+icon('hourglass','sic')+
    '<b style="font-size:12px">الإنتاج الكلي</b><span class="sp"></span>'+
    '<span class="chip g">'+fmtFull(total)+' / ساعة</span></div>'+
    '<div class="tiny" style="margin-top:5px;line-height:1.6">ده مجموع كل المباني المنتجة عندك. السعة بتحدد إمتى الإنتاج يقف: '+fmtFull(cap)+' لكل مورد.</div></div>';
  html+='<div class="bl-list" style="margin-top:7px">';
  rows.forEach(o=>{
    const d=BLD[o.k], lv=o.lv, maxed=lv>=d.max;
    const unl=d.unlock||0, locked=!lv&&unl>bldLv('castle');
    const nx=lv&&!maxed?prodRateEff(o.k,lv+1):0;
    let right;
    if(locked)right='<span class="bl-lock">يُفتح عند القلعة '+ar(unl)+'</span>';
    else if(!lv)right='<span class="bl-lock">لسه مش مبني</span>';
    else right='<span class="bl-c">دلوقتي '+fmtFull(o.r)+' / ساعة</span>'+(nx?'<span class="bl-up">بعد الترقية '+fmtFull(nx)+'</span>':'');
    html+='<div class="bl-row" data-fk="'+o.k+'" style="cursor:pointer">'+bldThumb(o.k)+
      '<span class="bl-mid"><b>'+d.ar+'</b><span class="bl-lv">'+(lv?'المستوى '+ar(lv):'لسه فاضي')+'</span></span>'+
      '<span class="bl-right bl-two">'+right+'</span>'+
      '<span class="btn sm '+(maxed||locked?'ghost':'gold')+' bl-go">'+(maxed?'مكتمل':(lv?'طوّر':'ابنِ'))+'</span></div>';
  });
  html+='</div>';
  renderView(html,openFarm);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  QA('[data-fk]').forEach(r=>r.onclick=()=>openBuilding(r.dataset.fk));
}

/* ===== شجرة المهارات (نفس بيانات الأبحاث بشكل شجرة) ===== */
function openSkillTree(){
  setNav('research');
  if(!S.bld.academy){toast('ابني الأكاديمية الأول','bad');return;}
  let tot=0,got=0;
  for(const k in RESEARCH){tot+=RESEARCH[k].max;got+=(S.res_nodes[k]||0);}
  let html='<div class="vhead">'+backBtn()+'<h2>شجرة المهارات</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('book','sic')+ar(got)+' من '+ar(tot)+'</span></div>';
  if(S.rq){
    const left=(S.rq.start+S.rq.dur*1000-now())/1000;
    html+='<div class="card gold" style="margin-bottom:7px"><div class="row"><span class="chip">بحث جاري</span>'+
      '<span class="sp"></span><b class="gold">'+fmtT(left)+'</b></div>'+
      '<div class="bar" style="margin-top:5px"><i style="width:'+pctOf(S.rq)+'%"></i></div></div>';
  }
  html+='<div class="sk-wrap">';
  for(const b in BRANCHES){
    const keys=Object.keys(RESEARCH).filter(k=>RESEARCH[k].branch===b);
    const bGot=keys.reduce((a,k)=>a+(S.res_nodes[k]||0),0);
    const bTot=keys.reduce((a,k)=>a+RESEARCH[k].max,0);
    html+='<div class="sk-branch"><div class="sk-bh">'+BRANCHES[b]+
      '<span>'+ar(bGot)+' من '+ar(bTot)+'</span></div><div class="sk-nodes">';
    keys.forEach((k,i)=>{
      const r=RESEARCH[k], lv2=S.res_nodes[k]||0, maxed=lv2>=r.max;
      const p=Math.round(lv2/r.max*100);
      const c=researchCost(k,lv2);
      const busy=!!S.rq;
      html+='<div class="sk-node'+(maxed?' done':'')+(busy?' busy':'')+'" data-sk="'+k+'" style="cursor:pointer">'+
        '<span class="sk-ic">'+icon(RESEARCH_IC[k]||'book','sic')+'</span>'+
        '<span class="sk-mid"><b>'+r.ar+'</b>'+
          '<span class="sk-bar"><i style="width:'+p+'%"></i></span></span>'+
        '<span class="sk-lv">'+ar(lv2)+' من '+ar(r.max)+'</span></div>';
    });
    html+='</div></div>';
  }
  html+='</div>';
  html+='<div class="tiny" style="margin-top:8px;text-align:center;color:#e8d6b0">'+ar(Object.keys(BRANCHES).length)+' فروع، '+ar(Object.keys(RESEARCH).length)+' مهارات، '+ar(tot)+' مستوى إجمالي</div>';
  html+='<div class="tiny" style="margin-top:4px;line-height:1.6;text-align:center">اضغط على أي مهارة تبدأ بحثها بالدهب. البحث بيمشي في الخلفية وواحد بس في نفس الوقت.</div>';
  renderView(html,openSkillTree);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  QA('[data-sk]').forEach(n=>n.onclick=()=>startResearch(n.dataset.sk));
}

/* ===== المكافأة اليومية (سلسلة ٧ أيام) ===== */
function streakState(){
  if(!S.streak)S.streak={n:0,last:''};
  const today=dailyKey();
  const canClaim=S.streak.last!==today;
  const day=canClaim?(S.streak.n>=7?1:S.streak.n+1):(S.streak.n||1);
  return {canClaim:canClaim,day:day,claimed:S.streak.n||0};
}
function streakPrize(d){
  return {gems:20+10*d,food:500*d,wood:500*d,stone:300*d};
}
function claimStreak(){
  const st=streakState();
  if(!st.canClaim)return;
  const p=streakPrize(st.day);
  S.gems=(S.gems||0)+p.gems;
  RESK.forEach(k=>{if(p[k])S.res[k]=(S.res[k]||0)+p[k];});
  S.streak.n=st.day;S.streak.last=dailyKey();
  save();renderAll();
  if(typeof toast==='function')toast('استلمت مكافأة اليوم '+ar(st.day),'good');
  if(typeof openDailyReward==='function')openDailyReward();
}
function openDailyReward(){
  setNav('more');
  const st=streakState();
  let html='<div class="vhead">'+backBtn()+'<h2>المكافأة اليومية</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('gem','sic')+ar(st.claimed)+' يوم متتابع</span></div>';
  html+='<div class="dr-grid">';
  for(let d=1;d<=7;d++){
    const p=streakPrize(d);
    const done=d<=(st.claimed%7||(st.claimed&&st.claimed%7===0?7:0))&&st.claimed>0;
    const now=st.canClaim?d===st.day:d===((st.claimed-1)%7)+1;
    html+='<div class="dr-card'+(now?' now':'')+(done?' done':'')+'">'+
      '<div class="dr-d">اليوم '+ar(d)+'</div>'+
      '<div class="dr-g">'+icon('gem','sic')+ar(p.gems)+'</div>'+
      '<div class="dr-r">'+icon('food','sic')+ar(p.food)+'</div>'+
      '<div class="dr-r">'+icon('wood','sic')+ar(p.wood)+'</div>'+
      '<div class="dr-r">'+icon('stone','sic')+ar(p.stone)+'</div>'+
      (done?'<div class="dr-ok">'+icon('check','sic')+'</div>':'')+
      '</div>';
  }
  html+='</div>';
  if(st.canClaim){
    html+='<button class="btn gold block" id="drClaim" style="margin-top:10px">استلم مكافأة اليوم '+ar(st.day)+'</button>';
  }else{
    html+='<button class="btn block" id="drClaim" disabled style="margin-top:10px;opacity:.62">استلمت مكافأة النهاردة — تعال بكرة</button>';
  }
  html+='<div class="tiny" style="margin-top:7px;line-height:1.6;text-align:center">لو غبت يوم، السلسلة بترجع لأول يوم. مفيش دفع ومفيش إعلانات، المكافأة بتيجي من اللعب بس.</div>';
  renderView(html,openDailyReward);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  const c=Q('#drClaim');if(c&&!c.disabled)c.onclick=claimStreak;
}

/* خلّي القايمة تقف قبل شريط التنقل بدل ما تتقص تحته */
function fitListToView(){
  const v=Q('#view');if(!v)return;
  const l=v.querySelector('.bl-list');if(!l)return;
  l.classList.remove('vscroll');l.style.maxHeight='';l.style.overflowY='';
  const lr=l.getBoundingClientRect(),vr=v.getBoundingClientRect();
  const room=Math.round(vr.bottom-10-lr.top);
  if(room>40&&l.scrollHeight>room+2){
    l.style.maxHeight=room+'px';l.style.overflowY='auto';l.classList.add('vscroll');
  }
}
/* ===== الصناعة ===== */
function openCraft(){
  setNav('more');
  craftInit();
  const wl=craftWlv();
  let html='<div class="vhead">'+backBtn()+'<h2>الصناعة</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('hammer','sic')+(wl?'ورشة مستوى '+ar(wl):'مفيش ورشة')+'</span></div>';
  if(!wl){
    html+='<div class="card"><div class="row">'+icon('hammer','sic')+'<b style="font-size:12px">محتاج ورشة الحصار</b></div>'+
      '<div class="tiny" style="margin-top:4px;line-height:1.6">الصناعة بتحتاج ورشة الحصار. بتبنيها من شاشة البناء لما قلعتك توصل المستوى ١٠. بعد كده تقدر تصنع عتاد من الخام والخشب والدهب.</div></div>';
  }else{
    if(S.craft){
      const left=Math.max(0,Math.round((S.craft.start+S.craft.dur*1000-now())/1000));
      const nm=GEAR_NAMES[S.craft.slot][S.craft.rar];
      html+='<div class="card gold"><div class="row">'+icon('hourglass','sic')+
        '<b style="font-size:12px">'+nm+'</b><span class="sp"></span>'+
        '<span class="chip'+(craftReady()?' g':'')+'">'+(craftReady()?'جاهزة':'باقي '+fmtT(left))+'</span></div>'+
        '<div class="bar" style="margin-top:6px;height:7px"><i style="width:'+clamp(pctOf(S.craft),0,100)+'%"></i></div>'+
        (craftReady()?'<button class="btn gold" style="width:100%;margin-top:7px" data-cc="1">استلم القطعة</button>':'')+'</div>';
    }
    html+='<div class="gr-grid" style="margin-bottom:7px">';
    Object.keys(GEAR_SLOTS).forEach((sl,i)=>{
      html+='<div class="gr-slot craft-slot'+(sl===cslotSel?' on':'')+'" data-cslot="'+sl+'" style="cursor:pointer">'+
        '<span class="sic">'+(ICONS[GEAR_IC[sl]]||ICONS.star)+'</span>'+
        '<span class="gr-sl-n">'+GEAR_SLOTS[sl]+'</span></div>';
    });
    html+='</div>';
    html+='<div class="bl-list">';
    CRAFT_RAR.forEach((r,ri)=>{
      const locked=wl<r.need, can=!locked&&!S.craft&&craftCanPay(r.cost);
      const costTxt=Object.keys(r.cost).map(k=>fmtFull(r.cost[k])+' '+RES[k].ar).join('، ');
      html+='<div class="bl-row" style="grid-template-columns:32px minmax(0,1fr) auto;padding:3px 8px;gap:6px">'+
        '<span class="bl-th gr-r'+r.rar+'" style="width:32px;height:32px">'+(ICONS[GEAR_IC[cslotSel]]||ICONS.star)+'</span>'+
        '<span class="bl-mid"><b class="gr-r'+r.rar+'">'+GEAR_RAR[r.rar].ar+'</b>'+
          '<span class="bl-lv">'+costTxt+' · '+(r.time>=60?ar(Math.round(r.time/60))+' دقيقة':ar(r.time)+' ثانية')+
          (locked?' · يُفتح عند ورشة '+ar(r.need):'')+'</span></span>'+
        (locked?'<span class="btn sm off bl-go" disabled>مقفول</span>'
              :(S.craft?'<span class="btn sm off bl-go" disabled>مشغولة</span>'
              :(can?'<button class="btn sm gold bl-go" data-craft="'+ri+'">اصنع</button>'
                   :'<span class="btn sm off bl-go" disabled>مش كفاية</span>')))+'</div>';
    });
    html+='</div>';
    html+='<div class="tiny" style="margin-top:7px;line-height:1.6;text-align:center">القطعة بتدخل الحقيبة على طول — تجهّزها من شاشة العتاد عشان تزوّد قوة جيشك.</div>';
  }
  renderView(html,openCraft);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  const vv=Q('#view');if(vv)vv.classList.add('vfit');markScroll();
  QA('[data-cslot]').forEach(el=>el.onclick=()=>{cslotSel=el.dataset.cslot;openCraft();});
  QA('[data-craft]').forEach(b=>b.onclick=()=>{
    const r=craftStart(cslotSel,Number(b.dataset.craft));
    openCraft();
    if(typeof toast==='function'){
      if(r==='ok')toast('الصناعة بدأت','good');
      else if(r==='money')toast('مش كفاية خام أو خشب أو دهب','bad');
      else if(r==='level')toast('الورشة محتاجة مستوى أعلى','bad');
    }
  });
  const cb=Q('[data-cc]');
  if(cb)cb.onclick=()=>{
    const it=craftClaim();
    if(it){openGear();if(typeof toast==='function')toast('استلمت '+GEAR_NAMES[it.slot][it.rar],'good');}
  };
}
let cslotSel='weapon';

/* علّم القايمة إنها بتتسكرول عشان التلاشي يبان (٦٤ بكسل) */
if(typeof window!=='undefined'&&!window.__msz){window.__msz=1;window.addEventListener('resize',function(){try{markScroll();}catch(e){}});}
function markScroll(){
  const v=Q('#view');if(!v)return;
  const all=[v].concat([].slice.call(v.querySelectorAll('div,section,ul,ol')));
  all.forEach(el=>{
    if(!el.__msk)return;
    el.style.webkitMaskImage='';el.style.maskImage='';el.classList.remove('vscroll2');el.__msk=0;
  });
  let any=false;
  all.forEach(el=>{
    let oy='';try{oy=getComputedStyle(el).overflowY;}catch(e){return;}
    if(oy!=='auto'&&oy!=='scroll')return;
    if(el.clientHeight<48)return;
    if(el.scrollHeight<=el.clientHeight+2)return;
    const f=Math.max(16,Math.min(64,Math.round(el.clientHeight*0.32)));
    const g='linear-gradient(180deg,#000 calc(100% - '+f+'px),rgba(0,0,0,0))';
    el.style.webkitMaskImage=g;el.style.maskImage=g;el.classList.add('vscroll2');el.__msk=1;any=true;
  });
  const fd=Q('#vfade');if(fd)fd.classList.toggle('hidden',!any);
}

/* ===== البريد ===== */
function mailWhen(t){
  const s=Math.max(0,Math.floor((now()-t)/1000));
  if(s<90)return 'دلوقتي';
  if(s<3600)return 'قبل '+ar(Math.floor(s/60))+' دقيقة';
  if(s<86400)return 'قبل '+ar(Math.floor(s/3600))+' ساعة';
  return 'قبل '+ar(Math.floor(s/86400))+' يوم';
}
function openMail(){
  setNav('more');
  mailInit();
  const un=mailUnread();
  let html='<div class="vhead">'+backBtn()+'<h2>البريد</h2><span class="sp"></span>'+
    (un?'<span class="chip" data-mall="1" style="cursor:pointer">اقرا الكل</span>':'')+
    '<span class="chip">'+icon('scroll','sic')+(un?ar(un)+' جديد':'كل الرسايل مقروءة')+'</span></div>';
  if(!S.mail.length){
    html+='<div class="card emptyrep"><div class="row" style="gap:6px">'+icon('scroll','sic')+
      '<b style="font-size:12px">مفيش رسايل لسه</b><span class="sp"></span>'+
      '<button class="btn sm ghost" id="mailGo">'+icon('map','sic')+' الخريطة</button></div>'+
      '<div class="errows">'+
        '<div class="errow">'+icon('sword','sic')+'<span>تقرير كل معركة: الغنيمة والخسائر</span></div>'+
        '<div class="errow">'+icon('chest','sic')+'<span>هدية التحالف اليومية وجواهر الانضمام</span></div>'+
        '<div class="errow">'+icon('crown','sic')+'<span>تنبيهات القلعة والترقيات المفتوحة</span></div>'+
      '</div>'+
      '<div class="tiny" style="margin-top:5px;line-height:1.6">أي رسالة فيها مكافأة بيبقى فيها زرار «استلم» — الاستلام مبيضيعش لو قفلت الشاشة.</div></div>';
  }else{
    html+='<div class="bl-list">';
    S.mail.forEach(m=>{
      const kindIc=m.kind==='battle'?'sword':(m.kind==='gift'?'chest':'scroll');
      const reward=m.reward&&!m.claimed;
      const when=mailWhen(m.t);
      html+='<div class="bl-row'+(m.read?'':' unread')+'" data-mail="'+m.id+'" style="grid-template-columns:40px minmax(0,1fr) auto;cursor:pointer">'+
        '<span class="bl-th">'+icon(kindIc,'sic')+'</span>'+
        '<span class="bl-mid"><b>'+m.title+(m.read?'':' <span class="chip" style="font-size:9px;padding:0 5px">جديد</span>')+'</b>'+
          '<span class="bl-lv">'+when+(reward?' · فيها مكافأة':'')+'</span></span>'+
        (reward?'<button class="btn sm gold bl-go" data-mclaim="'+m.id+'">استلم</button>':'<span class="tiny">افتح</span>')+'</div>';
    });
    html+='</div>';
  }
  renderView(html,openMail);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  const vv=Q('#view');if(vv)vv.classList.add('vfit');markScroll();
  {const mg=Q('#mailGo');if(mg)mg.onclick=()=>{if(typeof openWorld==='function')openWorld();};}
  QA('[data-mclaim]').forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    const r=mailClaim(Number(b.dataset.mclaim));
    openMail();
    if(r&&typeof toast==='function')toast('استلمت '+(r.gems?ar(r.gems)+' جوهرة':fmtFull(r.food||0)+' طعام'),'good');
  });
  QA('[data-mail]').forEach(el=>el.onclick=()=>{
    const m=mailRead(Number(el.dataset.mail));
    if(!m)return;
    let body='<div class="sh-head"><div><div class="sh-title">'+m.title+'</div>'+
      '<div class="sh-sub">'+mailWhen(m.t)+'</div></div><button class="sh-x" data-x="1">✕</button></div>'+
      '<div class="sh-body"><div class="tiny" style="line-height:1.8;font-size:12px">'+m.body+'</div>';
    if(m.reward&&!m.claimed)body+='<div class="row" style="margin-top:9px"><span class="tiny">مكافأة الرسالة</span><span class="sp"></span>'+
      (m.reward.gems?'<b class="gold">'+ar(m.reward.gems)+' جوهرة</b>':'')+'</div>'+
      '<button class="btn gold" style="width:100%;margin-top:8px" data-shclaim="'+m.id+'">استلم المكافأة</button>';
    body+='</div><div class="sh-foot"><button class="btn ghost" data-shdel="'+m.id+'">حذف الرسالة</button></div>';
    showSheet(body);
    const cb=Q('[data-shclaim]');
    if(cb)cb.onclick=()=>{const r=mailClaim(m.id);closeSheet();openMail();
      if(r&&typeof toast==='function')toast('استلمت مكافأة الرسالة','good');};
    const db=Q('[data-shdel]');
    if(db)db.onclick=()=>{mailDrop(m.id);closeSheet();openMail();};
    openMail();
  });
  const ab=Q('[data-mall]');
  if(ab)ab.onclick=()=>{mailReadAll();openMail();};
}

/* ===== التحالفات ===== */
function openAlliances(){
  setNav('more');
  allyInit();
  const cur=allyObj();
  let html='<div class="vhead">'+backBtn()+'<h2>التحالفات</h2><span class="sp"></span>'+
    '<span class="chip">'+(cur?icon('flag','sic')+cur.ar:icon('flag','sic')+'مش منضم')+'</span></div>';
  if(!cur){
    html+='<div class="bl-list" style="margin-top:7px">';
    ALLIES.forEach(a=>{
      html+='<div class="bl-row" style="grid-template-columns:40px minmax(0,1fr) auto">'+
        '<span class="bl-th">'+icon(a.ic,'sic')+'</span>'+
        '<span class="bl-mid"><b>'+a.ar+'</b><span class="bl-lv">'+a.perk+'</span></span>'+
        '<button class="btn sm gold bl-go" data-join="'+a.id+'">انضم</button></div>';
    });
    html+='</div>';
  }else{
    html+='<div class="card gold"><div class="row">'+icon(cur.ic,'sic')+
      '<b style="font-size:12.5px">'+cur.ar+'</b><span class="sp"></span>'+
      '<span class="chip g">'+cur.perk+'</span></div></div>';
    const left=allyHelpsLeft();
    html+='<div class="bl-list" style="margin-top:4px">';
    html+='<div class="bl-row" style="grid-template-columns:40px minmax(0,1fr) auto">'+
      '<span class="bl-th">'+icon('hammer','sic')+'</span>'+
      '<span class="bl-mid"><b>مساعدة التحالف</b><span class="bl-lv">تقصّر وقت البناء الحالي ٥٪ — باقي '+ar(left)+' من ٣ النهاردة</span></span>'+
      (left>0?'<button class="btn sm gold bl-go" data-ally="help">ساعد</button>'
             :'<span class="btn sm off bl-go" disabled>خلصت</span>')+'</div>';
    const gl=allyGiftLeft();
    html+='<div class="bl-row" style="grid-template-columns:40px minmax(0,1fr) auto">'+
      '<span class="bl-th">'+icon('chest','sic')+'</span>'+
      '<span class="bl-mid"><b>هدية التحالف</b><span class="bl-lv">موارد كل يوم — ١٢٠٠ طعام و١٢٠٠ خشب و٨٠٠ حجر و٤٠٠ خام و٣٠٠ دهب</span></span>'+
      (gl?'<button class="btn sm gold bl-go" data-ally="gift">استلم</button>'
          :'<span class="btn sm off bl-go" disabled>اتاخدت</span>')+'</div>';
    html+='</div>';
    html+='<div style="text-align:center;margin-top:1px"><button class="btn ghost" data-ally="leave" style="min-width:130px;padding-top:5px;padding-bottom:5px">اخرج من التحالف</button></div>';
  }
  renderView(html,openAlliances);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  const vv=Q('#view');if(vv){vv.classList.add('vfit');vv.classList.add('allyview');}markScroll();
  QA('[data-join]').forEach(b=>b.onclick=()=>{
    allyJoin(b.dataset.join);renderAll();openAlliances();
    const a=ALLY_BY(b.dataset.join);
    if(typeof toast==='function'&&a)toast('انضممت لـ'+a.ar,'good');
  });
  const hb=Q('[data-ally="help"]');
  if(hb)hb.onclick=()=>{
    const r=allyHelp();
    if(r>0){openAlliances();if(typeof toast==='function')toast('التحالف ساعدك — اتقصّر البناء '+ar(r)+' ثانية','good');}
    else if(r===0){if(typeof toast==='function')toast('مفيش بناء شغّال تقصّره','bad');}
    else if(r===-1){if(typeof toast==='function')toast('خلصت مساعدات النهاردة','bad');}
    else openAlliances();
  };
  const gb=Q('[data-ally="gift"]');
  if(gb)gb.onclick=()=>{
    const g=allyGift();
    if(g){openAlliances();if(typeof toast==='function')toast('استلمت هدية التحالف','good');}
  };
  const lb=Q('[data-ally="leave"]');
  if(lb)lb.onclick=()=>{
    allyLeave();renderAll();openAlliances();
    if(typeof toast==='function')toast('خرجت من التحالف','bad');
  };
}
function ALLY_BY(id){return ALLIES.filter(a=>a.id===id)[0]||null;}

/* ===== العتاد ===== */
function openGear(){
  setNav('more');
  gearInit();
  const tot=gearTotal();
  let html='<div class="vhead">'+backBtn()+'<h2>العتاد</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('sword','sic')+'قوة العتاد '+fmtFull(tot)+'</span></div>';
  html+='<div class="gr-grid">';
  Object.keys(GEAR_SLOTS).forEach(sl=>{
    const id=S.eq[sl], it=id?gearById(id):null, r=it?GEAR_RAR[it.rar]:null;
    html+='<div class="gr-slot'+(it?' on':'')+'" data-slot="'+sl+'" style="cursor:pointer">'+
      '<span class="sic'+(it?' gr-r'+it.rar:'')+'">'+(ICONS[GEAR_IC[sl]]||ICONS.star)+'</span>'+
      '<span class="gr-sl-n">'+GEAR_SLOTS[sl]+'</span>'+
      '<span class="gr-sl-i'+(it?' gr-r'+it.rar:'')+'">'+(it?GEAR_NAMES[sl][it.rar]:'فاضي')+'</span>'+
      (it?'<span class="tiny" style="font-size:9.5px">'+ar(gearPower(it))+' قوة</span>':'')+
    '</div>';
  });
  html+='</div>';
  const inv=S.gear.slice().sort((a,b)=>gearPower(b)-gearPower(a));
  html+='<div class="sec-h">الحقيبة <span class="tiny">'+ar(inv.length)+' قطعة</span></div>';
  if(!inv.length){
    html+='<div class="card emptyrep"><div class="row" style="gap:6px">'+icon('chest','sic')+
      '<b style="font-size:12px">الحقيبة فاضية</b><span class="sp"></span>'+
      '<button class="btn sm ghost" id="gearGo">'+icon('swords','sic')+' حملة الأبطال</button></div>'+
      '<div class="errows">'+
        '<div class="errow">'+icon('sword','sic')+'<span>من الغزوات: كل انتصار بيرمي قطعة</span></div>'+
        '<div class="errow">'+icon('crown','sic')+'<span>من مراحل الأبطال: قطع أعلى رتبة</span></div>'+
        '<div class="errow">'+icon('hammer','sic')+'<span>من ورشة الصناعة: بتختار النوع بنفسك</span></div>'+
      '</div>'+
      '<div class="tiny" style="margin-top:5px;line-height:1.6">القطعة بتتلبس في فتحتها وبتزوّد قوة الجيش — والزايد ينفع تبيعه دهب.</div></div>';
  }else{
    html+='<div class="bl-list">';
    inv.forEach(it=>{
      const eq=S.eq[it.slot]===it.id, r=GEAR_RAR[it.rar], pw=gearPower(it);
      const curId=S.eq[it.slot], cur=curId?gearById(curId):null, curPw=cur?gearPower(cur):0;
      const diff=pw-curPw;
      let right='<span class="bl-c">'+ar(pw)+' قوة</span>';
      if(!eq&&curPw)right+='<span class="bl-'+(diff>=0?'up':'lock')+'" style="font-size:10px">'+(diff>=0?'+':'−')+ar(Math.abs(diff))+'</span>';
      const btn=eq?'<span class="btn sm ghost bl-go" data-off="'+it.slot+'">خلع</span>'
                  :'<button class="btn sm gold bl-go" data-eq="'+it.id+'">تجهيز</button>';
      html+='<div class="bl-row gr-r'+it.rar+'">'+
        '<span class="bl-th gr-r'+it.rar+'">'+(ICONS[GEAR_IC[it.slot]]||ICONS.star)+'</span>'+
        '<span class="bl-mid"><b class="gr-r'+it.rar+'">'+GEAR_NAMES[it.slot][it.rar]+'</b>'+
          '<span class="bl-lv">'+GEAR_SLOTS[it.slot]+' · '+r.ar+' · مستوى '+ar(it.lv)+'</span></span>'+
        '<span class="bl-right bl-two">'+right+'</span>'+btn+'</div>';
    });
    html+='</div>';
  }
  html+='<div class="tiny" style="margin-top:8px;line-height:1.6;text-align:center">دوس على أي خانة فوق تشيل اللي فيها. العتاد المجهّز بيزوّد قوة الجيش في المعركة وفي شاشة الجيش.</div>';
  renderView(html,openGear);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  {const gg=Q('#gearGo');if(gg)gg.onclick=()=>{if(typeof openCampaign==='function')openCampaign();};}
  QA('[data-slot]').forEach(el=>{
    if(!S.eq[el.dataset.slot])return;   // الخانة الفاضية مش زرار
    el.onclick=()=>{
      const sl=el.dataset.slot;gearUnequip(sl);renderAll();openGear();
      if(typeof toast==='function')toast('شيلت '+GEAR_SLOTS[sl]+' — قوة العتاد '+ar(gearTotal()),'bad');
    };
  });
  QA('[data-eq]').forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    const before=gearTotal();gearEquip(Number(b.dataset.eq));const after=gearTotal();
    renderAll();openGear();
    const d=after-before;
    if(typeof toast==='function')toast('اتجهّز — قوة العتاد '+(d>0?('زادت '+ar(d)):(d<0?('قلّت '+ar(-d)):'زي ما هي')),'good');
  });
  QA('[data-off]').forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    const sl=b.dataset.off,before=gearTotal();gearUnequip(sl);const after=gearTotal();
    renderAll();openGear();
    if(typeof toast==='function')toast('شيلت '+GEAR_SLOTS[sl]+' — قوة العتاد '+ar(after),'bad');
  });
}

/* ===== الإنجازات ===== */
const ACH=[
  {id:'a_build1',ar:'أول حجر',ic:'hammer',need:1,get:()=>S.stats.built||0,say:'طوّر أول مبنى',gem:20},
  {id:'a_build10',ar:'بنّاء محترف',ic:'castle',need:10,get:()=>S.stats.built||0,say:'١٠ تطويرات',gem:50},
  {id:'a_train',ar:'جيش صغير',ic:'helmet',need:50,get:()=>S.stats.trained||0,say:'درّب ٥٠ جندي',gem:40},
  {id:'a_train300',ar:'قائد جيوش',ic:'swords',need:300,get:()=>S.stats.trained||0,say:'درّب ٣٠٠ جندي',gem:90},
  {id:'a_win',ar:'أول انتصار',ic:'sword',need:1,get:()=>S.stats.wins||0,say:'اكسب معركة',gem:30},
  {id:'a_win20',ar:'فاتح',ic:'trophy',need:20,get:()=>S.stats.wins||0,say:'اكسب ٢٠ معركة',gem:120},
  {id:'a_loot',ar:'جامع الغنائم',ic:'chest',need:100000,get:()=>S.stats.loot||0,say:'اجمع ١٠٠ ألف غنيمة',gem:100},
  {id:'a_stage',ar:'حامل اللقب',ic:'star',need:5,get:()=>S.stage||0,say:'أكمل ٥ مراحل أبطال',gem:80},
  {id:'a_land',ar:'توسيع الأرض',ic:'map',need:3,get:()=>(S.world||[]).filter(x=>x.taken).length,say:'احتل ٣ معاقل',gem:70},
  {id:'a_castle',ar:'قلعة شامخة',ic:'crown',need:10,get:()=>S.bld.castle||1,say:'قلعتك للمستوى ١٠',gem:150}
];
function openAchievements(){
  setNav('more');
  if(!S.ach)S.ach={};
  const done=ACH.filter(a=>(a.get()||0)>=a.need).length;
  const claimable=ACH.filter(a=>(a.get()||0)>=a.need&&!S.ach[a.id]).length;
  let html='<div class="vhead">'+backBtn()+'<h2>الإنجازات</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('trophy','sic')+ar(done)+' من '+ar(ACH.length)+'</span></div>';
  if(claimable)html+='<div style="text-align:center"><span class="card gold ach-ban">'+icon('gem','sic')+
    '<b style="font-size:12px">عندك '+ar(claimable)+' مكافأة جاهزة — استلمها دلوقتي</b></span></div>';
  html+='<div class="bl-list">';
  ACH.forEach(a=>{
    const v=Math.min(a.need,a.get()||0), ok=v>=a.need, claimed=!!S.ach[a.id];
    const p=Math.round(v/a.need*100);
    let right,btn;
    if(claimed){right='<span class="bl-ok">اتاخدت</span>';btn='<span class="btn sm ghost bl-go">تم</span>';}
    else if(ok){right='<span class="bl-c">'+icon('gem','sic')+ar(a.gem)+'</span>';btn='<button class="btn sm gold bl-go" data-ach="'+a.id+'">استلم</button>';}
    else{right='<span class="bl-lock">'+ar(v)+' من '+ar(a.need)+'</span>';btn='<span class="btn sm ghost bl-go" style="opacity:.55">'+ar(p)+'٪</span>';}
    html+='<div class="bl-row" style="grid-template-columns:40px minmax(0,1fr) auto auto">'+
      '<span class="bl-th'+(ok&&!claimed?'':' dim')+'">'+icon(a.ic,'sic')+'</span>'+
      '<span class="bl-mid"><b>'+a.ar+'</b><span class="bl-lv">'+a.say+'</span>'+(claimed?'':'<span class="sk-bar" style="margin-top:3px"><i style="width:'+p+'%"></i></span>')+'</span>'+
      '<span class="bl-right">'+right+'</span>'+btn+'</div>';
  });
  html+='</div>';
  renderView(html,openAchievements);
  if(typeof hydrateIcons==='function')hydrateIcons(Q('#view'));
  QA('[data-ach]').forEach(b=>b.onclick=()=>{
    const a=ACH.find(x=>x.id===b.dataset.ach);if(!a)return;
    if(!S.ach)S.ach={};
    if(S.ach[a.id])return;
    S.ach[a.id]=1;S.gems=(S.gems||0)+a.gem;save();renderAll();
    if(typeof toast==='function')toast('+'+ar(a.gem)+' جوهرة','good');
    openAchievements();
  });
}
