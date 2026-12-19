const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file:///home/sandbox/lords/assets/www/index.html?nosplash=1';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,180)));
  const out={shots:[],ink:{}};
  const sizes=[[900,450],[640,360]];
  for(const [w,h] of sizes){
    for(const theme of ['day','night']){
      await p.setViewport({width:w,height:h,deviceScaleFactor:2});
      await p.goto(URL,{waitUntil:'load'}); await sleep(1700);
      await p.evaluate(t=>{document.documentElement.dataset.theme=t;renderAll();},theme);
      await sleep(700);
      const f='/downloads/shots/light/n30-city-'+w+'x'+h+'-'+theme+'.png';
      await p.screenshot({path:f}); out.shots.push(f.split('/').pop());
      const m=await p.evaluate(()=>{
        const cs=e=>getComputedStyle(e);
        const stat=document.querySelector('.stat b');
        return {topbar:cs(document.querySelector('#topbar')).backgroundImage.slice(0,60),
          statFont:stat?cs(stat).fontSize:null,
          overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth};
      });
      out.ink[w+'x'+h+'-'+theme]=m;
    }
  }
  /* الشاشات المشتركة: نهار وليل */
  await p.setViewport({width:900,height:450,deviceScaleFactor:2});
  await p.goto(URL,{waitUntil:'load'}); await sleep(1700);
  const screens=[['army','openArmy'],['heroes','openHeroes'],['campaign','openCampaign'],['map','navTo'],
    ['more','openMore'],['research','openResearch']];
  for(const theme of ['day','night']){
    await p.evaluate(t=>{document.documentElement.dataset.theme=t;},theme);
    for(const [name,fn] of screens){
      const ok=await p.evaluate((fn,name)=>{
        try{
          if(name==='map'){document.querySelector('[data-nav="map"]').click();return true;}
          window[fn]();return true;
        }catch(e){return 'ERR:'+e.message;}
      },fn,name);
      await sleep(500);
      const f='/downloads/shots/light/n30-'+name+'-'+theme+'.png';
      await p.screenshot({path:f});
      out.shots.push(name+'-'+theme+(ok===true?'':'('+ok+')'));
    }
  }
  out.errs=errs;
  console.log(JSON.stringify(out,null,1));
  await b.close();
})();
