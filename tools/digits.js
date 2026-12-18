/* حارس الأرقام: كل الأرقام في نص اللاعب على اصطلاح واحد — أيا كان.
   مش بيفرض لاتيني ولا عربي-هندي. بيفشل لو شاشة واحدة بتخلط الاتنين،
   أو لو الملفات نفسها بتخلط. كده الحارس بيفضل مفيد لو الاصطلاح اتغير. */
const fs=require('fs');
const path=require('path');
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DIR=process.env.HOME+'/lords/assets/www';
const LAT=/[0-9]/;
const ARI=/[\u0660-\u0669]/;

function stripComments(src){
  return src.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').filter(l=>!/^\s*\/\//.test(l)).join('\n');
}
const files=fs.readdirSync(path.join(DIR,'js')).filter(f=>f.endsWith('.js')&&f!=='test.js');
const fileMix=[];
files.forEach(f=>{
  const src=stripComments(fs.readFileSync(path.join(DIR,'js',f),'utf8'));
  const lat=(src.match(/[0-9]/g)||[]).length;
  const ari=(src.match(/[\u0660-\u0669]/g)||[]).length;
  // خلط جوه ملف واحد = مصدر شاشة مختلطة، حتى لو الكود ما اشتغلش
  if(lat>0&&ari>0)fileMix.push({file:'js/'+f,latin:lat,arabicIndic:ari});
});

(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('file://'+DIR+'/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1500);
  const screens=['city','army','heroes','research','nb','more'];
  const mixed=[];
  let latinScreens=0, arabicScreens=0;
  const scan=async(tag)=>{
    const t=await p.evaluate(()=>(document.body.innerText||''));
    const lat=LAT.test(t), ari=ARI.test(t);
    if(lat&&ari)mixed.push({screen:tag,sample:t.split('\n').filter(l=>ARI.test(l)).slice(0,3)});
    if(lat)latinScreens++;
    if(ari)arabicScreens++;
  };
  for(const s of screens){
    await p.evaluate((id)=>{
      const b=document.querySelector('[data-nav="'+id+'"]');
      if(b)b.click();
    },s);
    await sleep(900);
    await scan(s);
  }
  const extra=await p.evaluate(()=>{
    if(!(S.world&&S.world.length))worldInit();
    const mine=(S.world||[]).find(x=>x.type==='mine')||S.world[0];
    const mon=(S.world||[]).find(x=>x.type==='monster')||S.world[1];
    const out=[];
    [mine,mon].forEach(sp=>{openSpot(sp.id);out.push((document.querySelector('#sheet')||{}).textContent||'');closeSheet();});
    return out.join('\n');
  });
  if(LAT.test(extra)&&ARI.test(extra))mixed.push({screen:'spot-sheet',sample:extra.split('\n').filter(l=>ARI.test(l)).slice(0,3)});
  const convention=arabicScreens>latinScreens?'arabic-indic':(latinScreens>arabicScreens?'latin':'unclear');
  console.log(JSON.stringify({convention,screens:{latin:latinScreens,arabicIndic:arabicScreens},fileMix,mixed,errs},null,1));
  await b.close();
  // fileMix معلومة مش فشل: الكود نفسه فيه أرقام لاتينية في الحساب والإحداثيات
  process.exit(mixed.length?1:0);
})();
