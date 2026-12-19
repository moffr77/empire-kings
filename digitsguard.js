const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const STATES=[
  ['city',()=>{try{closeSheet();}catch(e){}closeView();navTo('city');}],
  ['map',()=>{closeView();navTo('nb');}],
  ['army',()=>{closeView();navTo('army');}],
  ['heroes',()=>{closeView();navTo('heroes');}],
  ['research',()=>{closeView();navTo('research');}],
  ['more',()=>{closeView();navTo('more');}],
  ['settings',()=>{openSettings();}],
  ['quests',()=>{try{closeSheet();}catch(e){}closeView();try{openQuests();}catch(e){}}],
  ['lord',()=>{try{closeSheet();}catch(e){}closeView();openLord();}],
  ['neighbors',()=>{try{closeSheet();}catch(e){}closeView();openNeighbors();}],
  ['heroStage',()=>{try{closeSheet();}catch(e){}closeView();navTo('heroes');openStage(2);}],
  ['reinf',()=>{try{closeSheet();}catch(e){}closeView();navTo('heroes');openStage(2);const f=document.querySelector('#fight');if(f)f.click();}],
  ['battlePrep',()=>{try{closeSheet();}catch(e){}closeView();openBattlePrep(3);}],
  ['raidResult',()=>{try{closeSheet();}catch(e){}closeView();aiRaid({lv:6,power:3200,nbId:2});}],
  ['search',()=>{try{closeSheet();}catch(e){}closeView();navTo('search');}]
];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:900,height:450,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  await p.evaluate(()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234,gold:3010};
    S.army.inf[0]=40;S.gems=150;S.bld.castle=6;S.stage=3;S.revenge={id:3,at:Date.now()};S.medals=7;renderAll();});
  await sleep(200);
  const bad={};
  for(const [name,fn] of STATES){
    try{await p.evaluate(fn);}catch(e){bad[name]=['THREW '+String(e).slice(0,60)];continue;}
    await sleep(450);
    const hits=await p.evaluate(()=>{
      const out=[];const t=document.body.innerText||'';
      const re=/[0-9]/g;let m;
      while((m=re.exec(t))){out.push(t.slice(Math.max(0,m.index-22),m.index+16).replace(/\s+/g,' '));if(out.length>40)break;}
      return out;
    });
    if(hits.length)bad[name]=hits;
  }
  const fmtProbe=await p.evaluate(()=>({fmt:[fmt(984),fmt(12000),fmt(2400000)],full:fmtFull(27200),bar:fmtBar(12345),ar:ar('0.9.22')}));
  console.log(JSON.stringify({bad,fmtProbe,errs},null,1));
  await b.close();
})();
