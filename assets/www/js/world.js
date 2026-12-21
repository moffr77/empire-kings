/* ===== EMPIRE KINGS — خريطة العالم ===== */
'use strict';
const MAPW=1600,MAPH=720;
const SPOT_TYPES={
  castle:{ar:'قلعة',col:'#b93a28',ic:'castle'},
  village:{ar:'قرية',col:'#c9a24a',ic:'hut'},
  mine:{ar:'منجم',col:'#8aa0b8',ic:'mine'},
  forest:{ar:'غابة',col:'#3f8a3e',ic:'tree'},
  monster:{ar:'وحش',col:'#7a3aa8',ic:'claw'},
  neutral:{ar:'أرض محايدة',col:'#8a8578',ic:'flag'},
  ruin:{ar:'قرية محروقة',col:'#6b4a34',ic:'hut'},
  lake:{ar:'بحيرة',col:'#2f6b9e',ic:'drop'}
};
const SPOT_NAMES={
  castle:['قلعة الظلام','حصن الشمال','برج الحديد','قلعة الرمال','حصن الفجر','قلعة الصقر','برج النار','حصن الجليد','قلعة الأسد','برج الغروب','حصن الريح','قلعة الشوك'],
  village:['قرية الواحة','قرية النخيل','قرية الحجر','قرية النهر','قرية السوق','قرية الحداد','قرية الرعاة','قرية الشمس','قرية البئر','قرية الطريق','قرية الجبل','قرية السهل','قرية الغابة','قرية الساحل'],
  mine:['منجم الحديد','منجم الذهب','منجم الفضة','محجر الحجر','منجم النحاس','منجم الملح'],
  forest:['غابة الظل','غابة السن','غابة الضباب','غابة الوحوش','غابة الشمال'],
  monster:['تنين الجبل','عنكبوت الوادي','ذئب الليل','غول الكهف','أفعى الرمال','طائر العاصفة'],
  ruin:['قرية محروقة','أطلال الدار','حيّ الخراب','مخيم مهجور'],
  neutral:['سهل مفتوح','أرض بور','ممر جبلي','جزيرة صغيرة']
};

