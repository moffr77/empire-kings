const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:900,height:450,deviceScaleFactor:2});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(900);
  /* أول شاشة view في عمر الصفحة = لحظة ما أنيميشن fadein بيبدأ */
  await p.evaluate(()=>{S.hintOff=true;openSettings();});
  await sleep(55);
  const o1=await p.evaluate(()=>getComputedStyle(document.querySelector('#view')).opacity);
  await p.screenshot({path:'/downloads/shots/light/n21-set-fade-proof.png'});
  await sleep(500);
  const o2=await p.evaluate(()=>getComputedStyle(document.querySelector('#view')).opacity);
  console.log(JSON.stringify({opacityAt55ms:o1,opacityAfter500ms:o2}));
  await b.close();
})();
