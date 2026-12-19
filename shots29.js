const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file:///home/sandbox/lords/assets/www/index.html?nosplash=1';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,180)));
  const out={};
  await p.setViewport({width:640,height:360,deviceScaleFactor:2});
  await p.goto(URL,{waitUntil:'load'}); await sleep(1700);
  /* الحملة: قلعة ٢٥ عشان كل المراحل تبان */
  await p.evaluate(()=>{S.bld.castle=25;S.stage=12;save();openCampaign();});
  await sleep(800);
  await p.screenshot({path:'/downloads/shots/light/n29-campaign-640x360.png'});
  out.campaign=await p.evaluate(()=>({stages:document.querySelectorAll('[data-stage]').length,
    bosses:[...document.querySelectorAll('.stage.boss')].map(e=>e.textContent.trim()),
    total:STAGE_TOTAL,overflowX:document.documentElement.scrollWidth>document.documentElement.clientWidth}));
  /* شاشة الزعيم */
  await p.evaluate(()=>openStage(10));
  await sleep(700);
  await p.screenshot({path:'/downloads/shots/light/n29-boss-640x360.png'});
  out.boss=await p.evaluate(()=>{const st=stageInfo(10);
    return {name:st.name,power:st.power,castle:st.castle,gems:st.gems,medals:st.medals,
      txt:document.querySelector('#view').textContent.replace(/\s+/g,' ').slice(0,200)};});
  /* مقفولة بالقلعة: قلعة ٥ والمرحلة ٢٤ */
  await p.evaluate(()=>{S.bld.castle=5;save();openCampaign();});
  await sleep(600);
  await p.screenshot({path:'/downloads/shots/light/n29-locked-640x360.png'});
  out.locked=await p.evaluate(()=>({next:document.querySelector('#nextStage').textContent.trim(),
    disabled:document.querySelector('#nextStage').disabled,
    line:document.querySelector('.cfoot').textContent.replace(/\s+/g,' ').slice(0,120)}));
  /* نتيجة زعيم */
  await p.evaluate(()=>{S.bld.castle=25;S.stage=11;S.stars[10]=3;save();showHeroResult(true,3,stageInfo(10),false);});
  await sleep(600);
  await p.screenshot({path:'/downloads/shots/light/n29-bossresult.png'});
  out.errs=errs;
  console.log(JSON.stringify(out,null,1));
  await b.close();
})();
