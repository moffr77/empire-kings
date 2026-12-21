/* ===== ملوك الإمبراطورية — النواة: أدوات، بيانات، حالة، اقتصاد ===== */
'use strict';
/* ===== الوضع الليلي/النهاري ===== */
const THEME_KEY='ek_theme';
const EKTheme={
  get(){try{const t=localStorage.getItem(THEME_KEY);return t==='night'?'night':'day';}catch(e){return 'day';}},
  set(t){
    t=(t==='day')?'day':'night';
    document.documentElement.setAttribute('data-theme',t);
    try{localStorage.setItem(THEME_KEY,t);}catch(e){}
    const m=document.querySelector('meta[name=theme-color]');
    if(m)m.setAttribute('content',t==='day'?'#f2ece0':'#07080b');
    return t;
  },
  toggle(){return this.set(this.get()==='day'?'night':'day');}
};
EKTheme.set(EKTheme.get());

const Q=(s,r)=>(r||document).querySelector(s);
const QA=(s,r)=>Array.prototype.slice.call((r||document).querySelectorAll(s));
function el(tag,cls,html){const d=document.createElement(tag);if(cls)d.className=cls;if(html!=null)d.innerHTML=html;return d;}
const APP_VER='0.9.68';
/* أرقام عربية-هندية في كل الواجهة — مفيش رقم لاتيني على أي شاشة */
const AR_D='٠١٢٣٤٥٦٧٨٩';
const AR_SEP='٬';            /* فاصل الآلاف العربي */
/* كل رقم اللاعب بيشوفه بيتحوّل هنا — مفيش رقم لاتيني على أي شاشة */
function toAr(v){return String(v).replace(/(\d)\.(\d)/g,'$1\u066B$2').replace(/[0-9]/g,d=>AR_D[+d]);}
function ar(v){return toAr(v);}
/* ===== شبكة أمان الأرقام =====
   أي نص بيوصل للاعب لازم يبقى عربي-هندي، حتى لو حد كتب رقم لاتيني في سترينج.
   بتمشي على كل text node بعد أي رسم وبتستبدل [0-9] و«%»، وبتتخطى [data-lat] والـinputs. */
const AR_OBS_SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,SVG:1};
const AR_RUN=/\u00D7?[\u0660-\u0669]+(?:[.\u066B\u066C][\u0660-\u0669]+)*/g;
function arFixText(node){
  let t=node.nodeValue;
  if(!t)return;
  if(t.indexOf('%')<0&&!/[0-9]/.test(t)&&!/[\u0660-\u0669]/.test(t))return;
  t=t.replace(/(\d)\.(\d)/g,'$1\u066B$2').replace(/[0-9]/g,d=>AR_D[+d]).replace(/%/g,'٪')
     .replace(/([\u0660-\u0669])\.([\u0660-\u0669])/g,'$1\u066B$2');
  if(t!==node.nodeValue)node.nodeValue=t;
  /* الأرقام بتتلف في span.num عشان تكبر وتبقى أتقل بصريًا من النص حواليها */
  const par=node.parentElement;
  if(!par||par.classList.contains('num'))return;
  if(par.tagName==='SCRIPT'||par.tagName==='STYLE')return;
  /* ممنوع نلف حاجة جوه SVG أو عنوان أو option: سبان HTML جوه SVG بيكسر الرسم */
  if(par.closest&&par.closest('svg,title,option,select,textarea,script,style'))return;
  if(!/[\u0660-\u0669]/.test(t))return;
  AR_RUN.lastIndex=0;
  if(!AR_RUN.test(t))return;
  AR_RUN.lastIndex=0;
  const frag=document.createDocumentFragment();
  let last=0,m;
  while((m=AR_RUN.exec(t))){
    if(m.index>last)frag.appendChild(document.createTextNode(t.slice(last,m.index)));
    const sp=document.createElement('span');
    sp.className='num';
    const big=par.matches&&par.matches('.nbstats b,.sh-body .row b,.row b.dec,.nbstats .gold');
    sp.style.cssText='font-size:'+(big?'1.55em':'1.32em')+';font-weight:700;line-height:1;display:inline-block;vertical-align:-.06em';
    sp.textContent=m[0];
    frag.appendChild(sp);
    last=m.index+m[0].length;
  }
  if(last<t.length)frag.appendChild(document.createTextNode(t.slice(last)));
  if(node.parentNode)node.parentNode.replaceChild(frag,node);
}
function arFixNode(root){
  if(!root)return;
  if(root.nodeType===3){arFixText(root);return;}
  if(root.nodeType!==1)return;
  if(AR_OBS_SKIP[root.tagName])return;
  if(root.dataset&&'lat' in root.dataset)return;
  /* بنجمع النصوص الأول: التعديل أثناء المرور بالـTreeWalker بيخلي المرور يتخطى عُقد */
  const nodes=[];const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
  let n;
  while((n=w.nextNode()))nodes.push(n);
  for(const t of nodes)arFixText(t);
}
function arDigitsWatch(){
  arFixNode(document.body);
  const mo=new MutationObserver(muts=>{
    for(const m of muts){
      if(m.type==='characterData'){arFixText(m.target);continue;}
      for(const n of m.addedNodes){
        if(n.nodeType===1&&n.dataset&&'lat' in n.dataset)continue;
        arFixNode(n);
      }
    }
  });
  mo.observe(document.body,{childList:true,subtree:true,characterData:true});
}
/* كسر رقمي بالكلام: «٤٠ من ٢٣» — مفيش سلاش يتلخبط في الاتجاه */
function frac(a,b){return a+' / '+b;}
/* قاعدة الأرقام الموحدة في اللعبة كلها (أرقام عربية-هندية):
   أقل من 10,000 = رقم كامل بفاصل «٩٨٤ · ١٬٣٠٠» · أكبر = «١٠٣ ألف» · مليون وطالع = «٢ مليون» */
