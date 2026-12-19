const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:640,height:360,deviceScaleFactor:5});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  const concat=await p.evaluate(()=>({
    x8:('x'+8), x8type:typeof ('x'+8),
    s7:String(7), ts:(8).toString(), cat:''+8,
    protoNum:Number.prototype.toString===Object.getPrototypeOf(Number.prototype).toString||null,
    override:(()=>{const s=String(8);return {v:s,hasSpan:/<span/.test(s)};})()
  }));
  /* توست فيه رقم — هل النص فيه ١٢٣ ومفيش HTML في أي سمة؟ */
  const toast=await p.evaluate(()=>{
    const t=document.createElement('div');t.className='toast';t.textContent='حد الجيش '+(120+3);
    document.body.appendChild(t);
    return {text:t.textContent,html:t.innerHTML};
  });
  await sleep(300);
  const attrScan=await p.evaluate(()=>{
    const bad=[];
    for(const el of document.querySelectorAll('*')){
      for(const a of el.attributes){
        if(/<span/i.test(a.value))bad.push(el.tagName+'['+a.name+']='+a.value.slice(0,60));
      }
    }
    return bad.slice(0,5);
  });
  const toastAfter=await p.evaluate(()=>{
    const t=document.querySelector('.toast');
    return t?{text:t.textContent,html:t.innerHTML}:null;
  });
  /* تكبير ٥× لسطر «الجيش ... من ...» في لوحة اللورد + ٪ الإعدادات */
  const shots=[];
  await p.evaluate(()=>{S.hintOff=true;S.army.inf[0]=0;renderAll();openLord();});
  await sleep(600);
  const r1=await p.evaluate(()=>{const e=[...document.querySelectorAll('#sheet .row')].find(x=>/الجيش/.test(x.textContent));if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left-6,y:b.top-6,width:b.width+12,height:b.height+12};});
  if(r1){await p.screenshot({path:'/downloads/shots/light/n24-armyfrac.png',clip:r1});shots.push('armyfrac');}
  const fracText=await p.evaluate(()=>{const e=[...document.querySelectorAll('#sheet .row')].find(x=>/الجيش/.test(x.textContent));return e?{txt:e.textContent.trim(),html:e.innerHTML.slice(0,160)}:null;});
  await p.evaluate(()=>{closeSheet();openSettings();});
  await sleep(600);
  const r2=await p.evaluate(()=>{const e=[...document.querySelectorAll('.setrow')].find(x=>/المؤثرات/.test(x.textContent));if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left-4,y:b.top-4,width:b.width+8,height:b.height+8};});
  if(r2){await p.screenshot({path:'/downloads/shots/light/n24-sndrow.png',clip:r2});shots.push('sndrow');}
  console.log(JSON.stringify({concat,toast,toastAfter,attrScan,fracText,shots,errs},null,1));
  await b.close();
})();
