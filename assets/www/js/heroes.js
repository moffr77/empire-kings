/* ===== ملوك الإمبراطورية — الأبطال والحملة والأبحاث ===== */
'use strict';

const HERO_DEFS=[
  {name:'سيف الدين',short:'سيف الدين',title:'قائد المشاة',cls:'inf',col:'#e8c48a',bio:'يقف في الصف الأول ويحمي من خلفه'},
  {name:'نجمة الصحراء',short:'نجمة',title:'رامية النخبة',cls:'rng',col:'#a9d18a',bio:'تضرب من بعيد وتنهك الفرسان'},
  {name:'فارس الفجر',short:'الفجر',title:'قائد الفرسان',cls:'cav',col:'#f2c14e',bio:'أسرع هجوم على المشاة'},
  {name:'مهندس الحصار',short:'المهندس',title:'خبير الحصار',cls:'sie',col:'#b6a6c9',bio:'يهد السور والفخاخ'},
  {name:'الحكيم',short:'الحكيم',title:'مستشار القلعة',cls:'rng',col:'#7ad1ff',bio:'يزيد سرعة البحث والبناء'},
  {name:'أسد الشمال',short:'أسد',title:'حامي السور',cls:'inf',col:'#9fc6e8',bio:'يصمد أمام الحصار ويحمي الجدار'},
  {name:'ظل الليل',short:'ظل',title:'قاطع الطرق',cls:'cav',col:'#8b7fb8',bio:'يضرب مؤخرة الجيش ويسرق الغنائم'},
  {name:'صقر البادية',short:'الصقر',title:'قناص الرمال',cls:'rng',col:'#e0b070',bio:'دقة عالية على المسافات البعيدة'},
  {name:'حديدة',short:'حديدة',title:'صانعة الأسلحة',cls:'sie',col:'#c9a0a0',bio:'تقوّي الحصار وتصلح العتاد'},
  {name:'أميرة الواحة',short:'الواحة',title:'سيدة المؤن',cls:'inf',col:'#8fd6b0',bio:'تزيد إنتاج الطعام وتخفض الاستهلاك'},
  {name:'شيخ القبيلة',short:'الشيخ',title:'كبير المستشارين',cls:'inf',col:'#d8c8a0',bio:'يقلل تكلفة البناء والبحث'},
  {name:'رعد الصحراء',short:'رعد',title:'قائد المنجنيق',cls:'sie',col:'#d8a45a',bio:'ضرباته تهز الأسوار'},
  {name:'ليلى الفرسان',short:'ليلى',title:'فارسة السهول',cls:'cav',col:'#f0a0b8',bio:'هجوم صاعق على المشاة'},
  {name:'حكيم الجبل',short:'حكيم الجبل',title:'عالم الفلك',cls:'rng',col:'#9fb8f0',bio:'يزيد سرعة الأبحاث كثيرًا'},
  {name:'ذئب الحدود',short:'الذئب',title:'كشّاف الحدود',cls:'cav',col:'#a8b0a0',bio:'يكشف قوة الجيران قبل الهجوم'},
  {name:'نور القلعة',short:'نور',title:'قائدة الحرس',cls:'inf',col:'#ffd9a0',bio:'ترفع دفاع المدينة كلها'},
  {name:'تاجر الشرق',short:'التاجر',title:'سيد القوافل',cls:'inf',col:'#c8d89a',bio:'يزيد الغنائم من كل غزوة'},
  {name:'صائدة الجليد',short:'الصائدة',title:'رامية الشمال',cls:'rng',col:'#a8d8e8',bio:'تجمّد العدو قبل الهجوم'},
  {name:'أمير الحرب',short:'أمير الحرب',title:'قائد الجيوش',cls:'cav',col:'#e8a05a',bio:'يزيد قوة كل الأسراب'},
  {name:'سلطانة الجنوب',short:'السلطانة',title:'ملكة الرمال',cls:'sie',col:'#e0c0f0',bio:'تحوّل الحصار إلى سلاح فتاك'}
];
const GRADES=['عادي','غير شائع','نادر','ملحمي','أسطوري'];
const GRADE_COL=['#b9a98c','#7fd36a','#7ad1ff','#c98bff','#f2c14e'];
const GRADE_TXT=['#6f6350','#2f7a3a','#1f5f8a','#6a3a9a','#8a5a10'];
const CHAP_NAMES=['وادي الفجر','قلعة الرمال','ممر الجليد'];
const STAGES_PER=11;
const STAGE_TOTAL=CHAP_NAMES.length*STAGES_PER;   /* ٣٣ مرحلة: ٣٠ عادية + ٣ زعماء (١١، ٢٢، ٣٣) */
/* ===== قاعدة المراحل — الرقم بيتظبط من هنا وبس ===== */
const STAGE_RULE={
  base:900,          /* قوة المرحلة الأولى */
  growth:1.033,      /* نمو القوة لكل مرحلة */
  bossMul:1.40,      /* الزعيم أقوى ٤٠٪ من مرحلته */
  bossEvery:11,      /* كل ١١ مرحلة زعيم */
  medalBase:3,       /* ميداليات أول مرحلة */
  medalPer:3,        /* +ميدالية كل ٣ مراحل */
  bossMedalMul:3,    /* الزعيم بيدّي ٣ أضعاف الميداليات */
  bossGems:25,       /* وجواهر الزعيم */
  castleSpan:23      /* آخر ١٠ مراحل (٢٤–٣٣) تحتاج قلعة ٢٥ */
};
const BOSS_DEFS=[
  {name:'ملك الرمال',title:'زعيم وادي الفجر',ic:'skull',col:'#d8693f',trophy:'تاج الرمال'},
  {name:'سيد الجليد',title:'زعيم قلعة الرمال',ic:'skull',col:'#7ad1ff',trophy:'درع الجليد'},
  {name:'إمبراطور العواصف',title:'زعيم ممر الجليد',ic:'crown',col:'#f2c14e',trophy:'صولجان العواصف'}
];
function isBossStage(n){return n%STAGE_RULE.bossEvery===0;}
function stagePowerOf(n){const b=isBossStage(n)?STAGE_RULE.bossMul:1;
  return Math.round(STAGE_RULE.base*Math.pow(STAGE_RULE.growth,n-1)*b/10)*10;}
