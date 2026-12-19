/* textguard.js — نصوص الشاشات: إملاء + جمل كاملة + مفيش تكرار.
   بيدور على غلطات معروفة في كل الشاشات (إبدأ/إبتدأ/هيقى/مبناك/إنشاء الله)
   وبيتأكد إن شاشة الزعيم فيها الجملة الكاملة والمكافأة مرة واحدة بس. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);
  const bad=[];
  const BANNED=['إبدأ','إبتدأ','إنشاء الله','هيقى','مبناك','إستلم','إنتصار'];
  const screens=[['city',null],['army','openArmy'],['heroes','openHeroes'],['campaign','openCampaign'],
    ['research','openResearch'],['neighbors','openNeighbors'],['more','openMore']];
  const seen={};
  for(const [name,fn] of screens){
    const t=await p.evaluate((fn)=>{
      try{ if(fn)window[fn](); }catch(e){ return 'ERR:'+e.message; }
      const v=document.querySelector('#view');
      return (v?v.textContent:'')+' '+(document.body.textContent||'');
    },fn);
    seen[name]=t.replace(/\s+/g,' ');
    BANNED.forEach(w=>{ if(t.indexOf(w)>=0) bad.push(name+': فيه «'+w+'»'); });
  }
  /* شاشة الزعيم */
  const boss=await p.evaluate(()=>{
    S.bld.castle=25;S.stage=11;save();
    openStage(10);
    const v=document.querySelector('#view');
    const btn=v.querySelector('#fight');
    return {txt:v.textContent.replace(/\s+/g,' '), btn:btn?btn.textContent.trim():'',
      btnCls:btn?btn.className:'', medals:(v.textContent.match(/ميدالية/g)||[]).length};
  });
  BANNED.forEach(w=>{ if(boss.txt.indexOf(w)>=0) bad.push('boss: فيه «'+w+'»'); });
  if(boss.btn!=='ابدأ المعركة') bad.push('زرار الزعيم نصه «'+boss.btn+'» مش «ابدأ المعركة»');
  if(boss.medals>1) bad.push('كلمة «ميدالية» اتكررت '+boss.medals+' مرات في شاشة الزعيم');
  if(boss.txt.indexOf('محتاج 3 نجوم بقوة')<0&&boss.txt.indexOf('محتاج ٣ نجوم بقوة')<0) bad.push('جملة «محتاج ٣ نجوم بقوة … عشان تعدّي» مش موجودة');
  if(boss.txt.indexOf('عشان تعدّي')<0) bad.push('«عشان تعدّي» مش موجودة');
  if(boss.txt.indexOf('مكافأة الزعيم')<0) bad.push('«مكافأة الزعيم» مش موجودة');
  if(boss.txt.indexOf('قوة الفريق أقل من العدو —')>=0) bad.push('الجملة المقطوعة القديمة لسه موجودة');
  if(/green/.test(boss.btnCls)) bad.push('زرار الزعيم لسه أخضر ('+boss.btnCls+')');
  const ok=bad.length===0&&errs.length===0;
  console.log(JSON.stringify({ok,bad,errs,boss:boss.txt.slice(0,220),btn:boss.btn},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
