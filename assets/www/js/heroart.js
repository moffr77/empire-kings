/* ===== ملوك الإمبراطورية — صور الأبطال ===== */
'use strict';
const SKIN_TONES=['#e6b98d','#d9a374','#c99a72','#e2b184','#b98a62','#dfae80'];
const CLOTH_COLS=['#2f5f9e','#3d5a34','#7a4a1c','#5a4632','#2a4a6b','#6b2f3f','#3f5f4a','#4a3a6b','#6b5a2a','#2f4f5f'];
const ACC_COLS=['#e8c877','#a9d18a','#f2c14e','#b6a6c9','#7ad1ff','#ffb27a','#9fe8c0','#d0a8ff','#ffd0a0','#a8d8e8'];
const HERO_ART=(function(){
  const out=[];
  for(let i=0;i<20;i++){
    const cloth=CLOTH_COLS[i%CLOTH_COLS.length];
    const acc=ACC_COLS[(i*3)%ACC_COLS.length];
    out.push({skin:SKIN_TONES[i%SKIN_TONES.length],
      hair:i%3===0?'#2b1c12':i%3===1?'#4a2a12':'#1d1410',
      acc:acc,cloth:cloth,bg1:shade(cloth,.35),bg2:'#0b0d14'});
  }
  return out;
})();
let _hpid=0;
const FEMALE_IDS=[1,8,12,15,17,19];
function heroPortrait(id,size){
  const d=HERO_DEFS[id]||HERO_DEFS[0];
  const p=HERO_ART[id%HERO_ART.length];
  const cls=d.cls||'inf', fem=FEMALE_IDS.indexOf(id)>=0;
  const E=id%4, BR=(id*3)%5, MO=(id*5)%4, NS=id%3, JW=(id*7)%4, HA=(id*11)%5;
  const faceW=[15.9,16.7,17.2,16.3][JW], faceH=[18.2,18.9,17.8,19.3][JW];
  const old=id===4||id===10||id===13;
  const hairC=old?'#b9b3a6':p.hair;
  const irisC=['#241609','#2a1c10','#1b2a1e','#2b1a24'][id%4];
  const s=size||72, g='hp'+(++_hpid);
  const acc=p.acc, cloth=p.cloth, hair=p.hair;
  const skin1=shade(p.skin,.16), skin2=shade(p.skin,-.28);
  /* 0.7.0: خلفية البورتريه فاتحة وملوّنة بدل الأسود */
  const bright=true;
  const night=document.documentElement.getAttribute('data-theme')!=='day';
  const bgA=night?shade(acc,.34):shade(acc,.62);
  const bgB=night?shade(cloth,.30):shade(acc,.22);
  const bgC=night?shade(cloth,.02):shade(cloth,.42);
  let b='';
  b+='<defs>'+
    '<radialGradient id="'+g+'b" cx=".42" cy=".24" r=".95"><stop offset="0" stop-color="'+bgA+'"/><stop offset=".5" stop-color="'+bgB+'"/><stop offset="1" stop-color="'+bgC+'"/></radialGradient>'+
    '<linearGradient id="'+g+'s" x1=".18" y1="0" x2=".86" y2="1"><stop offset="0" stop-color="'+skin1+'"/><stop offset=".5" stop-color="'+p.skin+'"/><stop offset="1" stop-color="'+skin2+'"/></linearGradient>'+
    '<linearGradient id="'+g+'m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+shade(cloth,.2)+'"/><stop offset="1" stop-color="'+shade(cloth,-.5)+'"/></linearGradient>'+
    '<linearGradient id="'+g+'v" x1="0" y1=".5" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="'+(night?'0.26':'0.14')+'"/></linearGradient>'+
    '<clipPath id="'+g+'c"><circle cx="50" cy="50" r="49"/></clipPath></defs>';
  b+='<g clip-path="url(#'+g+'c)">';
  b+='<rect width="100" height="100" fill="url(#'+g+'b)"/>';
  b+='<circle cx="50" cy="38" r="27" fill="#fff" opacity=".055"/>';
  // شعر طويل للنساء (خلف الرأس)
  if(fem)b+='<path d="M30 40 q0-25 20-25 q20 0 20 25 l-1 26 q-5-8 -7-20 q-12 6 -24 0 q-2 12 -7 20 z" fill="'+shade(hair,-.12)+'"/>';
  // الجذع والكتفين
  b+='<path d="M2 104 q9-31 26-37 l22-5 l22 5 q17 6 26 37 z" fill="url(#'+g+'m)"/>';
  b+='<path d="M36 65 q14 11 28 0 l-3 11 q-11 7 -22 0 z" fill="'+shade(cloth,-.55)+'" stroke="'+acc+'" stroke-width=".9"/>';
  b+='<ellipse cx="23" cy="78" rx="13.5" ry="9.5" fill="'+shade(cloth,-.08)+'" stroke="'+acc+'" stroke-width="1.1"/>';
  b+='<ellipse cx="77" cy="78" rx="13.5" ry="9.5" fill="'+shade(cloth,-.3)+'" stroke="'+shade(acc,-.3)+'" stroke-width="1.1"/>';
  b+='<path d="M50 66 v38" stroke="#00000055" stroke-width="1.4"/>';
  // الرقبة
  b+='<path d="M43 55 h14 v13 q-7 5 -14 0 z" fill="'+shade(p.skin,-.22)+'"/>';
  b+='<path d="M43 55 h14 v6 q-7 4 -14 0 z" fill="#00000030"/>';
  // الرأس
  b+='<ellipse cx="50" cy="40" rx="'+faceW+'" ry="'+faceH+'" fill="url(#'+g+'s)"/>';
  b+='<ellipse cx="'+(50-faceW+0.6)+'" cy="42" rx="3" ry="4.4" fill="'+shade(p.skin,-.12)+'"/><ellipse cx="'+(50+faceW-0.6)+'" cy="42" rx="3" ry="4.4" fill="'+shade(p.skin,-.2)+'"/>';
  const ey=40.4, ex1=43.6, ex2=56.4;
  const rxE=[3.5,2.9,3.8,3.3][E], ryE=[2.7,2.9,2.0,2.3][E];
  b+='<ellipse cx="'+ex1+'" cy="'+ey+'" rx="'+rxE+'" ry="'+ryE+'" fill="#f7f1e6"/><ellipse cx="'+ex2+'" cy="'+ey+'" rx="'+rxE+'" ry="'+ryE+'" fill="#efe8db"/>';
  b+='<circle cx="'+(ex1+0.3)+'" cy="'+(ey+0.3)+'" r="'+[1.95,2.1,1.75,1.85][E]+'" fill="'+irisC+'"/><circle cx="'+(ex2+0.3)+'" cy="'+(ey+0.3)+'" r="'+[1.95,2.1,1.75,1.85][E]+'" fill="'+irisC+'"/>';
  b+='<circle cx="'+(ex1+1.1)+'" cy="'+(ey-0.5)+'" r=".72" fill="#fff" opacity=".95"/><circle cx="'+(ex2+1.1)+'" cy="'+(ey-0.5)+'" r=".72" fill="#fff" opacity=".9"/>';
  if(E===2)b+='<path d="M'+(ex1-rxE)+' '+(ey-1.4)+' q'+rxE+' -2.2 '+(rxE*2)+' 0" stroke="'+shade(p.skin,-.45)+'" stroke-width="1.2" fill="none"/><path d="M'+(ex2-rxE)+' '+(ey-1.4)+' q'+rxE+' -2.2 '+(rxE*2)+' 0" stroke="'+shade(p.skin,-.45)+'" stroke-width="1.2" fill="none"/>';
  if(E===3)b+='<path d="M'+(ex1-rxE-0.4)+' '+(ey-1.2)+' q'+(rxE+0.4)+' -3 '+(rxE*2+0.8)+' -0.4" stroke="'+shade(p.skin,-.4)+'" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M'+(ex2-rxE-0.4)+' '+(ey-1.2)+' q'+(rxE+0.4)+' -3 '+(rxE*2+0.8)+' -0.4" stroke="'+shade(p.skin,-.4)+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  const bt=[1.6,2.2,2.6,1.9,2.4][BR], ba=[-1.5,-0.6,0.7,1.6,0][BR], barc=[-2.8,-2.1,-1.5,-3.1,-2.3][BR];
  b+='<path d="M39.2 '+(35.4+ba)+' q4.7 '+barc+' 9.4 0" stroke="'+hairC+'" stroke-width="'+bt+'" fill="none" stroke-linecap="round"/>';
  b+='<path d="M51.4 '+(35.4-ba)+' q4.7 '+barc+' 9.4 0" stroke="'+hairC+'" stroke-width="'+bt+'" fill="none" stroke-linecap="round"/>';
  const nL=[4.8,5.6,6.2][NS], nW=[1.5,1.7,1.3][NS];
  b+='<path d="M50 41 l-'+nW+' '+nL+' q'+(nW+0.2)+' 1.6 '+(nW*2+0.1)+' .2" stroke="'+shade(p.skin,-.42)+'" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
  const my=51.4;
  if(MO===0)b+='<path d="M45.7 '+my+' q4.3 1.6 8.6 0" stroke="#8d4a3c" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  else if(MO===1)b+='<path d="M45.5 '+my+' q4.5 3.4 9 0" stroke="#8d4a3c" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  else if(MO===2)b+='<path d="M45.8 '+my+' h8.4" stroke="#8d4a3c" stroke-width="1.5" stroke-linecap="round"/>';
  else b+='<path d="M45.4 '+(my+0.6)+' q4.8 2.4 8.8 -1" stroke="#8d4a3c" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  b+='<path d="M40 49 q10 13 20 0 q-2.6 10 -10 10 q-7.4 0 -10-10z" fill="#000" opacity=".07"/>';
  b+='<ellipse cx="57.4" cy="45.4" rx="5" ry="3.2" fill="#fff" opacity=".06"/>';
  if(old){
    b+='<path d="M42 33 q8-2 16 0M43 36 q7-1.6 14 0" stroke="'+shade(p.skin,-.3)+'" stroke-width=".8" fill="none" opacity=".6"/>';
    b+='<path d="M40 44 q2 2 1 4M60 44 q-2 2 -1 4" stroke="'+shade(p.skin,-.3)+'" stroke-width=".7" fill="none" opacity=".55"/>';
  }
  if(!fem){
    const H=HA%4;
    if(H===1)b+='<path d="M39 50 q11 16 22 0 q-2 13 -11 13 q-9 0 -11-13z" fill="'+shade(hairC,.05)+'" opacity=".33"/>';
    else if(H===2)b+='<path d="M41 53 q9 14 18 0 q-1 12 -9 12 q-8 0 -9-12z" fill="'+shade(hairC,.05)+'" opacity=".9"/>'+
      '<path d="M46.4 50.4 q3.6 1.6 7.2 0" stroke="'+shade(hairC,.08)+'" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
    else if(H===3)b+='<path d="M37 46 q13 20 26 0 q0 17 -13 17 q-13 0 -13-17z" fill="'+shade(hairC,.04)+'" opacity=".95"/>'+
      '<path d="M45.6 50.2 q4.4 1.8 8.8 0" stroke="'+shade(hairC,.1)+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  }else{
    const HS=id%3;
    if(HS===0)b+='<path d="M31 34 q19-13 38 0 q-3-9 -19-9 q-16 0 -19 9z" fill="'+shade(hair,.05)+'"/>';
    else if(HS===1)b+='<path d="M32 33 q18-12 36 0 q-2-8 -18-8 q-16 0 -18 8z" fill="'+shade(hair,.08)+'"/><circle cx="50" cy="15" r="6" fill="'+shade(hair,.05)+'"/>';
    else b+='<path d="M30 36 q20-14 40 0 q-4-11 -20-11 q-16 0 -20 11z" fill="'+shade(hair,.06)+'"/>';
  }
  // غطاء الرأس حسب الفئة
  if(cls==='inf'){
    b+='<path d="M32 38 q0-25 18-25 q18 0 18 25 q-5-5 -18-5 q-13 0 -18 5z" fill="#c3ccd8"/>';
    b+='<path d="M32 38 q0-25 18-25 q18 0 18 25" fill="none" stroke="#7e8a98" stroke-width="1.4"/>';
    b+='<rect x="32" y="30.6" width="36" height="5.2" rx="2.6" fill="'+acc+'"/>';
    b+='<rect x="47.2" y="26" width="5.6" height="21" rx="2.8" fill="#adb9c5" stroke="#7e8a98" stroke-width=".8"/>';
    b+='<path d="M31.5 34 q-3.4 7 -1.2 11.5" stroke="#9aa6b2" stroke-width="3" fill="none" stroke-linecap="round"/>';
    b+='<path d="M68.5 34 q3.4 7 1.2 11.5" stroke="#8b97a4" stroke-width="3" fill="none" stroke-linecap="round"/>';
    b+='<path d="M74 96 l-9-30" stroke="#c3ccd8" stroke-width="3.4" stroke-linecap="round"/>';
    b+='<path d="M76 97 l-9-30" stroke="'+acc+'" stroke-width="1.1" opacity=".8"/>';
  }else if(cls==='rng'){
    b+='<path d="M28 44 q0-31 22-31 q22 0 22 31 q-6-10 -22-10 q-16 0 -22 10z" fill="'+shade(cloth,.05)+'"/>';
    b+='<path d="M28 44 q0-31 22-31 q22 0 22 31" fill="none" stroke="'+shade(cloth,-.45)+'" stroke-width="1.2"/>';
    b+='<path d="M33 39 q17-11 34 0 q-4-8 -17-8 q-13 0 -17 8z" fill="#00000033"/>';
    b+='<path d="M29 37 q21-9 42 0" stroke="'+acc+'" stroke-width="2.8" fill="none" stroke-linecap="round" opacity=".95"/>';
    b+='<path d="M78 30 q13 21 0 44" stroke="#8a6431" stroke-width="3" fill="none" stroke-linecap="round"/>';
    b+='<path d="M78 30 l-1.6 44" stroke="#efe8d6" stroke-width=".9" opacity=".85"/>';
    b+='<path d="M14 96 q5-15 13-17 q-2 10 2 17z" fill="'+shade(cloth,-.3)+'"/>';
  }else if(cls==='cav'){
    b+='<path d="M31 39 q0-27 19-27 q19 0 19 27 q-8-6 -19-6 q-11 0 -19 6z" fill="#a8874a"/>';
    b+='<path d="M31 39 q0-27 19-27 q19 0 19 27" fill="none" stroke="#8a6431" stroke-width="1.5"/>';
    b+='<path d="M31 36 q19-7 38 0" stroke="#e8c877" stroke-width="2.6" fill="none"/>';
    b+='<path d="M34 22 q16-6 32 0" stroke="#c9a55e" stroke-width="1.6" fill="none" opacity=".7"/>';
    b+='<path d="M47 15 q2-14 12-14 q-4 7 1 11 q-6 5 -13 3z" fill="#c8402e"/>';
    b+='<path d="M52 13 q3-9 8-10" stroke="#8c2a1e" stroke-width="1.2" fill="none"/>';
    b+='<rect x="47.2" y="29" width="5.6" height="20" rx="2.8" fill="#e6c684" stroke="#8a6431" stroke-width=".8"/>';
    b+='<path d="M30.5 33 q-3.4 8 -1 14" stroke="#b8955a" stroke-width="3" fill="none" stroke-linecap="round"/>';
    b+='<path d="M69.5 33 q3.4 8 1 14" stroke="#a5854e" stroke-width="3" fill="none" stroke-linecap="round"/>';
    b+='<path d="M12 98 l14-30" stroke="#8a6431" stroke-width="3.2" stroke-linecap="round"/>';
    b+='<path d="M9 70 l6-4 l3 7 z" fill="'+shade(acc,.1)+'"/>';
  }else if(cls==='sie'){
    b+='<path d="M30 40 q0-25 20-25 q20 0 20 25 q-6-4 -20-4 q-14 0 -20 4z" fill="#6d4b2a"/>';
    b+='<path d="M30 40 q0-25 20-25 q20 0 20 25" fill="none" stroke="#422c17" stroke-width="1.3"/>';
    b+='<path d="M30 39 q20-7 40 0" stroke="'+acc+'" stroke-width="2.4" fill="none"/>';
    b+='<circle cx="41" cy="30" r="5.2" fill="#2a2f36" stroke="#c9a24a" stroke-width="1.3"/>';
    b+='<circle cx="59" cy="30" r="5.2" fill="#2a2f36" stroke="#c9a24a" stroke-width="1.3"/>';
    b+='<path d="M46.2 30 h7.6" stroke="#c9a24a" stroke-width="1.5"/>';
    b+='<path d="M20 98 l5-26 h11 l-5 26z" fill="#4a3a2a"/>';
    b+='<rect x="21" y="66" width="15" height="7" rx="2" fill="#b8c3cf"/>';
  }
  b+='<rect width="100" height="100" fill="url(#'+g+'v)"/>';
  b+='</g>';
  b+='<circle cx="50" cy="50" r="47.6" fill="none" stroke="'+acc+'" stroke-width="1.9" opacity=".85"/>';
  b+='<circle cx="50" cy="50" r="49" fill="none" stroke="rgba(90,64,20,.22)" stroke-width="2"/>';
  return '<svg viewBox="0 0 100 100" width="'+s+'" height="'+s+'" style="display:block;border-radius:50%">'+b+'</svg>';
}
function heroAvatar(id,size,border){
  const st='width:'+size+'px;height:'+size+'px'+(border?';border-color:'+border:'');
  return '<span class="hav'+(border?' hav-b':'')+'" style="'+st+'">'+heroPortrait(id,size)+'</span>';
}
