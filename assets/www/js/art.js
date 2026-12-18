/* ===== ملوك الإمبراطورية — محرك الرسم الإيزومتري ===== */
'use strict';
const ART={u:53,cx:800,cy:392,defs:[],gid:0};
function A_reset(){ART.defs=[];ART.gid=0;}
function A_def(s){ART.defs.push(s);return '';}
function A_id(){return 'q'+(++ART.gid);}
function P(x,y,z){
  const u=ART.u;
  return (ART.cx+((x-8)-(y-6.5))*0.866*u).toFixed(1)+','+(ART.cy+((x-8)+(y-6.5))*0.5*u-(z||0)*u*0.88).toFixed(1);
}
function poly(pts,fill,extra){
  return '<polygon points="'+pts.join(' ')+'" fill="'+fill+'" '+(extra||'')+'/>';
}
function ln(a,b,col,w,op){
  const A=a.split(','),B=b.split(',');
  return '<line x1="'+A[0]+'" y1="'+A[1]+'" x2="'+B[0]+'" y2="'+B[1]+'" stroke="'+col+'" stroke-width="'+(w||1)+'"'+(op?' opacity="'+op+'"':'')+'/>';
}
function box(x,y,w,d,h,c,o){
  o=o||{};
  const t=o.top||shade(c,.26), r=o.right||shade(c,-.04), l=o.left||shade(c,-.3);
  const top=[P(x,y,h),P(x+w,y,h),P(x+w,y+d,h),P(x,y+d,h)];
  const right=[P(x+w,y,h),P(x+w,y+d,h),P(x+w,y+d,0),P(x+w,y,0)];
  const left=[P(x,y+d,h),P(x+w,y+d,h),P(x+w,y+d,0),P(x,y+d,0)];
  const st='stroke="rgba(20,10,2,.32)" stroke-width=".7" stroke-linejoin="round"';
  let s='';
  s+=poly(left,l,st);
  s+=poly(right,r,st);
  s+=poly(top,t,st+' stroke="rgba(255,240,200,.25)"');
  if(o.tex!==false&&h>0.2&&(w+d)>1.6){
    /* سطح العلوي: بلاطات حجرية بتباين خفيف بدل لون واحد مسطح */
    const nw=Math.max(1,Math.min(26,Math.round(w*2.4))), nd=Math.max(1,Math.min(26,Math.round(d*2.4)));
    let tt='';
    for(let i=0;i<nw;i++)for(let j=0;j<nd;j++){
      if((i+j)%2)continue;
      tt+=poly([P(x+w*i/nw,y+d*j/nd,h),P(x+w*(i+1)/nw,y+d*j/nd,h),P(x+w*(i+1)/nw,y+d*(j+1)/nd,h),P(x+w*i/nw,y+d*(j+1)/nd,h)],'rgba(255,244,214,.085)');
    }
    for(let i=1;i<nw;i++)tt+=ln(P(x+w*i/nw,y,h),P(x+w*i/nw,y+d,h),'rgba(48,34,16,.34)',.8);
    for(let j=1;j<nd;j++)tt+=ln(P(x,y+d*j/nd,h),P(x+w,y+d*j/nd,h),'rgba(48,34,16,.30)',.8);
    /* الجانب القريب من الضوء أفتح، والبعيد أغمق */
    tt+=poly([P(x,y,h),P(x+w,y,h),P(x+w,y+d*0.5,h),P(x,y+d*0.5,h)],'rgba(255,240,205,.07)');
    tt+=poly([P(x,y+d*0.5,h),P(x+w,y+d*0.5,h),P(x+w,y+d,h),P(x,y+d,h)],'rgba(24,16,6,.09)');
    s+=tt;
  }
  if(o.tex!==false&&h>0.2){
    const n=Math.max(2,Math.min(9,Math.round(h*5)));
    let tex='';
    for(let i=1;i<n;i++){
      const z=h*i/n;
      tex+=ln(P(x,y+d,z),P(x+w,y+d,z),'rgba(30,18,6,.16)',.8);
      tex+=ln(P(x+w,y,z),P(x+w,y+d,z),'rgba(30,18,6,.2)',.8);
    }
    const joints=Math.max(1,Math.round(w*2.6));
    for(let i=1;i<joints;i++){
      tex+=ln(P(x+w*i/joints,y+d,h),P(x+w*i/joints,y+d,h*0.06),'rgba(30,18,6,.13)',.7);
    }
    const jr=Math.max(1,Math.round(d*2.6));
    for(let i=1;i<jr;i++){
      tex+=ln(P(x+w,y+d*i/jr,h),P(x+w,y+d*i/jr,0),'rgba(30,18,6,.15)',.7);
    }
    s+=tex;
    s+=poly([P(x,y+d,0.1),P(x+w,y+d,0.1),P(x+w,y+d,0),P(x,y+d,0)],'rgba(0,0,0,.22)');
    s+=poly([P(x+w,y,0.1),P(x+w,y+d,0.1),P(x+w,y+d,0),P(x+w,y,0)],'rgba(0,0,0,.26)');
  }
  if(o.hi)s+='<polyline points="'+[P(x,y+d,h),P(x+w,y+d,h),P(x+w,y,h)].join(' ')+'" fill="none" stroke="rgba(255,245,210,.55)" stroke-width="1.1" stroke-linecap="round"/>';
  return s;
}
function shadow(x,y,w,d,rx){
  const cx=ART.cx+((x+w/2-8)-(y+d/2-6.5))*0.866*ART.u;
  const cy=ART.cy+((x+w/2-8)+(y+d/2-6.5))*0.5*ART.u;
  return '<ellipse cx="'+cx.toFixed(1)+'" cy="'+(cy+2).toFixed(1)+'" rx="'+((rx||0.55)*(w+d)*0.5*ART.u).toFixed(1)+'" ry="'+((rx||0.55)*(w+d)*0.25*ART.u).toFixed(1)+'" fill="rgba(0,0,0,.34)"/>';
}
function roof(x,y,w,d,h,rh,c){
  const apex=[(x+w/2),(y+d/2)];
  const t1=shade(c,.12), t2=shade(c,-.22);
  const st='stroke="rgba(20,10,2,.3)" stroke-width=".7" stroke-linejoin="round"';
  let s='';
  s+=poly([P(x+w,y,h),P(x+w,y+d,h),P(apex[0],apex[1],h+rh)],t2,st);
  s+=poly([P(x,y+d,h),P(x+w,y+d,h),P(apex[0],apex[1],h+rh)],t1,st);
  const apexP=P(apex[0],apex[1],h+rh);
  const e1=P(x+w,y,h),e2=P(x+w,y+d,h),e3=P(x,y+d,h);
  const lx=(a,b,t)=>{const A=a.split(',').map(Number),B=b.split(',').map(Number);return (A[0]+(B[0]-A[0])*t).toFixed(1)+','+(A[1]+(B[1]-A[1])*t).toFixed(1);};
  [0.34,0.62].forEach(t=>{
    s+='<line x1="'+lx(apexP,e2,t).split(',')[0]+'" y1="'+lx(apexP,e2,t).split(',')[1]+'" x2="'+lx(apexP,e1,t).split(',')[0]+'" y2="'+lx(apexP,e1,t).split(',')[1]+'" stroke="rgba(40,18,4,.20)" stroke-width=".7"/>';
    s+='<line x1="'+lx(apexP,e3,t).split(',')[0]+'" y1="'+lx(apexP,e3,t).split(',')[1]+'" x2="'+lx(apexP,e2,t).split(',')[0]+'" y2="'+lx(apexP,e2,t).split(',')[1]+'" stroke="rgba(255,240,200,.10)" stroke-width=".7"/>';
  });
  let tl='';
  for(let i=1;i<=3;i++){
    const k=i/4;
    tl+=ln(P(x+w,y+d*(1-k),h+rh*k),P(x+w,y+d,h),'rgba(0,0,0,.14)',.7);
    tl+=ln(P(x+w*(1-k),y+d,h+rh*k),P(x,y+d,h),'rgba(0,0,0,.12)',.7);
  }
  tl+=ln(P(apex[0],apex[1],h+rh),P(x,y+d,h),'rgba(255,230,190,.22)',.9);
  s+=tl;
  return s;
}
function flag(x,y,z,c,big){
  const p=P(x,y,z);
  const p2=P(x,y,z+(big?1.5:1.0));
  const s=big?1.25:1;
  const [sx,sy]=p2.split(',').map(Number);
  return '<line x1="'+sx+'" y1="'+sy+'" x2="'+sx+'" y2="'+(sy-26*s)+'" stroke="#e8d7ae" stroke-width="1.6"/>'+
    '<path d="M'+sx+' '+(sy-26*s)+' q '+(13*s)+' '+(-3*s)+' '+(22*s)+' '+(2*s)+' q '+(-6*s)+' '+(5*s)+' '+(2*s)+' '+(9*s)+
    ' q '+(-9*s)+' '+(3*s)+' '+(-24*s)+' '+(-1*s)+' Z" fill="'+c+'" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>'+
    '<circle cx="'+sx+'" cy="'+(sy-26*s)+'" r="'+(2.2*s)+'" fill="#ffe9a8"/>';
}
function crenel(x,y,w,d,h,c,n){
  let s='';n=n||4;
  for(let i=0;i<n;i++){
    const t=i/n;
    s+=box(x+t*w,y+d-0.16,0.2,0.16,0.3,c);
    s+=box(x+w-0.16,y+t*d,0.16,0.2,0.3,c);
  }
  return s;
}
function win(x,y,z,w,h,c){
  const p=P(x,y,z);
  const [sx,sy]=p.split(',').map(Number);
  return '<rect x="'+(sx-3).toFixed(1)+'" y="'+(sy-7).toFixed(1)+'" width="6" height="8" rx="2" fill="'+(c||'#ffd98a')+'" opacity=".92"/>';
}
function tree(x,y,s,c1,c2){
  const p=P(x,y,0),[sx,sy]=p.split(',').map(Number);
  s=s||1;
  return '<g><ellipse cx="'+sx+'" cy="'+(sy+2)+'" rx="'+(7*s)+'" ry="'+(3*s)+'" fill="rgba(0,0,0,.25)"/>'+
   '<rect x="'+(sx-1.5*s)+'" y="'+(sy-10*s)+'" width="'+(3*s)+'" height="'+(10*s)+'" fill="#5a3d1e"/>'+
   '<ellipse cx="'+sx+'" cy="'+(sy-18*s)+'" rx="'+(9*s)+'" ry="'+(11*s)+'" fill="'+(c1||'#2f6b32')+'"/>'+
   '<ellipse cx="'+(sx-2*s)+'" cy="'+(sy-22*s)+'" rx="'+(5.5*s)+'" ry="'+(6*s)+'" fill="'+(c2||'#3f8a3e')+'" opacity=".9"/></g>';
}
function rock(x,y,s){
  const p=P(x,y,0),[sx,sy]=p.split(',').map(Number);
  s=s||1;
  return '<g><ellipse cx="'+sx+'" cy="'+(sy+2)+'" rx="'+(9*s)+'" ry="'+(4*s)+'" fill="rgba(0,0,0,.22)"/>'+
   '<polygon points="'+(sx-8*s)+','+sy+' '+(sx-3*s)+','+(sy-8*s)+' '+(sx+5*s)+','+(sy-6*s)+' '+(sx+8*s)+','+sy+'" fill="#7d8792"/>'+
   '<polygon points="'+(sx-3*s)+','+(sy-8*s)+' '+(sx+5*s)+','+(sy-6*s)+' '+(sx+2*s)+','+sy+'" fill="#99a3ad"/></g>';
}


