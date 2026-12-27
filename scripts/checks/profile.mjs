// node profile.mjs <port> <WxH> <id,id…>   which functions take the time while scrolling through these sections (dev server, for readable names)
import {open,wait} from "./lib.mjs"; const [,,port="9895",wh="390x844",ids="welcome,phera"]=process.argv,[w,h]=wh.split("x").map(Number),b=await open({port:+port,w,h,cpu:+(process.env.CPU||4)});
try{ await b.goto("/",{settle:9000}); await b.c("Profiler.enable"); await b.c("Profiler.setSamplingInterval",{interval:500});
 for(const id of ids.split(",")){ await b.ev(`const e=document.getElementById('${id}');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*.6)`); await wait(5000); await b.c("Profiler.start");
  const n=await b.ev(`let n=0;const t0=performance.now();while(performance.now()-t0<5000){await new Promise(r=>requestAnimationFrame(r));n++;scrollBy({top:14,behavior:'instant'})}return n`); const {profile:p}=await b.c("Profiler.stop");
  const self=new Map(),tot=(p.endTime-p.startTime)/1000,byId=new Map(p.nodes.map(x=>[x.id,x])); p.samples.forEach((s,i)=>{const f=byId.get(s).callFrame,k=f.functionName+" "+f.url.split("/").pop().slice(0,40)+":"+f.lineNumber;self.set(k,(self.get(k)||0)+p.timeDeltas[i]/1000)});
  console.log(`== ${id}: ${n} frames in 5 s`); for(const [k,v] of [...self].sort((a,b)=>b[1]-a[1]).slice(0,16)) console.log(String(Math.round(100*v/tot)).padStart(3)+"%  "+(v/n).toFixed(1).padStart(5)+" ms a frame  "+k); }
}catch(e){console.log("CRASH",e)} await b.close(); process.exit();
