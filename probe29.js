const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1600);
  const r=await p.evaluate(()=>{
    S.bld.castle=25;S.stage=11;save();openStage(10);
    const v=document.querySelector('#view'),w=document.querySelector('.stwrap'),f=document.querySelector('.stkfoot');
    const cs=getComputedStyle(v);
    return {view:{h:Math.round(v.getBoundingClientRect().height),display:cs.display,pos:cs.position,pad:cs.padding,overflow:cs.overflowY},
      wrap:w?{h:Math.round(w.getBoundingClientRect().height),display:getComputedStyle(w).display,minH:getComputedStyle(w).minHeight}:null,
      foot:f?{top:Math.round(f.getBoundingClientRect().top),mt:getComputedStyle(f).marginTop}:null,
      vh:window.innerHeight};
  });
  console.log(JSON.stringify(r,null,1));
  await b.close();
})();
