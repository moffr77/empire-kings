/* ===== سلسلة المهام — أول 10 دقايق بتعلّم اللاعب بنفسه ===== */
'use strict';

const QCHAIN=[
  {id:'q_train', counter:'trained', need:10,  title:'درّب 10 مشاة',
   goTxt:'افتح الجيش', go:()=>{navTo('army');}, reward:{food:250,wood:150}, rew:'250 أكل · 150 خشب'},
  {id:'q_wood',  counter:'wood',    need:500, title:'اجمع 500 خشب',
   goTxt:'افتح المنشرة', go:()=>{navTo('city');setTimeout(()=>{try{openBuilding('lumber');}catch(e){}},260);}, reward:{wood:300,stone:200}, rew:'300 خشب · 200 حجر'},
  {id:'q_mine',abs:true,  counter:'mine',    need:2,   title:'طوّر منجم الحديد للمستوى 2',
   goTxt:'افتح المنجم', go:()=>{navTo('city');try{openBuilding('mine');}catch(e){}}, reward:{ore:200,gold:150}, rew:'200 خام · 150 ذهب'},
  {id:'q_raid',  counter:'battles', need:1,   title:'اهجم على معسكر مجاور',
   goTxt:'افتح الخريطة', go:()=>{navTo('nb');}, reward:{food:400,wood:400}, rew:'400 أكل · 400 خشب'},
  {id:'q_castle',abs:true,counter:'castle',  need:2,   title:'ارفع قلعتك للمستوى 2',
   goTxt:'افتح القلعة', go:()=>{navTo('city');try{openBuilding('castle');}catch(e){}}, reward:{gems:60}, rew:'60 جوهرة'},
  {id:'q_barracks',abs:true,counter:'barracks',need:3, title:'طوّر الثكنات للمستوى 3',
   goTxt:'افتح الثكنات', go:()=>{navTo('city');try{openBuilding('barracks');}catch(e){}}, reward:{wood:500,stone:300}, rew:'500 خشب · 300 حجر'},
  {id:'q_rng',  counter:'trained',  need:15,  title:'درّب 15 جندي كمان',
   goTxt:'افتح الجيش', go:()=>{navTo('army');}, reward:{food:600,gold:300}, rew:'600 أكل · 300 ذهب'},
  {id:'q_wall',abs:true, counter:'wall',     need:2,   title:'طوّر السور للمستوى 2',
   goTxt:'افتح السور', go:()=>{navTo('city');try{openBuilding('wall');}catch(e){}}, reward:{stone:600,gold:250}, rew:'600 حجر · 250 ذهب'},
  {id:'q_gold',abs:true, counter:'gold',     need:1,   title:'ابنِ منجم الذهب',
   goTxt:'افتح منجم الذهب', go:()=>{navTo('city');setTimeout(()=>{try{openBuilding('gold');}catch(e){toast('منجم الذهب في شمال غرب المدينة','bad');}},260);}, reward:{wood:700,stone:500}, rew:'700 خشب · 500 حجر'},
  {id:'q_hero',abs:true, counter:'stage',    need:1,   title:'اكسب أول مرحلة أبطال',
   goTxt:'افتح الأبطال', go:()=>{navTo('heroes');}, reward:{gems:80}, rew:'80 جوهرة'}
];

function qCounters(){
  const g=(S.stats&&S.stats.gained)||{};
  return {trained:(S.stats&&S.stats.trained)||0, wood:g.wood||0,
    battles:(S.stats&&S.stats.battles)||0, mine:S.bld.mine||0, castle:S.bld.castle||0,
    barracks:S.bld.barracks||0, wall:S.bld.wall||0, gold:S.bld.gold||0, stage:S.stage||0};
}
function qInit(){
  if(!S.q||typeof S.q.i!=='number')S.q={i:0,base:{}};
  if(!S.q.base)S.q.base={};
  qBase();
}
function qBase(){
  const q=QCHAIN[S.q.i];
  if(!q)return;
  if(S.q.base[q.id]==null){S.q.base[q.id]=qCounters()[q.counter]||0;save();}
}
function qCur(){
  qInit();
  const q=QCHAIN[S.q.i];
  if(!q)return null;
  /* مهام المستويات بتقارن الرقم المطلق (لو المبنى موجود قبل المهمة تخلص فورًا)،
     ومهام العدّ (تجنيد/معارك/جمع) بتقارن الزيادة من لحظة ما المهمة ظهرت */
  const cv=qCounters()[q.counter]||0;
  const raw=q.abs?Math.max(0,cv):Math.max(0,cv-(S.q.base[q.id]||0));
  return {q:q,raw:raw,cur:Math.min(raw,q.need)};
}
function qRewardText(r){
  const out=[];
  for(const k in r){
    if(k==='gems')out.push(ar(r.gems)+' جوهرة');
    else out.push(fmt(r[k])+' '+RES[k].ar);
  }
  return out.join(' · ');
}
function qGrant(r){
  for(const k in r){
    if(k==='gems'){S.gems=(S.gems||0)+r.gems;continue;}
    S.res[k]=Math.min(totalCap(),(S.res[k]||0)+r[k]);
  }
  save();
}
function qAdvance(){
  const q=QCHAIN[S.q.i];
  if(!q)return;
  qGrant(q.reward);
  toast('مهمة خلصت: '+q.title+' · +'+qRewardText(q.reward),'good');
  S.q.i++;
  qBase();
  save();
  renderAll();
}
function qDone(){qInit();return S.q.i>=QCHAIN.length;}
function questTick(){
  if(qDone())return;
  const c=qCur();
  if(c&&c.raw>=c.q.need)qAdvance();
}
let qOpen=false;
function questCard(h){
  qInit();
  if(S.q.i>=QCHAIN.length)return false;   // خلصت السلسلة → الهينت القديم يرجع
  const c=qCur();
  if(!c)return false;
  const q=c.q;
  const pct=Math.max(4,Math.round(c.cur/q.need*100));
  h.className='qline';
  h.setAttribute('style','position:fixed;top:calc(var(--topH) + 3px);bottom:auto;left:50%;transform:translateX(-50%);'+
    'width:min(96%,520px);height:auto;min-height:0;padding:0;overflow:visible;display:block;'+
    'animation:none;white-space:normal;pointer-events:auto;z-index:40');
  h.innerHTML='<div class="qline-in'+(qOpen?' open':'')+'">'+
    '<div class="ql-top"><span class="ql-idx">مهمة '+ar(S.q.i+1)+' من '+ar(QCHAIN.length)+'</span>'+
      '<b class="ql-title">'+q.title+'</b>'+
      '<span class="ql-num">'+fmt(c.cur)+'/'+fmt(q.need)+'</span>'+
      '<button class="btn sm gold ql-go" id="qGo">روح'+icon('arrow','sic')+'</button></div>'+
    '<div class="ql-det"><div class="ql-bar"><i style="width:'+pct+'%"></i></div>'+
      '<span class="ql-rew">'+icon('gem','sic')+q.rew+'</span></div>'+
  '</div>';
  const g=Q('#qGo');
  if(g)g.onclick=(e)=>{e.stopPropagation();try{q.go();}catch(err){}};
  h.onclick=(e)=>{
    if(e.target.closest&&e.target.closest('#qGo'))return;
    qOpen=!qOpen;renderHint();
  };
  h.classList.remove('hidden');
  return true;
}
