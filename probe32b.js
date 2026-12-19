const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const out={};
  for(const [w,h] of [[900,450],[640,360],[360,640],[1600,720]]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:1});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1400);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};S.army.inf[0]=12;S.army.rng[0]=4;S.reports=[];renderAll();closeView();openReports();});
    await sleep(320);
    out[w+'x'+h]=await p.evaluate(()=>{
      const v=document.querySelector('#view');
      const nav=document.querySelector('#bottombar');
      const navTop=nav?nav.getBoundingClientRect().top:0;
      const rows=[...document.querySelectorAll('.tgrow')].map(r=>{const b=r.getBoundingClientRect();return {b:Math.round(b.bottom)};});
      const ttl=(document.querySelector('.targets b')||{}).textContent;
      return {nb:(S.nb||[]).length,ttl,rows,under:rows.filter(r=>r.b>navTop-1).length,navTop:Math.round(navTop),
        scroll:v.scrollHeight-v.clientHeight};
    });
    // help scroll check
    await p.evaluate(()=>{closeView();openHelp();}); await sleep(300);
    out['help@'+w+'x'+h]=await p.evaluate(()=>{
      const v=document.querySelector('#view');
      const nav=document.querySelector('#bottombar'); const navTop=nav?nav.getBoundingClientRect().top:0;
      v.scrollTop=v.scrollHeight;
      const fr=[...document.querySelectorAll('.frow')].map(r=>{const b=r.getBoundingClientRect();return Math.round(b.bottom);});
      return {rows:fr.length,lastBottom:fr[fr.length-1],navTop:Math.round(navTop),scrollable:v.scrollHeight>v.clientHeight+1,scroll:v.scrollHeight-v.clientHeight};
    });
    // settings version text
    await p.evaluate(()=>{closeView();openSettings();}); await sleep(300);
    out['set@'+w+'x'+h]=await p.evaluate(()=>{
      const rows=[...document.querySelectorAll('.abrow')].map(r=>r.textContent.replace(/\s+/g,' ').trim());
      return {verRow:rows[0],chip:(document.querySelector('.vhead .chip')||{}).textContent};
    });
  }
  console.log(JSON.stringify(out,null,1));
  await b.close();
})();