/* «زاهي»: نفس الهندسة ونفس الشاشة، سما زرقا وعشب فاتح بدل الغامق */
function brightBackdrop(day){
  let s='';
  if(day){
    s+=A_def('<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a8fcb"/><stop offset=".34" stop-color="#4fb0e2"/><stop offset=".62" stop-color="#8ed3f2"/><stop offset="1" stop-color="#d9f0fb"/></linearGradient>');
    s+=A_def('<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff9e0" stop-opacity=".55"/><stop offset="1" stop-color="#fff9e0" stop-opacity="0"/></radialGradient>');
    s+=A_def('<linearGradient id="gHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8acc60"/><stop offset="1" stop-color="#5ea83a"/></linearGradient>');
    s+=A_def('<linearGradient id="gHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#79be50"/><stop offset="1" stop-color="#4f9434"/></linearGradient>');
    s+='<rect x="0" y="0" width="1600" height="640" fill="url(#gSky)"/>';
    s+='<ellipse cx="800" cy="290" rx="640" ry="150" fill="url(#gGlow)"/>';
    s+='<path d="M0 320 l150 -78 l120 60 l150 -96 l180 108 l140 -60 l160 84 l150 -50 l180 76 l170 -40 V640 H0 Z" fill="#a9cfe8" opacity=".85"/>';
    s+='<g opacity=".92" fill="#ffffff"><ellipse cx="300" cy="185" rx="74" ry="26"/><ellipse cx="355" cy="172" rx="46" ry="20"/><ellipse cx="252" cy="172" rx="38" ry="17"/><ellipse cx="1180" cy="205" rx="84" ry="28"/><ellipse cx="1240" cy="190" rx="48" ry="21"/><ellipse cx="1124" cy="192" rx="36" ry="16"/></g>';
    s+='<path d="M0 370 q 190 -110 370 -30 q 160 70 300 -30 q 180 -110 380 -10 q 140 60 240 10 q 140 -60 310 20 V640 H0 Z" fill="url(#gHill)" opacity=".97"/>';
    s+='<path d="M0 455 q 220 -80 420 -10 q 180 60 340 -20 q 200 -90 400 0 q 160 55 440 25 V640 H0 Z" fill="url(#gHill2)"/>';
    s+=A_def('<linearGradient id="gPlain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9dc6e"/><stop offset=".5" stop-color="#83c653"/><stop offset="1" stop-color="#5fa83e"/></linearGradient>');
    s+='<path d="M0 512 q 240 -34 470 -6 q 300 34 560 -4 q 300 -40 570 10 V640 H0 Z" fill="url(#gPlain)"/>';
    s+='<g opacity=".45" fill="#c8ea94"><ellipse cx="240" cy="540" rx="230" ry="46"/><ellipse cx="1330" cy="532" rx="260" ry="50"/><ellipse cx="820" cy="600" rx="420" ry="70"/></g>';
    s+='<g opacity=".25" fill="#4e8a36"><ellipse cx="620" cy="575" rx="200" ry="34"/><ellipse cx="1120" cy="588" rx="240" ry="38"/></g>';
    return s;
  }
  s+=A_def('<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7ba6"/><stop offset=".36" stop-color="#5b9cc2"/><stop offset=".64" stop-color="#86bcda"/><stop offset=".82" stop-color="#a9d2e4"/><stop offset="1" stop-color="#6d9cbc"/></linearGradient>');
  s+=A_def('<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".38"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>');
  s+=A_def('<linearGradient id="gHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a8f6b"/><stop offset="1" stop-color="#2f6349"/></linearGradient>');
  s+=A_def('<linearGradient id="gHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b7457"/><stop offset="1" stop-color="#245239"/></linearGradient>');
  s+='<rect x="0" y="0" width="1600" height="640" fill="url(#gSky)"/>';
  s+='<ellipse cx="800" cy="300" rx="620" ry="150" fill="url(#gGlow)"/>';
  s+='<path d="M0 250 l150 -78 l120 60 l150 -96 l180 108 l140 -60 l160 84 l150 -50 l180 76 l170 -40 V640 H0 Z" fill="#2b5273" opacity=".9"/>';
  s+='<path d="M0 300 q 190 -110 370 -30 q 160 70 300 -30 q 180 -110 380 -10 q 140 60 240 10 q 140 -60 310 20 V640 H0 Z" fill="url(#gHill)" opacity=".96"/>';
  s+='<path d="M0 400 q 220 -80 420 -10 q 180 60 340 -20 q 200 -90 400 0 q 160 55 440 25 V640 H0 Z" fill="url(#gHill2)"/>';
  s+=A_def('<linearGradient id="gPlain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#468263"/><stop offset=".5" stop-color="#2f6244"/><stop offset="1" stop-color="#234d37"/></linearGradient>');
  s+='<path d="M0 452 q 240 -34 470 -6 q 300 34 560 -4 q 300 -40 570 10 V640 H0 Z" fill="url(#gPlain)"/>';
  s+='<g opacity=".45" fill="#3e8058"><ellipse cx="240" cy="520" rx="230" ry="46"/><ellipse cx="1330" cy="512" rx="260" ry="50"/><ellipse cx="820" cy="600" rx="420" ry="70"/></g>';
  s+='<g opacity=".35" fill="#12331f"><ellipse cx="620" cy="560" rx="200" ry="34"/><ellipse cx="1120" cy="575" rx="240" ry="38"/></g>';
  return s;
}
function backdropSvg(){
  const day=(document.documentElement.getAttribute('data-theme')==='day');
  if(document.documentElement.getAttribute('data-look')==='bright') return brightBackdrop(day);
  if(day){
    let s='';
    s+=A_def('<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0e0"/><stop offset=".42" stop-color="#c6dcec"/><stop offset=".72" stop-color="#e8eef0"/><stop offset="1" stop-color="#e9e4cf"/></linearGradient>');
    s+=A_def('<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d8" stop-opacity=".75"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>');
    s+=A_def('<linearGradient id="gHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f8f52"/><stop offset="1" stop-color="#3d5a30"/></linearGradient>');
    s+=A_def('<linearGradient id="gHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a7a44"/><stop offset="1" stop-color="#2f4826"/></linearGradient>');
    s+='<rect x="0" y="0" width="1600" height="640" fill="url(#gSky)"/>';
    s+='<ellipse cx="800" cy="290" rx="640" ry="150" fill="url(#gGlow)"/>';
    s+='<path d="M0 250 l150 -78 l120 60 l150 -96 l180 108 l140 -60 l160 84 l150 -50 l180 76 l170 -40 V640 H0 Z" fill="#a9c2d4" opacity=".8"/>';
    s+='<path d="M0 300 q 190 -110 370 -30 q 160 70 300 -30 q 180 -110 380 -10 q 140 60 240 10 q 140 -60 310 20 V640 H0 Z" fill="url(#gHill)" opacity=".96"/>';
    s+='<path d="M0 400 q 220 -80 420 -10 q 180 60 340 -20 q 200 -90 400 0 q 160 55 440 25 V640 H0 Z" fill="url(#gHill2)"/>';
    s+=A_def('<linearGradient id="gPlain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9c56"/><stop offset=".5" stop-color="#5c7a3e"/><stop offset="1" stop-color="#33502a"/></linearGradient>');
    s+='<path d="M0 452 q 240 -34 470 -6 q 300 34 560 -4 q 300 -40 570 10 V640 H0 Z" fill="url(#gPlain)"/>';
    s+='<g opacity=".45" fill="#8aa860"><ellipse cx="240" cy="520" rx="230" ry="46"/><ellipse cx="1330" cy="512" rx="260" ry="50"/><ellipse cx="820" cy="600" rx="420" ry="70"/></g>';
    s+='<g opacity=".28" fill="#3d5a2c"><ellipse cx="620" cy="560" rx="200" ry="34"/><ellipse cx="1120" cy="575" rx="240" ry="38"/></g>';
    return s;
  }
  let s='';
  s+=A_def('<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1730"/><stop offset=".38" stop-color="#1b2b4e"/><stop offset=".62" stop-color="#3d4a5e"/><stop offset=".78" stop-color="#7a6440"/><stop offset="1" stop-color="#2a2214"/></linearGradient>');
  s+=A_def('<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>');
  s+=A_def('<linearGradient id="gHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33452a"/><stop offset="1" stop-color="#141d10"/></linearGradient>');
  s+=A_def('<linearGradient id="gHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22301c"/><stop offset="1" stop-color="#0b1208"/></linearGradient>');
  s+='<rect x="0" y="0" width="1600" height="640" fill="url(#gSky)"/>';

  s+='<ellipse cx="800" cy="300" rx="620" ry="150" fill="url(#gGlow)"/>';
  s+='<path d="M0 250 l150 -78 l120 60 l150 -96 l180 108 l140 -60 l160 84 l150 -50 l180 76 l170 -40 V640 H0 Z" fill="#1b2740" opacity=".85"/>';
  s+='<path d="M0 300 q 190 -110 370 -30 q 160 70 300 -30 q 180 -110 380 -10 q 140 60 240 10 q 140 -60 310 20 V640 H0 Z" fill="url(#gHill)" opacity=".95"/>';
  s+='<path d="M0 400 q 220 -80 420 -10 q 180 60 340 -20 q 200 -90 400 0 q 160 55 440 25 V640 H0 Z" fill="url(#gHill2)"/>';
  s+=A_def('<linearGradient id="gPlain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4320"/><stop offset=".5" stop-color="#1d2f15"/><stop offset="1" stop-color="#0d150a"/></linearGradient>');
  s+='<path d="M0 452 q 240 -34 470 -6 q 300 34 560 -4 q 300 -40 570 10 V640 H0 Z" fill="url(#gPlain)"/>';
  s+='<g opacity=".5" fill="#3f5c2c"><ellipse cx="240" cy="520" rx="230" ry="46"/><ellipse cx="1330" cy="512" rx="260" ry="50"/><ellipse cx="820" cy="600" rx="420" ry="70"/></g>';
  s+='<g opacity=".35" fill="#101a0b"><ellipse cx="620" cy="560" rx="200" ry="34"/><ellipse cx="1120" cy="575" rx="240" ry="38"/></g>';
  return s;
}

