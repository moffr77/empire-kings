/* overlapguard.js — تداخل فعلي في الشاشات:
   (١) أي عنصر قابل للضغط لازم يبقى فوق الشريط السفلي بعد التمرير لآخر الشاشة.
   (٢) أي عنصر قابل للضغط ممنوع يغطي نص مش جواه (صف تكاليف/سطر مستخبي تحته).
   بيقيس ٣ مقاسات × ٤ شاشات. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL='file:///home/sandbox/lords/assets/www/index.html?nosplash=1';
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  const fails=[];
  for(const [w,h] of [[640,360],[900,450],[915,412]]){
    await p.setViewport({width:w,height:h,deviceScaleFactor:1});
    await p.goto(URL,{waitUntil:'load'}); await sleep(1500);
    const screens=['army','heroes','boss','campaign'];
    for(const sc of screens){
      const r=await p.evaluate((sc)=>{
        if(sc==='army')openArmy();
        else if(sc==='heroes')openHeroes();
        else if(sc==='campaign')openCampaign();
        else {S.bld.castle=25;S.stage=11;save();openStage(10);}
        const v=document.querySelector('#view');
        v.scrollTop=v.scrollHeight;                 /* آخر الشاشة */
        const nav=document.querySelector('#bottombar');
        const navTop=nav?nav.getBoundingClientRect().top:window.innerHeight;
        const clickables=[...v.querySelectorAll('button,[role="button"],[data-stage],[data-hero],[data-team],[data-tt],[data-ti],[data-q],[data-doc]')]
          .filter(e=>{const r=e.getBoundingClientRect();return r.height>0&&r.width>0&&getComputedStyle(e).visibility!=='hidden';});
        const out=[];
        /* (١) تحت الشريط */
        clickables.forEach(e=>{
          const r=e.getBoundingClientRect();
          const pos=getComputedStyle(e).position;
          if(r.bottom>navTop-1&&pos!=='sticky'&&pos!=='fixed')out.push({k:'under-nav',t:(e.textContent||'').trim().slice(0,22),
            by:Math.round(r.bottom-navTop),pos:pos});
        });
        /* (٢) زرار فوق نص مش جواه */
        const texts=[...v.querySelectorAll('*')].filter(e=>!e.children.length&&(e.textContent||'').trim().length>1);
        clickables.forEach(btn=>{
          const br=btn.getBoundingClientRect();
          texts.forEach(t=>{
            if(btn.contains(t))return;
            const cb=btn.closest('.card'), ct=t.closest('.card');
            if(cb&&cb===ct)return;                       /* الزرار جوه نفس الكارت — تداخل مقصود */
            if(btn.closest('.vhead')||btn.closest('.stkfoot'))return;  /* هيدر/فوتر ملزوق */
            if(t.closest('.vhead')||t.closest('.stkfoot'))return;      /* نص جوه هيدر ملزوق — المحتوى بيعدي تحته */
            const tr=t.getBoundingClientRect();
            const ox=Math.min(br.right,tr.right)-Math.max(br.left,tr.left);
            const oy=Math.min(br.bottom,tr.bottom)-Math.max(br.top,tr.top);
            const pos=getComputedStyle(btn).position;
            if(ox>10&&oy>4&&pos!=='sticky'&&pos!=='fixed')out.push({k:'covers-text',btn:(btn.textContent||'').trim().slice(0,18),
              txt:t.textContent.trim().slice(0,18),oy:Math.round(oy),pos:pos});
          });
        });
        return {out,scrollable:v.scrollHeight>v.clientHeight+2};
      },sc);
      if(r.out.length)fails.push({size:w+'x'+h,screen:sc,bad:r.out.slice(0,3)});
    }
  }
  const ok=fails.length===0&&errs.length===0;
  console.log(JSON.stringify({ok,fails,errs},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