function stageCastleOf(n){return Math.min(25,1+Math.round((n-1)*24/STAGE_RULE.castleSpan));}
function bossOf(n){return isBossStage(n)?BOSS_DEFS[Math.min(BOSS_DEFS.length-1,Math.floor(n/STAGE_RULE.bossEvery)-1)]:null;}

function initHeroes(){
  if(S.heroes&&S.heroes.length)return;
  S.heroes=HERO_DEFS.map((h,i)=>({id:i,lv:1,rank:1,grade:0,medals:i<3?30:0}));
  S.team=[0,1];
}
function heroPower(h){
  if(!h)return 0;
  return Math.round(h.lv*35+h.rank*260+h.grade*380+100);
}
function teamPower(){
  let p=0;(S.team||[]).forEach(i=>{p+=heroPower(S.heroes[i]);});
  return Math.round(p);
}
function heroById(i){return S.heroes[i];}

/* ===== بعثات الأبطال — أبطالك اللي برّه الفريق بيخرجوا يجيبوا غنيمة ===== */
const EXP_DEFS=[
  {name:'حراسة قافلة',ic:'gold',dur:180,req:1,rew:{gold:900,food:1200},med:6,
   desc:'قافلة تجار محتاجة حماية على الطريق الساحلي'},
  {name:'استطلاع الحدود',ic:'map',dur:420,req:2,rew:{wood:2200,stone:1400},med:10,
   desc:'اعرف طرق الجيران قبل ما يتحركوا ناحيتك'},
  {name:'مطاردة قاطعي الطريق',ic:'sword',dur:900,req:3,rew:{gold:2600,ore:260},med:18,
   desc:'عصابة بتقطع الطريق على القوافل من أسبوع'},
  {name:'تنقيب في الأطلال',ic:'chest',dur:1800,req:4,rew:{gold:5200,stone:3200,ore:520},med:30,
   desc:'أطلال قديمة تحت الرمل وفيها كنز مدفون'}
];
function expList(){if(!Array.isArray(S.exp))S.exp=[];return S.exp;}
function expOfHero(id){const l=expList();for(let i=0;i<l.length;i++)if(l[i].h===id)return l[i];return null;}
function expReadyCount(){return expList().filter(e=>now()>=e.end).length;}
function expBusyCount(){return expList().length;}
function expFreeHeroes(){return S.heroes.filter(h=>(S.team||[]).indexOf(h.id)<0&&!expOfHero(h.id));}
function expDurTxt(sec){const m=Math.round(sec/60);return m<11?ar(m)+' دقايق':ar(m)+' دقيقة';}
function expStart(heroId,mIdx){
  const m=EXP_DEFS[mIdx], h=S.heroes[heroId];
  if(!m||!h)return;
  if((S.team||[]).indexOf(heroId)>=0){toast('البطل في الفريق — شيله الأول','bad');return;}
  if(expOfHero(heroId)){toast('البطل في بعثة بالفعل','bad');return;}
  if(h.rank<m.req){toast('محتاج رتبة '+ar(m.req)+' للبعثة دي','bad');return;}
  expList().push({h:heroId,m:mIdx,t0:now(),end:now()+m.dur*1000});
  save();openExpeditions();try{refreshNavDots();}catch(e){}
  toast('البطل خرج في بعثة','good');
}
function expClaim(heroId){
  const e=expOfHero(heroId);
  if(!e||now()<e.end)return;
  const m=EXP_DEFS[e.m]||EXP_DEFS[0], h=S.heroes[heroId];
  gainRes(m.rew);
  if(h)h.medals+=m.med;
  S.stats.expDone=(S.stats.expDone||0)+1;
  S.exp=expList().filter(x=>x!==e);
  save();renderAll();openExpeditions();try{refreshNavDots();}catch(e){}
  toast('البعثة رجعت بغنيمة','good');
}
function expPicker(mIdx){
  const m=EXP_DEFS[mIdx];
  const list=S.heroes.filter(h=>(S.team||[]).indexOf(h.id)<0&&!expOfHero(h.id));
  let html='<div class="sh-head"><div><div class="sh-title">'+m.name+'</div><div class="sh-sub">'+expDurTxt(m.dur)+' · محتاج رتبة '+ar(m.req)+'</div></div><button class="sh-x" data-x="1">✕</button></div><div class="sh-body">';
  if(!list.length){
    html+='<div class="tiny" style="line-height:1.7">مفيش بطل فاضي. كل أبطالك في الفريق أو في بعثة شغالة — شيل بطل من الفريق أو استلم بعثة خلصت.</div>';
  }else{
    html+='<div style="display:flex;flex-direction:column;gap:6px">';
    list.forEach(h=>{
      const d=HERO_DEFS[h.id], ok=h.rank>=m.req;
      html+='<div class="card" style="padding:7px"><div class="row" style="gap:7px">'+heroAvatar(h.id,32,GRADE_COL[h.grade])+
        '<div style="flex:1 1 auto;min-width:0"><div style="font-size:11.5px;font-weight:700">'+(d.short||d.name)+'</div>'+
        '<div class="tiny">رتبة '+ar(h.rank)+' · قوة '+fmtS(heroPower(h))+'</div></div>'+
        '<button class="btn sm'+(ok?'':' ghost')+'" data-pick="'+h.id+'" '+(ok?'':'disabled')+'>'+(ok?'ابعت':'رتبة قليلة')+'</button></div></div>';
    });
    html+='</div>';
  }
  html+='</div><div class="sh-foot"><button class="btn ghost" data-x="1" style="flex:1">إغلاق</button></div>';
  showSheet(html);
  QA('[data-pick]').forEach(b=>b.onclick=()=>{const id=+b.dataset.pick;closeSheet();expStart(id,mIdx);});
}
function openExpeditions(){setNav("");
  initHeroes();
  const busy=expBusyCount(), ready=expReadyCount(), free=expFreeHeroes().length;
  let html='<div class="vhead">'+backBtn()+'<h2>بعثات الأبطال</h2><span class="sp"></span><span class="chip'+(ready?' g':'')+'">'+(busy?ar(busy)+' في الطريق':'مفيش بعثة')+'</span></div>';
  if(busy){
    html+='<div class="card gold" style="margin-bottom:7px"><div class="row"><b style="font-size:11.5px">في الطريق</b><span class="sp"></span>'+
      '<span class="tiny">'+ar(free)+' بطل فاضي</span></div>';
    expList().forEach(e=>{
      const m=EXP_DEFS[e.m]||EXP_DEFS[0], h=S.heroes[e.h], d=HERO_DEFS[e.h]||{name:'بطل'};
      const rdy=now()>=e.end;
      html+='<div class="row wrap" style="gap:7px;margin-top:7px;padding-top:7px;border-top:1px solid rgba(255,255,255,.07)">'+
        heroAvatar(e.h,34,h?GRADE_COL[h.grade]:'#b9a98c')+
        '<div style="flex:1 1 120px;min-width:0"><div style="font-size:11.5px;font-weight:700">'+(d.short||d.name)+'</div>'+
        '<div class="tiny">'+m.name+'</div></div>'+
        '<span class="chip'+(rdy?' g':'')+'" data-exp-t="'+e.h+'">'+(rdy?'جاهزة':'باقي '+fmtT(Math.max(0,(e.end-now())/1000)))+'</span>'+
        '<button class="btn sm'+(rdy?'':' ghost')+'" data-claim="'+e.h+'" '+(rdy?'':'disabled')+'>استلام</button></div>';
    });
    html+='</div>';
  }
  html+='<div style="display:flex;flex-direction:column;gap:7px">';
  EXP_DEFS.forEach((m,i)=>{
    const can=free>0;
    html+='<div class="card"><div class="row" style="gap:7px">'+icon(m.ic,'sic')+
      '<div style="flex:1 1 auto;min-width:0"><div style="font-size:12px;font-weight:800">'+m.name+'</div>'+
      '<div class="tiny" style="margin-top:2px;line-height:1.5">'+m.desc+'</div></div>'+
      '<span class="chip">'+expDurTxt(m.dur)+'</span></div>'+
      '<div class="costs" style="margin-top:6px">'+Object.keys(m.rew).map(k=>'<span class="cost">'+icon(k,'ric')+fmtFull(m.rew[k])+'</span>').join('')+
      '<span class="cost">'+icon('trophy','sic')+ar(m.med)+'</span></div>'+
      '<div class="row wrap" style="margin-top:7px;gap:6px"><span class="tiny">'+(m.req>1?'محتاج رتبة '+ar(m.req):'متاحة من الأول')+'</span><span class="sp"></span>'+
      '<button class="btn sm" data-send="'+i+'" '+(can?'':'disabled')+'>'+(can?'ابعت بطل':'مفيش بطل فاضي')+'</button></div></div>';
  });
  html+='</div>';
  html+='<div class="card" style="margin-top:8px"><div class="tiny" style="line-height:1.7">البعثة بتشيل البطل من الفريق لحد ما ترجع. أبطال الفريق مش بيخرجوا — شيل البطل من الفريق الأول لو عايز تبعته. الغنيمة بتستلمها بإيدك عشان تشوفها.</div></div>';
  renderView(html,openExpeditions);
  const sh=Q('#view');
  QA('[data-send]',sh).forEach(b=>b.onclick=()=>expPicker(+b.dataset.send));
  QA('[data-claim]',sh).forEach(b=>b.onclick=()=>expClaim(+b.dataset.claim));
  /* العدّاد بيتحدّث كل ثانية، ولما يخلص الزر بيتفتح من غير ما الشاشة تعيد رسم نفسها */
  const iv=setInterval(()=>{
    if(!sh||!document.body.contains(sh)){clearInterval(iv);return;}
    QA('[data-exp-t]',sh).forEach(el2=>{
      const e=expOfHero(+el2.dataset.expT); if(!e)return;
      const left=(e.end-now())/1000;
      if(left<=0){
        if(el2.textContent!=='جاهزة')el2.textContent='جاهزة';
        if(!el2.classList.contains('g'))el2.classList.add('g');
        const btn=Q('[data-claim="'+e.h+'"]',sh);
        if(btn&&btn.disabled){btn.disabled=false;btn.classList.remove('ghost');}
      }else{
        el2.textContent='باقي '+fmtT(left);
      }
    });
  },1000);
}
function openHeroes(){setNav("heroes");
  initHeroes();
  let html='<div class="vhead">'+backBtn()+'<h2>الأبطال</h2><span class="chip">'+ar(S.heroes.length)+' بطل</span><span class="sp"></span><button class="btn sm ghost" id="toExp2">بعثات</button><button class="btn sm ghost" id="toCamp">حملة الأبطال</button></div>';
  const teamN=(S.team||[]).length;
  html+='<div class="card gold tstrip"><div class="row" style="gap:6px">'+
    '<b style="font-size:11.5px">فريقك</b><span class="tiny">'+(teamN>=5?'الفريق مكتمل':'مقاعد فاضية: '+ar(5-teamN))+'</span><span class="sp"></span>';
  for(let i=0;i<5;i++){
    const id=(S.team||[])[i];
    const h=id!=null?S.heroes[id]:null;
    html+='<button class="card hslot" data-slot="'+i+'" style="'+(h?'border-color:'+GRADE_COL[h.grade]+'66':'')+'">'+
      (h?heroAvatar(h.id,38,GRADE_COL[h.grade])+'<span class="hslot-n">'+(HERO_DEFS[h.id].short||HERO_DEFS[h.id].name)+'</span>':'<span class="tiny" style="font-size:11px">فاضي</span>')+'</button>';
  }
  html+='</div></div>';
  html+='<div class="grid2 hgrid">';
  S.heroes.forEach(h=>{
    const d=HERO_DEFS[h.id];
    const inTeam=(S.team||[]).indexOf(h.id)>=0;
    html+='<div class="card hcard" data-hero="'+h.id+'" style="border-color:'+GRADE_COL[h.grade]+'55">'+
      '<div class="row" style="gap:6px">'+heroAvatar(h.id,38,GRADE_COL[h.grade])+
      '<div style="flex:1 1 auto;min-width:0"><div style="font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(d.short||d.name)+'</div>'+
      '<div class="tiny" style="color:'+GRADE_TXT[h.grade]+';font-size:11px">'+GRADES[h.grade]+' · رتبة '+ar(h.rank)+'</div></div></div>'+
      '<button class="hadd'+(inTeam?' on':'')+'" data-team="'+h.id+'">'+(inTeam?'✓':'+')+'</button></div>';
  });
  html+='</div>';
  {const _rdy=expReadyCount(),_busy=expBusyCount();
   html+='<button class="card gold" id="toExp" style="margin-top:8px;width:100%;text-align:right"><div class="row" style="gap:7px">'+icon('hourglass','sic')+
     '<div style="flex:1 1 auto;min-width:0"><div style="font-size:11.5px;font-weight:800">بعثات الأبطال</div>'+
     '<div class="tiny">'+(_rdy?ar(_rdy)+' بعثة جاهزة للاستلام':(_busy?ar(_busy)+' بعثة في الطريق':'ابعت أبطالك اللي برّه الفريق يجيبوا غنيمة'))+'</div></div>'+
     '<span class="chip'+(_rdy?' g':'')+'">'+(_busy?ar(_busy):'جديد')+'</span></div></button>';}
  html+='<div style="height:10px"></div>';
  renderView(html,openHeroes);
  const sh=Q('#view');
  QA('[data-hero]',sh).forEach(b=>b.onclick=()=>openHero(+b.dataset.hero));
  QA('[data-team]',sh).forEach(b=>b.onclick=()=>toggleTeam(+b.dataset.team));
  /* مقاعد الفريق: الضغط على مقعد فيه بطل بيفتح كارت البطل، والفاضي بيقولك إزاي تضيف */
  QA('[data-slot]',sh).forEach(b=>b.onclick=()=>{
    const i=+b.dataset.slot, id=(S.team||[])[i];
    if(id==null){toast('اختار بطل من تحت بزرار +','bad');return;}
    openHero(id);
  });
  Q('#toCamp').onclick=()=>openCampaign();
  {const te=Q('#toExp');if(te)te.onclick=()=>openExpeditions();}
  {const te2=Q('#toExp2');if(te2)te2.onclick=()=>openExpeditions();}
}
function toggleTeam(id){
  const i=(S.team||[]).indexOf(id);
  if(i>=0)S.team.splice(i,1);
  else if((S.team||[]).length<5)S.team.push(id);
  else{toast('الفريق كامل (5)','bad');return;}
  save();openHeroes();
}
function openHero(id){
  const h=S.heroes[id],d=HERO_DEFS[id];
  const rankCost=h.rank*25,gradeCost=(h.grade+1)*40;
  let html='<div class="sh-head"><div><div class="sh-title">'+d.name+'</div><div class="sh-sub">'+d.title+' · '+GRADES[h.grade]+'</div></div><button class="sh-x" data-x="1">✕</button></div><div class="sh-body">';
  html+='<div style="display:flex;gap:10px;align-items:stretch;flex-wrap:wrap">'+
    '<div style="flex:0 0 128px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 6px;border-radius:12px;background:linear-gradient(180deg,#ffffff0d,#00000038);border:1px solid var(--line-soft)">'+
      heroAvatar(h.id,104,GRADE_COL[h.grade])+
      '<div class="tiny" style="text-align:center;line-height:1.35">'+d.name+'<br>'+GRADES[h.grade]+'</div>'+
    '</div>'+
    '<div style="flex:1 1 250px;min-width:0">'+
      '<div class="tiny" style="line-height:1.6">'+d.bio+'</div>'+
      '<div class="row wrap" style="gap:5px;margin-top:6px">'+
        '<span class="chip">قوة <b class="gold">'+fmtS(heroPower(h))+'</b></span>'+
        '<span class="chip">'+TROOP[d.cls].ar+'</span>'+
        '<span class="chip">المستوى <b class="gold">'+ar(h.lv)+'</b></span>'+
        '<span class="chip">الرتبة <b class="gold">'+frac(ar(h.rank),ar(8))+'</b></span>'+
        '<span class="chip">الميداليات <b class="gold">'+ar(h.medals)+'</b></span>'+
      '</div>'+
      '<button class="btn block" style="margin-top:8px" id="upRank" '+(h.rank>=8||h.medals<rankCost?'disabled':'')+'>'+(h.rank>=8?'أقصى رتبة':'ترقية الرتبة — '+ar(rankCost)+' ميدالية')+'</button>'+
      '<button class="btn block ghost" style="margin-top:5px" id="upGrade" '+(h.grade>=4||h.medals<gradeCost?'disabled':'')+'>'+(h.grade>=4?'أقصى درجة':'رفع الدرجة — '+ar(gradeCost)+' ميدالية')+'</button>'+
      '<button class="btn block ghost sm" style="margin-top:5px" id="trainHero">تدريب بالذهب (500 ذهب = مستوى)</button>'+
    '</div></div>';
  html+='</div><div class="sh-foot"><button class="btn ghost" data-x="1" style="flex:1">إغلاق</button></div>';
  showSheet(html);
  {const _sh=Q('#sheet');if(_sh)_sh.classList.add('hsheet');}
  const heroUpTick=()=>{S.stats=S.stats||{};S.stats.heroUp=(S.stats.heroUp||0)+1;};
  Q('#upRank').onclick=()=>{if(h.medals<rankCost)return;h.medals-=rankCost;h.rank++;heroUpTick();save();renderAll();openHero(id);toast('رتبة أعلى!','good');};
  Q('#upGrade').onclick=()=>{if(h.medals<gradeCost)return;h.medals-=gradeCost;h.grade++;heroUpTick();save();renderAll();openHero(id);toast('درجة أعلى!','good');};
  Q('#trainHero').onclick=()=>{
    if(S.res.gold<500){toast('ذهب غير كافي','bad');return;}
    S.res.gold-=500;h.lv++;heroUpTick();save();renderAll();openHero(id);
  };
}

