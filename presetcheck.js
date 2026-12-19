const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
  await p.setViewport({width:900,height:450,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1500);
  await p.evaluate(()=>{S.hintOff=true;S.res={food:9000,wood:9000,stone:9000,ore:9000,gold:9000};S.army.inf[0]=2;renderAll();closeView();navTo('army');});
  await sleep(300);
  const before=await p.evaluate(()=>({type:openArmy.sel.type,qty:openArmy.sel.qty}));
  await p.click('[data-ps="atk"]'); await sleep(350);
  const after=await p.evaluate(()=>({type:openArmy.sel.type,qty:openArmy.sel.qty,btn:(document.querySelector('#doTrain')||{}).textContent}));
  // train and check the log grows
  const logBefore=await p.evaluate(()=>(S.trlog||[]).length);
  await p.click('#doTrain'); await sleep(400);
  const logAfter=await p.evaluate(()=>({n:(S.trlog||[]).length,first:(S.trlog||[])[0],tq:!!S.tq}));
  // reports empty state button
  await p.evaluate(()=>{S.reports=[];closeView();openReports();}); await sleep(300);
  const tg=await p.evaluate(()=>!!document.querySelector('[data-tg]'));
  console.log(JSON.stringify({before,after,logBefore,logAfter,tg,errs}));
  await b.close();
})();