/* ===== الأرض ===== */
function groundSvg(){
  const u=ART.u,NX=16,NY=13;
  const c=[P(0,0,0),P(NX,0,0),P(NX,NY,0),P(0,NY,0)];
  const deepL=P(0,NY,-1.5),deepR=P(NX,NY,-1.5);
  let s='';
  const brightLook=(document.documentElement.getAttribute('data-look')==='bright');
  const brightDay=brightLook&&(document.documentElement.getAttribute('data-theme')==='day');
  s+=A_def('<linearGradient id="gGrass" x1="0" y1="0" x2="0.3" y2="1">'+(brightLook
    ? (brightDay?'<stop offset="0" stop-color="#9bd96e"/><stop offset=".42" stop-color="#78be4a"/><stop offset="1" stop-color="#5ca83c"/>'
                :'<stop offset="0" stop-color="#3c7a4e"/><stop offset=".42" stop-color="#2a5c39"/><stop offset="1" stop-color="#1c4429"/>')
    :'<stop offset="0" stop-color="#55833a"/><stop offset=".42" stop-color="#3f6a2a"/><stop offset="1" stop-color="#2b4a1c"/>')+'</linearGradient>');
  s+=A_def('<linearGradient id="gSide" x1="0" y1="0" x2="0" y2="1">'+(brightLook
    ? '<stop offset="0" stop-color="#c9a268"/><stop offset=".35" stop-color="#a37c48"/><stop offset="1" stop-color="#6b4d28"/>'
    : '<stop offset="0" stop-color="#7a5c34"/><stop offset=".35" stop-color="#4a361c"/><stop offset="1" stop-color="#1d150a"/>')+'</linearGradient>');
  s+='<polygon points="'+[c[3],c[2],deepR,deepL].join(' ')+'" fill="url(#gSide)"/>';
  s+='<polygon points="'+[c[3],deepL,P(0,0,-1.5)].join(' ')+'" fill="'+(brightLook?'#c49a63':'#2a1d0d')+'"/>';
  s+='<polygon points="'+[c[2],deepR,P(NX,0,-1.5)].join(' ')+'" fill="'+(brightLook?'#b08553':'#2a1d0d')+'"/>';
  s+='<polygon points="'+c.join(' ')+'" fill="url(#gGrass)"/>';
  /* أرضية حقيقية: نسيج مرسوم مقصوص على شكل المدينة */
  {
    const xs=c.map(q=>+q.split(',')[0]), ys=c.map(q=>+q.split(',')[1]);
    const bx=Math.min.apply(null,xs), by=Math.min.apply(null,ys);
    const bw=Math.max.apply(null,xs)-bx, bh=Math.max.apply(null,ys)-by;
    s+=A_def('<clipPath id="gGroundClip"><polygon points="'+c.join(' ')+'"/></clipPath>');
    s+='<g clip-path="url(#gGroundClip)"><image href="img/map/cityground.webp" x="'+bx.toFixed(1)+'" y="'+by.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+bh.toFixed(1)+'" preserveAspectRatio="none"/></g>';
    s+='<polygon points="'+c.join(' ')+'" fill="#1a2a10" opacity=".12"/>';
    /* برك ضوء دافئة تحت المباني */
    s+=A_def('<radialGradient id="gPool"><stop offset="0" stop-color="#ffb964" stop-opacity=".30"/><stop offset=".55" stop-color="#ff9a3c" stop-opacity=".12"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>');
    [[8,6.6,4.6],[5.4,5.0,2.3],[10.6,4.4,2.1],[5.0,9.0,2.0],[11.2,9.0,2.0]].forEach(p2=>{
      const q=P(p2[0],p2[1],0.03).split(',').map(Number);
      s+='<ellipse cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" rx="'+(p2[2]*42).toFixed(0)+'" ry="'+(p2[2]*21).toFixed(0)+'" fill="url(#gPool)"/>';
    });
  }
  s+='<polyline points="'+c[0]+' '+c[3]+' '+c[2]+'" fill="none" stroke="rgba(255,240,190,.18)" stroke-width="2"/>';
  s+=A_def('<radialGradient id="gLit" cx=".32" cy=".22" r=".85"><stop offset="0" stop-color="#fff2c8" stop-opacity=".26"/><stop offset=".55" stop-color="#ffe9b0" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient>');
  s+='<polygon points="'+c.join(' ')+'" fill="url(#gLit)"/>';
  let tex='';
  for(let i=0;i<210;i++){
    const gx=Math.random()*NX, gy=Math.random()*NY;
    const p=P(gx,gy,0).split(',').map(Number);
    const r=1.4+Math.random()*2.8;
    tex+='<ellipse cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" rx="'+r.toFixed(1)+'" ry="'+(r*0.45).toFixed(1)+'" fill="'+(Math.random()>.5?'#5e8c3d':'#34571e')+'" opacity="'+(0.12+Math.random()*0.22).toFixed(2)+'"/>';
  }
  s+=tex;
  const path='rgba(198,172,116,.30)', path2='rgba(150,124,74,.34)';
  const road=(x0,y0,x1,y1,w)=>{
    const a=Math.abs(x1-x0)>Math.abs(y1-y0);
    if(a)return '<polygon points="'+[P(x0,y0-w/2,0.01),P(x1,y0-w/2,0.01),P(x1,y0+w/2,0.01),P(x0,y0+w/2,0.01)].join(' ')+'" fill="'+path+'"/>';
    return '<polygon points="'+[P(x0-w/2,y0,0.01),P(x0-w/2,y1,0.01),P(x0+w/2,y1,0.01),P(x0+w/2,y0,0.01)].join(' ')+'" fill="'+path+'"/>';
  };
  // ساحة القلعة
  s+='<polygon points="'+[P(5.1,4.1,0.02),P(10.9,4.1,0.02),P(10.9,9.2,0.02),P(5.1,9.2,0.02)].join(' ')+'" fill="rgba(206,182,132,.22)"/>';
  s+=road(8,9.4,8,12.9,1.1);
  s+=road(5.0,6.6,0.4,6.6,0.9);
  s+=road(11.0,6.6,15.6,6.6,0.9);
  s+=road(5.0,4.0,2.4,2.6,0.8);
  s+=road(11.0,4.0,13.4,2.6,0.8);
  // حجارة رصف
  let cob='';
  for(let i=0;i<70;i++){
    const gx=5.2+Math.random()*5.6, gy=4.2+Math.random()*4.8;
    const q=P(gx,gy,0.02).split(',').map(Number);
    cob+='<ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="'+(2.6+Math.random()*2.4).toFixed(1)+'" ry="'+(1.2+Math.random()*1.2).toFixed(1)+'" fill="rgba(230,214,178,'+(0.05+Math.random()*0.10).toFixed(2)+')"/>';
  }
  s+=cob;
  return s;
}

