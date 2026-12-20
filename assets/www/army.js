/* ===== ملوك الإمبراطورية — الجيش، التدريب، المعركة ===== */
'use strict';

const TROOP={
  inf:{ar:'مشاة',atk:100,def:16,hp:4370,speed:5,load:40,beats:'rng',col:'#c9d4e0',acc:'#8a99ab'},
  rng:{ar:'رماة',atk:120,def:12,hp:4100,speed:7,load:32,beats:'cav',col:'#a9d18a',acc:'#5f8a45'},
  cav:{ar:'فرسان',atk:132,def:14,hp:4600,speed:10,load:30,beats:'inf',col:'#e8c48a',acc:'#a97a34'},
  sie:{ar:'حصار',atk:138,def:10,hp:5460,speed:3,load:60,beats:'wall',col:'#b6a6c9',acc:'#6b5a86'}
};
const TROOPK=['inf','rng','cav','sie'];
const TROOP_INFO={
  inf:{d:'بيمتص الضرب عن اللي وراه.',terr:'التحصينات'},
  rng:{d:'يضرب من بعيد وبيستنزف الفرسان.',terr:'الغابة +20٪'},
  cav:{d:'أسرع وحدة وأكبر حمولة غنائم.',terr:'السهل المفتوح'},
  sie:{d:'بيهد الأسوار، بطيء وضربته أتقل حاجة.',terr:'الصخرية +15٪'}
};
function beatenBy(t){const k=TROOPK.find(x=>TROOP[x].beats===t);return k?TROOP[k].ar:'مفيش';}
const TIERM=[1,2,3,4.5,6];
const TROOP_IC={
  inf:'<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="3.4" fill="#c9d4e0"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7z" fill="#c9d4e0"/><path d="M17 4l3 3-8 8-2-2z" fill="#cfd6de"/></svg>',
  rng:'<svg viewBox="0 0 24 24"><path d="M6 3c8 0 12 6 12 12" stroke="#a9d18a" stroke-width="2" fill="none"/><path d="M6 3v18" stroke="#8a6a3a" stroke-width="1.6"/><path d="M6 3l12 12" stroke="#e8d7ae" stroke-width="1"/><path d="M18 15l-3 1 2 2z" fill="#cfd6de"/></svg>',
  cav:'<svg viewBox="0 0 24 24"><path d="M4 20c0-4 3-6 6-6h4c3 0 5 2 5 5" fill="#e8c48a"/><path d="M14 9c0-2 1.5-4 4-4 1 0 2 .4 2 .4l-1 3" fill="#e8c48a"/><circle cx="7" cy="8" r="2.6" fill="#e8c48a"/></svg>',
  sie:'<svg viewBox="0 0 24 24"><rect x="4" y="12" width="16" height="5" rx="1" fill="#b6a6c9"/><path d="M12 12V6l-3 3M12 6l3 3" stroke="#8a7aa0" stroke-width="2" fill="none"/><circle cx="7" cy="19" r="2.4" fill="#6b5a86"/><circle cx="17" cy="19" r="2.4" fill="#6b5a86"/></svg>'
};
function troopIcon(t){return '<span class="sic">'+TROOP_IC[t]+'</span>';}

function armyCount(type){return S.army[type].reduce((a,b)=>a+b,0);}
function armyTotal(){return TROOPK.reduce((a,t)=>a+armyCount(t),0);}
function armyPower(){
  let p=0;
  TROOPK.forEach(t=>{for(let i=0;i<5;i++)p+=S.army[t][i]*(TROOP[t].atk*TIERM[i]);});
  // الحدّاد: +3٪ هجوم لكل مستوى — بيبان في قوة الجيش في شاشة الجيش وفي المعركة
  const sm=S.bld.smith||0;
  if(sm)p*=1+0.03*sm;
  /* تخصص الحرب: +18٪ قوة جيش — التخصص التاني (اقتصاد) بيقوّي الإنتاج بدلها */
  if(S.doc==='war')p*=1.18;
  /* العتاد: كل نقطة قوة عتاد بتضيف ٢ لقوة الجيش في المعركة */
  p+=gearTotal()*2;
  /* التحالف: فرسان الفجر بيقوّوا الجيش */
  p*=1+allyBonus('army');
  return Math.round(p);
}
function unitCost(type,tier){
  const m=TIERM[tier-1];
  const c={food:Math.round(10*m),wood:Math.round(7*m),stone:Math.round(4*m),gold:Math.round(3*m)};
  // الخام بيدخل في تصنيع الجنود من المستوى التالت ورايح — قبل كده كان بيتراكم بلا فايدة
  if(tier>=3)c.ore=Math.round(2.5*m);
  return c;
}
function trainTimePerUnit(type,tier){return 0.9*TIERM[tier-1];}
function batchCap(){return Math.max(10,Math.round(40*Math.pow(1.15,Math.max(1,S.bld.barracks||1))));}

