const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:900,height:450,deviceScaleFactor:2});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  const out={};
  const mk=(a0,p0,win)=>{
    document.querySelectorAll('#bres').forEach(e=>e.remove());
    const d=document.createElement('div');d.id='bres';d.className='hidden';
    d.style.cssText='position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:12px;background:#000000aa';
    document.body.appendChild(d);
    showBattleResult({win,loot:win?{food:12400,wood:8800,stone:22100,ore:30400}:null,
      lost:win?{inf:6}:{inf:22,rng:9},nb:{name:'سيدة الحديد'},a0,p0,revenge:false,
      shave:win?238:0,dFrac:win?0.7:0.25});
  };
  /* انتصار: جيش أعلى */
  out.win=await p.evaluate((mk)=>{
    eval('('+mk+')')(25200,18300,true);
    return {a0:fmtFull(25200),p0:fmtFull(18300),line:verdictLine(25200,18300).txt,pct:verdictLine(25200,18300).pct};
  },mk.toString());
  await sleep(1500);
  await p.screenshot({path:'/downloads/shots/light/n26-win.png'});
  /* هزيمة: جيش أقل */
  out.lose=await p.evaluate((mk)=>{
    eval('('+mk+')')(25200,36100,false);
    return {a0:fmtFull(25200),p0:fmtFull(36100),line:verdictLine(25200,36100).txt,pct:verdictLine(25200,36100).pct};
  },mk.toString());
  await sleep(1500);
  await p.screenshot({path:'/downloads/shots/light/n26-lose.png'});
  /* هزيمة بجيش أعلى (التشكيل خسر) — لازم تقول «أعلى» وتفضل هزيمة */
  out.loseUp=await p.evaluate((mk)=>{
    eval('('+mk+')')(40000,26000,false);
    return {a0:fmtFull(40000),p0:fmtFull(26000),line:verdictLine(40000,26000).txt,pct:verdictLine(40000,26000).pct};
  },mk.toString());
  await sleep(1500);
  await p.screenshot({path:'/downloads/shots/light/n26-loseup.png'});
  console.log(JSON.stringify({out,errs},null,1));
  await b.close();
})();
