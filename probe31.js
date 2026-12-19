const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1600);
  const r=await p.evaluate(()=>{
    openArmy();
    const v=document.querySelector('#view');
    const col2=document.querySelectorAll('.armycol')[1];
    const btn=document.querySelector('#doTrain');
    const strip=document.querySelector('.armystrip');
    const wrap=document.querySelector('.armywrap');
    const R=e=>{const r=e.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom),h:Math.round(r.height)};};
    const out={view:R(v),wrap:R(wrap),col2:R(col2),btn:R(btn),strip:R(strip),
      col2Scroll:col2.scrollHeight, col2Client:col2.clientHeight,
      col2Overflow:getComputedStyle(col2).overflowY,
      wrapRows:getComputedStyle(wrap).gridTemplateRows, wrapH:getComputedStyle(wrap).height,
      btnParent:btn.parentElement.className, btnGrand:btn.parentElement.parentElement.className,
      col2Kids:[...col2.children].map(e=>e.tagName+'.'+(e.className||'').split(' ')[0])};
    v.scrollTop=v.scrollHeight;
    out.afterScroll={view:R(v),btn:R(btn),strip:R(strip),scrollTop:v.scrollTop};
    return out;
  });
  console.log(JSON.stringify(r,null,1));
  await b.close();
})();
