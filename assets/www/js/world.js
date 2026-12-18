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
  if(S.world&&S.world.length&&S.worldV===2)return;
  let seed=1337;
  const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  const spots=[];
  let id=0;
  const home={x:MAPW*0.5,y:MAPH*0.62};
  const cl=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const lootOf=pw=>({food:Math.round(pw*1.0),wood:Math.round(pw*0.85),stone:Math.round(pw*0.7),ore:Math.round(pw*0.45),gold:Math.round(pw*0.2)});
  const nameFor=(type,i)=>(SPOT_NAMES[type]||['موقع'])[i%((SPOT_NAMES[type]||['موقع']).length)];
  const rings=[
    {n:6,d0:200,d1:360,pw:[550,900],types:['monster','monster','village']},
    {n:8,d0:420,d1:640,pw:[1300,2300],types:['village','monster','castle']},
    {n:10,d0:720,d1:1000,pw:[3800,6800],types:['castle','village','forest']},
    {n:12,d0:1050,d1:1400,pw:[9000,16000],types:['castle','mine','forest']}
  ];
  let ni={};
  rings.forEach((r,ri)=>{
    for(let i=0;i<r.n;i++){
      const ang=(i/r.n)*Math.PI*2+ri*0.62;
      const d=r.d0+rnd()*(r.d1-r.d0);
      const x=Math.round(cl(home.x+Math.cos(ang)*d,140,MAPW-140));
      const y=Math.round(cl(home.y+Math.sin(ang)*d,140,MAPH-140));
      if(spots.some(sp=>Math.abs(sp.x-x)<150&&Math.abs(sp.y-y)<110))continue;
      const type=r.types[Math.floor(rnd()*r.types.length)];
      const pw=Math.round(r.pw[0]+rnd()*(r.pw[1]-r.pw[0]));
      const nm=nameFor(type,ni[type]=(ni[type]||0));
      ni[type]=(ni[type]||0)+1;
      spots.push({id:id++,type:type,name:nm,x:x,y:y,lv:Math.max(1,Math.round(pw/700)),power:pw,loot:lootOf(pw),taken:false});
    }
  });
  const put=(type,n)=>{
    for(let i=0;i<n;i++){
      let x,y,tries=0;
      do{
        const ang=rnd()*Math.PI*2, d=1450+rnd()*750;
        x=cl(home.x+Math.cos(ang)*d,140,MAPW-140);
        y=cl(home.y+Math.sin(ang)*d,140,MAPH-140);
        tries++;
      }while(tries<60&&spots.some(sp=>Math.abs(sp.x-x)<190&&Math.abs(sp.y-y)<140));
      const pw=Math.round((type==='castle'?15000:type==='monster'?9000:6000)*(0.8+rnd()*0.9));
      const nm=nameFor(type,ni[type]=(ni[type]||0));
      ni[type]=(ni[type]||0)+1;
      spots.push({id:id++,type:type,name:nm,x:Math.round(x),y:Math.round(y),lv:Math.max(6,Math.round(pw/700)),power:pw,loot:lootOf(pw),taken:false});
    }
  };
  put('castle',6);put('village',6);put('mine',5);put('forest',4);put('monster',4);put('neutral',3);
  S.world=spots;
  S.marches=[];
  S.home=home;
  S.worldV=2;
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
  let html='<div class="vhead">'+backBtn()+'<h2>خريطة العالم</h2><span class="sp"></span>'+
    '<span class="chip">أراضيك: قلعتك + '+ar((S.world||[]).filter(x=>x.taken).length)+' من '+ar((S.world||[]).length)+'</span>'+
    (function(){const n=(S.world||[]).filter(x=>x.taken).length;if(!n)return '';
      const inc=incomePerHour();let tot=0;for(const k in inc)tot+=inc[k];
      return '<span class="chip gold" style="margin-inline-start:4px">دخل '+fmt(tot)+'/س</span>';})()+'</div>';
  html+='<div id="mapwrap" style="position:relative;overflow:hidden;border-radius:12px;border:1px solid var(--line);background:#0d130a;flex:1 1 auto;min-height:180px">'+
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
  let sc=0.42,tx=0,ty=0;
  const syncLabels=()=>{
    const vw=wrap.clientWidth;
    const wr=wrap.getBoundingClientRect();
    const visBottom=Math.max(120,Math.min(wrap.clientHeight,window.innerHeight-54-wr.top));
    const vh=Math.min(wrap.clientHeight,visBottom);
    const show=sc>=0.34,GAP=10;
    const items=[];
    QA('.splbl',inner).forEach(g=>{
      const sp=g.parentNode, ln=inner.querySelector('.spln[data-ln="'+sp.dataset.spot+'"]');
      const sx=+sp.dataset.sx, sy=+sp.dataset.sy;
      const lw=(+g.dataset.w)*sc, lh=(+g.dataset.h)*sc;
      const cx0=tx+(sx+(+g.dataset.lx))*sc, cy0=ty+(sy+(+g.dataset.ly))*sc;
      const px=tx+sx*sc, py=ty+sy*sc;
      const off=!show||px<4||px>vw-4||py<4||py>vh-4;
      if(off){g.style.display='none';if(ln)ln.style.display='none';return;}
      items.push({g:g,ln:ln,sx:sx,sy:sy,px:px,py:py,lw:lw,lh:lh,cx0:cx0,cy0:cy0,dx:0,dy:0,placed:false});
    });
    items.sort((p,q)=>p.cy0-q.cy0);
    const boxes=[];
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
      const bx0=wide?cvsX0:6, bx1=wide?cvsX1:vw-6, by0=tall?cvsY0:6, by1=tall?cvsY1:vh-14;
      if(!(x0>=bx0&&y0>=by0&&x0+w<=bx1&&y0+h<=by1))return false;
      if(x0<106&&y0+h>by1-96)return false;
      return true;
    };
    items.forEach(it=>{
      const vs=it.lh+GAP, hs=it.lw*0.62, cands=[[0,0]];
      [-1,0,1].forEach(ix=>[-1,0,1].forEach(iy=>{if(ix||iy)cands.push([ix*hs,iy*vs]);}));
      [-2,2].forEach(ix=>[-1,0,1].forEach(iy=>cands.push([ix*hs,iy*vs])));
      [-1,0,1].forEach(ix=>[-2,2].forEach(iy=>cands.push([ix*hs,iy*vs])));
      for(let k=3;k<=5;k++){cands.push([0,-k*vs],[0,k*vs]);}
      let best=null;
      for(let i=0;i<cands.length;i++){
        const dx=cands[i][0], dy=cands[i][1];
        const x0=it.cx0+dx-it.lw/2, y0=it.cy0+dy-it.lh/2;
        if(!fits(x0,y0,it.lw,it.lh))continue;
        const a=ov(x0-GAP,y0-GAP,it.lw+GAP*2,it.lh+GAP*2);
        const cost=Math.hypot(dx,dy);
        if(!best||a<best.a-0.5||(Math.abs(a-best.a)<=0.5&&cost<best.cost))best={x0:x0,y0:y0,a:a,dx:dx,dy:dy,cost:cost};
      }
      if(!best){it.g.style.display='none';if(it.ln)it.ln.style.display='none';return;}
      it.dx=best.dx;it.dy=best.dy;
      boxes.push({x0:best.x0,x1:best.x0+it.lw,y0:best.y0,y1:best.y0+it.lh});
      it.placed=true;
    });
    items.forEach(it=>{
      if(!it.placed)return;
      it.g.style.display='';
      it.g.setAttribute('transform','translate('+(it.dx/sc).toFixed(1)+','+(it.dy/sc).toFixed(1)+')');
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
  const apply=()=>{
    inner.style.transform='translate('+tx+'px,'+ty+'px) scale('+sc+')';
    const soft=inner.querySelector('#soft feGaussianBlur');
    if(soft)soft.setAttribute('stdDeviation',Math.max(9,Math.min(90,Math.round(124*sc))).toString());
    syncLabels();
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
  sc=Math.max(fitSc(),Math.min(0.5,wrap.clientWidth/1500));
  center();
  if(window.ResizeObserver)new ResizeObserver(()=>syncLabels()).observe(wrap);
  setTimeout(()=>{try{syncLabels();}catch(e){}},260);
  setTimeout(()=>{try{syncLabels();}catch(e){}},1100);
  Q('#zin').onclick=()=>zoomAt(1.25);
  Q('#zout').onclick=()=>zoomAt(1/1.25);
  let drag=false,lx=0,ly=0;
  const hint=Q('#maphint');
  const killHint=()=>{if(hint){hint.style.transition='opacity .4s';hint.style.opacity='0';setTimeout(()=>hint.remove(),450);}};
  setTimeout(killHint,5000);
  wrap.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag=true;lx=e.clientX;ly=e.clientY;killHint();});
  window.addEventListener('pointermove',function mv(e){
    if(!drag)return;tx+=e.clientX-lx;ty+=e.clientY-ly;lx=e.clientX;ly=e.clientY;clamp();apply();
  });
  window.addEventListener('pointerup',()=>{drag=false;});
  QA('[data-spot]',inner).forEach(g=>{
    g.onclick=(e)=>{e.stopPropagation();openSpot(+g.dataset.spot);};
  });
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
  s+='<rect width="'+W+'" height="'+H+'" fill="url(#mgG)"/><rect width="'+W+'" height="'+H+'" fill="url(#mgT)"/>';
  const dP='M'+(W*0.58)+' '+(H*0.46)+' q'+(W*0.14)+' '+(-H*0.14)+' '+(W*0.34)+' '+(-H*0.10)+' q'+(W*0.10)+' '+(H*0.10)+' '+(W*0.02)+' '+(H*0.20)+' q'+(-W*0.20)+' '+(H*0.12)+' '+(-W*0.40)+' '+(H*0.04)+' q'+(-W*0.06)+' '+(-H*0.10)+' '+(W*0.04)+' '+(-H*0.14)+' z';
  s+='<path d="'+dP+'" fill="url(#des)" opacity=".95"/>';
  for(let i=0;i<16;i++){const dx=W*0.60+rnd()*W*0.32, dy=H*0.34+rnd()*H*0.26;
    s+='<path d="M'+dx+' '+dy+' q40 -14 92 0" fill="none" stroke="#c9b183" stroke-width="4" opacity=".45" stroke-linecap="round"/>';}
  const ridges=[[0.06,0.30,0.42,0.17],[0.55,0.60,0.28,0.11],[0.10,0.78,0.34,0.12],[0.62,0.94,0.32,0.09],[0.30,0.05,0.28,0.09]];
  ridges.forEach(r=>{
    const x0=r[0]*W,y0=r[1]*H,span=r[2]*W,amp=r[3]*H;
    const n=Math.max(5,Math.round(span/120));
    s+='<path d="M'+x0+' '+y0+' q'+(span*0.25)+' '+(-amp*1.25)+' '+(span*0.5)+' '+(-amp*0.35)+' q'+(span*0.28)+' '+(amp*0.55)+' '+(span*0.5)+' '+(amp*0.15)+' l0 46 q'+(-span*0.5)+' '+(amp*0.2)+' '+(-span)+' '+(-amp*0.1)+' z" fill="#0d1a08" opacity=".35"/>';
    s+='<path d="M'+x0+' '+(y0+amp*0.55)+' q'+(span*0.25)+' '+(-amp*0.5)+' '+(span*0.5)+' '+(-amp*0.12)+' q'+(span*0.25)+' '+(amp*0.22)+' '+(span*0.5)+' '+(amp*0.02)+'" fill="none" stroke="#0d1a08" stroke-width="2.5" opacity=".3"/>';
    for(let i=0;i<n;i++){
      const t=i/(n-1), px=x0+t*span, py=y0+Math.sin(t*3.1)*amp*0.42-amp*0.1;
      const h=amp*(0.55+0.75*Math.sin(t*5.2+1)), w=h*0.95;
      s+='<path d="M'+px+' '+py+' l'+(w*0.5)+' '+(-h)+' l'+(w*0.5)+' '+h+' z" fill="url(#mtA)"/>';
      s+='<path d="M'+(px+w*0.5)+' '+(py-h)+' l'+(w*0.5)+' '+h+' l'+(-w*0.22)+' '+(-h*0.15)+' z" fill="url(#mtB)" opacity=".85"/>';
      if(h>amp*0.85){s+='<path d="M'+(px+w*0.34)+' '+(py-h*0.68)+' l'+(w*0.16)+' '+(-h*0.32)+' l'+(w*0.17)+' '+(h*0.32)+' z" fill="#e6e1d4" opacity=".85"/>';}
    }
  });
  for(let i=0;i<14;i++){const hx=rnd()*W, hy=rnd()*H, hr=60+rnd()*90;
    s+='<ellipse cx="'+hx+'" cy="'+(hy+hr*0.28)+'" rx="'+(hr*1.15)+'" ry="'+(hr*0.42)+'" fill="#0d1a08" opacity=".22"/>';
    s+='<ellipse cx="'+hx+'" cy="'+hy+'" rx="'+hr+'" ry="'+(hr*0.5)+'" fill="#436a29"/>';
    s+='<ellipse cx="'+hx+'" cy="'+(hy-hr*0.12)+'" rx="'+(hr*0.72)+'" ry="'+(hr*0.32)+'" fill="#5b8a37" opacity=".9"/>';}
  s+='<path d="'+dP+'" fill="none" stroke="#c9b183" stroke-width="3" opacity=".35"/>';
  for(let i=0;i<10;i++){const dx=W*0.62+rnd()*W*0.30, dy=H*0.36+rnd()*H*0.24;
    s+='<path d="M'+dx+' '+dy+' q34 -20 84 -4" fill="none" stroke="#d9c294" stroke-width="7" opacity=".35" stroke-linecap="round"/>';
    s+='<path d="M'+(dx+8)+' '+(dy+22)+' q30 -16 70 -3" fill="none" stroke="#6f5c33" stroke-width="5" opacity=".3" stroke-linecap="round"/>';}
  const rivers=['M'+(W*0.12)+' 0 q'+(W*0.10)+' '+(H*0.22)+' '+(-W*0.02)+' '+(H*0.42)+' q'+(-W*0.10)+' '+(H*0.2)+' '+(W*0.06)+' '+(H*0.38)+' q'+(W*0.1)+' '+(H*0.12)+' '+(W*0.02)+' '+(H*0.2),
    'M'+W+' '+(H*0.55)+' q'+(-W*0.18)+' '+(H*0.06)+' '+(-W*0.3)+' '+(H*0.2)+' q'+(-W*0.12)+' '+(H*0.14)+' '+(-W*0.24)+' '+(H*0.1)];
  rivers.forEach(d=>{
    s+='<path d="'+d+'" fill="none" stroke="#123449" stroke-width="34" stroke-linecap="round" opacity=".9"/>';
    s+='<path d="'+d+'" fill="none" stroke="url(#riv)" stroke-width="24" stroke-linecap="round"/>';
    s+='<path d="'+d+'" fill="none" stroke="#6fb3d8" stroke-width="4" opacity=".3" stroke-linecap="round"/>';});
  const lx=W*0.78, ly=H*0.32;
  s+='<ellipse cx="'+lx+'" cy="'+ly+'" rx="210" ry="126" fill="#123449" opacity=".95"/>';
  s+='<ellipse cx="'+lx+'" cy="'+ly+'" rx="196" ry="112" fill="url(#riv)"/>';
  s+='<ellipse cx="'+(lx-40)+'" cy="'+(ly-30)+'" rx="70" ry="26" fill="#7fc4e6" opacity=".22"/>';
  const groves=[[0.18,0.55],[0.42,0.30],[0.30,0.85],[0.72,0.72],[0.88,0.55],[0.55,0.62],[0.08,0.86],[0.46,0.94]];
  groves.forEach(g=>{const cx=g[0]*W, cy=g[1]*H;
    for(let i=0;i<9;i++){const tx=cx+(rnd()-0.5)*230, ty=cy+(rnd()-0.5)*150, sc=0.7+rnd()*0.6;
      s+='<g transform="translate('+tx.toFixed(0)+','+ty.toFixed(0)+') scale('+sc.toFixed(2)+')"><ellipse cx="0" cy="4" rx="16" ry="5" fill="#0d1a08" opacity=".35"/><rect x="-2.5" y="-6" width="5" height="10" fill="#4a3218"/><circle cx="0" cy="-14" r="13" fill="#2f5a22"/><circle cx="-9" cy="-8" r="9" fill="#27501d"/><circle cx="9" cy="-8" r="9" fill="#356426"/></g>';}});
  const h=S.home||{x:W/2,y:H/2};
  const near=(S.world||[]).slice().sort((a,b)=>(Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))).slice(0,7);
  near.forEach(sp=>{const mx=(h.x+sp.x)/2+(sp.y-h.y)*0.12, my=(h.y+sp.y)/2-(sp.x-h.x)*0.12;
    s+='<path d="M'+h.x+' '+h.y+' Q'+mx+' '+my+' '+sp.x+' '+sp.y+'" fill="none" stroke="#e8c877" stroke-width="6" opacity=".22" stroke-linecap="round" stroke-dasharray="20 18"/>';});
  s+='<defs><radialGradient id="fogW" gradientUnits="userSpaceOnUse" cx="'+h.x+'" cy="'+h.y+'" r="'+(W*0.36)+'">'+
    '<stop offset="0" stop-color="#6d8ea8" stop-opacity="0"/>'+
    '<stop offset=".42" stop-color="#6d8ea8" stop-opacity=".08"/>'+
    '<stop offset=".62" stop-color="#6b8fa9" stop-opacity=".30"/>'+
    '<stop offset=".8" stop-color="#6d90ab" stop-opacity=".46"/>'+
    '<stop offset="1" stop-color="#7697b1" stop-opacity=".62"/></radialGradient></defs>';
  s+='<circle cx="'+h.x+'" cy="'+h.y+'" r="'+(W*0.16)+'" fill="#e8c877" opacity=".05"/>';
  for(let i=0;i<420;i++){
    const gx=rnd()*W, gy=rnd()*H, sc=0.7+rnd()*0.9;
    s+='<path d="M'+gx.toFixed(0)+' '+gy.toFixed(0)+' l'+(3*sc).toFixed(1)+' '+(-7*sc).toFixed(1)+' l'+(3*sc).toFixed(1)+' '+(7*sc).toFixed(1)+'" fill="none" stroke="'+(rnd()<0.5?'#3f6b26':'#2b4a1a')+'" stroke-width="2" opacity=".55" stroke-linecap="round"/>';
  }
  for(let i=0;i<120;i++){
    const rx=W*0.56+rnd()*W*0.40, ry=H*0.30+rnd()*H*0.34;
    s+='<circle cx="'+rx.toFixed(0)+'" cy="'+ry.toFixed(0)+'" r="'+(1.6+rnd()*2.2).toFixed(1)+'" fill="#8d7746" opacity=".5"/>';
  }
  let sb='',lnHtml='';
  (S.world||[]).forEach(sp=>{
    const t=SPOT_TYPES[sp.type]||SPOT_TYPES.neutral, taken=sp.taken, col=taken?'#8fe07a':t.col;
    sb+='<g data-spot="'+sp.id+'" data-sx="'+sp.x+'" data-sy="'+sp.y+'" style="cursor:pointer" transform="translate('+sp.x+','+sp.y+')">';
    sb+='<ellipse cx="0" cy="14" rx="34" ry="12" fill="#0a1206" opacity=".42"/>';
    sb+='<ellipse cx="0" cy="10" rx="30" ry="11" fill="'+(taken?'#1f3a16':'#1a1409')+'" stroke="'+col+'" stroke-width="2.6"/>';
    if(sp.type==='monster'){
      sb+='<path d="M-24 8 L0 -34 L24 8 Z" fill="#2a1d10" stroke="'+col+'" stroke-width="2.4" stroke-linejoin="round"/>';
      sb+='<path d="M0 -34 L0 8" stroke="'+col+'" stroke-width="1.6" opacity=".55"/>';
      sb+='<path d="M-9 8 L0 -12 L9 8 Z" fill="#0d0a05"/>';
      sb+='<circle cx="0" cy="1" r="4" fill="#ff9a3c" opacity=".9"/>';
    }else if(sp.type==='castle'){
      sb+='<rect x="-17" y="-30" width="34" height="40" rx="2" fill="#3a2d1d" stroke="'+col+'" stroke-width="2.4"/>';
      sb+='<rect x="-17" y="-40" width="10" height="12" fill="#3a2d1d" stroke="'+col+'" stroke-width="2.2"/>';
      sb+='<rect x="7" y="-40" width="10" height="12" fill="#3a2d1d" stroke="'+col+'" stroke-width="2.2"/>';
      sb+='<rect x="-6" y="-6" width="12" height="16" rx="6" fill="#0d0a05"/>';
      sb+='<path d="M-8 -24 h16" stroke="'+col+'" stroke-width="1.6" opacity=".6"/>';
    }else if(sp.type==='village'){
      sb+='<path d="M-22 8 L-22 -8 L-8 -20 L6 -8 L6 8 Z" fill="#2f2415" stroke="'+col+'" stroke-width="2.2" stroke-linejoin="round"/>';
      sb+='<path d="M2 8 L2 -4 L14 -14 L26 -4 L26 8 Z" fill="#261c10" stroke="'+col+'" stroke-width="2" stroke-linejoin="round"/>';
      sb+='<rect x="-4" y="-4" width="8" height="12" fill="#0d0a05"/>';
    }else if(sp.type==='forest'){
      sb+='<rect x="-2" y="-6" width="4" height="14" fill="#3a2712"/>';
      sb+='<path d="M0 -40 L14 -14 L-14 -14 Z" fill="#245018" stroke="'+col+'" stroke-width="2" stroke-linejoin="round"/>';
      sb+='<path d="M0 -28 L12 -4 L-12 -4 Z" fill="#2e6320" stroke="'+col+'" stroke-width="1.8" stroke-linejoin="round"/>';
    }else if(sp.type==='mine'){
      sb+='<path d="M-22 10 A22 22 0 0 1 22 10 Z" fill="#2a2a2a" stroke="'+col+'" stroke-width="2.4"/>';
      sb+='<path d="M-11 10 A11 11 0 0 1 11 10 Z" fill="#080605"/>';
      sb+='<path d="M-16 -12 l10 6" stroke="#b9a06a" stroke-width="3" stroke-linecap="round"/>';
    }else{
      sb+='<rect x="-12" y="-22" width="24" height="32" rx="4" fill="#2a2a2a" stroke="'+col+'" stroke-width="2.2"/>';
      sb+='<path d="M-6 -8 h12" stroke="'+col+'" stroke-width="2"/>';
    }
    if(taken)sb+='<circle cx="0" cy="10" r="34" fill="none" stroke="#8fe07a" stroke-width="2.2" opacity=".85"/>';
    const canDo=sp.power<=armyPower()*0.95;
    sb+='<circle cx="26" cy="-26" r="13" fill="#0a0a06" stroke="'+(canDo?'#e8c877':'#6b5a3a')+'" stroke-width="2.4"/>';
    sb+='<text x="26" y="-21" text-anchor="middle" font-size="15" font-weight="800" fill="'+(canDo?'#ffe9b0':'#c9b48a')+'" font-family="Tahoma,sans-serif">'+ar(sp.lv)+'</text>';
    const lw=Math.max(112,sp.name.length*13.4), lh=62;
    const ly=50;
    lnHtml+='<path class="spln" data-ln="'+sp.id+'" d="" fill="none" stroke="'+col+'" stroke-width="2.6" opacity=".8" stroke-linecap="round" style="display:none"/>';
    sb+='<g class="splbl" data-lx="0" data-ly="'+(ly-20+lh/2)+'" data-w="'+lw+'" data-h="'+lh+'" data-pinx="0" data-piny="-46">';
    sb+='<rect x="'+(-lw/2)+'" y="'+(ly-20)+'" width="'+lw+'" height="'+lh+'" rx="11" fill="rgba(6,5,2,.9)" stroke="'+col+'" stroke-opacity=".75" stroke-width="2.6"/>';
    sb+='<text x="0" y="'+(ly+8)+'" text-anchor="middle" font-size="27" font-weight="800" fill="#fff6e2" font-family="Tahoma,sans-serif">'+sp.name+'</text>';
    sb+='<text x="0" y="'+(ly+34)+'" text-anchor="middle" font-size="22" font-weight="800" fill="#f6d68f" font-family="Tahoma,sans-serif">مستوى '+ar(sp.lv)+'</text></g>';
    sb+='</g>';
  });
  s+='<g id="mapLines">'+lnHtml+'</g>'+sb;
  s+='<g transform="translate('+h.x+','+h.y+')">'+
    '<circle r="112" fill="#e8c877" opacity=".06"/>'+
    '<circle r="86" fill="#e8c877" opacity=".08"/>'+
    '<circle r="70" fill="#0e1626" stroke="#e8c877" stroke-width="4"/>'+
    '<circle r="70" fill="none" stroke="#f0d08a" stroke-width="1.6" stroke-dasharray="6 10" opacity=".8"/>'+
    '<path d="M-40 26 L-40 -6 L-30 -6 L-30 -22 L-16 -22 L-16 -6 L-6 -6 L-6 -34 L0 -44 L6 -34 L6 -6 L16 -6 L16 -22 L30 -22 L30 -6 L40 -6 L40 26 Z" fill="#1b2436" stroke="#f0d08a" stroke-width="2.6" stroke-linejoin="round"/>'+
    '<path d="M-40 -6 L-30 -6 L-30 -22 L-16 -22 L-16 -6 L-6 -6 L-6 -34 L0 -44 L6 -34 L6 -6 L16 -6 L16 -22 L30 -22 L30 -6 L40 -6" fill="none" stroke="#ffe9b0" stroke-width="1.4" opacity=".7"/>'+
    '<rect x="-30" y="-18" width="7" height="8" fill="#e8c877" opacity=".9"/>'+
    '<rect x="23" y="-18" width="7" height="8" fill="#e8c877" opacity=".9"/>'+
    '<rect x="-7" y="-2" width="14" height="28" rx="7" fill="#0a0f1a" stroke="#e8c877" stroke-width="1.6"/>'+
    '<circle cx="0" cy="-30" r="4" fill="#ffe9b0"/>'+
    '<rect x="-52" y="58" width="104" height="30" rx="9" fill="rgba(8,6,2,.92)" stroke="#e8c877" stroke-width="2"/>'+
    '<text y="79" text-anchor="middle" font-size="22" font-weight="800" fill="#ffeecd" font-family="Tahoma,sans-serif">مدينتك</text></g>';
  s+='<rect width="'+W+'" height="'+H+'" fill="url(#vign)"/>';
  s+='<rect x="8" y="8" width="'+(W-16)+'" height="'+(H-16)+'" fill="none" stroke="#e8c87733" stroke-width="4" rx="18"/>';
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
  const rr=armyPower()/Math.max(1,sp.power);
  const rrTxt=rr<0.75?'قوة الجيش أقل من الحامية '+ar(Math.round((1/Math.max(rr,0.01))*10)/10)+'× — غالبًا هتخسر. درّب أكتر الأول.'
    :rr<1.1?'الحامية قريبة من قوتك — المعركة مفتوحة على الاتنين.'
    :'قوة الجيش أعلى '+ar(Math.round(rr*10)/10)+'× — فرصة الفوز عالية.';
  html+='<div class="tiny" style="margin-top:6px;line-height:1.6;color:'+(rr<0.75?'#ff9d8c':rr<1.1?'#ffcf8a':'#9fe08a')+'">'+rrTxt+'</div>';
  html+='<div class="sep"></div>';
  html+='<div class="row"><span class="tiny">وقت الوصول</span><span class="sp"></span><b class="gold">'+fmtT(sec)+'</b></div>';
  html+='<div class="row" style="margin-top:4px"><span class="tiny">الغنيمة المتوقعة</span><span class="sp"></span><b class="gold">'+fmt(lootTotal)+'</b></div>';
  html+='<div class="costs" style="margin-top:6px">'+Object.keys(loot).map(k=>'<span class="cost">'+icon(k,'ric')+fmt(loot[k])+'</span>').join('')+'</div>';
  if(sp.taken)html+='<div class="muted" style="margin-top:8px">الموقع ده تحت سيطرتك — بيدفع لك جزية كل ساعة.</div>';
  html+='</div><div class="sh-foot">';
  html+='<button class="btn ghost" data-x="1" style="flex:0 0 auto">إغلاق</button>';
  const btnCls=(!sp.taken&&rr<0.95)?'ghost':'green';
  html+='<button class="btn '+btnCls+'" id="marchBtn" style="flex:1'+(btnCls==='ghost'?';border-color:#ff9d6f88;color:#ffc9bd':'')+'">'+(sp.taken?'إرسال حامية':'أرسل جيش ('+fmtT(sec)+')')+'</button>';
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
