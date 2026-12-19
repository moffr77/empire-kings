/* boxguard.js — أي نص جوه صندوق مدوّر لازم يفضل جواه.
   clipguard بيقيس القص الأفقي بس؛ ده بيقيس الرأسي كمان:
   textBottom ≤ boxBottom − padding، وtextTop ≥ boxTop + padding،
   وكل حاجة جوه حدود الشاشة. بيقيس ٣ مقاسات × ٤ حالات معركة. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const mk=(a0,p0,win)=>{
  document.querySelectorAll('#bres').forEach(e=>e.remove());
  const d=document.createElement('div');d.id='bres';d.className='hidden';
  d.style.cssText='position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:12px;background:#000000aa';
  document.body.appendChild(d);
  showBattleResult({win,loot:win?{food:12400,wood:8800,stone:22100,ore:30400}:null,
    lost:win?{inf:6}:{inf:22,rng:9},nb:{name:'سيدة الحديد'},a0,p0,revenge:false,
    shave:win?238:0,dFrac:win?0.7:0.25});
};
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  const sizes=[[640,360],[900,450],[915,412]];
  const cases=[[25200,18300,true,'win'],[25200,36100,false,'lose-down'],[40000,26000,false,'lose-up'],[1000,1000,false,'tie']];
  const fails=[];
  for(const [w,h] of sizes){
    await p.setViewport({width:w,height:h,deviceScaleFactor:1});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1600);
    for(const [a0,p0,win,tag] of cases){
      const r=await p.evaluate((mk,a0,p0,win,tag)=>{
        eval('('+mk+')')(a0,p0,win);
        const card=document.querySelector('.bres-card');
        if(!card)return {tag,missing:true};
        const cr=card.getBoundingClientRect();
        const body=card.querySelector('.sh-body');
        const br=body?body.getBoundingClientRect():cr;
        const pad=3;
        const bad=[];
        const walk=[...card.querySelectorAll('*')];
        for(const el of walk){
          if(el.children.length)continue;
          if(el.closest('.sh-foot'))continue;
          const t=(el.textContent||'').trim();
          if(!t)continue;
          const r2=el.getBoundingClientRect();
          if(r2.height<1)continue;
          if(r2.bottom>cr.bottom-pad)bad.push({t:t.slice(0,28),out:'card-bottom',by:Math.round(r2.bottom-cr.bottom+pad)});
          if(r2.bottom>br.bottom-1)bad.push({t:t.slice(0,28),out:'body-bottom',by:Math.round(r2.bottom-br.bottom+1)});
          if(r2.top<cr.top+pad-1)bad.push({t:t.slice(0,28),out:'top',by:Math.round(cr.top+pad-r2.top)});
          if(r2.right>cr.right-pad)bad.push({t:t.slice(0,28),out:'right',by:Math.round(r2.right-cr.right+pad)});
          if(r2.left<cr.left+pad-1)bad.push({t:t.slice(0,28),out:'left',by:Math.round(cr.left+pad-r2.left)});
          if(r2.bottom>window.innerHeight)bad.push({t:t.slice(0,28),out:'viewport',by:Math.round(r2.bottom-window.innerHeight)});
        }
        const vline=card.querySelector('.vline');
        return {tag,cardBottom:Math.round(cr.bottom),bodyBottom:Math.round(br.bottom),vh:window.innerHeight,
          vlineBottom:vline?Math.round(vline.getBoundingClientRect().bottom):null,
          vlineLines:vline?Math.round(vline.getBoundingClientRect().height/ (parseFloat(getComputedStyle(vline).lineHeight)||16)):null,
          bad};
      },mk.toString(),a0,p0,win,tag);
      if(r.missing)fails.push({size:w+'x'+h,tag,err:'card missing'});
      if(r.bad&&r.bad.length)fails.push({size:w+'x'+h,tag,bad:r.bad.slice(0,4)});
      if(r.vlineBottom!=null&&r.cardBottom!=null&&r.vlineBottom>r.cardBottom-3)
        fails.push({size:w+'x'+h,tag,err:'vline outside card',vlineBottom:r.vlineBottom,cardBottom:r.cardBottom});
    }
  }
  const ok=fails.length===0;
  console.log(JSON.stringify({ok,fails,errs},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