function grp3(a){return String(a).replace(/\B(?=(\d{3})+(?!\d))/g,AR_SEP);}
function shortUnit(a){
  if(a<995000){const k=a/1000;const s=k<10?(Math.round(k*10)/10).toFixed(1).replace(/\.0$/,''):String(Math.round(k));return s+' ألف';}
  if(a<995e6){const m=a/1e6;return (m<10?(Math.round(m*10)/10).toFixed(1).replace(/\.0$/,''):String(Math.round(m)))+' مليون';}
  const b=a/1e9;return (b<10?(Math.round(b*10)/10).toFixed(1).replace(/\.0$/,''):String(Math.round(b)))+' مليار';
}
function fmt(n){
  n=Math.round(Number(n)||0);
  const a=Math.abs(n), sg=n<0?'-':'';
  if(a<10000)return sg+toAr(grp3(a));
  return sg+toAr(shortUnit(a));
}
/* رقم كامل بالفواصل — للبوكسات اللي القرار بيتبني عليها (مفيش اختصار) */
function fmtFull(n){
  n=Math.round(Number(n)||0);
  return (n<0?'-':'')+toAr(grp3(Math.abs(n)));
}
function fmtBar(n){
  /* الاختصار — للشريط العلوي والخانات الضيقة */
  n=Math.round(Number(n)||0);
  const a=Math.abs(n), sg=n<0?'-':'';
  if(a<1000)return sg+toAr(a);
  return sg+toAr(shortUnit(a));
}

/* fmtS: أرقام القوة/النتائج (مش تكاليف) — بتتكتب بالكلام لما تكبر عشان تتقري */
function fmtS(n){return fmt(n);}
/* اهتزاز خفيف عند الضغط على زرار كبيرة — بيشتغل على الموبايل وبيسكت على المتصفح */
function vib(ms){
  try{if(!sfxOn())return;if(navigator&&navigator.vibrate)navigator.vibrate(ms||8);}catch(e){}
}
function fmtT(s){
  s=Math.max(0,Math.round(Number(s)||0));
  if(s<60)return ar(s)+'ث';
  const m=Math.floor(s/60),ss=s%60;
  if(m<60)return ar(m)+'د'+(ss?(' '+ar(ss)+'ث'):'');
  const h=Math.floor(m/60),mm=m%60;
  if(h<24)return ar(h)+'س'+(mm?(' '+ar(mm)+'د'):'');
  const d=Math.floor(h/24),hh=h%24;
  return ar(d)+'ي'+(hh?(' '+ar(hh)+'س'):'');
}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function now(){return Date.now();}
function shade(hex,amt){
  let c=hex.replace('#','');
  if(c.length===3)c=c.split('').map(x=>x+x).join('');
  let r=parseInt(c.substr(0,2),16),g=parseInt(c.substr(2,2),16),b=parseInt(c.substr(4,2),16);
  r=clamp(Math.round(r+(amt>0?(255-r)*amt:r*amt)),0,255);
  g=clamp(Math.round(g+(amt>0?(255-g)*amt:g*amt)),0,255);
  b=clamp(Math.round(b+(amt>0?(255-b)*amt:b*amt)),0,255);
  return '#'+[r,g,b].map(x=>('0'+x.toString(16)).slice(-2)).join('');
}

/* ===== الموارد ===== */
const RES={
  food:{ar:'طعام',col:'#8fd14f'},
  wood:{ar:'خشب',col:'#c98b4b'},
  stone:{ar:'حجر',col:'#a9b2bd'},
  ore:{ar:'خام',col:'#7fb2c9'},
  gold:{ar:'ذهب',col:'#f2c14e'}
};
const RESK=['food','wood','stone','ore','gold'];

