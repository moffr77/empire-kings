/* ===== ملوك الإمبراطورية — فن ساحة المعركة ===== */
'use strict';
/* ===== وحدات 2D!PIXX (CC BY 3.0 — Jana Ochse) ===== */
const UNIT_SHEET={
  inf:{idle:'inf_idle',atk:'inf_atk'},
  rng:{idle:'rng_idle',atk:'rng_atk'},
  cav:{idle:'cav_idle',atk:'cav_atk'},
  sie:{idle:'sie_idle',atk:'sie_atk'}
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
  const night=(document.documentElement.getAttribute('data-theme')!=='day');
  const key='u_'+team+'_'+type+'_'+pose+(night?'_n':'_d');
  if(WAR.cache[key])return WAR.cache[key];
  const set=UNIT_SHEET[type];if(!set)return null;
  const im=unitImg('img/units/'+(team==='b'?'e_':'p_')+(pose===0?set.idle:set.atk)+'.webp');
  if(!im.complete||!im.naturalWidth)return null;
  /* مقياس واحد لكل الوحدات — مش كل صورة بتتمطّ لقزازتها، فالفرسان والرماة بنسب حقيقية */
  const cw=150, ch=230, K=0.30;
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
  const c=cv.getContext('2d');
  const w=im.naturalWidth*K, h=im.naturalHeight*K;
  if(team==='b'){
    /* حدّ نور على الجيش اليمين عشان يقرا جنود مش ظلال */
    c.save();c.globalAlpha=.55;c.filter='brightness(2.6) saturate(.35)';
    c.drawImage(im,(cw-w)/2-1.5,ch-h-1.5,w,h);
    c.restore();c.filter='none';
    c.filter='brightness(1.14) saturate(1.05)';
  }
  if(LOOK)c.filter=lkFilter('unit');
  c.drawImage(im,(cw-w)/2,ch-h,w,h);
  c.filter='none';
  if(night){
    /* الوحدات تتدرّج في نور الليل بدل ما تفضل مضوّية */
    c.globalCompositeOperation='source-atop';
    c.fillStyle=LOOK?(LOOK===LOOKS.frost?'rgba(115,144,192,.10)':'rgba(255,217,166,.045)'):(team==='b'?'rgba(16,22,48,.06)':'rgba(14,20,44,.20)');c.fillRect(0,0,cw,ch);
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
  const im=warBg._im||(warBg._im=(function(){const i=new Image();i.src='img/map/battle.webp';return i;})());
  if(im.complete&&im.naturalWidth){
    const sc=Math.max(W/im.naturalWidth,H/im.naturalHeight);
    const dw=im.naturalWidth*sc, dh=im.naturalHeight*sc;
    c.save();
    if(LOOK)c.filter=lkFilter('ground');
    c.drawImage(im,(W-dw)/2,(H-dh)*0.58,dw,dh);
    c.restore();
  }else{
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,skyTop||'#2a2a3d');g.addColorStop(.42,'#3d3a34');g.addColorStop(1,skyBot||'#1b1a12');
    c.fillStyle=g;c.fillRect(0,0,W,H);
  }
  /* ضباب أفقي عند الأفق يدمج الأرض بالجو */
  const hz=c.createLinearGradient(0,H*0.24,0,H*0.54);
  const hzCfg=LK('haze')||{col:'236,206,166',a:.24};
  hz.addColorStop(0,`rgba(${hzCfg.col},0)`);hz.addColorStop(.5,`rgba(${hzCfg.col},${hzCfg.a})`);hz.addColorStop(1,`rgba(${hzCfg.col},0)`);
  c.fillStyle=hz;c.fillRect(0,H*0.24,W,H*0.30);
  /* مزاج النهار/الليل */
  const day=(document.documentElement.getAttribute('data-theme')==='day');
  c.fillStyle=day?'rgba(255,246,220,.055)':'rgba(10,14,28,.22)';
  c.fillRect(0,0,W,H);
  if(LOOK&&!day){
    const sky=LK('sky'), g=c.createLinearGradient(0,0,0,H*.53);
    g.addColorStop(0,sky.col+'ee'); g.addColorStop(.40,sky.col+'a6'); g.addColorStop(1,sky.col+'00');
    c.fillStyle=g;c.fillRect(0,0,W,H*.53);
    c.fillStyle=LOOK===LOOKS.frost?'rgba(30,52,72,.19)':'rgba(50,59,33,.12)';
    c.fillRect(0,0,W,H);
  }
  /* تظليل الحواف */
  const vg=c.createRadialGradient(W*0.5,H*0.55,H*0.2,W*0.5,H*0.55,H*1.1);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,day?'rgba(40,26,10,.34)':'rgba(0,0,0,.5)');
  c.fillStyle=vg;c.fillRect(0,0,W,H);
}
function warCastle(c,W,H,team){
  const pal=WAR.PAL[team]||WAR.PAL.b;
  const y=H*0.42, x=W*0.5, w=W*0.30, h=H*0.155;
  const _day=(document.documentElement.getAttribute('data-theme')==='day');
  const stone=_day?'#9c8b69':LOOK?'#566274':'#6f6450', stoneD=_day?'#6d6047':LOOK?'#424d5d':'#463f31', stoneL=_day?'#c3b28c':LOOK?'#606d7d':'#8b7e63';
  /* ظل الأرض تحت الحصن */
  const gs=c.createLinearGradient(x-w*0.75,y+2,x-w*0.75,y+h*0.22);
  gs.addColorStop(0,'rgba(6,8,4,.55)');gs.addColorStop(1,'rgba(6,8,4,0)');
  c.fillStyle=gs;c.fillRect(x-w*0.75,y-h*0.02,w*1.5,h*0.24);
  /* السور */
  const wallTop=y-h;
  c.fillStyle=stone;c.fillRect(x-w/2,wallTop,w,h);
  /* نصف الوش القريب أفتح (النور من فوق شمال) */
  c.fillStyle=stoneL;c.fillRect(x-w/2,wallTop,w,h*0.30);
  c.fillStyle='rgba(60,46,26,.30)';c.fillRect(x+w*0.16,wallTop,w*0.34,h);
  /* مداميك */
  c.strokeStyle='rgba(58,44,24,.28)';c.lineWidth=Math.max(.6,H*0.0016);
  for(let i=1;i<5;i++){c.beginPath();c.moveTo(x-w/2,wallTop+h*i/5);c.lineTo(x+w/2,wallTop+h*i/5);c.stroke();}
  for(let i=1;i<10;i++){const px=x-w/2+w*i/10;c.beginPath();c.moveTo(px,wallTop);c.lineTo(px,wallTop+h);c.stroke();}
  /* شرفات */
  const mn=11,mw=w/mn;
  for(let i=0;i<mn;i++){
    const mx=x-w/2+i*mw;
    c.fillStyle=stoneL;c.fillRect(mx+mw*0.16,wallTop-H*0.022,mw*0.66,H*0.024);
    c.fillStyle='rgba(40,30,16,.45)';c.fillRect(mx+mw*0.16,wallTop-H*0.004,mw*0.66,H*0.006);
  }
  /* برجين بمخاريط */
  [-1,1].forEach(s2=>{
    const tx=x+s2*w*0.40, tw=w*0.20, th=h*1.30, ty=wallTop-H*0.05;
    c.fillStyle=stone;c.fillRect(tx-tw/2,ty-th,tw,th+h*0.05);
    c.fillStyle=stoneL;c.fillRect(tx-tw/2,ty-th,tw*0.42,th+h*0.05);
    c.strokeStyle='rgba(58,44,24,.26)';c.lineWidth=Math.max(.6,H*0.0016);
    for(let i=1;i<4;i++){c.beginPath();c.moveTo(tx-tw/2,ty-th+th*i/4);c.lineTo(tx+tw/2,ty-th+th*i/4);c.stroke();}
    /* شرفة البرج */
    for(let i=0;i<3;i++){c.fillStyle=stoneL;c.fillRect(tx-tw*0.5+i*tw*0.34,ty-th-H*0.018,tw*0.26,H*0.02);}
    /* مخروط تراكوتا */
    const rg=c.createLinearGradient(tx-tw*0.62,ty-th-H*0.10,tx+tw*0.62,ty-th);
    rg.addColorStop(0,_day?'#a4402a':'#77301f');rg.addColorStop(1,_day?'#5e2114':'#40170e');
    c.fillStyle=rg;c.beginPath();c.moveTo(tx-tw*0.62,ty-th-H*0.012);c.lineTo(tx,ty-th-H*0.105);c.lineTo(tx+tw*0.62,ty-th-H*0.012);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.moveTo(tx,ty-th-H*0.105);c.lineTo(tx+tw*0.62,ty-th-H*0.012);c.lineTo(tx+tw*0.10,ty-th-H*0.012);c.closePath();c.fill();
    /* راية */
    c.fillStyle=pal.main;c.fillRect(tx+tw*0.18,ty-th+H*0.012,tw*0.30,th*0.34);
    c.fillStyle=pal.acc;c.fillRect(tx+tw*0.18,ty-th+H*0.012,tw*0.30,H*0.004);
  });
  /* نوافذ مضاءة */
  for(let i=0;i<6;i++){
    const wx=x-w*0.36+i*(w*0.145);
    const fl=0.55+0.45*Math.sin(i*2.1+performance.now()*0.002);
    c.fillStyle='rgba(255,186,96,'+(0.35+0.35*fl)+')';
    c.fillRect(wx,wallTop+h*0.26,w*0.022,h*0.10);
  }
  /* الباب */
  c.fillStyle='#20160c';
  c.beginPath();c.moveTo(x-w*0.058,y);c.lineTo(x-w*0.058,y-h*0.62);c.quadraticCurveTo(x,y-h*0.98,x+w*0.058,y-h*0.62);c.lineTo(x+w*0.058,y);c.closePath();c.fill();
  c.strokeStyle='rgba(216,169,79,.5)';c.lineWidth=Math.max(1,H*0.0028);c.stroke();
  /* مشاعل */
  const fl2=0.7+0.3*Math.sin(performance.now()*0.006);
  [x-w*0.20,x+w*0.20].forEach(fx=>{
    const rg2=c.createRadialGradient(fx,y-h*0.55,0,fx,y-h*0.55,H*0.10);
    rg2.addColorStop(0,'rgba(255,180,70,'+(0.60*fl2)+')');rg2.addColorStop(1,'rgba(255,140,40,0)');
    c.fillStyle=rg2;c.beginPath();c.arc(fx,y-h*0.55,H*0.10,0,7);c.fill();
    c.fillStyle='#ffcf6a';c.beginPath();c.ellipse(fx,y-h*0.55,2.2,4.6*fl2,0,0,7);c.fill();
  });
}

function warSprite(team,type,tier,pose){
  const u=unitSprite(team,type,pose);
  if(u)return u;
  return warSpriteOld(team,type,tier,pose);
}
