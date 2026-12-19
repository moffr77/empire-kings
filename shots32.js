const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const SHOTS=[
  ['n32-reports-900x450',900,450,()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};S.army.inf[0]=12;S.army.rng[0]=4;S.gems=150;renderAll();S.reports=[];closeView();openReports();}],
  ['n32-settings-900x450',900,450,()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};S.army.inf[0]=12;S.army.rng[0]=4;S.gems=150;renderAll();closeView();openSettings();}],
  ['n32-help-900x450',900,450,()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};S.army.inf[0]=12;S.army.rng[0]=4;S.gems=150;renderAll();closeView();openHelp();}],
  ['n32-more-900x450',900,450,()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};S.army.inf[0]=12;S.army.rng[0]=4;S.gems=150;renderAll();closeView();openMore();}],
  ['n32-army-640x360',640,360,()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};S.army.inf[0]=12;S.army.rng[0]=4;S.gems=150;renderAll();S.trlog=[{t:'rng',lv:1,n:12,at:Date.now(),dur:11,done:true}];closeView();navTo('army');}],
  ['n32-army-900x450',900,450,()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};S.army.inf[0]=12;S.army.rng[0]=4;S.gems=150;renderAll();S.trlog=[{t:'rng',lv:1,n:12,at:Date.now()-600000,dur:11,done:true},{t:'inf',lv:1,n:20,at:Date.now()-3600000,dur:18,done:true},{t:'inf',lv:2,n:8,at:Date.now()-7200000,dur:15,done:true}];closeView();navTo('army');}]
];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  for(const [name,w,h,fn] of SHOTS){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1400);
    await p.evaluate(fn); await sleep(400);
    await p.screenshot({path:'/downloads/shots/light/'+name+'.png'});
  }
  console.log(JSON.stringify({errs})); await b.close();
})();
