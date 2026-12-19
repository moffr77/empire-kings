const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fs=require('fs');
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:640,height:360,deviceScaleFactor:4});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  await p.evaluate(()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234,gold:3010};
    S.army.inf[0]=240;S.gems=150;S.bld.castle=6;S.stage=3;S.revenge={id:3,at:Date.now()};renderAll();});
  const clip=async(name,sel)=>{
    const r=await p.evaluate((sel)=>{
      const e=document.querySelector(sel);
      if(!e)return null;
      const b=e.getBoundingClientRect();
      return {x:Math.max(0,b.left-10),y:Math.max(0,b.top-8),width:b.width+20,height:b.height+16};
    },sel);
    if(!r)return name+':missing';
    await p.screenshot({path:'/downloads/shots/light/n23-'+name+'.png',clip:r});
    return name+':ok';
  };
  const out=[];
  /* 1) قوة المرحلة في كارت التعزيزات */
  await p.evaluate(()=>{navTo('heroes');openStage(2);});
  await sleep(500);
  await p.evaluate(()=>{const f=document.querySelector('#fight');if(f)f.click();});
  await sleep(600);
  out.push(await clip('reinf-stage','.sh-body .row b.gold'));
  out.push(await clip('reinf-team','.sh-body .row b'));
  out.push(await clip('reinf-btn','#hReinf'));
  /* 2) كارت الانتقام */
  await p.evaluate(()=>{closeSheet();openNeighbors();});
  await sleep(600);
  out.push(await clip('revenge','.card .tiny[style*="line-height:1.6"]'));
  out.push(await clip('nbwait','.nbhead .chip'));
  /* 3) شيب الإصدار */
  await p.evaluate(()=>{closeSheet();openSettings();});
  await sleep(600);
  out.push(await clip('verchip','#view .chip'));
  await p.evaluate(()=>{closeSheet();navTo('city');});
  await sleep(500);
  out.push(await clip('topbar','#topbar'));
  console.log(JSON.stringify({out,errs}));
  await b.close();
})();
