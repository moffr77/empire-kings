const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file:///home/sandbox/lords/assets/www/index.html?nosplash=1';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  const out={};
  for(const [w,h] of [[900,450],[640,360]]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto(URL,{waitUntil:'load'}); await sleep(1700);
    await p.evaluate(()=>openArmy()); await sleep(600);
    await p.screenshot({path:'/downloads/shots/light/n31-army-'+w+'x'+h+'.png'});
    out['army'+w]=await p.evaluate(()=>{
      const v=document.querySelector('#view'),wrap=document.querySelector('.armywrap'),
        strip=document.querySelector('.armystrip'),nav=document.querySelector('#bottombar');
      const btn=document.querySelector('#doTrain');
      return {gap:Math.round((nav?nav.getBoundingClientRect().top:0)-(strip?strip.getBoundingClientRect().bottom:0)),
        wrapH:Math.round(wrap?wrap.getBoundingClientRect().height:0),
        viewH:Math.round(v.getBoundingClientRect().height),
        btnBg:btn?getComputedStyle(btn).backgroundImage.slice(0,40):null};
    });
    await p.evaluate(()=>openHeroes()); await sleep(600);
    await p.screenshot({path:'/downloads/shots/light/n31-heroes-'+w+'x'+h+'.png'});
    out['heroes'+w]=await p.evaluate(()=>{
      const h=document.querySelector('.hadd'), on=document.querySelector('.hadd.on');
      return {plus:getComputedStyle(h).backgroundImage.slice(0,40),
        plusCol:getComputedStyle(h).color, onBg:on?getComputedStyle(on).backgroundImage.slice(0,40):null};
    });
  }
  out.errs=errs;
  console.log(JSON.stringify(out,null,1));
  await b.close();
})();
