// How soon each ceremony's room and clothes are there on mobile data: BASE=… node rooms-load.mjs <port> [KB per second] [ms to stay in each room] [day|evening]
// Walks down the page the way a guest does, so everything that queues ahead of the rooms is on the line too.
import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9790",kb="400",stay="2500",tone]=process.argv;
const b=await open({port:+port,w:390,h:760}); const at={},kind={}; let t0=Date.now();
b.on("Network.requestWillBeSent",e=>at[e.requestId]={u:new URL(e.request.url).pathname.replace("/assets/",""),s:Date.now()-t0,p:e.request.initialPriority}); b.on("Network.loadingFinished",e=>{const r=at[e.requestId];if(r){r.e=Date.now()-t0;r.b=e.encodedDataLength}});
await b.c("Network.setCacheDisabled",{cacheDisabled:false}); await b.c("Network.emulateNetworkConditions",{offline:false,latency:120,downloadThroughput:+kb*1024,uploadThroughput:90*1024});
await b.goto("/",{settle:1500});
if(tone){await b.ev(`localStorage.setItem("palace:tone",arg)`,tone);await b.goto("/",{settle:1500});console.log("tone:",await b.ev("return JSON.stringify(document.documentElement.dataset)+' '+document.documentElement.className.slice(-60)"))}
const [top,high]=await b.ev(`const r=document.querySelector('#celebrations').getBoundingClientRect();return [r.top+scrollY,r.height]`);
for(let y=0;y<top;y+=top/14){await b.ev(`scrollTo(0,${y})`);await wait(700)}
const step=high/7, blank=[],bare=[],IDS=['lagan','bhaat','haldi','mehendi','phera','baraat','reception']; const from=Date.now()-t0;
for(let i=0;i<7;i++){ await b.ev(`scrollTo(0,${top+step*(i+.42)})`); await wait(+stay);
 const s=await b.ev(`const l=[...document.querySelectorAll('.cs-layer[data-room]')].filter(e=>getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.05).map(e=>{const m=e.querySelector('img');return {room:+e.dataset.room,src:(m?.currentSrc||m?.src||'').split('/').pop(),there:!!m&&m.complete&&m.naturalWidth>0}});const p=[...document.querySelectorAll('.cs-couple img')].map(m=>m.src.split('/').slice(-2).join('/')+(m.complete&&m.naturalWidth||getComputedStyle(m).opacity<.5?'':' MISSING'));return {on:document.querySelector('.cstage [aria-current]')?.innerText.trim(),l,p}`);
 console.log(i,JSON.stringify(s)); const mine=s.l.filter(x=>x.room===i); if(!mine.length||!mine[0].there)blank.push(IDS[i]); if(s.p.length!==2||s.p.some(x=>!x.startsWith(IDS[i])||/MISSING/.test(x)))bare.push(IDS[i]+': '+s.p); }
const all=Object.values(at), before=all.filter(r=>r.e&&r.e>from-8000), sum={}; for(const r of before){const k=r.u.split("/").slice(0,2).join("/")+" "+r.p;(sum[k]??={n:0,kb:0});sum[k].n++;sum[k].kb+=r.b/1024|0}
console.log(Object.entries(sum).sort((a,b)=>b[1].kb-a[1].kb).slice(0,9).map(([k,v])=>`${k}: ${v.n} files ${v.kb} KB`).join("\n"));
ok("every room's picture is there "+stay+" ms after the guest arrives",blank.length===0,blank); ok("they wear the clothes of the room they stand in",bare.length===0,bare); ok("no errors",b.errors.length===0,b.errors.slice(0,4)); await b.close(); done(); process.exit();
