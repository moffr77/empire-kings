/* ===== ملوك الإمبراطورية — فن ساحة المعركة ===== */
'use strict';
/* ===== وحدات 2D!PIXX (CC BY 3.0 — Jana Ochse) ===== */
const UNIT_SHEET={
  inf:{idle:'img/units/warrior_idle.png',atk:'img/units/warrior_atk.png',sc:1.00,tint:null},
  rng:{idle:'img/units/archer_idle.png', atk:'img/units/archer_atk.png', sc:1.00,tint:null},
  cav:{idle:'img/units/warrior_idle.png',atk:'img/units/warrior_atk.png',sc:1.16,tint:'rgba(38,86,164,.30)'},
  sie:{idle:'img/units/warrior_idle.png',atk:'img/units/warrior_atk.png',sc:0.88,tint:'rgba(128,92,34,.34)'}
};
const UNIT_IMGS={};
function unitImg(src){
  if(!UNIT_IMGS[src]){
    const im=new Image();im.src=src;UNIT_IMGS[src]=im;
    im.onload=function(){WAR.cache={};};
  }
  return UNIT_IMGS[src];
}
function unitSprite(team,type,pose){
  const key='u_'+team+'_'+type+'_'+pose;
  if(WAR.cache[key])return WAR.cache[key];
  const set=UNIT_SHEET[type];if(!set)return null;
  const im=unitImg(pose===0?set.idle:set.atk);
  if(!im.complete||!im.naturalWidth)return null;
  const FW=im.naturalWidth/4,FH=im.naturalHeight/4;
  const cv=document.createElement('canvas');cv.width=96;cv.height=120;
  const c=cv.getContext('2d');
  const sc=set.sc||1;
  const w=96*sc,h=120*sc;
  c.drawImage(im,0,0,FW,FH,(96-w)/2,120-h,w,h);
  if(set.tint){
    c.globalCompositeOperation='source-atop';
    c.fillStyle=set.tint;c.fillRect(0,0,96,120);
    c.globalCompositeOperation='source-over';
  }
  if(team==='b'){
    c.globalCompositeOperation='source-atop';
    c.fillStyle='rgba(196,44,32,.42)';
    c.fillRect(0,0,96,120);
    c.globalCompositeOperation='source-over';
  }
  WAR.cache[key]=cv;return cv;
}

