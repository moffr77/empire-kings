const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const STATES=[
  ['city',()=>{try{closeSheet();}catch(e){}closeView();navTo('city');}],
  ['neighbors',()=>{try{closeSheet();}catch(e){}closeView();openNeighbors();}],
  ['army',()=>{try{closeSheet();}catch(e){}closeView();navTo('army');}],
  ['heroes',()=>{try{closeSheet();}catch(e){}closeView();navTo('heroes');}],
  ['quests',()=>{try{closeSheet();}catch(e){}closeView();try{openQuests();}catch(e){}}],
  ['reinf',()=>{try{closeSheet();}catch(e){}closeView();navTo('heroes');openStage(2);const f=document.querySelector('#fight');if(f)f.click();}],
  ['raid',()=>{try{closeSheet();}catch(e){}closeView();aiRaid({lv:6,power:3200,nbId:2});}],
  ['settings',()=>{try{closeSheet();}catch(e){}closeView();openSettings();}]
];
const MIN=11;
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  await p.evaluate(()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234,gold:3010};
    S.army.inf[0]=240;S.army.rng[0]=80;S.gems=150;S.bld.castle=6;S.stage=3;S.medals=7;S.revenge={id:3,at:Date.now()};renderAll();});
  const probe=async()=>p.evaluate((MIN)=>{
    const c=document.createElement('canvas').getContext('2d');
    const ink=(font,ch)=>{c.font=font;const m=c.measureText(ch);return m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;};
    const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null);
    let n;
    while((n=w.nextNode())){
      const t=n.nodeValue||'';
      if(!/[\u0660-\u0669]/.test(t))continue;
      const el=n.parentElement;if(!el)continue;
      const cs=getComputedStyle(el);
      if(cs.display==='none'||cs.visibility==='hidden')continue;
      const r=el.getBoundingClientRect();if(r.width<2||r.height<2)continue;
      const font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
      const h=Math.max(ink(font,'\u0665'),ink(font,'\u0660'),ink(font,'\u0662'));
      out.push({t:t.trim().slice(0,18),fs:parseFloat(cs.fontSize),h:Math.round(h*10)/10,cls:String(el.className||'').slice(0,20),html:el.outerHTML.slice(0,70)});
    }
    return out;
  },MIN);
  const report={};let minAll={h:99};
  for(const [name,fn] of STATES){
    try{await p.evaluate(fn);}catch(e){}
    await sleep(480);
    const rows=await probe();
    const bad=rows.filter(x=>x.h<MIN);
    if(bad.length)report[name]=bad.slice(0,6);
    for(const r of rows) if(r.h<minAll.h) minAll={...r,screen:name};
  }
  console.log(JSON.stringify({minAll,report,errs},null,1));
  await b.close();
})();
