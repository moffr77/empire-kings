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
  // بئر حجري دافي (كان مكعب رمادي)
  const wx=4.8,wy=8.1,W=0.56,D=0.56,H=0.3;
  s+=box(wx,wy,W,D,H,'#9c8b6e',{top:'#b6a487',left:'#7a6b52',hi:1});
  // مداميك حجر على الوشين
  for(let i=0;i<4;i++){
    const t=i/4;
    s+=poly([P(wx+W*t+0.04,wy+D,H),P(wx+W*t+0.16,wy+D,H),P(wx+W*t+0.16,wy+D,H-0.1),P(wx+W*t+0.04,wy+D,H-0.1)],'rgba(46,34,18,.22)');
    s+=poly([P(wx+W,wy+D*t+0.04,H),P(wx+W,wy+D*t+0.16,H),P(wx+W,wy+D*t+0.16,H-0.1),P(wx+W,wy+D*t+0.04,H-0.1)],'rgba(30,20,8,.26)');
  }
  s+=poly([P(wx,wy+D,0.09),P(wx+W,wy+D,0.09),P(wx+W,wy+D,0.0),P(wx,wy+D,0.0)],'rgba(74,96,44,.35)');
  // فتحة الماء
  const wp=P(wx+W/2,wy+D/2,H+0.01).split(',').map(Number);
  s+='<ellipse cx="'+wp[0]+'" cy="'+wp[1]+'" rx="11" ry="5.4" fill="#2b3b40"/>';
  s+='<ellipse cx="'+wp[0]+'" cy="'+wp[1]+'" rx="11" ry="5.4" fill="none" stroke="#8f7a55" stroke-width="1.6"/>';
  s+='<ellipse cx="'+(wp[0]-2.6)+'" cy="'+(wp[1]-1)+'" rx="4.4" ry="1.9" fill="#7fa8b0" opacity=".5"/>';
  // قائمتين خشب + عارضة + حبل وسطل
  s+='<path d="M'+(wp[0]-12)+' '+(wp[1]-2)+' v-20 M'+(wp[0]+12)+' '+(wp[1]-2)+' v-20" stroke="#6b4a26" stroke-width="2.6" stroke-linecap="round"/>';
  s+='<path d="M'+(wp[0]-14)+' '+(wp[1]-21)+' h28" stroke="#7d5730" stroke-width="2.4" stroke-linecap="round"/>';
  s+='<path d="M'+wp[0]+' '+(wp[1]-20)+' v9" stroke="#c9b58a" stroke-width="1.2"/>';
  s+='<path d="M'+(wp[0]-4)+' '+(wp[1]-11)+' h8 l-1.4 6 h-5.2 z" fill="#8a6a3a" stroke="#5d4423" stroke-width=".8"/>';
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
function plotArt(d){
  const q=[P(d.gx,d.gy,0.02),P(d.gx+d.w,d.gy,0.02),P(d.gx+d.w,d.gy+d.d,0.02),P(d.gx,d.gy+d.d,0.02)].join(' ');
  const qi=[P(d.gx+0.16,d.gy+0.16,0.035),P(d.gx+d.w-0.16,d.gy+0.16,0.035),P(d.gx+d.w-0.16,d.gy+d.d-0.16,0.035),P(d.gx+0.16,d.gy+d.d-0.16,0.035)].join(' ');
  let s='<polygon points="'+q+'" fill="#6d5836" fill-opacity=".62" stroke="#3f3019" stroke-opacity=".45" stroke-width="1.2"/>';
  s+='<polygon points="'+qi+'" fill="#8b7048" fill-opacity=".62"/>';
  for(let i=1;i<5;i++){
    const t=i/5;
    s+='<path d="M'+P(d.gx+0.16,d.gy+0.16+(d.d-0.32)*t,0.04)+' L'+P(d.gx+d.w-0.16,d.gy+0.16+(d.d-0.32)*t,0.04)+'" stroke="#5b4526" stroke-opacity=".45" stroke-width="1.3"/>';
  }
  const fence=(x0,y0,x1,y1,n)=>{
    let f='';
    for(let i=0;i<=n;i++){
      const t=i/n, x=x0+(x1-x0)*t, y=y0+(y1-y0)*t;
      f+='<path d="M'+P(x,y,0)+' L'+P(x,y,0.36)+'" stroke="#6b4a2a" stroke-width="2.2" stroke-linecap="round"/>';
    }
    f+='<path d="M'+P(x0,y0,0.26)+' L'+P(x1,y1,0.26)+'" stroke="#8a6238" stroke-width="1.7"/>';
    f+='<path d="M'+P(x0,y0,0.12)+' L'+P(x1,y1,0.12)+'" stroke="#8a6238" stroke-width="1.5"/>';
    return f;
  };
  s+=fence(d.gx+0.05,d.gy+0.05,d.gx+d.w-0.05,d.gy+0.05,4);
  s+=fence(d.gx+0.05,d.gy+0.05,d.gx+0.05,d.gy+d.d-0.05,3);
  // علامة صغيرة دايمًا: دايرة ذهبية بعلامة +
  const c=P(d.gx+d.w/2,d.gy+d.d/2,0.05).split(',').map(Number);
  s+='<circle class="plotplus" cx="'+c[0]+'" cy="'+c[1]+'" r="9" fill="#e8c877" stroke="rgba(10,7,2,.8)" stroke-width="1.6"/>';
  s+='<circle class="plotplus" cx="'+c[0]+'" cy="'+c[1]+'" r="15" fill="none" stroke="#e8c877" stroke-width="1" opacity=".35"/>';
  s+='<path class="plotplus" d="M'+(c[0]-4.4)+' '+c[1]+' h8.8 M'+c[0]+' '+(c[1]-4.4)+' v8.8" stroke="#2a1e0c" stroke-width="2.2" stroke-linecap="round"/>';
  // اللافتة تظهر عند اللمس أو الوقوف بس
  const sp=P(d.gx+d.w/2,d.gy+d.d-0.2,0).split(',').map(Number);
  s+='<g class="plotsign">';
  s+='<path d="M'+(sp[0]-11)+' '+sp[1]+' v-12 M'+(sp[0]+11)+' '+sp[1]+' v-12" stroke="#5d4022" stroke-width="2.4" stroke-linecap="round"/>';
  s+='<rect x="'+(sp[0]-28)+'" y="'+(sp[1]-33)+'" width="56" height="21" rx="4" fill="#3a2915" stroke="#d8a94f" stroke-width="1.3"/>';
  s+='<rect x="'+(sp[0]-28)+'" y="'+(sp[1]-33)+'" width="56" height="6" rx="3" fill="#ffe0a6" opacity=".14"/>';
  s+='<text x="'+sp[0]+'" y="'+(sp[1]-17.8)+'" text-anchor="middle" font-size="10.4" font-weight="700" fill="#ffe0a6" font-family="Tahoma,Arial,sans-serif">ابنِ هنا</text>';
  s+='</g>';
  return s;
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
    body+='<g class="plot" data-key="'+k+'" style="cursor:pointer">'+plotArt(d)+'</g>';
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
  try{
    // نمنع أي علامة بناء إنها تغطي مبنى موجود — الحساب في إحداثيات الـSVG نفسها (من غير layout متكرر)
    const bls=Array.from(svg.querySelectorAll('.bld')).map(g=>{const b=g.getBBox();return {k:g.dataset.key,x:b.x,y:b.y,w:b.width,h:b.height};});
    const marks=Array.from(svg.querySelectorAll('#badges .bchip'));
    marks.forEach(ch=>{
      const bb=ch.getBBox();
      const tr=/translate\(([-\d.]+),([-\d.]+)\)/.exec(ch.getAttribute('transform')||'');
      let ox=tr?parseFloat(tr[1]):0, oy=tr?parseFloat(tr[2]):0;
      const own=ch.dataset.key;
      for(let i=0;i<6;i++){
        const cx=ox+bb.x+bb.width/2, cy=oy+bb.y+bb.height/2;
        const hit=bls.find(o=>o.k!==own&&cx>o.x-2&&cx<o.x+o.w+2&&cy>o.y-2&&cy<o.y+o.h+2);
        if(!hit)break;
        oy-=Math.max(6,(cy-(hit.y-4)));
        ch.setAttribute('transform','translate('+ox.toFixed(1)+','+oy.toFixed(1)+')');
      }
    });
  }catch(e){}
  if(!svg.__bound){
    svg.__bound=true;
    svg.addEventListener('click',e=>{
      let t=e.target;
      while(t&&t!==svg){
        if(t.dataset&&t.dataset.key){
          const g=t;
          if(g.classList.contains('plot')){
            // نعرض لافتة «ابنِ هنا» على القطعة الملموسة بس
            svg.querySelectorAll('.plot.sel').forEach(o=>{if(o!==g)o.classList.remove('sel');});
            g.classList.add('sel');
            clearTimeout(svg.__plotT);
            svg.__plotT=setTimeout(()=>g.classList.remove('sel'),2600);
          }
          openBuilding(g.dataset.key);return;
        }
        t=t.parentNode;
      }
    });
  }
}

