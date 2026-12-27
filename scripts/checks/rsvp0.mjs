import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844"]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h}); const posts=[]; b.on("Network.requestWillBeSent",e=>{if(e.request.url.includes("/api/rsvp"))posts.push(e.request.postData)});
const st=()=>b.ev(`return {err:[...document.querySelectorAll('.field-error')].map(e=>e.innerText),form:document.querySelector('.form-error')?.innerText,done:!!document.querySelector('.rsvp-done'),focus:document.activeElement?.name||document.activeElement?.tagName,btn:document.querySelector('form .rbtn')?.innerText,inView:(()=>{const r=document.activeElement?.getBoundingClientRect();return r&&r.top>60&&r.bottom<innerHeight})()}`);
try{
 await b.goto("/#rsvp",{settle:3500});
 await b.press("form .rbtn"); await wait(700); let s=await st(); ok("empty form: messages, focus on the first",s.err.length===3&&s.focus==="name"&&posts.length===0,JSON.stringify(s)); await b.shot(`rsvp-${w}-empty`);
 await b.press("#r-name"); await b.type("Test Guest"); await b.press(".choices label",{n:0}); await wait(200); ok("Accept selected",await b.ev(`return document.querySelector('input[name=attending]').checked`));
 await b.press("[aria-label='More guests']"); await b.press("[aria-label='More guests']"); ok("stepper",await b.ev(`return document.querySelector('#r-guests').value`)==="3"); await b.press("[aria-label='Fewer guests']");
 // type a wrong number of guests
 await b.press("#r-guests"); await b.ev(`document.querySelector('#r-guests').select()`); await b.type("25"); await b.press("#r-phone"); await b.type("12345"); await b.press("form .rbtn"); await wait(600); s=await st(); ok("25 guests and a short phone are refused",s.err.some(e=>e.includes("between 1 and 10"))&&s.err.some(e=>e.includes("10 digits"))&&posts.length===0,JSON.stringify(s));
 await b.press("#r-guests"); await b.ev(`document.querySelector('#r-guests').select()`); await b.type("2"); await b.press("#r-phone"); await b.ev(`document.querySelector('#r-phone').select()`); await b.type("98765 00000"); await b.press("#r-msg"); await b.type("A made-up test message"); await b.press("form .rbtn"); await b.until(`return !!document.querySelector('.form-error')`,20000); s=await st(); ok("not configured: told plainly it was not sent, no thank-you",s.form?.includes("was not sent")&&!s.done,JSON.stringify(s)); console.log("   sent:",posts.at(-1)); await b.shot(`rsvp-${w}-notconf`);
 const vals=await b.ev(`return [...new FormData(document.querySelector('form'))].join(' ; ')`); ok("what the guest typed is still there",vals.includes("Test Guest")&&vals.includes("98765"),vals);
 // keyboard only: regret
 await b.press(".choices label",{n:1}); await wait(200); ok("Regret hides the guest count",await b.ev(`return !document.querySelector('#r-guests')`)); 
 // offline
 await b.c("Network.emulateNetworkConditions",{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0}); await b.press("form .rbtn"); await b.until(`return document.querySelector('.form-error')?.innerText.includes('offline')`,8000); s=await st(); ok("offline is reported",s.form?.includes("offline")&&!s.done,s.form); await b.c("Network.emulateNetworkConditions",{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/venue\/model|resort-|favicon/.test(e)).slice(0,8).join("\n        ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