/* ===== المباني ===== */
function castleSvg(x,y,w,d,lvl){
  const t=lvl>=20?3:lvl>=14?2:lvl>=7?1:0;
  A_def('<radialGradient id="gTorch"><stop offset="0" stop-color="#ffca6a" stop-opacity=".95"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient>');
  let s=shadow(x,y,w,d,.62);
  const stone='#cdbb98', stone2='#bfa985', roofC='#8e3226', gold='#e8c877';
  s+=box(x-0.15,y-0.15,w+0.3,d+0.3,0.28,'#9a8865',{hi:1});
  const th=0.28, wallH=1.15+t*0.08;
  s+=box(x+0.35,y+0.35,th,d-0.7,wallH,stone);
  s+=box(x+w-0.35-th,y+0.35,th,d-0.7,wallH,stone);
  s+=box(x+0.35,y+d-0.35-th,w-0.7,th,wallH,stone);
  s+=box(x+0.35,y+0.35,w-0.7,th,wallH,stone);
  s+=crenel(x+w-0.35-th,y+0.35,th,d-0.7,wallH,'#dcccaa',6);
  s+=crenel(x+0.35,y+d-0.35-th,w-0.7,th,wallH,'#dcccaa',6);
  const kw=w*0.46,kd=d*0.46,kx=x+(w-kw)/2,ky=y+(d-kd)/2,kh=3.1+t*0.25;
  s+=box(kx,ky,kw,kd,kh,stone2,{hi:1});
  s+=crenel(kx,ky,kw,kd,kh,'#e2d2b0',4);
  // طابق علوي أصغر
  const kw2=kw*0.6,kd2=kd*0.6,kx2=kx+(kw-kw2)/2,ky2=ky+(kd-kd2)/2,kh2=kh+0.85+t*0.12;
  s+=box(kx2,ky2,kw2,kd2,kh2,shade(stone2,.05),{hi:1});
  s+=crenel(kx2,ky2,kw2,kd2,kh2,'#e2d2b0',3);
  // أعلام على السطح
  s+=flag(kx2+kw2*0.5,ky2+kd2*0.5,kh2+0.1,'#b93a28',1);
  // مشاعل عند البوابة
  [[kx+kw*0.12,ky+kd],[kx+kw*0.88,ky+kd]].forEach(tp=>{
    const q=P(tp[0],tp[1],kh*0.42).split(',').map(Number);
    s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="13" fill="url(#gTorch)" opacity=".55"/>';
    s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="3.4" fill="#ffd98a"/>';
    s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="1.8" fill="#fff6d8"/>';
  });
  s+=win(kx+kw*0.28,ky+kd,kh*0.55,0,0,'#ffd98a');
  s+=win(kx+kw*0.72,ky+kd,kh*0.55,0,0,'#ffd98a');
  if(t>=1){
    s+=win(kx+kw*0.28,ky+kd,kh*0.28,0,0,'#ffd98a');
    s+=win(kx+kw*0.72,ky+kd,kh*0.28,0,0,'#ffd98a');
  }
  const tw=0.95,td=0.95;
  const corners=[[x+0.05,y+0.05],[x+w-tw-0.05,y+0.05],[x+0.05,y+d-td-0.05],[x+w-tw-0.05,y+d-td-0.05]];
  corners.forEach((c,i)=>{
    const th2=(2.0+t*0.18)*(i>1?1.0:0.94);
    s+=box(c[0],c[1],tw,td,th2,stone,{hi:i>1});
    s+=roof(c[0]-0.06,c[1]-0.06,tw+0.12,td+0.12,th2,0.62,roofC);
    const fp=P(c[0]+tw/2,c[1]+td/2,th2+0.62).split(',').map(Number);
    s+='<circle cx="'+fp[0]+'" cy="'+(fp[1]-3)+'" r="2.6" fill="'+gold+'"/>';
    if(t>=1)s+=flag(c[0]+tw/2,c[1]+td/2,th2+0.62,'#b93a28',i===3);
    s+=win(c[0]+tw*0.5,c[1]+td,th2*0.62,0,0,'#ffd98a');
  });
  const gp=P(x+w/2,y+d-0.02,0).split(',').map(Number);
  s+='<path d="M'+(gp[0]-13)+' '+gp[1]+' v-19 a13 13 0 0 0 26 0 v19 z" fill="#3a2410" stroke="'+gold+'" stroke-width="2"/>';
  s+='<path d="M'+(gp[0]-13)+' '+(gp[1]-6)+' h26M'+(gp[0]-13)+' '+(gp[1]-12)+' h26" stroke="'+gold+'" stroke-width="1" opacity=".55"/>';
  s+='<circle cx="'+gp[0]+'" cy="'+(gp[1]-9)+'" r="2.4" fill="#ffe9a8"/>';
  if(t>=2){
    s+=flag(x+w*0.18,y+d*0.18,kh+0.2,'#e8c877',1);
    s+=flag(x+w*0.82,y+d*0.82,kh+0.2,'#e8c877',1);
  }
  if(t>=3){
    const tp=P(kx+kw/2,ky+kd/2,kh+0.9).split(',').map(Number);
    s+='<circle cx="'+tp[0]+'" cy="'+tp[1]+'" r="5" fill="#fff3c4" opacity=".85"/>';
    s+='<circle cx="'+tp[0]+'" cy="'+tp[1]+'" r="12" fill="#ffe9a8" opacity=".18"/>';
  }
  return s;
}
function wallSvg(x,y,w,d,lvl){
  const th=0.3, h=BLD.wall.h+lvl*0.045;
  let s='';
  s+=box(x,y,th,d,h,'#a99a7c',{hi:1});
  s+=box(x,y,w,th,h,'#a99a7c',{hi:1});
  s+=box(x+w-th,y,th,d,h,'#c8b898',{hi:1});
  s+=box(x,y+d-th,w,th,h,'#c8b898',{hi:1});
  for(let k=1;k<4;k++){
    const z=h*k/4;
    s+='<polyline points="'+P(x,y+d-th,z)+' '+P(x+w,y+d-th,z)+'" fill="none" stroke="rgba(60,40,18,.22)" stroke-width=".8"/>';
    s+='<polyline points="'+P(x+w-th,y,z)+' '+P(x+w-th,y+d,z)+'" fill="none" stroke="rgba(60,40,18,.22)" stroke-width=".8"/>';
  }
  s+=crenel(x,y,th,d,h,'#d3c3a2',7);
  s+=crenel(x,y,w,th,h,'#d3c3a2',7);
  s+=crenel(x+w-th,y,th,d,h,'#d3c3a2',7);
  s+=crenel(x,y+d-th,w,th,h,'#d3c3a2',7);
  // بوابة في السور الأمامي
  const gp=P(x+w/2,y+d-th/2,0).split(',').map(Number);
  s+='<path d="M'+(gp[0]-11)+' '+gp[1]+' v-13 a11 11 0 0 1 22 0 v13 z" fill="#4a3216" stroke="#c9a24a" stroke-width="1.5"/>';
  s+='<circle cx="'+gp[0]+'" cy="'+(gp[1]-7)+'" r="2" fill="#ffe9a8"/>';
  return s;
}
function farmSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  // حقول
  for(let i=0;i<4;i++){
    const yy=y+0.25+i*0.42;
    s+='<polygon points="'+[P(x+0.2,yy,0.02),P(x+w-0.2,yy,0.02),P(x+w-0.2,yy+0.26,0.02),P(x+0.2,yy+0.26,0.02)].join(' ')+'" fill="'+(i%2?'#6f9c3f':'#5d8a33')+'"/>';
    for(let j=0;j<6;j++){
      const px=x+0.35+j*((w-0.7)/6);
      const p=P(px,yy+0.13,0.1).split(',').map(Number);
      s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.9" fill="#d8c25a"/>';
    }
  }
  // مخزن الحبوب
  const sx=x+w-0.95,sy=y+0.15;
  s+=box(sx,sy,0.62,0.62,1.0,'#d9c9a4',{hi:1});
  s+=roof(sx,sy,0.62,0.62,1.0,0.42,'#9a5a2c');
  s+=box(x+0.1,y+0.1,0.75,0.6,0.55,'#a9773f',{hi:1});
  s+=roof(x+0.1,y+0.1,0.75,0.6,0.55,0.4,'#7d4b1f');
  return s;
}
function lumberSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  s+=box(x+0.1,y+0.15,w*0.62,d*0.6,0.75,'#b98b4b',{hi:1});
  s+=roof(x+0.1,y+0.15,w*0.62,d*0.6,0.75,0.4,'#7d4b1f');
  // جذوع
  for(let i=0;i<3;i++){
    const p=P(x+w*0.75,y+d*0.25+i*0.26,0.16+i*0.16).split(',').map(Number);
    s+='<rect x="'+(p[0]-13)+'" y="'+(p[1]-4)+'" width="26" height="8" rx="4" fill="#8a5a2b" stroke="#5d3a17" stroke-width=".8"/>';
    s+='<circle cx="'+(p[0]+12)+'" cy="'+(p[1])+'" r="4" fill="#c99a5a"/>';
  }
  // منشار
  s+='<circle cx="'+P(x+w*0.72,y+d*0.78,0.6).split(',')[0]+'" cy="'+P(x+w*0.72,y+d*0.78,0.6).split(',')[1]+'" r="6" fill="#cfd6de" stroke="#8a929a"/>';
  return s;
}
function quarrySvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  s+='<polygon points="'+[P(x+0.15,y+0.2,0),P(x+w*0.55,y+0.15,0),P(x+w*0.6,y+d*0.55,0),P(x+0.2,y+d*0.6,0)].join(' ')+'" fill="#6d7681"/>';
  for(let i=0;i<5;i++){
    const bx=x+0.2+Math.random()*0.6, by=y+0.2+Math.random()*0.6, bh=0.3+Math.random()*0.3;
    s+=box(bx,by,0.45,0.45,bh,'#9aa4af',{hi:1});
  }
  // ونش
  const cx=x+w*0.7,cy=y+d*0.3;
  s+=box(cx,cy,0.1,0.1,2.0,'#8a6a3a');
  const p1=P(cx+0.05,cy+0.05,2.0).split(',').map(Number);
  const p2=P(cx+0.95,cy+0.05,2.0).split(',').map(Number);
  s+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/>';
  s+='<line x1="'+p2[0]+'" y1="'+p2[1]+'" x2="'+p2[0]+'" y2="'+(p2[1]+22)+'" stroke="#c9b48a" stroke-width="1.2"/>';
  s+='<rect x="'+(p2[0]-6)+'" y="'+(p2[1]+22)+'" width="12" height="9" rx="2" fill="#9aa4af" stroke="#5c646d"/>';
  return s;
}
function mineSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.26);
  // تلة
  s+='<polygon points="'+[P(x,y+d,0),P(x+w*0.5,y,0),P(x+w,y+d,0)].join(' ')+'" fill="#6b5a45"/>';
  s+='<polygon points="'+[P(x+w*0.5,y,0),P(x+w,y+d,0),P(x+w*0.5,y+d*0.6,0)].join(' ')+'" fill="#7d6a52"/>';
  // مدخل
  const gp=P(x+w*0.5,y+d*0.92,0).split(',').map(Number);
  s+='<path d="M'+(gp[0]-12)+' '+gp[1]+' v-14 a12 12 0 0 1 24 0 v14 z" fill="#1a120a" stroke="#8a6a3a" stroke-width="2"/>';
  s+='<rect x="'+(gp[0]-14)+'" y="'+(gp[1]-17)+'" width="4" height="17" fill="#8a6a3a"/>';
  s+='<rect x="'+(gp[0]+10)+'" y="'+(gp[1]-17)+'" width="4" height="17" fill="#8a6a3a"/>';
  // عربة
  const cp=P(x+w*0.82,y+d*0.82,0.12).split(',').map(Number);
  s+='<rect x="'+(cp[0]-9)+'" y="'+(cp[1]-8)+'" width="18" height="10" rx="2" fill="#8a6a3a" stroke="#4a3216"/>';
  s+='<circle cx="'+(cp[0]-5)+'" cy="'+(cp[1]+2)+'" r="2.6" fill="#3a2a16"/><circle cx="'+(cp[0]+5)+'" cy="'+(cp[1]+2)+'" r="2.6" fill="#3a2a16"/>';
  return s;
}
function barracksSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  s+=box(x+0.05,y+0.1,w*0.92,d*0.55,0.85,'#b08a5c',{hi:1});
  s+=roof(x+0.05,y+0.1,w*0.92,d*0.55,0.85,0.42,'#7d3a2a');
  s+=flag(x+0.2,y+0.2,1.3,'#b93a28',1);
  s+=flag(x+w-0.25,y+0.2,1.3,'#b93a28',1);
  // رماح
  for(let i=0;i<4;i++){
    const p=P(x+0.15+i*0.12,y+d*0.8,0.8).split(',').map(Number);
    s+='<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+p[0]+'" y2="'+(p[1]-18)+'" stroke="#8a6a3a" stroke-width="1.4"/>';
    s+='<polygon points="'+p[0]+','+(p[1]-22)+' '+(p[0]-2.4)+','+(p[1]-17)+' '+(p[0]+2.4)+','+(p[1]-17)+'" fill="#cfd6de"/>';
  }
  // دمية تدريب
  const dp=P(x+w*0.78,y+d*0.75,0).split(',').map(Number);
  s+='<rect x="'+(dp[0]-2)+'" y="'+(dp[1]-18)+'" width="4" height="18" fill="#7d5a2c"/>';
  s+='<rect x="'+(dp[0]-7)+'" y="'+(dp[1]-15)+'" width="14" height="3" rx="1.5" fill="#7d5a2c"/>';
  s+='<circle cx="'+dp[0]+'" cy="'+(dp[1]-21)+'" r="4" fill="#c9a24a"/>';
  return s;
}
function academySvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  s+=box(x+0.1,y+0.15,w*0.8,d*0.7,0.95,'#cbb894',{hi:1});
  // قبة
  const cp=P(x+w*0.5,y+d*0.5,0.95).split(',').map(Number);
  s+='<ellipse cx="'+cp[0]+'" cy="'+(cp[1]-6)+'" rx="18" ry="15" fill="#6f8fae"/>';
  s+='<ellipse cx="'+(cp[0]-4)+'" cy="'+(cp[1]-10)+'" rx="8" ry="6" fill="#9dbbd6" opacity=".8"/>';
  s+='<rect x="'+(cp[0]-1)+'" y="'+(cp[1]-26)+'" width="2.5" height="10" fill="#e8c877"/>';
  s+='<circle cx="'+cp[0]+'" cy="'+(cp[1]-27)+'" r="2.6" fill="#ffe9a8"/>';
  // أعمدة
  for(let i=0;i<4;i++){
    const px=x+0.22+i*0.22;
    s+=box(px,y+d*0.82,0.08,0.08,0.55,'#e8dcc0');
  }
  // كتب/نجمة
  s+='<circle cx="'+P(x+w*0.5,y+d*0.92,0.62).split(',')[0]+'" cy="'+P(x+w*0.5,y+d*0.92,0.62).split(',')[1]+'" r="5" fill="#f2c14e" opacity=".95"/>';
  return s;
}
function manorSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  s+=box(x+0.08,y+0.12,w*0.5,d*0.6,0.8,'#d9c6a4',{hi:1});
  s+=box(x+w*0.55,y+0.12,w*0.38,d*0.6,0.65,'#cfba96');
  s+=roof(x+0.08,y+0.12,w*0.5,d*0.6,0.8,0.35,'#7d3a2a');
  s+=roof(x+w*0.55,y+0.12,w*0.38,d*0.6,0.65,0.3,'#8d4a34');
  s+='<ellipse cx="'+P(x+w*0.5,y+d*0.9,0.1).split(',')[0]+'" cy="'+P(x+w*0.5,y+d*0.9,0.1).split(',')[1]+'" rx="9" ry="4" fill="#5f9ec9" stroke="#c9a24a"/>';
  s+=tree(x+w*0.92,y+d*0.85,0.7);
  return s;
}
function vaultSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  // مستودع: صندوق كبير بسقف خشبي وأحزمة حديد
  s+=box(x+0.06,y+0.1,w*0.88,d*0.72,1.05,'#b9a888',{hi:1});
  s+=roof(x+0.06,y+0.1,w*0.88,d*0.72,1.05,0.55,'#7d4b1f');
  const face=(i)=>{
    const p1=P(x+0.06,y+d*0.82,1.05*i),p2=P(x+w*0.94,y+d*0.82,1.05*i);
    return '<line x1="'+p1.split(',')[0]+'" y1="'+p1.split(',')[1]+'" x2="'+p2.split(',')[0]+'" y2="'+p2.split(',')[1]+'" stroke="#4a3a26" stroke-width="2.4"/>';
  };
  s+=face(0.22)+face(0.62);
  // باب مزدوج
  const gp=P(x+w*0.5,y+d*0.82,0.5).split(',').map(Number);
  s+='<rect x="'+(gp[0]-11)+'" y="'+(gp[1]-13)+'" width="22" height="13" rx="1.5" fill="#5a3d1e" stroke="#3a2410"/>';
  s+='<line x1="'+gp[0]+'" y1="'+(gp[1]-13)+'" x2="'+gp[0]+'" y2="'+gp[1]+'" stroke="#2e1d0b" stroke-width="1.4"/>';
  s+='<circle cx="'+(gp[0]-3)+'" cy="'+(gp[1]-6)+'" r="1.6" fill="#f2c14e"/><circle cx="'+(gp[0]+3)+'" cy="'+(gp[1]-6)+'" r="1.6" fill="#f2c14e"/>';
  // براميل وصناديق
  [[x+0.2,y+d*0.95],[x+w*0.78,y+d*0.96]].forEach(t=>{
    const p=P(t[0],t[1],0.22).split(',').map(Number);
    s+='<rect x="'+(p[0]-4)+'" y="'+(p[1]-9)+'" width="8" height="9" rx="2" fill="#8a5a2b" stroke="#5d3a17"/>';
    s+='<line x1="'+(p[0]-4)+'" y1="'+(p[1]-6)+'" x2="'+(p[0]+4)+'" y2="'+(p[1]-6)+'" stroke="#3a2a16"/>';
  });
  return s;
}
function infirmarySvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.5);
  s+=box(x+0.12,y+0.18,w*0.76,d*0.64,0.7,'#e2ddc8',{hi:1});
  s+=roof(x+0.12,y+0.18,w*0.76,d*0.64,0.7,0.55,'#4f8a6a');
  const gp=P(x+w*0.5,y+d*0.86,0.5).split(',').map(Number);
  s+='<rect x="'+(gp[0]-4)+'" y="'+(gp[1]-10)+'" width="8" height="3" rx="1" fill="#3f9a45"/>';
  s+='<rect x="'+(gp[0]-1.5)+'" y="'+(gp[1]-14)+'" width="3" height="11" rx="1" fill="#3f9a45"/>';
  return s;
}
function watchtowerSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.45);
  const h=2.4+lvl*0.02;
  s+=box(x+0.15,y+0.15,w*0.7,d*0.7,h,'#b8a888',{hi:1});
  s+=box(x+0.05,y+0.05,w*0.9,d*0.9,0.22,'#8a7a5c');
  const tp=P(x+w*0.5,y+d*0.5,h).split(',').map(Number);
  s+='<ellipse cx="'+tp[0]+'" cy="'+(tp[1]-2)+'" rx="13" ry="7" fill="#8a7a5c"/>';
  s+='<ellipse cx="'+tp[0]+'" cy="'+(tp[1]-7)+'" rx="13" ry="7" fill="#a89a78"/>';
  s+=flag(x+w*0.5,y+d*0.5,h+0.35,'#e8c877',1);
  // مشعل
  const fp=P(x+w*0.18,y+d*0.85,h*0.55).split(',').map(Number);
  s+='<circle cx="'+fp[0]+'" cy="'+fp[1]+'" r="3.4" fill="#ffb04a" opacity=".9"/>';
  s+='<circle cx="'+fp[0]+'" cy="'+fp[1]+'" r="6" fill="#ffb04a" opacity=".25"/>';
  return s;
}
function workshopSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.5);
  s+=box(x+0.1,y+0.16,w*0.8,d*0.66,0.8,'#a8836a',{hi:1});
  s+=roof(x+0.1,y+0.16,w*0.8,d*0.66,0.8,0.32,'#5a4a3a');
  // مدخنة
  s+=box(x+w*0.7,y+d*0.2,0.16,0.16,1.5,'#7d6a5a');
  const sp=P(x+w*0.78,y+d*0.28,1.6).split(',').map(Number);
  s+='<circle cx="'+sp[0]+'" cy="'+(sp[1]-4)+'" r="5" fill="#cfd6de" opacity=".22"/>';
  s+='<circle cx="'+(sp[0]+4)+'" cy="'+(sp[1]-11)+'" r="7" fill="#cfd6de" opacity=".16"/>';
  // سندان
  const ap=P(x+w*0.3,y+d*0.86,0).split(',').map(Number);
  s+='<rect x="'+(ap[0]-6)+'" y="'+(ap[1]-7)+'" width="12" height="4" rx="1" fill="#5c646d"/>';
  s+='<rect x="'+(ap[0]-3)+'" y="'+(ap[1]-3)+'" width="6" height="4" fill="#3a424b"/>';
  return s;
}


function stableSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  // حظيرة طويلة
  s+=box(x+0.1,y+0.15,w*0.92,d*0.5,0.95,'#c39a5e',{hi:1});
  s+=roof(x+0.1,y+0.15,w*0.92,d*0.5,0.95,0.46,'#8a3f2c');
  // أبواب
  for(let i=0;i<3;i++){
    const p=P(x+0.35+i*w*0.3,y+d*0.65,0.62).split(',').map(Number);
    s+='<rect x="'+(p[0]-7)+'" y="'+(p[1]-16)+'" width="14" height="16" rx="2" fill="#4a3117" stroke="#2e1d0b"/>';
    s+='<line x1="'+p[0]+'" y1="'+(p[1]-16)+'" x2="'+p[0]+'" y2="'+p[1]+'" stroke="#8a6a3a" stroke-width="1"/>';
  }
  // سياج
  for(let i=0;i<5;i++){
    const p=P(x+0.2+i*0.28,y+d*0.92,0).split(',').map(Number);
    s+='<rect x="'+(p[0]-1.2)+'" y="'+(p[1]-11)+'" width="2.4" height="11" fill="#8a6a3a"/>';
  }
  const f1=P(x+0.2,y+d*0.92,0.45).split(',').map(Number), f2=P(x+1.32,y+d*0.92,0.45).split(',').map(Number);
  s+='<line x1="'+f1[0]+'" y1="'+f1[1]+'" x2="'+f2[0]+'" y2="'+f2[1]+'" stroke="#8a6a3a" stroke-width="2"/>';
  // حصان
  const hp=P(x+w*0.62,y+d*0.95,0).split(',').map(Number);
  s+='<g transform="translate('+hp[0]+','+hp[1]+')">'+
    '<ellipse cx="0" cy="-2" rx="15" ry="3.4" fill="rgba(0,0,0,.28)"/>'+
    '<path d="M-12 -18 q12 -7 22 0 q4 4 2 10 l-4 0 q0 -6 -6 -7 q-8 -1 -10 5 l-4 0 q0 -5 0 -8z" fill="#6b4a2c"/>'+
    '<path d="M8 -18 q6 -8 10 -6 l-2 4 q-4 1 -6 4z" fill="#6b4a2c"/>'+
    '<path d="M-9 -8 l-1 8 M-3 -8 l0 8 M7 -8 l2 8 M12 -8 l2 8" stroke="#4a3117" stroke-width="2" stroke-linecap="round"/>'+
    '<path d="M-13 -17 q-6 4 -3 10" stroke="#3a2510" stroke-width="2.4" fill="none"/></g>';
  // قش
  [[x+0.35,y+d*0.85],[x+0.75,y+d*0.88]].forEach(t=>{
    const p=P(t[0],t[1],0.1).split(',').map(Number);
    s+='<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="8" ry="4.6" fill="#d9b64f" stroke="#a9822f" stroke-width="1"/>';
  });
  return s;
}
function rangeSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.5);
  // منصة
  s+='<polygon points="'+[P(x+0.1,y+0.1,0.04),P(x+w-0.1,y+0.1,0.04),P(x+w-0.1,y+d-0.1,0.04),P(x+0.1,y+d-0.1,0.04)].join(' ')+'" fill="rgba(180,150,96,.28)"/>';
  // أهداف
  for(let i=0;i<3;i++){
    const t=P(x+0.4+i*(w-0.8)/2,y+d*0.3,0).split(',').map(Number);
    s+='<rect x="'+(t[0]-1.6)+'" y="'+(t[1]-24)+'" width="3.2" height="24" fill="#6b4a22"/>';
    s+='<circle cx="'+t[0]+'" cy="'+(t[1]-30)+'" r="9" fill="#e8dcc0" stroke="#8a6a3a" stroke-width="1.4"/>';
    s+='<circle cx="'+t[0]+'" cy="'+(t[1]-30)+'" r="5.6" fill="#c8402e"/>';
    s+='<circle cx="'+t[0]+'" cy="'+(t[1]-30)+'" r="2.2" fill="#ffe9a8"/>';
  }
  // منصة رماية
  s+=box(x+0.2,y+d*0.72,w-0.4,0.34,0.34,'#b98b4b',{hi:1});
  // حزم قش
  [[x+w*0.5,y+d*0.55]].forEach(t=>{
    const p=P(t[0],t[1],0.15).split(',').map(Number);
    s+='<rect x="'+(p[0]-9)+'" y="'+(p[1]-7)+'" width="18" height="9" rx="4" fill="#d9b64f" stroke="#a9822f"/>';
  });
  // راية
  s+=flag(x+w-0.3,y+d*0.2,1.1,'#2f6b9e',0);
  return s;
}
function goldSvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.26);
  // تل صخري
  s+='<polygon points="'+[P(x+0.15,y+d*0.75,0),P(x+w*0.5,y+0.15,0),P(x+w-0.15,y+d*0.6,0),P(x+w*0.55,y+d*0.95,0)].join(' ')+'" fill="#7a6f60"/>';
  s+='<polygon points="'+[P(x+w*0.5,y+0.15,0),P(x+w-0.15,y+d*0.6,0),P(x+w*0.62,y+d*0.5,0)].join(' ')+'" fill="#9c8f7c"/>';
  s+='<polygon points="'+[P(x+0.15,y+d*0.75,0),P(x+w*0.5,y+0.15,0),P(x+w*0.42,y+d*0.7,0)].join(' ')+'" fill="#5e5548"/>';
  // فتحة المنجم
  const m=P(x+w*0.45,y+d*0.62,0).split(',').map(Number);
  s+='<path d="M'+(m[0]-12)+' '+m[1]+' v-13 a12 12 0 0 1 24 0 v13 z" fill="#1b1409" stroke="#8a6a3a" stroke-width="2"/>';
  s+='<rect x="'+(m[0]-13)+'" y="'+(m[1]-16)+'" width="26" height="3.4" fill="#8a6a3a"/>';
  // ذهب لامع
  [[0.62,0.55],[0.72,0.68],[0.55,0.78]].forEach(t=>{
    const p=P(x+w*t[0],y+d*t[1],0.12).split(',').map(Number);
    s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.6" fill="#ffd75e"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="#ffd75e" opacity=".22"/>';
  });
  // عربة
  const c=P(x+w*0.8,y+d*0.85,0.18).split(',').map(Number);
  s+='<rect x="'+(c[0]-10)+'" y="'+(c[1]-9)+'" width="20" height="9" rx="2" fill="#7d5a2c" stroke="#4a3117"/>';
  s+='<circle cx="'+(c[0]-6)+'" cy="'+(c[1]+1)+'" r="3.4" fill="#3a2a16"/><circle cx="'+(c[0]+6)+'" cy="'+(c[1]+1)+'" r="3.4" fill="#3a2a16"/>';
  s+='<ellipse cx="'+c[0]+'" cy="'+(c[1]-9)+'" rx="9" ry="3.4" fill="#ffd75e"/>';
  return s;
}
function embassySvg(x,y,w,d,lvl){
  let s=shadow(x,y,w,d,.55);
  s+=box(x+0.1,y+0.1,w-0.2,d-0.2,0.75,'#cbb894',{hi:1});
  s+=box(x+w*0.3,y+d*0.3,w*0.4,d*0.4,1.55,'#dccaa4',{hi:1});
  s+=crenel(x+w*0.3,y+d*0.3,w*0.4,d*0.4,1.55,'#e8dcc0',3);
  // قبة صغيرة
  const cp=P(x+w*0.5,y+d*0.5,1.55).split(',').map(Number);
  s+='<ellipse cx="'+cp[0]+'" cy="'+(cp[1]-5)+'" rx="13" ry="11" fill="#3f7fb0"/>';
  s+='<rect x="'+(cp[0]-1)+'" y="'+(cp[1]-22)+'" width="2" height="9" fill="#e8c877"/>';
  s+='<circle cx="'+cp[0]+'" cy="'+(cp[1]-23)+'" r="2.4" fill="#ffe9a8"/>';
  // أعلام على الأركان
  s+=flag(x+0.25,y+0.25,1.1,'#e8c877',0);
  s+=flag(x+w-0.25,y+d-0.25,1.1,'#3f7fb0',0);
  // باب
  const gp=P(x+w*0.5,y+d-0.1,0).split(',').map(Number);
  s+='<path d="M'+(gp[0]-7)+' '+gp[1]+' v-11 a7 7 0 0 1 14 0 v11 z" fill="#3a2410" stroke="#c9a24a" stroke-width="1.6"/>';
  return s;
}



