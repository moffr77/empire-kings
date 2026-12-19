const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1600);
  const r=await p.evaluate(()=>{
    openCampaign();
    const v=document.querySelector('#view'),btn=document.querySelector('#nextStage');
    const stage=document.querySelector('#stage'),nav=document.querySelector('#bottombar');
    v.scrollTop=1e6;
    const R=e=>{const r=e.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom)};};
    return {view:R(v),stage:R(stage),nav:R(nav),btn:btn?R(btn):null,
      scrollTop:v.scrollTop,scrollH:v.scrollHeight,clientH:v.clientHeight,
      padB:getComputedStyle(v).paddingBottom,
      btnParent:btn?btn.parentElement.className:null,
      parentPos:btn?getComputedStyle(btn.parentElement).position:null};
  });
  console.log(JSON.stringify(r,null,1));
  await b.close();
})();
