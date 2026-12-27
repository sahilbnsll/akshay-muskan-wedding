// node turn.mjs <port> <WxH>   turning the device, and changing the language, leaves the guest in the same part of the page
import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9770",wh="820x1180"]=process.argv,[w,h]=wh.split("x").map(Number),b=await open({port:+port,w,h});
const where=()=>b.ev(`let s='';for(const e of document.querySelectorAll('[data-scene]')){if(e.getBoundingClientRect().top>innerHeight*.35)break;s=e.id}return s+(s==='celebrations'?':'+(document.querySelector('.cs-bar [aria-current]')?.innerText.trim().split('\\n')[0]||'?'):'')`);
const size=(W,H)=>b.c("Emulation.setDeviceMetricsOverride",{width:W,height:H,deviceScaleFactor:1,mobile:true});
try{ for(const id of ["family","haldi","reception","guide","wall"]){ await size(w,h); await b.goto("/#"+id,{settle:2500}); await b.ev(`scrollBy(0,6)`); await wait(400); const a=await where(); await size(h,w); await wait(2200); const c=await where(); await size(w,h); await wait(2200); const d=await where(); ok("turned at "+id,a===c&&a===d,[a,c,d].join(" > ")); }
 await b.goto("/#guide",{settle:2500}); await b.ev(`scrollBy(0,300)`); await wait(500); const a=await where(); await b.press(".rnav .sw-lang",{scroll:false}); await wait(1500); const c=await where(); ok("language changed in the guide",a===c,a+" > "+c);
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/favicon|hmr/i.test(e)).slice(0,4).join("\n   ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
