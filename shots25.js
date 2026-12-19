const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  const shots=[];
  /* (أ) المدينة الرئيسية ٦٤٠×٣٦٠ و٩٠٠×٤٥٠ */
  for(const [w,h,tag] of [[640,360,'640x360'],[900,450,'900x450']]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1700);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234,gold:3010};
      S.army.inf[0]=240;S.army.rng[0]=80;S.gems=150;S.bld.castle=6;S.stage=3;renderAll();});
    await sleep(500);
    await p.screenshot({path:'/downloads/shots/light/n25-home-'+tag+'.png'}); shots.push('home-'+tag);
  }
  /* (ب) لوحة السلطان: «الجيش ٠ / ١٨» مكبّرة ٥× */
  await p.setViewport({width:640,height:360,deviceScaleFactor:5});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  await p.evaluate(()=>{S.hintOff=true;S.army.inf[0]=0;renderAll();openLord();});
  await sleep(700);
  const r2=await p.evaluate(()=>{const e=[...document.querySelectorAll('#sheet .row')].find(x=>/الجيش/.test(x.textContent));const b=e.getBoundingClientRect();return {x:b.left-8,y:b.top-8,width:b.width+16,height:b.height+16};});
  await p.screenshot({path:'/downloads/shots/light/n25-frac.png',clip:r2}); shots.push('frac');
  const fracTxt=await p.evaluate(()=>{const e=[...document.querySelectorAll('#sheet .row')].find(x=>/الجيش/.test(x.textContent));return e.textContent.replace(/\s+/g,' ').trim();});
  /* (ج) لوحة نتيجة الغارة بالسطر الجديد */
  await p.setViewport({width:900,height:450,deviceScaleFactor:2});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  await p.evaluate(()=>{
    S.hintOff=true;S.bq=[{key:'castle',to:11,start:now(),dur:7200}];renderAll();
    const d=document.createElement('div');
    d.id='bres';d.className='hidden';
    d.style.cssText='position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:12px;background:#000000aa';
    document.body.appendChild(d);
    showBattleResult({win:true,loot:{food:12400,wood:8800,stone:5100},lost:{inf:6},nb:{name:'لورد الظلام'},
      a0:5200,p0:3100,revenge:false,shave:238,dFrac:0.7});
  });
  await sleep(600);
  await p.screenshot({path:'/downloads/shots/light/n25-raidresult.png'}); shots.push('raidresult');
  console.log(JSON.stringify({shots,fracTxt,errs}));
  await b.close();
})();
