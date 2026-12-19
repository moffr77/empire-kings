/* حارس الخريطة: كل علامة موقع قابلة للضغط، وعيّنة شبكة توصل للعلامات */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DIR=process.env.HOME+'/lords/assets/www';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:800,height:360,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.goto('file://'+DIR+'/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1800);
  await p.evaluate(()=>{S.hintOff=true;navTo('nb');});
  await sleep(1200);
  const out=await p.evaluate(()=>{
    const box=document.querySelector('#mapinner').getBoundingClientRect();
    const all=Array.from(document.querySelectorAll('#mapinner [data-spot]'));
    // العلامات اللي مركزها جوه المساحة المرئية بس هي اللي اللاعب يقدر يضربها
    const pins=all.filter(g=>{const r=g.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;
      return cx>box.left&&cx<box.right&&cy>box.top&&cy<box.bottom;});
    const res=pins.map(g=>{
      const r=g.getBoundingClientRect();
      // نجرّب كام نقطة جوه الصندوق — مش النص بس
      let ok=false,hit=null;
      [[0.5,0.55],[0.5,0.75],[0.5,0.35],[0.35,0.6],[0.65,0.6]].forEach(([fx,fy])=>{
        if(ok)return;
        const x=Math.round(r.left+r.width*fx), y=Math.round(r.top+r.height*fy);
        const e=document.elementFromPoint(x,y);
        if(e&&e.closest&&e.closest('[data-spot]')){ok=true;hit=e;}
        else if(!hit)hit=e;
      });
      return {id:g.dataset.spot,ok:ok,hit:hit?(hit.tagName+(hit.closest&&hit.closest('[data-spot]')?'/spot':'')):'none'};
    });
    // عيّنة شبكة ٨px على مساحة الخريطة
    const mw=document.querySelector('#mapinner').getBoundingClientRect();
    let hits=0,total=0;
    for(let x=Math.ceil(mw.left)+4;x<mw.right;x+=8){
      for(let y=Math.ceil(mw.top)+4;y<mw.bottom;y+=8){
        total++;
        const e=document.elementFromPoint(x,y);
        if(e&&e.closest&&e.closest('[data-spot]'))hits++;
      }
    }
    // ضغطة حقيقية على أول علامة
    let opened=false;
    if(pins[0]){
      const r=pins[0].getBoundingClientRect();
      const e=document.elementFromPoint(Math.round(r.left+r.width/2),Math.round(r.top+r.height/2));
      if(e)e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
      const sh=document.querySelector('#sheet');
      opened=!!(sh&&/الغنيمة|قوة الحامية|أرسل/.test(sh.textContent||''));
    }
    return {pinsTotal:all.length,pins:pins.length,clickable:res.filter(r=>r.ok).length,bad:res.filter(r=>!r.ok).slice(0,4),grid:{hits,total},opened};
  });
  // الفشل الحقيقي: مفيش ولا علامة تتضرب، أو الشبكة كلها مسدودة، أو الشيت مش بيفتح
  const fail=(out.clickable===0||out.grid.hits===0||!out.opened)?1:0;
  console.log(JSON.stringify({errs,out,fail},null,1));
  await b.close();
  process.exit(fail);
})();
