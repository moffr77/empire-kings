/* ===== ملوك الإمبراطورية — الواجهة العامة ===== */
'use strict';

let viewOpen=false, activeViewRefresh=null;

function toast(msg,kind){
  const box=Q('#toasts');
  const t=el('div','toast'+(kind?' '+kind:''),msg);
  box.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity .3s';},1700);
  setTimeout(()=>{if(t.parentNode)t.parentNode.removeChild(t);},2100);
}
function showSheet(html){
  const w=Q('#sheetwrap');
  w.classList.remove('hidden','mid');
  /* المودال بيغطي شريط المهمة — بنخبّيه لحد ما يتقفل */
  const _h=Q('#hint'); if(_h)_h.classList.add('hidden');
  Q('#sheet').innerHTML=html;
  QA('[data-x]').forEach(b=>b.onclick=closeSheet);
  const bd=Q('.sh-body',Q('#sheet'));
  if(bd){
    const f=()=>bd.classList.toggle('more',bd.scrollHeight-bd.clientHeight-bd.scrollTop>12);
    f();bd.onscroll=f;
  }
}
function closeSheet(){
  Q('#sheetwrap').classList.add('hidden');
  Q('#sheetwrap').classList.remove('mid');
  Q('#sheet').innerHTML='';
  if(typeof renderHint==='function')renderHint();
}
/* سهم الرجوع كـSVG — الحرف › بيتقلب في RTL */
function backBtn(){return '<button class="back" data-back="1"><svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';}
/* Refresh belongs to the screen rendered here, not the selected tab. */
function renderView(html, refresh=null){
  activeViewRefresh=refresh;
  const _v=Q('#view');
  if(_v&&!_v.dataset.sh){_v.dataset.sh='1';_v.addEventListener('scroll',updateScrollHint,{passive:true});}
  setTimeout(()=>{try{renderHint();}catch(e){}},0);
  const v=Q('#view');
  v.classList.remove('hidden');
  v.classList.remove('prep');
  v.classList.remove('mapview');
  v.classList.remove('rview');
  Q('#stage').classList.add('view-on');
  const _f=Q('#vfade');if(_f)_f.classList.remove('hidden');
  v.scrollTop=0;
  try{if(typeof markScroll==='function'){markScroll();setTimeout(markScroll,90);setTimeout(markScroll,320);}}catch(e){}
  v.innerHTML=html;
  viewOpen=true;
  setTimeout(function(){try{updateScrollHint();}catch(e){}},30);
  setTimeout(function(){try{updateScrollHint();}catch(e){}},160);
  setTimeout(function(){try{updateScrollHint();}catch(e){}},520);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){try{updateScrollHint();}catch(e){}});
  QA('[data-back]',v).forEach(b=>b.onclick=closeView);
  QA('[data-x]',v).forEach(b=>b.onclick=closeView);
}
function updateScrollHint(){
  const v=Q('#view'), h=Q('#scrollhint');
  if(!v||!h)return;
  if(v.classList.contains('hidden')){h.classList.add('hidden');return;}
  const extra=v.classList.contains('hasmore')?24:0;
  const more=(v.scrollHeight-extra)-v.clientHeight-v.scrollTop>6;
  h.classList.toggle('hidden',!more);
  v.classList.toggle('hasmore',more);
  if(more){
    const ch=h.querySelector('.shi');
    if(ch&&!ch.innerHTML.trim())ch.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="#ffeec2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
}
function closeView(){
  const v=Q('#view');
  document.body.classList.remove('battling');
  v.classList.add('hidden');
  Q('#stage').classList.remove('view-on');
  const _f2=Q('#vfade');if(_f2)_f2.classList.add('hidden');
  const h=Q('#scrollhint');if(h)h.classList.add('hidden');
  v.classList.remove('hasmore');
  v.innerHTML='';
  viewOpen=false;
  activeViewRefresh=null;
  setNav('city');
  renderAll();
}

function hydrateIcons(root){
  QA('.sic[data-ic]',root||document).forEach(e=>{if(!e.innerHTML.trim())e.innerHTML=ICONS[e.dataset.ic]||'';});
}
function renderTop(){
  Q('#lordLv').textContent='المستوى '+ar(S.bld.castle||1);
  Q('#mightVal').textContent=fmtBar(might());
  Q('#gemVal').textContent=fmtBar(S.gems);
  Q('#stamVal').textContent=ar(Math.floor(S.stamina));
  const inc=incomePerHour(),cap=totalCap();
  let h='';
  RESK.forEach(k=>{
    const v=S.res[k];
    // الشريط العلوي: اختصار بالكلام («7 آلاف») لأن سلسلة أصفار «000» بتتشاف «...»
    const num=fmtBar(v);
    h+='<div class="res'+(v<inc[k]*0.2?' low':'')+'" data-res="'+k+'">'+icon(k,'ric')+'<b>'+num+'</b></div>';
  });
  Q('#resbar').innerHTML=h;
  QA('.res').forEach(r=>r.onclick=()=>openResource(r.dataset.res));
  fitResbar();
  hydrateIcons();
}
// أرقام الموارد لازم تبان كاملة على أي عرض: نصغّر الخط لحد ما تدخل
function fitResbar(){
  const cells=QA('#resbar .res');
  if(!cells.length)return;
  const bar0=Q('#resbar');
  // أول حاجة: نشيل أي تصغير قديم، وبعدين نقيس من الحجم الطبيعي
  cells.forEach(c=>{const b=c.querySelector('b');if(b)b.style.fontSize='';});
  if(bar0&&bar0.clientWidth<40)return;   // الشريط مخفي أو لسه ما اتظبطش → ما نقيسش
  let fs=parseFloat(getComputedStyle(cells[0]).fontSize)||13;
  for(let i=0;i<12;i++){
    let overflow=false;
    cells.forEach(c=>{
      const b=c.querySelector('b');
      if(!b)return;
      if(c.scrollWidth>c.clientWidth+1||b.scrollWidth>b.clientWidth+1)overflow=true;
    });
    if(!overflow||fs<=9.5)break;
    fs-=0.5;
    cells.forEach(c=>{const b=c.querySelector('b');if(b)b.style.fontSize=fs+'px';});
  }
  // لو لسه فيه ضيق: نخلي الشريط يسمح بالالتفاف بدل القص
  const bar=Q('#resbar');
  if(bar)bar.classList.toggle('tight',fs<=10);
}
function openResource(k){
  const inc=incomePerHour();
  const cap=totalCap();
  showSheet('<div class="sh-head"><div><div class="sh-title">'+RES[k].ar+'</div><div class="sh-sub">'+fmt(S.res[k])+' من '+fmt(cap)+'</div></div><button class="sh-x" data-x="1">✕</button></div>'+
    '<div class="sh-body"><div class="bar" style="height:9px"><i style="width:'+clamp(S.res[k]/cap*100,0,100)+'%"></i></div>'+
    '<div class="row" style="margin-top:8px"><span class="tiny">الإنتاج</span><span class="sp"></span><b class="gold">'+fmt(inc[k])+' / ساعة</b></div>'+
    (k==='food'?'<div class="row" style="margin-top:5px"><span class="tiny">استهلاك الجيش</span><span class="sp"></span><b style="color:#ff9d8c">'+fmt(upkeepPerHour())+' / ساعة</b></div>':'')+
    '<div class="sep"></div><div class="muted">'+RES[k].ar+' بيتجمع من المباني اللي بتنتجه، وبتاخده كمان غنيمة من الجيران.</div></div>'+
    '<div class="sh-foot"><button class="btn ghost" data-x="1" style="flex:1">إغلاق</button></div>');
}

const NAV=[
  {id:'city',ic:'castle',ar:'المدينة'},
  {id:'army',ic:'helmet',ar:'الجيش'},
  {id:'heroes',ic:'hero',ar:'الأبطال'},
  {id:'research',ic:'book',ar:'البحث'},
  {id:'nb',ic:'map',ar:'الخريطة'},
  {id:'more',ic:'gear',ar:'المزيد'}
];
function renderNav(){
  Q('#bottombar').innerHTML=NAV.map(n=>'<button class="nav" data-nav="'+n.id+'"><span class="ni">'+ICONS[n.ic]+'</span><span class="nl">'+n.ar+'</span></button>').join('');
  QA('[data-nav]').forEach(b=>b.onclick=()=>navTo(b.dataset.nav));
  try{refreshNavDots();}catch(e){}
}
/* نقطة على تبويب الأبطال لما تبقى فيه بعثة جاهزة للاستلام */
function refreshNavDots(){
  const hb=Q('[data-nav="heroes"]');
  if(!hb)return;
  let d=hb.querySelector('.dot');
  const ready=(typeof expReadyCount==='function')?expReadyCount():0;
  if(ready>0&&!d){
    hb.style.position='relative';
    d=el('span','dot','');
    hb.appendChild(d);
  }else if(!ready&&d){d.remove();}
}
function setNav(id){
  QA('[data-nav]').forEach(b=>b.classList.toggle('on',b.dataset.nav===id));
  try{refreshNavDots();}catch(e){}
}
function navTo(id){
  hintSnooze=false;
  setNav(id);
  if(id==='city'){closeView();return;}
  if(id==='army')return openArmy();
  if(id==='heroes')return openHeroes();
  if(id==='research')return openResearch();
  if(id==='nb')return openWorld();
  if(id==='more')return openMore();
}

function openMore(){setNav("more");
  let html='<div class="vhead">'+backBtn()+'<h2>المزيد</h2></div>';
  html+='<div class="grid2">';
  html+='<button class="card" data-m="ach"><div class="row">'+icon('trophy','sic')+'<b>الإنجازات</b></div><div class="tiny">ألقاب وجواهر</div></button>';
  html+='<button class="card" data-m="daily"><div class="row">'+icon('gem','sic')+'<b>المكافأة اليومية</b></div><div class="tiny">سلسلة ٧ أيام</div></button>';
  html+='<button class="card" data-m="skills"><div class="row">'+icon('book','sic')+'<b>شجرة المهارات</b></div><div class="tiny">كل فروع البحث ومستوياتها</div></button>';
  html+='<button class="card" data-m="farm"><div class="row">'+icon('food','sic')+'<b>المزرعة</b></div><div class="tiny">إنتاج كل مبنى في الساعة</div></button>';
  html+='<button class="card" data-m="storage"><div class="row">'+icon('chest','sic')+'<b>المخزن</b></div><div class="tiny">السعة والمحمي من الغزو</div></button>';
  html+='<button class="card" data-m="quests"><div class="row">'+icon('check','sic')+'<b>المهام</b></div><div class="tiny">مكافآت جواهر</div></button>';
  html+='<button class="card" data-m="reports"><div class="row">'+icon('scroll','sic')+'<b>التقارير</b></div><div class="tiny">'+ar(S.reports.length)+' تقرير</div></button>';
  html+='<button class="card" data-m="craft"><div class="row">'+icon('hammer','sic')+'<b>الصناعة</b></div><div class="tiny">اصنع عتاد من الخام</div></button>';
  html+='<button class="card" data-m="mail"><div class="row">'+icon('scroll','sic')+'<b>البريد</b></div><div class="tiny">تقارير ومكافآت بتيجي هنا</div></button>';
  html+='<button class="card" data-m="ally"><div class="row">'+icon('flag','sic')+'<b>التحالفات</b></div><div class="tiny">ميزة حقيقية + مساعدة يومية</div></button>';
  html+='<button class="card" data-m="gear"><div class="row">'+icon('shield','sic')+'<b>العتاد</b></div><div class="tiny">قطع بتقوّي جيشك في المعركة</div></button>';
  html+='<button class="card" data-m="exp"><div class="row">'+icon('hourglass','sic')+'<b>بعثات الأبطال</b></div><div class="tiny">ابعت بطل يجيب غنيمة</div></button>';
  html+='<button class="card" data-m="neighbors"><div class="row">'+icon('sword','sic')+'<b>الجيران</b></div><div class="tiny">اغزُ قلعة جار وخذ غنيمته</div></button>';
  html+='<button class="card" data-m="help"><div class="row">'+icon('book','sic')+'<b>كيف تلعب</b></div><div class="tiny">الحلقة الأساسية</div></button>';
  html+='<button class="card" data-m="settings"><div class="row">'+icon('gear','sic')+'<b>الإعدادات</b></div><div class="tiny">حفظ وبدء جديد</div></button>';
  html+='</div>';
  html+='<div class="card" style="margin-top:8px"><div class="row"><b>إحصائيات</b></div>'+
    '<div class="row" style="margin-top:5px"><span class="tiny">معارك</span><span class="sp"></span><b>'+ar(S.stats.battles)+'</b></div>'+
    '<div class="row" style="margin-top:4px"><span class="tiny">انتصارات</span><span class="sp"></span><b class="gold">'+ar(S.stats.wins)+'</b></div>'+
    '<div class="row" style="margin-top:4px"><span class="tiny">غنائم</span><span class="sp"></span><b>'+fmt(S.stats.loot)+'</b></div>'+
    '<div class="row" style="margin-top:4px"><span class="tiny">جنود مدرَّبين</span><span class="sp"></span><b>'+fmt(S.stats.trained)+'</b></div></div>';
  /* الأداء وآخر معركة — بيانات حقيقية بدل الفراغ */
  const bt=S.stats.battles||0, wn=S.stats.wins||0;
  const rate=bt?Math.round(wn/bt*100):0;
  const last=(S.reports||[])[0];
  html+='<div class="card" style="margin-top:8px"><div class="row"><b style="font-size:11.5px">الأداء</b><span class="sp"></span>'+
    '<span class="chip '+(rate>=60?'g':rate>=35?'':'r')+'">'+ar(rate)+'٪ انتصارات</span></div>'+
    '<div class="tiny" style="margin-top:4px;line-height:1.55">'+
      (last?('آخر معركة: '+(last.type==='attack'?'هجوم على '+(last.nb||'جار'):'غارة على قلعتك')+' — '+(last.win?'انتصار':'خسارة')+
        (last.loot?' · غنيمة '+fmt(Object.keys(last.loot).reduce((a,k)=>a+(last.loot[k]||0),0)):''))
      :('لسه مفيش معارك — أقوى جيش بيتبني بالتدريب المستمر، ابدأ بـ١٠ مشاة.'))+'</div></div>';
  renderView(html,openMore);
  QA('[data-m]').forEach(b=>b.onclick=()=>{
    const m=b.dataset.m;
    if(m==='gear')openGear();
    else if(m==='ally')openAlliances();
    else if(m==='mail')openMail();
    else if(m==='craft')openCraft();
    else if(m==='ach')openAchievements();
    else if(m==='daily')openDailyReward();
    else if(m==='skills')openSkillTree();
    else if(m==='farm')openFarm();
    else if(m==='storage')openStorage();
    else if(m==='quests')openQuests();
    else if(m==='reports')openReports();
    else if(m==='exp')openExpeditions();
    else if(m==='neighbors')openNeighbors();
    else if(m==='help')openHelp();
    else openSettings();
  });
}

const QUESTS=[
  {id:'q_build',ar:'طوّر 3 مباني',need:3,get:()=>S.stats.built,reward:40},
  {id:'q_train',ar:'درّب 50 جندي',need:50,get:()=>S.stats.trained,reward:40},
  {id:'q_win',ar:'اكسب معركة على جار',need:1,get:()=>S.stats.wins,reward:60},
  {id:'q_stage',ar:'أكمل مرحلة أبطال',need:1,get:()=>S.stage||0,reward:30},
  {id:'q_doc',ar:'اختار تخصصك من شاشة الأبحاث',need:1,get:()=>S.doc?1:0,reward:30},
  {id:'q_res',ar:'ابدأ بحثًا في الأكاديمية',need:1,get:()=>Object.keys(S.res_nodes).reduce((a,k)=>a+(S.res_nodes[k]||0),0),reward:25},
  {id:'q_castle',ar:'وصّل القلعة للمستوى 5',need:5,get:()=>S.bld.castle||1,reward:80}
];
function openQuests(){setNav("");
  let html='<div class="vhead">'+backBtn()+'<h2>المهام</h2><span class="sp"></span><span class="chip">'+icon('gem','sic')+' '+fmt(S.gems)+'</span></div>';
  // عقود اليوم — 3 أهداف بتتغير كل يوم
  const dl=rollDaily();
  html+='<div class="sec-h">عقود اليوم <span class="tiny">'+ar(dailyDone())+' من '+ar(dl.list.length)+'</span></div>';
  dl.list.forEach(id=>{
    const pr=dailyProgress(id), def=pr.def;
    if(!def)return;
    const done=!!dl.claimed[id], ready=pr.cur>=pr.need;
    html+='<div class="card qcard"><div class="row"><b style="font-size:11.5px">'+def.ar+'</b>'+
      (done?'<span class="chip g">تم</span>':(ready?'<span class="chip g">جاهز</span>':'<span class="chip">'+ar(pr.cur)+'/'+ar(pr.need)+'</span>'))+'<span class="sp"></span>'+
      '<span class="tiny">'+icon('gem','sic')+' '+ar(def.gems)+' · '+ar(def.medals)+' ميدالية</span>'+
      (done?'<button class="btn sm off" disabled>تم ✓</button>'
        :ready?'<button class="btn sm" data-daily="'+def.id+'">استلام</button>'
        :'<button class="btn sm off" disabled>لسه — '+ar(pr.cur)+' من '+ar(pr.need)+'</button>')+'</div>'+
      '<div class="bar" style="margin-top:5px;height:5px"><i style="width:'+(pr.cur/pr.need*100)+'%"></i></div></div>';
  });
  html+='<div class="sec-h">مهام أول مرة</div>';
  QUESTS.forEach(q=>{
    const cur=Math.min(q.need,q.get());
    const done=!!S.quests[q.id];
    html+='<div class="card qcard"><div class="row"><b style="font-size:11.5px">'+q.ar+'</b>'+
      (done?'<span class="chip g">تم</span>':'<span class="chip">'+ar(cur)+'/'+ar(q.need)+'</span>')+'<span class="sp"></span>'+
      '<span class="tiny">'+icon('gem','sic')+' '+ar(q.reward)+' جوهرة</span>'+
      (done?'<button class="btn sm off" disabled>تم ✓</button>'
        :cur>=q.need?'<button class="btn sm" data-claim="'+q.id+'">استلام</button>'
        :'<button class="btn sm off" disabled>لسه — '+ar(cur)+' من '+ar(q.need)+'</button>')+'</div>'+
      '<div class="bar" style="margin-top:5px;height:5px"><i style="width:'+(cur/q.need*100)+'%"></i></div></div>';
  });
  renderView(html);
  QA('[data-claim]').forEach(b=>b.onclick=()=>claimQuest(b.dataset.claim));
  QA('[data-daily]').forEach(b=>b.onclick=()=>{
    if(dailyClaim(b.dataset.daily)){renderAll();openQuests();toast('عقد اليوم اتنفّذ — مكافأة اتقبضت','good');}
    else toast('العقد لسه ما اكتملش','bad');
  });
}
function claimQuest(id){
  const q=QUESTS.find(x=>x.id===id);
  if(!q||S.quests[id])return;
  if(q.get()<q.need){toast('المهمة لسه ما اكتملتش','bad');return;}
  S.quests[id]=1;S.gems+=q.reward;S.vipPts+=20;
  save();renderAll();openQuests();toast('+'+ar(q.reward)+' جوهرة','good');
}
function awardQuest(){/* المهام بتتحسب مباشرة من الإحصائيات */}

function battleTone(bt,wn){if(!bt)return '';const r=wn/bt;return r>=0.6?'g':r>=0.35?'':'r';}
function openReports(){setNav("");
  let html='<div class="vhead">'+backBtn()+'<h2>التقارير</h2></div>';
  if(!S.reports.length){
    /* حالة فاضية بمحتوى حقيقي: بتقول التقرير بيوضح إيه + زرار يوديك للخريطة */
    html+='<div class="card emptyrep"><div class="row" style="gap:6px">'+icon('scroll','sic')+
      '<b style="font-size:12px">مفيش تقارير لسه</b><span class="sp"></span>'+
      '<button class="btn sm ghost" id="repGo">'+icon('map','sic')+' الخريطة</button></div>'+
      '<div class="errows">'+
        '<div class="errow">'+icon('chest','sic')+'<span>الغنيمة اللي خدتها — موارد وأسرى</span></div>'+
        '<div class="errow">'+icon('helmet','sic')+'<span>خسائرك بالوحدة والرتبة</span></div>'+
        '<div class="errow">'+icon('swords','sic')+'<span>قتلاك من جيش الجار</span></div>'+
      '</div>';

    /* أهداف جاهزة — محتوى حقيقي بيملأ الشاشة بدل الفراغ */
    const targets=(S.nb||[]).slice().sort((a,b)=>a.might-b.might).slice(0,3);
    if(targets.length){
      const ttl=targets.length===1?'أقرب هدف':targets.length===2?'أقرب هدفين':'أقرب '+ar(targets.length)+' أهداف';
      html+='<div class="card targets"><div class="row" style="gap:5px">'+icon('swords','sic')+
        '<b style="font-size:11.5px">'+ttl+'</b><span class="sp"></span><span class="tiny">من الأضعف للأقوى</span></div>';
      targets.forEach(n=>{
        const pct=Math.round((n.might/Math.max(1,armyPower()))*100);
        html+='<div class="tgrow"><b class="tgn">'+n.name+'</b>'+
          '<span class="tiny">قوة '+fmtFull(n.might)+'</span>'+
          '<span class="chip '+(pct>135?'r':pct>85?'':'g')+'">'+ar(pct)+'٪ منك</span>'+
          '<button class="btn sm ghost" data-tg="'+n.id+'">اهجم</button></div>';
      });
      html+='</div>';
    }
    /* إحصائياتك — بيانات حقيقية بتملأ الشاشة على المقاسات الطويلة */
    const _bt=S.stats.battles||0,_wn=S.stats.wins||0;
    html+='<div class="card" style="margin-top:5px"><div class="row"><b style="font-size:11.5px">إحصائياتك</b>'+
      '<span class="sp"></span><span class="chip '+(battleTone(_bt,_wn))+'">'+(_bt?ar(Math.round(_wn/_bt*100))+'٪ انتصارات':'لسه مفيش معارك')+'</span></div>'+
      '<div class="abrow"><span>معارك</span><b class="gold">'+ar(_bt)+'</b></div>'+
      '<div class="abrow"><span>انتصارات</span><b class="gold">'+ar(_wn)+'</b></div>'+
      '<div class="abrow"><span>جنود مدرَّبين</span><b class="gold">'+fmt(S.stats.trained||0)+'</b></div></div>';
  }
  if(S.reports.length){
    const bt=S.stats.battles||0, wn=S.stats.wins||0;
    html+='<div class="card" style="margin-bottom:6px"><div class="row"><b style="font-size:11.5px">الحصيلة</b>'+
      '<span class="sp"></span><span class="chip '+(battleTone(bt,wn))+'">'+(bt?ar(Math.round(wn/bt*100))+'٪ انتصارات':'لسه مفيش معارك')+'</span></div>'+
      '<div class="row" style="margin-top:5px;gap:5px;flex-wrap:wrap">'+
      '<span class="chip" style="font-size:11px">'+ar(bt)+' معارك</span>'+
      '<span class="chip" style="font-size:11px">'+ar(wn)+' انتصارات</span>'+
      '<span class="chip" style="font-size:11px">غنيمة '+fmtFull(S.stats.loot||0)+'</span></div></div>';
  }
  html+='<div class="rgrid">';
  S.reports.forEach(r=>{
    const d=new Date(r.t0||r.t);
    if(r.type==='attack'){
      const tot=Object.keys(r.lost||{}).reduce((a,k)=>a+(r.lost[k]||0),0);
      html+='<div class="card" style="margin-bottom:6px"><div class="row"><span class="chip '+(r.win?'g':'r')+'">'+(r.win?'انتصار':'هزيمة')+'</span><b style="font-size:11.5px">هجوم على '+r.nb+'</b><span class="sp"></span><span class="tiny">'+ar(d.getHours())+':'+ar(('0'+d.getMinutes()).slice(-2))+'</span></div>';
      if(r.terr||r.enemy)html+='<div class="row" style="margin-top:4px;gap:4px;flex-wrap:wrap">'+
        (r.terr?'<span class="chip" style="font-size:11px">'+r.terr.n+' · '+r.terr.d+'</span>':'')+
        (r.enemy?'<span class="chip" style="font-size:11px">حامية '+r.enemy+'</span>':'')+
        (r.skill?'<span class="chip" style="font-size:11px">مهارة: '+r.skill+'</span>':'')+'</div>';
      if(r.loot)html+='<div class="costs" style="margin-top:5px">'+Object.keys(r.loot).map(k=>'<span class="cost">'+icon(k,'ric')+fmt(r.loot[k])+'</span>').join('')+'</div>';
      html+='<div class="row" style="margin-top:5px;gap:6px"><span class="tiny">خسائرك</span><b style="font-size:11px;color:'+(tot?'#ff9d8c':'#8fe07a')+'">'+ar(tot)+' جندي</b><span class="sp"></span>'+(r.win?'<span class="tiny" style="color:#8fe07a">قتلت '+ar(r.enemy||0)+'</span>':'')+'</div>';
      if(tot)html+='<div class="costs" style="margin-top:4px">'+TROOPK.filter(t=>r.lost[t]>0).map(t=>'<span class="cost no">'+TROOP[t].ar+' −'+fmt(r.lost[t])+'</span>').join('')+'</div>';
      html+='</div>';
    }else{
      html+='<div class="card" style="margin-bottom:6px"><div class="row"><span class="chip '+(r.win?'g':'r')+'">'+(r.win?'صَدّ':'غارة')+'</span><b style="font-size:11.5px">'+(r.win?'صدّيت غارة':'غارة على قلعتك')+'</b><span class="sp"></span><span class="tiny">'+ar(d.getHours())+':'+ar(('0'+d.getMinutes()).slice(-2))+'</span></div>'+
        (r.lost&&r.lost.all?'<div class="tiny" style="margin-top:4px">خسرت '+ar(r.lost.all)+' جندي</div>':'<div class="tiny" style="margin-top:4px">بدون خسائر</div>')+'</div>';
    }
  });
  html+='</div>';
  renderView(html);
  const sh0=Q('#view');
  const rg=Q('#repGo');
  if(rg)rg.onclick=()=>{if(typeof navTo==='function')navTo('nb');};
  QA('[data-tg]',sh0).forEach(b=>b.onclick=()=>openBattlePrep(+b.dataset.tg));
}
function openHelp(){
  let html='<div class="vhead">'+backBtn()+'<h2>كيف تلعب</h2></div>';
  const steps=[
    ['ابنِ','اضغط أي مبنى في المدينة وطوّره.','castle'],
    ['درّب','من «الجيش» درّب مشاة ورماة وفرسان.','swords'],
    ['اهجم','من «الخريطة» اختار معسكر قريب واهجم.','map'],
    ['طوّر','الغنيمة + الإنتاج = ترقيات أسرع.','crown']
  ];
  html+='<div class="howgrid">';
  steps.forEach((s2,i)=>{
    html+='<div class="howstep"><div class="howimg">'+icon(s2[2],'howic')+'<span class="how-n">'+ar(i+1)+'</span></div>'+
      '<div class="howtxt"><b>'+s2[0]+'</b><span class="muted">'+s2[1]+'</span></div></div>';
  });
  html+='</div>';
  html+='<div class="card gold how-note" style="margin-top:6px"><div class="tiny">اللعبة أوفلاين بالكامل: مفيش سيرفر ولا شراء. الجواهر من المهام والمراحل.</div></div>';
  const faq=[
    ['أسرع طريقة أزود قوتي؟','رقّي الأكاديمية (رتب أعلى) قبل ما تزوّد العدد — الرتبة الواحدة بتضاعف قوة نفس الجندي.'],
    ['إيه اللي بيوقفني؟','سعة الجيش بتزيد بترقية الثكنات، والقلعة بتفتح المراحل. لو الزرار مقفول شوف المبنى اللي محتاجه.'],
    ['الغنيمة بتيجي إزاي؟','الفرسان أكبر حمولة غنائم. خد كشف على الجار الأول عشان تعرف حاميته قبل الغارة.']
  ];
  html+='<div class="card faq"><div class="row" style="gap:5px">'+icon('book','sic')+'<b style="font-size:11.5px">أسئلة شائعة</b></div>';
  faq.forEach(f=>{
    html+='<div class="frow"><b>'+f[0]+'</b><span class="tiny">'+f[1]+'</span></div>';
  });
  html+='</div>';
  renderView(html);
}
function openSettings(){
  if(!S.sound)S.sound={on:true,vol:0.6};
  const th=EKTheme.get();
  const vol=Math.round((S.sound.vol==null?0.6:S.sound.vol)*100);
  let html='<div class="vhead">'+backBtn()+'<h2>الإعدادات</h2><span class="sp"></span>'+
    '<span class="chip">'+icon('gear','sic')+'الإصدار '+ar(APP_VER)+'</span></div>';
  html+='<div class="setcard">';
  html+='<div class="setrow"><div class="setmain"><b>'+icon('moon','sic')+'مظهر اللعبة</b>'+
    '<span class="tiny">ليل أو نهار — الشكل بيتغيّر في كل الشاشات.</span></div>'+
    '<div class="setctl seg">'+
      '<button class="btn sm '+(th==='night'?'gold':'ghost')+'" id="thNight">'+icon('moon','sic')+' ليلي</button>'+
      '<button class="btn sm '+(th==='day'?'gold':'ghost')+'" id="thDay">'+icon('sun','sic')+' نهاري</button>'+
    '</div></div>';
  html+='<div class="setrow"><div class="setmain"><b>'+icon(S.sound.on?'sound':'mute','sic')+'المؤثرات الصوتية</b>'+
    '<span class="tiny">مفاتيح، فوز، وإحصائيات — من غير إنترنت.</span></div>'+
    '<div class="setctl grow">'+
      '<button class="btn sm '+(S.sound.on?'gold':'ghost')+'" id="sndToggle">'+
        icon(S.sound.on?'mute':'sound','sic')+(S.sound.on?' اقفل':' شغل')+'</button>'+
      '<input id="sndVol" type="range" min="0" max="100" value="'+vol+'" dir="ltr" '+
        'style="accent-color:var(--gold);opacity:'+(S.sound.on?'1':'.45')+'">'+
      '<b class="gold">'+ar(vol)+'٪</b></div></div>';
  html+='<div class="setrow"><div class="setmain"><b>'+icon('scroll','sic')+'الحفظ تلقائي</b></div>'+
    '<div class="setctl"><span class="chip g">'+icon('check','sic')+'بعد كل خطوة</span></div></div>';
  html+='<div class="setrow"><div class="setmain"><b>'+icon('castle','sic')+'القائمة الرئيسية</b>'+
    '<span class="tiny">ارجع لشاشة البداية من غير ما تسيب تقدمك.</span></div>'+
    '<div class="setctl"><button class="btn sm gold" id="toMenu">'+icon('castle','sic')+' القائمة</button></div></div>';
  html+='<div class="setrow danger"><div class="setmain"><b>'+icon('trash','sic')+'بدء لعبة جديدة</b></div>'+
    '<div class="setctl"><button class="btn sm red" id="reset">'+icon('trash','sic')+' مسح وبدء جديد</button></div></div>';
  html+='</div>';
  /* كارت حقيقي ببيانات الجهاز — بيملأ الشاشة بمعلومة مفيدة بدل الفراغ */
  let kb=0,keys=0;
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);keys++;kb+=(k.length+(localStorage.getItem(k)||'').length)*2;}}catch(e){}
  kb=Math.max(1,Math.round(kb/1024));
  html+='<div class="card about"><div class="row" style="gap:5px">'+icon('crown','sic')+'<b style="font-size:11.5px">عن اللعبة</b><span class="sp"></span><span class="chip">'+icon('check','sic')+'أوفلاين</span></div>'+
    '<div class="abrow"><span>الإصدار</span><b class="gold">'+ar(APP_VER)+'</b></div>'+
    '<div class="abrow"><span>حجم الحفظ على الجهاز</span><b class="gold">'+ar(kb)+' ك.ب</b></div>'+
    '<div class="abrow"><span>عدد ملفات الحفظ</span><b class="gold">'+ar(keys)+'</b></div>'+
    '<div class="abrow"><span>شراء داخل اللعبة</span><b class="gold">صفر</b></div>'+
    '<div class="tiny" style="margin-top:4px;line-height:1.55">الجواهر بتتجمع من المهام والمراحل والزعماء — مفيش أي دفع ولا إنترنت.</div></div>';
  renderView(html);
  const tn=Q('#thNight'),td=Q('#thDay');
  if(tn)tn.onclick=()=>{EKTheme.set('night');sfx('tap');openSettings();};
  if(td)td.onclick=()=>{EKTheme.set('day');sfx('tap');openSettings();};
  const st=Q('#sndToggle');
  if(st)st.onclick=()=>{S.sound.on=!S.sound.on;save();sfx('tap');openSettings();};
  const sv=Q('#sndVol');
  if(sv){
    sv.oninput=()=>{S.sound.vol=(+sv.value)/100;const n=sv.parentNode.querySelector('b.num');if(n)n.textContent=ar(+sv.value)+'٪';};
    sv.onchange=()=>{save();sfx('tap');};
  }
  const tm=Q('#toMenu');
  if(tm)tm.onclick=()=>{closeView();showMenu();};
  Q('#reset').onclick=()=>{
    if(!confirm('متأكد؟ ده هيمسح كل التقدم.'))return;
    resetSave();S=freshState();initHeroes();S.diffChosen=0;S.diffApplied=0;save();renderAll();closeView();
    if(typeof showDiff==='function')showDiff();
  };
}

