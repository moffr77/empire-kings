/* cardguard.js — كارت الزعيم مايتمددش أكتر من محتواه.
   النسبة = ارتفاع الكارت ÷ ارتفاع محتواه (مجموع صفوفه + حشوه).
   لو عدّت ١٫٢٥ يبقى فيه فراغ جوّه الكارت. بيقيس ٤ مقاسات. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  const rows=[];
  for(const [w,h] of [[640,360],[900,450],[915,412],[1600,720]]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:1});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1500);
    const r=await p.evaluate(()=>{
      S.bld.castle=25;S.stage=11;save();openStage(10);
      const card=document.querySelector('.stcard');
      if(!card)return {err:'no card'};
      const cr=card.getBoundingClientRect(), cs=getComputedStyle(card);
      const kids=[...card.children];
      const inner=kids.reduce((a,k)=>a+k.getBoundingClientRect().height,0);
      const pad=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
      const content=inner+pad;
      return {cardH:Math.round(cr.height),contentH:Math.round(content),
        ratio:+(cr.height/Math.max(1,content)).toFixed(2),
        footGap:Math.round((document.querySelector('.stkfoot').getBoundingClientRect().top)-cr.bottom),
        navGap:Math.round(document.querySelector('#bottombar').getBoundingClientRect().top-
          document.querySelector('.stkfoot').getBoundingClientRect().bottom)};
    });
    rows.push(Object.assign({size:w+'x'+h},r));
  }
  const bad=rows.filter(r=>r.err||r.ratio>1.25);
  const ok=bad.length===0&&errs.length===0;
  console.log(JSON.stringify({ok,bad,rows,errs},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
