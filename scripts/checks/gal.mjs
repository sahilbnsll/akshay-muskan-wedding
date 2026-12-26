import {open,ok,done,wait} from "./lib.mjs"; const [,,port,wh]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h}); const st=()=>b.ev(`const d=document.querySelector('.lightbox'),a=document.activeElement;return {open:d.open,cap:d.querySelector('figcaption')?.innerText.replace(/\\n/g,' '),focus:(a.ariaLabel||a.innerText||a.tagName).slice(0,40),y:Math.round(scrollY)}`);
try{
 await b.goto("/#gallery",{settle:2500});
 const vis=()=>b.ev(`const w=ms=>new Promise(r=>setTimeout(r,ms));const els=[...document.querySelectorAll('.gitem')];const out=[];for(const e of els){scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*.4);await w(120)}await w(1300);return els.map(e=>getComputedStyle(e).opacity+getComputedStyle(e).visibility[0]).join(' ')+' | '+[...new Set(els.map(e=>e.querySelector('button').ariaLabel.split(' photo')[0].replace('Open ','')))].join(',')`);
 const chips=await b.ev(`return [...document.querySelectorAll('.chip')].map(c=>c.innerText)`);
 for(const c of [...chips.slice(1),chips[0]]){ await b.press(".chip",{text:c}); await wait(900); const v=await vis(),p=await b.ev(`return document.querySelector('.chip[aria-pressed=true]').innerText`); const n=v.split("|")[0].trim().split(" ").length; ok(`filter ${c}`,p===c&&/^(1v ?)+$/.test(v.split("|")[0])&&(c==="All"?n===10:v.split("|")[1].trim()===c),n+" shown | "+v.split("|")[1]); }
 // viewer
 await b.press(".gitem button",{n:2}); await wait(900); let s=await st(); ok("viewer opens",s.open&&s.cap.includes("3 of 10"),JSON.stringify(s)); const y0=s.y; await b.shot(`gal-${w}-open`);
 await b.press(".lb-btn.next",{scroll:false}); await wait(500); s=await st(); ok("next",s.cap.includes("4 of 10"),s.cap);
 await b.press(".lb-btn.prev",{scroll:false}); await wait(400); await b.press(".lb-btn.prev",{scroll:false}); await wait(500); s=await st(); ok("previous twice",s.cap.includes("2 of 10"),s.cap);
 await b.drag(w*.75,h*.45,w*.3,h*.46,10); await wait(600); s=await st(); ok("swipe left = next",s.open&&s.cap?.includes("3 of 10"),JSON.stringify(s));
 await b.drag(w*.25,h*.45,w*.7,h*.46,10); await wait(600); s=await st(); ok("swipe right = previous",s.open&&s.cap?.includes("2 of 10"),JSON.stringify(s));
 if(!s.open){await b.press(".gitem button",{n:1});await wait(700)}
 await b.key("ArrowRight"); await wait(300); await b.key("ArrowRight"); await wait(500); s=await st(); ok("arrow right x2",s.cap?.includes("4 of 10"),s.cap); for(let i=0;i<4;i++){await b.key("ArrowLeft");await wait(250)} s=await st(); ok("arrow left wraps to the last",s.cap?.includes("10 of 10"),s.cap);
 const seq=[];for(let i=0;i<5;i++){await b.key("Tab");seq.push(await b.ev(`const a=document.activeElement;return (a.closest('.lightbox')?'':'OUT ')+(a.ariaLabel||a.tagName)`))} ok("Tab stays in viewer",seq.filter(x=>x.startsWith("OUT")&&!x.includes("BODY")).length===0,seq.join(" > "));
 await b.wheel(w/2,h/2,600); await wait(500); s=await st(); ok("page behind does not scroll",s.y===y0,`${y0} -> ${s.y}`);
 await b.key("Escape"); await wait(500); s=await st(); ok("Escape closes, focus back on the photo",!s.open&&s.focus.includes("3 of 10"),JSON.stringify(s));
 await b.key("Enter"); await wait(700); s=await st(); ok("Enter on the photo opens it",s.open,s.cap); await b.press(".lb-btn.close",{scroll:false}); await wait(500); s=await st(); ok("X closes",!s.open,JSON.stringify(s));
 await b.press(".gitem button",{n:0}); await wait(700); await b.tap(w/2,h-6); await wait(500); s=await st(); ok("tap beside the photo closes",!s.open,JSON.stringify(s));
 await b.press(".chip",{text:"Engagement"}); await wait(900); await b.press(".gitem button",{n:1}); await wait(700); await b.key("ArrowRight"); await wait(400); s=await st(); ok("viewer keeps to the filter and wraps",s.cap?.startsWith("Engagement")&&s.cap.includes("1 of 2"),s.cap); await b.key("Escape"); await wait(400);
 const y1=(await st()).y; if(b.mobile)await b.drag(w/2,h*.8,w/2,h*.4,12); else for(let i=0;i<3;i++){await b.wheel(w/2,h/2,150);await wait(60)} await wait(900); ok("page scrolls again",(await st()).y>y1,y1+" -> "+(await st()).y);
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/venue\/model|resort-|favicon/.test(e)).slice(0,8).join("\n        ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
