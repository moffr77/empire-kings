/* اختبار «أسرى الحرب»: الغارة الناجحة بتقصّر طابور البناء + السطر بيظهر في النتيجة. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,180)));
  await p.setViewport({width:900,height:450,deviceScaleFactor:2});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  const r=await p.evaluate(()=>{
    S.hintOff=true;renderAll();
    const out={};
    /* ١) طابور طويل + جار قوي → قص */
    S.bq=[{key:'castle',to:11,start:now(),dur:7200}];
    const before=S.bq[0].dur;
    out.shave1=shaveQueue({might:40000});
    out.before=before; out.after=S.bq[0].dur;
    out.ok1=out.shave1>0&&out.after<before;
    /* ٢) من غير طابور → صفر */
    S.bq=[]; out.shave2=shaveQueue({might:40000}); out.ok2=out.shave2===0;
    /* ٣) الحد الأقصى: مفيش قص أكتر من نص الوقت الباقي */
    S.bq=[{key:'farm',to:5,start:now(),dur:100}];
    out.shave3=shaveQueue({might:99999999});
    out.after3=S.bq[0].dur; out.ok3=out.after3>=50;
    /* ٤) السطر بيظهر في لوحة النتيجة */
    S.bq=[];
    const bv=document.querySelector('#view');
    bv.innerHTML='<div id="bres" class="hidden" style="position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:12px;background:#000000aa"></div>';
    showBattleResult({win:true,loot:{food:1200,wood:800},lost:{inf:2},nb:{name:'لورد الظلام'},
      a0:5200,p0:3100,revenge:false,shave:150,dFrac:0.7});
    out.line=(document.querySelector('#bres')||{}).textContent||'';
    out.ok4=/أسرى من القرية قصّروا طابور البناء/.test(out.line);
    out.ok4b=/د/.test(out.line);
    out.txt=out.line.replace(/\s+/g,' ').slice(0,200);
    return out;
  });
  await p.screenshot({path:'/downloads/shots/light/n25-result.png'});
  const ok=r.ok1&&r.ok2&&r.ok3&&r.ok4;
  console.log(JSON.stringify({ok,shave1:r.shave1,before:r.before,after:r.after,shave3:r.shave3,after3:r.after3,
    ok1:r.ok1,ok2:r.ok2,ok3:r.ok3,ok4:r.ok4,txt:r.txt,errs},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
