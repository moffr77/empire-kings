/* ===== EMPIRE KINGS — خريطة العالم ===== */
'use strict';
const MAPW=2400,MAPH=1500;
const SPOT_TYPES={
  castle:{ar:'قلعة',col:'#b93a28',ic:'castle'},
  village:{ar:'قرية',col:'#c9a24a',ic:'hut'},
  mine:{ar:'منجم',col:'#8aa0b8',ic:'mine'},
  forest:{ar:'غابة',col:'#3f8a3e',ic:'tree'},
  monster:{ar:'وحش',col:'#7a3aa8',ic:'claw'},
  neutral:{ar:'أرض محايدة',col:'#8a8578',ic:'flag'},
  lake:{ar:'بحيرة',col:'#2f6b9e',ic:'drop'}
};
const SPOT_NAMES={
  castle:['قلعة الظلام','حصن الشمال','برج الحديد','قلعة الرمال','حصن الفجر','قلعة الصقر','برج النار','حصن الجليد','قلعة الأسد','برج الغروب','حصن الريح','قلعة الشوك'],
  village:['قرية الواحة','قرية النخيل','قرية الحجر','قرية النهر','قرية السوق','قرية الحداد','قرية الرعاة','قرية الشمس','قرية البئر','قرية الطريق','قرية الجبل','قرية السهل','قرية الغابة','قرية الساحل'],
  mine:['منجم الحديد','منجم الذهب','منجم الفضة','محجر الحجر','منجم النحاس','منجم الملح'],
  forest:['غابة الظل','غابة السن','غابة الضباب','غابة الوحوش','غابة الشمال'],
  monster:['تنين الجبل','عنكبوت الوادي','ذئب الليل','غول الكهف','أفعى الرمال','طائر العاصفة'],
  neutral:['سهل مفتوح','أرض بور','ممر جبلي','جزيرة صغيرة']
};

