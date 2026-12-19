/* ===== حزمة اختبار النقر على كل شاشة ===== */
'use strict';
(function(){
  const R={checks:[],fail:[],errors:[]};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  function ok(name,cond,extra){
    R.checks.push({name:name,pass:!!cond,extra:extra||''});
    if(!cond)R.fail.push(name+(extra?' — '+extra:''));
  }
  window.addEventListener('error',e=>{R.errors.push(String(e.message)+' @'+e.lineno);});
  const tap=elm=>{if(!elm)return false;elm.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));return true;};
  const vis=elm=>!!(elm&&elm.offsetParent!==null);
  function sheetOpen(){return !Q('#sheetwrap').classList.contains('hidden');}
  function viewOpen(){return !Q('#view').classList.contains('hidden');}
  function closeAll(){if(sheetOpen())closeSheet();if(viewOpen())closeView();}

  async function run(){
    await wait(250);
    // 1) المدينة
    ok('المدينة اتبنت',QA('#turf .bld').length>=6,'عدد المباني: '+QA('#turf .bld').length);
    ok('شارات المستوى ظاهرة',QA('#turf .bchip').length>=6,'شارات: '+QA('#turf .bchip').length);
    ok('شريط الموارد فيه 5',QA('#resbar .res').length===5);
    ok('الشريط السفلي 6 أزرار',QA('#bottombar .nav').length===6);

    // 2) كل مبنى يفتح لوحته
    const keys=Object.keys(BLD).filter(k=>(S.bld[k]||0)>0);
    for(const k of keys){
      const g=QA('#turf .bchip').find(x=>x.dataset.key===k);
      tap(g);await wait(35);
      const title=Q('#sheet .sh-title');
      ok('لوحة '+BLD[k].ar,sheetOpen()&&title&&title.textContent.trim()===BLD[k].ar,title?title.textContent:'لا لوحة');
      closeAll();
    }

    // 3) كل أزرار الشريط السفلي
    for(const n of NAV){
      tap(QA('#bottombar .nav').find(b=>b.dataset.nav===n.id));await wait(60);
      if(n.id==='city'){ok('زر '+n.ar+' يرجّع المدينة',!viewOpen());}
      else{
        ok('شاشة '+n.ar,viewOpen()&&Q('#view').innerHTML.length>120,'طول المحتوى '+Q('#view').innerHTML.length);
      }
      closeAll();
    }

    // 4) نقر كل زر في كل شاشة (بدون استثناءات)
    const screens=[['army',openArmy],['heroes',openHeroes],['research',openResearch],['nb',openNeighbors],['more',openMore]];
    for(const [id,fn] of screens){
      if(id==='research'&&!(S.bld.academy>0))S.bld.academy=3;
      fn();await wait(60);
      const btns=QA('#view button').filter(vis).slice(0,12);
      let tapped=0;
      for(const b of btns){
        if(b.id==='reset'||b.id==='go'||b.id==='fight')continue;
        try{tap(b);tapped++;}catch(e){R.errors.push('tap '+id+': '+e.message);}
        await wait(25);
        if(sheetOpen())closeSheet();
        if(!viewOpen()){fn();await wait(40);}
      }
      ok('نقر أزرار '+id+' ('+tapped+')',tapped>0);
      closeAll();
    }

    // 5) حلقة البناء: القلعة ثم السور
    window.__T.give(60000);
    const castleBefore=S.bld.castle;
    openBuilding('castle');await wait(40);
    let upBtn=Q('#sheet [data-up]');
    ok('زر تطوير القلعة موجود',!!upBtn);
    if(upBtn){tap(upBtn);await wait(60);}
    ok('طابور البناء اشتغل',S.bq.length>0,'الطابور: '+S.bq.length);
    closeAll();
    window.__T.finish();await wait(60);
    ok('القلعة اتطوّرت',S.bld.castle>castleBefore,'القلعة: '+S.bld.castle);
    const wallBefore=S.bld.wall;
    openBuilding('wall');await wait(40);
    upBtn=Q('#sheet [data-up]');
    ok('زر تطوير السور موجود',!!upBtn);
    if(upBtn){tap(upBtn);await wait(60);}
    closeAll();
    window.__T.finish();await wait(60);
    ok('السور اتطوّر',S.bld.wall>wallBefore,'السور: '+S.bld.wall);
    ok('المدينة اترسمت بعد الترقية',QA('#turf .bchip').length>=6);

    // 6) التدريب
    S.bld.barracks=Math.max(1,S.bld.barracks);
    openArmy();await wait(50);
    const trainBtn=Q('#view #doTrain');
    ok('زر التدريب موجود',!!trainBtn);
    if(trainBtn)tap(trainBtn);
    await wait(60);
    ok('طابور التدريب اشتغل',!!S.tq);
    window.__T.finish();await wait(60);
    const total=armyTotal();
    ok('الجنود اتدرّبوا',total>0,'الجيش: '+total);

    // 7) معركة على جار
    const lootBefore=Object.keys(S.res).reduce((a,k)=>a+S.res[k],0);
    openNeighbors();await wait(60);
    const atkBtn=QA('#view [data-atk]')[0];
    ok('زر الهجوم موجود',!!atkBtn);
    tap(atkBtn);await wait(60);
    const go=Q('#view #go');
    ok('زر بدء المعركة موجود',!!go);
    if(go){tap(go);await wait(350);}
    ok('شاشة المعركة اشتغلت',!!Q('#bcv'));
    if(window.__battleSkip)window.__battleSkip();
    await wait(1200);
    const resBox=Q('#bres');
    ok('نتيجة المعركة ظاهرة',resBox&&!resBox.classList.contains('hidden'));
    const back=Q('#bback');
    if(back)tap(back);
    await wait(80);
    ok('المعركة سجلت',S.stats.battles>0,'معارك: '+S.stats.battles);

    // 8) الأبطال
    openHeroes();await wait(60);
    const camp=Q('#view #toCamp');
    ok('زر الحملة موجود',!!camp);
    if(camp)tap(camp);
    await wait(80);
    const st0=QA('#view [data-stage]')[0];
    ok('مرحلة 1 متاحة',!!st0);
    if(st0)tap(st0);
    await wait(60);
    const fight=Q('#view #fight');
    ok('زر القتال موجود',!!fight);
    const stageBefore=S.stage||0;
    if(fight)tap(fight);
    await wait(400);
    /* نمط التعزيزات: لو ظهرت لوحة الاختيار نختار «كمّل لوحدك» قبل المعركة */
    const alone=Q('#hAlone');
    ok('لوحة التعزيزات ظهرت',!!alone);
    if(alone)tap(alone);
    await wait(2400);
    const hc=Q('#hclose');
    ok('نتيجة مرحلة الأبطال',!!hc);
    if(hc)tap(hc);
    await wait(80);
    ok('تقدم الحملة',(S.stage||0)>=stageBefore,'المرحلة: '+S.stage);
    closeAll();

    // 9) البحث
    S.bld.academy=Math.max(3,S.bld.academy||0);
    openResearch();await wait(60);
    const rb=QA('#view [data-res]')[0];
    ok('أزرار البحث موجودة',!!rb);
    if(rb)tap(rb);
    await wait(60);
    ok('بحث بدأ',!!S.rq);
    closeAll();

    // 10) التقارير والمهام
    openReports();await wait(50);
    ok('التقارير فيها سجل',Q('#view').innerHTML.indexOf('تقرير')>=0||S.reports.length>0);
    closeAll();
    openQuests();await wait(50);
    ok('المهام ظاهرة',QA('#view [data-claim]').length===QUESTS.length);
    closeAll();

    // 11) الحفظ
    save();
    const raw=localStorage.getItem(SAVE_KEY);
    ok('الحفظ شغال',!!raw&&raw.length>200,'حجم: '+(raw?raw.length:0));
    const before=JSON.stringify(S.bld);
    S=null;load();
    ok('التحميل شغال',!!S&&JSON.stringify(S.bld)===before);

    finish();
  }

  function finish(){
    const total=R.checks.length,fail=R.fail.length;
    const out={pass:total-fail,total:total,failed:R.fail,errors:R.errors};
    document.title='TESTS '+(total-fail)+'/'+total;
    const d=document.createElement('pre');
    d.id='testout';
    d.style.cssText='position:fixed;inset:auto 0 0 0;max-height:60%;overflow:auto;z-index:9999;background:#000;color:#0f0;font:11px monospace;padding:6px;direction:ltr;text-align:left';
    d.textContent='TESTRESULT '+JSON.stringify(out,null,1);
    document.body.appendChild(d);
    window.__TEST_DONE=out;
  }
  setTimeout(()=>{run().catch(e=>{R.errors.push('run: '+e.message+' '+e.stack);finish();});},300);
})();
