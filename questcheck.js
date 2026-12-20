const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const readGems=async p=>p.evaluate(()=>{
  let g=null;
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);const v=localStorage.getItem(k)||'';
    if(v.indexOf('"gems"')>=0){const o=JSON.parse(v);g=o.gems;}}}catch(e){}
  return g;
});
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  await p.setViewport({width:800,height:365,deviceScaleFactor:2});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1600);
  await p.evaluate(()=>{
    S.hintOff=true;S.gems=150;S.stats.trained=25;S.stats.wins=0;
    S.daily={day:dailyKey(),base:{trained:0,wins:0,res:0},list:['d_train','d_res','d_win'],claimed:{}};
    save();renderAll();closeView();openQuests();
  });
  await sleep(400);
  const before=await readGems(p);
  const states=await p.evaluate(()=>[...document.querySelectorAll('.qcard')].slice(0,3).map(c=>{
    const b=c.querySelector('button');
    return {txt:c.querySelector('b').textContent, btn:b.textContent.trim(), disabled:b.disabled, hasData:b.hasAttribute('data-daily')};
  }));
  // press the ready one
  await p.evaluate(()=>{const b=document.querySelector('[data-daily="d_train"]'); if(b)b.click();});
  await sleep(500);
  const after=await readGems(p);
  const states2=await p.evaluate(()=>[...document.querySelectorAll('.qcard')].slice(0,3).map(c=>{
    const b=c.querySelector('button');
    return {txt:c.querySelector('b').textContent, btn:b.textContent.trim(), disabled:b.disabled};
  }));
  const header=await p.evaluate(()=>document.querySelector('.sec-h').textContent.replace(/\s+/g,' ').trim());
  await p.screenshot({path:'/downloads/shots/light/q32-quests-day-800x365.png'});
  // night theme shot
  await p.evaluate(()=>{try{EKTheme.set('night');}catch(e){}openQuests();}); await sleep(400);
  await p.screenshot({path:'/downloads/shots/light/q32-quests-night-800x365.png'});
  // disabled button must not be clickable
  const clickRes=await p.evaluate(()=>{const b=[...document.querySelectorAll('.qcard button')].find(x=>x.disabled);
    if(!b)return 'no-disabled'; b.click(); return {fired:false, disabled:b.disabled};});
  console.log(JSON.stringify({before,after,delta:(after!=null&&before!=null)?after-before:null,states,states2,header,clickRes,errs},null,1));
  await b.close();
})();
