import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844"]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h,mobile:true}); const st=()=>b.ev(`const d=document.getElementById('palace-menu'),a=document.activeElement;return {open:d.classList.contains('open')&&getComputedStyle(d).visibility==='visible',exp:document.querySelector('.rnav-toggle').getAttribute('aria-expanded'),focus:(a.closest('#palace-menu')?'menu:':'')+(a.innerText||a.ariaLabel||a.tagName).replace(/\\n/g,' ').slice(0,30),y:Math.round(scrollY),locked:document.documentElement.classList.contains('locked')}`);
try{
 await b.goto("/#story",{settle:2000}); await b.ev(`scrollBy(0,innerHeight*.5)`); await wait(600); const y0=(await st()).y;
 await b.press(".rnav-toggle",{scroll:false}); await wait(900); let s=await st(); ok("tap opens menu, focus moves in",s.open&&s.focus.startsWith("menu:")&&s.locked,JSON.stringify(s)); await b.shot(`menu-${w}`);
 const cur=await b.ev(`return [...document.querySelectorAll('#palace-menu a')].map(a=>[a.innerText.replace(/\\n/g,' / '),a.getAttribute('href'),a.getAttribute('aria-current'),Math.round(a.getBoundingClientRect().height)])`); ok("current page marked",cur.filter(c=>c[2]).length===1&&cur.find(c=>c[2])[1]==="/#story",JSON.stringify(cur));
 await b.drag(w/2,h*.85,w/2,h*.3,12); await wait(700); s=await st(); ok("page behind does not scroll (finger)",s.y===y0&&s.open,`${y0} -> ${s.y}`);
 await b.wheel(w/2,h/2,500); await wait(500); s=await st(); ok("page behind does not scroll (wheel)",s.y===y0,`${s.y}`);
 const seq=[]; for(let i=0;i<9;i++){await b.key("Tab");seq.push((await st()).focus)} ok("Tab stays inside",seq.every(x=>x.startsWith("menu:")||/^(Close menu|Play music|A M|हिंदी|Eng|Evening light)/.test(x)),seq.join(" > ")); await b.key("Tab",8); console.log("   shift+Tab ->",(await st()).focus);
 await b.key("Escape"); await wait(800); s=await st(); ok("Escape closes, focus returns",!s.open&&s.focus==="Open menu"&&!s.locked,JSON.stringify(s));
 await b.press(".rnav-toggle",{scroll:false}); await wait(900); await b.press(".rnav-toggle",{scroll:false}); await wait(800); s=await st(); ok("X closes, focus on toggle",!s.open&&s.focus==="Open menu"&&!s.locked,JSON.stringify(s));
 await b.press(".rnav-toggle",{scroll:false}); await wait(900); await b.tap(w*.42,30); await wait(800); s=await st(); ok("tap on the bar beside the links closes",!s.open&&!s.locked,JSON.stringify(s));
 const blank=await b.ev(`document.querySelector('.rnav-toggle').getBoundingClientRect();const u=document.querySelector('#palace-menu ul').getBoundingClientRect();return u.bottom`); console.log("   links end at",Math.round(blank),"of",h);
 if(blank<h-40){await b.press(".rnav-toggle",{scroll:false}); await wait(900); await b.tap(w/2,h-25); await wait(800); s=await st(); ok("tap on the empty part below the links closes",!s.open&&!s.locked,JSON.stringify(s));}
 await b.drag(w/2,h*.8,w/2,h*.3,12); await wait(900); s=await st(); ok("page scrolls again afterwards",s.y>y0+50,"y="+s.y);
 // tap the page we are on, then another
 await b.press(".rnav-toggle",{scroll:false}); await wait(900); await b.press("#palace-menu a",{text:"Our Story",scroll:false}); await wait(1500); s=await st(); ok("tapping the current page just closes",!s.open&&!s.locked,JSON.stringify(s));
 await b.press(".rnav-toggle",{scroll:false}); await wait(900); await b.press("#palace-menu a",{text:"Gallery",scroll:false}); const t=await b.until(`const r=document.querySelector('#gallery').getBoundingClientRect();return location.hash==='#gallery'&&r.top<innerHeight*.5&&r.bottom>0`,9000); await wait(500); s=await st(); ok("menu link goes to Gallery, menu closed, page free",t&&!s.open&&!s.locked,t+"ms "+JSON.stringify(s));
 await b.drag(w/2,h*.8,w/2,h*.3,12); await wait(900); ok("gallery scrolls",(await st()).y>100,(await st()).y);
 // rotate to wide while open
 await b.press(".rnav-toggle",{scroll:false}); await wait(700); await b.c("Emulation.setDeviceMetricsOverride",{width:1180,height:820,deviceScaleFactor:1,mobile:true}); await wait(900); s=await st(); ok("turned to a wide screen: page not left locked",!s.locked,JSON.stringify(s));
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/venue\/model|resort-|favicon/.test(e)).slice(0,8).join("\n        ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
