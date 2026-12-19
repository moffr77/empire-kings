const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SIZES=[[900,450,'900x450'],[640,360,'640x360']];
const SCREENS=[
  ['city',()=>{try{closeSheet();}catch(e){}closeView();navTo('city');}],
  ['map',()=>{closeView();navTo('nb');}],
  ['army',()=>{closeView();navTo('army');}],
  ['heroes',()=>{closeView();navTo('heroes');}],
  ['research',()=>{closeView();navTo('research');}],
];
const GAPFN=()=>{
  const out=[];
  const rows=[...document.querySelectorAll('.row,.nbcard,.hrow,.arow,.card')];
  for(const r of rows){
    const cs=getComputedStyle(r);
    if(cs.display==='none'||cs.visibility==='hidden')continue;
    const rb=r.getBoundingClientRect();
    if(rb.width<240||rb.height<22)continue;
    const kids=[...r.children].filter(k=>{
      const s=getComputedStyle(k); if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;
      const b=k.getBoundingClientRect(); return b.width>2&&b.height>2;});
    if(kids.length<2)continue;
    const boxes=kids.map(k=>({c:k.className||k.tagName,b:k.getBoundingClientRect()})).sort((a,b)=>a.b.left-b.b.left);
    let worst=0,where='';
    for(let i=1;i<boxes.length;i++){
      const g=boxes[i].b.left-boxes[i-1].b.right;
      if(g>worst){worst=g;where=boxes[i-1].c+' | '+boxes[i].c;}
    }
    if(worst>0.20*rb.width) out.push({row:(r.className||r.tagName).slice(0,28),w:Math.round(rb.width),gap:Math.round(worst),where:String(where).slice(0,60)});
  }
  return out;
};
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  const gaps={};
  for(const [w,h,tag] of SIZES){
    await p.setViewport({width:w,height:h,deviceScaleFactor:2});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1500);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234,gold:3010};
      S.army.inf[0]=40;S.gems=150;S.bld.castle=6;S.stage=3;S.revenge={id:3,at:Date.now()};renderAll();});
    for(const [name,fn] of SCREENS){
      try{await p.evaluate(fn);}catch(e){continue;}
      await sleep(320);
      await p.screenshot({path:'/downloads/shots/light/n19-'+name+'-'+tag+'.png'});
      const g=await p.evaluate(GAPFN);
      if(g.length)gaps[tag+'/'+name]=g;
    }
  }
  console.log(JSON.stringify({gaps,errs},null,1));
  await b.close();
})();
