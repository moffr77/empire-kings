/* ===== EMPIRE KINGS — الهوية البصرية ===== */
'use strict';
function crestSvg(size){
  const s=size||120, g='ck'+Math.floor(Math.random()*1e6);
  let b='';
  b+='<defs>'+
    '<linearGradient id="'+g+'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".45" stop-color="#e8c877"/><stop offset="1" stop-color="#a9762a"/></linearGradient>'+
    '<linearGradient id="'+g+'d" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#1c2b45"/><stop offset="1" stop-color="#0a1220"/></linearGradient>'+
    '<linearGradient id="'+g+'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8402e"/><stop offset="1" stop-color="#7a1c12"/></linearGradient>'+
    '</defs>';
  // سيفان متقاطعان
  b+='<g stroke="'+'url(#'+g+'g)'+'" stroke-width="4" stroke-linecap="round">'+
    '<line x1="18" y1="96" x2="82" y2="20"/><line x1="82" y1="96" x2="18" y2="20"/></g>';
  b+='<g fill="#8f6a2c"><circle cx="18" cy="96" r="4"/><circle cx="82" cy="96" r="4"/></g>';
  // درع
  b+='<path d="M50 12 L86 24 V56 q0 30 -36 42 q-36 -12 -36 -42 V24 Z" fill="url(#'+g+'d)" stroke="url(#'+g+'g)" stroke-width="4"/>';
  b+='<path d="M50 22 L78 31 V56 q0 24 -28 34 q-28 -10 -28 -34 V31 Z" fill="none" stroke="#e8c87755" stroke-width="1.6"/>';
  // تاج
  b+='<path d="M30 52 L34 34 L42 45 L50 28 L58 45 L66 34 L70 52 Z" fill="url(#'+g+'g)" stroke="#8f6a2c" stroke-width="1.6" stroke-linejoin="round"/>';
  b+='<rect x="30" y="52" width="40" height="7" rx="2.5" fill="url(#'+g+'g)" stroke="#8f6a2c" stroke-width="1.2"/>';
  b+='<circle cx="50" cy="28" r="2.6" fill="#fff3c4"/><circle cx="34" cy="34" r="2" fill="#fff3c4"/><circle cx="66" cy="34" r="2" fill="#fff3c4"/>';
  // شريط أحمر
  b+='<path d="M40 66 q10 6 20 0 l0 8 q-10 6 -20 0 z" fill="url(#'+g+'r)" opacity=".9"/>';
  return '<svg viewBox="0 0 100 100" width="'+s+'" height="'+s+'" style="display:block">'+b+'</svg>';
}
function crestHtml(size){return '<span class="crest" style="width:'+size+'px;height:'+size+'px">'+crestSvg(size)+'</span>';}
