/* verdictcheck.js — الحكم على شاشة نتيجة الغارة لازم يطابق الرقمين المعروضين.
   ٢٠ حالة: أعلى/أقل/تعادل وفروق صغيرة وكبيرة، انتصار وهزيمة.
   الفحص: اتجاه الجملة يطابق المقارنة، النسبة تتحسب من نفس الرقمين،
   ومستحيل تطلع «أعلى» والرقم أقل، ولا رقم سالب في النسبة. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,180)));
  await p.setViewport({width:900,height:500,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1700);

  const res=await p.evaluate(()=>{
    const cases=[];
    const pairs=[[25200,36100],[36100,25200],[1000,1000],[1000,1005],[1005,1000],
      [5200,3100],[3100,5200],[1,1000000],[1000000,1],[999,1000],[1000,999],
      [12000,11900],[11900,12000],[400,800],[800,400],[50,50],[30000,45000],[45000,30000],[750,1000],[1000,750]];
    const out=[];
    for(const [a0,p0] of pairs){
      for(const win of [true,false]){
        const v=verdictLine(a0,p0);
        const up=a0>p0, down=a0<p0, eq=Math.abs(a0/p0-1)<0.01;
        const expectDir=eq?'eq':(up?'up':'down');
        const bad=[];
        if(v.dir!==expectDir)bad.push('dir='+v.dir+' expected '+expectDir);
        if(v.pct<0)bad.push('negative pct');
        if(/أعلى/.test(v.txt)&&a0<p0)bad.push('says higher while lower');
        if(/أقل/.test(v.txt)&&a0>p0)bad.push('says lower while higher');
        if(!eq){
          const want=up?Math.round((a0/p0-1)*100):Math.round((1-a0/p0)*100);
          if(v.pct!==want)bad.push('pct '+v.pct+' != '+want);
          if(v.txt.indexOf(ar(want))<0)bad.push('text missing '+want);
        }
        /* النصيحة لازم تطابق الحالة — مش بس الرقم */
        const adv=adviceLine(win,a0,p0);
        if(win){
          if(adv.indexOf('التشكيل والأرض كسبوا')<0)bad.push('win advice: '+adv);
        }else if(eq){
          if(/درّب جيش أكبر/.test(adv))bad.push('tie loss says train bigger');
          if(/أقل بـ/.test(adv))bad.push('tie loss says less by');
          if(adv.indexOf('متساويتين')<0)bad.push('tie advice: '+adv);
        }else if(up){
          if(/درّب جيش أكبر/.test(adv))bad.push('stronger army told to train bigger');
          if(adv.indexOf('تشكيلك')<0)bad.push('stronger army advice: '+adv);
        }else{
          if(adv.indexOf('درّب جيش أكبر')<0)bad.push('weaker army advice: '+adv);
          if(/كسبوا المعركة/.test(adv))bad.push('loss advice says formation won');
        }
        out.push({a0,p0,win,dir:v.dir,pct:v.pct,txt:v.txt,adv,bad});
      }
    }
    /* الشاشة نفسها: نفس الرقمين اللي في البوكسات هي اللي في الجملة */
    const mk=(a0,p0,win)=>{
      document.querySelectorAll('#bres').forEach(e=>e.remove());
      const d=document.createElement('div');d.id='bres';d.className='hidden';
      d.style.cssText='position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:12px;background:#000';
      document.body.appendChild(d);
      showBattleResult({win,loot:{food:10},lost:{inf:1},nb:{name:'لورد الظلام'},a0,p0,revenge:false,shave:0,dFrac:0.7});
      const t=document.querySelector('#bres').textContent.replace(/\s+/g,' ');
      return t;
    };
    const screens=[];
    for(const [a0,p0,win] of [[25200,36100,true],[25200,36100,false],[5200,3100,true],[1000,1000,false]]){
      const t=mk(a0,p0,win);
      const v=verdictLine(a0,p0);
      const adv=adviceLine(win,a0,p0);
      screens.push({a0,p0,win,hasBoth:t.indexOf(fmtFull(a0))>=0&&t.indexOf(fmtFull(p0))>=0,
        hasLine:t.indexOf(v.txt)>=0,hasAdvice:t.indexOf(adv)>=0,adv, txt:t.slice(0,180)});
    }
    return {out,screens};
  });

  const badCases=res.out.filter(c=>c.bad.length);
  const badScreens=res.screens.filter(s=>!s.hasBoth||!s.hasLine||!s.hasAdvice);
  const ok=badCases.length===0&&badScreens.length===0;
  console.log(JSON.stringify({ok,cases:res.out.length,badCases:badCases.slice(0,5),
    screens:res.screens.map(s=>({a0:s.a0,p0:s.p0,win:s.win,hasBoth:s.hasBoth,hasLine:s.hasLine,hasAdvice:s.hasAdvice,adv:s.adv})),
    sample:res.out.slice(0,4).map(c=>c.txt+' | '+c.adv),errs},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