/* ===== المباني ===== */
const BLD={
  castle:{ar:'القلعة الرئيسية',desc:'قلب المملكة، كل مستوى يفتح مباني وجنودًا أكثر',max:25,gx:6.9,gy:4.4,w:2.6,d:2.6,h:2.6,
    base:{wood:900,stone:600,gold:300},bt:45,unlock:0},
  wall:{ar:'السور',desc:'يحمي المدينة ويفعّل الفخاخ',max:25,gx:2.2,gy:1.4,w:11.6,d:11.4,h:0.9,
    base:{wood:600,stone:900,gold:200},bt:40,unlock:0,ring:true},
  farm:{ar:'مزرعة الطعام',desc:'تنتج الطعام لجيشك',max:25,gx:0.7,gy:4.4,w:2.0,d:2.0,h:0.9,prod:'food',rate:1400,
    base:{wood:400,stone:200,gold:100},bt:30,unlock:0},
  lumber:{ar:'المنشرة',desc:'تنتج الخشب للبناء',max:25,gx:13.5,gy:2.5,w:2.0,d:2.0,h:0.9,prod:'wood',rate:1300,
    base:{wood:200,stone:400,gold:100},bt:30,unlock:0},
  mine:{ar:'منجم الحديد',desc:'ينتج الخام والحجر',max:25,gx:3.2,gy:9.4,w:2.0,d:2.0,h:0.9,prod:'ore',rate:1000,stone:true,
    base:{wood:350,stone:350,gold:120},bt:30,unlock:0},
  gold:{ar:'منجم الذهب',desc:'ينتج الذهب',max:25,gx:0.5,gy:8.6,w:2.0,d:2.0,h:0.9,prod:'gold',rate:620,
    base:{wood:450,stone:400,gold:150},bt:40,unlock:1},
  barracks:{ar:'الثكنات',desc:'تدرّب المشاة',max:25,gx:3.2,gy:4.6,w:1.4,d:1.4,h:1.0,
    base:{wood:700,stone:500,gold:250},bt:50,unlock:0},
  stable:{ar:'إسطبل الفرسان',desc:'يسرّع تدريب الفرسان ويقوّيهم',max:25,gx:5.0,gy:7.3,w:1.8,d:1.6,h:1.0,
    base:{wood:800,stone:500,gold:300},bt:55,unlock:4},
  range:{ar:'ميدان الرماية',desc:'يسرّع تدريب الرماة ويقوّيهم',max:25,gx:8.0,gy:7.5,w:1.6,d:1.8,h:0.9,
    base:{wood:750,stone:450,gold:280},bt:55,unlock:4},
  workshop:{ar:'ورشة الحصار',desc:'تبني معدات الحصار وتقوّيها',max:25,gx:10.6,gy:7.3,w:1.4,d:1.4,h:1.0,
    base:{wood:800,stone:800,gold:400},bt:75,unlock:10},
  academy:{ar:'الأكاديمية',desc:'الأبحاث وجنود أعلى',max:25,gx:4.8,gy:2.4,w:1.4,d:1.4,h:1.2,
    base:{wood:800,stone:600,gold:300},bt:60,unlock:0},
  manor:{ar:'قاعة التحالف',desc:'ترفع قوة الجيش وسرعة التدريب',max:25,gx:11.5,gy:3.9,w:1.4,d:1.4,h:1.0,
    base:{wood:900,stone:700,gold:400},bt:70,unlock:3},
  vault:{ar:'المستودع',desc:'يزيد سعة التخزين ويحمي الموارد',max:25,gx:11.4,gy:5.7,w:1.4,d:1.4,h:0.9,
    base:{wood:600,stone:900,gold:250},bt:60,unlock:5},
  infirmary:{ar:'المستشفى',desc:'يعالج الجرحى بدل القتلى',max:25,gx:2.9,gy:6.8,w:1.4,d:1.4,h:0.9,
    base:{wood:700,stone:600,gold:300},bt:65,unlock:6},
  embassy:{ar:'السفارة',desc:'تزيد غنائم الغزو وتقلل خسائر الدفاع',max:25,gx:6.5,gy:9.0,w:1.4,d:1.4,h:1.0,
    base:{wood:900,stone:700,gold:500},bt:80,unlock:12},
  watchtower:{ar:'برج المراقبة',desc:'ينذر بالهجوم ويقلل قوة العدو',max:25,gx:10.4,gy:2.2,w:1.3,d:1.3,h:2.0,
    base:{wood:500,stone:900,gold:250},bt:60,unlock:8},
  /* ===== 3 مباني جديدة — كل واحد تأثيره رقمي وبيبان في شاشة تانية ===== */
  market:{ar:'السوق',desc:'التجار يزودوا دخل الذهب 6٪ لكل مستوى',max:25,gx:9.8,gy:4.0,w:1.6,d:1.4,h:1.0,
    base:{wood:800,stone:500,gold:300},bt:55,unlock:2},
  smith:{ar:'الحدّاد',desc:'يزوّد هجوم الجيش 3٪ لكل مستوى',max:25,gx:11.4,gy:2.0,w:1.5,d:1.4,h:1.0,
    base:{wood:700,stone:800,gold:350},bt:60,unlock:3},
  beacon:{ar:'برج النار',desc:'يقوّي دفاع المدينة 5٪ لكل مستوى',max:25,gx:7.4,gy:1.7,w:1.3,d:1.3,h:1.4,
    base:{wood:600,stone:900,gold:250},bt:65,unlock:4}
};
const BLDK=Object.keys(BLD);

