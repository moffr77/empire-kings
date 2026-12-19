const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  for(const [w,h,tag] of [[640,360,'640x360'],[900,450,'900x450']]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1700);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234,gold:3010};
      S.army.inf[0]=200;S.army.rng[0]=60;S.gems=150;S.bld.castle=6;S.stage=3;S.revenge={id:3,at:Date.now()};renderAll();});
    await sleep(500);
    await p.screenshot({path:'/downloads/shots/light/n22-city-'+tag+'.png'});
    await p.evaluate(()=>{openNeighbors();});
    await sleep(600);
    await p.screenshot({path:'/downloads/shots/light/n22-nb-'+tag+'.png'});
    await p.evaluate(()=>{closeSheet();navTo('heroes');openStage(2);});
    await sleep(500);
    await p.evaluate(()=>{const f=document.querySelector('#fight');if(f)f.click();});
    await sleep(600);
    await p.screenshot({path:'/downloads/shots/light/n22-reinf-'+tag+'.png'});
    await p.evaluate(()=>{closeSheet();});
  }
  console.log(JSON.stringify({errs}));
  await b.close();
})();
