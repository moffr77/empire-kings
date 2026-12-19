/* ===== ملوك الإمبراطورية — مباني FeudalWars (CC0) ===== */
'use strict';
/* ملفات المباني: CC0 — FeudalWars، تفاصيل في CREDITS.md */
const BLD_PNG={
  castle:      {f:'castle',            ar:1214/1217, k:0.98},
  barracks:    {f:'barracks',          ar:380/363,  k:0.88},
  range:       {f:'archery_range',     ar:337/336,  k:0.86},
  stable:      {f:'stable',            ar:412/411,  k:0.90},
  workshop:    {f:'blacksmith',        ar:397/360,  k:0.84},
  watchtower:  {f:'watchtower',        ar:1.97,      k:0.62},
  farm:        {f:'house1',            ar:499/343,  k:0.62},
  lumber:      {f:'house1b',           ar:489/345,  k:0.62},
  manor:       {f:'house1d',           ar:486/345,  k:0.70},
  vault:       {f:'house1b',           ar:489/345,  k:0.66},
  infirmary:   {f:'house1c',           ar:513/345,  k:0.66},
  academy:     {f:'house1',            ar:499/343,  k:0.68},
  embassy:     {f:'house1b',           ar:489/345,  k:0.66},
  mine:        {f:'mine',              ar:448/512,  k:0.94},
  gold:        {f:'gold',              ar:448/512,  k:0.94},
  market:      {f:'house1d',           ar:486/345,  k:0.70},
  smith:       {f:'blacksmith',        ar:397/360,  k:0.80},
  beacon:      {f:'watchtower_wooden', ar:1.95,      k:0.60}
};
const ART_MODE=(function(){
  const m=(location.search.match(/[?&]art=([a-z]+)/)||[])[1];
  return m||'png';
})();
function bldShadow(cx,baseY,W){
  /* ظل واحد الاتجاه للضوء (من أعلى اليسار): ظل ممتد لأسفل اليمين + ظل تلامس */
  const dx=W*0.44, dy=W*0.22, hw=W*0.42;
  const cast='<g filter="url(#bldBlur2)" opacity=".52"><path d="M'+(cx-hw).toFixed(1)+' '+(baseY-2).toFixed(1)+
    ' L'+(cx+hw).toFixed(1)+' '+(baseY-2).toFixed(1)+
    ' L'+(cx+hw+dx).toFixed(1)+' '+(baseY-2+dy).toFixed(1)+
    ' L'+(cx-hw+dx).toFixed(1)+' '+(baseY-2+dy).toFixed(1)+' Z" fill="#050903"/></g>';
  const touch='<ellipse cx="'+cx.toFixed(1)+'" cy="'+(baseY+1).toFixed(1)+'" rx="'+(W*0.40).toFixed(1)+'" ry="'+(W*0.078).toFixed(1)+'" fill="#060a03" opacity=".52" filter="url(#bldBlur)"/>';
  return cast+touch;
}
function pngGrade(){
  const g=LK('bld')||{sat:1.04,slope:[1.06,1,.95],inter:[.01,.01,.02]};
  A_def('<filter id="bldGrade" color-interpolation-filters="sRGB">'+
    '<feColorMatrix type="saturate" values="'+g.sat+'"/><feComponentTransfer>'+
    ['R','G','B'].map((ch,i)=>'<feFunc'+ch+' type="linear" slope="'+g.slope[i]+'" intercept="'+g.inter[i]+'"/>').join('')+
    '</feComponentTransfer></filter>');
  return ' filter="url(#bldGrade)"';
}
function pngBldSvg(key){
  return function(gx,gy,w,d,lvl){
    const a=P(gx,gy,0).split(',').map(Number);
    const b=P(gx+w,gy,0).split(',').map(Number);
    const c=P(gx,gy+d,0).split(',').map(Number);
    const fr=P(gx+w,gy+d,0).split(',').map(Number);
    const dw=Math.hypot(b[0]-c[0],b[1]-c[1]);
    const cx=(a[0]+fr[0])/2, cy=(a[1]+fr[1])/2;
    const W=dw*1.34, H=W*0.90;
    const x=cx-W/2, y=fr[1]-H+3;
    const sh=bldShadow(cx,fr[1],W);
    ART.__selfMat=1;
    return sh+'<g'+pngGrade()+'><image href="img/buildings/'+key+'.webp" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+W.toFixed(1)+'" height="'+H.toFixed(1)+'" preserveAspectRatio="xMidYMax meet"/></g>';
  };
}

