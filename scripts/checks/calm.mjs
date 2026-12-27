// reduced motion + music + countdown. node calm.mjs <port> <WxH> [paths,comma separated]   (BASE=http://localhost:3055 to use the copy)
import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844",paths="/"]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h,reduce:true}); try{
 await b.goto("/",{entered:false,settle:1500}); let f=await b.find("#gate .gate-cta button",{scroll:false}); ok("gate shown, button on top",f?.ok,f?.text); const d=await b.doors(); ok("both of them at the doors",d.ok,d.text); const t=await b.enter(); ok("gate opens at once",t>0&&t<1500,t+"ms"); if(b.mobile)await b.drag(w/2,h*.8,w/2,h*.3,10);else await b.wheel(w/2,h/2,500); await wait(500); ok("page scrolls",await b.ev(`return scrollY>50`));
 for(const p of paths.split(",")){ await b.goto(p,{settle:1500});
  const r=await b.ev(`const w=ms=>new Promise(r=>setTimeout(r,ms));const met=new Map();for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight*.4){scrollTo(0,y);await w(60);for(const e of document.querySelectorAll('main h1,main h2,main h3,main p,main a,main button,main img,main li')){if(met.get(e)||e.closest('dialog,.sr-only,.cs-title,.cs-act,.rehearsal,[aria-hidden],.hp'))continue;const r=e.getBoundingClientRect();if(r.width>1&&r.top<innerHeight&&r.bottom>0)met.set(e,e.checkVisibility({opacityProperty:true,visibilityProperty:true}))}}
   const hid=[...met].filter(([e,seen])=>!seen&&e.isConnected).map(([e])=>e).map(e=>(e.innerText||e.className||e.src||e.tagName).toString().slice(0,40));
   scrollTo(0,innerHeight*.5);await w(500);const running=document.getAnimations().filter(a=>a.playState==='running').map(a=>a.animationName||a.transitionProperty||'?');
   const snap=()=>[...document.querySelectorAll('main *')].map(e=>{const s=getComputedStyle(e);return s.transform+s.translate+s.rotate+s.scale+s.opacity}).join('');const s0=snap();await w(1500);const moved=s0!==snap();
   const live=[...document.querySelectorAll('.character canvas')].filter(c=>+getComputedStyle(c).opacity>0).length;const px=[...document.querySelectorAll('.petal-field')].filter(c=>c.width!==300).length;return {hid:[...new Set(hid)].slice(0,8),running:[...new Set(running)],moved,live,px}`);
  ok(p+" all visible, nothing moving",r.hid?.length===0&&r.running.length===0&&!r.moved&&r.live===0&&r.px===0,JSON.stringify(r)); }
 console.log("errors:",[...new Set(b.errors)].filter(e=>!/venue\/model|resort-|favicon|google/.test(e)).slice(0,8).join("\n        ")||"none");
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
