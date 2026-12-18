const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1500);
  const scen=[
    {tag:'village/10inf', type:'village', army:{inf:[10,0,0,0,0]}},
    {tag:'castle/12inf',  type:'castle',  army:{inf:[12,0,0,0,0]}},
    {tag:'forest/12inf',  type:'forest',  army:{inf:[12,0,0,0,0]}},
    {tag:'monster/12inf', type:'monster', army:{inf:[12,0,0,0,0]}},
    {tag:'mine/12inf',    type:'mine',    army:{inf:[12,0,0,0,0]}},
    {tag:'mixed/14',      type:'village', army:{inf:[6,0,0,0,0],rng:[4,0,0,0,0],cav:[4,0,0,0,0]}}
  ];
  const rows=[];
  for(const s of scen){
    await p.evaluate((sc)=>{
      const z={inf:[0,0,0,0,0],rng:[0,0,0,0,0],cav:[0,0,0,0,0],sie:[0,0,0,0,0]};
      for(const k in sc.army)z[k]=sc.army[k];
      S.army=z; save();
      if(!(S.world&&S.world.length))worldInit();
      const x=document.querySelector('[data-nav="nb"]');
      if(x)x.click();
    },s);
    await sleep(800);
    const pick=await p.evaluate((t)=>{
      const list=(S.world||[]).filter(x=>!x.taken&&x.type===t);
      const sp=list.length?list[0]:(S.world||[]).filter(x=>!x.taken)[0];
      const g=document.querySelector('#mapinner [data-spot="'+sp.id+'"]');
      if(g)g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
      return {name:sp.name,type:sp.type,power:sp.power,ap:armyPower(),heur:(armyPower()>sp.power*0.95)};
    },s.type);
    await sleep(700);
    const pre=await p.evaluate(()=>{
      const t=document.querySelector('#sheet');
      const txt=t?t.textContent.replace(/\s+/g,' '):'';
      const m=txt.match(/خسائرك المتوقعة ([0-9,]+)/);
      return {win:/هتكسب/.test(txt),loss:m?m[1]:'?'};
    });
    await p.evaluate(()=>{const btn=document.querySelector('#marchBtn');if(btn)btn.click();});
    await sleep(800);
    await p.evaluate(()=>{if(S.marches&&S.marches[0])S.marches[0].arrive=Date.now()-500;});
    await sleep(2100);
    await p.evaluate(()=>{const x=document.querySelector('#bskip');if(x)x.click();});
    await sleep(1300);
    const real=await p.evaluate(()=>{
      const x=document.querySelector('#bres');
      const txt=x?x.textContent.replace(/\s+/g,' ').trim():'';
      const m=txt.match(/خسائرك\s*([0-9,]+)\s*جندي/);
      return {win:/انتصار/.test(txt),loss:m?m[1]:'?'};
    });
    await p.evaluate(()=>{const x=document.querySelector('#bback');if(x)x.click();});
    await sleep(700);
    rows.push({tag:s.tag,target:pick.name+' ('+pick.type+' '+pick.power+')',heurWouldSay:pick.heur?'win':'lose',sheet:pre,real:real,
      sheetMatches:pre.win===real.win&&String(pre.loss)===String(real.loss),
      heuristicMatches:pick.heur===real.win});
  }
  const bad=rows.filter(r=>!r.sheetMatches).length;
  console.log(JSON.stringify({errs,rows,sheetFailures:bad},null,1));
  await b.close();
  process.exit(bad?1:0);
})();
