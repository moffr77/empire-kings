/* ===== ملوك الإمبراطورية — المدينة ===== */
'use strict';

const SCENERY=[
  ['tree',0.5,0.7,1.0],['tree',15.2,0.9,1.05],['tree',0.6,11.7,0.95],['tree',14.9,11.6,1.0],
  ['tree',2.1,1.5,0.85],['tree',13.7,1.3,0.9],['tree',0.4,6.1,0.9],['tree',15.4,6.3,0.85],
  ['tree',5.7,0.4,0.8],['tree',10.5,0.3,0.85],['tree',4.1,12.3,0.9],['tree',11.9,12.4,0.85],
  ['rock',3.0,1.0,1.0],['rock',12.3,5.7,0.85],['rock',4.4,10.7,0.9],['rock',13.1,10.2,0.8],
  ['rock',8.7,12.2,0.85],['tree',1.0,5.3,0.75],
  ['tree',11.3,10.4,0.8],['tree',2.9,6.9,0.7],['rock',10.9,3.3,0.7],['tree',12.2,6.6,0.75]
];

function propsSvg(){
  let s='';
  // بئر
  const wx=4.8,wy=8.1;
  s+=box(wx,wy,0.5,0.5,0.32,'#9aa4af',{hi:1});
  const wp=P(wx+0.25,wy+0.25,0.55).split(',').map(Number);
  s+='<ellipse cx="'+wp[0]+'" cy="'+wp[1]+'" rx="9" ry="4" fill="#3a424b"/>';
  s+='<rect x="'+(wp[0]-1.4)+'" y="'+(wp[1]-14)+'" width="2.8" height="14" fill="#8a6a3a"/>';
  s+='<rect x="'+(wp[0]-9)+'" y="'+(wp[1]-15)+'" width="18" height="2.6" rx="1" fill="#8a6a3a"/>';
  // مشاعل عند البوابة
  [[7.6,11.2],[9.6,11.2]].forEach(t=>{
    const p=P(t[0],t[1],0).split(',').map(Number);
    s+='<rect x="'+(p[0]-1.6)+'" y="'+(p[1]-20)+'" width="3.2" height="20" fill="#6b4a22"/>';
    s+='<circle cx="'+p[0]+'" cy="'+(p[1]-22)+'" r="4.5" fill="#ffb04a" opacity=".95"/>';
    s+='<circle cx="'+p[0]+'" cy="'+(p[1]-22)+'" r="9" fill="#ffb04a" opacity=".22"/>';
  });


  // أكشاك صغيرة
  [[9.8,9.9],[4.2,9.6]].forEach(t=>{
    s+=box(t[0],t[1],0.7,0.5,0.42,'#b98b4b',{hi:1});
    s+=roof(t[0],t[1],0.7,0.5,0.42,0.26,'#a4402f');
  });
  return s;
}
function wallParts(){
  const d=BLD.wall,x=d.gx,y=d.gy,w=d.w,dd=d.d,lv=S.bld.wall||0;
  const th=0.42,h=BLD.wall.h+lv*0.05;
  const C='#a8967a', CT='#c9b998', CL='#8a7a60';
  let back='',front='';
  back+=box(x,y,th,dd,h,C,{top:CT,left:CL,hi:1})+crenel(x,y,th,dd,h,'#d5c6a6',8);
  back+=box(x,y,w,th,h,C,{top:CT,left:CL,hi:1})+crenel(x,y,w,th,h,'#d5c6a6',8);
  front+=box(x+w-th,y,th,dd,h,C,{top:CT,left:CL,hi:1})+crenel(x+w-th,y,th,dd,h,'#d5c6a6',8);
  front+=box(x,y+dd-th,w,th,h,C,{top:CT,left:CL,hi:1})+crenel(x,y+dd-th,w,th,h,'#d5c6a6',8);
  // خطوط الحجر على الوشوش الأمامية
  for(let i=1;i<=2;i++){
    const z=h*i/3;
    const a=P(x+w-th,y,z).split(','),b=P(x+w-th,y+dd,z).split(',');
    front+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="rgba(60,45,25,.28)" stroke-width="1"/>';
    const c=P(x,y+dd-th,z).split(','),e=P(x+w,y+dd-th,z).split(',');
    front+='<line x1="'+c[0]+'" y1="'+c[1]+'" x2="'+e[0]+'" y2="'+e[1]+'" stroke="rgba(60,45,25,.28)" stroke-width="1"/>';
  }
  // أعلام على السور
  [0.22,0.5,0.78].forEach(t=>{
    const p=P(x+t*w,y+dd-th,h+0.05).split(',').map(Number);
    front+='<path d="M'+p[0]+' '+p[1]+' h13 v-20 h-13 z" fill="#a83226" stroke="#6b1d14" stroke-width=".8"/>';
    front+='<path d="M'+p[0]+' '+p[1]+' l6.5 -4 l6.5 4 z" fill="#c9a24a"/>';
    front+='<circle cx="'+(p[0]+6.5)+'" cy="'+(p[1]-16)+'" r="2.4" fill="#ffe9a8"/>';
  });
  // البوابة
  const gp=P(x+w/2,y+dd-th/2,0).split(',').map(Number);
  front+='<path d="M'+(gp[0]-14)+' '+gp[1]+' v-16 a14 14 0 0 0 28 0 v16 z" fill="#33200e" stroke="#d9b45a" stroke-width="2"/>';
  front+='<path d="M'+(gp[0]-14)+' '+(gp[1]-5)+' h28M'+(gp[0]-14)+' '+(gp[1]-11)+' h28" stroke="#d9b45a" stroke-width="1" opacity=".5"/>';
  front+='<circle cx="'+gp[0]+'" cy="'+(gp[1]-8)+'" r="2.6" fill="#ffe9a8"/>';
  // مشاعل جانب البوابة
  [-20,20].forEach(dx=>{
    front+='<circle cx="'+(gp[0]+dx)+'" cy="'+(gp[1]-14)+'" r="3.4" fill="#ffb04a" opacity=".95"/>';
    front+='<circle cx="'+(gp[0]+dx)+'" cy="'+(gp[1]-14)+'" r="8" fill="#ffb04a" opacity=".22"/>';
  });
  return {back:back,front:front};
}
function renderTurf(){
  A_def('<radialGradient id="bldSh"><stop offset="0" stop-color="#0b1206" stop-opacity=".46"/><stop offset=".6" stop-color="#0b1206" stop-opacity=".22"/><stop offset="1" stop-color="#0b1206" stop-opacity="0"/></radialGradient>');
  A_reset();
  const parts=wallParts();
  let body='';
  body+=backdropSvg();body+=groundSvg();
  SCENERY.forEach(s=>{
    if(s[0]==='tree')body+=tree(s[1],s[2],s[3]);
    else body+=rock(s[1],s[2],s[3]);
  });
  body+=parts.back;
  body+=propsSvg();
  const items=[];
  BLDK.forEach(k=>{
    const lv=S.bld[k]||0;
    if(lv>0&&k!=='wall')items.push({k:k,lv:lv,depth:BLD[k].gx+BLD[k].w/2+BLD[k].gy+BLD[k].d/2});
  });
  // قطع أراضي فاضية للمباني اللي لسه ما اتبنتش
  BLDK.forEach(k=>{
    if(k==='wall')return;
    const lv=S.bld[k]||0;
    if(lv>0)return;
    const d=BLD[k];
    const q=[P(d.gx,d.gy,0.02),P(d.gx+d.w,d.gy,0.02),P(d.gx+d.w,d.gy+d.d,0.02),P(d.gx,d.gy+d.d,0.02)].join(' ');
    const c=P(d.gx+d.w/2,d.gy+d.d/2,0.05).split(',').map(Number);
    body+='<g data-key="'+k+'" style="cursor:pointer">'+
      '<polygon points="'+q+'" fill="rgba(232,200,119,.10)" stroke="#e8c87777" stroke-width="2.4" stroke-dasharray="8 7"/>'+
      '<circle cx="'+c[0]+'" cy="'+c[1]+'" r="16" fill="rgba(10,7,2,.86)" stroke="#f0d08a" stroke-width="2.6"/>'+
      '<text x="'+c[0]+'" y="'+(c[1]+8)+'" text-anchor="middle" font-size="22" font-weight="700" fill="#ffe9c0" font-family="Tahoma,sans-serif">+</text>'+
      '</g>';
  });
  items.sort((a,b)=>a.depth-b.depth);
  items.forEach(it=>{
    body+='<g class="bld" data-key="'+it.k+'">'+buildingSvg(it.k,it.lv)+'</g>';
  });
  body+=parts.front;
  let badges='';
  BLDK.forEach(k=>{
    const lv=S.bld[k]||0;
    if(!lv)return;
    const d=BLD[k];
    const topZ=(k==='wall'?BLD.wall.h+lv*0.05+0.5:(d.h+(lv>19?0.6:lv>13?0.4:lv>6?0.25:0))+0.18);
    const c=P(d.gx+d.w/2,d.gy+d.d/2,topZ).split(',').map(Number);
    const busy=S.bq.some(j=>j.key===k);
    const can=!busy&&lv<d.max&&canPay(cost(k,lv+1))&&!reqFor(k,lv+1);
    badges+='<g class="bchip'+(can?' up':'')+'" data-key="'+k+'" transform="translate('+(c[0]-13).toFixed(1)+','+(c[1]-3).toFixed(1)+')">'+
      '<circle r="12" fill="rgba(10,7,2,.9)" stroke="#1a1206" stroke-width="2"/>'+
      '<circle r="10.6" fill="none" stroke="'+(can?'#8fe07a':'#f0d08a')+'" stroke-width="1.6"/>'+
      '<text y="4.2" text-anchor="middle" font-size="12" font-weight="700" fill="'+(can?'#d8ffc6':'#fff3d4')+'" font-family="Tahoma,sans-serif">'+ar(lv)+'</text>'+
      (busy?'<circle r="13.6" fill="none" stroke="#ffd98a" stroke-width="1.4" stroke-dasharray="3 4"/>':'')+
      '</g>';
  });
  if(location.hash==='#grid'){
    let g='';
    for(let i=0;i<=16;i++){
      g+='<line x1="'+P(i,0,0).split(',')[0]+'" y1="'+P(i,0,0).split(',')[1]+'" x2="'+P(i,13,0).split(',')[0]+'" y2="'+P(i,13,0).split(',')[1]+'" stroke="rgba(255,0,0,.35)" stroke-width="1"/>';
      g+='<line x1="'+P(0,i,0).split(',')[0]+'" y1="'+P(0,i,0).split(',')[1]+'" x2="'+P(16,i,0).split(',')[0]+'" y2="'+P(16,i,0).split(',')[1]+'" stroke="rgba(0,255,255,.35)" stroke-width="1"/>';
      for(let j=0;j<=13;j++){
        const pt=P(i,j,0).split(',');
        g+='<text x="'+pt[0]+'" y="'+pt[1]+'" font-size="9" fill="#fff" opacity=".75" font-family="monospace">'+i+','+j+'</text>';
      }
    }
    body+=g;
  }
  const svg=Q('#turf');
  svg.innerHTML='<defs>'+ART.defs.join('')+'</defs>'+body+'<g id="badges">'+badges+'</g>';
  if(!svg.__bound){
    svg.__bound=true;
    svg.addEventListener('click',e=>{
      let t=e.target;
      while(t&&t!==svg){
        if(t.dataset&&t.dataset.key){openBuilding(t.dataset.key);return;}
        t=t.parentNode;
      }
    });
  }
}

