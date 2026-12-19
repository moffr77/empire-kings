/* voidguard — أي فراغ رأسي أكبر من ٨٠px في شاشة = فشل (لازم يتحل بمحتوى حقيقي) */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const MAX_GAP=80;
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
  ['reports',()=>{try{openReports();}catch(e){}}],
  ['settings',()=>{try{openSettings();}catch(e){}}],
  ['help',()=>{try{openHelp();}catch(e){}}],
  ['bld_castle',()=>{try{closeSheet();}catch(e){}openBuilding('castle');}],
  ['bld_barracks',()=>{try{closeSheet();}catch(e){}openBuilding('barracks');}],
  ['bld_market',()=>{try{closeSheet();}catch(e){}openBuilding('market');}],
  ['prep',()=>{try{closeSheet();}catch(e){}closeView();openBattlePrep(0);}],
  ['stage',()=>{S.bld.castle=25;S.stage=11;save();closeView();openStage(10);}]
];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  const fails=[];
  for(const vp of [[360,640],[640,360],[900,450],[915,412],[1600,720]]){
    await p.setViewport({width:vp[0],height:vp[1],deviceScaleFactor:1});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1400);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:4200,wood:3100,stone:900,ore:220,gold:1450};
      S.army.inf[0]=12;S.army.rng[0]=4;S.gems=150;S.revenge={id:3,at:Date.now()};renderAll();});
    for(const [name,fn] of SCREENS){
      try{await p.evaluate(fn);}catch(e){continue;}
      await sleep(280);
      const res=await p.evaluate((MAX)=>{
        const v=document.querySelector('#view'); if(!v)return null;
        const vr=v.getBoundingClientRect();
        const kids=[...v.children].filter(e=>{
          const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
          return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0&&r.height>4&&r.width>4;
        });
        if(!kids.length)return null;
        const rects=kids.map(e=>{const r=e.getBoundingClientRect();return {t:r.top,b:r.bottom};}).sort((a,b)=>a.t-b.t);
        let gap=0,where='';
        for(let i=1;i<rects.length;i++){
          const g=rects[i].t-rects[i-1].b;
          if(g>gap){gap=g;where='between#'+i;}
        }
        const lastB=Math.max(...rects.map(r=>r.b));
        const tail=vr.bottom-lastB;
        if(tail>gap){gap=tail;where='tail';}
        return {gap:Math.round(gap),where,scroll:v.scrollHeight-v.clientHeight};
      },MAX_GAP);
      if(!res)continue;
      if(res.gap>MAX_GAP)fails.push({size:vp.join('x'),screen:name,gap:res.gap,where:res.where});
    }
  }
  console.log(JSON.stringify({ok:fails.length===0,max_gap:MAX_GAP,fails,errs},null,1));
  await b.close();
})();
