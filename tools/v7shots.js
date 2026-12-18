const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DIR=process.env.HOME+'/lords/assets/www';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:800,height:360,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('file://'+DIR+'/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1900);
  await p.evaluate(()=>{S.res={food:8400,wood:7200,stone:5100,ore:3900,gold:2600};S.army={inf:[15,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};renderAll();});
  await sleep(600);
  // 1) الأبطال
  await p.evaluate(()=>{navTo('heroes');});
  await sleep(1000);
  await p.screenshot({path:'/downloads/shots/light/v7-heroes.png'});
  // 2) تجهيز المعركة (شيت المعسكر)
  await p.evaluate(()=>{navTo('nb');});
  await sleep(900);
  await p.evaluate(()=>{if(!(S.world&&S.world.length))worldInit();const sp=S.world.filter(x=>!x.taken)[0];openSpot(sp.id);});
  await sleep(900);
  await p.screenshot({path:'/downloads/shots/light/v7-prep.png'});
  // 3) المعركة النهارية
  await p.evaluate(()=>{const b=document.querySelector('#marchBtn');if(b)b.click();});
  await sleep(500);
  await p.evaluate(()=>{if(S.marches&&S.marches[0])S.marches[0].arrive=Date.now()-500;});
  await sleep(2600);
  await p.screenshot({path:'/downloads/shots/light/v7-battle.png'});
  // 4) شاشة النتيجة
  await p.evaluate(()=>{const x=document.querySelector('#bskip');if(x)x.click();});
  await sleep(1800);
  await p.screenshot({path:'/downloads/shots/light/v7-result.png'});
  const theme=await p.evaluate(()=>({theme:document.documentElement.getAttribute('data-theme'),bg:getComputedStyle(document.body).backgroundColor}));
  console.log(JSON.stringify({errs,theme},null,1));
  await b.close();
})();