const WAR={cache:{},PAL:{
  a:{main:'#31629f',dark:'#18365c',acc:'#e8c877',cloth:'#1c3a68',metal:'#c2ccd6',dark2:'#0f2340'},
  b:{main:'#94302c',dark:'#5a1714',acc:'#c9a15a',cloth:'#4d1512',metal:'#aab2ba',dark2:'#3a0f0d'}
}};
function warSpriteOld(team,type,tier,pose){
  const key=team+'_'+type+'_'+tier+'_'+pose;
  if(WAR.cache[key])return WAR.cache[key];
  const W=84,H=118;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const c=cv.getContext('2d');
  const pal=WAR.PAL[team]||WAR.PAL.a;
  const sc=1+(tier-1)*0.05;
  c.save();
  c.translate(W/2,H-6);
  c.scale(sc,sc);
  const g=(x0,y0,x1,y1,st)=>{const gg=c.createLinearGradient(x0,y0,x1,y1);st.forEach(s=>gg.addColorStop(s[0],s[1]));return gg;};
  const circ=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill();};
  const ell=(x,y,rx,ry,f)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=f;c.fill();};
  const pth=(pts,f)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=f;c.fill();};
  c.lineJoin='round';
  const sh=()=>{c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(0,0,17,5.5,0,0,7);c.fill();};

  if(type==='inf'){
    sh();
    c.fillStyle='#241d14';
    pth([[-8,-27],[-2,-27],[-3,-2],[-10,-2]],'#241d14');
    pth([[2,-27],[8,-27],[10,-2],[4,-2]],'#241d14');
    c.fillStyle='#120c06';c.fillRect(-11,-7,9,7);c.fillRect(3,-7,10,7);
    c.fillStyle=g(-12,-50,12,-26,[[0,'#6a7480'],[1,'#3a424c']]);
    pth([[-12,-50],[12,-50],[10,-26],[-10,-26]],c.fillStyle);
    c.fillStyle=pal.cloth;pth([[-6,-49],[6,-49],[7,-22],[-7,-22]],pal.cloth);
    c.fillStyle=pal.acc;c.fillRect(-10,-32,20,3.2);
    circ(-12,-47,6.5,pal.metal);circ(12,-47,6.5,pal.metal);
    circ(-12,-47,4,'#8f9aa6');
    c.fillStyle=pal.skin;circ(2,-58,7);
    c.fillStyle='#2a1d12';c.fillRect(5,-60,2,2);
    c.fillStyle=g(-9,-70,9,-56,[[0,'#e6ebf0'],[1,'#96a2ae']]);
    c.beginPath();c.arc(2,-58,8.4,Math.PI,0);c.fill();
    c.fillStyle='#8d99a5';c.fillRect(1,-58,2.6,7);
    c.fillStyle=pal.acc;c.fillRect(-7,-59,18,2.4);
    // درع
    const dx=-13,dy=-40;
    c.save();c.translate(dx,dy);
    c.fillStyle=g(-13,-13,13,13,[[0,'#e2c07a'],[1,'#8f6a2c']]);
    c.beginPath();c.arc(0,0,13,0,7);c.fill();
    c.fillStyle=pal.main;c.beginPath();c.arc(0,0,10,0,7);c.fill();
    c.strokeStyle='rgba(255,240,200,.55)';c.lineWidth=1.2;c.beginPath();c.arc(0,0,10,0,7);c.stroke();
    c.fillStyle=pal.acc;c.beginPath();c.arc(0,0,3.6,0,7);c.fill();
    c.restore();
    // سيف
    const ang=pose===0?-0.5:pose===1?-1.5:0.55;
    c.save();c.translate(11,-42);c.rotate(ang);
    c.fillStyle='#5a3d1e';c.fillRect(-1.8,-2,3.6,9);
    c.fillStyle='#c9a34a';c.fillRect(-5,-3.4,10,3);
    c.fillStyle=g(0,-34,0,-4,[[0,'#f2f6fa'],[.5,'#c3ced9'],[1,'#8b98a6']]);
    c.beginPath();c.moveTo(-2.4,-4);c.lineTo(2.4,-4);c.lineTo(1.6,-34);c.lineTo(0,-38);c.lineTo(-1.6,-34);c.closePath();c.fill();
    c.restore();
  }
  else if(type==='rng'){
    sh();
    pth([[-8,-27],[-2,-27],[-3,-2],[-10,-2]],'#2c2418');
    pth([[2,-27],[8,-27],[10,-2],[4,-2]],'#2c2418');
    c.fillStyle='#171008';c.fillRect(-11,-7,9,7);c.fillRect(3,-7,10,7);
    c.fillStyle=g(-12,-50,12,-26,[[0,'#4a5b3c'],[1,'#2c3623']]);
    pth([[-12,-50],[12,-50],[10,-26],[-10,-26]],c.fillStyle);
    c.fillStyle=pal.main;pth([[-11,-50],[11,-50],[9,-30],[-9,-30]],'rgba(0,0,0,.12)');
    c.fillStyle=pal.acc;c.fillRect(-10,-33,20,2.6);
    // جعبة
    c.save();c.translate(-10,-44);c.rotate(-0.35);
    c.fillStyle='#6b4a24';c.fillRect(-4,-2,8,18);
    c.fillStyle='#d8d2c0';for(let i=0;i<3;i++){c.fillRect(-3+i*2.6,-6,1.6,5);}
    c.restore();
    c.fillStyle=pal.skin;circ(2,-58,7);
    c.fillStyle='#2a1d12';c.fillRect(6,-60,2,2);
    // قلنسوة
    c.fillStyle=g(-9,-70,9,-54,[[0,'#3f5233'],[1,'#22301b']]);
    c.beginPath();c.moveTo(-9,-56);c.quadraticCurveTo(-8,-70,3,-70);c.quadraticCurveTo(13,-69,11,-55);c.quadraticCurveTo(2,-60,-9,-56);c.closePath();c.fill();
    c.fillStyle='#1a2413';c.beginPath();c.moveTo(-11,-57);c.lineTo(-3,-58);c.lineTo(-2,-48);c.lineTo(-9,-50);c.closePath();c.fill();
    // قوس
    c.save();c.translate(12,-42);
    const bend=pose===2?4:0;
    c.strokeStyle='#7a4f22';c.lineWidth=2.6;c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(11+bend,0,0,14);c.stroke();
    c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=.9;c.beginPath();c.moveTo(0,-14);c.lineTo(pose===2?2:6,0);c.lineTo(0,14);c.stroke();
    if(pose===2){c.strokeStyle='#d9c9a8';c.lineWidth=1.3;c.beginPath();c.moveTo(1,0);c.lineTo(15,0);c.stroke();c.fillStyle='#9aa4ae';c.beginPath();c.moveTo(18,0);c.lineTo(14,-2);c.lineTo(14,2);c.closePath();c.fill();}
    c.restore();
  }
  else if(type==='cav'){
    // حصان
    c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(0,0,26,7,0,0,7);c.fill();
    const hc1=tier>=3?'#4a3524':'#5b422c', hc2=tier>=3?'#2e2016':'#3d2b1c';
    c.fillStyle=hc1;
    pth([[-14,-34],[10,-34],[16,-24],[8,-16],[-12,-16],[-18,-24]],hc1);
    ell(0,-25,15,10,hc1);
    // أرجل
    c.strokeStyle=hc2;c.lineWidth=4.4;c.lineCap='round';
    const lx=[[-11,1],[-7,-1],[9,1],[13,-1]];
    lx.forEach((L,i)=>{c.beginPath();c.moveTo(L[0],-18);c.lineTo(L[0]+L[1]*3+(pose===2&&i>1?3:0),-1);c.stroke();});
    // رقبة ورأس
    c.save();c.translate(15,-30);c.rotate(-0.4);
    c.fillStyle=hc1;pth([[-4,-6],[4,-6],[5,-16],[10,-22],[6,-25],[-2,-20],[-5,-12]],hc1);
    c.fillStyle=hc2;pth([[4,-24],[11,-27],[13,-21],[7,-18]],hc2);
    c.fillStyle='#1a1208';circ(9,-23,1.5,'#120c05');
    c.fillStyle='#2a1d12';c.beginPath();c.moveTo(-2,-24);c.lineTo(2,-25);c.lineTo(1,-19);c.closePath();c.fill();
    c.restore();
    // غطاء الفرس
    c.fillStyle=pal.cloth;pth([[-15,-30],[13,-30],[11,-14],[-13,-14]],pal.cloth);
    c.fillStyle=pal.acc;c.fillRect(-15,-25,28,2.4);
    c.fillStyle=pal.main;pth([[-15,-30],[13,-30],[12,-27],[-14,-27]],pal.main);
    // فارس
    c.fillStyle=g(-9,-58,9,-36,[[0,'#6a7480'],[1,'#3a424c']]);
    pth([[-9,-58],[9,-58],[7,-36],[-7,-36]],c.fillStyle);
    c.fillStyle=pal.cloth;pth([[-4,-57],[4,-57],[5,-34],[-5,-34]],pal.cloth);
    c.fillStyle=pal.skin;circ(1,-64,6);
    c.fillStyle=g(-8,-74,8,-62,[[0,'#e6ebf0'],[1,'#96a2ae']]);
    c.beginPath();c.arc(1,-64,7.2,Math.PI,0);c.fill();
    c.fillStyle='#8d99a5';c.fillRect(0,-64,2.4,6);
    c.fillStyle=pal.acc;c.fillRect(-6,-65,15,2);
    // رمح
    c.save();c.translate(10,-58);c.rotate(pose===2?0.05:-0.22);
    c.strokeStyle='#6b4a24';c.lineWidth=2.4;c.beginPath();c.moveTo(0,26);c.lineTo(0,-30);c.stroke();
    c.fillStyle='#d8e0e8';c.beginPath();c.moveTo(0,-38);c.lineTo(3.4,-28);c.lineTo(-3.4,-28);c.closePath();c.fill();
    c.fillStyle=pal.acc;c.beginPath();c.moveTo(-2,-4);c.lineTo(6,-2);c.lineTo(-2,2);c.closePath();c.fill();
    c.restore();
    // درع صغير
    c.save();c.translate(-9,-48);
    c.fillStyle=pal.acc;c.beginPath();c.arc(0,0,8,0,7);c.fill();
    c.fillStyle=pal.main;c.beginPath();c.arc(0,0,6,0,7);c.fill();
    c.restore();
  }
  else{
    // عربة حصار بقوس كبير
    c.fillStyle='rgba(0,0,0,.42)';c.beginPath();c.ellipse(0,0,30,8,0,0,7);c.fill();
    const wood='#7a5427',wood2='#4a3117',iron='#3a3a3f';
    // عجلات
    [[-15,0],[15,0]].forEach(p=>{
      c.save();c.translate(p[0],p[1]);
      c.fillStyle='#3a2a16';c.beginPath();c.arc(0,-8,9,0,7);c.fill();
      c.strokeStyle='#a0793c';c.lineWidth=2;c.beginPath();c.arc(0,-8,8,0,7);c.stroke();
      c.strokeStyle='#8a6431';c.lineWidth=1.6;
      for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,-8);c.lineTo(Math.cos(i*1.256)*7.5,-8+Math.sin(i*1.256)*7.5);c.stroke();}
      c.fillStyle=iron;c.beginPath();c.arc(0,-8,2.2,0,7);c.fill();
      c.restore();
    });
    // قاعدة
    c.fillStyle=wood;pth([[-24,-16],[24,-16],[24,-8],[-24,-8]],wood);
    c.fillStyle=wood2;c.fillRect(-24,-8,48,3);
    c.fillStyle='#c9a15a';c.fillRect(-24,-15,48,1.6);
    // هيكل
    c.strokeStyle=wood;c.lineWidth=4.4;c.lineCap='round';
    c.beginPath();c.moveTo(-14,-16);c.lineTo(-4,-40);c.stroke();
    c.beginPath();c.moveTo(14,-16);c.lineTo(4,-40);c.stroke();
    c.strokeStyle=wood2;c.lineWidth=2.6;c.beginPath();c.moveTo(-10,-28);c.lineTo(10,-28);c.stroke();
    // قوس كبير
    const bend=pose===1?6:0;
    c.strokeStyle='#8a6431';c.lineWidth=3.4;
    c.beginPath();c.moveTo(2,-44);c.quadraticCurveTo(26+bend,-26,2,-8);c.stroke();
    c.strokeStyle='rgba(240,230,200,.65)';c.lineWidth=1.1;
    c.beginPath();c.moveTo(2,-44);c.lineTo(pose===2?12:4,-26);c.lineTo(2,-8);c.stroke();
    // سهم
    if(pose===2){c.strokeStyle='#d9c9a8';c.lineWidth=1.6;c.beginPath();c.moveTo(6,-26);c.lineTo(34,-26);c.stroke();
      c.fillStyle='#cfd6dd';c.beginPath();c.moveTo(40,-26);c.lineTo(33,-29);c.lineTo(33,-23);c.closePath();c.fill();}
    else{c.strokeStyle='#d9c9a8';c.lineWidth=1.6;c.beginPath();c.moveTo(4,-26);c.lineTo(20,-26);c.stroke();
      c.fillStyle='#cfd6dd';c.beginPath();c.moveTo(25,-26);c.lineTo(19,-29);c.lineTo(19,-23);c.closePath();c.fill();}
    // راية
    c.fillStyle=pal.cloth;c.fillRect(-24,-30,2.4,15);
    c.fillStyle=pal.main;c.beginPath();c.moveTo(-21.6,-30);c.lineTo(-10,-28);c.lineTo(-21.6,-23);c.closePath();c.fill();
  }
  c.restore();
  WAR.cache[key]=cv;
  return cv;
}