function stageInfo(i){
  const n=i+1, boss=bossOf(n);
  const hero=Math.floor(i/2);
  const medals=Math.round((STAGE_RULE.medalBase+Math.floor((n-1)/STAGE_RULE.medalPer))*(boss?STAGE_RULE.bossMedalMul:1));
  const gems=boss?STAGE_RULE.bossGems:(n%3===0?5:0);
  return {i:i,n:n,power:stagePowerOf(n),hero:Math.min(HERO_DEFS.length-1,hero),
    medals:medals,gems:gems,boss:boss,castle:stageCastleOf(n),
    chap:Math.floor(i/STAGES_PER),name:(boss?'زعيم — '+boss.name:'مرحلة '+ar((i%STAGES_PER)+1))};
}
function openCampaign(){setNav("");
  initHeroes();
  const done=S.stage||0;
  let html='<div class="vhead">'+backBtn()+'<h2>حملة الأبطال</h2><span class="sp"></span><span class="chip">'+frac(ar(done),ar(STAGE_TOTAL))+'</span></div>';
  html+='<div style="display:flex;flex-direction:column;gap:7px">';
  for(let c=0;c<CHAP_NAMES.length;c++){
    html+='<div class="card"><div class="row"><b style="font-size:11.5px">الفصل '+ar(c+1)+' — '+CHAP_NAMES[c]+'</b><span class="sp"></span><span class="tiny">'+frac(ar(Math.max(0,Math.min(STAGES_PER,done-c*STAGES_PER))),ar(STAGES_PER))+'</span></div>';
    html+='<div class="stages" style="margin-top:6px">';
    for(let j=0;j<STAGES_PER;j++){
      const i=c*STAGES_PER+j;
      const st=stageInfo(i);
      const locked=i>done;
      const stars=S.stars[i]||0;
      const cLock=(S.bld.castle||1)<st.castle;
      const mark=st.boss?(cLock?icon('lock','sic'):icon(st.boss.ic,'sic')):(stars?'★'.repeat(stars):(locked?icon('lock','sic'):'·'));
      html+='<button class="stage'+(i<=done?' on':'')+(st.boss?' boss':'')+'" data-stage="'+i+'" '+
        'style="'+(locked||cLock?'opacity:.42':'')+(st.boss?'border-color:'+(st.boss.col||'#f2c14e')+';border-width:1.6px;':'')+'" '+
        'title="'+(cLock?'محتاج قلعة '+st.castle:'')+'">'+
        '<b>'+ar(j+1)+'</b><span>'+mark+'</span></button>';
    }
    html+='</div></div>';
  }
  html+='</div>';
  const nextI=Math.min(done,STAGE_TOTAL-1), nst=stageInfo(nextI);
  const nextLock=(S.bld.castle||1)<nst.castle;
  const stars=Object.keys(S.stars||{}).reduce((a,k)=>a+(S.stars[k]||0),0);
  const med=Object.keys(S.stars||{}).reduce((a,k)=>a+((S.stars[k]||0)>0?stageInfo(+k).medals:0),0);
  html+='<div class="card cfoot">'+
    '<div class="cf3">'+
      '<div class="cstat"><div class="tiny">النجوم</div><b class="gold">'+icon('star','sic')+' '+ar(stars)+'</b></div>'+
      '<div class="cstat"><div class="tiny">الميداليات</div><b class="gold">'+ar(med)+'</b></div>'+
      '<div class="cstat"><div class="tiny">خلصت</div><b class="gold">'+frac(ar(done),ar(STAGE_TOTAL))+'</b></div>'+
    '</div>'+
    '<div class="muted" style="margin-top:9px;line-height:1.7">كل مرحلة تفتح اللي بعدها. الفوز بيمنح ميداليات وجواهر ترفع بيها أبطالك.</div>'+
    '<div class="row" style="margin-top:9px;padding-top:9px;gap:9px;border-top:1px solid rgba(255,255,255,.07)">'+
      '<span class="tiny">'+(nextLock?'المرحلة الجاية محتاجة <b class="gold">قلعة '+ar(nst.castle)+'</b>'
        :'المرحلة الجاية: '+ar(nextI+1)+(nst.boss?' (زعيم)':'')+' · قوة العدو <b class="gold">'+fmtS(nst.power)+'</b>')+'</span>'+
      '<button class="btn sm" id="nextStage" '+(nextLock?'disabled':'')+'>'+(nextLock?'مقفولة':'ابدأ المعركة')+'</button></div></div>';
  renderView(html);
  QA('[data-stage]').forEach(b=>b.onclick=()=>openStage(+b.dataset.stage));
  const ns=Q('#nextStage');if(ns&&!nextLock)ns.onclick=()=>openStage(nextI);
}
function openStage(i){
  const st=stageInfo(i);
  if(i>(S.stage||0)){toast('أكمل المرحلة السابقة الأول','bad');return;}
  if((S.bld.castle||1)<st.castle){toast('محتاج قلعة مستوى '+ar(st.castle)+' للمرحلة دي','bad');return;}
  const h=S.heroes[st.hero];
  const tp=teamPower();
  const stars=S.stars&&S.stars[i]?S.stars[i]:0;
  const title=st.boss?(CHAP_NAMES[st.chap]+' — '+st.boss.name):(CHAP_NAMES[st.chap]+' — '+st.name);
  let html='<div class="stwrap"><div class="vhead">'+backBtn()+'<h2>'+title+'</h2><span class="sp"></span>'+
    (st.boss?'<span class="chip" style="color:'+(st.boss.col||'#f2c14e')+';font-weight:800">'+icon(st.boss.ic,'sic')+' زعيم</span>':'')+'</div>';
  html+='<div class="card gold" style="padding:5px 8px"><div class="sgrid" style="margin-top:0;gap:5px">'+
    '<div class="sbox" style="padding:3px 8px"><span>قوة الفريق ('+ar((S.team||[]).length)+')</span><b style="font-size:13px;color:'+(tp>=st.power?'#8fe07a':'#ff9d8c')+'">'+fmtS(tp)+'</b></div>'+
    '<div class="sbox" style="padding:3px 8px"><span>قوة العدو</span><b class="gold" style="font-size:13px">'+fmt(st.power)+'</b></div></div></div>';
  const teamNames=(S.team||[]).map(id=>HERO_DEFS[id]?HERO_DEFS[id].short||HERO_DEFS[id].name:'').filter(Boolean);
  if(!teamNames.length)html+='<div class="card" style="margin-top:6px;padding:4px 8px"><div class="tiny">مفيش أبطال في الفريق — اختار من شاشة الأبطال</div></div>';
  const diff=st.power/Math.max(1,tp);
  const dl=diff<0.7?'سهلة':diff<1.05?'متوازنة':diff<1.5?'صعبة':'خطيرة';
  const dc=diff<0.7?'#8fe07a':diff<1.05?'#f0d08a':diff<1.5?'#ffb066':'#ff8a78';
  const foeId=((S.team||[]).indexOf(st.hero)>=0)?(HERO_DEFS.map((_,x)=>x).find(x=>(S.team||[]).indexOf(x)<0)||st.hero):st.hero;
  const t3=Math.ceil(st.power*1.35), t2=Math.ceil(st.power*1.05);
  const tip=tp<st.power*0.85?'قوة فريقك أقل من العدو. درّب أبطالك أو ارفع نجومهم.'
    :tp<st.power*1.05?'المعركة متقاربة. ممكن تكسب وممكن تخسر.'
    :'عندك أفضلية واضحة.';
  html+='<div class="card stcard" style="margin-top:6px;padding:5px 8px">'+
    '<div class="row" style="align-items:center;gap:5px">'+
    '<span class="sic" style="width:18px;height:18px;flex:none">'+ICONS.hero+'</span>'+
    '<span style="flex:0 1 auto;min-width:0;font-weight:800;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+HERO_DEFS[foeId].name+'</span>'+
    '<span class="chip" style="flex:none;font-size:10.5px;padding:1px 7px;border-color:'+dc+'66;color:'+dc+';font-weight:800">'+dl+'</span>'+
    '<span class="sp"></span></div>'+
    '<div class="tiny" style="margin-top:3px;line-height:1.55;color:var(--txt)">محتاج '+ar(3)+' نجوم بقوة '+
      '<b class="gold" style="font-size:12px">'+fmtFull(t3)+'</b> عشان تعدّي — '+tip+'</div>'+
    '</div>';
  /* كارت المكافأة: حاجة حقيقية تملأ الوسط بدل الفراغ */
  html+='<div class="card stcard" style="margin-top:6px;padding:6px 9px">'+
    '<div class="row" style="gap:6px"><span class="sic" style="width:16px;height:16px;flex:none">'+icon(st.boss?'trophy':'gem','sic')+'</span>'+
    '<b style="font-size:11.5px">'+(st.boss?'مكافأة الزعيم':'مكافأة المرحلة')+'</b><span class="sp"></span></div>'+
    '<div class="costs" style="margin-top:5px">'+
      '<span class="cost">'+icon('star','ric')+fmtFull(st.medals)+' ميدالية</span>'+
      (st.gems?'<span class="cost">'+icon('gem','ric')+fmtFull(st.gems)+' جوهرة</span>':'')+
      (st.boss?'<span class="cost" style="border-color:rgba(216,169,79,.65);color:#8a5a10;font-weight:900">'+st.boss.trophy+'</span>':'')+
    '</div>'+
    (st.boss?'<div class="tiny" style="margin-top:5px;line-height:1.5">'+st.boss.title+' — أقوى '+ar(40)+'٪ من مرحلة '+ar(st.n-1)+'، ومكافأته ×'+ar(3)+' ميداليات.</div>':'')+
    '</div>';
  html+='<div class="stkfoot"><button class="btn block" id="fight">ابدأ المعركة</button></div></div></div>';
  renderView(html);
  Q('#fight').onclick=()=>heroBattle(i);
}
/* نمط «تعزيزات»: قبل المعركة اختيار — تعزيزات بتقوّي الفريق بس بتاخد من الغنيمة */
function heroBattle(i,reinf){
  const st=stageInfo(i);
  if(reinf===undefined){
    const box=document.getElementById('sheetwrap');
    const h='<div class="sheet sheet-mid" style="width:min(430px,94%);border-radius:16px;border:1.6px solid var(--line)">'+
      '<div class="sh-head"><div><div class="sh-title">تعزيزات وصلت</div><div class="sh-sub">قبل ما تدخل '+st.name+'</div></div>'+
      '<button class="sh-x" data-x="1">✕</button></div><div class="sh-body">'+
      '<div class="tiny" style="line-height:1.7">فصيل من الحامية عرض ينزل معاك. بيقوّي فريقك +35%، بس بياخد نصيبه من الغنيمة (×0.6).</div>'+
      '<div class="row" style="margin-top:6px"><span class="tiny">قوة فريقك</span><span class="sp"></span><b>'+fmtFull(teamPower())+'</b></div>'+
      '<div class="row" style="margin-top:3px"><span class="tiny">قوة المرحلة</span><span class="sp"></span><b class="gold">'+fmtFull(st.power)+'</b></div>'+
      '</div><div class="sh-foot" style="display:flex;gap:6px">'+
      '<button class="btn" id="hAlone" style="flex:1">كمّل لوحدك<small style="display:block;font-size:10px;opacity:.9">غنيمة كاملة</small></button>'+
      '<button class="btn ghost" id="hReinf" style="flex:1">خد التعزيزات<small style="display:block;font-size:10px;opacity:.75">+35% قوة · غنيمة ×0.6</small></button>'+
      '</div></div>';
    showSheet(h);
    box.classList.add('mid');   /* توسيط رأسي حقيقي: فراغ فوق = فراغ تحت */
    const a=document.getElementById('hAlone'), r=document.getElementById('hReinf');
    if(a)a.onclick=()=>{closeSheet();heroBattle(i,false);};
    if(r)r.onclick=()=>{closeSheet();heroBattle(i,true);};
    return;
  }
  const lootMul=reinf?0.6:1;
  const tp=Math.round(teamPower()*(reinf?1.35:1));
  const ratio=tp/Math.max(1,st.power);
  const win=ratio>0.85||Math.random()<clamp((ratio-0.5)*1.4,0.05,0.95);
  const stars=!win?0:ratio>1.35?3:ratio>1.05?2:1;
  let html='<div style="position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#241608,#080502)">'+
    '<div style="text-align:center"><div id="hbanim" class="sic" style="width:34px;height:34px;margin:0 auto">'+ICONS.sword+'</div><div id="hbtext" class="gold" style="margin-top:8px;font-size:15px;font-weight:800">المعركة...</div></div></div>';
  renderView(html);
  let t=0;
  const iv=setInterval(()=>{
    t++;
    const b=Q('#hbanim');
    if(b)b.innerHTML=(t%2?ICONS.sword:ICONS.shield);
    if(t>=3){
      clearInterval(iv);
      if(win){
        if(stars>(S.stars[i]||0))S.stars[i]=stars;
        if(i===(S.stage||0))S.stage=i+1;
        S.heroes[st.hero].medals+=Math.round(st.medals*lootMul);
        if(st.gems)S.gems+=Math.round(st.gems*lootMul);
        S.heroes[st.hero].lv+=1;
        awardQuest('stage');
        if(typeof sfx==='function')sfx('win');
        vib([12,40,18]);
        save();
        showHeroResult(true,stars,st,reinf);
      }else{
        save();showHeroResult(false,0,st);
      }
    }
  },500);
}
function showHeroResult(win,stars,st,reinf){
  const reinfLine=reinf?'<div class="tiny" style="margin-top:4px;color:#f2c14e">بالتعزيزات: المكافأة ×0.6</div>':'';
  const box=Q('#sheetwrap');
  const html='<div class="sheet" style="width:min(420px,94%);border-radius:16px;border-bottom:1.6px solid var(--line)">'+
    '<div class="sh-head"><div class="sh-title">'+(win?'انتصار':'هزيمة')+'</div></div>'+
    '<div class="sh-body" style="text-align:center">'+
    '<div class="sic" style="width:30px;height:30px;margin:0 auto">'+(win?ICONS.trophy:ICONS.skull)+'</div>'+
    (win?'<div class="gold" style="margin-top:6px;font-size:18px">'+'★'.repeat(stars)+'</div>':'')+
    (win&&st.boss?'<div class="tiny" style="margin-top:5px;font-weight:800;color:'+(st.boss.col||'#f2c14e')+'">'+st.boss.trophy+' بقى في خزنتك</div>':'')+
    '<div class="tiny" style="margin-top:6px">'+(win?'+'+ar(Math.round(st.medals*(reinf?0.6:1)))+' ميدالية لـ'+HERO_DEFS[st.hero].name+(st.gems?' · +'+ar(Math.round(st.gems*(reinf?0.6:1)))+' جوهرة':''):'قوّي فريقك وارجع')+'</div>'+
    reinfLine+
    '</div><div class="sh-foot"><button class="btn block" id="hclose">تمام</button></div></div>';
  box.classList.remove('hidden');
  box.innerHTML='<div id="sheet">'+html+'</div>';
  Q('#hclose').onclick=()=>{closeSheet();openCampaign();};
}

