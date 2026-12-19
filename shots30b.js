const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file:///home/sandbox/lords/assets/www/index.html?nosplash=1';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:900,height:450,deviceScaleFactor:2});
  await p.goto(URL,{waitUntil:'load'}); await sleep(1700);
  const out={};
  for(const theme of ['day','night']){
    await p.evaluate(t=>{document.documentElement.dataset.theme=t;},theme);
    out[theme]=await p.evaluate(()=>{
      const btn=[...document.querySelectorAll('#bottombar [data-nav], #bottombar button')].find(e=>/الخريطة/.test(e.textContent||''));
      if(btn){btn.click();return 'clicked:'+btn.textContent.trim();}
      const all=[...document.querySelectorAll('#bottombar button')].map(e=>e.textContent.trim());
      return 'none:'+all.join('|');
    });
    await sleep(900);
    await p.screenshot({path:'/downloads/shots/light/n30-map-'+theme+'.png'});
  }
  out.errs=errs;
  console.log(JSON.stringify(out,null,1));
  await b.close();
})();
