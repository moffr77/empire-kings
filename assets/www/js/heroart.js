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
function heroPortrait(id,size){
  const h=HERO_DEFS[id]||HERO_DEFS[0];
  const p=HERO_ART[id%HERO_ART.length];
  const kind=id%5;
  const s=size||72;
  const g='hp'+id+'_'+Math.round(s)+'_'+Math.floor(Math.random()*1e6);
  const S=(x)=>x;
  let b='';
  b+='<defs><radialGradient id="'+g+'b" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="'+p.bg1+'"/><stop offset="1" stop-color="'+p.bg2+'"/></radialGradient>'+
     '<linearGradient id="'+g+'s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+shade(p.skin,.12)+'"/><stop offset="1" stop-color="'+shade(p.skin,-.22)+'"/></linearGradient>'+
     '<clipPath id="'+g+'c"><circle cx="50" cy="50" r="49"/></clipPath></defs>';
  b+='<g clip-path="url(#'+g+'c)">';
  b+='<rect width="100" height="100" fill="url(#'+g+'b)"/>';
  b+='<circle cx="50" cy="34" r="30" fill="#ffffff10"/>';
  // الكتفين والجسم
  b+='<path d="M8 104 q6-34 42-34 q36 0 42 34 z" fill="'+p.cloth+'"/>';
  b+='<path d="M8 104 q6-34 42-34 q36 0 42 34 z" fill="none" stroke="'+p.acc+'" stroke-width="1.6" opacity=".8"/>';
  b+='<path d="M50 70 v34" stroke="'+shade(p.cloth,-.35)+'" stroke-width="1.6" opacity=".7"/>';
  // رقبة
  b+='<path d="M42 58 h16 v12 q-8 6 -16 0 z" fill="'+shade(p.skin,-.18)+'"/>';
  // الرأس
  b+='<ellipse cx="50" cy="42" rx="17" ry="19.5" fill="url(#'+g+'s)"/>';
  // أذنان
  b+='<ellipse cx="33" cy="44" rx="3" ry="4.4" fill="'+shade(p.skin,-.1)+'"/><ellipse cx="67" cy="44" rx="3" ry="4.4" fill="'+shade(p.skin,-.1)+'"/>';
  // عيون
  b+='<ellipse cx="43" cy="42" rx="2.6" ry="2.2" fill="#20140c"/><ellipse cx="57" cy="42" rx="2.6" ry="2.2" fill="#20140c"/>';
  b+='<circle cx="43.8" cy="41.4" r=".8" fill="#fff" opacity=".85"/><circle cx="57.8" cy="41.4" r=".8" fill="#fff" opacity=".85"/>';
  // حواجب
  b+='<path d="M39 37.6 q4-2.4 8 0" stroke="'+p.hair+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  b+='<path d="M53 37.6 q4-2.4 8 0" stroke="'+p.hair+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  // أنف وفم
  b+='<path d="M50 44 l-1.6 5 q1.6 1.4 3.2 0" stroke="'+shade(p.skin,-.35)+'" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
  b+='<path d="M45.6 53 q4.4 2.6 8.8 0" stroke="#8a4a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  if(kind===0){
    // خوذة فولاذية بحزام ذهبي + درع
    b+='<path d="M31 40 q0-24 19-24 q19 0 19 24 q-6-6 -19-6 q-13 0 -19 6 z" fill="#b8c3cf"/>';
    b+='<path d="M31 40 q0-24 19-24 q19 0 19 24" fill="none" stroke="#7c8794" stroke-width="1.4"/>';
    b+='<rect x="31" y="34" width="38" height="4.6" rx="2" fill="'+p.acc+'"/>';
    b+='<rect x="47.6" y="30" width="4.8" height="18" rx="2" fill="#9aa6b2"/>';
    b+='<path d="M40 56 q10 8 20 0 q-2 8 -10 8 q-8 0 -10-8z" fill="'+p.hair+'"/>';
    b+='<circle cx="20" cy="86" r="15" fill="'+p.acc+'" opacity=".95"/><circle cx="20" cy="86" r="11" fill="'+p.cloth+'"/>';
    b+='<circle cx="20" cy="86" r="4" fill="'+p.acc+'"/>';
  }else if(kind===1){
    // رامية: شعر داكن + عصابة + قوس
    b+='<path d="M31 42 q0-26 19-26 q19 0 19 26 q-4-10 -19-10 q-15 0 -19 10z" fill="'+p.hair+'"/>';
    b+='<path d="M29 40 q21-12 42 0 q-2-8 -8-11 q-13-7 -26 0 q-6 3 -8 11z" fill="'+shade(p.hair,-.2)+'"/>';
    b+='<path d="M28 36 q22-10 44 0" stroke="'+p.acc+'" stroke-width="3" fill="none" stroke-linecap="round"/>';
    b+='<path d="M40 57 q10 7 20 0 q-4 6 -10 6 q-6 0 -10-6z" fill="#a8534a" opacity=".55"/>';
    b+='<path d="M74 34 q14 20 0 44" stroke="#8a6431" stroke-width="3" fill="none" stroke-linecap="round"/>';
    b+='<path d="M74 34 l-2 44" stroke="#e6dfc8" stroke-width=".9" opacity=".8"/>';
    b+='<path d="M18 60 l10 8 -10 8" stroke="'+p.cloth+'" stroke-width="6" fill="none" opacity=".9"/>';
  }else if(kind===2){
    // فارس: خوذة بريشة
    b+='<path d="M31 40 q0-24 19-24 q19 0 19 24 q-8-5 -19-5 q-11 0 -19 5z" fill="#d8b06a"/>';
    b+='<path d="M31 40 q0-24 19-24 q19 0 19 24" fill="none" stroke="#8a6431" stroke-width="1.3"/>';
    b+='<path d="M48 16 q4-14 12-14 q-2 8 2 12 q-8 2 -14 2z" fill="#c8402e"/>';
    b+='<rect x="47.4" y="30" width="5.2" height="16" rx="2.4" fill="#c9a24a"/>';
    b+='<path d="M40 55 q10 9 20 0 q-2 9 -10 9 q-8 0 -10-9z" fill="'+p.hair+'"/>';
    b+='<path d="M76 100 l-14-34" stroke="#8a6431" stroke-width="3.4" stroke-linecap="round"/>';
    b+='<path d="M78 100 l-13-32" stroke="'+p.acc+'" stroke-width="1" opacity=".7"/>';
    b+='<path d="M14 96 q6-16 14-18 q-2 10 2 18z" fill="'+p.acc+'" opacity=".9"/>';
  }else if(kind===3){
    // مهندس: صلعة وجزمة ولحية رمادية + نظارة على الجبهة
    b+='<path d="M32 44 q0-22 18-22 q18 0 18 22 q-6-8 -18-8 q-12 0 -18 8z" fill="'+p.hair+'"/>';
    b+='<ellipse cx="50" cy="26" rx="14" ry="8" fill="'+shade(p.skin,.08)+'"/>';
    b+='<path d="M36 56 q14 12 28 0 q-2 14 -14 14 q-12 0 -14-14z" fill="'+p.hair+'"/>';
    b+='<path d="M40 52 q10 5 20 0" stroke="'+p.hair+'" stroke-width="2.6" fill="none"/>';
    b+='<circle cx="40" cy="29" r="5" fill="none" stroke="#4a4a4a" stroke-width="1.8"/>';
    b+='<circle cx="60" cy="29" r="5" fill="none" stroke="#4a4a4a" stroke-width="1.8"/>';
    b+='<path d="M45 29 h10" stroke="#4a4a4a" stroke-width="1.8"/>';
    b+='<path d="M20 100 l6-24 h10 l-6 24z" fill="#8a6431"/>';
    b+='<rect x="22" y="68" width="14" height="8" rx="2" fill="#b8c3cf"/>';
  }else{
    // حكيم: قلنسوة زرقاء ولحية بيضاء وعصا بجوهرة
    b+='<path d="M30 42 q0-26 20-26 q20 0 20 26 q-9-7 -20-7 q-11 0 -20 7z" fill="'+shade(p.cloth,-.1)+'"/>';
    b+='<path d="M30 42 q0-26 20-26 q20 0 20 26" fill="none" stroke="'+p.acc+'" stroke-width="1.5"/>';
    b+='<path d="M34 58 q16 18 32 0 q-1 20 -16 20 q-15 0 -16-20z" fill="'+p.hair+'"/>';
    b+='<path d="M42 54 q8 4 16 0" stroke="'+p.hair+'" stroke-width="3" fill="none"/>';
    b+='<circle cx="43" cy="42" r="4.6" fill="none" stroke="#d8d2c4" stroke-width="1.2" opacity=".8"/>';
    b+='<circle cx="57" cy="42" r="4.6" fill="none" stroke="#d8d2c4" stroke-width="1.2" opacity=".8"/>';
    b+='<path d="M74 100 v-42" stroke="#6b4a24" stroke-width="3.4" stroke-linecap="round"/>';
    b+='<circle cx="74" cy="54" r="6" fill="'+p.acc+'"/><circle cx="74" cy="54" r="11" fill="'+p.acc+'" opacity=".22"/>';
  }
  // إطار داخلي
  b+='<circle cx="50" cy="50" r="47" fill="none" stroke="#00000055" stroke-width="3"/>';
  b+='</g>';
  return '<svg viewBox="0 0 100 100" width="'+s+'" height="'+s+'" style="display:block;border-radius:50%">'+b+'</svg>';
}
/* صور الأبطال الحقيقية (PNG مربعة ٥١٢×٥١٢ في img/heroes/h<رقم>.png).
   سجّل رقم البطل هنا وصورته تظهر مكان الرسم، ولو مفيش صورة يفضل الـSVG كاحتياطي. */
const HERO_IMG={};
function heroHasImg(id){return !!HERO_IMG[id];}
function heroAvatar(id,size,border){
  const img=heroHasImg(id);
  const st='width:'+size+'px;height:'+size+'px'+(border?';border-color:'+border:'')+
    (img?';background-image:url(img/heroes/h'+id+'.png);background-size:cover;background-position:center 20%':'');
  return '<span class="hav'+(border?' hav-b':'')+(img?' hav-img':'')+'" style="'+st+'">'+(img?'':heroPortrait(id,size))+'</span>';
}