function openLord(){
  showSheet('<div class="sh-head"><div><div class="sh-title">'+(S.lordName||'السلطان')+'</div><div class="sh-sub">قلعة '+ar(S.bld.castle||1)+' · VIP '+ar(S.vip||1)+'</div></div><button class="sh-x" data-x="1">✕</button></div>'+
    '<div class="sh-body"><div class="row"><span class="tiny">قوة المملكة</span><span class="sp"></span><b class="gold">'+fmt(might())+'</b></div>'+
    '<div class="row" style="margin-top:5px"><span class="tiny">الجيش</span><span class="sp"></span><b>'+frac(fmt(armyTotal()),fmt(armyCap()))+'</b></div>'+
    '<div class="row" style="margin-top:5px"><span class="tiny">الجواهر</span><span class="sp"></span><b>'+fmt(S.gems)+'</b></div>'+
    '<div class="row" style="margin-top:5px"><span class="tiny">الستامينا</span><span class="sp"></span><b>'+ar(Math.floor(S.stamina))+'</b></div>'+
    '<div class="sep"></div><div class="tiny">الستامينا بترجع لوحدها مع الوقت وبتتصرف في حملة الأبطال.</div></div>'+
    '<div class="sh-foot"><button class="btn ghost" data-x="1" style="flex:1">إغلاق</button></div>');
}