const CASTLE_REQ={
  2:['wall',1],3:['farm',2],4:['lumber',2],5:['gold',2],6:['barracks',5],
  7:['wall',6],8:['academy',7],9:['manor',8],10:['barracks',9],11:['watchtower',10],
  12:['wall',11],13:['infirmary',12],14:['academy',13],15:['vault',14],16:['manor',15],
  17:['watchtower',16],18:['barracks',17],19:['infirmary',18],20:['academy',19],
  21:['manor',20],22:['wall',21],23:['vault',22],24:['workshop',23],25:['academy',24]
};

/* ===== توازن اللعبة =====
   التكلفة كانت بتنمو 1.42 لكل مستوى: مستوى ٢٥ كان مستحيل في الشهر.
   دلوقتي النمو 1.27 (٤-٦ أيام للقلعة ٢٥) وبداية أغلى ×3 عشان أول ترقية تبقى قرار. */
const COST_EARLY=3, COST_RATIO=1.29, TIME_RATIO=1.20, PROD_EXP=1.85;
function cost(b,lvl){
  const d=BLD[b], f=COST_EARLY*Math.pow(COST_RATIO,lvl-1), out={};
  for(const k in d.base) out[k]=Math.round(d.base[k]*f/10)*10;
  /* من مستوى ١٣ وطالع: الخام والحجر بيبقوا العنق الحقيقي —
     إنتاجهم أبطأ من الطعام والخشب، والغارة هي اللي بتغطي الفرق. */
  if(lvl>=13){
    /* خام إضافي من مستوى ١٣: إنتاجه أبطأ مورد في اللعبة، والغارة بقت مصدره الأساسي */
    const addOre=Math.round((out.wood||0)*0.55/10)*10;
    out.ore=(out.ore||0)+addOre;
    if(out.stone)out.stone=Math.round(out.stone*1.45/10)*10;
  }
  return out;
}
function btime(b,lvl){
  const d=BLD[b];
  return Math.round(d.bt*Math.pow(TIME_RATIO,lvl-1));
}
function prodRate(b,lvl){
  const d=BLD[b];
  if(!d.prod)return 0;
  const castleLv=S.bld.castle||1;
  return Math.round(d.rate*(1+0.55*(Math.max(1,lvl)-1))*(1+0.02*(castleLv-1)));
}
function capOf(lvl){return Math.round(7000*Math.pow(Math.max(1,lvl),1.85));}
function storageCap(){
  const c=capOf(S.bld.castle||1);
  const v=S.bld.vault||0;
  return Math.round(c*(1+0.055*Math.max(0,v)));
}

/* ===== الحالة ===== */
const SAVE_KEY='qal3a_save_v1';
let S=null;

function freshNeighbors(){
  const names=['لورد الظلام','أمير الرمال','سيدة الحديد','فارس النار','شيخ الجبال','ملك البحر','سيف الشمال','ظل الواحة','حاكم القلاع','تاج الفجر'];
  /* تنويع مقصود: واحد ضعيف تقدر عليه من أول يوم، وواحد أقوى منك بكتير كتهديد بعيد،
     وكل جار له طبع بيبان في أرقامه (دفاعي = سور وفخاخ أعلى، غني = غنيمة أكبر) */
  const LVS   =[2,3,5,7,9,10,12,13,15,16];
  const SPREAD=[0.45,0.70,0.85,1.05,1.20,1.45,1.15,1.75,1.30,1.55];
  const ARCH  =['هجومي','متوازن','دفاعي','غني','هجومي','دفاعي','متوازن','هجومي','غني','دفاعي'];
  const out=[];
  for(let i=0;i<10;i++){
    const lv=LVS[i], arch=ARCH[i];
    const wallMul=arch==='دفاعي'?1.9:arch==='هجومي'?0.8:1;
    const lootMul=arch==='غني'?1.7:1;
    out.push({id:i,name:names[i],arch:arch,lv:lv,might:Math.round(1200*Math.pow(1.35,lv)*SPREAD[i]),
      /* الغنيمة بقت «موارد نادرة»: خام وحجر أكتر، وطعام وخشب أقل —
         عشان الغزو يبقى شرط تقدّم مش زيادة على إنتاج بيفيض. */
      loot:{food:Math.round(420*lv*1.6*lootMul),wood:Math.round(480*lv*1.6*lootMul),stone:Math.round(1150*lv*1.6*lootMul),
            ore:Math.round(1450*lv*1.6*lootMul),gold:Math.round(340*lv*1.6*lootMul)},
      wallHp:Math.round(600*lv*1.4*wallMul),traps:Math.round(lv*6*(arch==='دفاعي'?1.6:1)),scouted:false,beaten:0});
  }
  return out;
}

