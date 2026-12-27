// node knot.mjs <port> <WxH>   the gathbandhan hangs below both shoulders while they stand, from the first moment on, and never leaps up
import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9765",wh="390x844"]=process.argv,[w,h]=wh.split("x").map(Number),b=await open({port:+port,w,h});
// the lowest painted point of the cloth between the two of them, as a share of the couple's height
const low=()=>b.ev(`const c=[...document.querySelectorAll('.look-phera canvas.knot')];if(c.length<2||!c[0].width)return null;let best=0;for(const k of c){const t=document.createElement('canvas');t.width=60;t.height=100;const g=t.getContext('2d',{willReadFrequently:true});g.drawImage(k,0,0,60,100);const d=g.getImageData(0,0,60,100).data;for(let y=99;y>=0;y--){let hit=0;for(let x=0;x<60;x++)if(d[(y*60+x)*4+3]>60)hit++;if(hit>1){best=Math.max(best,y);break}}}return best`);
try{ await b.goto("/#phera",{settle:1500}); const seen=[]; for(let i=0;i<60;i++){const v=await low();if(v)seen.push(v);await wait(150)} ok("the cloth is there",seen.length>30,seen.length+" looks"); const s=[...seen].sort((a,b)=>a-b),mid=s[s.length>>1]; ok("it hangs, and never leaps up",s[0]>mid-12,`lowest point ${s[0]} to ${s.at(-1)}, usually ${mid} of 100`);
 const kin=await b.ev(`return document.querySelectorAll('.cs-kin').length`); ok("both fathers are there",kin===2,kin+" beside them");
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/favicon|hmr/i.test(e)).slice(0,4).join("\n   ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
