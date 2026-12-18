/* حارس الرتابة: لو حجم جيش كسب، أي حجم أكبر منه لازم يكسب */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DIR=process.env.HOME+'/lords/assets/www';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('file://'+DIR+'/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1500);
  const out=await p.evaluate(()=>{
    if(!(S.world&&S.world.length))worldInit();
    const camps=(S.world||[]).filter(x=>!x.taken).map(sp=>({sp:sp,nb:{name:sp.name,lv:sp.lv,might:sp.power,wallHp:0,loot:sp.loot,spotId:sp.id,terrain:sp.type}}))
      .sort((a,b)=>mapDist(S.home,a.sp)-mapDist(S.home,b.sp)).slice(0,6);
    const rows=[];
    camps.forEach(c=>{
      const seq=[];
      for(let n=4;n<=40;n+=2){
        const pv=simWithArmy(c.nb,'inf',n);
        seq.push({n:n,win:!!(pv&&pv.win)});
      }
      let firstWin=null, violations=[];
      seq.forEach(s=>{if(s.win&&firstWin===null)firstWin=s.n;});
      if(firstWin!==null){
        seq.forEach(s=>{if(s.n>firstWin&&!s.win)violations.push(s.n);});
      }
      rows.push({camp:c.sp.name+' ('+c.sp.power+')',firstWin:firstWin,violations:violations,ok:violations.length===0});
    });
    return rows;
  });
  const bad=out.filter(r=>!r.ok).length;
  console.log(JSON.stringify({errs,rows:out,fail:bad},null,1));
  await b.close();
  process.exit(bad?1:0);
})();
