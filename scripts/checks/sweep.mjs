// node sweep.mjs <port> <WxH> [reduce]  every anchor lands on its section; overflow, broken pictures, console errors and tiny taps over the whole page
import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844",red]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h,reduce:!!red}); const bad=new Map();
try{
 await b.goto("/",{settle:1500});
 const H=await b.ev("return document.documentElement.scrollHeight"), n=Math.ceil(H/(h*.85)); let wide=0; const covers=new Set(),small=new Set(),broken=new Set(),words=new Set();
 for(let i=0;i<n;i++){ await b.ev(`(window.__lenis??0);scrollTo({top:${i}*innerHeight*.85,behavior:'instant'})`); await wait(260);
  const r=await b.ev(`const vis=e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.bottom>0&&r.top<innerHeight&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})};
   const taps=[...document.querySelectorAll('a,button,input,select,textarea,summary')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return (r.height<40||r.width<40)&&!e.closest('p,.sr-only,.skip')&&r.height>2&&e.tabIndex>=0}).map(e=>(e.className||e.tagName)+':'+(e.innerText||e.ariaLabel||'').slice(0,24)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height));
   const out=[...document.querySelectorAll('main p,main h1,main h2,main h3,main li,main button,main a,footer *,header *')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return (r.left<-2||r.right>innerWidth+2)&&(e.innerText||'').trim()&&!e.closest('[class*=bar],[class*=scroll],[aria-hidden]')}).map(e=>(e.className||e.tagName)+':'+(e.innerText||'').slice(0,24));
   const tiny=[...document.querySelectorAll('main *,footer *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&vis(e)&&parseFloat(getComputedStyle(e).fontSize)<13&&!e.closest('svg,[aria-hidden]')).map(e=>(e.className||e.tagName)+' '+getComputedStyle(e).fontSize);
   return {sw:document.documentElement.scrollWidth,taps,out,tiny,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.currentSrc).map(i=>i.currentSrc)}`);
  if(typeof r==="string"){console.log(r);break} wide=Math.max(wide,r.sw); r.taps.forEach(x=>small.add(x)); r.out.forEach(x=>covers.add(x)); r.broken.forEach(x=>broken.add(x)); r.tiny.forEach(x=>words.add(x)); }
 ok(wh+" no sideways overflow",wide<=w,wide+" / "+(H/h).toFixed(0)+" screens"); ok(wh+" nothing cut at the sides",!covers.size,[...covers].slice(0,8).join(" | ")); ok(wh+" taps large enough",!small.size,[...small].slice(0,10).join(" | ")); ok(wh+" text not tiny",!words.size,[...words].slice(0,6).join(" | ")); ok(wh+" no broken pictures",!broken.size,[...broken].slice(0,5).join(" "));
 const e=[...new Set(b.errors)]; ok(wh+" console clean",!e.length,e.slice(0,6).join("\n      "));
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
