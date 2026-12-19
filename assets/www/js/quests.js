/* ===== سلسلة المهام — أول ١٠ دقايق بتعلّم اللاعب بنفسه ===== */
'use strict';

const QCHAIN=[
  {id:'q_train', counter:'trained', need:10,  title:'درّب ١٠ مشاة',
   goTxt:'افتح الجيش', go:()=>{navTo('army');}, reward:{food:250,wood:150}, rew:'٢٥٠ أكل · ١٥٠ خشب'},
  {id:'q_wood',  counter:'wood',    need:500, title:'اجمع ٥٠٠ خشب',
   goTxt:'روح للمدينة', go:()=>{navTo('city');}, reward:{wood:300,stone:200}, rew:'٣٠٠ خشب · ٢٠٠ حجر'},
  {id:'q_mine',  counter:'mine',    need:1,   title:'طوّر منجم الحديد للمستوى ٢',
   goTxt:'افتح المنجم', go:()=>{navTo('city');try{openBuilding('mine');}catch(e){}}, reward:{ore:200,gold:150}, rew:'٢٠٠ خام · ١٥٠ ذهب'},
  {id:'q_raid',  counter:'battles', need:1,   title:'اهجم على معسكر مجاور',
   goTxt:'افتح الخريطة', go:()=>{navTo('nb');}, reward:{food:400,wood:400}, rew:'٤٠٠ أكل · ٤٠٠ خشب'},
  {id:'q_castle',counter:'castle',  need:1,   title:'ارفع قلعتك للمستوى ٢',
   goTxt:'افتح القلعة', go:()=>{navTo('city');try{openBuilding('castle');}catch(e){}}, reward:{gems:60}, rew:'٦٠ جوهرة'}
];

function qCounters(){
  const g=(S.stats&&S.stats.gained)||{};
  return {trained:(S.stats&&S.stats.trained)||0, wood:g.wood||0,
    battles:(S.stats&&S.stats.battles)||0, mine:S.bld.mine||0, castle:S.bld.castle||0};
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
  const raw=Math.max(0,(qCounters()[q.counter]||0)-(S.q.base[q.id]||0));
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
function questCard(h){
  qInit();
  if(S.q.i>=QCHAIN.length)return false;   // خلصت السلسلة → الهينت القديم يرجع
  const c=qCur();
  if(!c)return false;
  const q=c.q;
  const pct=Math.max(4,Math.round(c.cur/q.need*100));
  h.className='wide q';
  // ستايل داخلي: يغلب أي قاعدة قديمة على #hint
  h.setAttribute('style','padding:0;overflow:visible;display:block;height:auto;min-height:0;width:min(94%,470px);animation:none;white-space:normal;pointer-events:none');
  h.innerHTML='<div class="qcard">'+
    '<div class="qtop"><span class="qidx">مهمة '+ar(S.q.i+1)+' من '+ar(QCHAIN.length)+'</span>'+
      '<b class="qtitle">'+q.title+'</b>'+
      '<span class="qrew">'+icon('gem','sic')+q.rew+'</span></div>'+
    '<div class="qbot"><div class="qbar"><i style="width:'+pct+'%"></i></div>'+
      '<span class="qnum">'+fmt(c.cur)+' / '+fmt(q.need)+'</span>'+
      '<button class="btn sm gold qgo" id="qGo">'+q.goTxt+icon('arrow','sic')+'</button></div>'+
  '</div>';
  const g=Q('#qGo');
  if(g)g.onclick=(e)=>{e.stopPropagation();try{q.go();}catch(err){}};
  h.classList.remove('hidden');
  return true;
}