/* ===== التشكيلات الجاهزة ===== */
const ARMY_PRESETS=[
  {id:'atk',ar:'هجومي',type:'rng',tier:1,desc:'رماة: بيستنزفوا الفرسان وبيضربوا من بعيد'},
  {id:'def',ar:'دفاعي',type:'inf',tier:1,desc:'مشاة: أعلى دفاع وبيمتصوا الضرب'},
  {id:'bal',ar:'متوازن',type:'cav',tier:1,desc:'فرسان: أسرع وحدة وأكبر حمولة غنائم'}
];
function armyPreset(k){
  const base=ARMY_PRESETS.find(p=>p.id===k);
  if(!base)return null;
  const tier=Math.max(1,Math.min(typeof maxTier==='function'?maxTier():1,base.tier));
  const c=unitCost(base.type,tier);
  const free=Math.max(0,armyCap()-armyTotal());
  const afford=Math.min(free,batchCap(),...Object.keys(c).map(x=>Math.floor(S.res[x]/c[x])));
  const qty=Math.max(0,afford);
  const mul=1+(S.bld&&S.bld.smith?0.03*S.bld.smith:0)+(S.doc==='war'?0.18:0);
  const power=Math.round(qty*TROOP[base.type].atk*TIERM[tier-1]*mul);
  return {type:base.type,tier,qty,power,ar:base.ar,desc:base.desc};
}
function armyPresetsHTML(sel,maxT,affordMax,free){
  let h='<div class="card apres"><div class="row" style="gap:5px"><span class="sic" style="width:16px;height:16px;flex:none">'+icon('flag','sic')+'</span>'+
    '<b style="font-size:11.5px">أفضل تشكيل</b><span class="sp"></span><span class="tiny">حسب جيشك ومواردك</span></div><div class="aprow"><span class="apcap">تشكيل</span>';
  ARMY_PRESETS.forEach(p=>{
    const r=armyPreset(p.id);
    const on=r&&sel.type===r.type;
    h+='<button class="apreset'+(on?' on':'')+'" data-ps="'+p.id+'">'+
      '<span class="apn">'+p.ar+'</span>'+
      '<span class="app">'+icon('sword','sic')+fmt(r?r.power:0)+'</span>'+
      '<span class="apq">'+(r&&r.qty>0?fmt(r.qty)+' '+TROOP[p.type].ar:(free<=0?'السعة ممتلئة':'مش متاح'))+'</span></button>';
  });
  h+='</div></div>';
  return h;
}
function armyLogHTML(){
  const log=(S.trlog||[]).filter(x=>x&&x.t);
  if(!log.length){
    const t=armyAdvice();
    return '<div class="card alog"><div class="row" style="gap:5px"><span class="sic" style="width:16px;height:16px;flex:none">'+icon('scroll','sic')+'</span>'+
      '<b style="font-size:11.5px">نصيحة</b><span class="sp"></span></div>'+
      '<div class="tiny" style="margin-top:3px;line-height:1.55">'+t+'</div></div>';
  }
  let h='<div class="card alog"><div class="row" style="gap:5px"><span class="sic" style="width:16px;height:16px;flex:none">'+icon('hourglass','sic')+'</span>'+
    '<b style="font-size:11.5px">سجل آخر تدريب</b><span class="sp"></span></div><div class="alrows">';
  log.slice(0,3).forEach(x=>{
    h+='<div class="alrow"><span class="alt">'+fmt(x.n)+' '+TROOP[x.t].ar+'</span>'+
      '<span class="tiny">رتبة '+ar(x.lv)+' · '+fmtT(x.dur)+'</span>'+
      '<b class="'+(x.done?'gold':'dim')+'" style="font-size:11px">'+(x.done?'خلص':'شغال')+'</b></div>';
  });
  h+='</div></div>';
  return h;
}
function armyAdvice(){
  const n={inf:armyCount('inf'),rng:armyCount('rng'),cav:armyCount('cav'),sie:armyCount('sie')};
  const tot=armyTotal();
  if(!tot)return 'لسه مفيش جنود — ابدأ بـ١٠ مشاة، دول أرخص وأسرع تدريب.';
  if(!n.rng&&n.cav>0)return 'جيشك فيه '+fmt(n.cav)+' فارس ومفيش رماة — الرماة هما اللي بيستنزفوا الفرسان.';
  if(!n.rng)return 'مفيش رماة في جيشك — الرماة أقوى حاجة ضد الفرسان، وبيضربوا من بعيد.';
  if(!n.cav)return 'مفيش فرسان — دول أسرع وحدة وأكبر حمولة غنائم في الغارة.';
  if(!n.sie&&(S.bld.castle||1)>=8)return 'مفيش حصار — الحصار بيهد أسوار الجيران، من غيره الغارة بتطول.';
  const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];
  return 'تشكيلتك متوازنة، وأكتر حاجة عندك '+TROOP[top].ar+' ('+fmt(n[top])+'). كمل كده وارفع الرتبة قبل ما تزوّد العدد.';
}
function openArmy(){setNav("army");
  const maxT=maxTier();
  const sel=openArmy.sel||{type:'inf',tier:1,qty:10};
  if(sel.tier>maxT)sel.tier=maxT;
  openArmy.sel=sel;
  const cap=armyCap();
  const over=armyTotal()>cap;
  const free=Math.max(0,cap-armyTotal());
  const c=unitCost(sel.type,sel.tier);
  const affordMax=Math.max(1,Math.min(free,batchCap(),...Object.keys(c).map(k=>Math.floor(S.res[k]/c[k]))));
  if(sel.qty>affordMax)sel.qty=affordMax;
  let html='';
  html+='<div class="armywrap">';
  /* ===== العمود الأول: النوع والرتبة ===== */
  html+='<div class="armycol">';
  html+='<div class="tgrid">';
  TROOPK.forEach(t=>{
    html+='<button class="tab'+(sel.type===t?' on':'')+'" data-tt="'+t+'">'+troopIcon(t)+'<span>'+TROOP[t].ar+'</span></button>';
  });
  html+='</div>';
  html+='<div class="tiny lbl">الرتبة</div>';
  html+='<div class="row wrap" style="gap:5px">';
  for(let i=1;i<=5;i++){
    const locked=i>maxT;
    html+='<button class="tab'+(sel.tier===i?' on':'')+'" data-ti="'+i+'" style="min-width:38px;padding:0 8px;'+(locked?'opacity:.9':'')+'">'+ar(i)+(locked?icon('lock','sic'):'')+'</button>';
  }
  html+='</div>';
  html+='<div class="uinfo"><div class="udesc">قوي ضد <b class="gold">'+(TROOP[sel.type].beats==='wall'?'السور':TROOP[TROOP[sel.type].beats].ar)+'</b> · ضعيف أمام <b class="gold">'+beatenBy(sel.type)+'</b> · أحسن أرض <b class="gold">'+TROOP_INFO[sel.type].terr+'</b></div></div>';
  html+='<div class="statrow">'+
    '<span>قوة <b class="gold">'+fmt(TROOP[sel.type].atk*TIERM[sel.tier-1])+'</b></span>'+
    '<span>صحة <b class="gold">'+fmt(TROOP[sel.type].hp*TIERM[sel.tier-1])+'</b></span>'+
    '<span>سرعة <b class="gold">'+ar(TROOP[sel.type].speed)+'</b></span>'+
    '<span>حمولة <b class="gold">'+ar(TROOP[sel.type].load)+'</b></span></div>';
  html+='</div>';
  /* ===== العمود الثاني: الكمية والتدريب ===== */
  html+='<div class="armycol">';
  if(sel.qty>affordMax)sel.qty=Math.max(1,affordMax);
  /* الكمية والزراير في سطر واحد — على ٦٤٠×٣٦٠ السطرين الزايدين كانوا بيدفعوا زرار التدريب تحت الشريط */
  html+='<div class="row" style="gap:5px;align-items:center"><span class="tiny lbl" style="margin:0;flex:none">الكمية</span>'+
    '<b class="bignum" style="flex:none">'+fmt(sel.qty)+'</b><span class="sp"></span>'+
    '<button class="btn sm ghost" data-q="-10" style="flex:0 0 auto;padding:0 9px">−10</button>'+
    '<button class="btn sm ghost" data-q="10" style="flex:0 0 auto;padding:0 9px">+10</button>'+
    '<button class="btn sm ghost" data-q="max" style="flex:0 0 auto;padding:0 9px">أقصى</button></div>';
  html+='<input id="qty" type="range" min="1" max="'+affordMax+'" value="'+sel.qty+'" dir="ltr" class="rng">';
  /* التكاليف والوقت في سطر واحد — على ٦٤٠×٣٦٠ السطرين كانوا بيدفعوا الزرار يغطي الشريط */
  html+='<div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;margin-top:2px">'+
    Object.keys(c).map(k=>'<span class="cost'+(S.res[k]<c[k]*sel.qty?' no':'')+'">'+icon(k,'ric')+fmt(c[k]*sel.qty)+'</span>').join('')+
    '<span class="sp"></span>'+
    '<span class="tiny nowrap">'+icon('hourglass','sic')+' '+fmtT(trainTimePerUnit(sel.type,sel.tier)*sel.qty)+'</span></div>';
  const noRoom=(free<=0);
  html+='<button class="btn '+(noRoom?'locked':'green')+' block" id="doTrain" '+((S.tq||noRoom)?'disabled':'')+'>'+
    icon(noRoom?'lock':'sword','sic')+' '+(S.tq?'الطابور مشغول':noRoom?'السعة ممتلئة: طور الثكنات':'درب '+fmt(sel.qty)+' '+TROOP[sel.type].ar)+'</button>';
  html+='</div>';
  /* ===== شريط جيشك ===== */
  html+='<div class="armystrip">';
  html+='<div class="armyhead"><b>جيشك</b><span class="tiny nowrap">قوة <b class="gold">'+fmt(armyPower())+'</b></span></div>';
  html+='<div class="acells">';
  TROOPK.forEach(t=>{
    const tot=armyCount(t);
    html+='<div class="acell">'+troopIcon(t)+'<span class="anm">'+TROOP[t].ar+'</span><b class="gold">'+fmt(tot)+'</b></div>';
  });
  html+='</div>';
  const pct=Math.min(100,Math.round(armyTotal()/cap*100));
  const full=(over||free<=0);
  html+='<div class="capwrap'+(full?' full':'')+'"><div class="capline"><span class="tiny">السعة</span>'+
    '<b class="gold" dir="ltr">'+fmt(armyTotal())+' / '+fmt(cap)+'</b><span class="tiny">'+ar(pct)+'٪</span>'+
    (full?'<button class="btn sm ghost mini" id="goBarracks">'+icon('hammer','sic')+' رقي</button>':'')+'</div>'+
    '<div class="bar capbar"><i style="width:'+pct+'%"></i></div></div>';
  html+='</div>';
  /* ===== أفضل تشكيل + سجل آخر تدريب — بيملأوا الفراغ بمحتوى حقيقي ===== */
  html+='<div class="armyfoot">'+armyPresetsHTML(sel,maxT,affordMax,free)+armyLogHTML()+'</div>';
  html+='</div>';
  renderView(html,openArmy);
  const sh=Q('#view');
  QA('[data-tt]',sh).forEach(b=>b.onclick=()=>{sel.type=b.dataset.tt;sel.qty=10;openArmy();});
  QA('[data-ti]',sh).forEach(b=>b.onclick=()=>{const i=+b.dataset.ti;if(i>maxTier()){toast('افتحه بترقية الأكاديمية','bad');return;}sel.tier=i;openArmy();});
  const rg=Q('#qty',sh);
  if(rg)rg.oninput=()=>{sel.qty=+rg.value;const b=Q('#doTrain',sh);if(b)b.innerHTML=icon('sword','sic')+' درب '+fmt(sel.qty)+' '+TROOP[sel.type].ar;};
  QA('[data-q]',sh).forEach(b=>b.onclick=()=>{
    const v=b.dataset.q;
    if(v==='max')sel.qty=affordMax;
    else sel.qty=clamp(sel.qty+parseInt(v,10),1,affordMax);
    openArmy();
  });
  QA('[data-ps]',sh).forEach(b=>b.onclick=()=>{
    const k=b.dataset.ps,p=armyPreset(k);
    if(!p)return;
    if(p.qty<1){toast('مفيش سعة أو موارد للتشكيل ده','bad');return;}
    sel.type=p.type;sel.tier=Math.min(maxT,p.tier);sel.qty=p.qty;openArmy();
    toast('التشكيل جاهز: '+fmt(p.qty)+' '+TROOP[p.type].ar+' — اضغط درب','good');
  });
  const gb=Q('#goBarracks');
  if(gb)gb.onclick=()=>{if(typeof openBuilding==='function')openBuilding('barracks');};
  const dt=Q('#doTrain',sh);
  if(dt)dt.onclick=()=>{trainTroops(sel.type,sel.tier,sel.qty);openArmy();};
}
function trainTroops(type,tier,qty){
  /* حارس: المستوى لازم 1..5 — قيمة غلط كانت بتخلي التكلفة NaN وتفسد الموارد */
  tier=Math.max(1,Math.min(5,Math.round(Number(tier)||1)));
  qty=Math.max(0,Math.round(Number(qty)||0));
  if(S.tq){toast('طابور التدريب مشغول','bad');return false;}
  if(qty<1)return false;
  const c=unitCost(type,tier),tot={};
  for(const k in c)tot[k]=c[k]*qty;
  if(!canPay(tot)){toast('موارد غير كافية','bad');return false;}
  if(armyTotal()+qty>armyCap()){toast('حد الجيش '+fmt(armyCap()),'bad');return false;}
  pay(tot);
  const manorB=1+0.05*(S.bld.manor||0);
  const dur=Math.max(2,Math.round(trainTimePerUnit(type,tier)*qty/manorB*(S.doc==='war'?0.8:1)));
  S.tq={type:type,tier:tier,n:qty,start:now(),dur:dur};
  /* سجل آخر التدريبات — بيتعرض في شاشة الجيش */
  S.trlog=(S.trlog||[]).filter(Boolean).slice(0,4);
  S.trlog.unshift({t:type,lv:tier,n:qty,at:now(),dur:dur,done:false});
  if(typeof sfx==='function')sfx('train');
  vib(10);
  save();renderAll();toast('بدأ تدريب '+ar(qty)+' '+TROOP[type].ar);
  return true;
}

