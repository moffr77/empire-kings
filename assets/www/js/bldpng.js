/* ===== ملوك الإمبراطورية — مباني FeudalWars (CC0) ===== */
'use strict';
/* ملفات المباني: CC0 — FeudalWars، تفاصيل في CREDITS.md */
const BLD_PNG={
  castle:      {f:'castle',            ar:422/500, k:1.12},
  barracks:    {f:'barracks',          ar:250/315, k:0.96},
  range:       {f:'archery_range',     ar:222/305, k:0.96},
  stable:      {f:'stable',            ar:252/318, k:0.96},
  workshop:    {f:'blacksmith',        ar:259/305, k:0.94},
  watchtower:  {f:'watchtower', ar:225/300, k:0.91},
  farm:        {f:'house1',            ar:141/178, k:0.72},
  lumber:      {f:'house1b',           ar:140/175, k:0.72},
  manor:       {f:'house1c',           ar:137/178, k:0.86},
  vault:       {f:'house1b',           ar:140/175, k:0.83},
  infirmary:   {f:'house1c',           ar:137/178, k:0.83},
  academy:     {f:'house1',            ar:141/178, k:0.83},
  embassy:     {f:'house1b',           ar:140/175, k:0.83}
};
const ART_MODE=(function(){
  const m=(location.search.match(/[?&]art=([a-z]+)/)||[])[1];
  return m||'png';
})();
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
    const sh='<ellipse cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" rx="'+(dw*0.36).toFixed(1)+'" ry="'+(dw*0.16).toFixed(1)+'" fill="url(#bldSh)"/>';
    return sh+'<image href="img/buildings/'+key+'.png" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+W.toFixed(1)+'" height="'+H.toFixed(1)+'" preserveAspectRatio="xMidYMax meet"/>';
  };
}
const BLD_NUDGE={farm:[-0.9,-1.0],lumber:[1.2,-1.0],mine:[1.2,0.9],gold:[-0.7,0.7]};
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
      const sh='<ellipse cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" rx="'+(dw*0.36).toFixed(1)+'" ry="'+(dw*0.16).toFixed(1)+'" fill="url(#bldSh)"/>';
      return sh+'<image href="img/buildings/'+spec.f+'.png" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+W.toFixed(1)+'" height="'+H.toFixed(1)+'" preserveAspectRatio="xMidYMax meet"/>';
    };
  });
})();
