const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SCREENS=[
  ['home',()=>{closeView();navTo('city');}],
  ['army',()=>{navTo('army');}],
  ['heroes',()=>{navTo('heroes');}],
  ['campaign',()=>{openCampaign();}],
  ['research',()=>{navTo('research');}],
  ['map',()=>{navTo('nb');}],
  ['neighbors',()=>{openNeighbors();}],
  ['more',()=>{navTo('more');}],
  ['quests',()=>{openQuests();}],
  ['reports',()=>{try{openReports();}catch(e){}}],
  ['settings',()=>{try{openSettings();}catch(e){}}],
  ['help',()=>{try{openHelp();}catch(e){}}],
  ['bld_farm',()=>{closeView();openBuilding('farm');}],
  ['bld_castle',()=>{try{closeSheet();}catch(e){}openBuilding('castle');}],
  ['bld_barracks',()=>{try{closeSheet();}catch(e){}openBuilding('barracks');}],
  ['bld_wall',()=>{try{closeSheet();}catch(e){}openBuilding('wall');}],
  ['bld_market',()=>{try{closeSheet();}catch(e){}openBuilding('market');}],
  ['bld_gold',()=>{try{closeSheet();}catch(e){}openBuilding('gold');}],
  ['res_food',()=>{try{closeSheet();}catch(e){}openResource('food');}],
  ['res_gold',()=>{try{closeSheet();}catch(e){}openResource('gold');}],
  ['prep',()=>{try{closeSheet();}catch(e){}closeView();openBattlePrep(0);}]
];
(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage(); await p.setCacheEnabled(false);
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  const report={};
  for(const vp of [[360,640],[412,915],[900,450],[1600,720]]){
    await p.setViewport({width:vp[0],height:vp[1],deviceScaleFactor:1});
    await p.goto('file:///home/sandbox/lords/assets/www/index.html?nosplash=1',{waitUntil:'load'});
    await sleep(1500);
    await p.evaluate(()=>{S.hintOff=true;S.res={food:12345,wood:9876,stone:1500,ore:234, gold:3010};
      S.army.inf[0]=40;S.gems=150;S.revenge={id:3,at:Date.now()};renderAll();});
    for(const [name,fn] of SCREENS){
      try{ await p.evaluate(fn); }catch(e){ report[vp.join('x')+'/'+name]='ERR:'+String(e).slice(0,60); continue; }
      await sleep(260);
      const bad=await p.evaluate(()=>{
        const out=[];
        const clips=(cs)=>cs.overflowX==='hidden'||cs.overflowX==='clip'||cs.textOverflow==='ellipsis';
        for(const e of document.querySelectorAll('body *')){
          if(e.ownerSVGElement||e.tagName==='svg')continue;
          const cs=getComputedStyle(e);
          if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)continue;
          const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
          if(!own||!/[٠-٩0-9]/.test(own))continue;
          const r=e.getBoundingClientRect();
          if(r.width<2||r.height<2)continue;
          let clipped=e.scrollWidth>e.clientWidth+1;
          let a=e.parentElement;
          while(a&&a!==document.body){
            const acs=getComputedStyle(a);
            if(clips(acs)){
              const ar=a.getBoundingClientRect();
              if(r.right>ar.right+1||r.left<ar.left-1)clipped=true;
              break;
            }
            a=a.parentElement;
          }
          if(clipped)out.push({kind:'clip',t:own.slice(0,26),sw:e.scrollWidth,cw:e.clientWidth,cls:String(e.className||'').slice(0,22)});
          const fs=parseFloat(cs.fontSize)||12;
          /* نص مقصوص بنقاط (…) — ما بيتكشفش بالـoverflow، لازم يتقاس بالـscrollWidth */
          if(cs.textOverflow==='ellipsis'&&(e.scrollWidth-e.clientWidth)>=1)out.push({kind:'ellipsis',t:own.slice(0,26),sw:e.scrollWidth,cw:e.clientWidth,cls:String(e.className||'').slice(0,22)});
          /* الأرقام عربية-هندية في كل الواجهة — أي رقم لاتيني ظاهر = فشل */
          if(/[0-9]/.test(own))out.push({kind:'latinDigit',t:own.slice(0,26),fs,cls:String(e.className||'').slice(0,22)});
        }
        return out;
      });
      if(bad.length)report[vp.join('x')+'/'+name]=bad.slice(0,6);
    }
  }
  const fails=Object.keys(report);
  console.log(JSON.stringify({screens:SCREENS.length,clipped:fails.length,report,errs}));
  await b.close();
})();