/* ===== الجيران ===== */
function openNeighbors(){
  let html='<div class="vhead">'+backBtn()+'<h2>الجيران</h2><span class="sp"></span><span class="chip">'+ar(S.stats.wins)+' انتصار</span></div>';
  html+='<div class="muted" style="margin-bottom:6px">اغزُ قلعة جار، خد غنيمته، وارجع طوّر بيها. النوع والتشكيل بيفرقوا أكتر من العدد.</div>';
  const rvId=(S.revenge&&S.revenge.id!=null&&S.nb[S.revenge.id])?S.revenge.id:null;
  const rvNb=(rvId!=null)?S.nb[rvId]:null;
  if(rvNb){
    html+='<div class="card" style="margin-bottom:7px;border-color:#b3261e88;background:linear-gradient(180deg,rgba(140,30,20,.20),rgba(140,30,20,.04))">'+
      '<div class="row" style="gap:6px">'+icon('swords','sic')+'<b style="font-size:11.5px">عندك انتقام</b><span class="sp"></span><span class="tiny">'+rvNb.name+'</span></div>'+
      '<div class="tiny" style="margin-top:3px;line-height:1.6;white-space:normal;overflow:visible">'+rvNb.name+' هجم عليك — قوته '+fmtFull(rvNb.might)+' وقوتك '+fmtFull(armyPower())+' · غنيمتك منه ×1.5</div>'+
      '<button class="btn sm red" style="margin-top:6px" id="rvGo">اهجم عليه وخد حقك</button></div>';
  }
  S.nb.forEach(n=>{
    const pct=Math.round(n.might/Math.max(1,armyPower())*100);
    const tone=pct>135?'r':pct>85?'':'g';
    const isRv=(n.id===rvId);
    html+='<div class="nbcard" style="'+(isRv?'border-color:#b3261e99;box-shadow:0 0 0 1px #b3261e55 inset':'')+'"><div class="nbthumb">'+bldThumb('castle',Math.min(25,Math.max(1,n.lv)),10,(n.id%5)+1)+'</div>'+
      '<div class="nbhead"><div class="row" style="gap:5px"><b style="font-size:11.5px">'+n.name+'</b>'+
      (isRv?'<span class="chip r" style="font-size:11px">انتقام</span>':'')+
      (n.arch?'<span class="chip" style="font-size:11px">'+n.arch+'</span>':'')+
      '<span class="chip '+tone+'" style="font-size:11px">قلعة '+ar(n.lv)+'</span></div></div>'+
      '<div class="nbstats">قوة <b>'+fmtFull(n.might)+'</b> · سور <b>'+fmtFull(n.wallHp)+'</b> · فخاخ <b>'+ar(n.traps)+'</b>'+
      (n.scouted?'<br><span class="gold">غنيمة '+fmtFull(n.loot.food+n.loot.wood+n.loot.stone+n.loot.ore+n.loot.gold)+'</span>':'')+'</div>'+
      '<div class="nbbtns"><button class="btn sm ghost" data-scout="'+n.id+'">كشف</button><button class="btn sm" data-atk="'+n.id+'">هجوم</button></div></div>';
  });
  renderView(html);
  const sh=Q('#view');
  QA('[data-scout]',sh).forEach(b=>b.onclick=()=>{scout(+b.dataset.scout);openNeighbors();});
  QA('[data-atk]',sh).forEach(b=>b.onclick=()=>openBattlePrep(+b.dataset.atk));
  const rg=Q('#rvGo');
  if(rg)rg.onclick=()=>openBattlePrep(rvId);
}
function scout(id){
  const n=S.nb[id];
  if(S.res.gold<200){toast('ذهب غير كافي','bad');return;}
  S.res.gold-=200;n.scouted=true;save();renderAll();toast('تقرير كشف: '+n.name,'good');
}

/* ===== تجهيز المعركة ===== */
const FORMS=[
  {id:'inf_ph',ar:'صف المشاة',lead:'inf',bonus:'inf'},
  {id:'rng_ph',ar:'صف الرماة',lead:'rng',bonus:'rng'},
  {id:'cav_ph',ar:'صف الفرسان',lead:'cav',bonus:'cav'},
  {id:'inf_wg',ar:'إسفين المشاة',lead:'inf',bonus:'rng'},
  {id:'rng_wg',ar:'إسفين الرماة',lead:'rng',bonus:'cav'},
  {id:'cav_wg',ar:'إسفين الفرسان',lead:'cav',bonus:'inf'}
];
function openBattlePrep(id){
  const n=S.nb[id];
  if(armyTotal()<5){toast('درّب جنود الأول','bad');return;}
  const form=openBattlePrep.form||FORMS[0].id;
  openBattlePrep.form=form;
  const hero=S.heroes&&S.heroes[S.team[0]];
  let html='<div class="vhead">'+backBtn()+'<h2>هجوم على '+n.name+'</h2></div>';
  html+='<div class="card" style="margin-top:7px"><b>التشكيل</b><div class="grid3" style="margin-top:6px">';
  FORMS.forEach(f=>{
    html+='<button class="tab'+(form===f.id?' on':'')+'" data-f="'+f.id+'" style="text-align:center">'+f.ar+'<div class="tiny" style="margin-top:2px">'+TROOP[f.bonus].ar+'</div></button>';
  });
  html+='</div></div>';
  html+='<div class="card gold"><div class="row"><span class="chip">قوة جارك</span><span class="sp"></span><b class="gold">'+fmt(n.might)+'</b></div>'+
    '<div class="row" style="margin-top:5px"><span class="chip">قوتك</span><span class="sp"></span><b>'+fmt(armyPower())+'</b></div>'+
    '<div class="tiny" style="margin-top:5px">جيشك: '+TROOPK.map(t=>armyCount(t)?(TROOP[t].ar+' '+fmt(armyCount(t))):'').filter(Boolean).join(' · ')+'</div></div>';
  if(hero)html+='<div class="card" style="margin-top:7px"><div class="row">'+icon('hero','sic')+'<b>'+((typeof HERO_DEFS!=='undefined'&&HERO_DEFS[hero.id]&&HERO_DEFS[hero.id].name)||'بطل')+'</b><span class="sp"></span><span class="tiny">يقود الجيش +'+ar(5+hero.rank*3)+'% هجوم</span></div></div>';
  html+='<button class="btn block" style="margin-top:10px" id="go">ابدأ المعركة</button>';
  renderView(html);
  Q('#view').classList.add('prep');
  QA('[data-f]').forEach(b=>b.onclick=()=>{openBattlePrep.form=b.dataset.f;openBattlePrep(id);});
  Q('#go').onclick=()=>startBattle(n,form);
}

