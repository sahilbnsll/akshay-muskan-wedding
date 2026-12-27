// node look.mjs <out.jpg> <place>[@scroll share] ... -- <WxH> ...   pictures of places on the page side by side, one row for each screen size
// A place is "gate", or the id of a section or ceremony: story@.4 means 40% of the way through the section. LANG_=hi and TONE=evening are remembered choices.
import sharp from "sharp"; import {open,wait} from "./lib.mjs";
const a=process.argv.slice(2),out=a.shift(),cut=a.indexOf("--"),places=a.slice(0,cut),sizes=a.slice(cut+1),H=+(process.env.HIGH||900),rows=[];
await Promise.all(sizes.map(async(s,i)=>{ const [w,h]=s.split("x").map(Number),b=await open({port:9820+i+(+process.env.PORT0||0),w,h}); const cells=[]; rows[i]=cells;
 try{ for(const p of places){ const [id,at]=p.split("@"),gate=id==="gate"||id==="card";
   await b.goto(gate?"/":"/#"+id,{entered:!gate,settle:gate?5200:4200});
   if(process.env.LANG_||process.env.TONE){ await b.ev(`${process.env.LANG_?`localStorage.setItem('palace:lang','${process.env.LANG_}');`:""}${process.env.TONE?`localStorage.setItem('palace:tone','${process.env.TONE}');`:""}`); await b.goto(gate?"/":"/#"+id,{entered:!gate,settle:4200}); }
   if(id==="card"){ const g=await b.find("#gate .gate-cta button",{scroll:false}); await b.tap(g.x,g.y); await wait(+(at||7)*1000); }
   else if(at!==undefined&&!gate){ await b.ev(`const s=document.getElementById(${JSON.stringify(id)}),t=s.getBoundingClientRect().top+scrollY;scrollTo(0,t+(s.offsetHeight-innerHeight)*${+at})`); await wait(3200); }
   const r=await b.c("Page.captureScreenshot",{format:"jpeg",quality:88}); cells.push(await sharp(Buffer.from(r.data,"base64")).resize({height:H}).toBuffer()); }
 }catch(e){console.log(s,"CRASH",String(e).slice(0,200))} const er=[...new Set(b.errors)].filter(e=>!/favicon|hmr|HMR/.test(e)); if(er.length)console.log(s,"errors:",er.slice(0,3).join(" | ").slice(0,500)); await b.close(); }));
let W=0,y=0; const put=[]; for(const c of rows){ let x=0; for(const im of c){ const m=await sharp(im).metadata(); put.push({input:im,left:x,top:y}); x+=m.width+8; } W=Math.max(W,x); y+=H+8; }
await sharp({create:{width:W,height:y,channels:3,background:"#111"}}).composite(put).jpeg({quality:86}).toFile(out); console.log("LOOK",out,W,y); process.exit();
