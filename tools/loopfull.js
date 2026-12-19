const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:800,height:360,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1900);
  const steps=[];
  const shot=async n=>p.screenshot({path:'/downloads/shots/loop/'+n+'.png'});
  // 1 تدريب
  await p.evaluate(()=>{S.hintOff=true;navTo('army');});
  await sleep(800);
  await p.evaluate(()=>{trainTroops('inf',1,15);});
  await sleep(400);
  await p.evaluate(()=>{if(S.tq){S.tq.start=Date.now()-(S.tq.dur+2)*1000;}});
  await sleep(1400);
  steps.push({step:'train',army:await p.evaluate(()=>armyTotal())});
  await shot('1-army');
  // 2 خريطة
  await p.evaluate(()=>{navTo('nb');});
  await sleep(1100);
  await shot('2-map');
  // 3 موقع (اضغط على علامة حقيقية)
  const spot=await p.evaluate(()=>{
    const box=document.querySelector('#mapinner').getBoundingClientRect();
    const pins=Array.from(document.querySelectorAll('#mapinner [data-spot]'));
    for(const g of pins){
      const r=g.getBoundingClientRect();
      const x=Math.round(r.left+r.width/2), y=Math.round(r.top+r.height*0.6);
      if(x>box.left+10&&x<box.right-10&&y>box.top+10&&y<box.bottom-10){
        const e=document.elementFromPoint(x,y);
        if(e&&e.closest&&e.closest('[data-spot]')){e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));return {id:g.dataset.spot,ok:true};}
      }
    }
    return {ok:false};
  });
  await sleep(900);
  const prepTxt=await p.evaluate(()=>{const s=document.querySelector('#sheet');return s?s.textContent.replace(/\s+/g,' ').slice(0,60):'none';});
  await shot('3-prep');
  steps.push({step:'spot',spot,prep:prepTxt.slice(0,50)});
  // 4 أرسل جيش
  await p.evaluate(()=>{const b=document.querySelector('#marchBtn');if(b)b.click();});
  await sleep(600);
  await p.evaluate(()=>{if(S.marches&&S.marches[0])S.marches[0].arrive=Date.now()-400;});
  await sleep(2400);
  await shot('4-battle');
  steps.push({step:'battle',inBattle:await p.evaluate(()=>!!(S.battle||document.querySelector('#battle'))) });
  // 5 تخطي + نتيجة
  await p.evaluate(()=>{const x=document.querySelector('#bskip');if(x)x.click();});
  await sleep(1800);
  await shot('5-result');
  const res=await p.evaluate(()=>{const r=document.querySelector('#bres');return r?r.textContent.replace(/\s+/g,' ').slice(0,70):'none';});
  steps.push({step:'result',res});
  // 6 رجوع
  await p.evaluate(()=>{const x=document.querySelector('#bback');if(x)x.click();});
  await sleep(1200);
  await shot('6-back');
  steps.push({step:'back',nav:await p.evaluate(()=>document.querySelector('.nav.on')?document.querySelector('.nav.on').textContent.trim():'?')});
  console.log(JSON.stringify({errs,steps},null,1));
  await b.close();
})();