/* ===== محرك المعركة ===== */
function sideFromArmy(troops){
  const sq=[];
  TROOPK.forEach(t=>{
    let total=0,hp=0,atk=0;
    for(let i=0;i<5;i++){
      const n=troops[t][i]||0;
      if(!n)continue;
      total+=n;hp+=n*TROOP[t].hp*TIERM[i];atk+=n*TROOP[t].atk*TIERM[i];
    }
    if(!total)return;
    const per=total;
    for(let s=0;s<1;s++){
      const n=Math.min(per,total-s*per);
      if(n<=0)break;
      let tier=1;for(let i=0;i<5;i++){if((troops[t][i]||0)>0)tier=i+1;}
      sq.push({type:t,n:n,nMax:n,hp:hp*(n/total),hpMax:hp*(n/total),atk:atk*(n/total),x:0,y:0,timer:0,tier:tier,atkT:0,seed:(sq.length*37)%11});
    }
  });
  return sq;
}
function enemyArmy(n){
  const t={inf:[0,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
  // الحامية بتتولّد من نفس رقم القوة اللي اللاعب بيقراه — مش من المستوى لوحده
  const power=Math.max(200,Math.round(n.might||n.power||600));
  const tier=n.lv>=18?4:n.lv>=12?3:n.lv>=6?2:1;
  const AVG=116, tm=TIERM[tier-1];
  const total=Math.max(4,Math.round(power/(AVG*tm)));
  const mix=[0.4,0.3,0.2,0.1];
  TROOPK.forEach((k,i)=>{t[k][tier-1]=Math.max(1,Math.round(total*mix[i]));});
  return t;
}

/* ===== محاكاة صامتة: نفس حساب المعركة بالظبط بدون رسم ===== */
const SK_EF={inf:0.05,rng:0.09,cav:0.07,sie:0.11};
const SK_NM={inf:'صرخة الحرب',rng:'وابل السهام',cav:'اندفاع الفرسان',sie:'هزة الأرض'};
function battleSetup(n,formId){
  const atk=sideFromArmy(S.army);
  const def=sideFromArmy(enemyArmy(n));
  const form=FORMS.find(f=>f.id===formId)||FORMS[0];
  atk.forEach(s=>{if(s.type===form.bonus)s.atk*=1.18;});
  const hero=(S.heroes&&S.team&&S.team.length)?S.heroes[S.team[0]]:null;
  const heroBonus=hero?(1+(5+hero.rank*3)/100):1;
  atk.forEach(s=>s.atk*=heroBonus);
  const wallFactor=1+(n.wallHp||0)/20000;
  def.forEach(s=>s.atk*=wallFactor);
  if(n.terrain==='forest')def.filter(s=>s.type==='rng').forEach(s=>s.atk*=1.2);
  if(n.terrain==='castle')def.forEach(s=>s.atk*=1.15);
  if(n.terrain==='mine')atk.filter(s=>s.type==='sie').forEach(s=>s.atk*=1.15);
  if(n.terrain==='monster')def.forEach(s=>s.atk*=1.1);
  const leadDef=hero?HERO_DEFS[hero.id]:null;
  const cls=(leadDef&&leadDef.cls)?leadDef.cls:'inf';
  return {atk:atk,def:def,form:form,skillPow:SK_EF[cls]||0.05,skillName:SK_NM[cls]||'صرخة الحرب'};
}
function capSquadsPure(arr,max){
  const a=arr.slice();
  while(a.length>max){
    a.sort((x,y)=>(x.n||0)-(y.n||0));
    const small=a.shift(), next=a.shift();
    if(!next){a.unshift(small);break;}
    const big=(small.n||0)>=(next.n||0)?small:next, oth=(big===small)?next:small;
    big.n=(big.n||0)+(oth.n||0);
    big.hp=(big.hp||0)+(oth.hp||0);
    big.hpMax=(big.hpMax||0)+(oth.hpMax||0);
    a.push(big);
  }
  return a;
}
function layoutPure(arr,base,dir,yBase){
  const ORD=['cav','inf','rng','sie'], seen={};
  arr.forEach(s=>{
    const lane=Math.max(0,ORD.indexOf(s.type));
    const k=seen[s.type]=(seen[s.type]===undefined?0:seen[s.type]+1);
    s.lane=lane;s.sub=k;s.x=base;s.y=yBase+lane*0.196+k*0.010;s.goal=base+dir*0.15;
  });
}
function simBattle(atk0,def0,skillPow,dur){
  const cp=arr=>arr.map(s=>({type:s.type,n:s.n,hp:s.hp,hpMax:s.hpMax,atk:s.atk,x:0,y:0,timer:0,tier:s.tier||1,atkT:0}));
  const a=capSquadsPure(cp(atk0),3), d=capSquadsPure(cp(def0),3);
  layoutPure(a,0.19,1,0.335); layoutPure(d,0.81,-1,0.335);
  const DT=1/60, LIM=dur||40;
  const sum=arr=>arr.reduce((x,s)=>x+Math.max(0,s.hp),0);
  const aHpMax=a.reduce((x,s)=>x+s.hpMax,0);
  const dHpMax=d.reduce((x,s)=>x+s.hpMax,0);
  let t=0, skillT=0, aHp=sum(a), dHp=sum(d), attWins=null;
  while(t<LIM){
    t+=DT;
    const A=a.filter(x=>x.hp>0), D=d.filter(x=>x.hp>0);
    if(!A.length||!D.length)break;
    skillT+=DT;
    if(skillT>=9&&D.length){skillT=0;D.forEach(x=>{x.hp-=x.hpMax*skillPow;});}
    const fight=(s,foes,dir)=>{
      const target=foes.reduce((best,x)=>Math.abs(x.y-s.y)<Math.abs(best.y-s.y)?x:best,foes[0]);
      const need=(s.goal-s.x)*dir;
      if(need>0.002){s.x+=dir*Math.min(0.16*DT,need);return;}
      s.timer+=DT;
      if(s.timer>=2.6){
        s.timer=0;
        const counter=(TROOP[s.type].beats===target.type)?1.35:(TROOP[target.type].beats===s.type?0.78:1);
        target.hp-=s.atk*0.32*counter*(1-TROOP[target.type].def/(TROOP[target.type].def+220));
      }
    };
    A.forEach(s=>fight(s,D,1));
    D.forEach(s=>fight(s,A,-1));
    aHp=sum(a); dHp=sum(d);
    if(dHp<=0||aHp<=0)break;
    if(dHp<dHpMax*0.65){attWins=true;break;}
    if(aHp<aHpMax*0.65){attWins=false;break;}
  }
  const win=(attWins===null)?(aHp>0&&dHp<=0):(attWins&&aHp>0);
  return {win:win,aHp:aHp,dHp:dHp,aHpMax:aHpMax,dHpMax:dHpMax,t:t,a:a,d:d};
}
function previewOutcome(n,formId){
  const su=battleSetup(n,formId);
  const r=simBattle(su.atk,su.def,su.skillPow,40);
  const atkFinal=(r&&r.a&&r.a.length)?r.a:su.atk;
  const lost={inf:0,rng:0,cav:0,sie:0}; let total=0;
  TROOPK.forEach(t=>{
    const own=atkFinal.filter(x=>x.type===t);
    const alive=own.reduce((x,q)=>x+Math.max(0,q.hp),0);
    const max=own.reduce((x,q)=>x+q.hpMax,0);
    const ratio=max>0?alive/max:1;
    const frac=r.win?Math.max(0,1-ratio):Math.max(0.3,1-ratio);
    const dead=Math.round(armyCount(t)*frac);
    const save=Math.min(dead,Math.round(dead*0.25*Math.min(1,(S.bld.infirmary||0)/10)));
    lost[t]=dead-save; total+=dead-save;
  });
  let lootTotal=0; if(r.win&&n.loot)for(const k in n.loot)lootTotal+=Math.round(n.loot[k]*0.35);
  return {win:r.win,lost:lost,total:total,loot:lootTotal,dFrac:r.dHpMax?r.dHp/r.dHpMax:0,atk:su.atk};
}
function simWithArmy(nb,type,count,formId){
  const keep=JSON.parse(JSON.stringify(S.army));
  const z={inf:[0,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
  z[type||'inf'][0]=count;
  S.army=z;
  let pv=null;
  try{pv=previewOutcome(nb,formId||FORMS[0].id);}catch(e){pv=null;}
  S.army=keep;
  return pv;
}
function firstWinSize(nb,type,maxCount){
  const cap=Math.max(5,Math.min(maxCount||200,armyCap()));
  for(let n=5;n<=cap;n+=5){
    const pv=simWithArmy(nb,type||'inf',n);
    if(pv&&pv.win)return n;
  }
  return 0;
}
function startBattle(n,formId){
  if(typeof sfx==='function')sfx('battle');
  const su=battleSetup(n,formId);
  const atk=su.atk, def=su.def, form=su.form;
  const TER={forest:{n:'غابة',d:'الرماة +20٪'},castle:{n:'تحصينات',d:'الدفاع +15٪'},village:{n:'أرض مفتوحة',d:''},mine:{n:'أرض صخرية',d:'الحصار +15٪'},monster:{n:'عرين',d:'الوحوش +10٪'},neutral:{n:'أرض مفتوحة',d:''}};
  const terr=TER[n.terrain]||TER.neutral;
  if(n.terrain==='forest')def.filter(s=>s.type==='rng').forEach(s=>s.atk*=1.2);
  if(n.terrain==='castle')def.forEach(s=>s.atk*=1.15);
  if(n.terrain==='mine')atk.filter(s=>s.type==='sie').forEach(s=>s.atk*=1.15);
  if(n.terrain==='monster')def.forEach(s=>s.atk*=1.1);
  n.terr=terr;
  runBattle({atk:atk,def:def,nb:n,form:form,skillPow:su.skillPow,skillName:su.skillName});
}

/* أرض المعركة: طبقة تفاصيل بتترسم مرة واحدة في بداية المعركة
   (عشب + حصى + مسار ترابي + تظليل أطراف) — بعدها بتتلصق كصورة كل إطار */
function makeBattleGround(W,H,day){
  const dpr=Math.min(1.5,window.devicePixelRatio||1);
  const c=document.createElement('canvas');
  c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
  const g=c.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  let seed=7717;
  const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  const grass=day?['#4d6b31','#5d7d3a','#3f5a28','#6b8c45']:['#2a3d1c','#33481f','#22331a','#3b5226'];
  const gx0=W*0.02, gx1=W*0.98, gy0=H*0.30, gy1=H*0.98;
  /* مسار ترابي بين الجيشين */
  g.save();
  g.globalAlpha=.30;
  const path=(a,b,cx2,cy2,col)=>{g.beginPath();g.moveTo(a,cy2);g.quadraticCurveTo(cx2,cy2-H*0.10,b,cy2);g.lineWidth=H*0.09;g.strokeStyle=col;g.stroke();};
  path(W*0.10,W*0.95,W*0.55,H*0.80,'#7b6340');
  g.globalAlpha=.18;path(W*0.18,W*0.90,W*0.55,H*0.80,'#a58a5c');
  g.restore();
  /* عشب */
  for(let i=0;i<300;i++){
    const x=gx0+rnd()*(gx1-gx0), y=gy0+rnd()*(gy1-gy0);
    const h=1.6+rnd()*4.4, lean=(rnd()-.5)*2.6;
    g.strokeStyle=grass[(rnd()*grass.length)|0];
    g.globalAlpha=.35+rnd()*.45;
    g.lineWidth=.9+rnd()*1.1;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+lean,y-h);g.stroke();
  }
  /* حصى */
  g.globalAlpha=1;
  for(let i=0;i<90;i++){
    const x=gx0+rnd()*(gx1-gx0), y=gy0+rnd()*(gy1-gy0), r=.7+rnd()*2.1;
    g.fillStyle=day?'rgba(150,146,132,.55)':'rgba(120,118,104,.42)';
    g.beginPath();g.ellipse(x,y,r,r*.6,0,0,7);g.fill();
  }
  /* تظليل الأطراف عشان العين تروح على النص */
  const vg=g.createRadialGradient(W*0.5,H*0.62,H*0.18,W*0.5,H*0.62,H*0.78);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,day?'rgba(20,26,12,.42)':'rgba(0,0,0,.55)');
  g.fillStyle=vg;g.fillRect(0,0,W,H);
  return c;
}
function runBattle(cfg){
  const view=Q('#view');
  view.classList.remove('hidden');
  /* في المعركة الشرائط العليا والسفلية بتختفي — الساحة كلها للقتال */
  document.body.classList.add('battling');
  view.innerHTML='<div id="bat" style="position:absolute;inset:0;overflow:hidden">'+
    '<canvas id="bcv" style="position:absolute;inset:0;width:100%;height:100%"></canvas>'+
    '<div id="btop" style="position:absolute;top:6px;left:8px;right:8px;z-index:3"></div>'+
    '<div id="bbot" style="position:absolute;bottom:6px;left:8px;right:8px;z-index:3;display:flex;gap:6px"></div>'+
    '<div id="bres" class="hidden" style="position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:12px;background:#000000aa"></div>'+
    '</div>';
  const cvs=Q('#bcv');
  const _sum=q=>q.reduce((t,x)=>t+(x.n||0),0);
  const _sa=_sum(cfg.atk)||1,_sd=_sum(cfg.def)||1,_mx=Math.max(_sa,_sd);
  const cpS=arr=>arr.map(s=>Object.assign({},s));
  const st={a:cfg.atk,d:cfg.def,cfgA:cpS(cfg.atk),cfgD:cpS(cfg.def),t:0,dur:40,speed:1,done:false,nb:cfg.nb,form:cfg.form,floats:[],fx:[],shots:[],falls:[],shake:0,skillT:0,skillFlash:0,
    scale:{a:Math.max(2,Math.round(7*Math.sqrt(_sa/_mx))),b:Math.max(2,Math.round(7*Math.sqrt(_sd/_mx)))}};
  st.skillName=cfg.skillName||'صرخة الحرب';
  st.skillPow=(cfg.skillPow!==undefined)?cfg.skillPow:0.05;
  const ORD=['cav','inf','rng','sie'];
  function capSquads(arr,max){
    const a=arr.slice();
    while(a.length>max){
      a.sort((x,y)=>(x.n||0)-(y.n||0));
      const small=a.shift(), next=a.shift();
      if(!next){a.unshift(small);break;}
      const big=(small.n||0)>=(next.n||0)?small:next, oth=(big===small)?next:small;
      big.n=(big.n||0)+(oth.n||0);
      big.hp=(big.hp||0)+(oth.hp||0);
      big.hpMax=(big.hpMax||0)+(oth.hpMax||0);
      a.push(big);
    }
    return a;
  }
  st.a=capSquads(st.a,3); st.d=capSquads(st.d,3);
  const layout=(arr,base,dir,yBase)=>{
    const seen={};
    arr.forEach(s=>{
      const lane=Math.max(0,ORD.indexOf(s.type));
      const k=seen[s.type]=(seen[s.type]===undefined?0:seen[s.type]+1);
      s.lane=lane;s.sub=k;
      s.x=base;
      s.y=yBase+lane*0.196+k*0.010;
      s.goal=base+dir*0.11;
    });
  };
  layout(st.a,0.27,1,0.335);
  layout(st.d,0.73,-1,0.335);
  st.aHp=st.a.reduce((x,s)=>x+s.hpMax,0);st.dHp=st.d.reduce((x,s)=>x+s.hpMax,0);
  st.aHpMax=st.aHp;st.dHpMax=st.dHp;
  st.hpScale=Math.max(st.aHpMax,st.dHpMax)||1;
  st.a0=Math.max(1,armyPower());st.p0=Math.max(1,Math.round(st.nb.might||st.nb.power||1));st.pScale=Math.max(st.a0,st.p0);
  Q('#btop').innerHTML='<div class="bhud">'+
    '<div class="bteam a"><span class="btl">'+icon('swords','sic')+'قوة الجيش</span><b class="gold">'+fmtS(st.a0)+'</b>'+
      '<div class="bar g"><i id="ahp" style="width:'+Math.round((st.aHp/st.aHpMax)*(st.a0/st.pScale)*100)+'%"></i></div></div>'+
    '<div class="bvs">ضد</div>'+
    '<div class="bteam d"><span class="btl">'+icon('shield','sic')+'قوة الحامية</span><b class="gold">'+fmtS(st.p0)+'</b>'+
      '<div class="bar r"><i id="dhp" style="width:'+Math.round((st.dHp/st.dHpMax)*(st.p0/st.pScale)*100)+'%"></i></div></div>'+
    '<div class="bmeta">'+
      (st.nb.terr?'<span class="chip">'+icon('terrain','sic')+st.nb.terr.n+(st.nb.terr.d?' · '+st.nb.terr.d:'')+'</span>':'')+
      '<span class="chip gold" id="bskill">'+icon('flame','sic')+st.skillName+'</span>'+
    '</div>'+
  '</div>';
  /* الأزرار تحت الساحة (مش فوق): العناوين والـHP لوحدهم على حرف الساحة */
  if(!(S.seen&&S.seen.battleTip)){
    S.seen=S.seen||{};S.seen.battleTip=1;save();
    Q('#bbot').innerHTML='<div class="btip">'+icon('skip','sic')+'<span>اضغط «تخطي» عشان تشوف النتيجة على طول</span></div>';
  }
  Q('#bbot').innerHTML+='<div class="bacts">'+
      '<button class="btn sm ghost" id="bspd">'+icon('speed','sic')+'<span>سرعة 1×</span></button>'+
      '<button class="btn sm ghost" id="bskip">'+icon('skip','sic')+' تخطي</button>'+
    '</div>';
  let speed=1;
  const SPD=['سرعة 1×','سرعة 2×','سرعة 4×'];
  Q('#bspd').onclick=()=>{speed=speed===1?2:speed===2?4:1;const sp=Q('#bspd').querySelector('span');if(sp)sp.textContent=SPD[speed===1?0:speed===2?1:2];};
  Q('#bskip').onclick=()=>{let g=0;while(!st.done&&st.t<st.dur&&g<4000){step(1/60);g++;}if(!st.done){st.t=st.dur;step(1/60);}};

  function resize(){
    const r=view.getBoundingClientRect();
    /* 1.5x كفاية للوضوح وعلى الأجهزة الضعيفة بيوفر نصّ الشغل في الرسم */
    const dpr=Math.min(1.5,window.devicePixelRatio||1);
    cvs.width=Math.round(r.width*dpr);cvs.height=Math.round(r.height*dpr);
    st.W=r.width;st.H=r.height;st.dpr=dpr;
  }
  resize();
  window.addEventListener('resize',resize);

  const ctx=cvs.getContext('2d');
  let last=performance.now(),raf=0,TT=0;
  function pose(s){
    if(s.atkT>0.62)return 1;
    if(s.atkT>0.12)return 2;
    return 0;
  }
  function drawSquad(s,team,dir){
    const W=st.W,H=st.H;
    const px=s.x*W, py=(s.y)*H;
    const n=Math.max(1,Math.ceil(s.n));
    const scale=(st.scale&&st.scale[team])||8;
    const full=Math.max(1,Math.min(scale,Math.ceil(n)));
    const hpF=clamp(s.hp/s.hpMax,0,1);
    const shown=Math.max(1,Math.min(full,Math.max(1,Math.round(full*hpF))));
    const prevShown=(s.lastShown===undefined)?shown:s.lastShown;
    if(shown<prevShown){
      const lost=prevShown-shown;
      for(let k2=0;k2<lost&&k2<3;k2++)st.falls.push({team:team,type:s.type,tier:s.tier,dir:dir,t:0,
        dur:0.58+Math.random()*0.22,ox:(Math.random()-.5)*0.045,oy:(Math.random()-.5)*0.05,sx:s.x,sy:s.y});
    }
    s.lastShown=shown;
    if(st.falls.length>26)st.falls.splice(0,st.falls.length-26);
    const cols=Math.min(8,shown);
    const rows=Math.ceil(shown/cols);
    const persp=0.92+clamp(s.y,0,1)*0.20;
    const sp=clamp(H*0.175,19,38)*persp*(1+(s.tier-1)*0.03);   /* وحدات 38–42px على ارتفاع 360 */
    const spr=warSprite(team,s.type,s.tier,pose(s));
    const rgap=(s.type==='cav')?sp*1.12:sp*0.66;
    const xgap=(s.type==='cav')?sp*1.34:(s.type==='sie')?sp*1.55:sp*1.15;
    for(let i=0;i<rows;i++){
      for(let j=0;j<cols;j++){
        if(i*cols+j>=shown)continue;
        const bx=px+(j-(cols-1)/2)*xgap*dir;
        const by=py+(i-(rows-1)/2)*rgap;
        const bob=Math.sin(TT*4.2+s.seed+i*1.7+j*0.9)*0.6;
        const ts=((s.type==='cav')?1.10:(s.type==='sie')?1.05:1)*0.80;
        const w=sp*1.42*ts,h=sp*1.78*ts;
        /* ظل تلامس تحت الوحدة عشان تقف على الأرض مش تطفو */
        const sy=by;
        const sg=ctx.createRadialGradient(bx,sy,0,bx,sy,w*0.58);
        sg.addColorStop(0,'rgba(6,10,4,.52)');sg.addColorStop(.55,'rgba(6,10,4,.24)');sg.addColorStop(1,'rgba(6,10,4,0)');
        ctx.save();
        ctx.translate(bx,sy);ctx.scale(1,0.34);ctx.translate(-bx,-sy);
        ctx.fillStyle=sg;ctx.beginPath();ctx.arc(bx,sy,w*0.58,0,7);ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.translate(bx,by+bob);
        if(dir<0)ctx.scale(-1,1);
        /* حدّ ظل خفيف يفصل الوحدة عن الأرض */
        ctx.shadowColor='rgba(4,7,3,.55)';ctx.shadowBlur=2;ctx.shadowOffsetY=1.4;
        ctx.drawImage(spr,-w/2,-h,w,h);
        ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
        ctx.restore();
      }
    }
    const ban=warBanner(team);
    const bxp=px-(cols/2+0.30)*sp*1.15*dir, byp=py-sp*0.30;
    ctx.save();ctx.translate(bxp,byp);
    if(dir<0)ctx.scale(-1,1);
    ctx.globalAlpha=.9;
    ctx.drawImage(ban,-sp*0.55,-sp*2.0,sp*1.15,sp*2.4);
    ctx.restore();ctx.globalAlpha=1;
    if(s.sub===0){
      const bw=Math.max(22,cols*sp*1.02);
      const by2=py+((rows-1)/2)*rgap+sp*0.16;
      st.bars.push({x:px-bw/2,y:by2,w:bw,f:clamp(s.hp/s.hpMax,0,1),dir:dir});
    }
  }
  function draw(){
    const W=st.W,H=st.H;
    ctx.setTransform(st.dpr,0,0,st.dpr,0,0);
    ctx.save();
    if(st.shake>0.05){ctx.translate((Math.random()-.5)*st.shake,(Math.random()-.5)*st.shake);}
    const _day=(document.documentElement.getAttribute('data-theme')==='day');
    warBg(ctx,W,H,TT,_day?'#8ea6c2':'#221c33',_day?'#46562c':'#151c0f');
    const gkey=Math.round(W)+'x'+Math.round(H)+(_day?'d':'n');
    if(!st.ground||st.gkey!==gkey){st.ground=makeBattleGround(W,H,_day);st.gkey=gkey;}
    if(st.ground)ctx.drawImage(st.ground,0,0,W,H);
    /* الحصن البعيد: أصغر وأغمق ومدفون في الضباب
       الفلتر (blur) بيتحسب مرة واحدة على كانفس مخزّن — فلتر كل إطار كان بيهبد الـfps */
    const keep=LK('keep');
    const kkey='keep'+Math.round(W)+'x'+Math.round(H)+(_day?'d':'n')+(keep?('_'+keep.s+'_'+keep.b+'_'+keep.blur+'_'+keep.a):'');
    if(!st.keepCv||st.kkeep!==kkey){
      const kc=document.createElement('canvas');
      kc.width=Math.max(2,Math.round(W));kc.height=Math.max(2,Math.round(H));
      const kg=kc.getContext('2d');
      kg.save();
      kg.translate(W*0.5,H*0.335);kg.scale(0.56,0.56);kg.translate(-W*0.5,-H*0.42);
      if(keep)kg.filter=`saturate(${keep.s}) brightness(${Math.min(0.5,keep.b)}) contrast(.95) blur(${keep.blur}px)`;
      kg.globalAlpha=1;
      warCastle(kg,W,H,'b');
      /* تلوين غامق على بكسلات الحصن نفسه: silhouette بعيد بدل مستطيل فاتح */
      kg.globalCompositeOperation='source-atop';
      kg.fillStyle=keep?('rgba(18,15,11,'+(0.55*keep.a).toFixed(2)+')'):'rgba(18,15,11,.5)';
      kg.fillRect(0,0,kc.width,kc.height);
      kg.globalCompositeOperation='source-over';
      kg.restore();
      st.keepCv=kc;st.kkeep=kkey;
    }
    ctx.drawImage(st.keepCv,0,0,W,H);
    /* غلالة جوّ على الحصن عشان يغرق في البُعد بدل ما يبقى أسطع حاجة في النص */
    {const hz2=ctx.createLinearGradient(0,H*0.28,0,H*0.52);
     const fog=LK('haze')||{col:'236,206,166',a:.34};
     hz2.addColorStop(0,`rgba(${fog.col},0)`);hz2.addColorStop(.48,`rgba(${fog.col},${fog.a})`);hz2.addColorStop(1,`rgba(${fog.col},0)`);
     ctx.fillStyle=hz2;ctx.fillRect(0,H*0.28,W,H*0.24);}
    /* الجنود اللي بيموتوا: يقعوا ويتلاشوا بدل ما يختفوا فجأة */
    st.falls.forEach(f=>{
      const k=clamp(f.t/f.dur,0,1);
      const fx2=(f.sx+f.ox)*W, fy2=(f.sy+f.oy)*H;
      const persp=0.92+clamp(f.sy+f.oy,0,1)*0.20;
      const sp2=clamp(H*0.175,19,38)*persp*(1+((f.tier||1)-1)*0.03);
      const ts2=((f.type==='cav')?1.10:(f.type==='sie')?1.05:1)*0.80;
      const w2=sp2*1.42*ts2, h2=sp2*1.78*ts2;
      const spr2=warSprite(f.team,f.type,f.tier||1,0);
      ctx.save();
      ctx.globalAlpha=Math.max(0,1-k*k*1.2);
      ctx.translate(fx2,fy2);
      if(f.dir<0)ctx.scale(-1,1);
      ctx.rotate(k*1.30);
      ctx.translate(0,k*sp2*0.06);
      ctx.drawImage(spr2,-w2/2,-h2*(1-k*0.12),w2,h2*(1-k*0.12));
      ctx.restore();
    });
    ctx.globalAlpha=1;
    const all=[];
    st.a.forEach(s=>{if(s.hp>0)all.push({s:s,team:'a',dir:1});else wipeFall(s,'a',1);});
    st.d.forEach(s=>{if(s.hp>0)all.push({s:s,team:'b',dir:-1});else wipeFall(s,'b',-1);});
    all.sort((p,q)=>p.s.y-q.s.y);
    st.bars=[];
    all.forEach(o=>drawSquad(o.s,o.team,o.dir));
    st.bars.forEach(b=>{
      /* شريط رفيع على مسار غامق بلون مخفّف — ما يتغطاش على الرسم */
      ctx.globalAlpha=.60;
      ctx.fillStyle='rgba(6,9,5,.92)';ctx.fillRect(b.x-1,b.y-1,b.w+2,4.4);
      ctx.globalAlpha=.95;
      ctx.fillStyle=b.dir>0?'#8fb072':'#bd7f6b';
      ctx.fillRect(b.x,b.y,b.w*b.f,2.4);
      ctx.globalAlpha=1;
    });
    // مقذوفات
    st.shots.forEach(sh=>{
      const k=clamp(sh.t/sh.dur,0,1);
      const x=sh.x0+(sh.x1-sh.x0)*k, y=sh.y0+(sh.y1-sh.y0)*k-(sh.arc?Math.sin(k*Math.PI)*sh.arc:0);
      if(sh.kind==='arrow'){
        ctx.strokeStyle='rgba(230,220,190,.9)';ctx.lineWidth=1.4;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-(sh.x1-sh.x0)*0.06,y-(sh.y1-sh.y0)*0.06+3);ctx.stroke();
      }else{
        ctx.fillStyle='#6d7176';ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fill();
        ctx.fillStyle='rgba(255,200,120,.25)';ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();
      }
    });
    // جزيئات
    st.fx.forEach(f=>{
      ctx.globalAlpha=clamp(f.life/f.max,0,1);
      ctx.fillStyle=f.col;
      if(f.kind==='spark'){ctx.fillRect(f.x,f.y,f.r,f.r);}
      else{ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,7);ctx.fill();}
      ctx.globalAlpha=1;
    });
    st.floats.forEach(f=>{
      const a=clamp(f.life,0,1);
      ctx.globalAlpha=a;
      ctx.font='bold 15px Tahoma';ctx.textAlign='center';
      const tw=ctx.measureText(f.txt).width+10;
      ctx.fillStyle='rgba(8,5,2,.78)';
      const rx=f.x*W-tw/2, ry=f.y*H-14;
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(rx,ry,tw,18,7);else ctx.rect(rx,ry,tw,18);
      ctx.fill();
      ctx.strokeStyle=f.col+'66';ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle=f.col;ctx.fillText(f.txt,f.x*W,f.y*H);
      ctx.globalAlpha=1;
    });
    ctx.restore();
  }

  function wipeFall(s,team,dir){
    const k=Math.max(0,Math.min(5,s.lastShown||0));
    for(let i=0;i<k;i++)st.falls.push({team:team,type:s.type,tier:s.tier,dir:dir,t:0,
      dur:0.60+Math.random()*0.24,ox:(Math.random()-.5)*0.055,oy:(Math.random()-.5)*0.06,sx:s.x,sy:s.y});
    s.lastShown=0;
    if(st.falls.length>26)st.falls.splice(0,st.falls.length-26);
  }
  function burst(x,y,n,col,kind,spd){
    for(let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2, v=(0.4+Math.random())*(spd||90);
      st.fx.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:0.55,max:0.55,r:kind==='spark'?1.8:1.6+Math.random()*1.8,col:col,kind:kind});
    }
  }
  function step(dt){
    if(st.done)return;
    st.t+=dt;
    st.shake=Math.max(0,st.shake-dt*26);
    st.fx.forEach(f=>{f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt;f.life-=dt;});
    st.fx=st.fx.filter(f=>f.life>0);
    st.falls.forEach(f=>f.t+=dt);
    st.falls=st.falls.filter(f=>f.t<f.dur);
    st.shots.forEach(s=>s.t+=dt);
    st.shots=st.shots.filter(s=>s.t<s.dur);
    st.a.forEach(s=>{if(s.atkT>0)s.atkT=Math.max(0,s.atkT-dt*1.9);});
    st.d.forEach(s=>{if(s.atkT>0)s.atkT=Math.max(0,s.atkT-dt*1.9);});
    const A=st.a.filter(x=>x.hp>0),D=st.d.filter(x=>x.hp>0);
    if(!A.length||!D.length||st.t>=st.dur){finish();return;}
    // مهارة البطل كل 9 ثواني
    st.skillFlash=Math.max(0,st.skillFlash-dt);
    st.skillT+=dt;
    if(st.skillT>=9&&D.length){
      st.skillT=0;st.skillFlash=1.6;st.shake=5;
      D.forEach(t=>{
        t.hp-=t.hpMax*st.skillPow;
        const tx=t.x*st.W,ty=(0.235+t.y*0.72)*st.H-12;
        burst(tx,ty,7,'#ffd27a','spark',150);
      });
      const sk=Q('#bskill');
      if(sk){sk.textContent='مهارة البطل: '+st.skillName+'!';sk.classList.add('on');setTimeout(()=>sk.classList.remove('on'),1600);}
    }
    const W=st.W,H=st.H;
    const fight=(s,foes,dir,dt2)=>{
      const target=foes.reduce((best,x)=>Math.abs(x.y-s.y)<Math.abs(best.y-s.y)?x:best,foes[0]);
      const need=(s.goal-s.x)*dir;
      if(need>0.002){s.x+=dir*Math.min(0.16*dt2,need);}
      else{
        s.timer+=dt2;
        if(s.timer>=2.6){
          s.timer=0;s.atkT=1;
          const counter=(TROOP[s.type].beats===target.type)?1.35:(TROOP[target.type].beats===s.type?0.78:1);
          const dmg=s.atk*0.32*counter*(1-TROOP[target.type].def/(TROOP[target.type].def+220));
          target.hp-=dmg;
          const tx=target.x*W, ty=(0.17+target.y*0.80)*H-10;
          if(st.floats.length<8)st.floats.push({x:target.x+(Math.random()-.5)*0.025,y:target.y-0.06,txt:fmt(dmg),col:dir>0?'#ffe9a8':'#ffb0a0',life:0.9,max:0.9});
          if(s.type==='rng'){
            st.shots.push({x0:s.x*W,y0:(0.235+s.y*0.72)*H-16,x1:tx,y1:ty,t:0,dur:0.22,arc:H*0.05,kind:'arrow'});
          }else if(s.type==='sie'){
            st.shots.push({x0:s.x*W,y0:(0.235+s.y*0.72)*H-20,x1:tx,y1:ty,t:0,dur:0.5,arc:H*0.28,kind:'stone'});
            st.shake=6;
          }
          burst(tx,ty,6,'#b3261e','blood',80);
          burst(tx,ty,3,'#ffd27a','spark',120);
          if(target.hp<=0){burst(tx,ty,14,'#8e1a14','blood',130);burst(tx,ty,6,'#c9a15a','spark',160);}
        }
      }
    };
    A.forEach(s=>fight(s,D,1,dt));
    D.forEach(s=>fight(s,A,-1,dt));
    st.aHp=Math.max(0,A.reduce((x,s)=>x+Math.max(0,s.hp),0));
    st.dHp=Math.max(0,D.reduce((x,s)=>x+Math.max(0,s.hp),0));
    st.floats.forEach(f=>f.life-=dt*1.5);
    st.floats=st.floats.filter(f=>f.life>0);
  }
  let acc=0;
  function loop(ts){
    const dt=Math.min(0.05,(ts-last)/1000)*speed;
    last=ts;TT+=dt;
    acc+=dt;
    let guard=0;
    while(acc>=(1/60)&&guard<600&&!st.done){step(1/60);acc-=1/60;guard++;}
    if(acc>1)acc=0;
    draw();
    const a=Q('#ahp'),d=Q('#dhp');
    if(a)a.style.width=(clamp((st.aHp/st.aHpMax)*(st.a0/st.pScale),0,1)*100)+'%';
    if(d)d.style.width=(clamp((st.dHp/st.dHpMax)*(st.p0/st.pScale),0,1)*100)+'%';
    if(!st.done)raf=requestAnimationFrame(loop);
  }
  raf=requestAnimationFrame(loop);
  /* الأرضية صورة: أعِد الرسم حين تكتمل */
  (function(){const gi=new Image();gi.onload=()=>{try{draw();}catch(e){}};gi.src='img/map/battle.webp';})();

  function finish(){
    if(st.done)return;
    st.done=true;
    let res;
    try{
      const sim=simBattle(st.cfgA,st.cfgD,st.skillPow,40);
      const shim=Object.assign({},st,{a:sim.a,d:sim.d,aHp:sim.aHp,dHp:sim.dHp,aHpMax:sim.aHpMax,dHpMax:sim.dHpMax});
      res=resolveBattle(shim,sim.win);
    }catch(e){
      const win=st.aHp>0&&(st.dHp<=0||(st.dHp<st.dHpMax*0.65));
      res=resolveBattle(st,win);
    }
    setTimeout(()=>{cancelAnimationFrame(raf);draw();showBattleResult(res);},450);
  }
  window.__battleSkip=()=>{st.t=st.dur;step(0.016);};
}

