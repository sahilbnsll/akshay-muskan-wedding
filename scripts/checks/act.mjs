import {open,ok,done,wait,S} from "./lib.mjs"; import {readdirSync,readFileSync,rmSync,mkdirSync} from "node:fs"; const [,,port,wh,ids]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h}); const dl=`${S}/dl${port}`; try{rmSync(dl,{recursive:true})}catch{} mkdirSync(dl); await b.c("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:dl.replaceAll("/","\\"),eventsEnabled:true});
try{
 for(const id of ids.split(",")){ await b.goto("/#"+id,{settle:3000}); const sel=`#${id} .cs-act .rbtn`;
  let f=await b.find(sel,{scroll:false}); ok(id+" activity button reachable",f?.ok,`${f?.text} ${Math.round(f?.w)}x${Math.round(f?.h)} top=${f?.top}`);
  await b.tap(f.x,f.y); await wait(250); let busy=await b.ev(`return document.querySelector(arg).disabled`,sel); await wait(300); await b.shot(`act-${w}-${id}`);
  const back=await b.until(`return !document.querySelector(arg).disabled`,9000,sel); ok(id+" reacts, then is ready again",busy&&back,`busy=${busy} ready after ${back}ms`);
  if(id==="phera"){ for(let i=0;i<2;i++){f=await b.find(sel,{scroll:false});await b.tap(f.x,f.y);await wait(500);await b.until(`return !document.querySelector(arg).disabled`,9000,sel)} const l=await b.ev(`return document.querySelectorAll('.lamps .lit').length+' '+document.querySelector('.cs-tag').innerText`); ok("phera counts circles",l.startsWith("3"),l) }
  f=await b.find(`#${id} .cs-more`,{scroll:false}); ok(id+" Details reachable",f?.ok,`${Math.round(f?.w)}x${Math.round(f?.h)} top=${f?.top}`); await b.tap(f.x,f.y); await wait(2600);
  const links=await b.ev(`const p=document.querySelector('#'+arg+' .cs-panel');return {top:Math.round(p.getBoundingClientRect().top),bottom:Math.round(p.getBoundingClientRect().bottom),scrolls:p.scrollHeight>p.clientHeight+1,links:[...p.querySelectorAll('a,button')].map(e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [e.innerText.trim(),e.href||'',e.target,Math.round(r.width)+'x'+Math.round(r.height),e===t||e.contains(t)?'ok':'COVERED by '+t?.className]}),facts:p.querySelector('dl').innerText.replace(/\\n+/g,' | '),note:p.querySelector('.cs-note')?.innerText}`,id); console.log("   ",JSON.stringify(links)); await b.shot(`panel-${w}-${id}`);
  const cal=links.links.filter(l=>/calendar/i.test(l[0])); ok(id+" calendar buttons",["phera","reception"].includes(id)?cal.length===2:cal.length===0,cal.map(c=>c[0]).join());
  if(cal.length){ const q=await b.find(`#${id} .textlink`,{scroll:false}); await b.tap(q.x,q.y); await wait(1500); const files=readdirSync(dl); const file=files.find(x=>x.endsWith(".ics")); ok(id+" .ics downloaded",!!file,files.join()); if(file){console.log(readFileSync(dl+"/"+file,"utf8").replace(/\r\n/g,"⏎\n      "));rmSync(dl+"/"+file)} }
 }
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/venue\/model|resort-|favicon/.test(e)).slice(0,8).join("\n        ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
