const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SIZES=[[900,450,'900x450'],[640,360,'640x360'],[360,640,'360x640'],[1366,768,'1366x768']];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  const out=[];
  for(const [w,h,tag] of SIZES){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1500);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:600,wood:301,stone:601,ore:901,gold:1200};S.stage=2;renderAll();navTo('heroes');openStage(2);});
    await sleep(350);
    await p.evaluate(()=>{const f=document.querySelector('#fight');if(f)f.click();});
    await sleep(600); /* خلص أنيميشن up */
    const m=await p.evaluate(()=>{
      const s=document.querySelector('.sheet.sheet-mid');
      if(!s)return {err:'no sheet-mid'};
      const r=s.getBoundingClientRect(), wr=document.querySelector('#sheetwrap').getBoundingClientRect();
      const nav=document.querySelector('#bottombar').getBoundingClientRect();
      const top=Math.round(r.top-wr.top), bottom=Math.round(wr.bottom-r.bottom);
      return {top,bottom,height:Math.round(r.height),wrapH:Math.round(wr.height),
              centered:Math.abs(top-bottom)<12, clearsNav:r.bottom<=nav.top+0.5,
              mid:document.querySelector('#sheetwrap').classList.contains('mid')};
    });
    m.tag=tag; m.ok=!!(m.centered&&m.clearsNav&&m.mid);
    out.push(m);
    await p.screenshot({path:'/downloads/shots/light/n20-reinf-'+tag+'.png'});
  }
  console.log(JSON.stringify({out,fail:out.filter(x=>!x.ok),errs},null,1));
  await b.close();
})();
