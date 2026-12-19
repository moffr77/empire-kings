const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  const out={};
  for(const [w,h] of [[900,450],[640,360]]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1600);
    await p.evaluate(()=>{S.bld.castle=25;S.stage=11;save();openStage(10);});
    await sleep(600);
    await p.screenshot({path:'/downloads/shots/light/n31-boss-'+w+'x'+h+'.png'});
  }
  out.errs=errs; console.log(JSON.stringify(out)); await b.close();
})();