function prodLine(key,lv){
  const d=BLD[key];
  if(!d.prod)return '';
  const cur=prodRate(key,lv), nx=lv<d.max?prodRate(key,lv+1):cur;
  return '<div class="row" style="margin-top:4px">'+icon(d.prod,'sic')+
    '<span class="tiny">ينتج <b class="gold">'+fmt(cur)+'</b> '+RES[d.prod].ar+(d.stone?' + حجر':'')+'/ساعة'+
    (lv<d.max?' ← <b class="gold">'+fmt(nx)+'</b>':'')+'</span></div>';
}

function openBuilding(key){setNav("city");
  const d=BLD[key],lv=S.bld[key]||0;
  if(!lv&&d.unlock){
    toast('يُفتح عند وصول القلعة للمستوى '+ar(d.unlock),'bad');return;
  }
  const maxed=lv>=d.max;
  const req=reqFor(key,lv+1);
  const reqOk=!req||bldLv(req[0])>=req[1];
  const c=cost(key,lv+1);
  const busy=S.bq.find(j=>j.key===key);
  const afford=canPay(c);
  let html='';
  html+='<div class="sh-head"><div><div class="sh-title">'+d.ar+'</div><div class="sh-sub">المستوى '+ar(lv)+' من '+ar(d.max)+'</div></div><button class="sh-x" data-x="1">✕</button></div>';
  html+='<div class="sh-body">';
  const stats=[];
  if(d.prod){
    stats.push(['الإنتاج الآن',fmt(prodRate(key,lv))+' '+RES[d.prod].ar+(d.stone?' + حجر':'')+' / ساعة']);
    if(lv<d.max)stats.push(['بعد الترقية',fmt(prodRate(key,lv+1))+' '+RES[d.prod].ar+(d.stone?' + حجر':'')+' / ساعة']);
  }
  if(key==='wall'){stats.push(['صحة السور',fmt(wallHp())]);stats.push(['عدد الفخاخ',ar(trapCount())]);}
  if(key==='castle'){stats.push(['حد الجيش',fmt(armyCap())]);stats.push(['مبانٍ مفتوحة',ar(Object.keys(BLD).filter(k=>bldLv(k)>0).length)+' من '+ar(Object.keys(BLD).length)]);}
  if(key==='academy'){stats.push(['أقصى تير جنود',ar(maxTier())]);}
  if(key==='vault'){stats.push(['يحمي لكل مورد',fmt(vaultProtect())]);}
  stats.push(['المستوى الحالي',frac(ar(lv),ar(d.max))]);
  html+='<div class="row" style="gap:12px;align-items:stretch">'+
    '<div style="width:118px;height:118px;flex:0 0 auto;align-self:center;border-radius:12px;background:radial-gradient(circle at 50% 40%,#3a2710,#120c05);border:1px solid var(--line-soft);display:grid;place-items:center;overflow:hidden">'+bldThumb(key,Math.max(1,lv),12)+'</div>'+
    '<div style="flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;min-width:0">'+
    '<div class="muted" style="font-size:12.5px;line-height:1.5">'+d.desc+'</div>'+
    '<div style="margin-top:6px">'+stats.map(function(r){
      return '<div class="srow"><span class="tiny muted">'+r[0]+'</span><b class="tiny gold">'+r[1]+'</b></div>';
    }).join('')+'</div>'+
    '</div></div>';
  if(key==='vault'){
    const cap=totalCap();
    html+='<div class="sep"></div><div class="tiny" style="margin-bottom:2px">سعة المخزن <b class="gold">'+fmt(cap)+'</b> لكل مورد</div>';
    ['food','wood','stone','ore','gold'].forEach(k=>{
      const v=S.res[k]||0, pc=Math.min(100,Math.round(v/cap*100));
      html+='<div class="row" style="gap:6px;margin-top:5px">'+icon(k,'ric')+
        '<span class="tiny" style="width:74px">'+RES[k].ar+'</span>'+
        '<div class="bar" style="flex:1 1 auto;height:8px"><i style="width:'+pc+'%"></i></div>'+
        '<span class="tiny" style="width:104px;text-align:left">'+frac(fmt(v),fmt(cap))+'</span></div>';
    });
  }
  html+='<div class="sep"></div>';
  if(maxed){
    html+='<div class="card gold row"><span class="chip g">أقصى مستوى</span><span class="tiny">المبنى مكتمل</span></div>';
  }else{
    html+='<div class="row" style="justify-content:space-between"><span class="tiny">تكلفة الترقية للمستوى '+ar(lv+1)+'</span><span class="tiny">'+icon('hourglass','sic')+' '+fmtT(btime(key,lv+1)*buildSpeed())+'</span></div>';
    html+='<div class="costs" style="margin-top:5px">';
    for(const k in c)html+='<span class="cost'+(S.res[k]<c[k]?' no':'')+'">'+icon(k,'ric')+fmt(c[k])+'</span>';
    html+='</div>';
    if(busy){
      const left=(busy.start+busy.dur*1000-now())/1000;
      const gems=Math.max(1,Math.ceil(left/60)*2);
      html+='<div class="card gold" style="margin-top:7px"><div class="row"><span class="chip">قيد التطوير</span><span class="sp"></span><b class="gold">'+fmtT(left)+'</b></div>'+
        '<div class="bar" style="margin-top:6px"><i style="width:'+pctOf(busy)+'%"></i></div>'+
        '<button class="btn sm block" style="margin-top:7px" data-gem="'+gems+'">إنهاء فوري بـ '+ar(gems)+' جوهرة</button></div>';
    }
  }
  html+='</div>';
  html+='<div class="sh-foot" style="flex-direction:column;align-items:stretch;gap:5px">';
  if(!maxed&&!busy){
    if(req&&!reqOk)html+='<div class="tiny" style="color:#ffb3a2">مطلوب: '+BLD[req[0]].ar+' مستوى '+ar(req[1])+' — عندك '+ar(bldLv(req[0]))+'</div>';
    else if(!afford)html+='<div class="tiny" style="color:#ffb3a2">الموارد مش كافية</div>';
  }
  html+='<div class="row" style="gap:7px">';
  if(!maxed&&!busy){
    const can=afford&&reqOk;
    html+='<button class="btn '+(can?'gold':'locked')+'" style="flex:1" data-up="'+key+'" '+(can?'':'disabled')+'>'+(can?'طوّر للمستوى '+ar(lv+1):'غير متاح')+'</button>';
  }
  html+='<button class="btn ghost" data-x="1">إغلاق</button>';
  html+='</div></div>';
  showSheet(html);
  const sh=Q('#sheet');
  sh.style.maxWidth='600px';
  const up=Q('[data-up]',sh);
  if(up)up.onclick=()=>{if(startBuild(key)){closeSheet();openBuilding(key);}};
  const gem=Q('[data-gem]',sh);
  if(gem)gem.onclick=()=>{rushQueue(key,parseInt(gem.dataset.gem,10));openBuilding(key);};
}
function pctOf(job){
  const t=(now()-job.start)/(job.dur*1000);
  return clamp(Math.round(t*100),0,100);
}
function rushQueue(key,gems){
  const i=S.bq.findIndex(j=>j.key===key);
  if(i<0)return;
  if(S.gems<gems){toast('جواهر غير كافية','bad');return;}
  S.gems-=gems;
  const j=S.bq[i];
  S.bld[j.key]=j.to;S.bq.splice(i,1);
  save();renderAll();toast('تم التطوير فورًا','good');
}

