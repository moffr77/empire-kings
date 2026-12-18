/* ===== طبقة «الشكل» (look) — ألوان وقيم ونور، من غير أي تغيير في الهندسة =====
   مخطوطة ذهبية (gold): نور دافي من فوق شمال، أرض هادية غامقة، وحدات مرفوعة،
   عمق بالحرارة والتشبّع مش بالسطوع.
   ليل صقيعي (frost): نفس بنية القيم بمحيط بارد وذهب أهدى. */
'use strict';
const LOOKS={
  gold:{
    ground:{b:0.77,s:0.67,c:0.97},
    sky:{b:0.70,col:"#0A1126"},
    haze:{col:'44,52,62',a:0.22},
    keep:{b:0.58,s:0.29,blur:0.9,a:0.67},
    unit:{b:1.66,s:1.06,c:0.93},
    bld:{sat:1.10,slope:[1.29,1.19,1.09],inter:[0.050,0.045,0.04]},
    turf:{b:0.82,s:1.02,c:1.10},
    day:{
      ground:{b:0.81,s:0.79,c:0.98}, sky:{b:0.94},
      haze:{col:'112,121,137',a:0.15},
      keep:{b:0.69,s:0.40,blur:0.8,a:0.79},
      unit:{b:1.51,s:1.02,c:0.90},
      bld:{sat:1.06,slope:[1.08,1.04,0.99],inter:[0.02,0.02,0.02]},
      turf:{b:0.96,s:1.02,c:1.06}
    }
  },
  bright:{
    ground:{b:1.06,s:1.30,c:1.03},
    sky:{b:1.15,col:"#5FB8EA"},
    haze:{col:'205,235,250',a:0.16},
    keep:{b:0.95,s:0.90,blur:0.7,a:0.50},
    unit:{b:1.06,s:1.08,c:1.00},
    bld:{sat:1.03,slope:[1.03,1.02,1.00],inter:[0.008,0.007,0.006]},
    turf:{b:1.05,s:1.16,c:1.02},
    day:{
      ground:{b:1.10,s:1.30,c:1.03}, sky:{b:1.10},
      haze:{col:'210,238,252',a:0.14},
      keep:{b:1.05,s:0.95,blur:0.6,a:0.55},
      unit:{b:1.04,s:1.06,c:1.00},
      bld:{sat:1.03,slope:[1.03,1.02,1.00],inter:[0.008,0.007,0.006]},
      turf:{b:1.08,s:1.18,c:1.02}
    }
  },
  frost:{
    ground:{b:0.76,s:0.54,c:0.97},
    sky:{b:0.62,col:"#0B1629"},
    haze:{col:'49,62,82',a:0.24},
    keep:{b:0.56,s:0.22,blur:1.05,a:0.66},
    unit:{b:1.61,s:1.02,c:0.93},
    bld:{sat:0.96,slope:[1.21,1.21,1.24],inter:[0.032,0.043,0.06]},
    turf:{b:0.78,s:0.90,c:1.12},
    day:{
      ground:{b:0.88,s:0.80,c:1.12}, sky:{b:0.98},
      haze:{col:'196,206,224',a:0.14},
      keep:{b:1.00,s:0.42,blur:0.9,a:0.95},
      unit:{b:1.10,s:1.00,c:1.06},
      bld:{sat:0.98,slope:[1.06,1.07,1.10],inter:[0.02,0.03,0.05]},
      turf:{b:0.94,s:0.92,c:1.08}
    }
  }
};
const _lookReq=(new URLSearchParams(location.search).get('look')||'');
const lookName=(_lookReq==='gold'||_lookReq==='frost')?_lookReq:'bright';
const LOOK=LOOKS[lookName];
document.documentElement.setAttribute('data-look',lookName);
function lkIsDay(){return document.documentElement.getAttribute('data-theme')==='day';}
/* L('ground') — القيم الحالية، مع نسخة النهار لو موجودة */
function LK(group){
  if(!LOOK)return null;
  const g=LOOK[group]; if(!g)return null;
  if(lkIsDay()&&LOOK.day&&LOOK.day[group])return LOOK.day[group];
  return g;
}
function lkFilter(group){
  const g=LK(group); if(!g)return 'none';
  return 'brightness('+g.b+')'+(g.s!=null?' saturate('+g.s+')':'')+(g.c!=null?' contrast('+g.c+')':'');
}
