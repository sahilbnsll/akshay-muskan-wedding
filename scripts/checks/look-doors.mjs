// node look-doors.mjs <out.jpg> <port> <WxH> [ms,ms…]   the doors opening, at these moments after the tap (TONE=evening for the evening)
import sharp from "sharp"; import {open,wait} from "./lib.mjs"; const [,,out,port="9885",wh="390x844",when="0,500,1000,1500,2100,2800,3800,6500"]=process.argv,[w,h]=wh.split("x").map(Number),b=await open({port:+port,w,h});
try{ await b.goto("/",{entered:false,settle:1500}); if(process.env.TONE){await b.ev(`localStorage.setItem('palace:tone','${process.env.TONE}')`);await b.goto("/",{entered:false,settle:1500})} await wait(5000); const f=await b.find("#gate .gate-cta button",{scroll:false}),row=[]; let t0=0;
 for(const ms of when.split(",").map(Number)){ if(ms&&!t0){await b.tap(f.x,f.y);t0=Date.now()} await wait(Math.max(0,t0+ms-Date.now())); const r=await b.c("Page.captureScreenshot",{format:"jpeg",quality:86}); row.push(await sharp(Buffer.from(r.data,"base64")).resize({height:780}).toBuffer()); }
 const m=await sharp(row[0]).metadata(),n=Math.ceil(row.length/2); await sharp({create:{width:n*(m.width+6),height:1572,channels:3,background:"#111"}}).composite(row.map((input,i)=>({input,left:(i%n)*(m.width+6),top:Math.floor(i/n)*786}))).jpeg({quality:84}).toFile(out);
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/favicon|hmr/i.test(e)).slice(0,4).join(" | ")||"none");
}catch(e){console.log("CRASH",e)} await b.close(); process.exit();