function freshState(){
  return {
    v:1,ts:now(),created:now(),
    res:{food:2000,wood:2400,stone:1200,ore:200,gold:800},
    gems:150,stamina:40,vip:1,vipPts:0,daily:null,marchBoost:false,doc:null,docSeen:false,
    bld:{castle:1,wall:1,farm:1,lumber:1,mine:1,gold:0,barracks:1,academy:1,manor:0,vault:0,infirmary:0,watchtower:0,workshop:0,stable:0,range:0,embassy:0,market:0,smith:0,beacon:0},
    bq:[],rq:null,tq:null,
    army:{inf:[0,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]},
    res_nodes:{eco_build:0,eco_prod:0,eco_store:0,mil_atk:0,mil_def:0,mil_hp:0,def_wall:0,def_trap:0,def_militia:0},
    heroes:null,team:[0,1],stage:0,stars:{},medals:{},exp:[],
    nb:freshNeighbors(),
    reports:[],quests:{},raids:0,
    shieldUntil:0,raidAt:now()+1000*60*45,raidNext:null,
    seen:{},sound:{on:true,vol:0.6},
    stats:{battles:0,wins:0,loot:0,trained:0,built:0,gained:{food:0,wood:0,stone:0,ore:0,gold:0}},
    tut:0
  };
}
/* بنختم وقت الحفظ في S.ts — عليه بيتحسب دخل الغياب. من غيره اللعبة كانت
   بتحسب الغياب من لحظة إنشاء الحفظ، يعني كل فتحة تدي 8 ساعات موارد */