/* زينة صغيرة حوالين كل مبنى — بتفرّق البيوت المتشابهة عن بعضها */
function bldProps(k,x,y,W,H,bx,by){
  const s=W/82, o=[];
  const rect=(px,py,w,h,f,extra)=>o.push('<rect x="'+(bx+px*s).toFixed(1)+'" y="'+(by+py*s).toFixed(1)+'" width="'+(w*s).toFixed(1)+'" height="'+(h*s).toFixed(1)+'" fill="'+f+'" '+(extra||'')+'/>');
  const ell=(px,py,rx,ry,f)=>o.push('<ellipse cx="'+(bx+px*s).toFixed(1)+'" cy="'+(by+py*s).toFixed(1)+'" rx="'+(rx*s).toFixed(1)+'" ry="'+(ry*s).toFixed(1)+'" fill="'+f+'"/>');
  /* علم قماش مموّج بدل المستطيل المسطّح: ظل + خيط علوي مضيء + سنّة في الطرف */
  const pole=(px,h,col)=>{
    const X=v=>(bx+v*s).toFixed(1), Y=v=>(by+v*s).toFixed(1);
    rect(px,-h,1.6,h,'#6b4a2a');
    rect(px-1.2,-h-1.2,4,1.7,'#8a6a3a');
    const x0=px+1.3,y0=-h+0.9,w=10.5,hh=6.6;
    const d='M'+X(x0)+' '+Y(y0)
      +' C'+X(x0+3.4)+' '+Y(y0-1)+' '+X(x0+7.2)+' '+Y(y0+0.6)+' '+X(x0+w)+' '+Y(y0+0.1)
      +' L'+X(x0+w*0.74)+' '+Y(y0+hh*0.5)
      +' L'+X(x0+w)+' '+Y(y0+hh)
      +' C'+X(x0+6.8)+' '+Y(y0+hh+0.9)+' '+X(x0+3.2)+' '+Y(y0+hh-0.5)+' '+X(x0)+' '+Y(y0+hh*0.9)
      +' Z';
    o.push('<g transform="translate('+(0.9*s).toFixed(2)+','+(1.1*s).toFixed(2)+')"><path d="'+d+'" fill="#1a1206" opacity=".28"/></g>');
    o.push('<path d="'+d+'" fill="'+col+'"/>');
    o.push('<path d="'+d+'" fill="none" stroke="#fff" stroke-opacity=".30" stroke-width="'+(0.7*s).toFixed(2)+'"/>');
    o.push('<path d="M'+X(x0+1.6)+' '+Y(y0+2.2)+' C'+X(x0+4)+' '+Y(y0+1.4)+' '+X(x0+6.6)+' '+Y(y0+2.6)+' '+X(x0+8.4)+' '+Y(y0+2.2)+'" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="'+(0.6*s).toFixed(2)+'"/>');
    o.push('<circle cx="'+X(px+0.8)+'" cy="'+Y(-h-1.8)+'" r="'+(1.15*s).toFixed(2)+'" fill="#d8a94f"/>');
  };
  if(k==='farm'){
    for(let i=0;i<3;i++){ell(-30+i*13,-4,5,4,'#d9b25a');rect(-33+i*13,-9,6,5,'#c99a3f');}
    rect(18,-9,22,2.4,'#8a6a3a');rect(20,-9,2,9,'#8a6a3a');rect(36,-9,2,9,'#8a6a3a');
  }else if(k==='lumber'){
    for(let i=0;i<3;i++){rect(-32+i*3,-4-i*3,26,4,'#7a5330','rx="2"');ell(-32+i*3+26,-2-i*3,2,2,'#c9a06a');}
    rect(20,-6,3,10,'#6b4a2a');
  }else if(k==='mine'){
    rect(-26,-8,20,8,'#6b5238','rx="2"');ell(-22,-1,3,3,'#2a2118');ell(-9,-1,3,3,'#2a2118');
    ell(-16,-9,5,3,'#8d8578');ell(-11,-10,4,2.6,'#a39a8b');
  }else if(k==='gold'){
    ell(-22,-4,7,4,'#e8c766');ell(-14,-5,5,3,'#f2d98a');ell(-25,-6,4,2.6,'#f7e7ae');
  }else if(k==='market'){
    rect(-30,-14,30,3,'#a6321f');for(let i=0;i<4;i++){rect(-30+i*8,-14,4,3,'#f0d9a8');}
    rect(-30,-11,1.6,11,'#6b4a2a');rect(-1,-11,1.6,11,'#6b4a2a');
  }else if(k==='vault'){
    rect(-28,-9,8,9,'#7a5330','rx="2"');rect(-19,-8,7,8,'#8a5f38','rx="2"');ell(-24,-9,4,1.6,'#c9a06a');
  }else if(k==='infirmary'){
    pole(-24,26,'#f2f2ee');rect(-26,-22,7,7,'#c0392b');rect(-24.6,-20.4,1.6,4,'#fff');rect(-25.8,-19.2,4,1.6,'#fff');
  }else if(k==='academy'){
    pole(-24,28,'#1e4fbf');rect(-22,-30,8,1.4,'#e8c877');
  }else if(k==='manor'){
    pole(-22,26,'#a6321f');
  }else if(k==='embassy'){
    pole(-26,24,'#1e4fbf');pole(4,20,'#a6321f');
  }else if(k==='barracks'){
    for(let i=0;i<3;i++){rect(-30+i*5,-16-i*2,1.4,16+i*2,'#8a6a3a');o.push('<path d="M'+(bx+(-30+i*5)*s).toFixed(1)+' '+(by+(-16-i*2)*s).toFixed(1)+' l'+(3*s).toFixed(1)+' '+(-4*s).toFixed(1)+' l'+(-1.4*s).toFixed(1)+' '+(4*s).toFixed(1)+' z" fill="#c2ccd6"/>');}
  }else if(k==='range'){
    rect(-24,-18,3,18,'#6b4a2a');o.push('<circle cx="'+(bx-22.5*s).toFixed(1)+'" cy="'+(by-18*s).toFixed(1)+'" r="'+(5*s).toFixed(1)+'" fill="#f0e3c2" stroke="#a6321f" stroke-width="'+(1.4*s).toFixed(1)+'"/><circle cx="'+(bx-22.5*s).toFixed(1)+'" cy="'+(by-18*s).toFixed(1)+'" r="'+(1.6*s).toFixed(1)+'" fill="#a6321f"/>');
  }else if(k==='stable'){
    rect(-30,-7,26,2.2,'#8a6a3a');rect(-30,-7,2,8,'#8a6a3a');rect(-6,-7,2,8,'#8a6a3a');
    ell(18,-4,5,3.6,'#d9b25a');
  }else if(k==='workshop'){
    rect(-26,-7,14,5,'#4a4a52','rx="1.6"');rect(-24,-12,10,5,'#5d5d66','rx="1"');
  }else if(k==='watchtower'){
    rect(-24,-14,2,14,'#6b4a2a');for(let i=0;i<4;i++){rect(-24,-3-i*3.4,8,1.4,'#8a6a3a');}
  }else if(k==='smith'){
    /* سندان + كور نار + شرارات — يميّز الحدّاد عن أي بيت */
    rect(20,-6,7,4,'#3a3a42','rx="1"');rect(22,-9,3,3,'#4a4a52','rx=".8"');
    ell(30,-3,3.4,2.2,'#2a2118');
    ell(30,-6.5,2.6,2.2,'#ff8a2b');ell(30,-8,1.5,1.4,'#ffd166');
    o.push('<circle cx="'+(bx+30*s).toFixed(1)+'" cy="'+(by-13*s).toFixed(1)+'" r="'+(1.1*s).toFixed(1)+'" fill="#ffb347" opacity=".85"/>');
    o.push('<circle cx="'+(bx+26*s).toFixed(1)+'" cy="'+(by-16*s).toFixed(1)+'" r="'+(.8*s).toFixed(1)+'" fill="#ffd166" opacity=".6"/>');
    rect(-28,-5,16,5,'#6b5238','rx="1.6"');ell(-20,-6,3,1.6,'#8d8578');
  }else if(k==='beacon'){
    /* نار على قمة البرج + هالة ضوء — برج النار */
    ell(0,-34,4.2,5.2,'#ff8a2b');ell(0,-36,2.4,3,'#ffd166');
    o.push('<circle cx="'+(bx+0*s).toFixed(1)+'" cy="'+(by-34*s).toFixed(1)+'" r="'+(9*s).toFixed(1)+'" fill="#ff9a3c" opacity=".16"/>');
    rect(-6,-22,12,2,'#5a3d22','rx="1"');
  }
  return o.join('');
}