/* ترقية خريطة محفوظة من غير ما نمسح اللي اللاعب احتله */
function worldUpgrade5(){
  const home=S.home||{x:MAPW*0.5,y:MAPH*0.62};
  const MG=230;
  const free=(x,y)=>!S.world.some(sp=>Math.abs(sp.x-x)<240&&Math.abs(sp.y-y)<180);
  let nextId=S.world.reduce((a,sp)=>Math.max(a,sp.id),0)+1;
  for(let i=0;i<3;i++){
    let placed=false;
    for(let t=0;t<50&&!placed;t++){
    const ang=i*2.1+0.4+t*0.53, d=300+((i*137+t*83)%460);
    const x=Math.round(home.x+Math.cos(ang)*d), y=Math.round(home.y+Math.sin(ang)*d);
    if(x<MG||x>MAPW-MG||y<MG||y>MAPH-MG||!free(x,y))continue;
    const pw=Math.round(420+i*260);
    S.world.push({id:nextId++,type:'ruin',name:(SPOT_NAMES.ruin[i]||'قرية محروقة'),x:x,y:y,lv:1,power:pw,
      loot:{food:Math.round(pw*0.7),wood:Math.round(pw*0.6),stone:Math.round(pw*0.5),ore:Math.round(pw*0.3),gold:Math.round(pw*0.15)},taken:false});
    placed=true;
    }
  }
  const best=S.world.slice().sort((a,b)=>b.power-a.power)[0];
  if(best){best.chief=true;best.name='زعيم المنطقة';}
  S.worldV=5;
  save();
}
function worldInit(){
  if(S.world&&S.world.length){
    if((S.worldV||0)<5){worldUpgrade5();}
    if(S.worldV>=8)return;
  }
  let seed=1337;
  const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  const spots=[];
  let id=0;
  const home={x:MAPW*0.5,y:MAPH*0.62};
  const cl=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const lootOf=pw=>({food:Math.round(pw*1.0),wood:Math.round(pw*0.85),stone:Math.round(pw*0.7),ore:Math.round(pw*0.45),gold:Math.round(pw*0.2)});
  const nameFor=(type,i)=>(SPOT_NAMES[type]||['موقع'])[i%((SPOT_NAMES[type]||['موقع']).length)];
  const FIXED_SITES=[
    {biome:'snow',x:140,y:110,type:'castle',name:'حصن الصقيع'},
    {kd:1,biome:'snow',x:300,y:205,type:'village',name:'قرية الثلج'},
    {biome:'snow',x:120,y:325,type:'monster',name:'قمة الجليد'},
    {biome:'snow',x:330,y:360,type:'ruin',name:'أطلال المتجمد'},
    {kd:1,biome:'forest',x:470,y:230,type:'forest',name:'غابة السن'},
    {kd:1,biome:'forest',x:580,y:320,type:'village',name:'قرية النهر'},
    {kd:1,biome:'forest',x:660,y:430,type:'mine',name:'منجم الغابة'},
    {biome:'forest',x:760,y:215,type:'monster',name:'تين الجبل'},
    {biome:'forest',x:500,y:470,type:'village',name:'دير الغابة'},
    {biome:'forest',x:790,y:520,type:'neutral',name:'مخيم الحطابين'},
    {biome:'volcano',x:800,y:110,type:'castle',name:'قلعة الرماد'},
    {kd:1,biome:'volcano',x:920,y:155,type:'monster',name:'فوهة اللهب'},
    {biome:'volcano',x:1010,y:95,type:'tower',name:'برج النار'},
    {biome:'desert',x:1200,y:170,type:'village',name:'قرية الواحة'},
    {kd:1,biome:'desert',x:1340,y:290,type:'ruin',name:'أطلال الرمال'},
    {biome:'desert',x:1250,y:430,type:'neutral',name:'خان القوافل'},
    {biome:'desert',x:1450,y:150,type:'mine',name:'بير السبعة'},
    {biome:'coast',x:1030,y:615,type:'castle',name:'ميناء اللؤلؤ'},
    {biome:'coast',x:1270,y:605,type:'village',name:'جزيرة النور'},
    {kd:1,biome:'coast',x:1410,y:470,type:'neutral',name:'ساحل المراكب'},
    {kd:1,biome:'hills',x:900,y:390,type:'castle',name:'حصن التل'},
    {biome:'hills',x:1060,y:480,type:'village',name:'تلال الذهب'},
    {biome:'hills',x:620,y:600,type:'monster',name:'كهف الصدى'},
    {biome:'hills',x:1130,y:250,type:'ruin',name:'معبد الحجر'}
  ];
  /* ===== ٢٤ موقع ثابت على شبكة ١٦٠٠×٧٢٠ متوزعين على البيئات ===== */
  if((S.worldV||0)<8){
    const home0={x:830,y:300};
    const spots0=[];
    let id0=0;
    FIXED_SITES.forEach(f=>{
      const pw0=f.type==='castle'?9000:f.type==='monster'?6000:f.type==='mine'?4200:3000;
      spots0.push({id:id0++,type:f.type,name:f.name,x:f.x,y:f.y,lv:Math.max(1,Math.round(pw0/700)),power:pw0,loot:lootOf(pw0),taken:false,biome:f.biome,kd:f.kd?1:0});
    });
    const byD0=spots0.slice().sort((a,b)=>Math.hypot(a.x-home0.x,a.y-home0.y)-Math.hypot(b.x-home0.x,b.y-home0.y));
    byD0.forEach((sp,i)=>{const pw0=Math.round(850*Math.pow(1.09,i));sp.power=pw0;sp.lv=Math.max(1,Math.round(pw0/700));sp.loot=lootOf(pw0);});
    S.world=spots0;S.marches=[];S.home=home0;
    const best0=spots0.slice().sort((a,b)=>b.power-a.power)[0];
    if(best0){best0.chief=true;}
    S.worldV=8;save();
    return;
  }
  const rings=[
    {n:4,d0:220,d1:380,pw:[550,900],types:['monster','monster','village']},
    {n:5,d0:430,d1:650,pw:[1300,2300],types:['village','monster','castle']},
    {n:6,d0:730,d1:1010,pw:[3800,6800],types:['castle','village','forest']},
    {n:7,d0:1060,d1:1380,pw:[9000,16000],types:['castle','mine','forest']}
  ];
  const MG=230;
  const free=(x,y)=>!spots.some(sp=>Math.abs(sp.x-x)<240&&Math.abs(sp.y-y)<180);
  let ni={};
  rings.forEach((r,ri)=>{
    for(let i=0;i<r.n;i++){
      let x=0,y=0,ok=false;
      for(let t=0;t<30&&!ok;t++){
        const ang=(i/r.n)*Math.PI*2+ri*0.62+t*0.37;
        const d=r.d0+rnd()*(r.d1-r.d0);
        x=Math.round(home.x+Math.cos(ang)*d);
        y=Math.round(home.y+Math.sin(ang)*d);
        if(x<MG||x>MAPW-MG||y<MG||y>MAPH-MG)continue;
        if(!free(x,y))continue;
        ok=true;
      }
      if(!ok)continue;
      const type=r.types[Math.floor(rnd()*r.types.length)];
      const pw=Math.round(r.pw[0]+rnd()*(r.pw[1]-r.pw[0]));
      const nm=nameFor(type,ni[type]=(ni[type]||0));
      ni[type]=(ni[type]||0)+1;
      spots.push({id:id++,type:type,name:nm,x:x,y:y,lv:Math.max(1,Math.round(pw/700)),power:pw,loot:lootOf(pw),taken:false});
    }
  });
  /* قرى محروقة قريبة: أهداف سريعة بغنيمة صغيرة — بتنوّع شكل الخريطة */
  /* أول قرية محروقة قريبة من مدينتك عشان تبان من أول فتحة للخريطة */
  const nearHome=[[-210,-40],[210,-40],[-150,120],[150,120],[0,-230]];
  for(let i=0;i<3;i++){
    let placed=false;
    if(i===0){
      for(const off of nearHome){
        const x=Math.round(home.x+off[0]), y=Math.round(home.y+off[1]);
        if(x<MG||x>MAPW-MG||y<MG||y>MAPH-MG||!free(x,y))continue;
        const pw=420;
        spots.push({id:id++,type:'ruin',name:nameFor('ruin',0),x:x,y:y,lv:1,power:pw,loot:lootOf(pw*0.7),taken:false});
        placed=true;break;
      }
      if(placed)continue;
    }
    for(let t=0;t<50&&!placed;t++){
      const ang=i*2.1+0.4+t*0.53, d=300+((i*137+t*83)%460);
      const x=Math.round(home.x+Math.cos(ang)*d), y=Math.round(home.y+Math.sin(ang)*d);
      if(x<MG||x>MAPW-MG||y<MG||y>MAPH-MG)continue;
      if(!free(x,y))continue;
      const pw=Math.round(420+i*260);
      spots.push({id:id++,type:'ruin',name:nameFor('ruin',i),x:x,y:y,lv:1,power:pw,loot:lootOf(pw*0.7),taken:false});
      placed=true;
    }
  }
  const put=(type,n)=>{
    for(let i=0;i<n;i++){
      /* كان فيه عيب: الشرط كان بيتأكد إن المكان فاضي بس مش إنه جوه الخريطة،
         فمواقع كتير كانت بتطلع بره الحدود (إحداثيات سالبة) ومش بتتشاف على الخريطة.
         دلوقتي الشرط بيشترط الاتنين: جوه الحدود + فاضي. */
      let x=0,y=0,tries=0,okPos=false;
      do{
        const ang=rnd()*Math.PI*2, d=420+rnd()*560;
        x=home.x+Math.cos(ang)*d; y=home.y+Math.sin(ang)*d;
        tries++;
        const inB=(x>=MG&&x<=MAPW-MG&&y>=MG&&y<=MAPH-MG);
        okPos=inB&&free(x,y);
      }while(tries<200&&!okPos);
      if(!okPos)continue;
      const pw=Math.round((type==='castle'?15000:type==='monster'?9000:6000)*(0.8+rnd()*0.9));
      const nm=nameFor(type,ni[type]=(ni[type]||0));
      ni[type]=(ni[type]||0)+1;
      spots.push({id:id++,type:type,name:nm,x:Math.round(x),y:Math.round(y),lv:Math.max(6,Math.round(pw/700)),power:pw,loot:lootOf(pw),taken:false});
    }
  };
  put('castle',4);put('village',4);put('mine',3);put('forest',3);put('monster',3);put('neutral',2);
  (function ladder(){
    // كل الخريطة سلّم واحد: القوة بتطلع مع المسافة من أول معسكر لآخر واحد
    const byD=spots.slice().sort((a,b)=>Math.hypot(a.x-home.x,a.y-home.y)-Math.hypot(b.x-home.x,b.y-home.y));
    byD.forEach((sp,i)=>{
      const pw=Math.round(850*Math.pow(1.09,i));
      sp.power=pw;
      sp.lv=Math.max(1,Math.round(pw/700));
      sp.loot=lootOf(pw);
    });
  })();
  S.world=spots;
  S.marches=[];
  S.home=home;
  /* الزعيم: أقوى موقع في الخريطة — ماركر مختلف ومكافأة أكبر */
  const best=spots.slice().sort((a,b)=>b.power-a.power)[0];
  if(best){best.chief=true;best.name='زعيم المنطقة';}
  S.worldV=5;
  save();
}
function spotById(id){return (S.world||[]).find(s=>s.id===id);}
function mapDist(a,b){return Math.round(Math.hypot(a.x-b.x,a.y-b.y)/10);}
function marchSeconds(spot){
  const d=mapDist(S.home,spot);
  return Math.max(20,Math.round(d*4));
}
function openWorld(){setNav("nb");
  worldInit();
  const spots=S.world;
  let html='<div class="vhead">'+backBtn()+'<h2>خريطة العالم</h2>'+
    '<div id="zbar" style="display:flex;gap:4px;align-items:center;margin-inline-start:8px">'+
    '<button class="btn sm ghost" id="zin">'+icon('plus','sic')+'تكبير</button><button class="btn sm ghost" id="zout">− تصغير</button></div>'+
    '<span class="sp"></span>'+
    '<span class="chip">أراضيك: '+ar((S.world||[]).filter(x=>x.taken).length)+' من '+ar((S.world||[]).length)+'</span>'+
    (function(){const n=(S.world||[]).filter(x=>x.taken).length;if(!n)return '';
      const inc=incomePerHour();let tot=0;for(const k in inc)tot+=inc[k];
      return '<span class="chip gold" style="margin-inline-start:4px">دخل '+fmt(tot)+'/س</span>';})()+
    (function(){const rv=(S.revenge&&S.revenge.id!=null&&S.nb&&S.nb[S.revenge.id])?S.nb[S.revenge.id]:null;
      if(!rv)return '';
      return '<button class="btn sm red" id="rvMap" style="margin-inline-start:4px">'+icon('swords','sic')+'انتقام: '+rv.name+'</button>';})()+'</div>';
  html+='<div id="mapwrap" style="position:relative;overflow:hidden;border-radius:12px;border:1px solid var(--line);background:#0d130a;flex:1 1 auto;min-height:180px">'+
    '<div id="mapinner" style="position:absolute;left:0;top:0;transform-origin:0 0">'+worldSvg()+'</div>'+
    '<div id="maphint" style="position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:4;transition:opacity .5s" class="chip">اسحب الخريطة · اضغط موقع</div>'+
    '</div>';
  if((S.marches||[]).length){
    html+='<div class="card" style="margin-top:6px"><div class="row"><b style="font-size:11.5px">جيوش في الطريق</b><span class="sp"></span><span class="tiny">'+ar(S.marches.length)+'</span></div>';
    S.marches.forEach((m,i)=>{
      const left=(m.arrive-now())/1000;
      html+='<div class="row mrow" style="margin-top:4px">'+icon('sword','sic')+'<span class="mname" style="font-size:11px">'+m.name+'</span><span class="sp"></span><b class="gold" style="white-space:nowrap">'+fmtT(left)+'</b></div>';
    });
    html+='</div>';
  }
  renderView(html);
  {const v=Q('#view'),sh=Q('#scrollhint');
   if(v){v.classList.remove('hasmore');v.classList.add('mapview');v.style.paddingBottom='0px';}
   if(sh)sh.classList.add('hidden');}
  const wrap=Q('#mapwrap'),inner=Q('#mapinner');
  let sc=0.42,tx=0,ty=0;
  const syncLabels=()=>{
    const vw=wrap.clientWidth;
    const wr=wrap.getBoundingClientRect();
    const _nav=Q('#nav'), _nb=_nav?_nav.getBoundingClientRect().top:window.innerHeight;
    const visBottom=Math.max(120,Math.min(wrap.clientHeight,_nb-wr.top-6));
    const vh=Math.min(wrap.clientHeight,visBottom);
    const show=sc>=0.34,GAP=10;
    // اسم واحد بس على الخريطة: المعسكر الأقرب لوسط الشاشة
    const cxv=vw/2, cyv=vh/2;
    let focusId=null, bestD=1e9;
    QA('.sppin',inner).forEach(g=>{
      const px=tx+(+g.dataset.sx)*sc, py=ty+(+g.dataset.sy)*sc;
      if(px<-40||px>vw+40||py<-40||py>vh+40)return;
      const d=Math.hypot(px-cxv,(py-cyv)*1.15);
      if(d<bestD){bestD=d;focusId=g.dataset.spot;}
    });
    const items=[];
    QA('.splbl',inner).forEach(g=>{
      const sp=g, ln=inner.querySelector('.spln[data-ln="'+sp.dataset.spot+'"]');
      const sx=+sp.dataset.sx, sy=+sp.dataset.sy;
      const lw=(+g.dataset.w)*sc, lh=(+g.dataset.h)*sc;
      const cx0=tx+(sx+(+g.dataset.lx))*sc, cy0=ty+(sy+(+g.dataset.ly))*sc;
      const px=tx+sx*sc, py=ty+sy*sc;
      const _hw=(+g.dataset.w)*sc/2;
      const _kdOnly=(sc<1.0)&&!sp.dataset.kd;
      const _kd=!!sp.dataset.kd;
      const off=!show||_kdOnly||(!_kd&&(px-_hw<6||px+_hw>vw-6))||py<46||py>vh+40||(!_kd&&cy0+lh/2>vh-4);
      if(off){g.style.display='none';if(ln)ln.style.display='none';return;}
      items.push({g:g,ln:ln,sx:sx,sy:sy,px:px,py:py,lw:lw,lh:lh,cx0:cx0,cy0:cy0,dx:0,dy:0,placed:false});
    });
    // دبابيس على حد الكادر: الدبوس كله (الشكل + الشارة) بيتزق لجوه، ووصل بخط لموقعه الحقيقي
    QA('.sppin',inner).forEach(g=>{
      if(!g.dataset.bx0){
        const lab=g.querySelector('.splbl');
        const was=lab?lab.style.display:'';
        if(lab)lab.style.display='none';
        let bb=null; try{bb=g.getBBox();}catch(e){bb=null;}
        if(lab)lab.style.display=was;
        if(bb){g.dataset.bx0=bb.x; g.dataset.bx1=bb.x+bb.width; g.dataset.by0=bb.y; g.dataset.by1=bb.y+bb.height;}
        else {g.dataset.bx0=-40;g.dataset.bx1=50;g.dataset.by0=-70;g.dataset.by1=32;}
      }
      const bx0=+g.dataset.bx0, bx1=+g.dataset.bx1, by0=+g.dataset.by0, by1=+g.dataset.by1;
      const sx=+g.dataset.sx, sy=+g.dataset.sy;
      const px=tx+sx*sc, py=ty+sy*sc;
      let ddx=0, ddy=0;
      const l=px+bx0*sc, r=px+bx1*sc, t=py+by0*sc, b=py+by1*sc;
      if(r<0||l>vw||b<0||t>vh){
        g.setAttribute('transform','translate('+sx+','+sy+')');
        const lk=inner.querySelector('.splink[data-lnk="'+g.dataset.spot+'"]');
        if(lk)lk.style.display='none';
        return;
      }
      if(l<8)ddx=8-l; if(r>vw-8)ddx=(vw-8)-r;
      if(t<8)ddy=8-t; if(b>vh-8)ddy=(vh-8)-b;
      const zb=Q('#zbar');
      if(zb){
        const zr=zb.getBoundingClientRect(), wrr=wrap.getBoundingClientRect();
        const zx0=zr.left-wrr.left-20, zx1=zr.right-wrr.left+20, zy0=zr.top-wrr.top-20, zy1=zr.bottom-wrr.top+20;
        const L2=px+ddx+bx0*sc, R2=px+ddx+bx1*sc, T2=py+ddy+by0*sc, B2=py+ddy+by1*sc;
        if(R2>zx0&&L2<zx1&&B2>zy0&&T2<zy1){
          const up=zy0-B2, right=zx1-L2;
          if(Math.abs(up)<=Math.abs(right))ddy+=up; else ddx+=right;
        }
      }
      const lnk=inner.querySelector('.splink[data-lnk="'+g.dataset.spot+'"]');
      if(Math.abs(ddx)<0.5&&Math.abs(ddy)<0.5){
        g.setAttribute('transform','translate('+sx+','+sy+')');
        if(lnk)lnk.style.display='none';
      }else{
        const nx=sx+ddx/sc, ny=sy+ddy/sc;
        g.setAttribute('transform','translate('+nx.toFixed(1)+','+ny.toFixed(1)+')');
        if(lnk){lnk.setAttribute('d','M'+sx+' '+sy+' L'+nx.toFixed(1)+' '+ny.toFixed(1));lnk.style.display='';}
      }
    });
    items.sort((p,q)=>p.cy0-q.cy0);
    const boxes=[];
    const kdMode=sc<1.0;
    QA('.sppin',inner).forEach(g=>{
      if(g.dataset.spot===focusId)return;
      if(kdMode&&!g.dataset.kd)return;
      const sx=+g.dataset.sx, sy=+g.dataset.sy;
      const px=tx+sx*sc, py=ty+sy*sc;
      if(!kdMode)boxes.push({x0:px-36*sc,x1:px+58*sc,y0:py-66*sc,y1:py+28*sc});
    });
    const ov=(x0,y0,w,h)=>{
      let a=0;
      for(let i=0;i<boxes.length;i++){
        const b=boxes[i];
        const ix=Math.min(x0+w,b.x1)-Math.max(x0,b.x0), iy=Math.min(y0+h,b.y1)-Math.max(y0,b.y0);
        if(ix>0&&iy>0)a+=ix*iy;
      }
      return a;
    };
    const cvsX0=Math.max(6,tx), cvsX1=Math.min(vw-6,tx+MAPW*sc);
    const cvsY0=Math.max(6,ty), cvsY1=Math.min(vh-10,ty+MAPH*sc);
    const fits=(x0,y0,w,h)=>{
      const wide=(cvsX1-cvsX0)>w+12, tall=(cvsY1-cvsY0)>h+12;
      const bx0=wide?cvsX0:6, bx1=wide?cvsX1:vw-6, by0=tall?cvsY0:6, by1=tall?cvsY1:vh-20;
      if(!(x0>=bx0&&y0>=by0&&x0+w<=bx1&&y0+h<=by1))return false;
      if(x0<106&&y0+h>by1-96)return false;
      return true;
    };
    items.forEach(it=>{
      const vs=it.lh+GAP, hs=it.lw*0.62, cands=[[0,0]];
      [-1,0,1].forEach(ix=>[-1,0,1].forEach(iy=>{if(ix||iy)cands.push([ix*hs,iy*vs]);}));
      [-1,0,1].forEach(ix=>[-2,2].forEach(iy=>cands.push([ix*hs*0.7,iy*vs])));
      cands.push([0,-2.4*vs],[0,2.4*vs]);
      let best=null;
      for(let i=0;i<cands.length;i++){
        const dx=cands[i][0], dy=cands[i][1];
        const x0=it.cx0+dx-it.lw/2, y0=it.cy0+dy-it.lh/2;
        if(!kdMode&&!fits(x0,y0,it.lw,it.lh))continue;
        const a=ov(x0-GAP,y0-GAP,it.lw+GAP*2,it.lh+GAP*2);
        const cost=Math.hypot(dx,dy);
        if(!best||a<best.a-0.5||(Math.abs(a-best.a)<=0.5&&cost<best.cost))best={x0:x0,y0:y0,a:a,dx:dx,dy:dy,cost:cost};
      }
      if(kdMode&&(!best||best.y0+it.lh>vh-18||best.y0<46||best.x0<6||best.x0+it.lw>vw-6)){
        const cy2=Math.min(Math.max(it.cy0,46+it.lh/2),Math.max(60,vh-18-it.lh/2));
        const _sw=it.lw*sc;
        const cx2=Math.min(Math.max(it.cx0,6+_sw/2),Math.max(20,vw-8-_sw/2));
        best={x0:cx2-it.lw/2,y0:cy2-it.lh/2,dx:cx2-it.cx0,dy:cy2-it.cy0};
      }
      if(!best||best.y0+it.lh>vh-18||best.y0<46){it.g.style.display='none';if(it.ln)it.ln.style.display='none';return;}
      it.dx=best.dx;it.dy=best.dy;
      boxes.push({x0:best.x0,x1:best.x0+it.lw,y0:best.y0,y1:best.y0+it.lh});
      it.placed=true;
    });
    items.forEach(it=>{
      if(!it.placed)return;
      it.g.style.display='';
      it.g.setAttribute('transform','translate('+(it.sx+it.dx/sc).toFixed(1)+','+(it.sy+it.dy/sc).toFixed(1)+')');
      const moved=Math.hypot(it.dx,it.dy);
      if(it.ln){
        if(moved>6){
          const bcx=it.sx+(it.dx/sc), bcy=it.sy+(+it.g.dataset.ly)+(it.dy/sc);
          const hw=(+it.g.dataset.w)/2, hh=(+it.g.dataset.h)/2, piny=it.sy-46;
          const ex=Math.max(bcx-hw,Math.min(bcx+hw,it.sx));
          const ey=Math.max(bcy-hh,Math.min(bcy+hh,piny));
          it.ln.setAttribute('d','M'+it.sx+' '+piny+' L'+ex.toFixed(1)+' '+ey.toFixed(1));
          it.ln.style.display='';
        } else it.ln.style.display='none';
      }
    });
  };
  /* سحب الخريطة: تحويل واحد لكل إطار. حساب اللافتات كان بيتنفذ مع كل حدث سحب
     (أكتر من مرة في الإطار) وبيعمل layout كل مرة — بقى مرة واحدة في الإطار */
  let lblPending=false;
  const queueLabels=()=>{
    if(lblPending)return;
    lblPending=true;
    requestAnimationFrame(()=>{lblPending=false;try{syncLabels();}catch(e){}});
  };
  /* تغيير stdDeviation للفلتر مع كل سحب كان بيعيد رسم الـSVG كله كل إطار.
     بنغيّره بس لما التكبير يتغيّر فعليًا (زوم)، مش مع السحب */
  let lastSc=-1;
  const apply=()=>{
    inner.style.transform='translate('+tx+'px,'+ty+'px) scale('+sc+')';
    if(Math.abs(sc-lastSc)>0.012){
      lastSc=sc;
      const soft=inner.querySelector('#soft feGaussianBlur');
      if(soft)soft.setAttribute('stdDeviation',Math.max(9,Math.min(90,Math.round(124*sc))).toString());
    }
    queueLabels();
  };
  const fitSc=()=>Math.max(wrap.clientWidth/MAPW,wrap.clientHeight/MAPH);
  const clamp=()=>{
    const w=wrap.clientWidth,hh=wrap.clientHeight;
    tx=(MAPW*sc<=w)?(w-MAPW*sc)/2:Math.min(0,Math.max(w-MAPW*sc,tx));
    ty=(MAPH*sc<=hh)?(hh-MAPH*sc)/2:Math.min(0,Math.max(hh-MAPH*sc,ty));
  };
  const center=()=>{
    tx=wrap.clientWidth/2-S.home.x*sc;ty=wrap.clientHeight/2-S.home.y*sc;clamp();apply();
  };
  const zoomAt=(f,px,py)=>{
    const w=wrap.clientWidth,hh=wrap.clientHeight;
    const ax=(px==null?w/2:px),ay=(py==null?hh/2:py);
    const cx=(ax-tx)/sc,cy=(ay-ty)/sc;
    sc=Math.max(fitSc(),Math.min(1.7,sc*f));
    tx=ax-cx*sc;ty=ay-cy*sc;clamp();apply();
  };
  /* الخريطة كلها على الشاشة من الأول: بنبدأ بأقل تكبير بيغطّي الكادر (مش مقصوص لشريط) */
  sc=Math.max(fitSc(),Math.min(wrap.clientWidth/MAPW*0.93,0.46));
  center();
  if(window.ResizeObserver)new ResizeObserver(()=>syncLabels()).observe(wrap);
  setTimeout(()=>{try{syncLabels();}catch(e){}},260);
  setTimeout(()=>{try{syncLabels();}catch(e){}},1100);
  Q('#zin').onclick=()=>zoomAt(1.25);
  Q('#zout').onclick=()=>zoomAt(1/1.25);
  const rvBtn=Q('#rvMap');
  if(rvBtn)rvBtn.onclick=()=>{if(S.revenge&&S.revenge.id!=null)openBattlePrep(S.revenge.id);};
  let drag=false,lx=0,ly=0;
  const hint=Q('#maphint');
  const killHint=()=>{if(hint){hint.style.transition='opacity .4s';hint.style.opacity='0';setTimeout(()=>hint.remove(),450);}};
  setTimeout(killHint,2400);
  wrap.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag=true;lx=e.clientX;ly=e.clientY;killHint();});
  window.addEventListener('pointermove',function mv(e){
    if(!drag)return;tx+=e.clientX-lx;ty+=e.clientY-ly;lx=e.clientX;ly=e.clientY;clamp();apply();
  });
  window.addEventListener('pointerup',()=>{drag=false;try{syncLabels();}catch(e){}});
  QA('[data-spot]',inner).forEach(g=>{
    g.onclick=(e)=>{e.stopPropagation();openSpot(+g.dataset.spot);};
  });
}
function inSand(x,y){
  const dx=(x/MAPW-0.752)/0.215, dy=(y/MAPH-0.47)/0.19;
  return dx*dx+dy*dy<1;
}
function _clipHalf(poly,mx,my,nx,ny){
  const out=[],side=p=>(p[0]-mx)*nx+(p[1]-my)*ny;
  for(let k=0;k<poly.length;k++){
    const a=poly[k],b=poly[(k+1)%poly.length],sa=side(a),sb=side(b);
    if(sa<=0)out.push(a);
    if((sa<0&&sb>0)||(sa>0&&sb<0)){const t=sa/(sa-sb);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
  }
  return out;
}
function vorCells(pts,W,H){
  const cells=[];
  for(let i=0;i<pts.length;i++){
    let poly=[[0,0],[W,0],[W,H],[0,H]];
    const p=pts[i];
    for(let j=0;j<pts.length&&poly.length>=3;j++){
      if(i===j)continue;
      const q=pts[j];
      poly=_clipHalf(poly,(p.x+q.x)/2,(p.y+q.y)/2,q.x-p.x,q.y-p.y);
    }
    cells.push(poly);
  }
  return cells;
}
function worldSvg(){
  const W=MAPW,H=MAPH;
  let seed=20251;
  const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  let s='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" style="display:block">';
  s+='<defs>'+
    '<radialGradient id="mgG" cx=".5" cy=".48" r=".72"><stop offset="0" stop-color="#54803c"/><stop offset=".55" stop-color="#33511f"/><stop offset="1" stop-color="#16240f"/></radialGradient>'+
    '<pattern id="mgT" width="54" height="54" patternUnits="userSpaceOnUse"><circle cx="10" cy="12" r="2.4" fill="#5e8c3d" opacity=".55"/><circle cx="34" cy="32" r="1.8" fill="#1b2c12" opacity=".55"/></pattern>'+
    '<linearGradient id="mtA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b8578"/><stop offset=".55" stop-color="#5f5a50"/><stop offset="1" stop-color="#3b3830"/></linearGradient>'+
    '<linearGradient id="mtB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d675b"/><stop offset="1" stop-color="#2e2c26"/></linearGradient>'+
    '<radialGradient id="fog" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0a1206" stop-opacity=".6"/><stop offset="1" stop-color="#0a1206" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#0a1206" stop-opacity="0"/><stop offset="1" stop-color="#0a1206" stop-opacity=".5"/></radialGradient>'+
    '<linearGradient id="riv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f6b9e"/><stop offset="1" stop-color="#1d4a70"/></linearGradient>'+
    '<radialGradient id="des" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#bda26a"/><stop offset="1" stop-color="#8d7746"/></radialGradient>'+
    '<filter id="soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="62"/></filter>'+
    '</defs>';
  /* ===== أرض حقيقية: خريطة تضاريس مولّدة ===== */
  s+='<defs><radialGradient id="terrVig" cx=".5" cy=".5" r=".78"><stop offset=".55" stop-color="#0a1206" stop-opacity="0"/><stop offset="1" stop-color="#0a1206" stop-opacity=".55"/></radialGradient>'+
    '<linearGradient id="terrWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a12" stop-opacity=".28"/><stop offset=".45" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#1a1206" stop-opacity=".34"/></linearGradient></defs>';
  s+='<image href="img/map/map-terrain.webp" x="0" y="0" width="'+W+'" height="'+H+'" preserveAspectRatio="xMidYMid slice"/>';
  s+='<rect width="'+W+'" height="'+H+'" fill="#0a1206" opacity=".17"/>';
  s+='<rect width="'+W+'" height="'+H+'" fill="url(#terrWarm)"/>';
  s+='<rect width="'+W+'" height="'+H+'" fill="url(#terrVig)"/>';
  /* ===== حدود الـ٢٤ إقليم (فورونوي): كل إقليم ليه حدود ظاهرة ولون، وأرضك مميزة ===== */
  try{
    const _sp=(S.world||[]);
    const _cells=vorCells(_sp,W,H);
    const _homeId=(S.home&&S.home.id!=null)?S.home.id:(_sp[0]&&_sp[0].id);
    _cells.forEach((poly,i)=>{
      if(!poly||poly.length<3)return;
      const sp=_sp[i]; if(!sp)return;
      const isHome=(sp.id===_homeId);
      const d='M'+poly.map(q=>q[0].toFixed(0)+' '+q[1].toFixed(0)).join(' L')+' Z';
      s+='<path d="'+d+'" fill="'+(isHome?'rgba(232,200,119,.15)':'rgba(8,14,22,.05)')+'" stroke="none"/>';
      s+='<path d="'+d+'" fill="none" stroke="#2a1c08" stroke-width="'+(isHome?5.5:3.4)+'" stroke-opacity="'+(isHome?.3:.16)+'" stroke-linejoin="round"/>';
      s+='<path d="'+d+'" fill="none" stroke="'+(isHome?'#ffe6ad':'#f0dcae')+'" stroke-width="'+(isHome?2.8:1.6)+'" stroke-opacity="'+(isHome?.7:.3)+'" stroke-linejoin="round"/>';
    });
  }catch(e){}
  const h=S.home||{x:W/2,y:H/2};
  const near=(S.world||[]).slice().sort((a,b)=>(Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))).slice(0,7);
  const _kdS=(S.world||[]).filter(x=>x.kd).sort((a,b)=>Math.atan2(a.y-h.y,a.x-h.x)-Math.atan2(b.y-h.y,b.x-h.x));
  const _road=(a,b)=>{
    const mx=(a.x+b.x)/2+(b.y-a.y)*0.14, my=(a.y+b.y)/2-(b.x-a.x)*0.14;
    const d='M'+a.x+' '+a.y+' Q'+mx.toFixed(0)+' '+my.toFixed(0)+' '+b.x+' '+b.y;
    s+='<path d="'+d+'" fill="none" stroke="#1a1206" stroke-width="13" opacity=".26" stroke-linecap="round"/>';
    s+='<path d="'+d+'" fill="none" stroke="#8a6538" stroke-width="9.5" opacity=".8" stroke-linecap="round"/>';
    s+='<path d="'+d+'" fill="none" stroke="#c19a63" stroke-width="5.5" opacity=".45" stroke-linecap="round" stroke-dasharray="34 20"/>';
  };
  near.forEach(sp=>_road(h,sp));
  for(let i=0;i<_kdS.length;i++){const a=_kdS[i],b=_kdS[(i+1)%_kdS.length];
    if(Math.hypot(a.x-b.x,a.y-b.y)<660)_road(a,b);}
  s+='<defs><radialGradient id="fogW" gradientUnits="userSpaceOnUse" cx="'+h.x+'" cy="'+h.y+'" r="'+(W*0.36)+'">'+
    '<stop offset="0" stop-color="#6d8ea8" stop-opacity="0"/>'+
    '<stop offset=".42" stop-color="#6d8ea8" stop-opacity=".08"/>'+
    '<stop offset=".62" stop-color="#6b8fa9" stop-opacity=".30"/>'+
    '<stop offset=".8" stop-color="#6d90ab" stop-opacity=".46"/>'+
    '<stop offset="1" stop-color="#7697b1" stop-opacity=".62"/></radialGradient></defs>';
  s+='<circle cx="'+h.x+'" cy="'+h.y+'" r="'+(W*0.16)+'" fill="#e8c877" opacity=".05"/>';
  let sb='',lb='',lnHtml='';
  const pinSvg=(sp,t,col,taken)=>{
    let o='';
    /* ظل + بقعة أرض مدكوكة تحت المعسكر */
    o+='<ellipse cx="2" cy="18" rx="46" ry="15" fill="#0a0703" opacity=".5"/>';
    o+='<ellipse cx="0" cy="13" rx="42" ry="13" fill="#3d3018" opacity=".5"/>';
    o+='<ellipse cx="0" cy="13" rx="30" ry="9" fill="#5a4726" opacity=".45"/>';
    if(sp.type==='castle'){
      /* حصن حجري: وجه مضيء ووجه مظلم وأبراج */
      o+='<path d="M-34 12 V-8 H-26 V-20 H-14 V-8 H-4 V-34 H6 V-8 H16 V-20 H28 V-8 H36 V12 Z" fill="#cdbf9f"/>';
      o+='<path d="M4 12 V-8 H16 V-20 H28 V-8 H36 V12 Z" fill="#7d7157"/>';
      o+='<path d="M-4 12 V-34 H6 V12 Z" fill="#a99a79"/>';
      o+='<path d="M-4 12 V-34 H6 V12 Z" fill="#000" opacity=".12"/>';
      o+='<path d="M-34 12 V-8 H-26 V-20 H-14 V-8 H-4 V-34 H6 V-8 H16 V-20 H28 V-8 H36 V12" fill="none" stroke="#2b2519" stroke-width="2.2"/>';
      o+='<path d="M-34 -8 H-26 M-14 -8 H-4 M16 -8 H28" stroke="#3a3222" stroke-width="1.6" opacity=".7"/>';
      o+='<path d="M-2 12 V-2 a7 7 0 0 1 14 0 V12 Z" fill="#140e06"/>';
      o+='<path d="M-1 -27 h6 v9 h-6 Z" fill="'+col+'" opacity=".95"/>';
      o+='<rect x="20" y="-4" width="6" height="8" fill="#ffcf6a" opacity=".8"/>';
      o+='<circle cx="23" cy="0" r="9" fill="#ffcf6a" opacity=".16"/>';
      o+='<path d="M0 -34 V-52" stroke="#e6d3a6" stroke-width="3"/>';
      o+='<path d="M0 -52 L22 -46 L0 -40 Z" fill="'+col+'"/>';
    }else if(sp.type==='monster'){
      /* spire صخري داكن بعيون متوهجة */
      o+='<path d="M-30 12 L-16 -22 L-6 -12 L6 -56 L20 -6 L30 12 Z" fill="#2a2233"/>';
      o+='<path d="M6 -56 L20 -6 L30 12 L8 12 L2 -20 Z" fill="#171221"/>';
      o+='<path d="M-30 12 L-16 -22 L-6 -12 L6 -56 L20 -6 L30 12 Z" fill="none" stroke="#0b0810" stroke-width="2.4"/>';
      o+='<circle cx="-2" cy="0" r="3.4" fill="#ff9a3c"/><circle cx="8" cy="2" r="3.4" fill="#ff9a3c"/>';
      o+='<circle cx="3" cy="1" r="13" fill="#ff7a2c" opacity=".2"/>';
    }else if(sp.type==='village'){
      /* خيام جلدية بمخارج مضاءة */
      o+='<path d="M-42 12 Q-32 -14 -23 -23 Q-14 -14 -5 12 Z" fill="#d3bd93"/>';
      o+='<path d="M-23 -23 Q-14 -14 -5 12 L-17 12 Z" fill="#8e7954"/>';
      o+='<path d="M-3 12 Q10 -20 16 -29 Q23 -19 37 12 Z" fill="#e0c9a0"/>';
      o+='<path d="M16 -29 Q23 -19 37 12 L23 12 Z" fill="#9c855c"/>';
      o+='<path d="M-42 12 Q-32 -14 -23 -23 Q-14 -14 -5 12 Z M-3 12 Q10 -20 16 -29 Q23 -19 37 12 Z" fill="none" stroke="#4a3c26" stroke-width="2" stroke-linejoin="round"/>';
      o+='<path d="M-27 12 V4 q5.5 -5 11 0 V12 Z" fill="#ffcf6a" opacity=".9"/>';
      o+='<path d="M9 12 V2 q5.5 -5 11 0 V12 Z" fill="#ffcf6a" opacity=".9"/>';
      o+='<path d="M-42 12 L-49 15 M-5 12 L0 16 M37 12 L44 15" stroke="#6a5838" stroke-width="1.8" stroke-linecap="round"/>';
      o+='<ellipse cx="44" cy="9" rx="12" ry="5" fill="#ff8a2c" opacity=".33"/>';
    }else if(sp.type==='forest'){
      /* كتلة صنوبر داكنة */
      o+='<path d="M-30 12 L-18 -14 L-6 12 Z" fill="#1d3413"/>';
      o+='<path d="M0 14 L12 -46 L24 14 Z" fill="#24401a"/>';
      o+='<path d="M12 -46 L24 14 L14 14 Z" fill="#122208"/>';
      o+='<path d="M18 12 L28 -18 L40 12 Z" fill="#1a2f11"/>';
      o+='<path d="M-2 12 L8 -22 L18 12 Z" fill="#2c4d1d"/>';
    }else if(sp.type==='mine'){
      /* تل صخري بمدخل خشبي */
      o+='<path d="M-40 12 A40 34 0 0 1 40 12 Z" fill="#5c5346"/>';
      o+='<path d="M2 12 A40 34 0 0 1 40 12 Z" fill="#3a342b"/>';
      o+='<path d="M-40 12 A40 34 0 0 1 40 12" fill="none" stroke="#241f18" stroke-width="2.2"/>';
      o+='<path d="M-16 12 A16 20 0 0 1 16 12 Z" fill="#0a0805"/>';
      o+='<path d="M-20 12 L-20 -8 L20 -8 L20 12" fill="none" stroke="#8a6a3a" stroke-width="4"/>';
      o+='<circle cx="-24" cy="0" r="3" fill="#f2c14e"/><circle cx="26" cy="4" r="2.6" fill="#f2c14e"/>';
    }else if(sp.type==='ruin'){
      /* قرية محروقة: خيام مهدّاة وجذوع محروقة ودخان */
      o+='<path d="M-38 12 Q-30 -6 -24 -12 Q-18 -6 -10 12 Z" fill="#4a4038"/>';
      o+='<path d="M-24 -12 Q-18 -6 -10 12 L-20 12 Z" fill="#2b2520"/>';
      o+='<path d="M-2 12 Q6 -10 12 -14 Q18 -8 26 12 Z" fill="#3c342c"/>';
      o+='<path d="M12 -14 Q18 -8 26 12 L16 12 Z" fill="#221d18"/>';
      o+='<path d="M-38 12 Q-30 -6 -24 -12 M-2 12 Q6 -10 12 -14" fill="none" stroke="#171310" stroke-width="2"/>';
      o+='<path d="M30 12 L36 -18" stroke="#2a231c" stroke-width="3.4"/>';
      o+='<ellipse cx="-16" cy="4" rx="10" ry="4" fill="#ff7a2c" opacity=".28"/>';
      o+='<circle cx="-14" cy="-18" r="7" fill="#8a8478" opacity=".28"/><circle cx="-6" cy="-27" r="5" fill="#8a8478" opacity=".22"/>';
    }else if(sp.chief){
      /* خيمة الزعيم: أكبر، بقماش غامق وذهب وتاج فوق */
      o+='<path d="M-56 14 Q-40 -18 -28 -34 Q-16 -18 0 14 Z" fill="#7a1f18"/>';
      o+='<path d="M-28 -34 Q-16 -18 0 14 L-18 14 Z" fill="#4a120d"/>';
      o+='<path d="M0 14 Q16 -24 26 -42 Q38 -22 54 14 Z" fill="#8f2a20"/>';
      o+='<path d="M26 -42 Q38 -22 54 14 L34 14 Z" fill="#56170f"/>';
      o+='<path d="M-56 14 Q-40 -18 -28 -34 Q-16 -18 0 14 M0 14 Q16 -24 26 -42 Q38 -22 54 14" fill="none" stroke="#2a0d09" stroke-width="2.6" stroke-linejoin="round"/>';
      o+='<path d="M-56 14 H54" stroke="#d8a94f" stroke-width="3"/>';
      o+='<path d="M-20 14 V2 q7 -6 14 0 V14 Z" fill="#ffcf6a" opacity=".95"/>';
      o+='<path d="M18 14 V0 q7 -6 14 0 V14 Z" fill="#ffcf6a" opacity=".95"/>';
      o+='<path d="M26 -42 V-58" stroke="#e6d3a6" stroke-width="3"/>';
      o+='<path d="M18 -60 L26 -70 L34 -60 L30 -52 L26 -58 L22 -52 Z" fill="#f2c14e" stroke="#8a5a10" stroke-width="1.2"/>';
      o+='<ellipse cx="26" cy="-64" rx="16" ry="12" fill="#ffd27a" opacity=".18"/>';
    }else{
      /* برج مراقبة خشبي */
      o+='<path d="M-16 12 L-10 -34 H10 L16 12 Z" fill="#8a7452"/>';
      o+='<path d="M2 12 L10 -34 H10 L16 12 Z" fill="#5c4c31"/>';
      o+='<path d="M-16 12 L-10 -34 H10 L16 12 Z" fill="none" stroke="#3a2f1c" stroke-width="2.2"/>';
      o+='<path d="M-18 -34 L0 -48 L18 -34 Z" fill="'+col+'"/>';
      o+='<rect x="-3" y="-20" width="6" height="10" fill="#ffcf6a" opacity=".8"/>';
    }
    if(taken)o+='<ellipse cx="0" cy="13" rx="46" ry="15" fill="none" stroke="#8fe07a" stroke-width="2.6" opacity=".8"/>';
    return o;
  };
  (S.world||[]).forEach(sp=>{
    const t=SPOT_TYPES[sp.type]||SPOT_TYPES.neutral, taken=sp.taken, col=taken?'#8fe07a':t.col;
    const canDo=sp.power<=armyPower()*0.95;
    sb+='<g class="sppin" data-spot="'+sp.id+'"'+(sp.kd?' data-kd="1"':'')+' data-sx="'+sp.x+'" data-sy="'+sp.y+'" style="cursor:pointer" transform="translate('+sp.x+','+sp.y+')">';
    /* ===== الممالك الجديدة: صورة شفافة لكل موقع + علامة دهبية تحتها ===== */
    const _BM={snow:'castle-snow',forest:'castle-forest',volcano:'castle-volcano',coast:'tower-coast',desert:'ruins-desert',hills:'portal-magic'};
    const SPR=(sp.type==='village')?'village-farm':(sp.type==='mine')?'cave-mine':(sp.type==='ruin')?'ruins-desert':(_BM[sp.biome]||'portal-magic');
    const _K=sp.kd?1.06:0.64, _mk=sp.kd?60:40, _sp=sp.kd?140:92;
    sb+='<ellipse cx="0" cy="'+(_sp*0.07)+'" rx="'+(_sp*0.46)+'" ry="'+(_sp*0.16)+'" fill="#07050a" opacity=".55"/>';
    sb+='<ellipse cx="0" cy="'+(_sp*0.05)+'" rx="'+(_sp*0.36)+'" ry="'+(_sp*0.13)+'" fill="none" stroke="#e8c877" stroke-opacity=".5" stroke-width="2.4"/>';
    if(sp.kd)sb+='<image href="img/art-flag.png" x="'+(_sp*0.30)+'" y="'+(-_sp*0.78)+'" width="'+(_sp*0.30)+'" height="'+(_sp*0.30)+'" preserveAspectRatio="xMidYMid meet"/>';
    sb+='<image href="img/map/marker-gold.png" x="'+(-_mk/2)+'" y="'+(-_mk*0.13)+'" width="'+_mk+'" height="'+_mk+'" opacity=".92"/>';
    sb+='<image href="img/map/'+SPR+'.png" x="'+(-_sp/2)+'" y="'+(-_sp*0.82)+'" width="'+_sp+'" height="'+_sp+'" preserveAspectRatio="xMidYMid meet"/>';
    // راية حرب على عمود بدل شارة المستوى الدائرية
    sb+='<g transform="translate(-40,-58) scale('+_K+')">';
    sb+='<path d="M0 0 V74" stroke="#2a2010" stroke-width="6.4" stroke-linecap="round"/>';
    sb+='<path d="M0 0 V74" stroke="#e8c877" stroke-width="3.4" stroke-linecap="round"/>';
    sb+='<ellipse cx="0" cy="74" rx="8" ry="3" fill="#0a0703" opacity=".45"/>';
    sb+='<path d="M0 2 L44 12 L0 22 Z" fill="'+(canDo?'#d8a94f':'#4a3a1c')+'" stroke="#1a1206" stroke-width="2" stroke-linejoin="round"/>';
    sb+='<text x="14" y="17" text-anchor="middle" font-size="15" font-weight="800" fill="'+(canDo?'#1a1206':'#e6d3a6')+'" font-family="Tahoma,sans-serif">'+ar(sp.lv)+'</text>';
    sb+='</g>';
    const _ltxt=sp.name+' ('+ar(sp.lv)+')';
    const lw=Math.max(136,(_ltxt.length+1)*14), lh=38, ly=sp.kd?54:42;
    lnHtml+='<path class="spln" data-ln="'+sp.id+'" d="" fill="none" stroke="'+col+'" stroke-width="2.6" opacity=".8" stroke-linecap="round" style="display:none"/>';
    lnHtml+='<path class="splink" data-lnk="'+sp.id+'" d="" fill="none" stroke="'+col+'" stroke-width="2.2" stroke-dasharray="4 5" opacity=".55" stroke-linecap="round" style="display:none"/>';
    lb+='<g class="splbl" data-spot="'+sp.id+'" data-sx="'+sp.x+'" data-sy="'+sp.y+'"'+(sp.kd?' data-kd="1"':'')+' data-lx="0" data-ly="'+(ly-20+lh/2)+'" data-w="'+lw+'" data-h="'+lh+'" data-pinx="0" data-piny="-70">';
    lb+='<rect class="plq" x="'+(-lw/2)+'" y="'+(ly-24)+'" width="'+lw+'" height="'+lh+'" rx="12" fill="rgba(6,5,2,.88)" stroke="'+col+'" stroke-opacity=".75" stroke-width="2.2"/>';
    lb+='<text class="plt" x="0" y="'+(ly+9)+'" text-anchor="middle" font-size="26" font-weight="800" fill="#fff6e2" font-family="Tahoma,sans-serif">'+_ltxt+'</text></g>';
    sb+='</g>';
  });
  s+='<g id="mapLines">'+lnHtml+'</g>'+sb+'<g id="mapLabels">'+lb+'</g>';
  s+='<g transform="translate('+h.x+','+h.y+')">'+
    '<circle r="132" fill="#e8c877" opacity=".05"/>'+
    '<circle r="98" fill="#e8c877" opacity=".07"/>'+
    '<ellipse cx="2" cy="40" rx="66" ry="22" fill="#0a0703" opacity=".45"/>'+
    /* مدينة اللاعب: سبرايت القلعة جوّه كادر دهبي */
    '<ellipse cx="2" cy="30" rx="66" ry="21" fill="#07050a" opacity=".55"/>'+
    '<circle r="56" fill="none" stroke="#d8a94f" stroke-width="3.2"/>'+
    '<circle r="50" fill="none" stroke="#f1d49a" stroke-width="1.3" opacity=".6"/>'+
    '<image href="img/art-b-castle.png" x="-66" y="-104" width="132" height="132" preserveAspectRatio="xMidYMid meet"/>'+
    '<rect class="plq" x="-62" y="44" width="124" height="34" rx="10" fill="rgba(8,6,2,.9)" stroke="#d8a94f" stroke-width="1.6"/>'+
    '<text class="plt" y="68" text-anchor="middle" font-size="24" font-weight="800" fill="#ffeecd" font-family="Tahoma,sans-serif">مدينتك</text></g>';
  // طبقات التظليل بتترسم بعد العلامات — لازم تعدي الضغط مش تاخده
  s+='<rect width="'+W+'" height="'+H+'" fill="url(#vign)" pointer-events="none"/>';
  s+='<rect x="8" y="8" width="'+(W-16)+'" height="'+(H-16)+'" fill="none" stroke="#e8c87733" stroke-width="4" rx="18" pointer-events="none"/>';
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
    '<div class="row" style="margin-top:3px"><span class="tiny">قوة الجيش</span><span class="sp"></span><b style="color:'+(armyPower()>sp.power?'#8fe07a':'#ff9d8c')+'">'+fmt(armyPower())+'</b></div>'+
    '<div class="row" style="margin-top:3px"><span class="tiny">المسافة</span><span class="sp"></span><b class="gold">'+ar(mapDist(S.home,sp))+' فرسخ</b></div></div></div>';
  // الحكم من نفس محاكاة المعركة، مش من نسبة قوة تقديرية
  const nbFor={name:sp.name,lv:sp.lv,might:sp.power,wallHp:0,loot:sp.loot,spotId:sp.id,terrain:sp.type};
  let pv=null;
  try{pv=previewOutcome(nbFor,FORMS[0].id);}catch(e){pv=null;}
  const willWin=pv?pv.win:(armyPower()>sp.power*1.35);
  const pvTotal=pv?pv.total:0;
  const rrTxt=pv?(willWin
      ?'هتكسب · خسائرك المتوقعة '+ar(pvTotal)+' جندي'
      :'هتخسر · خسائرك المتوقعة '+ar(pvTotal)+' جندي — درّب أكتر أو اختار هدف أضعف')
    :'';
  html+='<div class="tiny" style="margin-top:6px;line-height:1.6;color:'+(willWin?'#9fe08a':'#ff9d8c')+'">'+rrTxt+'</div>';
  html+='<div class="sep"></div>';
  html+='<div class="row"><span class="tiny">وقت الوصول</span><span class="sp"></span><b class="gold">'+fmtT(sec)+'</b></div>';
  /* الرقم اللي بيتعرض هنا هو نفسه اللي بيتقبض في نتيجة المعركة (نفس lootGain) */
  const gain=lootGain(sp.loot,!!S.marchBoost);
  const gainTotal=lootTotalOf(gain);
  html+='<div class="row" style="margin-top:4px"><span class="tiny">الغنيمة اللي هتاخدها</span><span class="sp"></span><b class="gold">'+fmt(gainTotal)+'</b></div>';
  html+='<div class="costs" style="margin-top:6px">'+Object.keys(gain).map(k=>'<span class="cost">'+icon(k,'ric')+fmt(gain[k])+'</span>').join('')+'</div>';
  if(sp.taken)html+='<div class="muted" style="margin-top:8px">الموقع ده تحت سيطرتك — بيدفع لك جزية كل ساعة.</div>';
  html+='</div><div class="sh-foot">';
  html+='<button class="btn ghost" data-x="1" style="flex:0 0 auto">إغلاق</button>';
  const btnCls=(!sp.taken&&!willWin)?'ghost':'green';
  html+='<button class="btn '+btnCls+'" id="marchBtn" style="flex:1'+(btnCls==='ghost'?';border-color:#ff6f5fcc;color:#ffb3a6':'')+'">'+(sp.taken?'إرسال حامية':(willWin?'أرسل جيش ('+fmtT(sec)+')':'أرسل رغم كده ('+fmtT(sec)+')'))+'</button>';
  if(!sp.taken&&(S.stamina||0)>=10)html+='<button class="btn green" id="marchBoost" style="flex:0 0 auto" title="غنيمة مضاعفة">×'+ar(2)+' غنيمة</button>';
  html+='</div>';
  showSheet(html);
  Q('#marchBtn').onclick=()=>{sendMarch(sp.id);closeSheet();};
  const mb=Q('#marchBoost');
  if(mb)mb.onclick=()=>{
    S.stamina=Math.max(0,(S.stamina||0)-10);
    S.marchBoost=true;
    sendMarch(sp.id);closeSheet();
    toast('الغنيمة اتضاعفت — 10 ستامينا','good');
  };
}
function sendMarch(id){
  const sp=spotById(id);
  if(!sp)return;
  if(armyTotal()<5){toast('درّب جنود الأول','bad');return;}
  if((S.marches||[]).some(m=>m.spot===id)){toast('جيش في الطريق للموقع ده','bad');return;}
  S.marches=S.marches||[];
  const sec=marchSeconds(sp);
  S.marches.push({spot:sp.id,name:sp.name,arrive:now()+sec*1000,power:armyPower()});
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
    if(!sp){
      /* الهدف مش موجود (خريطة اتغيّرت أو حفظ قديم): بنسجّل تقرير بدل ما الجيش يختفي في صمت */
      addReport({t:now(),kind:'lose',title:'رجوع من '+m.name,body:'الهدف اتغيّر قبل الوصول — الجيش رجع بدون خسائر',loot:0});
      toast('جيشك رجع من '+m.name+' — الهدف اتغيّر','bad');
      return;
    }
    const nb={name:sp.name,lv:sp.lv,might:sp.power,wallHp:0,loot:sp.loot,spotId:sp.id,traps:0,terrain:sp.type};
    try{
      startBattle(nb,FORMS[0].id);
      toast('جيشك وصل '+sp.name+' — المعركة بدأت','good');
    }catch(e){
      const win=armyPower()>sp.power;
      if(win){sp.taken=true;let got=0;Object.keys(sp.loot).forEach(k=>{S.res[k]=(S.res[k]||0)+sp.loot[k];got+=sp.loot[k];});sp.loot={food:0,wood:0,stone:0,ore:0,gold:0};
        addReport({t:now(),kind:'win',title:'انتصار في '+sp.name,body:'غنيمة '+fmt(got),loot:got});}
      else addReport({t:now(),kind:'lose',title:'هزيمة في '+sp.name,body:'الحامية كانت أقوى',loot:0});
    }
  });
  save();renderAll();
}
