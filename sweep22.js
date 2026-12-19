const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SCREENS=[
  ['army',()=>{closeView();navTo('army');}],
  ['heroes',()=>{closeView();navTo('heroes');}],
  ['research',()=>{closeView();navTo('research');}],
  ['quests',()=>{try{closeSheet();}catch(e){}closeView();try{openQuests();}catch(e){}}],
  ['raid',()=>{try{closeSheet();}catch(e){}closeView();aiRaid({lv:6,power:3200,nbId:2});}],
  ['settings',()=>{try{closeSheet();}catch(e){}closeView();openSettings();}],
  ['map',()=>{try{closeSheet();}catch(e){}closeView();navTo('nb');}],
  ['search',()=>{closeView();navTo('search');}]
];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  for(const [w,h,tag] of [[640,360,'640x360'],[900,450,'900x450']]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1700);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234,gold:3010};
      S.army.inf[0]=240;S.army.rng[0]=80;S.gems=150;S.bld.castle=6;S.stage=3;S.medals=7;S.revenge={id:3,at:Date.now()};renderAll();});
    for(const [name,fn] of SCREENS){
      try{await p.evaluate(fn);}catch(e){}
      await sleep(480);
      await p.screenshot({path:'/downloads/shots/light/n22-'+name+'-'+tag+'.png'});
    }
  }
  console.log(JSON.stringify({errs}));
  await b.close();
})();