const MAT_F={
  castle:{sat:.52,r:1.20,g:1.19,b:1.18},
  barracks:{sat:.50,r:.86,g:.83,b:.80},
  stable:{sat:1.05,r:1.00,g:.86,b:.70},
  watchtower:{sat:.52,r:.80,g:.84,b:.94},
  archery_range:{sat:1.18,r:1.10,g:.99,b:.84},
  blacksmith:{sat:.92,r:.92,g:.85,b:.80},
  farm:{sat:1.02,r:1.04,g:.94,b:.80},
  lumber:{sat:.95,r:.96,g:.86,b:.72},
  mine:{sat:.70,r:.84,g:.86,b:.94},
  gold:{sat:1.15,r:1.10,g:1.00,b:.80},
  embassy:{sat:.80,r:1.16,g:1.18,b:1.22},
  academy:{sat:.85,r:.90,g:.90,b:1.06},
  manor:{sat:1.10,r:1.06,g:.96,b:.86},
  vault:{sat:1.12,r:1.08,g:.98,b:.80},
  infirmary:{sat:.85,r:1.12,g:1.16,b:1.14},
  workshop:{sat:1.05,r:.96,g:.90,b:.84},
  range:{sat:1.12,r:1.06,g:.98,b:.86},
  wall:{sat:.34,r:1.16,g:1.14,b:1.08}
};
const MAT_DEFS=Object.keys(MAT_F).map(k=>{const f=MAT_F[k];
  return '<filter id="matF_'+k+'" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="'+f.sat+'"/>'+
    '<feComponentTransfer><feFuncR type="linear" slope="'+f.r+'"/><feFuncG type="linear" slope="'+f.g+'"/><feFuncB type="linear" slope="'+f.b+'"/></feComponentTransfer></filter>';
});
function matFilter(key){return MAT_F[key]?' filter="url(#matF_'+key+')"':'';}

