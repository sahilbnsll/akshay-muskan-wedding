// node cards.mjs <port> <WxH>…   how many px of each ceremony card do not fit on the screen (0 = everything visible without scrolling inside the card)
import {open,wait} from "./lib.mjs"; const [,,port="9752",...sizes]=process.argv,[w0,h0]=sizes[0].split("x").map(Number),b=await open({port:+port,w:w0,h:h0});
for(const z of sizes){const [w,h]=z.split("x").map(Number);await b.c("Emulation.setDeviceMetricsOverride",{width:w,height:h,deviceScaleFactor:1,mobile:w<900});await b.goto("/",{settle:1200});
 console.log(z.padEnd(10),(await b.ev(`return [...document.querySelectorAll('.journey .cs-event')].map(e=>{const p=e.querySelector('.cs-panel'),q=p.querySelector('.cp-body');return e.id+' '+(q.scrollHeight-q.clientHeight)+' ('+p.offsetHeight+')'}).join('   ')`)))}
await b.close(); process.exit();