function resolveBattle(st,win){
  const nb=st.nb;
  const lost={inf:0,rng:0,cav:0,sie:0};
  const ratios={};
  TROOPK.forEach(t=>{
    const own=st.a.filter(s=>s.type===t);
    const alive=own.reduce((x,s)=>x+Math.max(0,s.hp),0);
    const max=own.reduce((x,s)=>x+s.hpMax,0);
    ratios[t]=max>0?alive/max:1;
  });
  TROOPK.forEach(t=>{
    const total=armyCount(t);
    const frac=win?Math.max(0,1-(ratios[t]||1)):Math.max(0.3,1-(ratios[t]||1));
    const dead=Math.round(total*frac);
    lost[t]=dead;
    if(dead>0){
      const save=Math.min(dead,Math.round(dead*0.25*Math.min(1,(S.bld.infirmary||0)/10)));
      let rem=dead-save;
      for(let i=4;i>=0&&rem>0;i--){
        const take=Math.min(S.army[t][i],rem);
        S.army[t][i]-=take;rem-=take;
      }
    }
  });
  S.stats.battles++;
  let loot=null;
  let dropGear=null;
  let revBonus=false;
  let shave=0;
  if(win){
    S.stats.wins++;
    loot={};
    const boost=S.marchBoost?2:1;
    S.marchBoost=false;
    loot=lootGain(nb.loot,boost);
    /* انتقام: لما تكسب على الجار اللي غزا → غنيمة ×1.5 (بعد ما الغنيمة تتحسب) */
    if(S.revenge&&nb&&S.revenge.id===nb.id){
      revBonus=true;
      for(const k in loot)loot[k]=Math.round((loot[k]||0)*1.5);
      S.revenge=null;
      if(typeof toast==='function')toast('انتقمت — غنيمة ×1.5','good');
    }
    gainRes(loot);
    S.stats.loot+=Object.keys(loot).reduce((a,k)=>a+loot[k],0);
    /* الغنيمة اللي بتفرق فعلاً: أسرى وعمّال من القرية المكسورة بيقصّروا طابور البناء. */
    shave=shaveQueue(nb);
    nb.beaten=(nb.beaten||0)+1;
    nb.might=Math.round(nb.might*0.88);
    if(nb.spotId!==undefined&&typeof spotById==='function'){
      const sp=spotById(nb.spotId);
      if(sp){sp.taken=true;sp.power=Math.round(sp.power*0.5);sp.loot={food:0,wood:0,stone:0,ore:0,gold:0};}
    }
    addReport({type:'attack',win:true,nb:nb.name,loot:loot,lost:lost,t:now(),terr:(nb.terr||null),skill:(st.skillName||''),enemy:fmt(nb.might||0)});
    awardQuest('win');
    dropGear=gearDrop('battle');
    mailPush('battle','انتصار على '+nb.name,'كسّرت حامية '+nb.name+' وغنمت '+Object.keys(loot).map(k=>fmtFull(loot[k])+' '+RES[k].ar).join('، ')+'.',
      {gems:5});
    if(dropGear&&typeof toast==='function')toast('وقعت قطعة عتاد: '+GEAR_NAMES[dropGear.slot][dropGear.rar],'good');
  }else{
    addReport({type:'attack',win:false,nb:nb.name,loot:null,lost:lost,t:now(),terr:(nb.terr||null),skill:(st.skillName||''),enemy:fmt(nb.might||0)});
    mailPush('battle','خسارة قدام '+nb.name,'حامية '+nb.name+' صمدت. راجع تشكيلتك وأرض المعركة قبل الغزوة الجاية.');
  }
  if(typeof sfx==='function')sfx(win?'win':'lose');
  vib(win?[12,40,18]:[18,60,18]);
  save();
  return {win:win,loot:loot,lost:lost,nb:nb,a0:st.a0,p0:st.p0,revenge:revBonus,shave:shave,gear:dropGear,dFrac:(st.dHpMax?st.dHp/st.dHpMax:0)};
}

