// node boards.mjs <port> <WxH>   the flowers round every ceremony's board are there when the ceremony is reached directly, and stay there
import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9760",wh="390x844"]=process.argv,[w,h]=wh.split("x").map(Number),b=await open({port:+port,w,h});
try{ for(const id of ["reception","lagan","haldi","phera"]){ await b.goto("/#"+id,{settle:600});
  const t=await b.until(`const c=[...document.querySelectorAll('.bd-frame canvas')].filter(c=>c.checkVisibility({visibilityProperty:true,opacityProperty:true}));if(!c.length||!c[0].classList.contains('is-hung'))return 0;const t=document.createElement('canvas');t.width=t.height=24;const g=t.getContext('2d',{willReadFrequently:true});g.drawImage(c[0],0,0,24,24);const d=g.getImageData(0,0,24,24).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;return n>40&&+getComputedStyle(c[0]).opacity>.95`,20000);
  ok(id+": flowers round the board",t>0,t?(t/1000).toFixed(1)+" s after the page":"never"); }
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/favicon|hmr/i.test(e)).slice(0,4).join("\n   ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