/* ===== مواد المباني: كل نوع بمادة مختلفة عشان العين تفرّقهم ===== */
const BLD_MAT={
  castle:{h:42,s:.15,l0:.56,l1:.90},
  wall:{h:36,s:.13,l0:.40,l1:.78},
  barracks:{h:20,s:.20,l0:.26,l1:.52},
  farm:{h:34,s:.40,l0:.34,l1:.74},
  lumber:{h:26,s:.34,l0:.26,l1:.60},
  stable:{h:23,s:.38,l0:.28,l1:.62},
  mine:{h:210,s:.09,l0:.26,l1:.56},
  gold:{h:44,s:.26,l0:.32,l1:.68},
  embassy:{h:204,s:.11,l0:.58,l1:.92},
  academy:{h:264,s:.13,l0:.40,l1:.80},
  manor:{h:16,s:.26,l0:.40,l1:.78},
  vault:{h:46,s:.24,l0:.34,l1:.68},
  infirmary:{h:158,s:.11,l0:.54,l1:.90},
  watchtower:{h:218,s:.08,l0:.24,l1:.56},
  workshop:{h:12,s:.20,l0:.30,l1:.62},
  range:{h:32,s:.22,l0:.38,l1:.76}
};
function _h2rgb(h){const r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255;return [r,g,b];}
function _hsl(h,s,l){
  h=((h%360)+360)%360/360;
  const q=l<.5?l*(1+s):l+s-l*s, p=2*l-q;
  const f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};
  const to=v=>Math.round(v*255).toString(16).padStart(2,'0');
  return '#'+to(f(h+1/3))+to(f(h))+to(f(h-1/3));
}
function tintStone(svg,mat){
  if(!mat)return svg;
  return svg.replace(/#[0-9a-fA-F]{6}\b/g,hex=>{
    const [r,g,b]=_h2rgb(hex);
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),L=(mx+mn)/2;
    const sat=mx===mn?0:(mx-mn)/(1-Math.abs(2*L-1));
    if(sat>.52)return hex;
    const l=mat.l0+(mat.l1-mat.l0)*L;
    return _hsl(mat.h,mat.s,Math.max(.05,Math.min(.95,l)));
  });
}

const BLD_ART={castle:castleSvg,wall:wallSvg,farm:farmSvg,lumber:lumberSvg,mine:mineSvg,gold:goldSvg,stable:stableSvg,range:rangeSvg,embassy:embassySvg,
  barracks:barracksSvg,academy:academySvg,manor:manorSvg,vault:vaultSvg,infirmary:infirmarySvg,watchtower:watchtowerSvg,workshop:workshopSvg};

function buildingSvg(key,lvl){
  const d=BLD[key];
  if(!lvl)return '';
  const f=BLD_ART[key];
  if(!f)return '';
  MAT_DEFS.forEach(x=>{if(ART.defs.indexOf(x)<0)ART.defs.push(x);});
  ART.__selfMat=0;
  const out=f(d.gx,d.gy,d.w,d.d,lvl);
  if(ART.__selfMat)return out;
  return '<g'+matFilter(key)+'>'+out+'</g>';
}
function bboxOf(key){
  const d=BLD[key];
  const xs=[],ys=[];
  [[d.gx,d.gy,0],[d.gx+d.w,d.gy,0],[d.gx,d.gy+d.d,0],[d.gx+d.w,d.gy+d.d,0],
   [d.gx,d.gy,3],[d.gx+d.w,d.gy,3],[d.gx,d.gy+d.d,3],[d.gx+d.w,d.gy+d.d,3]].forEach(p=>{
    const q=P(p[0],p[1],p[2]).split(',').map(Number);xs.push(q[0]);ys.push(q[1]);
  });
  return {x:Math.min.apply(null,xs),y:Math.min.apply(null,ys),w:Math.max.apply(null,xs)-Math.min.apply(null,xs),h:Math.max.apply(null,ys)-Math.min.apply(null,ys)};
}
function bldThumb(key,lvl,pad,variant){
  if(variant)return bldThumbV(key,lvl,pad,variant);
  A_reset();
  const b=bboxOf(key),p=pad||10;
  const s='<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet" viewBox="'+(b.x-p)+' '+(b.y-p)+' '+(b.w+p*2)+' '+(b.h+p*2)+'" xmlns="http://www.w3.org/2000/svg">'+
    '<defs>'+ART.defs.join('')+'</defs>'+buildingSvg(key,lvl||1)+'</svg>';
  return s;
}

function bldThumbV(key,lvl,pad,variant){
  const d=BLD[key];
  const f=BLD_ART[key];if(!f)return '';
  const b=bboxOf(key),p=pad||10;
  const base=MAT_F[key]||{sat:1,r:1,g:1,b:1};
  const v=((variant*37)%5)-2;
  const id='matv'+key+variant;
  const fdef='<filter id="'+id+'" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="'+(base.sat*(1+v*0.12)).toFixed(2)+'"/>'+
    '<feComponentTransfer><feFuncR type="linear" slope="'+(base.r*(1+v*0.07)).toFixed(2)+'"/>'+
    '<feFuncG type="linear" slope="'+(base.g*(1+v*0.05)).toFixed(2)+'"/>'+
    '<feFuncB type="linear" slope="'+(base.b*(1-v*0.05)).toFixed(2)+'"/></feComponentTransfer></filter>';
  const inner=f(d.gx,d.gy,d.w,d.d,lvl||1);
  return '<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet" viewBox="'+(b.x-p)+' '+(b.y-p)+' '+(b.w+p*2)+' '+(b.h+p*2)+'" xmlns="http://www.w3.org/2000/svg">'+
    '<defs>'+ART.defs.join('')+fdef+'</defs><g filter="url(#'+id+')">'+inner+'</g></svg>';
}

