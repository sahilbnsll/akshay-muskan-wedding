// node smooth.mjs <port> <WxH> [px per second] [section ids, comma separated, or -] [css to add]   scrolls the page at an even pace and times every frame. Each section is printed as soon as it is measured.
// LIMIT=140 (seconds) is the most it takes in all; sections it had no time for are named at the end, ready to be passed on as the list.
import {open,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844",speed="1500",ids="-",css=""]=process.argv,[w,h]=wh.split("x").map(Number),T0=Date.now(),LIMIT=+(process.env.LIMIT||140)*1000,left=()=>LIMIT-(Date.now()-T0);
const b=await open({port:+port,w,h,cpu:+(process.env.CPU||1)}); try{ await b.goto("/",{settle:1000}); if(css)await b.ev(`const s=document.createElement('style');s.textContent=arg;document.head.append(s)`,css);
 // until the page has rehearsed every scene, but never longer than 25 seconds
 const t0=Date.now(); let idle=0; while(idle<6&&Date.now()-t0<25000){idle=await b.ev(`return document.querySelector(".rehearsal")?.hidden!==false`)&&Date.now()-t0>5000?idle+1:0;await wait(250)} console.log(`rehearsal ${idle<6?"NOT over":"over"} after ${Math.round((Date.now()-t0)/1000)} s`);
 const all=await b.ev(`const S=[...document.querySelectorAll('main section[id], .cs-event')].filter(e=>e.id).map(e=>({id:e.id,top:e.getBoundingClientRect().top+scrollY})).sort((a,b)=>a.top-b.top),H=innerHeight,end=document.documentElement.scrollHeight-H;return S.map((s,i)=>({...s,from:Math.max(0,s.top-H/2),to:Math.min(end,(S[i+1]?.top??1e9)-H/2)}))`);
 if(!Array.isArray(all))throw new Error(all); const want=ids==="-"||!ids?null:ids.split(","),todo=all.filter(s=>!want||want.includes(s.id)),late=[]; for(const x of want??[])if(!all.some(s=>s.id===x))console.log("no such section:",x,"  there are:",all.map(s=>s.id).join());
 let T=0,B=0; for(const s of todo){ if(left()<4000){late.push(s.id);continue} const most=Math.round(Math.min(left()-2000,Math.max(6000,(s.to-s.from)/+speed*4000)));
  const r=await Promise.race([b.ev(`const {top,from,to,most,speed}=arg,frame=()=>new Promise(r=>requestAnimationFrame(r)),f=[];
   if(Math.abs(scrollY-from)>100){scrollTo({top:Math.max(0,from-200),behavior:'instant'});await new Promise(r=>setTimeout(r,700))}
   await frame();let last=performance.now(),stuck=0;const t0=last;
   while(scrollY<to-1&&last-t0<most&&stuck<30){await frame();const t=performance.now(),d=t-last,y=scrollY;last=t;if(y>=from-1)f.push([y,d]);scrollBy({top:Math.min(48,d*speed/1000),behavior:'instant'});stuck=scrollY===y?stuck+1:0}
   const done=to-from<1?1:Math.min(1,(scrollY-from)/(to-from)),far=f.filter(x=>x[1]>110).map(([y,d])=>Math.round(d)+"@"+Math.round(y-top)).join(" "),g=f.map(x=>x[1]).sort((a,b)=>a-b),q=p=>Math.round(g[Math.floor(g.length*p)]??0);
   return {n:g.length,p50:q(.5),p95:q(.95),max:Math.round(g.at(-1)??0),bad:g.filter(x=>x>34).length,far,done:Math.round(done*100)}`,{...s,most,speed:+speed}),wait(most+6000).then(()=>"no answer from the page")]);
  if(typeof r==="string"||!r){console.log(s.id.padEnd(14),"CRASH",r);late.push(s.id);continue} T+=r.n;B+=r.bad;
  console.log(s.id.padEnd(14),String(r.n).padStart(4),"frames  half within",String(r.p50).padStart(3),"ms  95% within",String(r.p95).padStart(3),"ms  longest",String(r.max).padStart(4),"ms  below 30 a second:",Math.round(100*r.bad/Math.max(1,r.n))+"%",r.done<99?`(only ${r.done}% of it in ${Math.round(most/1000)} s)`:"",r.far); }
 console.log(want||late.length?"measured part:":"whole page:",Math.round(100*B/Math.max(1,T))+"% of frames below 30 a second"); if(late.length)console.log("NOT MEASURED:",late.join());
}catch(e){console.log("CRASH",e)} await b.close(); process.exit();
