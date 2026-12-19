/* حارس السلامة: تحويل الأرقام للعرض ما لازمش يلمس أي قيمة نصية أو سمة.
   بيتأكد إن الجافاسكريبت العادي لسه بيرجّع أرقام عادية، وإن كل الأرقام اللي ظاهرة عربية،
   وإن مفيش HTML متسلل جوه أي attribute. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  await p.evaluate(()=>{S.hintOff=true;renderAll();});
  await sleep(200);

  const r=await p.evaluate(()=>{
    const out={};
    /* ١) الدوال الأصلية ما اتلمستش */
    out.x1=('x'+1); out.x1ok=('x'+1)==='x1';
    out.s7=String(7); out.s7ok=String(7)==='7';
    out.ts=(12).toString(); out.tsok=(12).toString()==='12';
    out.num=typeof (5+5); out.numok=(5+5)===10;
    out.protoOk=Number.prototype.toString.call(123)==='123';
    /* ٢) توست فيه رقم: النص الظاهر عربي، والقيمة النصية سليمة */
    const t=document.createElement('div'); t.className='toast';
    t.textContent='حد الجيش '+(120+3);
    document.body.appendChild(t);
    out.toastText=t.textContent;
    out.toastHtml=t.innerHTML;
    /* ٣) مفيش <span> جوه أي سمة في الصفحة كلها */
    const bad=[];
    for(const el of document.querySelectorAll('*'))
      for(const a of el.attributes)
        if(/<span/i.test(a.value))bad.push(el.tagName+'['+a.name+']');
    out.attrBad=bad.slice(0,5);
    /* ٤) مفيش سبان جوه SVG */
    out.svgSpans=document.querySelectorAll('svg span').length;
    return out;
  });
  await sleep(250);
  const after=await p.evaluate(()=>{
    const t=document.querySelector('.toast');
    return {text:t?t.textContent:null, html:t?t.innerHTML:null,
      latin:(document.body.innerText.match(/[0-9]/g)||[]).slice(0,5)};
  });
  const ok= r.x1ok&&r.s7ok&&r.tsok&&r.numok&&r.protoOk
    && /١٢٣/.test(after.text||'')
    && r.attrBad.length===0 && r.svgSpans===0 && after.latin.length===0;
  console.log(JSON.stringify({ok,concat:{x1:r.x1,x1ok:r.x1ok,s7:r.s7,s7ok:r.s7ok,ts:r.ts,tsok:r.tsok,numok:r.numok,protoOk:r.protoOk},
    toast:{before:r.toastText,after:after.text,html:after.html},attrBad:r.attrBad,svgSpans:r.svgSpans,latin:after.latin,errs},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