/* ===== الأيقونات ===== */
const ICONS={
  speed:'<svg viewBox="0 0 24 24"><path d="M4 16a8 8 0 1116 0" fill="none" stroke="#e8c877" stroke-width="2.2" stroke-linecap="round"/><path d="M12 16l4.5-5" stroke="#f2c14e" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16" r="1.8" fill="#ffe9c0"/></svg>',
  skip:'<svg viewBox="0 0 24 24"><path d="M5 5l7 7-7 7zM14 5l7 7-7 7z" fill="#ffd9a0"/></svg>',
  flame:'<svg viewBox="0 0 24 24"><path d="M12 3c4 4 6 6 6 9a6 6 0 01-12 0c0-2 1-3.4 2.6-5.2C9.4 5.7 11 4.6 12 3z" fill="#f28a3c"/><path d="M12 11c1.6 1.6 2.4 2.4 2.4 3.6a2.4 2.4 0 01-4.8 0c0-1 .6-1.8 1.6-2.8z" fill="#ffd08a"/></svg>',
  terrain:'<svg viewBox="0 0 24 24"><path d="M2 19l6-11 4 7 3-4 7 8z" fill="#6f8f52"/><path d="M8 8l4 7-2.4 4H5.6z" fill="#8fae6a"/></svg>',
  food:'<svg viewBox="0 0 24 24"><path d="M12 22V9" stroke="#8fd14f" stroke-width="2" stroke-linecap="round"/><path d="M12 10c0-4 3-6 6-6 0 4-2 7-6 7M12 10c0-4-3-6-6-6 0 4 2 7 6 7M12 15c0-3 2.5-5 5-5 0 3-2 6-5 6M12 15c0-3-2.5-5-5-5 0 3 2 6 5 6" fill="#8fd14f"/></svg>',
  wood:'<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="4" fill="#c98b4b"/><ellipse cx="19" cy="12" rx="2.6" ry="4" fill="#e8b57a"/><path d="M6 12h9" stroke="#8a5a2b" stroke-width="1.2"/></svg>',
  stone:'<svg viewBox="0 0 24 24"><path d="M4 16l4-9 8-1 4 6-3 6z" fill="#a9b2bd"/><path d="M8 7l4 5 4-6" stroke="#79828d" stroke-width="1.2" fill="none"/><path d="M12 12l-3 7" stroke="#79828d" stroke-width="1.2"/></svg>',
  ore:'<svg viewBox="0 0 24 24"><path d="M5 17l3-8 5-3 5 5-2 8z" fill="#7fb2c9"/><path d="M13 6l2 6-4 3" stroke="#4d7f96" stroke-width="1.2" fill="none"/><circle cx="16" cy="8" r="1.6" fill="#d9f0ff"/></svg>',
  gold:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#f2c14e" stroke="#a97a24" stroke-width="1.5"/><circle cx="12" cy="12" r="4" fill="#ffe08a"/><path d="M12 8v8" stroke="#a97a24" stroke-width="1.4"/></svg>',
  gem:'<svg viewBox="0 0 24 24"><path d="M8 4h8l4 6-8 10-8-10z" fill="#7ad1ff"/><path d="M8 4l4 6 4-6M4 10h16M12 10v10" stroke="#2b6f96" stroke-width="1" fill="none"/></svg>',
  sword:'<svg viewBox="0 0 24 24"><path d="M18 3l3 3-9 9-3-3z" fill="#cfd6de"/><path d="M9 12l3 3-2 2-3-3z" fill="#f2c14e"/><path d="M7 17l-3 3 1 1 3-3z" fill="#8a6a3a"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-9.3C5 7.4 7 5.5 9.3 5.5c1.6 0 2.4.8 2.7 1.4.3-.6 1.1-1.4 2.7-1.4C17 5.5 19 7.4 19 10.7 19 15.4 12 20 12 20z" fill="#ef6d5a"/></svg>',
  crown:'<svg viewBox="0 0 24 24"><path d="M4 18h16l-1.5-9-4 3-2.5-5-2.5 5-4-3z" fill="#f2c14e" stroke="#a97a24" stroke-width="1"/></svg>',
  hammer:'<svg viewBox="0 0 24 24"><path d="M14 3l7 7-2 2-7-7z" fill="#cfd6de"/><path d="M11 6l7 7-8 8-2-2 6-6-3-3z" fill="#a97a24"/></svg>',
  book:'<svg viewBox="0 0 24 24"><path d="M4 5h7v15H4zM13 5h7v15h-7z" fill="#8a6a3a"/><path d="M5 6h5v13H5zM14 6h5v13h-5z" fill="#e8dcc0"/></svg>',
  helmet:'<svg viewBox="0 0 24 24"><path d="M5 13a7 7 0 0114 0v4H5z" fill="#a9b2bd"/><path d="M5 13h14" stroke="#5c646d" stroke-width="1.4"/><path d="M12 6v7" stroke="#5c646d" stroke-width="1.2"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 3l2.8 6 6.2.7-4.6 4.3 1.2 6.1L12 17l-5.6 3.1 1.2-6.1L3 9.7 9.2 9z" fill="#f2c14e" stroke="#a97a24" stroke-width="1"/></svg>',
  flag:'<svg viewBox="0 0 24 24"><path d="M6 3v18" stroke="#e8d7ae" stroke-width="2"/><path d="M6 4h11l-2 4 2 4H6z" fill="#b93a28"/></svg>',
  scroll:'<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="16" rx="2" fill="#e8dcc0"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#8a6a3a" stroke-width="1.4"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6" stroke="#8fe07a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="#cfd6de"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#cfd6de" stroke-width="2" stroke-linecap="round"/></svg>',
  castle:'<svg viewBox="0 0 24 24"><path d="M4 20V9h3V6h3v3h4V6h3v3h3v11z" fill="#d9c6a4"/><path d="M10 20v-5h4v5" fill="#5a3d1e"/></svg>',
  swords:'<svg viewBox="0 0 24 24"><path d="M4 4l6 6-2 2-6-6zM20 4l-6 6 2 2 6-6z" fill="#cfd6de"/><path d="M9 15l6-6 1 1-6 6z" fill="#8a6a3a"/><path d="M4 20l5-5 2 2-5 5z" fill="#a97a24"/><path d="M20 20l-5-5-2 2 5 5z" fill="#a97a24"/></svg>',
  shield:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" fill="#7fa8c9" stroke="#3f6480" stroke-width="1.2"/><path d="M12 7v10" stroke="#e8f4ff" stroke-width="1.6"/></svg>',
  hourglass:'<svg viewBox="0 0 24 24"><path d="M6 3h12v3l-6 6 6 6v3H6v-3l6-6-6-6z" fill="#e8c877"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#ffe9c0" stroke-width="3" stroke-linecap="round"/></svg>',
  arrow:'<svg viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7" stroke="#ffd9a0" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
  hero:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="#f2c14e"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7z" fill="#b98b34"/></svg>',
  map:'<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#8fbf6a"/><path d="M9 4v14M15 6v14" stroke="#4a7a3a" stroke-width="1.2"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2.2" fill="#c9a24a" stroke="#7a5c1e" stroke-width="1"/><path d="M8 10V7.6a4 4 0 018 0V10" fill="none" stroke="#e8c877" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="15" r="1.6" fill="#3a2a08"/></svg>',
  skull:'<svg viewBox="0 0 24 24"><path d="M12 3c4.4 0 7.5 3 7.5 7 0 2.3-1 3.7-2 4.6v2.2c0 .8-.6 1.4-1.4 1.4H7.9c-.8 0-1.4-.6-1.4-1.4v-2.2c-1-.9-2-2.3-2-4.6 0-4 3.1-7 7.5-7z" fill="#cfd6de" stroke="#6b7480" stroke-width="1"/><circle cx="9.2" cy="10.4" r="1.7" fill="#2b2b2b"/><circle cx="14.8" cy="10.4" r="1.7" fill="#2b2b2b"/><path d="M10.5 18.5v2M13.5 18.5v2" stroke="#6b7480" stroke-width="1.2"/></svg>',
  trophy:'<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 01-10 0z" fill="#f2c14e" stroke="#a97a24" stroke-width="1"/><path d="M7 5.5H4.5V8A3.5 3.5 0 008 11.4M17 5.5h2.5V8A3.5 3.5 0 0116 11.4" fill="none" stroke="#c9a24a" stroke-width="1.2"/><path d="M12 14v3.2" stroke="#a97a24" stroke-width="1.6"/><path d="M8.5 20.5h7l-.8-2.6H9.3z" fill="#b98b34"/></svg>',
  chest:'<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="2" fill="#a97a24"/><path d="M3 12h18" stroke="#f2c14e" stroke-width="2"/><circle cx="12" cy="12" r="2.4" fill="#ffe9a8"/></svg>',
  moon:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 019.5 4 7.2 7.2 0 1020 14.5z" fill="#f1d49a" stroke="#8a6526" stroke-width="1.1"/><circle cx="16.5" cy="7" r="1.1" fill="#fff3cf"/></svg>',
  sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6" fill="#f2c14e" stroke="#a97a24" stroke-width="1.1"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.2 5.2l1.9 1.9M16.9 16.9l1.9 1.9M18.8 5.2l-1.9 1.9M7.1 16.9l-1.9 1.9" stroke="#e8c877" stroke-width="1.8" stroke-linecap="round"/></svg>',
  sound:'<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="#e8c877"/><path d="M15.5 9a4.4 4.4 0 010 6M18 6.4a8 8 0 010 11.2" fill="none" stroke="#f1d49a" stroke-width="1.7" stroke-linecap="round"/></svg>',
  mute:'<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="#8f8674"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" stroke="#e2685a" stroke-width="1.9" stroke-linecap="round"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M5 7h14l-1.2 13H6.2z" fill="#b98b34"/><path d="M4 7h16" stroke="#f1d49a" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 4.5h5" stroke="#f1d49a" stroke-width="1.8" stroke-linecap="round"/><path d="M10 10.5v6M14 10.5v6" stroke="#5a3d1e" stroke-width="1.4"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#e8c877" stroke-width="2.4" stroke-linecap="round"/></svg>',
  troop:'<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3" fill="#cfd6de"/><circle cx="16" cy="9" r="2.6" fill="#a9b2bd"/><path d="M3 20c0-3 2.5-5 5-5s5 2 5 5z" fill="#cfd6de"/><path d="M13 20c0-2.5 1.6-4 3-4s4 1.5 4 4z" fill="#a9b2bd"/></svg>'
};
function icon(name,cls){
  return '<span class="'+(cls||'sic')+'">'+(ICONS[name]||ICONS.star)+'</span>';
}

/* شرفة (merlon) على ارتفاع z0 — نسخة بـz */
function merlon(x,y,w,d,h,z0,c){
  const top=shade(c,.3), right=shade(c,-.02), left=shade(c,-.3);
  const z1=(z0||0)+h;
  let s='';
  s+=poly([P(x,y+d,z1),P(x+w,y+d,z1),P(x+w,y+d,z0||0),P(x,y+d,z0||0)],left);
  s+=poly([P(x+w,y,z1),P(x+w,y+d,z1),P(x+w,y+d,z0||0),P(x+w,y,z0||0)],right);
  s+=poly([P(x,y,z1),P(x+w,y,z1),P(x+w,y+d,z1),P(x,y+d,z1)],top,'stroke="rgba(255,240,200,.3)" stroke-width=".6"');
  return s;
}
