/* حارس الأرقام: أي رقم عربي-هندي في نص اللاعب = فشل */
const fs=require('fs');
const path=require('path');
const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DIR=process.env.HOME+'/lords/assets/www';
const AR=/[\u0660-\u0669]/;

function stripComments(src){
  return src.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').filter(l=>!/^\s*\/\//.test(l)).join('\n');
}
const files=fs.readdirSync(path.join(DIR,'js')).filter(f=>f.endsWith('.js')&&f!=='test.js');
const fileHits=[];
files.forEach(f=>{
  const src=stripComments(fs.readFileSync(path.join(DIR,'js',f),'utf8'));
  src.split('\n').forEach((line,i)=>{
    if(AR.test(line))fileHits.push({file:'js/'+f,line:i+1,text:line.trim().slice(0,120)});
  });
});

(async()=>{
  const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--hide-scrollbars'],headless:'new'});
  const p=await b.newPage();
  await p.setViewport({width:640,height:360,deviceScaleFactor:1});
  await p.evaluateOnNewDocument(()=>{try{localStorage.clear();}catch(e){}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
  await p.goto('file://'+DIR+'/index.html?nosplash=1',{waitUntil:'load'});
  await sleep(1500);
  const screens=['city','army','heroes','research','nb','more'];
  const domHits=[];
  const scan=async(tag)=>{
    const t=await p.evaluate(()=>(document.body.innerText||''));
    const lines=t.split('\n').filter(l=>/[\u0660-\u0669]/.test(l));
    if(lines.length)domHits.push({screen:tag,lines:lines.slice(0,6)});
  };
  for(const s of screens){
    await p.evaluate((id)=>{
      const b=document.querySelector('[data-nav="'+id+'"]');
      if(b)b.click();
    },s);
    await sleep(900);
    await scan(s);
  }
  // spot sheet for a mine and a monster camp
  const extra=await p.evaluate(()=>{
    if(!(S.world&&S.world.length))worldInit();
    const mine=(S.world||[]).find(x=>x.type==='mine')||S.world[0];
    const mon=(S.world||[]).find(x=>x.type==='monster')||S.world[1];
    const out=[];
    [mine,mon].forEach(sp=>{openSpot(sp.id);out.push((document.querySelector('#sheet')||{}).textContent||'');closeSheet();});
    return out.join('\n');
  });
  const extraHits=extra.split('\n').filter(l=>/[\u0660-\u0669]/.test(l));
  console.log(JSON.stringify({fileHits,domHits,extraHits:extraHits.slice(0,6),errs},null,1));
  await b.close();
  process.exit(fileHits.length||domHits.length||extraHits.length?1:0);
})();