function renderAll(){
  if(typeof maybeDoctrine==='function'){try{maybeDoctrine();}catch(e){}}
  renderTop();
  renderHint();
  renderRaidBar();
  renderTurf();
  renderQueues();
}
function renderRaidBar(){
  const el=Q('#raidbar');
  if(!el)return;
  const st=Q('#stage');
  const sync=()=>{if(st)st.classList.toggle('hasraid',!el.classList.contains('hidden'));};
  const viewOpen=!Q('#view').classList.contains('hidden');
  const inTut=(typeof qDone==='function'&&!qDone());
  if(viewOpen||inTut||typeof raidPreview!=='function'){el.classList.add('hidden');sync();return;}
  let pv=null;
  try{pv=raidPreview();}catch(e){pv=null;}
  if(!pv){el.classList.add('hidden');sync();return;}
  if(pv.pending){el.className='shield';el.innerHTML='<span>الغارة الأولى بعد ما تجهّز جيش</span>';el.classList.remove('hidden');sync();return;}
  const mm=ss=>fmtT(ss);
  if(pv.shield){
    el.className='shield';
    el.innerHTML='<span>درع فعّال</span><b>'+mm(pv.left)+'</b><span>— الغارات موقوفة</span>';
  }else{
    el.className=pv.hold?'hold':'risk';
    const verdict=pv.hold?'تصدّها'
      :(pv.loss>0?'هتخسر '+fmt(pv.loss)+' جندي':'مفيش جيش يدافع')+(pv.steal>0?' · هيسرقوا '+fmt(pv.steal):'');
    el.innerHTML='<span>غارة في </span><b>'+mm(pv.left)+'</b>'+
      '<span> · قوتها <b>'+fmt(pv.power)+'</b></span>'+
      '<span> · دفاعك <b>'+fmt(pv.defPower)+'</b></span>'+
      '<span> · '+verdict+'</span>';
  }
  el.classList.remove('hidden');
  sync();
}

