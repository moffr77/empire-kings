const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file:///home/sandbox/lords/assets/www/index.html?nosplash=1';
const mk=(a0,p0,win)=>{
  document.querySelectorAll('#bres').forEach(e=>e.remove());
  const d=document.createElement('div');d.id='bres';d.className='hidden';
  d.style.cssText='position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:12px;background:#000000aa';
  document.body.appendChild(d);
  showBattleResult({win,loot:win?{food:12400,wood:8800,stone:22100,ore:30400}:null,
    lost:win?{inf:6}:{inf:22,rng:9},nb:{name:'سيدة الحديد'},a0,p0,revenge:false,shave:win?238:0,dFrac:win?0.7:0.25});
};
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,180)));
  const out={};
  /* ---------- ١) البيت + التخصص على ٦٤٠×٣٦٠ ---------- */
  await p.setViewport({width:640,height:360,deviceScaleFactor:2});
  await p.goto(URL,{waitUntil:'load'}); await sleep(1800);
  await p.screenshot({path:'/downloads/shots/light/n28-home-640x360.png'});
  out.home=await p.evaluate(()=>({castle2:fmtFull(cost('castle',2).wood),farm2:fmtFull(cost('farm',2).wood),
    btime2:fmtT(btime('castle',2)),prod1:prodRate('farm',1),doc:S.doc}));
  await p.evaluate(()=>{S.doc=null;S.docSeen=true;openDoctrine();});
  await sleep(700);
  await p.screenshot({path:'/downloads/shots/light/n28-doc-640x360.png'});
  out.doc=await p.evaluate(()=>({btns:[...document.querySelectorAll('[data-doc]')].map(e=>e.textContent.trim()),
    overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth}));
  await p.evaluate(()=>pickDoctrine('eco')); await sleep(500);
  await p.screenshot({path:'/downloads/shots/light/n28-doc-eco-640x360.png'});
  out.afterEco=await p.evaluate(()=>({doc:S.doc,prod:Math.round(prodBonus()*100)/100,spd:Math.round(buildSpeed()*1000)/1000,
    chip:(document.querySelector('#docbtn')||{}).textContent||''}));
  /* ---------- ٢) نتيجة المعركة على ٩١٥×٤١٢ (صفحة جديدة) ---------- */
  await p.setViewport({width:915,height:412,deviceScaleFactor:2});
  await p.goto(URL,{waitUntil:'load'}); await sleep(1700);
  out.loseUp=await p.evaluate((mk)=>{eval('('+mk+')')(40000,26000,false);
    const el=document.querySelector('#bres');
    return {line:verdictLine(40000,26000).txt,adv:adviceLine(false,40000,26000),
      d0:el?getComputedStyle(el).display:'gone',n:document.querySelectorAll('#bres').length,
      par:el?el.parentElement.tagName:''};},mk.toString());
  const pr=async()=>await p.evaluate(()=>{const e=document.querySelector('#bres');return e?getComputedStyle(e).display+'/'+e.className:'gone';});
  out.p1=await pr(); await sleep(400); out.p2=await pr(); await sleep(500); out.p3=await pr();
  await p.screenshot({path:'/downloads/shots/light/n28-loseup.png'});
  out.loseDown=await p.evaluate((mk)=>{eval('('+mk+')')(25200,36100,false);
    return {line:verdictLine(25200,36100).txt,adv:adviceLine(false,25200,36100)};},mk.toString());
  await sleep(900);
  await p.screenshot({path:'/downloads/shots/light/n28-losedown.png'});
  out.win=await p.evaluate((mk)=>{eval('('+mk+')')(25200,18300,true);
    return {line:verdictLine(25200,18300).txt,adv:adviceLine(true,25200,18300)};},mk.toString());
  await sleep(900);
  await p.screenshot({path:'/downloads/shots/light/n28-win.png'});
  /* نفس اللوحة على ٦٤٠×٣٦٠ — سطر الحكم لفّ سطرين لازم يفضل جوه الصندوق */
  await p.setViewport({width:640,height:360,deviceScaleFactor:2});
  await p.goto(URL,{waitUntil:'load'}); await sleep(1600);
  await p.evaluate((mk)=>{eval('('+mk+')')(40000,26000,false);},mk.toString());
  await sleep(700);
  await p.screenshot({path:'/downloads/shots/light/n28-loseup-640x360.png'});
  out.small=await p.evaluate(()=>{const c=document.querySelector('.bres-card').getBoundingClientRect();
    const v=document.querySelector('.vline').getBoundingClientRect();
    return {gap:Math.round(c.bottom-v.bottom),lines:Math.round(v.height/parseFloat(getComputedStyle(document.querySelector('.vline')).lineHeight))};});
  out.errs=errs;
  console.log(JSON.stringify(out,null,1));
  await b.close();
})();