function warBanner(team){
  const key='ban_'+team;
  if(WAR.cache[key])return WAR.cache[key];
  const cv=document.createElement('canvas');cv.width=60;cv.height=120;
  const c=cv.getContext('2d');const pal=WAR.PAL[team]||WAR.PAL.a;
  c.fillStyle='#5a3d1e';c.fillRect(28,8,4,110);
  c.fillStyle=pal.acc;c.beginPath();c.arc(30,7,4,0,7);c.fill();
  const g=c.createLinearGradient(6,10,54,70);g.addColorStop(0,pal.main);g.addColorStop(1,pal.dark);
  c.fillStyle=g;c.beginPath();c.moveTo(8,14);c.lineTo(52,14);c.lineTo(52,58);c.quadraticCurveTo(30,74,8,58);c.closePath();c.fill();
  c.strokeStyle=pal.acc;c.lineWidth=2;c.stroke();
  c.fillStyle=pal.acc;c.beginPath();c.arc(30,36,9,0,7);c.fill();
  c.fillStyle=pal.dark;c.beginPath();c.arc(30,36,5.5,0,7);c.fill();
  WAR.cache[key]=cv;return cv;
}

/* خلفية ساحة المعركة */
function warBg(c,W,H,t,skyTop,skyBot){
  const g=c.createLinearGradient(0,0,0,H);
  g.addColorStop(0,skyTop||'#2a2a3d');g.addColorStop(.42,'#3d3a34');g.addColorStop(1,skyBot||'#1b1a12');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  // شمس غاربة
  const sg=c.createRadialGradient(W*0.5,H*0.26,0,W*0.5,H*0.26,H*0.75);
  sg.addColorStop(0,'rgba(255,170,80,.35)');sg.addColorStop(.5,'rgba(200,110,50,.12)');sg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=sg;c.fillRect(0,0,W,H);
  // جبال
  const hill=(y,h,col,op)=>{
    c.fillStyle=col;c.globalAlpha=op;c.beginPath();c.moveTo(-20,y);
    for(let x=-20;x<=W+20;x+=W/7){c.lineTo(x,y-h*(0.4+0.6*Math.abs(Math.sin(x*0.006+1))));}
    c.lineTo(W+20,y+H);c.lineTo(-20,y+H);c.closePath();c.fill();c.globalAlpha=1;
  };
  hill(H*0.40,H*0.20,'#252a1c',.9);
  hill(H*0.50,H*0.13,'#1d2416',.95);
  // الأرض
  const gg=c.createLinearGradient(0,H*0.45,0,H);
  gg.addColorStop(0,'#3c4a26');gg.addColorStop(.5,'#33401f');gg.addColorStop(1,'#202a14');
  c.fillStyle=gg;c.fillRect(0,H*0.45,W,H*0.55);
  c.strokeStyle='rgba(255,235,180,.05)';c.lineWidth=1;
  for(let i=1;i<9;i++){const y=H*0.45+Math.pow(i/9,1.7)*H*0.55;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
  // عشب
  // طريق ترابي
  c.fillStyle='rgba(150,124,74,.18)';
  c.beginPath();
  c.moveTo(W*0.16,H*0.46);c.lineTo(W*0.34,H*0.46);c.lineTo(W*0.52,H);
  c.lineTo(W*0.02,H);c.closePath();c.fill();
  // أشجار وصخور على الأطراف
  const tr=(x,y,sc)=>{
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+2*sc,10*sc,3.4*sc,0,0,7);c.fill();
    c.fillStyle='#2a2015';c.fillRect(x-1.6*sc,y-12*sc,3.2*sc,12*sc);
    c.fillStyle='#1f3a17';c.beginPath();c.arc(x,y-20*sc,9*sc,0,7);c.fill();
    c.fillStyle='#2c4d1d';c.beginPath();c.arc(x-2.6*sc,y-24*sc,6*sc,0,7);c.fill();
  };
  const rk=(x,y,sc)=>{
    c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y+1,9*sc,3*sc,0,0,7);c.fill();
    c.fillStyle='#5a5a52';c.beginPath();c.moveTo(x-8*sc,y);c.lineTo(x-3*sc,y-9*sc);c.lineTo(x+5*sc,y-7*sc);c.lineTo(x+8*sc,y);c.closePath();c.fill();
    c.fillStyle='#77776d';c.beginPath();c.moveTo(x-3*sc,y-9*sc);c.lineTo(x+5*sc,y-7*sc);c.lineTo(x+2*sc,y);c.closePath();c.fill();
  };
  for(let i=0;i<9;i++){
    const side=i%2?0:1;
    const x=side?W*(0.03+((i*37)%9)/100):W*(0.88+((i*53)%9)/100);
    const y=H*(0.30+((i*29)%60)/100);
    if(i%3===0)rk(x,y,0.9+((i*7)%5)/10);else tr(x,y,0.8+((i*11)%6)/10);
  }
  // ضباب
  const fg=c.createLinearGradient(0,H*0.42,0,H*0.60);
  fg.addColorStop(0,'rgba(200,205,215,.16)');fg.addColorStop(1,'rgba(200,205,215,0)');
  c.fillStyle=fg;c.fillRect(0,H*0.42,W,H*0.18);
  // ضباب وvignette
  const vg=c.createRadialGradient(W*0.5,H*0.55,H*0.15,W*0.5,H*0.55,H*1.05);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');
  c.fillStyle=vg;c.fillRect(0,0,W,H);
  c.strokeStyle='rgba(120,160,80,.22)';c.lineWidth=1.4;
  for(let i=0;i<70;i++){
    const x=(i*97.3)%W, y=H*0.5+((i*53.7)%(H*0.45));
    const h=3+((i*7)%5);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+1,y-h);c.stroke();
  }
}

