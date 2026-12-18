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


  // أكشاك السوق
  [[9.8,9.9],[4.2,9.6]].forEach(t=>{ s+=stallSvg(t[0],t[1]); });
  return s;
}
/* كشك سوق كرتوني: منصة خشب + ٤ قوائم + مظلة مخططة + منضدة عليها صناديق */
function stallSvg(x,y){
  const w=0.95,d=0.75,H=0.62;
  const p=(a,b,c)=>P(a,b,c).split(',').map(Number);
  const pt=(a,b,c)=>P(a,b,c);
  let s='';
  /* ظل */
  s+='<ellipse cx="'+p(x+w/2,y+d/2,0)[0].toFixed(1)+'" cy="'+(p(x+w/2,y+d/2,0)[1]+2).toFixed(1)+'" rx="'+(w*30).toFixed(1)+'" ry="'+(d*14).toFixed(1)+'" fill="#0b1206" opacity=".26"/>';
  /* منصة */
  s+=box(x,y,w,d,0.10,'#a9763f',{hi:1});
  /* قوائم */
  [[x+0.05,y+0.05],[x+w-0.12,y+0.05],[x+0.05,y+d-0.12],[x+w-0.12,y+d-0.12]].forEach(q=>{
    s+=box(q[0],q[1],0.07,0.07,H,'#8a6134');
  });
  /* مظلة مخططة (أحمر/كريمي) مائلة قليلًا */
  const a1=p(x-0.05,y-0.05,H),a2=p(x+w+0.05,y-0.05,H),a3=p(x+w+0.05,y+d+0.05,H),a4=p(x-0.05,y+d+0.05,H);
  s+='<polygon points="'+[a1,a2,a3,a4].map(v=>v.join(',')).join(' ')+'" fill="#c0392b" stroke="#7d2116" stroke-width="1.2"/>';
  for(let i=0;i<4;i++){
    const t0=-0.05+i*(w+0.1)/4, t1=t0+(w+0.1)/8;
    const q1=p(x+t0,y-0.05,H),q2=p(x+t1,y-0.05,H),q3=p(x+t1,y+d+0.05,H),q4=p(x+t0,y+d+0.05,H);
    s+='<polygon points="'+[q1,q2,q3,q4].map(v=>v.join(',')).join(' ')+'" fill="#f3e6c8" opacity=".92"/>';
  }
  /* حافة المظلة */
  s+='<polyline points="'+[a1,a2,a3,a4,a1].map(v=>v.join(',')).join(' ')+'" fill="none" stroke="#8a2519" stroke-width="1.6" stroke-linejoin="round"/>';
  /* منضدة */
  s+=box(x+0.10,y+d-0.30,w-0.20,0.22,0.30,'#c9a06a',{hi:1});
  /* صناديق وبضاعة */
  s+=box(x+0.18,y+d-0.26,0.16,0.14,0.46,'#d9b25a');
  s+=box(x+0.40,y+d-0.26,0.16,0.14,0.44,'#b8402e');
  s+='<circle cx="'+p(x+0.70,y+d-0.19,0.40)[0].toFixed(1)+'" cy="'+p(x+0.70,y+d-0.19,0.40)[1].toFixed(1)+'" r="5.4" fill="#8fd14f" stroke="#4f7d2a" stroke-width="1"/>';
  s+='<circle cx="'+p(x+0.70,y+d-0.19,0.40)[0].toFixed(1)+'" cy="'+(p(x+0.70,y+d-0.19,0.40)[1]-3).toFixed(1)+'" r="2" fill="#b6e884"/>';
  return s;
}
function wallParts(){
  const d=BLD.wall,x=d.gx,y=d.gy,w=d.w,dd=d.d,lv=S.bld.wall||0;
  const th=0.42,h=BLD.wall.h+lv*0.05;
  const C='#bda87e', CT='#d6c298', CL='#8f7c5c';
  let back='',front='';
  const wallSeg=(bx,by,bw,bd,tgt)=>{
    tgt+=box(bx,by,bw,bd,h,C,{top:CT,left:CL,hi:1});
    {const n=8, tones=['#c0ab81','#cdb995','#b29d76','#c6b28c'], mc='#b3a483';
     const mw=Math.max(0.16,bw/n*0.62), md=Math.max(0.16,bd/n*0.62);
     for(let i=0;i<n;i++){const t=i/n;
       tgt+=poly([P(bx+t*bw+0.12,by+bd-0.17, h),P(bx+t*bw+0.12+mw,by+bd-0.17,h),P(bx+t*bw+0.12+mw,by+bd-0.17+0.2,h),P(bx+t*bw+0.12,by+bd-0.17+0.2,h)],'rgba(28,16,4,.20)');
       tgt+=merlon(bx+t*bw,by+bd-0.17,mw,0.17,0.3,h,tones[i%4]);
       tgt+=poly([P(bx+bw-0.17,by+t*bd+0.1, h),P(bx+bw+0.02,by+t*bd+0.1,h),P(bx+bw+0.02,by+t*bd+0.1+md,h),P(bx+bw-0.17,by+t*bd+0.1+md,h)],'rgba(28,16,4,.18)');
       tgt+=merlon(bx+bw-0.17,by+t*bd,0.17,md,0.3,h,tones[(i+2)%4]);}}
    tgt+=poly([P(bx+bw,by,h-0.15),P(bx+bw,by+bd,h-0.15),P(bx+bw,by+bd,h),P(bx+bw,by,h)],'rgba(20,10,2,.34)');
    tgt+=poly([P(bx,by+bd,h-0.15),P(bx+bw,by+bd,h-0.15),P(bx+bw,by+bd,h),P(bx,by+bd,h)],'rgba(20,10,2,.3)');
    tgt+=ln(P(bx+bw,by,h-0.17),P(bx+bw,by+bd,h-0.17),'rgba(255,240,205,.4)',1.1);
    tgt+=ln(P(bx,by+bd,h-0.17),P(bx+bw,by+bd,h-0.17),'rgba(255,240,205,.34)',1.1);
    return tgt;
  };
  const dressFront=(bx,by,bw,bd)=>{
    let o='';
    const n=5, al=[0.07,0.0,0.11,0.03,0.08];
    for(let i=0;i<n;i++){
      const t0=i/n,t1=(i+1)/n;
      o+=poly([P(bx+bw,by+bd*t0,h),P(bx+bw,by+bd*t1,h),P(bx+bw,by+bd*t1,0),P(bx+bw,by+bd*t0,0)],'rgba(40,26,10,'+al[i]+')');
      o+=poly([P(bx+bw*t0,by+bd,h),P(bx+bw*t1,by+bd,h),P(bx+bw*t1,by+bd,0),P(bx+bw*t0,by+bd,0)],'rgba(40,26,10,'+al[(i+1)%5]+')');
    }
    [0.18,0.5,0.82].forEach(t=>{
      o+=poly([P(bx+bw+0.26,by+bd*t-0.19,h*0.92),P(bx+bw+0.26,by+bd*t+0.19,h*0.92),P(bx+bw+0.26,by+bd*t+0.19,0),P(bx+bw+0.26,by+bd*t-0.19,0)],'rgba(25,14,3,.22)');
      o+=box(bx+bw-0.08,by+bd*t-0.19,0.34,0.38,h*0.92,'#b7a37c',{top:'#d8c69c',left:'#8d7a5c',hi:1});
    });
    [0.34,0.66].forEach(t=>{
      o+=poly([P(bx+bw*t-0.19,by+bd+0.26,h*0.92),P(bx+bw*t+0.19,by+bd+0.26,h*0.92),P(bx+bw*t+0.19,by+bd+0.26,0),P(bx+bw*t-0.19,by+bd+0.26,0)],'rgba(25,14,3,.2)');
      o+=box(bx+bw*t-0.19,by+bd-0.08,0.38,0.34,h*0.92,'#b7a37c',{top:'#d8c69c',left:'#8d7a5c',hi:1});
    });
    return o;
  };
  const tower=(tx,ty,flag)=>{
    const t=0.98,H=h+0.34;
    let o='';
    o+=box(tx,ty,t,t,H,'#c1ab84',{top:'#dcc9a2',left:'#96825f',hi:1});
    o+=poly([P(tx+t,ty,0.22),P(tx+t,ty+t,0.22),P(tx+t,ty+t,0),P(tx+t,ty,0)],'rgba(30,20,8,.3)');
    o+=poly([P(tx,ty+t,0.22),P(tx+t,ty+t,0.22),P(tx+t,ty+t,0),P(tx,ty+t,0)],'rgba(30,20,8,.26)');
    o+=poly([P(tx,ty,H),P(tx+t,ty,H),P(tx+t,ty+t,H),P(tx,ty+t,H)],'rgba(60,40,15,.07)');
    o+=poly([P(tx+t,ty,H-0.16),P(tx+t,ty+t,H-0.16),P(tx+t,ty+t,H),P(tx+t,ty,H)],'rgba(20,10,2,.36)');
    o+=poly([P(tx,ty+t,H-0.16),P(tx+t,ty+t,H-0.16),P(tx+t,ty+t,H),P(tx,ty+t,H)],'rgba(20,10,2,.32)');
    const m=0.24, g=t/3.6;
    for(let i=0;i<4;i++){
      o+=merlon(tx+t-m,ty+0.05+i*g,m,g*0.62,0.3,H,'#c9b693');
      o+=merlon(tx+0.05+i*g,ty+t-m,g*0.62,m,0.3,H,'#c9b693');
    }
    const wp=P(tx+t,ty+t*0.5,H-0.55).split(',').map(Number);
    o+='<rect x="'+(wp[0]-2.2)+'" y="'+(wp[1]-6)+'" width="4.4" height="8" rx="2.2" fill="#1c1208" opacity=".8"/>';
    if(flag){
      const fp=P(tx+t/2,ty+t/2,H+0.05).split(',').map(Number);
      o+='<line x1="'+fp[0]+'" y1="'+fp[1]+'" x2="'+fp[0]+'" y2="'+(fp[1]-18)+'" stroke="#4a3418" stroke-width="1.6"/>';
      o+='<path d="M'+fp[0]+' '+(fp[1]-18)+' h15 l-4 4 l4 4 h-15 z" fill="#a83226" stroke="#6b1d14" stroke-width=".8"/>';
    }
    return o;
  };
  back=wallSeg(x,y,th,dd,back);
  back=wallSeg(x,y,w,th,back);
  front=wallSeg(x+w-th,y,th,dd,front);
  front=wallSeg(x,y+dd-th,w,th,front);
  front+=dressFront(x+w-th,y,th,dd);
  front+=dressFront(x,y+dd-th,w,th);
  back+=tower(x-0.3,y-0.3,false);
  front+=tower(x+w-0.66,y-0.3,true);
  front+=tower(x-0.3,y+dd-0.66,false);
  front+=tower(x+w-0.66,y+dd-0.66,true);
  for(let i=1;i<=2;i++){
    const z=h*i/3;
    front+=ln(P(x+w-th,y,z),P(x+w-th,y+dd,z),'rgba(60,45,25,.28)',1);
    front+=ln(P(x,y+dd-th,z),P(x+w,y+dd-th,z),'rgba(60,45,25,.28)',1);
  }
  [0.22,0.5,0.78].forEach(t=>{
    const p=P(x+t*w,y+dd-th,h+0.05).split(',').map(Number);
    /* راية قماش مموّجة على السور — مش مستطيل مسطّح */
    const q0=p[0],q1=p[1];
    /* عمود مغروس + قاعدة، عشان الراية تقرا بيلمع مش مرمية على الأرض */
    front+='<ellipse cx="'+(q0+6.5)+'" cy="'+(q1+10.5)+'" rx="4.2" ry="1.6" fill="rgba(20,14,6,.42)"/>';
    front+='<path d="M'+(q0+6.5)+' '+(q1+10.5)+' V'+(q1-3.4)+'" stroke="#6b4a2a" stroke-width="1.9" stroke-linecap="round"/>';
    front+='<circle cx="'+(q0+6.5)+'" cy="'+(q1-4.4)+'" r="1.5" fill="#d8a94f"/>';
    front+='<path d="M'+q0+' '+(q1-2)
      +' C'+(q0+3)+' '+(q1-1)+' '+(q0+9)+' '+(q1-1.5)+' '+(q0+13)+' '+(q1-2.2)
      +' L'+(q0+13)+' '+(q1-14.6)
      +' L'+(q0+9.7)+' '+(q1-19.4)
      +' L'+(q0+6.5)+' '+(q1-14.6)
      +' L'+(q0+3.3)+' '+(q1-19.4)
      +' L'+q0+' '+(q1-14.6)+' Z" fill="#a83226"/>';
    front+='<path d="M'+q0+' '+(q1-2)+' C'+(q0+3)+' '+(q1-1)+' '+(q0+9)+' '+(q1-1.5)+' '+(q0+13)+' '+(q1-2.2)+'" fill="none" stroke="#f0c9b4" stroke-opacity=".38" stroke-width=".9"/>';
    front+='<path d="M'+(q0+2.4)+' '+(q1-5.4)+' C'+(q0+5)+' '+(q1-4.6)+' '+(q0+9)+' '+(q1-5.8)+' '+(q0+11.6)+' '+(q1-5)+'" fill="none" stroke="#5c120c" stroke-opacity=".45" stroke-width="1"/>';
    front+='<circle cx="'+(q0+6.5)+'" cy="'+(q1-11.5)+'" r="2.3" fill="#ffe9a8" opacity=".92"/>';
  });
  const gp=P(x+w/2,y+dd-th/2,0).split(',').map(Number);
  front+='<path d="M'+(gp[0]-14)+' '+gp[1]+' v-16 a14 14 0 0 0 28 0 v16 z" fill="#33200e" stroke="#d9b45a" stroke-width="2"/>';
  front+='<path d="M'+(gp[0]-14)+' '+(gp[1]-5)+' h28M'+(gp[0]-14)+' '+(gp[1]-11)+' h28" stroke="#d9b45a" stroke-width="1" opacity=".5"/>';
  front+='<circle cx="'+gp[0]+'" cy="'+(gp[1]-8)+'" r="2.6" fill="#ffe9a8"/>';
  [-20,20].forEach(dx=>{
    front+='<circle cx="'+(gp[0]+dx)+'" cy="'+(gp[1]-14)+'" r="3.4" fill="#ffb04a" opacity=".95"/>';
    front+='<circle cx="'+(gp[0]+dx)+'" cy="'+(gp[1]-14)+'" r="8" fill="#ffb04a" opacity=".22"/>';
  });
  return {back:back,front:front};
}
function renderTurf(){
  A_reset();
  A_def('<filter id="bldBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>');
  A_def('<filter id="bldBlur2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>');
  A_def('<radialGradient id="bldSh"><stop offset="0" stop-color="#0b1206" stop-opacity=".52"/><stop offset=".55" stop-color="#0b1206" stop-opacity=".26"/><stop offset="1" stop-color="#0b1206" stop-opacity="0"/></radialGradient>');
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
      '<polygon points="'+q+'" fill="rgba(232,200,119,.07)" stroke="#e8c8774d" stroke-width="1.8" stroke-dasharray="5 6"/>'+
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
    const topZ=(k==='wall'?BLD.wall.h+lv*0.05+0.5:(d.h+(lv>19?0.6:lv>13?0.4:lv>6?0.25:0))+0.18)+(k==='castle'?1.25:0);
    const c=P(d.gx+d.w/2,d.gy+d.d/2,topZ).split(',').map(Number);
    const busy=S.bq.some(j=>j.key===k);
    const can=!busy&&lv<d.max&&canPay(cost(k,lv+1))&&!reqFor(k,lv+1);
    badges+='<g class="bchip'+(can?' up':'')+'" data-key="'+k+'" transform="translate('+c[0].toFixed(1)+','+(c[1]-1).toFixed(1)+')">'+
      '<circle r="'+(busy?5.2:4.4)+'" fill="'+(busy?'#ffd98a':can?'#8fe07a':'#e8c877')+'" stroke="rgba(10,7,2,.85)" stroke-width="1.6"/>'+
      (can?'<circle r="8.6" fill="none" stroke="#8fe07a" stroke-width="1" opacity=".45"/>':'')+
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

  if(key==='barracks'){stats.push(['حد الجيش',fmt(armyCap())]);stats.push(['أقصى تير جنود',ar(maxTier())]);}
  html+='<div class="brow">'+
    '<div class="bthumb">'+bldThumb(key,Math.max(1,lv),12)+'</div>'+
    '<div class="bcol"><div class="bdesc">'+d.desc+'</div>'+
    '<div class="bar" style="margin-top:9px;height:7px"><i style="width:'+Math.round(lv/d.max*100)+'%"></i></div></div></div>';
  if(stats.length)html+='<div class="sgrid">'+stats.map(function(r){
      return '<div class="sbox"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>';
    }).join('')+'</div>';
  if(key==='vault'){
    const cap=totalCap();
    html+='<div class="tiny" style="margin-top:7px">يحمي <b class="gold">'+fmt(vaultProtect())+'</b> من كل مورد · سعة المخزن <b class="gold">'+fmt(cap)+'</b></div>';
    html+='<div class="vstrip">'+['food','wood','stone','ore','gold'].map(k=>{
      const v=S.res[k]||0, pc=Math.min(100,Math.round(v/cap*100));
      return '<div class="vcell">'+icon(k,'ric')+'<span class="tiny">'+RES[k].ar+'</span>'+
        '<b class="gold" style="font-size:11px;margin-top:2px">'+fmt(v)+'</b>'+
        '<div class="bar" style="width:100%;height:3px;margin-top:2px"><i style="width:'+pc+'%"></i></div></div>';
    }).join('')+'</div>';
  }
  if(maxed){
    html+='<div class="card gold row"><span class="chip g">أقصى مستوى</span><span class="tiny">المبنى مكتمل</span></div>';
  }else{
    html+='<div class="costs" style="margin-top:7px;align-items:center">';
    for(const k in c)html+='<span class="cost'+(S.res[k]<c[k]?' no':'')+'">'+icon(k,'ric')+fmt(c[k])+'</span>';
    html+='<span class="tiny" style="margin-inline-start:auto">'+icon('hourglass','sic')+' '+fmtT(btime(key,lv+1)*buildSpeed())+'</span>';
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
    html+='<button class="btn '+(can?'gold':'locked')+'" style="flex:1" data-up="'+key+'" '+(can?'':'disabled')+'>'+(can?'طور للمستوى '+ar(lv+1):'غير متاح')+'</button>';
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
// سعة الجيش: الثكنات بتزوّد 5 وحدات كل مستوى (خط مستقيم، فكل ترقية محسوسة)،
// والقلعة بتضرب الناتج في 6% لكل مستوى. عند 25/25 = 337 — ضعف أكبر حاجة في الخريطة (170).
function armyCap(){
  const b=Math.max(1,S.bld.barracks||1),c=Math.max(1,S.bld.castle||1);
  return Math.round((18+5*(b-1))*(1+0.06*(c-1)));
}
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
