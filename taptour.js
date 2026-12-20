/* taptour — جولة نقر كاملة: كل زرار ظاهر في كل شاشة، والتحقق من الحفظ مش من الشاشة */
const puppeteer=require('puppeteer-core');
const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PART=process.argv[2]||'all';
const SETUP=()=>{
  S.hintOff=true;
  S.res={food:90000,wood:90000,stone:90000,ore:90000,gold:90000};
  S.army.inf[0]=40;S.army.rng[0]=20;S.army.cav[0]=10;S.army.sie[0]=4;
  S.gems=1500;S.stats.trained=60;S.stats.wins=3;S.stats.battles=5;S.stats.built=4;
  S.team=[0,1];S.heroes.forEach((h,i)=>{h.lv=3;h.rank=1;h.medals=40;});
  S.stage=3;S.bld.castle=10;S.bld.barracks=5;S.bld.academy=3;S.bld.smith=2;S.bld.manor=2;
  S.revenge={id:3,at:Date.now()};
  S.reports=[{type:'attack',win:true,nb:'لورد الظلام',t:Date.now(),loot:{food:900,gold:400},lost:{inf:2},enemy:12}];
  S.daily={day:dailyKey(),base:{trained:0,wins:0,res:0},list:['d_train','d_res','d_win'],claimed:{}};
  save();renderAll();
};
const SCREENS=[
  ['city',()=>{closeView();navTo('city');}],
  ['army',()=>{closeView();navTo('army');}],
  ['heroes',()=>{closeView();navTo('heroes');}],
  ['campaign',()=>{closeView();openCampaign();}],
  ['research',()=>{closeView();navTo('research');}],
  ['map',()=>{closeView();navTo('nb');}],
  ['neighbors',()=>{closeView();openNeighbors();}],
  ['more',()=>{closeView();navTo('more');}],
  ['quests',()=>{closeView();openQuests();}],
  ['reports',()=>{closeView();openReports();}],
  ['settings',()=>{closeView();openSettings();}],
  ['help',()=>{closeView();openHelp();}],
  ['bld_castle',()=>{try{closeSheet();}catch(e){}closeView();openBuilding('castle');}],
  ['bld_barracks',()=>{try{closeSheet();}catch(e){}closeView();openBuilding('barracks');}],
  ['bld_market',()=>{try{closeSheet();}catch(e){}closeView();openBuilding('market');}],
  ['bld_wall',()=>{try{closeSheet();}catch(e){}closeView();openBuilding('wall');}],
  ['prep',()=>{try{closeSheet();}catch(e){}closeView();openBattlePrep(0);}],
  ['stage',()=>{try{closeSheet();}catch(e){}closeView();S.stage=11;openStage(10);}],
  ['hero0',()=>{try{closeSheet();}catch(e){}closeView();openHero(0);}]
];
const GROUPS={part1:SCREENS.slice(0,10),part2a:SCREENS.slice(10,12).concat(SCREENS.slice(16)),part2b:SCREENS.slice(12,16),part3:SCREENS.filter(x=>['settings','help'].includes(x[0])),part4:SCREENS.filter(x=>x[0]==='prep'),part5:SCREENS.filter(x=>['stage','hero0'].includes(x[0]))};
(async()=>{
  const list=PART==='all'?SCREENS:(GROUPS[PART]||SCREENS);
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
  let dialogs=[]; p.on('dialog',async d=>{dialogs.push(d.message().slice(0,40));try{await d.dismiss();}catch(e){}});
  await p.setViewport({width:900,height:450,deviceScaleFactor:1});
  await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'}); await sleep(1600);
  await p.evaluate(SETUP); await sleep(300);
  const rows=[];
  for(const [name,fn] of list){
    const count=await p.evaluate((fnStr)=>{
      const f=new Function('return ('+fnStr+')')();try{f();}catch(e){}
      const vis=e=>{const cs=getComputedStyle(e);const r=e.getBoundingClientRect();
        return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0.05&&r.width>6&&r.height>6&&r.bottom>0&&r.top<innerHeight+40;};
      const sel='#view button, #sheet button, #bottombar button, #view [data-claim], #view [data-daily], #view [data-buy], #view [data-q], #view [data-tt], #view [data-ti], #view [data-hero], #view [data-team], #view [data-slot], #view [data-m], #view [data-ps], #view [data-tg], #view [data-f], #view [data-scout], #view [data-atk]';
      window.__tapSel=sel;
      return [...document.querySelectorAll(sel)].filter(vis).length;
    }, fn.toString());
    for(let i=0;i<count;i++){
      const before=await p.evaluate(()=>localStorage.getItem('qal3a_save')||JSON.stringify(localStorage));
      const sig0=await p.evaluate(()=>{
        const strip=s=>String(s||'').replace(/[0-9٠-٩]/g,'').replace(/\s+/g,' ').trim();
        const v=document.querySelector('#view'), sh=document.querySelector('#sheet'), c=document.querySelector('#citywrap'), m=document.querySelector('#mapinner');
        return strip(v?v.innerHTML:'')+'#'+strip(sh?sh.innerHTML:'')+'#'+strip(c?c.innerHTML:'')+'#'+(m?m.getAttribute('transform'):'');
      });
      errs=[];
      const label=await p.evaluate((i)=>{
        const f=new Function('return ('+window.__nav+')')();
        return null;
      }).catch(()=>null);
      const res=await p.evaluate(async (i,fnStr)=>{
        try{closeSheet();}catch(e){}
        document.querySelectorAll('.toast').forEach(t=>t.remove());
        const f=new Function('return ('+fnStr+')')();
        try{f();}catch(e){}
        const vis=e=>{const cs=getComputedStyle(e);const r=e.getBoundingClientRect();
          return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0.05&&r.width>6&&r.height>6&&r.bottom>0&&r.top<innerHeight+40;};
        const els=[...document.querySelectorAll(window.__tapSel)].filter(vis);
        const el=els[i];
        if(!el)return {skipped:true};
        const lab=(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,30)||el.id||el.className;
        const dis=el.disabled||el.classList.contains('off')||el.classList.contains('locked');
        if(dis)return {label:lab,disabled:true};
        if(el.classList.contains('on')&&el.tagName==='BUTTON'&&/tab|stage/.test(el.className))return {label:lab,disabled:true,already:true};
        el.click();
        return {label:lab};
      }, i, fn.toString());
      await sleep(300);
      const after=await p.evaluate(()=>localStorage.getItem('qal3a_save')||JSON.stringify(localStorage));
      const sig1=await p.evaluate(()=>{
        const strip=s=>String(s||'').replace(/[0-9٠-٩]/g,'').replace(/\s+/g,' ').trim();
        const v=document.querySelector('#view'), sh=document.querySelector('#sheet'), c=document.querySelector('#citywrap'), m=document.querySelector('#mapinner');
        const toast=(document.querySelector('.toast')||{}).textContent||'';
        return {sig:strip(v?v.innerHTML:'')+'#'+strip(sh?sh.innerHTML:'')+'#'+strip(c?c.innerHTML:'')+'#'+(m?m.getAttribute('transform'):''),toast:toast.trim().slice(0,40)};
      });
      if(res.skipped){dialogs=[];continue;}
      const saveChanged=before!==after;
      const viewChanged=sig0!==sig1.sig;
      const responded=saveChanged||viewChanged||!!sig1.toast||dialogs.length>0;
      const dlg=dialogs.length?dialogs.slice(0,1)[0]:'';dialogs=[];
      rows.push({dialog:dlg,screen:name,button:res.label||'—',disabled:!!res.disabled,clicked:!res.disabled,
        save:saveChanged,view:viewChanged,toast:sig1.toast,err:errs.slice(0,1),pass:res.disabled?true:responded});
    }
  }
  const fails=rows.filter(r=>!r.pass);
  fs.writeFileSync('/downloads/taptour-'+PART+'.json',JSON.stringify({rows,fails,errs},null,1));
  console.log(JSON.stringify({tested:rows.length,fails:fails.length,failList:fails.slice(0,12)}));
  await b.close();
})();
