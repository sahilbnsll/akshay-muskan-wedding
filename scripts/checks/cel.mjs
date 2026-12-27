import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844"]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h}); const N={lagan:"Lagan",bhaat:"Bhaat",haldi:"Haldi",mehendi:"Mehendi",phera:"Phere",baraat:"Baraat",reception:"Reception"};
const room=id=>Object.keys(N).indexOf(id);
const st=()=>b.ev(`const c=document.querySelector('.cs-bar [aria-current]');const ims=[...document.querySelectorAll('.cs-couple img')].map(i=>i.src.split('/characters/')[1]);const layer=[...document.querySelectorAll('#celebrations .cs-layer')].filter(l=>getComputedStyle(l).visibility==='visible').sort((a,b)=>b.style.zIndex-a.style.zIndex)[0];const bar=document.querySelector('.cs-bar ul').getBoundingClientRect(),cr=c?.getBoundingClientRect();return {hash:location.hash,y:Math.round(scrollY),cur:c?.querySelector('.cb-name').textContent,look:ims[0],room:+layer?.dataset.room,barVisible:cr&&cr.left>=0&&cr.right<=innerWidth,panel:[...document.querySelectorAll('#celebrations .cs-panel')].filter(p=>{const r=p.getBoundingClientRect();return r.top<innerHeight*.75&&r.bottom>innerHeight*.5}).map(p=>p.querySelector('h3').innerText)}`);
try{
 for(const id of (process.argv[4]||"haldi,reception").split(",")){ await b.goto("/#"+id,{settle:3500}); const s=await st(); ok("deep link #"+id,s.cur===N[id]&&s.look?.startsWith(id)&&s.room===room(id)&&s.barVisible,JSON.stringify(s)); await b.shot(`cel-${w}-${id}`); }
 // tap the selector, forwards and backwards
 for(const id of ["phera","lagan","mehendi","bhaat"]){ const f=await b.press(".cs-bar button",{text:N[id],scroll:false}).catch(async()=>null); if(!f){console.log("not found",id);continue}
   await wait(3200); const s=await st(); ok("selector "+N[id],s.cur===N[id]&&s.look?.startsWith(id)&&s.room===room(id)&&s.hash==="#"+id,JSON.stringify(s)); if(id==="phera"||id==="mehendi")await b.shot(`cel-${w}-sel-${id}`);
   // bring the bar's other buttons into reach on a phone the way a finger would
   if(b.mobile){const r=await b.ev(`const u=document.querySelector('.cs-bar ul').getBoundingClientRect();return u.top+u.height/2`); const nx={phera:"lagan",lagan:"mehendi",mehendi:"bhaat"}[id]; for(let i=0;i<5&&nx;i++){const g=await b.find(".cs-bar button",{text:N[nx],scroll:false});if(g.x>30&&g.x<w-30)break;const d=g.x<0?260:-260;await b.drag(w/2-d/2,r,w/2+d/2,r,8);await wait(500)}} }
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/venue\/model|resort-|favicon/.test(e)).slice(0,8).join("\n        ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