function save(){try{S.ts=now();localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function load(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(!raw)return false;
    const d=JSON.parse(raw);
    if(!d||!d.bld)return false;
    S=d;
    if(!S.res_nodes)S.res_nodes={eco_build:0,eco_prod:0,eco_store:0,mil_atk:0,mil_def:0,mil_hp:0,def_wall:0,def_trap:0};
    if(!S.nb||!S.nb.length)S.nb=freshNeighbors();
    if(!S.army)S.army={inf:[0,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
    if(!S.raidNext)S.raidNext=null;
    if(!S.stars)S.stars={};
    if(typeof S.stamina!=='number'||!isFinite(S.stamina))S.stamina=40;
    if(typeof S.marchBoost!=='boolean')S.marchBoost=false;
    if(S.doc!=='eco'&&S.doc!=='war')S.doc=null;
    if(typeof S.docSeen!=='boolean')S.docSeen=false;
    if(!S.medals)S.medals={};
    /* migration: أي حفظ قديم (0.8 وأقدم) بيتكمل بالحقول الجديدة بدل ما اللعبة تقع */
    const fresh=freshState();
    if(!S.bld)S.bld={};
    BLDK.forEach(k=>{if(typeof S.bld[k]!=='number')S.bld[k]=0;});
    if(!S.res) S.res=fresh.res;
    RESK.forEach(k=>{if(typeof S.res[k]!=='number')S.res[k]=0;});
    if(!S.army)S.army=fresh.army;
    TROOPK.forEach(t=>{if(!Array.isArray(S.army[t]))S.army[t]=[0,0,0,0,0];
      for(let i=0;i<5;i++)if(typeof S.army[t][i]!=='number')S.army[t][i]=0;});
    if(!S.stats)S.stats=fresh.stats;
    if(!S.stats.gained)S.stats.gained={food:0,wood:0,stone:0,ore:0,gold:0};
    ['battles','wins','loot','trained','built'].forEach(k=>{if(typeof S.stats[k]!=='number')S.stats[k]=0;});
    if(!S.q)S.q={i:0,base:{}};
    if(!S.q.base)S.q.base={};
    if(!S.world)S.world=[];
    if(!S.marches)S.marches=[];
    if(!S.bq)S.bq=[];
    if(!S.reports)S.reports=[];
    if(!S.seen)S.seen={};
    if(!S.sound)S.sound={on:true,vol:0.6};
    if(!S.heroes)initHeroes();
    S.v=Math.max(1,S.v||1);
    return true;
  }catch(e){return false;}
}
function resetSave(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}}

/* ===== اقتصاد ===== */
function bldLv(k){return S.bld[k]||0;}
function totalCap(){return storageCap();}
function prodBonus(){return (1+0.05*(S.res_nodes.eco_prod||0)+0.01*(S.vip-1))*(S.doc==='eco'?1.25:1)*(1+allyBonus('prod'));}
function buildSpeed(){return (1/(1+0.05*(S.res_nodes.eco_build||0)))*(S.doc==='eco'?0.85:1)*(1-allyBonus('build'));}

function incomePerHour(){
  const out={food:0,wood:0,stone:0,ore:0,gold:0};
  BLDK.forEach(k=>{
    const d=BLD[k],lv=bldLv(k);
    if(d.prod&&lv>0) out[d.prod]+=prodRate(k,lv);
    if(d.stone&&lv>0) out.stone+=prodRate(k,lv)*0.85;
  });
  // أراضي محتلة على الخريطة — دخل سلبي
  (S.world||[]).forEach(sp=>{
    if(!sp.taken)return;
    const lv=Math.max(1,sp.lv||1), r=Math.round(250*lv);
    if(sp.type==='mine'){out.ore+=r;out.stone+=Math.round(r*0.7);}
    else if(sp.type==='forest'){out.wood+=r;}
    else if(sp.type==='village'){out.gold+=Math.round(r*0.8);out.food+=Math.round(r*0.6);}
    else if(sp.type==='castle'){out.gold+=r;out.stone+=Math.round(r*0.5);out.food+=Math.round(r*0.4);}
    else if(sp.type==='neutral'){out.food+=Math.round(r*0.5);out.wood+=Math.round(r*0.5);}
    else if(sp.type==='monster'){out.gold+=Math.round(r*0.4);}
  });
  const pb=prodBonus();
  for(const k in out)out[k]=Math.round(out[k]*pb);
  // السوق: تجار بيزودوا دخل الذهب — الرقم ده بيبان في كشف الذهب وفي الشريط
  const mk=S.bld.market||0;
  if(mk)out.gold=Math.round(out.gold*(1+0.06*mk));
  return out;
}
function upkeepPerHour(){
  let n=0;
  for(const t in S.army)for(let i=0;i<5;i++)n+=S.army[t][i];
  return Math.round(n*0.35);
}
/* نسبة الغنيمة اللي بتوصل فعليًا — مصدر واحد بيستخدمه كشف الموقع ونتيجة المعركة */
const LOOT_SHARE=0.35;
function lootGain(loot,boost){
  const out={};
  for(const k in (loot||{}))out[k]=Math.round((loot[k]||0)*LOOT_SHARE*(boost?2:1));
  return out;
}
function lootTotalOf(loot){let t=0;for(const k in (loot||{}))t+=loot[k]||0;return t;}
function canPay(r){
  for(const k in r){if((S.res[k]||0)<r[k])return false;}
  return true;
}
function pay(r){for(const k in r){S.res[k]-=r[k];}}
function gainRes(r){
  for(const k in r){S.res[k]=Math.min(totalCap()*2,(S.res[k]||0)+r[k]);}
  trackGain(r);
}
function trackGain(r){
  if(!S||!S.stats)return;
  if(!S.stats.gained)S.stats.gained={food:0,wood:0,stone:0,ore:0,gold:0};
  for(const k in r){if(S.stats.gained[k]!=null)S.stats.gained[k]+=Math.max(0,r[k]||0);}
}

function tickEconomy(dt){
  const inc=incomePerHour(), up=upkeepPerHour();
  const cap=totalCap();
  for(const k in inc){
    let rate=inc[k];
    if(k==='food')rate-=up;
    if(rate<=0&&k==='food'){continue;}
    const _b=S.res[k];
    S.res[k]=clamp(S.res[k]+(rate/3600)*dt,0,cap);
    if(S.res[k]>_b)trackGain({[k]:S.res[k]-_b});
  }
  S.stamina=Math.min(60,S.stamina+dt/180);
  if(typeof maybeRaid==='function')maybeRaid(dt);
}

/* ===== القوة ===== */
function might(){
  let m=0;
  for(const k of BLDK)m+=(S.bld[k]||0)*45;
  for(const t in S.army)for(let i=0;i<5;i++)m+=S.army[t][i]*[2,8,24,36,48][i];
  for(const k in S.res_nodes)m+=(S.res_nodes[k]||0)*60;
  (S.heroes||[]).forEach(h=>{m+=h.lv*30+h.rank*220+(h.grade||0)*400;});
  m+=gearTotal();
  return Math.round(m);
}

/* ===== العتاد ===== */
const GEAR_SLOTS={weapon:'سلاح',armor:'درع',helm:'خوذة',boots:'حذاء',ring:'خاتم',amulet:'قلادة'};
const GEAR_IC={weapon:'blade',armor:'shield',helm:'helmet',boots:'boot',ring:'ring',amulet:'amulet'};
const GEAR_RAR=[{ar:'عادي',mul:1,c:'#b9b9b9'},{ar:'نادر',mul:1.6,c:'#7fc4ff'},{ar:'ملحمي',mul:2.4,c:'#c79bff'},{ar:'أسطوري',mul:3.6,c:'#ffd166'}];
const GEAR_NAMES={
  weapon:['سيف صدئ','سيف الفولاذ','سيف القائد','سيف التنين'],
  armor:['درع جلدي','درع حديدي','درع الفرسان','درع التنين'],
  helm:['خوذة جلد','خوذة حديد','خوذة القائد','تاج الحرب'],
  boots:['حذاء جلد','حذاء حديد','حذاء الريح','حذاء العاصفة'],
  ring:['خاتم نحاس','خاتم فضة','خاتم ياقوت','خاتم الملوك'],
  amulet:['قلادة خشب','قلادة عاج','قلادة ذهب','قلادة الأرواح']
};
function gearInit(){if(!S.gear)S.gear=[];if(!S.eq)S.eq={};if(!S.gid)S.gid=1;}
function gearPower(it){return Math.round((18+it.lv*8)*GEAR_RAR[it.rar].mul);}
function gearTotal(){gearInit();let p=0;for(const sl in S.eq){const it=S.gear.find(g=>g.id===S.eq[sl]);if(it)p+=gearPower(it);}return p;}
function gearById(id){gearInit();return S.gear.find(g=>g.id===id)||null;}
function gearDrop(kind){
  gearInit();
  const chance=kind==='stage'?0.9:(kind==='battle'?0.65:0.4);
  if(Math.random()>chance)return null;
  const slots=Object.keys(GEAR_SLOTS);
  const slot=slots[Math.floor(Math.random()*slots.length)];
  const r=Math.random();
  const rar=kind==='stage'?(r<0.45?1:(r<0.85?2:3)):(r<0.6?0:(r<0.9?1:(r<0.985?2:3)));
  const lv=Math.max(1,Math.min(30,(S.bld.castle||1)+(kind==='stage'?1:0)-(rar>=2?2:0)));
  const it={id:S.gid++,slot:slot,rar:rar,lv:lv};
  S.gear.push(it);save();
  return it;
}
function gearEquip(id){
  gearInit();const it=gearById(id);if(!it)return null;
  const oldId=S.eq[it.slot];S.eq[it.slot]=id;save();
  return oldId?gearById(oldId):null;
}
function gearUnequip(slot){gearInit();if(!S.eq[slot])return;delete S.eq[slot];save();}
function gearSell(id){
  gearInit();const i=S.gear.findIndex(g=>g.id===id);if(i<0)return 0;
  const it=S.gear[i];
  if(S.eq[it.slot]===id)delete S.eq[it.slot];
  const g=Math.round(gearPower(it)*4);
  S.res.gold=(S.res.gold||0)+g;
  S.gear.splice(i,1);save();
  return g;
}

/* ===== الصناعة ===== */
const CRAFT_RAR=[
  {rar:1,need:1,cost:{ore:400,wood:600,gold:300},time:120},
  {rar:2,need:5,cost:{ore:1200,wood:1500,gold:900},time:300},
  {rar:3,need:10,cost:{ore:3000,wood:3500,gold:2200},time:600}
];
function craftInit(){if(!S.craft)S.craft=null;}
function craftWlv(){return S.bld.workshop||0;}
function craftBusy(){craftInit();return !!S.craft;}
function craftReady(){craftInit();return !!S.craft&&now()>=S.craft.start+S.craft.dur*1000;}
function craftCanPay(c){return Object.keys(c).every(k=>((S.res[k]||0)>=c[k]));}
function craftStart(slot,ri){
  craftInit();
  const r=CRAFT_RAR[ri];if(!r)return 'bad';
  if(!craftWlv())return 'noworkshop';
  if(craftWlv()<r.need)return 'level';
  if(S.craft)return 'busy';
  if(!craftCanPay(r.cost))return 'money';
  Object.keys(r.cost).forEach(k=>{S.res[k]=(S.res[k]||0)-r.cost[k];});
  S.craft={slot:slot,rar:r.rar,start:now(),dur:r.time};
  save();renderAll();
  return 'ok';
}
function craftClaim(){
  craftInit();
  if(!craftReady())return null;
  const c=S.craft;
  const lv=Math.max(1,Math.min(30,(S.bld.castle||1)+(c.rar>=2?1:0)));
  const it={id:S.gid++,slot:c.slot,rar:c.rar,lv:lv};
  S.gear.push(it);S.craft=null;save();renderAll();
  return it;
}

/* ===== البريد ===== */
function mailInit(){if(!S.mail)S.mail=[];if(!S.mid)S.mid=1;}
function mailPush(kind,title,body,reward){
  mailInit();
  const it={id:S.mid++,kind:kind,title:title,body:body,t:now(),read:false};
  if(reward)it.reward=reward;
  S.mail.unshift(it);
  if(S.mail.length>60)S.mail.length=60;
  save();
  return it;
}
function mailUnread(){mailInit();return S.mail.filter(m=>!m.read).length;}
function mailRead(id){mailInit();const m=S.mail.filter(x=>x.id===id)[0];if(m&&!m.read){m.read=true;save();}return m||null;}
function mailClaim(id){
  mailInit();const m=S.mail.filter(x=>x.id===id)[0];
  if(!m||!m.reward||m.claimed)return null;
  const r=m.reward;
  if(r.gems)S.gems=(S.gems||0)+r.gems;
  RESK.forEach(k=>{if(r[k])S.res[k]=(S.res[k]||0)+r[k];});
  m.claimed=true;m.read=true;save();renderAll();
  return r;
}
function mailDrop(id){mailInit();const i=S.mail.findIndex(x=>x.id===id);if(i<0)return;S.mail.splice(i,1);save();}
function mailReadAll(){mailInit();S.mail.forEach(m=>m.read=true);save();}

/* ===== التحالفات ===== */
const ALLIES=[
  {id:'builders',ar:'بنّاؤون بلا حدود',ic:'hammer',kind:'build',v:0.10,perk:'وقت البناء أقل ١٠٪',
   desc:'حِرفيين من كل المملكة، بيقاصّوا وقت أي مبنى بتعمله.'},
  {id:'traders',ar:'تجّار الطريق',ic:'gold',kind:'prod',v:0.10,perk:'إنتاج الموارد أعلى ١٠٪',
   desc:'قوافل بتمشي على طرق المملكة، وبتزوّد إنتاج كل مزرعة ومنجم.'},
  {id:'knights',ar:'فرسان الفجر',ic:'sword',kind:'army',v:0.08,perk:'قوة الجيش أعلى ٨٪',
   desc:'فرسان محترفين بيدرّبوا جيشك، وبيزيدوا قوته في كل معركة.'}
];
function allyInit(){if(!S.ally)S.ally={id:null,helps:0,day:'',gift:''};}
function allyObj(){allyInit();return ALLIES.filter(a=>a.id===S.ally.id)[0]||null;}
function allyBonus(kind){const a=allyObj();return (a&&a.kind===kind)?a.v:0;}
function allyJoin(id){
  allyInit();S.ally.id=id;S.ally.helps=0;save();
  const a=ALLIES.filter(x=>x.id===id)[0];
  if(a)mailPush('system','أهلًا في '+a.ar,'انضممت لـ'+a.ar+'. ميزتك: '+a.perk+'. هتلاقي مساعدة التحالف والهدية اليومية في شاشة التحالفات، وأي رسالة جديدة هتوصل هنا.',{gems:50});
}
function allyLeave(){allyInit();S.ally.id=null;save();}
function allyHelpsLeft(){
  allyInit();const d=dailyKey();
  if(S.ally.day!==d){S.ally.day=d;S.ally.helps=0;}
  return Math.max(0,3-(S.ally.helps||0));
}
function allyHelp(){
  if(!allyObj())return -2;
  if(allyHelpsLeft()<=0)return -1;
  if(!S.bq||!S.bq.length)return 0;
  let cut=0;
  for(const j of S.bq){
    const rem=Math.max(0,(j.start+j.dur*1000-now())/1000);
    if(rem>3){cut=Math.max(2,Math.round(rem*0.05));j.dur=Math.max(1,j.dur-cut);break;}
  }
  if(cut>0){S.ally.helps=(S.ally.helps||0)+1;save();renderAll();}
  return cut;
}
function allyGiftLeft(){allyInit();return S.ally.gift!==dailyKey();}
function allyGift(){
  allyInit();
  if(!allyObj()||!allyGiftLeft())return null;
  const g={food:1200,wood:1200,stone:800,ore:400,gold:300};
  RESK.forEach(k=>{if(g[k])S.res[k]=(S.res[k]||0)+g[k];});
  S.ally.gift=dailyKey();save();renderAll();
  return g;
}

/* ===== الطوابير ===== */
function buildQueueFull(){return S.bq.length>=2;}

function reqFor(key,lvl){
  if(key==='castle')return CASTLE_REQ[lvl]||null;
  if(key==='barracks')return lvl>((S.bld.castle||1)+1)?['castle',lvl-1]:null;
  if(key==='wall')return lvl>(S.bld.castle||1)?['castle',lvl]:null;
  return lvl>(S.bld.castle||1)?['castle',lvl]:null;
}
function startBuild(key){
  const lv=bldLv(key);
  if(lv>=BLD[key].max){toast('وصل لأقصى مستوى','bad');return false;}
  if(buildQueueFull()){toast('طابور البناء مشغول','bad');return false;}
  const req=reqFor(key,lv+1);
  if(req&&bldLv(req[0])<req[1]){toast('محتاج '+BLD[req[0]].ar+' مستوى '+ar(req[1]),'bad');return false;}
  const c=cost(key,lv+1);
  if(!canPay(c)){toast('موارد غير كافية','bad');return false;}
  pay(c);
  const dur=Math.max(3,Math.round(btime(key,lv+1)*buildSpeed()));
  S.bq.push({key:key,to:lv+1,start:now(),dur:dur});
  if(typeof sfx==='function')sfx('build');
  vib(16);
  S.stats.built++;
  save();renderAll();
  toast('بدأ تطوير '+BLD[key].ar+' ← '+ar(lv+1));
  return true;
}
function processQueues(){
  const t=now();
  let doneN=0;
  if(S.bq.length){
    S.bq=S.bq.filter(j=>{
      if(t>=j.start+j.dur*1000){
        S.bld[j.key]=j.to;doneN++;
        if(typeof toast==='function')toast('خلص تطوير '+BLD[j.key].ar+' ← مستوى '+ar(j.to),'good');
        return false;
      }
      return true;
    });
  }
  if(S.rq&&t>=S.rq.start+S.rq.dur*1000){
    S.res_nodes[S.rq.key]=(S.res_nodes[S.rq.key]||0)+1;S.rq=null;doneN++;
  }
  if(S.tq&&t>=S.tq.start+S.tq.dur*1000){
    const q=S.tq;
    S.army[q.type][q.tier-1]+=q.n;S.stats.trained+=q.n;S.tq=null;doneN++;
    if(typeof toast==='function')toast('خلص تدريب '+ar(q.n)+' '+TROOP[q.type].ar,'good');
  }
  if(doneN&&typeof sfx==='function')sfx('done');
  return doneN;
}