/* الحكم النصي بيتحسب من نفس الرقمين اللي على الشاشة، ومستحيل يقول «أعلى» والرقم أقل.
   الفوز/الخسارة جايين من محاكاة المعركة (تشكيل وأرض ومهارة) مش من مقارنة رقمين،
   فالجملة بتوصف الفرق العددي بس، والحكم في الهيدر. */
function verdictLine(a0,p0){
  a0=Math.max(1,Math.round(a0||1));p0=Math.max(1,Math.round(p0||1));
  const r=a0/p0;
  if(Math.abs(r-1)<0.01)return {dir:'eq',pct:0,txt:'قوة الجيش والحامية متساوية تقريبًا — الفرق بيحسمه التشكيل والأرض والمهارة.'};
  if(r>1){const p=Math.round((r-1)*100);return {dir:'up',pct:p,txt:'قوة الجيش أعلى من الحامية بـ'+ar(p)+'٪'};}
  const p=Math.round((1-r)*100);return {dir:'down',pct:p,txt:'قوة الجيش أقل من الحامية بـ'+ar(p)+'٪'};
}
/* النصيحة لازم تطابق الحالة: جيش أعلى وخسر ≠ «درّب جيش أكبر» */
function adviceLine(win,a0,p0){
  if(win)return 'التشكيل والأرض كسبوا المعركة.';
  if(Math.abs(a0/p0-1)<0.01)return 'القوتين متساويتين والتشكيل هو اللي حسم — غيّر تشكيلك أو طوّر أبطالك.';
  if(a0>p0)return 'التشكيل أو الأرض خسّروا المعركة مع إن جيشك أقوى، غيّر تشكيلك أو طوّر أبطالك.';
  return 'درّب جيش أكبر أو اختار هدف أضعف.';
}
function showBattleResult(res){
  const box=Q('#bres');
  if(!box)return;
  box.classList.remove('hidden');
  const p0=Math.max(1,res.p0||(res.nb&&res.nb.might)||1), a0=Math.max(1,res.a0||armyPower());
  const eLoss=Math.round((1-(res.dFrac==null?1:res.dFrac))*100);
  const vl=verdictLine(a0,p0);
  const lostN=Object.keys(res.lost).reduce((a,k)=>a+res.lost[k],0);
  /* لوحة نتيجة واحدة: رأس + قوة + غنيمة + خسائر + زرار */
  let h='<div class="sheet bres-card" style="width:min(520px,96%);max-height:calc(100% - 8px);border-radius:16px;border:1.6px solid var(--line)">'+
    '<div class="bres-top '+(res.win?'win':'lose')+'">'+
      '<span class="sic">'+(res.win?ICONS.crown:ICONS.shield)+'</span>'+
      '<b>'+(res.win?'انتصار':'هزيمة')+'</b>'+
      '<span class="bres-nb">'+(res.nb&&res.nb.name?res.nb.name:'')+'</span>'+
    '</div>'+
    '<div class="sh-body" style="padding-top:6px">';
  h+='<div class="sgrid" style="margin-top:0;gap:5px">'+
    '<div class="sbox" style="padding:2px 7px"><span>قوة الجيش قبل المعركة</span><b class="gold" style="font-size:13px">'+fmtFull(a0)+'</b></div>'+
    '<div class="sbox" style="padding:2px 7px"><span>قوة الحامية قبل المعركة</span><b class="gold" style="font-size:13px">'+fmtFull(p0)+'</b></div></div>';
  if(res.shave>0){
    h+='<div class="tiny" style="margin-top:5px;color:#ffd98a;font-weight:800">'+icon('hammer','sic')+' أسرى من القرية قصّروا طابور البناء '+fmtT(res.shave)+'</div>';
  }
  if(res.loot){
    const tot=Object.keys(res.loot).reduce((a,k)=>a+(res.loot[k]||0),0);
    h+='<div class="bres-sec"><div class="bres-lab">'+icon('gem','sic')+'الغنيمة</div>'+
      '<div class="costs" style="margin-top:3px">'+
      Object.keys(res.loot).map(k=>'<span class="cost">'+icon(k,'ric')+fmtFull(res.loot[k])+'</span>').join('')+
      '<span class="cost" style="border-color:rgba(216,169,79,.65);color:#ffd98a;font-weight:900">'+fmtFull(tot)+'</span></div></div>';
  }
  h+=(res.revenge?'<div class="tiny" style="margin-top:4px;color:#8fe07a;font-weight:800">مكافأة انتقام: الغنيمة ×1.5</div>':'')+
    '<div class="tiny bres-enemy">العدو خسر '+ar(eLoss)+'٪ من قواته</div>'+
    '<div class="bres-sec" style="display:flex;align-items:center;gap:7px;flex-wrap:wrap"><div class="bres-lab" style="margin:0">'+icon('helmet','sic')+'خسائرك</div>'+
    '<div class="costs" style="margin:0;flex:1 1 auto;justify-content:flex-start">'+(TROOPK.filter(t=>res.lost[t]>0).map(t=>'<span class="cost no">'+TROOP[t].ar+' '+fmt(res.lost[t])+'</span>').join('')||'<span class="tiny" style="color:#8fe07a">بدون خسائر</span>')+'</div></div>'+
    '<div class="tiny vline" style="margin-top:6px;line-height:1.6">'+vl.txt+
      ' — '+adviceLine(res.win,a0,p0)+'</div>';
  h+='</div><div class="sh-foot" style="padding-top:4px"><button class="btn block" id="bback">عودة للمدينة</button></div></div>';
  box.innerHTML=h;
  Q('#bback').onclick=()=>{closeView();renderAll();};
}

