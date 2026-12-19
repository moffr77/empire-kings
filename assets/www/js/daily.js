/* ===== عقود اليوم — 3 أهداف بتتغير كل 24 ساعة ===== */
'use strict';

const DAILY_POOL=[
  {id:'d_win',   ar:'اكسب 3 معارك',            key:'wins',    need:3,  gems:35, medals:2, res:{food:800,wood:800,gold:400}},
  {id:'d_camp',  ar:'احتلال معسكر جديد',        key:'camps',   need:1,  gems:45, medals:3, res:{wood:900,stone:600}},
  {id:'d_build', ar:'خلّص تطويرين',             key:'built',   need:2,  gems:30, medals:2, res:{wood:700,stone:500}},
  {id:'d_stage', ar:'اكمل مرحلتين أبطال',       key:'stage',   need:2,  gems:40, medals:3, res:{gold:600}},
  {id:'d_train', ar:'درّب 20 جندي',             key:'trained', need:20, gems:25, medals:1, res:{food:600}},
  {id:'d_res',   ar:'ابدأ بحث في الأكاديمية',   key:'res',     need:1,  gems:30, medals:2, res:{gold:500}},
  {id:'d_raid',  ar:'صدّ غارة على قلعتك',        key:'held',    need:1,  gems:40, medals:2, res:{stone:700,gold:300}},
  {id:'d_loot',  ar:'اجمع 3000 غنيمة',           key:'loot',    need:3000,gems:35, medals:2, res:{gold:500,ore:400}},
  {id:'d_battles',ar:'اهجم على الجيران 3 مرات',  key:'battles', need:3,  gems:30, medals:2, res:{food:700,wood:500}},
  {id:'d_hero',  ar:'رقّي أبطالك 3 مرات',        key:'heroUp',  need:3,  gems:35, medals:2, res:{gold:600}}
];

function dailyKey(d){
  d=d||new Date();
  return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
}
function dailyCounters(){
  const resLv=Object.keys(S.res_nodes||{}).reduce((a,k)=>a+(S.res_nodes[k]||0),0);
  const camps=(S.world||[]).filter(x=>x.taken).length;
  return {
    wins:(S.stats&&S.stats.wins)||0,
    camps:camps,
    built:(S.stats&&S.stats.built)||0,
    stage:S.stage||0,
    trained:(S.stats&&S.stats.trained)||0,
    res:resLv,
    held:(S.stats&&S.stats.raidsHeld)||0,
    loot:(S.stats&&S.stats.loot)||0,
    battles:(S.stats&&S.stats.battles)||0,
    heroUp:(S.stats&&S.stats.heroUp)||0
  };
}
function rollDaily(force){
  const key=dailyKey();
  if(!S.daily||S.daily.day!==key||force){
    // اختيار ثابت لليوم: نفس اليوم = نفس العقود لو اللعبة اتقفلت واتفتحت
    let seed=0;
    for(let i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))>>>0;
    const pool=DAILY_POOL.slice();
    const pick=[];
    for(let i=0;i<3&&pool.length;i++){
      seed=(seed*1103515245+12345)>>>0;
      pick.push(pool.splice(seed%pool.length,1)[0]);
    }
    S.daily={day:key,base:dailyCounters(),list:pick.map(x=>x.id),claimed:{}};
    save();
  }
  return S.daily;
}
function dailyProgress(id){
  const d=rollDaily();
  const def=DAILY_POOL.find(x=>x.id===id);
  if(!def)return {cur:0,need:1,def:null};
  const cur=Math.max(0,(dailyCounters()[def.key]||0)-((d.base&&d.base[def.key])||0));
  return {cur:Math.min(cur,def.need),need:def.need,def:def};
}
function dailyClaim(id){
  const d=rollDaily();
  const def=DAILY_POOL.find(x=>x.id===id);
  if(!def||d.claimed[id])return false;
  const pr=dailyProgress(id);
  if(pr.cur<pr.need)return false;
  d.claimed[id]=1;
  S.gems=(S.gems||0)+def.gems;
  S.vipPts=(S.vipPts||0)+10;
  S.vip=Math.min(15,1+Math.floor((S.vipPts||0)/100));
  if(def.medals&&S.heroes&&S.heroes.length){
    const h=S.heroes[0];
    h.medals=(h.medals||0)+def.medals;
  }
  const cap=totalCap();
  for(const k in (def.res||{})){
    S.res[k]=Math.min(cap*2,(S.res[k]||0)+def.res[k]);
  }
  save();
  return true;
}
function dailyDone(){
  const d=rollDaily();
  return d.list.filter(id=>d.claimed[id]).length;
}