const BLD_NUDGE={farm:[-0.9,-1.0],lumber:[1.2,-1.0],mine:[0,0],gold:[-0.7,0.7]};
(function(){
  if(ART_MODE!=='png')return;
  Object.keys(BLD_PNG).forEach(k=>{
    const spec=BLD_PNG[k];
    BLD_ART[k]=function(gx,gy,w,d,lvl){
      const a=P(gx,gy,0).split(',').map(Number);
      const b=P(gx+w,gy,0).split(',').map(Number);
      const c=P(gx,gy+d,0).split(',').map(Number);
      const fr=P(gx+w,gy+d,0).split(',').map(Number);
      const dw=Math.hypot(b[0]-c[0],b[1]-c[1]);
      const cx=(a[0]+fr[0])/2, cy=(a[1]+fr[1])/2;
      const W=dw*spec.k, H=W*spec.ar;
      const x=cx-W/2, y=fr[1]-H+3;
      const _e=1.26;
    const _pt=q=>[(cx+(q[0]-cx)*_e).toFixed(1),(cy+(q[1]-cy)*_e+6).toFixed(1)].join(',');
    const sh=bldShadow(cx,fr[1],W);
      ART.__selfMat=1;
      return sh+'<g'+pngGrade()+'><image href="img/buildings/'+spec.f+'.webp" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+W.toFixed(1)+'" height="'+H.toFixed(1)+'" preserveAspectRatio="xMidYMax meet"/></g>'+bldProps(k,x,y,W,H,cx,fr[1]);
    };
  });
})();
