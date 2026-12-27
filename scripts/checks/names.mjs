// node names.mjs <port> <WxH>   in the resort film: every ceremony name can be tapped while it shows, and the round buttons only once they show
import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="360x560"]=process.argv,[w,h]=wh.split("x").map(Number),b=await open({port:+port,w,h}); await b.goto("/#venue",{settle:3000});
const go=async(id,f)=>{await b.ev(`const e=document.getElementById('${id}'),T=e.getBoundingClientRect().top+scrollY,L=e.offsetHeight-innerHeight,to=T+L*${f},a=scrollY;for(let k=1;k<=12;k++){scrollTo({top:a+(to-a)*k/12,behavior:'instant'});await new Promise(r=>setTimeout(r,30))}`);await wait(1800)};
const hits=sel=>b.ev(`return [...document.querySelectorAll('${sel}')].map(a=>{const r=a.getBoundingClientRect(),p=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return a.textContent.trim().slice(0,12)+(a===p||a.contains(p)?' ok':' COVERED by '+(p?.closest('[class]')?.className||p?.tagName))})`);
await go("venue",.5); let r=await hits(".film-hosts a"); ok("all six names can be tapped",r.length===6&&r.every(x=>x.endsWith("ok")),r.join(", "));
await go("venue",.82); r=await hits("#venue .film-cta a"); ok("the round button of the resort can be tapped",r.length>0&&r.every(x=>x.endsWith("ok")),r.join());
await go("home",.8); r=await hits("#home .film-cta a"); ok("the round button of the courtyard can be tapped",r.length>0&&r.every(x=>x.endsWith("ok")),r.join());
await go("home",.3); const v=await b.ev(`const p=document.elementFromPoint(innerWidth/2,innerHeight-50);return p.closest('.film-cta')?'caught':'free'`); ok("while it is invisible it catches nothing",v==="free",v);
done(); await b.close(); process.exit();