/* ===== الأبحاث ===== */
const RESEARCH={
  eco_build:{ar:'سرعة البناء',branch:'eco',max:10,cost:{gold:300},time:90,desc:'كل مستوى يقلل وقت البناء 5٪'},
  eco_prod:{ar:'إنتاج الموارد',branch:'eco',max:10,cost:{gold:400},time:120,desc:'كل مستوى يزيد الإنتاج 5٪'},
  eco_store:{ar:'سعة التخزين',branch:'eco',max:10,cost:{gold:350},time:110,desc:'كل مستوى يزيد سعة المخازن 10٪'},
  mil_atk:{ar:'هجوم الجيش',branch:'mil',max:10,cost:{gold:500},time:150,desc:'كل مستوى يزيد هجوم الجنود 4٪'},
  mil_def:{ar:'دفاع الجيش',branch:'mil',max:10,cost:{gold:450},time:140,desc:'كل مستوى يقلل ضرر العدو 3٪'},
  mil_hp:{ar:'صحة الجيش',branch:'mil',max:10,cost:{gold:450},time:140,desc:'كل مستوى يزيد صحة الجنود 4٪'},
  def_wall:{ar:'صحة السور',branch:'def',max:10,cost:{gold:400},time:130,desc:'كل مستوى يزيد صحة السور 8٪'},
  def_trap:{ar:'قوة الفخاخ',branch:'def',max:10,cost:{gold:400},time:130,desc:'كل مستوى يزيد الفخاخ 6٪'},
  def_militia:{ar:'عديد الميليشيا',branch:'def',max:10,cost:{gold:450},time:140,desc:'كل مستوى يزيد عدد الميليشيا وصحتها في الدفاع 5٪'}
};
const BRANCHES={eco:'الاقتصاد',mil:'الجيش',def:'الدفاع'};