function offlineGains(){
  const dt=Math.min(8*3600,Math.max(0,(now()-(S.ts||now()))/1000));
  if(dt<60)return;
  const inc=incomePerHour();
  const gain={};
  for(const k in inc)gain[k]=Math.round(inc[k]/3600*dt*0.6);
  for(const k in gain){
    S.res[k]=Math.min(totalCap(),S.res[k]+gain[k]);
  }
  // غياب طويل = هدوء 10 دقايق عند الرجوع، عشان الرجوع مش يبقى ضريبة
  let grace=false;
  if(dt>=600){
    const until=now()+10*60*1000;
    if((S.shieldUntil||0)<until){S.shieldUntil=until;grace=true;}
  }
  const txt=Object.keys(gain).map(k=>fmt(gain[k])+' '+RES[k].ar).join(' · ');
  setTimeout(()=>toast('أهلًا بعودتك! جمعت '+txt+(grace?' · عندك 10 دقايق هدوء قبل أي غارة':''),'good'),700);
}

let hintSnooze=false;
function hintTarget(){
  try{
    if(!(S.world&&S.world.length))worldInit();
    const sp=(S.world||[]).filter(x=>!x.taken).sort((a,b)=>mapDist(S.home,a)-mapDist(S.home,b))[0];
    if(!sp)return null;
    return {sp:sp,nb:{name:sp.name,lv:sp.lv,might:sp.power,wallHp:0,loot:sp.loot,spotId:sp.id,terrain:sp.type}};
  }catch(e){return null;}
}
function renderHint(){
  const h=Q('#hint');
  if(!h)return;
  const sheetUp=Q('#sheetwrap')&&!Q('#sheetwrap').classList.contains('hidden');
  if(S.hintOff||hintSnooze||sheetUp||!Q('#view').classList.contains('hidden')){h.classList.add('hidden');return;}
  if(typeof questCard==='function'&&questCard(h))return;
  if(h.getAttribute('style'))h.removeAttribute('style');
  let msg='';
  if(armyTotal()<5){
    const tg=hintTarget();
    let need=0, cost=null;
    if(tg&&typeof firstWinSize==='function')need=firstWinSize(tg.nb,'inf',Math.min(60,armyCap()));
    const n=need||10;
    const c=unitCost('inf',1);cost={};
    for(const k in c)cost[k]=c[k]*n;
    msg='<div class="hcard"><div class="hcard-t">درّب جيشك الأول</div>'+
      '<div class="hcard-s"><b>'+ar(n)+' مشاة</b> — '+Object.keys(cost).map(k=>fmt(cost[k])+' '+RES[k].ar).join(' · ')+'.'+
      (tg?' يكفي لهزيمة «'+tg.sp.name+'» قوة '+fmt(tg.sp.power)+'.':'')+'</div>'+
      '<div class="hcard-b"><button class="btn sm" id="hintTrain">'+icon('sword','sic')+' درب '+ar(n)+' مشاة</button>'+
      '<button class="btn sm ghost" id="hintX">'+icon('x','sic')+' بعدين</button></div></div>';
    h.className='wide';
    h.innerHTML=msg;
    const b=Q('#hintTrain');
    if(b)b.onclick=(e)=>{e.stopPropagation();if(trainTroops('inf',1,n)){navTo('army');}};
    const x=Q('#hintX');
    if(x)x.onclick=(e)=>{e.stopPropagation();hintSnooze=true;h.classList.add('hidden');};
    h.onclick=null;
    h.classList.remove('hidden');
    return;
  }else if(!S.bld.barracks||S.stats.built<1){
    msg='<span class="stepb">2</span> اضغط على القلعة في نص المدينة وطوّرها';
    h.className='';
    h.innerHTML=msg;
    h.onclick=null;
  }else if(S.stats.battles<1){
    const tg=hintTarget();
    msg='<div class="hcard"><div class="hcard-t">اهجم على '+(tg?'«'+tg.sp.name+'»':'أقرب معسكر')+'</div>'+
      '<div class="hcard-s">'+(tg?'قوة '+fmt(tg.sp.power)+' · غنيمته جاهزة. الشيت هيوريك حكم المعركة قبل ما تبعت.':'من الخريطة، أقرب معسكر.')+'</div>'+
      '<div class="hcard-b"><button class="btn sm" id="hintGo">افتح المعسكر</button>'+
      '<button class="btn sm ghost" id="hintX2">بعدين</button></div></div>';
    h.className='wide';
    h.innerHTML=msg;
    h.onclick=null;
    const g=Q('#hintGo');
    if(g)g.onclick=(e)=>{e.stopPropagation();navTo('nb');setTimeout(()=>{if(tg&&typeof openSpot==='function')openSpot(tg.sp.id);},260);};
    const x2=Q('#hintX2');
    if(x2)x2.onclick=(e)=>{e.stopPropagation();hintSnooze=true;h.classList.add('hidden');};
    h.classList.remove('hidden');
    return;
  }else if((S.stage||0)<1){
    msg='<span class="stepb">4</span> جرّب «الأبطال» وابدأ حملة المراحل';
    h.className='';
    h.innerHTML=msg;
    h.onclick=()=>navTo('heroes');
  }
  if(msg){h.innerHTML=msg;h.classList.remove('hidden');}
  else h.classList.add('hidden');
}