/* سور قلعة الخصم في الخلفية */
function warCastle(c,W,H,team){
  const pal=WAR.PAL[team]||WAR.PAL.b;
  const y=H*0.42, x=W*0.5, w=W*0.30, h=H*0.15;
  c.fillStyle='#33352a';c.globalAlpha=.95;
  c.fillRect(x-w/2,y-h,w,h);
  for(let i=0;i<9;i++){c.fillRect(x-w/2+i*(w/9),y-h-H*0.02,w/22,H*0.02);}
  // برجين
  [-1,1].forEach(s=>{
    const tx=x+s*w*0.42;
    c.fillStyle='#3d3f31';c.fillRect(tx-w*0.06,y-h-H*0.05,w*0.12,h+H*0.05);
    c.fillStyle=pal.dark;c.beginPath();c.moveTo(tx-w*0.075,y-h-H*0.05);c.lineTo(tx,y-h-H*0.13);c.lineTo(tx+w*0.075,y-h-H*0.05);c.closePath();c.fill();
  });
  // نوافذ مضاءة
  for(let i=0;i<6;i++){
    const wx=x-w*0.42+i*(w*0.17);
    c.fillStyle='rgba(255,190,90,'+(0.35+0.35*Math.sin(i*2.1))+')';
    c.fillRect(wx,y-h*0.72,w*0.022,h*0.09);
  }
  // باب
  c.fillStyle='#0d0d09';c.beginPath();c.moveTo(x-w*0.05,y);c.lineTo(x-w*0.05,y-h*0.6);c.quadraticCurveTo(x,y-h*0.95,x+w*0.05,y-h*0.6);c.lineTo(x+w*0.05,y);c.closePath();c.fill();
  // مشاعل
  const fl=0.7+0.3*Math.sin(performance.now()*0.006);
  [x-w*0.18,x+w*0.18].forEach((fx,i)=>{
    const rg=c.createRadialGradient(fx,y-h*0.55,0,fx,y-h*0.55,H*0.09);
    rg.addColorStop(0,'rgba(255,180,70,'+(0.55*fl)+')');rg.addColorStop(1,'rgba(255,140,40,0)');
    c.fillStyle=rg;c.beginPath();c.arc(fx,y-h*0.55,H*0.09,0,7);c.fill();
    c.fillStyle='#ffcf6a';c.beginPath();c.ellipse(fx,y-h*0.55,2.4,5*fl,0,0,7);c.fill();
  });
  c.globalAlpha=1;
}

function warSprite(team,type,tier,pose){
  const u=unitSprite(team,type,pose);
  if(u)return u;
  return warSpriteOld(team,type,tier,pose);
}