/* ===== الدفاع: غارات AI — بتحسب بنفس محاكاة المعركة ===== */
function raidArmy(power,lv){
  const t={inf:[0,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
  const tier=lv>=18?4:lv>=12?3:lv>=6?2:1;
  const AVG=116, tm=TIERM[tier-1];
  const total=Math.max(4,Math.round(Math.max(200,power)/(AVG*tm)));
  const mix=[0.35,0.3,0.25,0.1];
  TROOPK.forEach((k,i)=>{t[k][tier-1]=Math.max(1,Math.round(total*mix[i]));});
  return t;
}
function raidDefenders(){
  const def=sideFromArmy(S.army);
  const wf=1+wallHp()/12000;
  // برج النار: +5٪ دفاع لكل مستوى — بيبان في «دفاعك» على شاشة الغارة
  const bf=1+0.05*(S.bld.beacon||0);
  const wallFactor=wf*bf;
  def.forEach(s=>s.atk*=wallFactor);
  // ميليشيا السور على خطين + فخاخ، عشان الدفاع يبقى له نفس عدد ضربات المهاجم
  const milBonus=1+0.05*(S.res_nodes.def_militia||0);
  const militiaN=Math.max(3,Math.round(((S.bld.wall||1)*2+trapCount()*0.5)*milBonus));
  const half=Math.max(1,Math.round(militiaN/2));
  const mk=(type,n,seed)=>{
    const hp=Math.round(n*900*milBonus), atk=Math.round((n*40+trapCount()*18)*milBonus);
    return {type:type,n:n,nMax:n,hp:hp,hpMax:hp,atk:atk,x:0,y:0,timer:0,tier:1,atkT:0,seed:seed};
  };
  const m1=mk('inf',half,3), m2=mk('rng',Math.max(1,militiaN-half),5);
  // الميليشيا كمان بتاخد تقوية السور وبرج النار (كانت بتتضاف بعد التقييس فكانت من غير مفعول)
  m1.atk*=wallFactor; m2.atk*=wallFactor;
  def.push(m1); def.push(m2);
  return def;
}
function simRaid(raid){
  const atk=sideFromArmy(raidArmy(raid.power,raid.lv));
  const def=raidDefenders();
  const atkPower=Math.round(atk.reduce((a,s)=>a+(s.atk||0),0));
  const defPower=Math.round(def.reduce((a,s)=>a+(s.atk||0),0));
  /* الحكم بيطابق الرقمين اللي بيتعرضوا بالظبط: الغارة بتعدّي لو قوتها أعلى من دفاعك.
     قبل كده كان الحكم جاي من محاكاة بتوقف عند ٦٥٪ ضرر + مهارة بتضرب المدافع كل ٩ث،
     فكانت غارة أضعف من دفاعك «بتعدّي» — ودي كانت التناقض اللي بيتشاف على الشاشة. */
  const raidWins=atkPower>defPower;
  const r=simBattle(atk,def,0.05,90);
  const lost={inf:0,rng:0,cav:0,sie:0}; let total=0;
  if(raidWins){
    TROOPK.forEach(t=>{
      const own=def.filter(x=>x.type===t);
      const alive=own.reduce((x,q)=>x+Math.max(0,q.hp),0);
      const max=own.reduce((x,q)=>x+q.hpMax,0);
      const ratio=max>0?alive/max:1;
      const frac=Math.max(0.3,1-ratio);
      const dead=Math.round(armyCount(t)*frac);
      lost[t]=dead; total+=dead;
    });
  }
  let steal={},stealTotal=0;
  if(raidWins){
    const vault=vaultProtect();
    for(const k of RESK){
      const free=Math.max(0,S.res[k]-vault);
      const take=Math.round(free*0.08);
      if(take>0){steal[k]=take;stealTotal+=take;}
    }
  }
  return {raidWins:raidWins,lost:lost,lostTotal:total,steal:steal,stealTotal:stealTotal,
    atkPower:atkPower,defPower:defPower,wallHp:wallHp(),traps:trapCount()};
}
/* أسرى الحرب: كل غارة ناجحة بتاخد من الوقت في طابور البناء بدل ما ترمي موارد زيادة.
   المقدار من قوة الجار — الأقوى بيدّي عمّال أكتر — وبحد أقصى نص الوقت الباقي. */
function shaveQueue(nb){
  if(!S.bq||!S.bq.length)return 0;
  const might=Math.max(1,(nb&&nb.might)||1);
  const want=clamp(Math.round(Math.pow(might,0.62)/3),60,1800);
  let done=0;
  for(const j of S.bq){
    const rem=Math.max(0,(j.start+j.dur*1000-now())/1000);
    if(rem<=1)continue;
    const cut=Math.min(want,Math.round(rem*0.5));
    if(cut<=0)continue;
    j.dur=Math.max(1,j.dur-cut);
    done=Math.max(done,cut);
  }
  if(done>0){save();renderAll();}
  return done;
}
function raidSchedule(){
  // الغارة بتتظبط على دفاعك الحالي: أقرب لقرار من ضريبة، ومش مستحيلة
  const defBase=Math.max(400,armyPower());
  const f=0.60+Math.random()*0.30;
  const power=Math.max(700,Math.round(defBase*f));
  const lv=clamp(Math.max(1,Math.round(Math.log(Math.max(1,power)/1200)/Math.log(1.32))),1,25);
  const nbs=S.nb||[];
  const nbId=nbs.length?Math.floor(Math.random()*nbs.length):null;
  return {lv:lv,power:power,nbId:nbId};
}
function maybeRaid(dt){
  if(!S.raidAt)return;
  if(now()<S.raidAt)return;
  if(now()<S.shieldUntil){S.raidAt=now()+1000*60*10;return;}
  // مفيش غارة على لاعب لسه ماعندوش جيش يدافع بيه
  if(armyTotal()<10){S.raidAt=now()+1000*60*10;S.raidNext=null;return;}
  const raid=S.raidNext||raidSchedule();
  S.raidNext=null;
  S.raidAt=now()+1000*60*(14+Math.random()*14);
  aiRaid(raid);
}
function aiRaid(raid){
  raid=raid||{lv:Math.max(1,Math.round((S.bld.castle||1)*0.9)),power:Math.round(1200*Math.pow(1.32,Math.max(1,Math.round((S.bld.castle||1)*0.9))))};
  const res=simRaid(raid);
  if(res.lostTotal>0){
    let rem=res.lostTotal;
    TROOPK.forEach(t=>{
      for(let i=4;i>=0&&rem>0;i--){
        const take=Math.min(S.army[t][i],rem);
        S.army[t][i]-=take;rem-=take;
      }
    });
  }
  if(res.raidWins)for(const k in res.steal)S.res[k]=Math.max(0,S.res[k]-res.steal[k]);
  S.raids=(S.raids||0)+1;
  if(!res.raidWins){S.stats=S.stats||{};S.stats.raidsHeld=(S.stats.raidsHeld||0)+1;}
  /* الجار اللي غزا: بيبقى هدف انتقام واضح في شاشة الجيران */
  const attacker=(raid.nbId!=null&&S.nb&&S.nb[raid.nbId])?S.nb[raid.nbId]:null;
  if(attacker)S.revenge={id:raid.nbId,at:now()};
  addReport({type:'raid',win:!res.raidWins,lv:raid.lv,lost:{all:res.lostTotal},steal:res.steal,t:now(),by:attacker?attacker.name:''});
  save();renderAll();
  showRaidResult(raid,res);
}
function showRaidResult(raid,res){
  const stolen=res.stealTotal||0;
  const lostN=res.lostTotal||0;
  const ok=!!res.raidWins;
  const nbName=(raid&&raid.nbId!=null&&S.nb&&S.nb[raid.nbId])?S.nb[raid.nbId].name:'';
  let h='<div class="sh-head"><div><div class="sh-title">'+(ok?'الغارة عدّت':'الغارة اتردت')+'</div>'+
    '<div class="sh-sub">'+(nbName?('من '+nbName):'')+'</div></div><button class="sh-x" data-x="1">✕</button></div><div class="sh-body">';
  /* بوكسين: كل رقم كامل بالفواصل (مفيش اختصار في رقم القرار) + سطر تحت كل بوكس */
  h+='<div class="sgrid" style="margin-top:0;gap:6px">'+
      '<div class="sbox rbox"><span>قوة الغارة</span><b style="color:'+(ok?'#ff9d8c':'#9fe08a')+'">'+fmtFull(res.atkPower)+'</b>'+
        '<i>مستوى '+ar(raid.lv)+'</i></div>'+
      '<div class="sbox rbox"><span>دفاعك</span><b style="color:'+(ok?'#ff9d8c':'#9fe08a')+'">'+fmtFull(res.defPower)+'</b>'+
        '<i>سور '+fmtFull(res.wallHp)+' · فخاخ '+ar(res.traps)+'</i></div>'+
    '</div>';
  const lostTypes=TROOPK.filter(t=>res.lost[t]>0);
  if(lostN>0&&lostTypes.length===1){
    h+='<div class="rrowx"><span>خسائرك</span><span class="cost no">'+TROOP[lostTypes[0]].ar+' '+fmt(res.lost[lostTypes[0]])+'</span></div>';
  }else if(lostN>0){
    h+='<div class="rrowx"><span>خسائرك</span><b class="bad">'+fmt(lostN)+'</b></div>';
    h+='<div class="costs" style="margin-top:3px">'+lostTypes.map(t=>'<span class="cost no">'+TROOP[t].ar+' '+fmt(res.lost[t])+'</span>').join('')+'</div>';
  }
  if(stolen>0){
    h+='<div class="rrowx" style="margin-top:6px"><span>اتسرق</span><b class="bad">'+fmt(stolen)+'</b></div>';
    h+='<div class="costs" style="margin-top:3px">'+Object.keys(res.steal).map(k=>'<span class="cost no">'+icon(k,'ric')+fmt(res.steal[k])+'</span>').join('')+'</div>';
  }
  if(!lostN&&!stolen){
    h+='<div class="rrowx" style="margin-top:6px"><span>خسائرك</span><b style="color:#9fe08a">0</b><span class="sep">·</span><span>اتسرق</span><b style="color:#9fe08a">0</b></div>';
  }
  h+='<div class="tiny" style="margin-top:7px;line-height:1.6;color:'+(ok?'#ff9d8c':'#9fe08a')+'">'+
    (ok?'الغارة كانت أقوى من دفاعك — درّب أكتر أو رقّي السور والفخاخ.':'جيشك وسورك صدّوها — مفيش خسائر ومفيش سرقة.')+'</div>';
  h+='</div><div class="sh-foot"><button class="btn block" data-x="1">تمام</button></div>';
  showSheet(h);
}
function raidPreview(){
  if(!S.raidAt)return null;
  if(armyTotal()<10)return {pending:true};
  if(now()<S.shieldUntil)return {shield:true,left:Math.round((S.shieldUntil-now())/1000)};
  if(!S.raidNext)S.raidNext=raidSchedule();
  const raid=S.raidNext;
  const r=simRaid(raid);
  return {shield:false,left:Math.max(0,Math.round((S.raidAt-now())/1000)),power:r.atkPower,lv:raid.lv,
    defPower:r.defPower,hold:!r.raidWins,loss:r.lostTotal,steal:r.stealTotal};
}
function addReport(r){
  S.reports.unshift(r);
  if(S.reports.length>30)S.reports.pop();
}
