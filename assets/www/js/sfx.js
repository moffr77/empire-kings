/* ===== EMPIRE KINGS — مؤثرات صوتية مولّدة (WebAudio، بدون ملفات ولا إنترنت) ===== */
'use strict';
let __ac=null;
function sfxOn(){return !(typeof S!=='undefined'&&S&&S.sound&&S.sound.on===false);}
function sfxVol(){const v=(typeof S!=='undefined'&&S&&S.sound&&typeof S.sound.vol==='number')?S.sound.vol:0.6;return Math.max(0,Math.min(1,v));}
function __acx(){
  if(__ac)return __ac;
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;__ac=new AC();}catch(e){__ac=null;}
  return __ac;
}
function sfx(name){
  if(!sfxOn())return;
  const ac=__acx();if(!ac)return;
  if(ac.state==='suspended'){try{ac.resume();}catch(e){}}
  const t0=ac.currentTime, base=sfxVol()*0.5;
  const tone=(f1,f2,dur,type,amp,delay)=>{
    const o=ac.createOscillator(), g=ac.createGain(), st=t0+(delay||0);
    o.type=type||'sine';
    o.frequency.setValueAtTime(f1,st);
    if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(30,f2),st+dur);
    g.gain.setValueAtTime(0.0001,st);
    g.gain.linearRampToValueAtTime(Math.max(0.0002,base*(amp==null?1:amp)),st+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,st+dur);
    o.connect(g);g.connect(ac.destination);
    o.start(st);o.stop(st+dur+0.03);
  };
  if(name==='tap')tone(520,660,0.09,'triangle',0.5);
  else if(name==='build'){tone(300,220,0.16,'sawtooth',0.4);tone(430,300,0.2,'sawtooth',0.3,0.1);}
  else if(name==='train'){tone(380,500,0.12,'square',0.3);tone(500,640,0.12,'square',0.26,0.11);}
  else if(name==='battle'){tone(190,90,0.5,'sawtooth',0.45);}
  else if(name==='win'){[523,659,784,1046].forEach((f,i)=>tone(f,f,0.22,'triangle',0.45,i*0.11));}
  else if(name==='lose'){[392,330,262].forEach((f,i)=>tone(f,f*0.98,0.28,'sine',0.4,i*0.14));}
  else if(name==='done')tone(660,880,0.14,'triangle',0.4);
  else tone(440,440,0.1,'sine',0.4);
}