const RESEARCH_IC={eco_build:'hammer',eco_prod:'food',eco_store:'chest',
  mil_atk:'sword',mil_def:'shield',mil_hp:'heart',def_wall:'castle',def_trap:'skull',def_militia:'troop'};
function openResearch(){setNav("research");
  if(!S.bld.academy){toast('ابني الأكاديمية الأول','bad');return;}
  const lvl=S.bld.academy;
  let html='<div class="vhead">'+backBtn()+'<h2>الأبحاث</h2><span class="sp"></span><span class="chip">أكاديمية '+ar(lvl)+'</span></div>';
  if(S.rq){
    const left=(S.rq.start+S.rq.dur*1000-now())/1000;
    html+='<div class="card gold" style="margin-bottom:7px"><div class="row"><span class="chip">بحث جاري</span><span class="sp"></span><b class="gold">'+fmtT(left)+'</b></div>'+
      '<div class="bar" style="margin-top:5px"><i style="width:'+pctOf(S.rq)+'%"></i></div></div>';
  }
  html+='<div class="rgrid3 fill">';
  for(const b in BRANCHES){
    html+='<div class="card"><b style="font-size:11.5px">'+BRANCHES[b]+'</b><div class="rlist">';
    for(const k in RESEARCH){
      const r=RESEARCH[k];
      if(r.branch!==b)continue;
      const lv2=S.res_nodes[k]||0;
      const c=researchCost(k,lv2);
      const maxed=lv2>=r.max;
      html+='<div class="row rrow" style="gap:7px"><span class="ricb ricb-'+b+'">'+(ICONS[RESEARCH_IC[k]||'book']||'')+'</span>'+
        '<div style="flex:1 1 auto;min-width:0"><div style="font-size:11px">'+r.ar+' <b class="gold">'+ar(lv2)+'/'+ar(r.max)+'</b></div><div class="tiny" style="font-size:11px;line-height:1.35">'+r.desc.replace(/(\d+)٪/g,'\u00A0$1٪')+'</div></div>'+
        '<button class="btn sm '+(maxed?'off':'')+'" data-res="'+k+'" '+(maxed||S.rq?'disabled':'')+'>'+(maxed?'تم':fmt(c.gold))+'</button></div>';
    }
    const tot=Object.keys(RESEARCH).filter(k=>RESEARCH[k].branch===b).reduce((a,k)=>a+RESEARCH[k].max,0);
    const got=Object.keys(RESEARCH).filter(k=>RESEARCH[k].branch===b).reduce((a,k)=>a+(S.res_nodes[k]||0),0);
    html+='</div>';
    html+='<div class="tiny" style="padding-top:6px;border-top:1px solid rgba(255,255,255,.07);color:#6f6350">مبحوث '+frac(ar(got),ar(tot))+'</div>';
    html+='</div>';
  }
  html+='</div>';
  renderView(html,openResearch);
  {const _v=Q('#view');if(_v)_v.classList.add('rview');}
  QA('[data-res]').forEach(b=>b.onclick=()=>startResearch(b.dataset.res));
  const db=Q('#docbtn'); if(db)db.onclick=()=>openDoctrine();
}
/* ===== التخصص: قرار واحد في أول ١٠ دقايق، وبيغيّر كل حاجة بعده ===== */
const DOCS={
  eco:{ar:'تخصص الاقتصاد',ic:'food',col:'#7fc95a',
    lines:['إنتاج كل الموارد +٢٥٪','وقت البناء −١٥٪'],
    say:'مدينتك هتكبر أسرع، لكن جيشك هيفضل على قده.'},
  war:{ar:'تخصص الحرب',ic:'sword',col:'#d8693f',
    lines:['قوة الجيش +١٨٪','وقت التدريب −٢٠٪'],
    say:'جيشك هيبقى أقوى من نفس المستوى، لكن بنائك هيتأخر.'}
};
function docInfo(k){return DOCS[k]||null;}
function openDoctrine(){
  setNav("research");
  const cur=S.doc;
  let html='<div class="vhead">'+backBtn()+'<h2>تخصصك</h2><span class="sp"></span>'+
    '<span class="chip">'+(cur?docInfo(cur).ar:'لسه ما اخترتش')+'</span></div>';
  html+='<div class="card" style="margin-bottom:8px"><div style="font-size:11.5px;line-height:1.7">'+
    'اختيار واحد بس، وبيغيّر طريقة لعبك كلها. لو اخترت الاقتصاد مش هتاخد قوة جيش، ولو اخترت الحرب مش هتاخد سرعة بناء.'+
    '</div></div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
  for(const k in DOCS){
    const d=DOCS[k], on=cur===k;
    html+='<div class="card'+(on?' gold':'')+'" style="border-color:'+(on?d.col:'transparent')+'">'+
      '<div class="row" style="gap:6px"><span class="sic" style="color:'+d.col+'">'+(ICONS[d.ic]||'')+'</span><b style="font-size:12px">'+d.ar+'</b></div>'+
      '<div style="margin-top:5px">'+d.lines.map(t=>'<div class="tiny" style="font-size:11.5px;line-height:1.7;color:#2f6b28">✔ '+t+'</div>').join('')+'</div>'+
      '<div class="tiny" style="margin-top:4px;line-height:1.6">'+d.say+'</div>'+
      (on?'<div class="tiny" style="margin-top:6px;font-weight:800;color:'+d.col+'">تخصصك الحالي</div>':
        (cur?'':'<button class="btn sm block" style="margin-top:6px" data-doc="'+k+'">اختار '+d.ar+'</button>'))+
      '</div>';
  }
  html+='</div>';
  if(cur){
    const canSwap=(S.bld.castle||1)>=10;
    html+='<div class="card" style="margin-top:8px"><div class="tiny" style="line-height:1.7">'+
      (canSwap?'تقدر تغيّر تخصصك مرة واحدة بـ'+fmtFull(1500)+' ذهب — بس الاختيار الأول مجاني ومش هيتكرر.'
              :'التغيير بيفتح على القلعة مستوى ١٠ بـ'+fmtFull(1500)+' ذهب.')+'</div>'+
      (canSwap?'<button class="btn ghost sm block" style="margin-top:6px" data-docswap="1">غيّر التخصص — '+fmtFull(1500)+' ذهب</button>':'')+
      '</div>';
  }
  renderView(html,openDoctrine);
  QA('[data-doc]').forEach(b=>b.onclick=()=>pickDoctrine(b.dataset.doc));
  const sw=Q('[data-docswap]'); if(sw)sw.onclick=()=>swapDoctrine();
}
function pickDoctrine(k){
  if(!DOCS[k]||S.doc)return;
  S.doc=k;S.docSeen=true;
  save();renderAll();openDoctrine();
  toast('تخصصك: '+DOCS[k].ar,'good');
}
function swapDoctrine(){
  if(!S.doc)return;
  if((S.bld.castle||1)<10){toast('التغيير من القلعة ١٠','bad');return;}
  if((S.res.gold||0)<1500){toast('ذهب غير كافي','bad');return;}
  S.res.gold-=1500;
  S.doc=S.doc==='eco'?'war':'eco';
  save();renderAll();openDoctrine();
  toast('تخصصك بقى '+DOCS[S.doc].ar,'good');
}
/* عرض تلقائي مرة واحدة أول ما الأكاديمية تخلص — القرار لازم يحصل بدري */
function maybeDoctrine(){
  if(S.doc||S.docSeen)return;
  if((S.bld.academy||0)<1)return;
  if(!Q('#view').classList.contains('hidden'))return;
  if(typeof qDone==='function'&&!qDone())return;
  S.docSeen=true;save();
  openDoctrine();
}
function researchCost(k,lv){
  const r=RESEARCH[k];
  return {gold:Math.round(r.cost.gold*Math.pow(1.6,lv))};
}
function startResearch(k){
  if(S.rq){toast('بحث واحد في المرة','bad');return;}
  const lv=S.res_nodes[k]||0;
  if(lv>=RESEARCH[k].max){toast('وصل لأقصى مستوى','bad');return;}
  const c=researchCost(k,lv);
  if(S.res.gold<c.gold){toast('ذهب غير كافي','bad');return;}
  S.res.gold-=c.gold;
  const dur=Math.round(RESEARCH[k].time*Math.pow(1.35,lv)/(1+0.05*(S.bld.academy||0)));
  S.rq={key:k,start:now(),dur:dur};
  save();renderAll();openResearch();toast('بدأ البحث');
}
