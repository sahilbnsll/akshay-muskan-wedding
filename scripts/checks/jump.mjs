import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844"]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h});
try{
 await b.goto("/#lagun",{settle:3000});
 for(const [from,to] of [["Lagun","Mehendi"],["Mehendi","Lagun"],["Lagun","Reception"],["Reception","Lagun"],["Lagun","Mehendi"]]){
  await b.ev(`window.__y=[];const t0=performance.now();(function f(){__y.push([Math.round(performance.now()-t0),Math.round(scrollY)]);if(performance.now()-t0<6000)requestAnimationFrame(f)})();return 1`);
  const f=await b.find(".cs-bar button",{text:to,scroll:false}); if(f.x<0||f.x>w){console.log(to,"off the bar at",f.x);const r=f.y;for(let i=0;i<6;i++){const g=await b.find(".cs-bar button",{text:to,scroll:false});if(g.x>30&&g.x<w-30)break;const d=g.x<0?260:-260;await b.drag(w/2-d/2,r,w/2+d/2,r,8);await wait(500)}}
  const g=await b.find(".cs-bar button",{text:to,scroll:false}); await b.tap(g.x,g.y); await wait(6000);
  const r=await b.ev(`const i=[...document.querySelectorAll('.cs-bar button')].findIndex(x=>x.innerText===arg),a=document.querySelectorAll('.cs-event')[i];const want=Math.round(a.getBoundingClientRect().top+scrollY+parseFloat(getComputedStyle(a,'::before').height)+2);const y=__y;const out=[];let last=-1;for(const p of y){if(p[1]!==last){out.push(p);last=p[1]}}return {want,end:Math.round(scrollY),frames:y.length,moves:out.length,first:out[1],lastMoves:out.slice(-4),pinTop:Math.round(a.querySelector('.cs-panel').getBoundingClientRect().top)}`,to);
  ok(from+" -> "+to,Math.abs(r.want-r.end)<12,JSON.stringify(r));
 }
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
