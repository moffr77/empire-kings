/* econcheck.js — الموارد النادرة: الغارة بقت شرط تقدّم مش زيادة.
   بيطبع جدول: تكلفة الخام لمستوى القلعة، اللي الإنتاج بيغطيه خلال وقت البناء،
   وكام غارة محتاجة عشان تغطي الفرق. وبيتأكد إن الفرق > 0 من مستوى ١٣. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,180)));
  await p.setViewport({width:900,height:450,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  const r=await p.evaluate(()=>{
    S.hintOff=true;renderAll();
    const rows=[];
    for(const lvl of [10,12,13,15,18,20,23,25]){
      const c=cost('castle',lvl);
      const t=btime('castle',lvl);                 /* ثواني */
      const mineLv=Math.min(25,Math.max(1,lvl));
      const orePerH=prodRateEff('mine',mineLv);
      const oreProd=Math.round(orePerH*t/3600);
      const nb=S.nb[Math.min(S.nb.length-1,Math.max(0,lvl-3))];
      const raidOre=Math.round((nb.loot.ore||0)*LOOT_SHARE);
      const gap=Math.max(0,(c.ore||0)-oreProd);
      rows.push({lvl,ore:c.ore||0,stone:c.stone||0,buildH:Math.round(t/360)/10,oreProd,raidOre,
        raids:raidOre>0?Math.ceil(gap/raidOre):null});
    }
    return {rows};
  });
  const late=r.rows.filter(x=>x.lvl>=13);
  const ok=late.every(x=>x.raids>0)&&errs.length===0;
  console.log(JSON.stringify({ok,rows:r.rows,errs},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
