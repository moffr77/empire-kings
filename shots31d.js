const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SHOTS=[
  ['n31-boss-900x450',900,450,()=>{S.bld.castle=25;S.stage=11;S.stars={};save();closeView();openStage(10);}],
  ['n31-army-640x360',640,360,()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234,gold:3010};S.army.inf[0]=40;S.gems=150;renderAll();closeView();navTo('army');}],
  ['n31-heroes-640x360',640,360,()=>{S.hintOff=true;S.gems=150;renderAll();closeView();navTo('heroes');}]
];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
  for(const [name,w,h,fn] of SHOTS){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1500);
    await p.evaluate(fn); await sleep(450);
    await p.screenshot({path:'/downloads/shots/light/'+name+'.png'});
  }
  console.log(JSON.stringify({errs}));
  await b.close();
})();
