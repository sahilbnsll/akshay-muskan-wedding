import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844"]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h}); const st=()=>b.ev(`const d=document.querySelector('.lightbox'),a=document.activeElement;return {open:d.open,cap:d.querySelector('figcaption')?.innerText.replace(/\\n/g,' '),focus:(a.ariaLabel||a.innerText||a.tagName).slice(0,40),y:Math.round(scrollY)}`);
try{
 await b.goto("/#gallery",{settle:2500});
 const N=await b.ev(`return document.querySelectorAll(".hung button").length`); const vis=await b.ev(`const w=ms=>new Promise(r=>setTimeout(r,ms));const els=[...document.querySelectorAll(".hung")];for(const e of els){scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*.4);await w(140)}await w(1500);return els.map(e=>getComputedStyle(e.firstElementChild).opacity).join(" ")`); ok("every picture hangs on the wall",N>4&&/^(1 ?)+$/.test(vis),N+": "+vis);
 // viewer
 await b.press(".hung button",{n:2}); await wait(900); let s=await st(); ok("viewer opens",s.open&&s.cap.includes(`3 of ${N}`),JSON.stringify(s)); const y0=s.y; await b.shot(`gal-${w}-open`);
 await b.press(".lb-btn.next",{scroll:false}); await wait(500); s=await st(); ok("next",s.cap.includes(`4 of ${N}`),s.cap);
 await b.press(".lb-btn.prev",{scroll:false}); await wait(400); await b.press(".lb-btn.prev",{scroll:false}); await wait(500); s=await st(); ok("previous twice",s.cap.includes(`2 of ${N}`),s.cap);
 await b.drag(w*.75,h*.45,w*.3,h*.46,10); await wait(600); s=await st(); ok("swipe left = next",s.open&&s.cap?.includes(`3 of ${N}`),JSON.stringify(s));
 await b.drag(w*.25,h*.45,w*.7,h*.46,10); await wait(600); s=await st(); ok("swipe right = previous",s.open&&s.cap?.includes(`2 of ${N}`),JSON.stringify(s));
 if(!s.open){await b.press(".hung button",{n:1});await wait(700)}
 await b.key("ArrowRight"); await wait(300); await b.key("ArrowRight"); await wait(500); s=await st(); ok("arrow right x2",s.cap?.includes(`4 of ${N}`),s.cap); for(let i=0;i<4;i++){await b.key("ArrowLeft");await wait(250)} s=await st(); ok("arrow left wraps to the last",s.cap?.includes(`${N} of ${N}`),s.cap);
 const seq=[];for(let i=0;i<5;i++){await b.key("Tab");seq.push(await b.ev(`const a=document.activeElement;return (a.closest('.lightbox')?'':'OUT ')+(a.ariaLabel||a.tagName)`))} ok("Tab stays in viewer",seq.filter(x=>x.startsWith("OUT")&&!x.includes("BODY")).length===0,seq.join(" > "));
 await b.wheel(w/2,h/2,600); await wait(500); s=await st(); ok("page behind does not scroll",s.y===y0,`${y0} -> ${s.y}`);
 await b.key("Escape"); await wait(500); s=await st(); ok("Escape closes, focus back on the photo",!s.open&&/^Open /.test(s.focus),JSON.stringify(s));
 await b.key("Enter"); await wait(700); s=await st(); ok("Enter on the photo opens it",s.open,s.cap); await b.press(".lb-btn.close",{scroll:false}); await wait(500); s=await st(); ok("X closes",!s.open,JSON.stringify(s));
 await b.press(".hung button",{n:0}); await wait(700); await b.tap(w/2,h-6); await wait(500); s=await st(); ok("tap beside the photo closes",!s.open,JSON.stringify(s));
 const y1=(await st()).y; if(b.mobile)await b.drag(w/2,h*.8,w/2,h*.4,12); else for(let i=0;i<3;i++){await b.wheel(w/2,h/2,150);await wait(60)} await wait(900); ok("page scrolls again",(await st()).y>y1,y1+" -> "+(await st()).y);
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/venue\/model|resort-|favicon/.test(e)).slice(0,8).join("\n        ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
