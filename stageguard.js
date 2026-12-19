/* stageguard.js — حملة الأبطال ٣٣ مرحلة: القاعدة والزعماء والقابلية للفوز.
   (١) ٣٠ مرحلة عادية + ٣ زعماء عند ١١/٢٢/٣٣، والقوة تتزايد، والزعيم أقوى من اللي قبله.
   (٢) آخر ١٠ مراحل (٢٤–٣٣) تحتاج قلعة ٢٥، وأول مرحلة تحتاج قلعة ١.
   (٣) كل مرحلة قابلة للفوز بفريق معقول في مستوى القلعة اللي بتفتحها:
       بنحاكي لاعب كسب كل المراحل اللي قبلها (أبطال + مستويات + ميداليات)
       ونطلب teamPower ≥ ١٫١٥ × قوة المرحلة، ومش أقوى من ٦ أضعاف (عشان تفضل معركة). */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:900,height:500,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1600);
  const r=await p.evaluate(()=>{
    const bad=[];
    if(STAGE_TOTAL!==33)bad.push('STAGE_TOTAL='+STAGE_TOTAL+' مش ٣٣');
    const rows=[];
    let bosses=0;
    for(let i=0;i<STAGE_TOTAL;i++){
      const st=stageInfo(i);
      if(st.boss)bosses++;
      const prev=i>0?stageInfo(i-1):null;
      if(prev&&!st.boss&&!prev.boss&&st.power<=prev.power)bad.push('قوة المرحلة '+st.n+' مش أكبر من '+prev.n);
      if(st.boss&&prev&&st.power<=prev.power*1.2)bad.push('الزعيم '+st.n+' مش أقوى بوضوح');
      if(st.n>1&&st.castle<stageInfo(i-1).castle)bad.push('شرط القلعة بيرجع لورا عند '+st.n);
      rows.push({n:st.n,power:st.power,boss:!!st.boss,castle:st.castle,medals:st.medals,gems:st.gems});
    }
    if(bosses!==3)bad.push('عدد الزعماء '+bosses+' مش ٣');
    if(stageInfo(0).castle!==1)bad.push('المرحلة ١ محتاجة قلعة '+stageInfo(0).castle);
    for(let n=24;n<=33;n++)if(stageCastleOf(n)!==25)bad.push('المرحلة '+n+' محتاجة قلعة '+stageCastleOf(n)+' مش ٢٥');
    for(let n=1;n<=23;n++)if(stageCastleOf(n)>=25)bad.push('المرحلة '+n+' مقفولة على قلعة ٢٥ بدري');
    /* محاكاة لاعب كسب كل المراحل اللي قبل المرحلة n */
    function teamAt(n){
      /* اللاعب بيركّز كل حاجة على الخمسة اللي بيلعب بيهم — مش بيوزّع على العشرين */
      const heroes=[];
      for(let i=0;i<20;i++)heroes.push({lv:1,rank:1,grade:0,medals:i<3?30:0});
      const team=[0,1,2,3,4];
      for(let k=1;k<n;k++){
        const s=stageInfo(k-1);
        const h=heroes[s.hero];
        h.lv+=1;
        h.medals+=s.medals;
        if(team.indexOf(s.hero)<0){
          /* الميداليات بتتجمّع في الفريق الأساسي */
          const t=team[0];heroes[t].medals+=s.medals;h.medals-=s.medals;
        }
      }
      /* صرف الميداليات: الرتبة أولاً (٢٦٠ لكل ٢٥ ميدالية) وبعدها الدرجة */
      team.forEach(ti=>{
        const h=heroes[ti];
        let guard=0;
        while(guard++<400){
          const rankCost=h.rank*25, gradeCost=(h.grade+1)*40;
          const canRank=h.rank<8&&h.medals>=rankCost, canGrade=h.grade<4&&h.medals>=gradeCost;
          if(!canRank&&!canGrade)break;
          const rankVal=canRank?260/rankCost:0, gradeVal=canGrade?380/gradeCost:0;
          if(rankVal>=gradeVal){h.medals-=rankCost;h.rank++;}else{h.medals-=gradeCost;h.grade++;}
        }
      });
      return team.reduce((a,ti)=>{const h=heroes[ti];return a+Math.round(h.lv*35+h.rank*260+h.grade*380+100);},0);
    }
    const win=[];
    for(let n=1;n<=STAGE_TOTAL;n++){
      const st=stageInfo(n-1), tp=teamAt(n), ratio=tp/st.power;
      win.push({n,power:st.power,team:tp,ratio:+ratio.toFixed(2),castle:st.castle,boss:!!st.boss});
      if(ratio<1.15)bad.push('المرحلة '+n+': الفريق '+tp+' أقل من ١٫١٥× قوة '+st.power+' (نسبة '+ratio.toFixed(2)+')');
      if(ratio>6)bad.push('المرحلة '+n+' سهلة بزيادة (نسبة '+ratio.toFixed(2)+')');
    }
    return {bad,rows,win,total:STAGE_TOTAL};
  });
  const ok=r.bad.length===0&&errs.length===0;
  console.log(JSON.stringify({ok,bad:r.bad.slice(0,8),errs,
    sample:r.win.filter(w=>w.n<=3||w.boss||w.n>=31),
    ratios:{min:Math.min(...r.win.map(w=>w.ratio)),max:Math.max(...r.win.map(w=>w.ratio))}},null,1));
  await b.close();
  process.exit(ok?0:1);
})();
