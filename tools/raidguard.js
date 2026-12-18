/* حارس الغارة: العدّاد لازم يقول اللي الغارة هتعمله بالظبط */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DIR=process.env.HOME+'/lords/assets/www';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('file://'+DIR+'/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1500);
  const rows=[];
  const cases=[
    {units:18,power:1200},{units:18,power:2400},{units:18,power:3600},{units:18,power:5400},{units:30,power:7200},{units:6,power:900}
  ];
  for(const c of cases){
    const pre=await p.evaluate((cc)=>{
      S.army={inf:[cc.units,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
      S.raidNext={lv:1,power:cc.power};
      S.raidAt=Date.now()+600000;
      save();renderAll();
      const pv=raidPreview();
      return {hold:pv.hold,loss:pv.loss,steal:pv.steal,defPower:pv.defPower,atkPower:pv.power};
    },c);
    const real=await p.evaluate(()=>{
      S.raidAt=Date.now()-1000;save();
      maybeRaid(0.016);
      const r=S.reports&&S.reports.length?S.reports[0]:null;
      return {held:!!(r&&r.win),lost:r&&r.lost?r.lost.all:null,steal:r&&r.steal?Object.keys(r.steal).reduce((a,k)=>a+r.steal[k],0):0};
    });
    const match=(pre.hold===real.held)&&(String(pre.loss)===String(real.lost))&&(String(pre.steal)===String(real.steal));
    rows.push({units:c.units,raidPower:c.power,preview:pre,actual:real,match:match});
  }
  const bad=rows.filter(r=>!r.match).length;
  console.log(JSON.stringify({errs,rows,fail:bad},null,1));
  await b.close();
  process.exit(bad?1:0);
})();
