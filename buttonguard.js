/* buttonguard — كل زرار ظاهر في أي شاشة لازم يكون له مسار فعلي (onclick) أو يكون مقفول بقصد */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SCREENS=[
  ['home',()=>{closeView();navTo('city');}],
  ['army',()=>{navTo('army');}],
  ['heroes',()=>{navTo('heroes');}],
  ['campaign',()=>{openCampaign();}],
  ['research',()=>{navTo('research');}],
  ['map',()=>{navTo('nb');}],
  ['neighbors',()=>{openNeighbors();}],
  ['more',()=>{navTo('more');}],
  ['quests',()=>{openQuests();}],
  ['reports',()=>{S.reports=[];openReports();}],
  ['settings',()=>{try{openSettings();}catch(e){}}],
  ['help',()=>{try{openHelp();}catch(e){}}],
  ['bld_castle',()=>{try{closeSheet();}catch(e){}openBuilding('castle');}],
  ['bld_barracks',()=>{try{closeSheet();}catch(e){}openBuilding('barracks');}],
  ['bld_market',()=>{try{closeSheet();}catch(e){}openBuilding('market');}],
  ['prep',()=>{try{closeSheet();}catch(e){}closeView();openBattlePrep(0);}],
  ['stage',()=>{S.bld.castle=25;S.stage=11;save();closeView();openStage(10);}],
  ['hero',()=>{try{openHero(0);}catch(e){}}]
];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  const fails=[];
  for(const vp of [[360,640],[640,360],[900,450],[1600,720]]){
    await p.setViewport({width:vp[0],height:vp[1],deviceScaleFactor:1});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1400);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};
      S.army.inf[0]=12;S.army.rng[0]=4;S.gems=150;S.stats.trained=25;S.revenge={id:3,at:Date.now()};renderAll();});
    for(const [name,fn] of SCREENS){
      try{await p.evaluate(fn);}catch(e){continue;}
      await sleep(300);
      const bad=await p.evaluate(()=>{
        const out=[];
        const vis=e=>{const cs=getComputedStyle(e);const r=e.getBoundingClientRect();
          return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0.05&&r.width>8&&r.height>8;};
        for(const e of document.querySelectorAll('#view button, #view [data-claim], #view [data-daily], #view [data-buy], #view [data-q], #view [data-tt], #view [data-ti], #view [data-hero], #view [data-team], #view [data-m], #view [data-ps], #view [data-tg], #view [data-f]')){
          if(!vis(e))continue;
          const disabled=e.disabled||e.classList.contains('off')||e.classList.contains('locked')||getComputedStyle(e).pointerEvents==='none';
          const hasFn=typeof e.onclick==='function';
          if(!disabled&&!hasFn)out.push({t:(e.textContent||'').trim().slice(0,26),cls:String(e.className).slice(0,28),id:e.id||''});
        }
        return out;
      });
      if(bad.length)fails.push({size:vp.join('x'),screen:name,bad});
    }
  }
  console.log(JSON.stringify({ok:fails.length===0,fails,errs},null,1));
  await b.close();
})();
