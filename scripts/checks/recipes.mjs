// node recipes.mjs <port> <WxH> [to px]   lists every way of painting (GPU pipeline) that the scroll needs and the rehearsal had not prepared, with the place where it is first met
import {open,wait} from "./lib.mjs"; const [,,port="9754",wh="1366x768",to="1e9"]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h}),ev=[]; b.on("Tracing.dataCollected",e=>ev.push(...e.value)); const done=new Promise(r=>b.on("Tracing.tracingComplete",r));
await b.c("Tracing.start",{transferMode:"ReportEvents",traceConfig:{includedCategories:["blink.user_timing","disabled-by-default-skia.shaders"]}});
await b.goto("/",{settle:1000}); for(let i=0,idle=0;i<160&&idle<6;i++){idle=await b.ev(`return document.querySelector(".rehearsal")?.hidden!==false`)&&i>20?idle+1:0;await wait(250)}
await b.ev(`const S=[...document.querySelectorAll('main section[id], .cs-event')].filter(e=>e.id).map(e=>({id:e.id,top:Math.round(e.getBoundingClientRect().top+scrollY)})).sort((a,b)=>a.top-b.top),end=Math.min(${+to},document.documentElement.scrollHeight-innerHeight);performance.mark('at:start+0');let last=performance.now(),n=0;
  while(scrollY<end-2&&n++<6000){await new Promise(r=>requestAnimationFrame(r));const t=performance.now(),d=t-last;last=t;const s=S.findLast(x=>x.top<=scrollY+innerHeight*.5)??S[0];performance.mark('at:'+s.id+(scrollY-s.top<0?'':'+')+Math.round(scrollY-s.top)+' '+Math.round(d));scrollBy({top:Math.min(48,d*1.5),behavior:'instant'})}`);
await b.c("Tracing.end"); await done;
const marks=ev.filter(e=>/^at:/.test(e.name)).sort((a,b)=>a.ts-b.ts),t0=marks[0].ts,ready=new Set(),met=new Map();
const uses=ev.filter(e=>/^RP\(/.test(e.name)).sort((a,b)=>a.ts-b.ts); for(const e of uses){if(e.ts<t0)ready.add(e.name);else if(!ready.has(e.name)&&!met.has(e.name)){let i=marks.findLastIndex(m=>m.ts<=e.ts);const worst=Math.max(...marks.slice(i,i+5).map(m=>+m.name.split(" ")[1]||0));met.set(e.name,[marks[i].name.split(" ")[0].slice(3),worst,e.args?.area??""])}}
if(process.argv[5])for(const n of ready)if(new RegExp(process.argv[5]).test(n))console.log("READY",n);
console.log(ready.size,"prepared,",met.size,"met unprepared"); for(const [n,[at,ms,area]] of met)console.log(at.padEnd(20),String(ms).padStart(4)+" ms",String(area).padStart(8),n); await b.close(); process.exit();
