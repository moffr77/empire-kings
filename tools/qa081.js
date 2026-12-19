/* حارس 0.8.1: الجيران موصولة · زر التدريب مكشوف · المنجم جوه الكادر · نص الإعدادات */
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
  const rows=[]; const add=(n,ok,d)=>rows.push({n,ok,d});

  // 1) الجيران موصولة من «المزيد»
  await p.evaluate(()=>{navTo('more');});
  await sleep(700);
  const nb=await p.evaluate(()=>{
    const btn=document.querySelector('[data-m="neighbors"]');
    if(!btn)return {found:false};
    btn.click();
    return {found:true};
  });
  await sleep(900);
  const nbScreen=await p.evaluate(()=>{
    const t=(document.querySelector('#view')||{}).textContent||'';
    return {hasNeighbors:/الجيران/.test(t),hasAtk:!!document.querySelector('[data-atk]'),cards:document.querySelectorAll('.nbcard').length};
  });
  add('neighbors screen reachable',nb.found&&nbScreen.hasNeighbors&&nbScreen.hasAtk,JSON.stringify(nbScreen));
  // والتجهيز بيفتح من «هجوم»
  await p.evaluate(()=>{const b=document.querySelector('[data-atk]');if(b)b.click();});
  await sleep(900);
  const prep=await p.evaluate(()=>{
    const t=(document.querySelector('#view')||{}).textContent||'';
    return {open:/التشكيل|هجوم|ابدأ/.test(t),len:t.replace(/\s+/g,' ').length};
  });
  add('battle prep opens from attack',prep.open,JSON.stringify(prep));

  // 2) زر التدريب مكشوف
  await p.evaluate(()=>{navTo('army');});
  await sleep(900);
  const tr=await p.evaluate(()=>{
    const btn=Q('#doTrain'); if(!btn)return {found:false};
    const r=btn.getBoundingClientRect();
    const pts=[[0.5,0.5],[0.5,0.25],[0.5,0.75]];
    const hits=pts.map(([fx,fy])=>{
      const x=Math.round(r.left+r.width*fx), y=Math.round(r.top+r.height*fy);
      const e=document.elementFromPoint(x,y);
      return e?(e.id==='doTrain'||btn.contains(e)?'doTrain':(e.className||e.tagName)):'none';
    });
    return {found:true,rect:{t:Math.round(r.top),b:Math.round(r.bottom)},hits:hits};
  });
  add('train button clickable at its centre',tr.found&&tr.hits.every(h=>h==='doTrain'),JSON.stringify(tr));

  // 3) المنجم جوه الكادر
  await p.evaluate(()=>{S.hintOff=true;navTo('city');renderAll();});
  await sleep(1000);
  const mine=await p.evaluate(()=>{
    const st=Q('#stage').getBoundingClientRect();
    // أكبر عنصر للمنجم هو المبنى نفسه؛ العناصر الصغيرة علامات «+»
    const cand=Array.from(document.querySelectorAll('#turf [data-key]')).filter(x=>x.dataset.key==='mine');
    if(!cand.length)return {found:false};
    const g=cand.sort((a,b)=>{const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();return rb.width*rb.height-ra.width*ra.height;})[0];
    const r=g.getBoundingClientRect();
    const inside=r.top>=st.top-1&&r.bottom<=st.bottom+1&&r.left>=st.left-1&&r.right<=st.right+1;
    // نضغط على أكبر جزء مرئي من رسم المنجم نفسه
    let best=null,bestA=0;
    g.querySelectorAll('path,polygon,rect,ellipse,circle').forEach(el=>{
      const b=el.getBoundingClientRect(); const a=b.width*b.height;
      if(a>bestA){bestA=a;best=el;}
    });
    const br=best?best.getBoundingClientRect():r;
    const cx=Math.round(br.left+br.width/2), cy=Math.round(br.top+br.height/2);
    const hit=document.elementFromPoint(cx,cy);
    // نجرّب ضغطة حقيقية في نص المبنى ونتأكد إن شيت المنجم اتفتح
    if(hit)hit.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    const sh=document.querySelector('#sheet');
    const opened=sh?/منجم الحديد/.test(sh.textContent||''):false;
    if(typeof closeSheet==='function')closeSheet();
    return {found:true,inside,rect:{t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right)},
      stage:{t:Math.round(st.top),b:Math.round(st.bottom),l:Math.round(st.left),r:Math.round(st.right)},
      hit:hit?(hit.tagName+(hit.closest&&hit.closest('[data-key]')?('/'+hit.closest('[data-key]').dataset.key):'')):'none',clickable:opened};
  });
  add('iron mine inside the stage',mine.found&&mine.inside&&mine.clickable,JSON.stringify(mine));

  // 4) نص الإعدادات + theme-color
  const meta=await p.evaluate(()=>{
    const m=document.querySelector('meta[name="theme-color"]');
    return {theme:m?m.content:'none',themeAttr:document.documentElement.getAttribute('data-theme')};
  });
  add('theme-color matches the day theme',meta.theme==='#f2ece0',JSON.stringify(meta));
  const st=await p.evaluate(()=>{navTo('more');openSettings();const t=(document.querySelector('#sheet')||document.querySelector('#view')||{}).textContent||'';return {old:/أسود وذهب/.test(t)};});
  add('no stale night copy in settings',st.old===false,JSON.stringify(st));

  const fail=rows.filter(r=>!r.ok).length;
  console.log(JSON.stringify({errs,rows,fail},null,1));
  await b.close();
  process.exit(fail?1:0);
})();