/* الإنتاج اللي بيتعرض في شاشة المبنى لازم يبقى نفسه اللي في الشريط العلوي:
   نفس معادلة prodRate + نفس مضاعفات البحث والـVIP والسوق */
function prodRateEff(key,lv){
  const d=BLD[key];
  let r=prodRate(key,lv)*prodBonus();
  if(d&&d.prod==='gold')r*=1+0.06*(S.bld.market||0);
  return Math.round(r);
}
function prodLine(key,lv){
  const d=BLD[key];
  if(!d.prod)return '';
  const cur=prodRateEff(key,lv), nx=lv<d.max?prodRateEff(key,lv+1):cur;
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
    stats.push(['الإنتاج الآن',fmt(prodRateEff(key,lv))+' '+RES[d.prod].ar+(d.stone?' + حجر':'')+' / ساعة']);
    if(lv<d.max)stats.push(['بعد الترقية',fmt(prodRateEff(key,lv+1))+' '+RES[d.prod].ar+(d.stone?' + حجر':'')+' / ساعة']);
  }
  if(key==='wall'){stats.push(['صحة السور',fmtS(wallHp())]);stats.push(['عدد الفخاخ',ar(trapCount())]);}
  if(key==='castle'){
    stats.push(['حد الجيش',fmt(armyCap())]);
    stats.push(['مبانٍ مفتوحة',ar(Object.keys(BLD).filter(k=>bldLv(k)>0).length)+' من '+ar(Object.keys(BLD).length)]);
    /* كل مستوى قلعة لازم يبقى فيه حاجة جديدة أو تحسّن ملموس */
    const nx2=lv+1;
    if(nx2<=25){
      const opens=Object.keys(BLD).filter(k=>BLD[k].unlock===nx2).map(k=>BLD[k].ar);
      stats.push(['المستوى '+ar(nx2)+' بيفتح',opens.length?opens.join(' · '):'+2٪ إنتاج وحد جيش أكبر']);
    }
  }
  if(key==='academy'){stats.push(['أقصى تير جنود',ar(maxTier())]);}
  /* المباني الجديدة: بنكتب النسبة الحالية والنتيجة اللي بتظهر في شاشة تانية */
  if(key==='market'){
    const mk=Math.max(0,S.bld.market||0);
    stats.push(['مكافأة الذهب','+'+ar(6*mk)+'٪']);
    stats.push(['الذهب في الساعة',fmt(incomePerHour().gold)]);
    if(lv<d.max)stats.push(['بعد الترقية','+'+ar(6*(mk+1))+'٪ ذهب']);
  }
  if(key==='smith'){
    const sm=Math.max(0,S.bld.smith||0);
    stats.push(['هجوم الجيش','+'+ar(3*sm)+'٪']);
    const _ap=(typeof armyPower==='function')?armyPower():0;
    stats.push(['قوة الجيش الآن',_ap>0?fmtS(_ap):'—']);
    if(lv<d.max)stats.push(['بعد الترقية','+'+ar(3*(sm+1))+'٪ هجوم']);
  }
  if(key==='beacon'){
    const bc=Math.max(0,S.bld.beacon||0);
    stats.push(['دفاع المدينة','+'+ar(5*bc)+'٪']);
    if(lv<d.max)stats.push(['بعد الترقية','+'+ar(5*(bc+1))+'٪ دفاع']);
  }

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