function wallHp(){const lv=S.bld.wall||0;return Math.round(700*lv*(1+0.08*(S.res_nodes.def_wall||0)));}
function trapCount(){const lv=S.bld.wall||0;return Math.round(lv*8*(1+0.06*(S.res_nodes.def_trap||0)));}
function armyCap(){const lv=S.bld.castle||1;return Math.round(1600*Math.pow(1.28,lv-1));}
function maxTier(){const a=S.bld.academy||0;return a>=25?5:a>=21?4:a>=17?3:a>=9?2:1;}
function vaultProtect(){const v=S.bld.vault||0;return Math.round(1500*v);}

function renderQueues(){
  const box=Q('#queues');
  let h='';
  if(S.bq[0])h+=qChip('hammer',S.bq[0],1);
  if(S.bq[1])h+=qChip('hammer',S.bq[1],2);
  if(S.rq)h+=qChip('book',S.rq,0);
  if(S.tq)h+=qChip('helmet',S.tq,0);
  box.innerHTML=h;
  QA('.q',box).forEach(c=>{
    c.onclick=()=>{
      const k=c.dataset.k;
      if(k==='rq')openResearch();
      else if(k==='tq')openArmy();
      else openQueueSheet();
    };
  });
}
function qChip(ic,job,n){
  if(!job)return '<div class="q off"><span class="qi">'+ICONS[ic]+'</span></div>';
  const p=pctOf(job);
  return '<div class="q on" data-k="'+(ic==='hammer'?'bq':ic==='book'?'rq':'tq')+'"><span class="qi">'+ICONS[ic]+'</span>'+
    '<div class="qp" style="--p:'+(p*3.6)+'deg"></div>'+(n?'<span class="qn">'+ar(n)+'</span>':'')+'</div>';
}
function openQueueSheet(){
  let html='<div class="sh-head"><div><div class="sh-title">طوابير المدينة</div><div class="sh-sub">ابنِ، ابحث، درّب في نفس الوقت</div></div><button class="sh-x" data-x="1">✕</button></div><div class="sh-body">';
  const rows=[];
  S.bq.forEach(j=>rows.push({ic:'hammer',t:'تطوير '+BLD[j.key].ar+' ← '+ar(j.to),job:j,key:j.key}));
  if(S.rq)rows.push({ic:'book',t:'بحث: '+(RESEARCH[S.rq.key]?RESEARCH[S.rq.key].ar:''),job:S.rq});
  if(S.tq)rows.push({ic:'helmet',t:'تدريب '+ar(S.tq.n)+' '+TROOP[S.tq.type].ar,job:S.tq});
  if(!rows.length)html+='<div class="card"><div class="muted">مفيش حاجة شغالة. اضغط على مبنى في المدينة وطوّره.</div></div>';
  rows.forEach(r=>{
    const left=(r.job.start+r.job.dur*1000-now())/1000;
    const gems=Math.max(1,Math.ceil(left/60)*2);
    html+='<div class="card" style="margin-bottom:7px"><div class="row">'+icon(r.ic,'sic')+'<b>'+r.t+'</b><span class="sp"></span><span class="gold">'+fmtT(left)+'</span></div>'+
      '<div class="bar" style="margin-top:6px"><i style="width:'+pctOf(r.job)+'%"></i></div>'+
      (r.key?'<button class="btn sm block" style="margin-top:6px" data-rush="'+r.key+'" data-g="'+gems+'">إنهاء بـ '+ar(gems)+' جوهرة</button>':'')+'</div>';
  });
  html+='</div><div class="sh-foot"><button class="btn ghost" data-x="1" style="flex:1">إغلاق</button></div>';
  showSheet(html);
  QA('[data-rush]').forEach(b=>b.onclick=()=>{rushQueue(b.dataset.rush,parseInt(b.dataset.g,10));openQueueSheet();});
}
