/* حارس الإصدار: VERSION في الروت = VERSION في assets/www = APP_VER = الشيب على شاشة الإعدادات */
const puppeteer=require('puppeteer-core');
const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const REPO=process.env.HOME+'/ek-repo';
/* الواجهة بقت بأرقام لاتينية: شيب الإصدار لازم يطلع «الإصدار 0.9.14» بالظبط */
const ar=v=>String(v);
(async()=>{
  const root=fs.readFileSync(REPO+'/VERSION','utf8').trim();
  const www=fs.readFileSync(REPO+'/assets/www/VERSION','utf8').trim();
  const core=fs.readFileSync(REPO+'/assets/www/js/core.js','utf8');
  const m=core.match(/APP_VER='([^']+)'/);
  const app=m?m[1]:null;
  /* فحص ثابت: ممنوع رقم إصدار مكتوب بالإيد في assets/www — المصدر الوحيد APP_VER و VERSION */
  const hardcoded=[];
  (function walk(dir){
    for(const f of fs.readdirSync(dir)){
      const full=dir+'/'+f;
      if(fs.statSync(full).isDirectory()){walk(full);continue;}
      if(/\.(png|jpg|jpeg|webp|svg|woff2?|ttf|mp3|ogg|apk)$/i.test(f))continue;
      if(/^VERSION$/.test(f))continue;
      const txt=fs.readFileSync(full,'utf8');
      txt.split('\n').forEach((line,i)=>{
        if(/0\.9\.\d/.test(line) && !/APP_VER\s*=/.test(line))hardcoded.push(full.replace(REPO+'/','')+':'+(i+1)+': '+line.trim().slice(0,80));
      });
    }
  })(REPO+'/assets/www');
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
  await p.setViewport({width:800,height:360,deviceScaleFactor:2});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  await p.goto('file://'+process.env.HOME+'/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  await p.evaluate(()=>{openSettings();});
  await sleep(700);
  const chip=await p.evaluate(()=>{
    const els=[...document.querySelectorAll('#view .chip, #view b, #view span')];
    const t=els.map(e=>e.textContent.trim()).filter(x=>x.indexOf('الإصدار')>=0);
    return t.length?t[0]:null;
  });
  await p.screenshot({path:'/downloads/shots/light/ver-settings.png'});
  const norm=x=>String(x||'').replace(/[.٫]/g,'.').replace(/[\u0660-\u0669]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  /* الشيب بقى بأرقام عربية-هندية — بنقارن بعد تحويل الاتنين لنفس الشكل */
  const expect='الإصدار '+app;
  const ok=root===www&&www===app&&!!chip&&norm(chip)===norm(expect)&&hardcoded.length===0;
  await b.close();
  console.log(JSON.stringify({root,www,app,chip,expect,ok,hardcoded,errs}));
  process.exit(ok?0:1);
})();