function worldInit(){
  if(S.world&&S.world.length)return;
  let seed=1337;
  const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  const spots=[];
  let id=0;
  const put=(type,n)=>{
    for(let i=0;i<n;i++){
      let x,y,tries=0;
      do{
        x=120+rnd()*(MAPW-240);y=120+rnd()*(MAPH-240);tries++;
      }while(tries<40&&spots.some(s=>Math.abs(s.x-x)<320&&Math.abs(s.y-y)<230));
      const lv=type==='monster'?2+Math.floor(rnd()*14):type==='castle'?2+Math.floor(rnd()*20):1+Math.floor(rnd()*8);
      const nm=(SPOT_NAMES[type]||['موقع'])[i%((SPOT_NAMES[type]||['موقع']).length)];
      spots.push({id:id++,type:type,name:nm,x:Math.round(x),y:Math.round(y),lv:lv,
        power:Math.round((type==='monster'?900:700)*lv*(1+rnd()*0.5)),
        loot:{food:Math.round(300*lv*(1+rnd())),wood:Math.round(260*lv*(1+rnd())),stone:Math.round(200*lv*(1+rnd())),ore:Math.round(160*lv*(1+rnd())),gold:Math.round(90*lv*(1+rnd()))},
        taken:false});
    }
  };
  put('castle',12);put('village',14);put('mine',10);put('forest',8);put('monster',10);put('neutral',6);
  S.world=spots;
  S.marches=[];
  S.home={x:MAPW*0.5,y:MAPH*0.62};
  save();
}
function spotById(id){return (S.world||[]).find(s=>s.id===id);}
function mapDist(a,b){return Math.round(Math.hypot(a.x-b.x,a.y-b.y)/10);}
function marchSeconds(spot){
  const d=mapDist(S.home,spot);
  return Math.max(30,Math.round(d*12));
}
function openWorld(){
  worldInit();
  const spots=S.world;
  let html='<div class="vhead"><button class="back" data-back="1">›</button><h2>خريطة العالم</h2><span class="sp"></span>'+
    '<span class="chip">أراضيك: '+ar((S.world||[]).filter(x=>x.taken).length)+' من '+ar((S.world||[]).length)+'</span>'+
    (function(){const n=(S.world||[]).filter(x=>x.taken).length;if(!n)return '';
      const inc=incomePerHour();let tot=0;for(const k in inc)tot+=inc[k];
      return '<span class="chip gold" style="margin-inline-start:4px">دخل '+fmt(tot)+'/س</span>';})()+'</div>';
  html+='<div id="mapwrap" style="position:relative;overflow:hidden;border-radius:12px;border:1px solid var(--line);background:#0d130a;height:calc(100vh - var(--topH) - var(--botH) - 54px);min-height:180px">'+
    '<div id="mapinner" style="position:absolute;left:0;top:0;transform-origin:0 0">'+worldSvg()+'</div>'+
    '<div style="position:absolute;bottom:6px;left:6px;display:flex;flex-direction:column;gap:4px;z-index:4">'+
    '<button class="btn sm ghost" id="zin">+</button><button class="btn sm ghost" id="zout">−</button></div>'+
    '<div id="maphint" style="position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:4" class="chip">اسحب الخريطة · اضغط موقع</div>'+
    '</div>';
  if((S.marches||[]).length){
    html+='<div class="card" style="margin-top:6px"><div class="row"><b style="font-size:11.5px">جيوش في الطريق</b><span class="sp"></span><span class="tiny">'+ar(S.marches.length)+'</span></div>';
    S.marches.forEach((m,i)=>{
      const left=(m.arrive-now())/1000;
      html+='<div class="row" style="margin-top:4px">'+icon('sword','sic')+'<span style="font-size:11px">'+m.name+'</span><span class="sp"></span><b class="gold">'+fmtT(left)+'</b></div>';
    });
    html+='</div>';
  }
  renderView(html);
  const wrap=Q('#mapwrap'),inner=Q('#mapinner');
  const rect=wrap.getBoundingClientRect();
  let sc=0.42,tx=0,ty=0;
  const apply=()=>{inner.style.transform='translate('+tx+'px,'+ty+'px) scale('+sc+')';};
  const center=()=>{
    const r=wrap.getBoundingClientRect();
    tx=r.width/2-S.home.x*sc;ty=r.height/2-S.home.y*sc;apply();
  };
  sc=Math.max(0.28,Math.min(0.5,wrap.clientWidth/1500));
  center();
  Q('#zin').onclick=()=>{sc=Math.min(1.6,sc*1.25);apply();};
  Q('#zout').onclick=()=>{sc=Math.max(0.2,sc/1.25);apply();};
  let drag=false,lx=0,ly=0;
  const hint=Q('#maphint');
  const killHint=()=>{if(hint){hint.style.transition='opacity .4s';hint.style.opacity='0';setTimeout(()=>hint.remove(),450);}};
  setTimeout(killHint,5000);
  wrap.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag=true;lx=e.clientX;ly=e.clientY;killHint();});
  window.addEventListener('pointermove',function mv(e){
    if(!drag)return;tx+=e.clientX-lx;ty+=e.clientY-ly;lx=e.clientX;ly=e.clientY;apply();
  });
  window.addEventListener('pointerup',()=>{drag=false;});
  QA('[data-spot]',inner).forEach(g=>{
    g.onclick=(e)=>{e.stopPropagation();openSpot(+g.dataset.spot);};
  });
}
function worldSvg(){
  let s='<svg width="'+MAPW+'" height="'+MAPH+'" viewBox="0 0 '+MAPW+' '+MAPH+'" style="display:block">';
  s+='<defs>'+
    '<radialGradient id="mgG" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#2f4a22"/><stop offset=".6" stop-color="#243a1a"/><stop offset="1" stop-color="#16240f"/></radialGradient>'+
    '<pattern id="mgT" width="46" height="46" patternUnits="userSpaceOnUse"><circle cx="8" cy="10" r="2.4" fill="#3c5c2a" opacity=".55"/><circle cx="30" cy="28" r="1.8" fill="#1d2f13" opacity=".6"/></pattern>'+
    '</defs>';
  s+='<rect width="'+MAPW+'" height="'+MAPH+'" fill="url(#mgG)"/><rect width="'+MAPW+'" height="'+MAPH+'" fill="url(#mgT)"/>';
  // جبال
  s+='<g opacity=".85">';
  for(let i=0;i<26;i++){
    const x=(i*307)%MAPW, y=(i*191)%MAPH, w=70+((i*37)%60);
    s+='<path d="M'+x+' '+y+' l'+(w*0.5)+' '+(-w*0.55)+' l'+(w*0.5)+' '+(w*0.55)+' z" fill="#4a4a3e"/>';
    s+='<path d="M'+(x+w*0.35)+' '+(y-w*0.38)+' l'+(w*0.15)+' '+(-w*0.17)+' l'+(w*0.15)+' '+(w*0.17)+' z" fill="#d8d2c4" opacity=".8"/>';
  }
  s+='</g>';
  // غابات
  for(let i=0;i<40;i++){
    const x=(i*173)%MAPW, y=(i*263)%MAPH;
    s+='<g opacity=".7"><circle cx="'+x+'" cy="'+y+'" r="26" fill="#1f3a17"/>'+
      '<circle cx="'+(x+18)+'" cy="'+(y+10)+'" r="18" fill="#2b4a1e"/>'+
      '<circle cx="'+(x-16)+'" cy="'+(y+12)+'" r="15" fill="#26421b"/></g>';
  }
  // بحيرة
  s+='<ellipse cx="'+(MAPW*0.72)+'" cy="'+(MAPH*0.28)+'" rx="190" ry="110" fill="#20527a" opacity=".9"/>';
  s+='<ellipse cx="'+(MAPW*0.72)+'" cy="'+(MAPH*0.28)+'" rx="170" ry="94" fill="#2f6b9e" opacity=".85"/>';
  // نهر
  s+='<path d="M'+(MAPW*0.2)+' 0 q120 300 -40 560 q-160 260 60 520 q120 140 60 420" fill="none" stroke="#2a6a94" stroke-width="26" opacity=".8"/>';
  // حدود
  s+='<rect x="6" y="6" width="'+(MAPW-12)+'" height="'+(MAPH-12)+'" fill="none" stroke="#e8c87733" stroke-width="3" rx="16"/>';
  // المواقع
  (S.world||[]).forEach(sp=>{
    const t=SPOT_TYPES[sp.type]||SPOT_TYPES.neutral;
    const taken=sp.taken;
    s+='<g data-spot="'+sp.id+'" style="cursor:pointer" transform="translate('+sp.x+','+sp.y+')">';
    s+='<circle r="34" fill="#000" opacity=".28"/>';
    s+='<circle r="28" fill="'+(taken?'#2a3a1c':'#1a1409')+'" stroke="'+(taken?'#8fe07a':t.col)+'" stroke-width="4"/>';
    s+='<circle r="28" fill="'+t.col+'" opacity=".18"/>';
    // أيقونة
    if(sp.type==='castle'){
      s+='<path d="M-13 6 v-14 h6 v-5 h5 v5 h4 v-5 h5 v5 h6 v14 z" fill="'+t.col+'"/>';
      s+='<rect x="-4" y="-2" width="8" height="8" fill="#1a1409"/>';
    }else if(sp.type==='village'){
      s+='<path d="M-12 6 l12 -13 l12 13 z" fill="'+t.col+'"/><rect x="-7" y="4" width="14" height="6" fill="'+t.col+'" opacity=".8"/>';
    }else if(sp.type==='mine'){
      s+='<path d="M-12 8 q12 -20 24 0 z" fill="'+t.col+'"/><rect x="-5" y="0" width="10" height="8" fill="#12100a"/>';
    }else if(sp.type==='forest'){
      s+='<path d="M0 -14 l9 12 h-18 z" fill="'+t.col+'"/><path d="M0 -6 l11 14 h-22 z" fill="'+t.col+'"/>';
    }else if(sp.type==='monster'){
      s+='<path d="M-11 -6 q11 -14 22 0 q-4 12 -11 14 q-7 -2 -11 -14 z" fill="'+t.col+'"/><circle cx="-4" cy="-2" r="2.2" fill="#ffe08a"/><circle cx="4" cy="-2" r="2.2" fill="#ffe08a"/>';
    }else{
      s+='<rect x="-2" y="-14" width="3" height="20" fill="'+t.col+'"/><path d="M1 -14 l14 5 l-14 5 z" fill="'+t.col+'"/>';
    }
    if(taken){
      s+='<g transform="translate(20,-20)"><circle r="11" fill="#1b2a12" stroke="#8fe07a" stroke-width="2.4"/>'+
        '<path d="M-4 0 l3.4 4 l5.4 -7" fill="none" stroke="#b6ff9a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>';
    }
    const lw=Math.max(74,sp.name.length*9.5);
    s+='<rect x="'+(-lw/2)+'" y="32" width="'+lw+'" height="44" rx="9" fill="rgba(8,6,3,.72)"/>';
    s+='<text y="51" text-anchor="middle" font-size="17" font-weight="700" fill="#ffeecd" font-family="Tahoma,sans-serif">'+sp.name+'</text>';
    s+='<text y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#f0d08a" font-family="Tahoma,sans-serif">مستوى '+ar(sp.lv)+'</text>';
    s+='</g>';
  });
  // البيت
  const h=S.home||{x:MAPW/2,y:MAPH/2};
  s+='<g transform="translate('+h.x+','+h.y+')">'+
    '<circle r="52" fill="#e8c877" opacity=".12"/>'+
    '<circle r="40" fill="#101a2a" stroke="#e8c877" stroke-width="5"/>'+
    '<path d="M-16 8 v-18 h7 v-6 h6 v6 h6 v-6 h6 v6 h7 v18 z" fill="#e8c877"/>'+
    '<text y="70" text-anchor="middle" font-size="20" font-weight="800" fill="#ffeecd" font-family="Tahoma,sans-serif">مدينتك</text></g>';
  s+='</svg>';
  return s;
}
function openSpot(id){
  const sp=spotById(id);
  if(!sp)return;
  const t=SPOT_TYPES[sp.type];
  const sec=marchSeconds(sp);
  const loot=sp.loot;
  const lootTotal=loot.food+loot.wood+loot.stone+loot.ore+loot.gold;
  let html='<div class="sh-head"><div><div class="sh-title">'+sp.name+'</div><div class="sh-sub">'+t.ar+' · مستوى '+ar(sp.lv)+' · إحداثيات '+ar(sp.x)+'، '+ar(sp.y)+'</div></div><button class="sh-x" data-x="1">✕</button></div><div class="sh-body">';
  html+='<div class="row" style="gap:8px"><div style="width:56px;height:56px;border-radius:12px;background:radial-gradient(circle at 40% 30%,'+t.col+'55,#120c05);display:grid;place-items:center;border:1px solid '+t.col+'88">'+icon(t.ic==='hut'?'castle':t.ic==='tree'?'tree':t.ic==='mine'?'stone':t.ic==='claw'?'sword':t.ic==='drop'?'food':'flag','sic')+'</div>'+
    '<div style="flex:1"><div class="row"><span class="tiny">قوة الحامية</span><span class="sp"></span><b class="gold">'+fmt(sp.power)+'</b></div>'+
    '<div class="row" style="margin-top:3px"><span class="tiny">قوة جيشك</span><span class="sp"></span><b style="color:'+(might()>sp.power?'#8fe07a':'#ff9d8c')+'">'+fmt(might())+'</b></div>'+
    '<div class="row" style="margin-top:3px"><span class="tiny">المسافة</span><span class="sp"></span><b class="gold">'+ar(mapDist(S.home,sp))+' فرسخ</b></div></div></div>';
  html+='<div class="sep"></div>';
  html+='<div class="row"><span class="tiny">وقت الوصول</span><span class="sp"></span><b class="gold">'+fmtT(sec)+'</b></div>';
  html+='<div class="row" style="margin-top:4px"><span class="tiny">الغنيمة المتوقعة</span><span class="sp"></span><b class="gold">'+fmt(lootTotal)+'</b></div>';
  html+='<div class="costs" style="margin-top:6px">'+Object.keys(loot).map(k=>'<span class="cost">'+icon(k,'ric')+fmt(loot[k])+'</span>').join('')+'</div>';
  if(sp.taken)html+='<div class="muted" style="margin-top:8px">الموقع ده تحت سيطرتك — بيدفع لك جزية كل ساعة.</div>';
  html+='</div><div class="sh-foot">';
  html+='<button class="btn ghost" data-x="1" style="flex:0 0 auto">إغلاق</button>';
  html+='<button class="btn green" id="marchBtn" style="flex:1">'+(sp.taken?'إرسال حامية':'أرسل جيش ('+fmtT(sec)+')')+'</button>';
  html+='</div>';
  showSheet(html);
  Q('#marchBtn').onclick=()=>{sendMarch(sp.id);closeSheet();};
}
function sendMarch(id){
  const sp=spotById(id);
  if(!sp)return;
  if(armyTotal()<5){toast('درّب جنود الأول','bad');return;}
  if((S.marches||[]).some(m=>m.spot===id)){toast('جيش في الطريق للموقع ده','bad');return;}
  S.marches=S.marches||[];
  const sec=marchSeconds(sp);
  S.marches.push({spot:sp.id,name:sp.name,arrive:now()+sec*1000,power:might()});
  save();renderAll();
  toast('الجيش اتحرك — يوصل في '+fmtT(sec),'good');
  openWorld();
}
function tickMarches(){
  if(!S.marches||!S.marches.length)return;
  const t=now();
  const due=S.marches.filter(m=>m.arrive<=t);
  if(!due.length)return;
  S.marches=S.marches.filter(m=>m.arrive>t);
  due.forEach(m=>{
    const sp=spotById(m.spot);
    if(!sp)return;
    const nb={name:sp.name,lv:sp.lv,might:sp.power,wallHp:0,loot:sp.loot,spotId:sp.id,traps:0,terrain:sp.type};
    try{
      startBattle(nb,FORMS[0].id);
      toast('جيشك وصل '+sp.name+' — المعركة بدأت','good');
    }catch(e){
      const win=might()>sp.power;
      if(win){sp.taken=true;let got=0;Object.keys(sp.loot).forEach(k=>{S.res[k]=(S.res[k]||0)+sp.loot[k];got+=sp.loot[k];});sp.loot={food:0,wood:0,stone:0,ore:0,gold:0};
        addReport({t:now(),kind:'win',title:'انتصار في '+sp.name,body:'غنيمة '+fmt(got),loot:got});}
      else addReport({t:now(),kind:'lose',title:'هزيمة في '+sp.name,body:'الحامية كانت أقوى',loot:0});
    }
  });
  save();renderAll();
}
