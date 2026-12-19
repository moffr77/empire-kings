/* balance.js — منحنى الزمن والتكلفة: القديم (0.9.26) جنب الجديد (0.9.27)
   بيشتغل على الدوال الحقيقية في الصفحة (cost/btime/BLD/CASTLE_REQ) وبينفّذ
   محاكاة لاعب جشع بطابورين: بيطوّر القلعة، وبعدين متطلباتها، وبعدين الإنتاج. */
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.setViewport({width:900,height:500,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1600);
  const out=await p.evaluate(()=>{
    const OLD={time:1.34,cost:1.42,prod:1.55,c0:1}, NEW={time:TIME_RATIO,cost:COST_RATIO,prod:PROD_EXP,c0:COST_EARLY};
    const bt=(P,k,l)=>Math.round(BLD[k].bt*Math.pow(P.time,l-1));
    const cs=(P,k,l)=>{const o={};for(const r in BLD[k].base)o[r]=BLD[k].base[r]*P.c0*Math.pow(P.cost,l-1);return o;};
    /* جدول الساعات لكل مستوى */
    const table={};
    for(const k of ['castle','farm','lumber','mine']){
      table[k]={old:[],new:[]};
      for(const l of [1,5,10,15,20,25]){
        table[k].old.push(+(bt(OLD,k,l)/3600).toFixed(2));
        table[k].new.push(+(bt(NEW,k,l)/3600).toFixed(2));
      }
    }
    const sumOld=['castle','farm','lumber','mine'].reduce((a,k)=>a+Array.from({length:25},(_,i)=>bt(OLD,k,i+1)).reduce((x,y)=>x+y,0),0)/3600;
    const sumNew=['castle','farm','lumber','mine'].reduce((a,k)=>a+Array.from({length:25},(_,i)=>bt(NEW,k,i+1)).reduce((x,y)=>x+y,0),0)/3600;
    /* محاكاة التقدم */
    function sim(P){
      const bld={}; for(const k in BLD)bld[k]=0;
      ['castle','wall','farm','lumber','mine','barracks','academy'].forEach(k=>bld[k]=1);
      const res={food:2000,wood:2400,stone:1200,ore:200,gold:800};
      const capOf2=c=>Math.round(7000*Math.pow(Math.max(1,c),1.85)*(1+0.055*Math.max(0,bld.vault||0)));
      const rate=(k,lv,c)=>Math.round(BLD[k].rate*Math.pow(Math.max(1,lv),P.prod)*(1+0.02*(c-1)));
      const q=[]; let t=0, first=null; const log={};
      while(t<14*1440){
        const cap=capOf2(bld.castle);
        const inc={food:0,wood:0,stone:0,ore:0,gold:0};
        for(const k of ['farm','lumber','mine','gold']){
          if(!bld[k])continue;
          const r=rate(k,bld[k],bld.castle)/60;
          if(k==='farm')inc.food+=r; else if(k==='lumber')inc.wood+=r;
          else if(k==='mine'){inc.ore+=r;inc.stone+=r*0.85;} else inc.gold+=r;
        }
        for(const k in res)res[k]=Math.min(res[k]+inc[k],cap);
        for(let i=q.length-1;i>=0;i--)if(q[i][2]<=t)q.splice(i,1);
        let moved=true;
        while(q.length<2&&moved){
          moved=false;
          const lv=bld.castle;
          if(lv<25){
            const req=CASTLE_REQ[lv+1];
            const ok=!req||bld[req[0]]>=req[1];
            const cc=cs(P,'castle',lv+1);
            if(ok&&Object.keys(cc).every(k=>res[k]>=cc[k])){
              for(const k in cc)res[k]-=cc[k];
              q.push(['castle',lv+1,t+bt(P,'castle',lv+1)/60]);bld.castle=lv+1;
              if(first===null)first=t; moved=true;
              if(lv+1===25)return {days:+(t/1440).toFixed(2),first:+first.toFixed(1),log};
              continue;
            }
          }
          const nxt=CASTLE_REQ[lv+1];
          let need=['farm','lumber','mine','gold'].filter(k=>bld[k]<lv&&(!BLD[k].unlock||lv>=BLD[k].unlock));
          if(!need.length)need=(nxt&&bld[nxt[0]]<nxt[1])?[nxt[0]]:['academy','barracks','wall','vault'].filter(k=>bld[k]<lv&&(!BLD[k].unlock||lv>=BLD[k].unlock));
          const inq=q.map(j=>j[0]);
          need=need.filter(k=>bld[k]<25&&inq.indexOf(k)<0);
          if(!need.length)continue;
          const aff=need.map(k=>({k,c:cs(P,k,bld[k]+1)})).filter(o=>Object.keys(o.c).every(r=>res[r]>=o.c[r]));
          if(!aff.length)continue;
          aff.sort((x,y)=>{const s=o=>Object.keys(o.c).reduce((a,r)=>a+o.c[r],0);return s(x)-s(y);});
          const o=aff[0];
          for(const r in o.c)res[r]-=o.c[r];
          q.push([o.k,bld[o.k]+1,t+bt(P,o.k,bld[o.k]+1)/60]);bld[o.k]+=1;
          if(first===null)first=t; moved=true;
        }
        t++;
        if(t%1440===0)log[t/1440]=bld.castle;
      }
      return {days:null,first:(first===null?null:+first.toFixed(1)),log};
    }
    const oldSim=sim(OLD), newSim=sim(NEW);
    const sweep={};
    for(const cr of [1.27,1.28,1.29,1.30,1.31]){const r=sim({time:TIME_RATIO,cost:cr,prod:PROD_EXP,c0:COST_EARLY});
      sweep[cr]={days:r.days,day1:r.log[1]||0,day2:r.log[2]||0};}
    return {table,sumOld:+sumOld.toFixed(1),sumNew:+sumNew.toFixed(1),
      old:{days:oldSim.days,day1:oldSim.log[1]||0,day3:oldSim.log[3]||0,day7:oldSim.log[7]||0,day14:oldSim.log[14]||0},
      neu:{days:newSim.days,day1:newSim.log[1]||0,day2:newSim.log[2]||0,day3:newSim.log[3]||0,day5:newSim.log[5]||0},
      sweep,consts:{TIME_RATIO,COST_RATIO,PROD_EXP,COST_EARLY}};
  });
  out.errs=errs;
  console.log(JSON.stringify(out,null,1));
  await b.close();
})();
