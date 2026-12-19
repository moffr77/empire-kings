const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  const out={};
  for(const [w,h,tag] of [[900,450,'900x450'],[640,360,'640x360']]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1600);
    await p.evaluate(()=>{S.hintOff=true;renderAll();navTo('more');});
    await sleep(300);
    const clicked=await p.evaluate(()=>{const b=[...document.querySelectorAll('button,.tile,.card')].find(x=>/الإعدادات/.test(x.textContent));if(b){b.click();return b.textContent.trim().slice(0,20);}return null;});
    await sleep(70);
    const oEarly=await p.evaluate(()=>{const v=document.querySelector('#view');return v?getComputedStyle(v).opacity:null;});
    await p.screenshot({path:'/downloads/shots/light/n21-set-anim-'+tag+'.png'});
    await sleep(600);
    const oLate=await p.evaluate(()=>{const v=document.querySelector('#view');return v?getComputedStyle(v).opacity:null;});
    await p.screenshot({path:'/downloads/shots/light/n21-set-'+tag+'.png'});
    const txt=await p.evaluate(()=>[...document.querySelectorAll('.setrow')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
    out[tag]={clicked,oEarly,oLate,txt};
  }
  console.log(JSON.stringify({out,errs},null,1));
  await b.close();
})();
