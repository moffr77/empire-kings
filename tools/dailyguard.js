/* حارس الشغل الجديد: عقود اليوم + الخام + الجزية + هدوء الرجوع */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DIR=process.env.HOME+'/lords/assets/www';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:640,height:360,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('file://'+DIR+'/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1600);
  const rows=[];
  const add=(name,ok,detail)=>rows.push({name,ok,detail});

  // 1) عقود اليوم
  const d1=await p.evaluate(()=>{const d=rollDaily();return {n:d.list.length,day:d.day,ids:d.list,claimed:Object.keys(d.claimed).length};});
  add('daily rolls 3 contracts',d1.n===3,JSON.stringify(d1));

  // 2) تقدم العقد + القبض
  const claim=await p.evaluate(()=>{
    const d=rollDaily();
    const id=d.list[0], def=DAILY_POOL.find(x=>x.id===id);
    const g0=S.gems, m0=S.heroes[0].medals;
    const before=dailyProgress(id);
    // نحرّك العدّاد اللي العقد بيقيسه
    const key=def.key;
    if(key==='wins')S.stats.wins+=def.need;
    else if(key==='built')S.stats.built+=def.need;
    else if(key==='trained')S.stats.trained+=def.need;
    else if(key==='stage')S.stage=(S.stage||0)+def.need;
    else if(key==='res')S.res_nodes.eco_build=(S.res_nodes.eco_build||0)+def.need;
    else if(key==='held'){S.stats.raidsHeld=(S.stats.raidsHeld||0)+def.need;}
    else if(key==='camps'){worldInit();const t=S.world.filter(x=>!x.taken)[0];if(t)t.taken=true;}
    const after=dailyProgress(id);
    const ok1=dailyClaim(id);
    const ok2=dailyClaim(id);
    return {id,key,before:before.cur,after:after.cur,need:after.need,ok1,ok2,gems:S.gems-g0,medals:S.heroes[0].medals-m0,reward:def.gems,medalReward:def.medals};
  });
  add('contract progress tracks the counter',claim.after>=claim.need,claim.key+' '+claim.before+'→'+claim.after+'/'+claim.need);
  add('claim pays exactly the reward',claim.ok1&&claim.gems===claim.reward&&claim.medals===claim.medalReward,'gems +'+claim.gems+' (want '+claim.reward+') · medals +'+claim.medals);
  add('double claim blocked',claim.ok2===false,'second claim returned '+claim.ok2);

  // 3) يوم جديد = عقود جديدة
  const roll=await p.evaluate(()=>{
    const d=rollDaily();
    S.daily.day='2000-1-1';
    const nd=rollDaily();
    return {changed:nd.day!==d.day,claimed:Object.keys(nd.claimed).length,n:nd.list.length};
  });
  add('new day resets contracts',roll.changed&&roll.claimed===0&&roll.n===3,JSON.stringify(roll));

  // 4) الخام بقى له صرف
  const ore=await p.evaluate(()=>({t2:unitCost('inf',2).ore||0,t3:unitCost('inf',3).ore||0,t5:unitCost('inf',5).ore||0}));
  add('ore is spent from tier 3',ore.t2===0&&ore.t3>0&&ore.t5>ore.t3,JSON.stringify(ore));

  // 5) الجزية بقت بتفرق
  const trib=await p.evaluate(()=>{
    worldInit();
    const inc0=incomePerHour();
    const tot0=Object.values(inc0).reduce((a,b)=>a+b,0);
    const t=S.world.filter(x=>!x.taken).slice(0,10);
    t.forEach(x=>x.taken=true);
    const inc1=incomePerHour();
    const tot1=Object.values(inc1).reduce((a,b)=>a+b,0);
    return {before:tot0,after:tot1,gain:tot1-tot0,camps:t.length,share:Math.round((tot1-tot0)/tot1*100)};
  });
  add('ten camps pay a real share of income',trib.share>=30,JSON.stringify(trib));

  // 6) هدوء عند الرجوع
  const grace=await p.evaluate(()=>{
    S.shieldUntil=0;S.raidAt=now()+1000*60*60;S.ts=now()-20*60*1000;
    offlineGains();
    const shield=(S.shieldUntil||0)-now();
    // غارة مستحقة جوه الهدوء: المفروض تتأجل مش تنفّذ
    S.raidAt=now()-1000;
    S.army={inf:[20,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
    const before=S.raids||0;
    maybeRaid(1);
    return {shieldMin:Math.round(shield/60000),raidsBefore:before,raidsAfter:S.raids||0};
  });
  add('return grants a 10 minute grace',grace.shieldMin>=9,JSON.stringify(grace));
  add('no raid fires during the grace',grace.raidsAfter===grace.raidsBefore,JSON.stringify(grace));

  // 7) كارت الهجوم من أول خطوة
  const hint=await p.evaluate(()=>{
    S.stats.battles=0;S.stats.built=3;S.army={inf:[20,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
    S.hintOff=false;hintSnooze=false;
    Q('#view').classList.add('hidden');
    renderHint();
    const h=Q('#hint');
    return {cls:h.className,hasGo:!!Q('#hintGo'),txt:h.textContent.replace(/\s+/g,' ').trim().slice(0,80)};
  });
  add('first-fight hint opens the camp',hint.hasGo===true,JSON.stringify(hint));

  await p.screenshot({path:'/downloads/shots/daily-quests.png'});
  const fail=rows.filter(r=>!r.ok).length;
  console.log(JSON.stringify({errs,rows,fail},null,1));
  await b.close();
  process.exit(fail?1:0);
})();
