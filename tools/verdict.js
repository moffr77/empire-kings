/* حارس الحكم: اللي الشيت بيقوله لازم يكون اللي المعركة بتعمله */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DIR=process.env.HOME+'/lords/assets/www';
(async()=>{
  const cases=[8,10,15,20];
  const rows=[];
  let fail=0;
  for(const n of cases){
    const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
    const p=await b.newPage();
    await p.setViewport({width:640,height:360,deviceScaleFactor:1});
    await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
    const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
    await p.goto('file://'+DIR+'/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1400);
    await p.evaluate((cnt)=>{
      S.army={inf:[cnt,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
      save();
      if(!(S.world&&S.world.length))worldInit();
      const x=document.querySelector('[data-nav="nb"]');
      if(x)x.click();
    },n);
    await sleep(900);
    const pick=await p.evaluate(()=>{
      const sp=(S.world||[]).filter(x=>!x.taken).sort((a,b)=>mapDist(S.home,a)-mapDist(S.home,b))[0];
      const g=document.querySelector('#mapinner [data-spot="'+sp.id+'"]');
      if(g)g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
      return {name:sp.name,power:sp.power};
    });
    await sleep(800);
    const pre=await p.evaluate(()=>{
      const t=document.querySelector('#sheet');
      const txt=t?t.textContent.replace(/\s+/g,' '):'';
      const m=txt.match(/هتكسب · خسائرك المتوقعة (\S+)|هتخسر · خسائرك المتوقعة (\S+)/);
      const win=/هتكسب/.test(txt);
      const n=m?(m[1]||m[2]):'?';
      return {win:win,loss:n};
    });
    await p.evaluate(()=>{const btn=document.querySelector('#marchBtn');if(btn)btn.click();});
    await sleep(900);
    await p.evaluate(()=>{if(S.marches&&S.marches[0])S.marches[0].arrive=Date.now()-500;});
    await sleep(2300);
    await p.evaluate(()=>{const b=document.querySelector('#bskip');if(b)b.click();});
    await sleep(1500);
    const real=await p.evaluate(()=>{
      const x=document.querySelector('#bres');
      const txt=x?x.textContent.replace(/\s+/g,' ').trim():'';
      const win=/انتصار/.test(txt);
      const m=txt.match(/خسائرك(\d+)جندي/);
      return {win:win,loss:m?m[1]:'?',raw:txt.slice(0,60)};
    });
    const ok=(pre.win===real.win)&&(String(pre.loss)===String(real.loss));
    if(!ok)fail++;
    rows.push({units:n,target:pick.name+' '+pick.power,predicted:pre,actual:real,match:ok,errs:errs});
    await b.close();
  }
  console.log(JSON.stringify({rows,fail},null,1));
  process.exit(fail?1:0);
})();
