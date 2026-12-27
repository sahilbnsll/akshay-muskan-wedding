// Real-input browser driver. open({port,w,h,mobile,reduce,cpu})
import {spawn} from "node:child_process"; import {writeFileSync,rmSync,mkdirSync} from "node:fs"; import os from "node:os"; import path from "node:path";
export const S=path.join(os.tmpdir(),"wedding-checks"), wait=ms=>new Promise(r=>setTimeout(r,ms));
mkdirSync(S,{recursive:true});
export const BASE=process.env.BASE||"http://localhost:3000";
export async function open({port,w=390,h=844,mobile=w<900,reduce=false,cpu=1,fresh=true}){
  const dir=`${S}/p${port}`; if(fresh)try{rmSync(dir,{recursive:true,force:true})}catch{}
  const ed=spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",["--headless=new","--mute-audio","--no-first-run","--disable-sync","--disable-features=msImplicitSignin,msEdgeImplicitSignin",`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,`--window-size=${w},${h}`,"about:blank"],{stdio:"ignore"});
  let t; for(let i=0;i<150;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==="page");if(t)break}catch{}await wait(200)}
  if(!t){ed.kill();throw new Error("no browser")}
  const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r); let id=0; const p=new Map(),hs=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id){p.get(m.id)?.(m);p.delete(m.id)}else (hs.get(m.method)||[]).forEach(f=>f(m.params))};
  const c=(method,params={})=>new Promise((r,j)=>{p.set(++id,m=>m.error?j(new Error(method+": "+m.error.message)):r(m.result));ws.send(JSON.stringify({id,method,params}))});
  const on=(m,f)=>hs.set(m,[...(hs.get(m)||[]),f]);
  const b={c,on,ed,w,h,mobile,errors:[],requests:[]};
  b.close=async()=>{try{await Promise.race([c("Browser.close"),wait(1500)])}catch{}ed.kill()};
  b.ev=async(x,arg)=>{const r=await c("Runtime.evaluate",{expression:`(async(arg)=>{${x}})(${JSON.stringify(arg)??""})`,awaitPromise:true,returnByValue:true,userGesture:false});return r.exceptionDetails?"ERR "+(r.exceptionDetails.exception?.description||r.exceptionDetails.text):r.result.value};
  await c("Page.enable");await c("Runtime.enable");await c("Network.enable");await c("Log.enable");
  on("Runtime.exceptionThrown",e=>b.errors.push("EXC "+(e.exceptionDetails.exception?.description||e.exceptionDetails.text).slice(0,300)));
  on("Runtime.consoleAPICalled",e=>{if(e.type==="error"||e.type==="warning")b.errors.push(e.type+" "+e.args.map(a=>a.value??a.description??"").join(" ").slice(0,300))});
  on("Network.responseReceived",e=>{if(e.response.status>=400)b.errors.push("HTTP "+e.response.status+" "+e.response.url)});
  await c("Emulation.setDeviceMetricsOverride",{width:w,height:h,deviceScaleFactor:+(process.env.DPR||1),mobile});
  if(mobile)await c("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:5});
  if(reduce)await c("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  if(cpu>1)await c("Emulation.setCPUThrottlingRate",{rate:cpu});
  /** Every check stops at once when the site is not there, instead of testing the browser's own error page. */
  b.there=async()=>{ if(!await b.ev(`return location.protocol.startsWith('http')&&!!document.querySelector('main')`)){ console.log('CRASH the site does not answer at '+(process.env.BASE||'http://localhost:3000')); await b.close(); process.exit(1); } };
  b.goto=async(path,{entered=true,settle=2500}={})=>{
    if(entered!==null){await c("Page.navigate",{url:BASE+"/icon.svg"});await wait(300);await b.ev(`sessionStorage.${entered?"setItem('palace:entered','1')":"removeItem('palace:entered')"}`)}
    const l=new Promise(r=>{const f=()=>r();on("Page.loadEventFired",f)}); await c("Page.navigate",{url:BASE+path}); await Promise.race([l,wait(20000)]); await b.hydrated(); await b.there(); await wait(settle)};
  b.hydrated=async()=>{for(let i=0;i<100;i++){const ok=await b.ev(`const a=document.querySelector('.rnav-toggle');return !!a&&Object.keys(a).some(k=>k.startsWith('__reactProps'))&&document.documentElement.classList.length>0`);if(ok===true)return true;await wait(150)}return false};
  b.tap=async(x,y)=>{ if(mobile){await c("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});await wait(50);await c("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]})}
    else{await c("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});await wait(40);await c("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",clickCount:1});await wait(50);await c("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1})} };
  b.drag=async(x0,y0,x1,y1,steps=10,ms=16)=>{ const pt=i=>({x:x0+(x1-x0)*i/steps,y:y0+(y1-y0)*i/steps});
    if(mobile){await c("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pt(0)]});for(let i=1;i<=steps;i++){await wait(ms);await c("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[pt(i)]})}await c("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]})}
    else{await c("Input.dispatchMouseEvent",{type:"mouseMoved",...pt(0)});await c("Input.dispatchMouseEvent",{type:"mousePressed",...pt(0),button:"left",clickCount:1});for(let i=1;i<=steps;i++){await wait(ms);await c("Input.dispatchMouseEvent",{type:"mouseMoved",...pt(i),button:"left",buttons:1})}await c("Input.dispatchMouseEvent",{type:"mouseReleased",...pt(steps),button:"left",clickCount:1})} };
  b.wheel=(x,y,dy)=>c("Input.dispatchMouseEvent",{type:"mouseWheel",x,y,deltaX:0,deltaY:dy});
  const VK={Enter:13,Tab:9,Escape:27,ArrowLeft:37,ArrowRight:39,ArrowUp:38,ArrowDown:40," ":32,Backspace:8,End:35,Home:36,PageDown:34};
  b.key=async(key,mod=0)=>{const code=key===" "?"Space":key,o={key,code,windowsVirtualKeyCode:VK[key]||key.toUpperCase().charCodeAt(0),modifiers:mod,...(key==="Enter"?{text:"\r"}:key===" "?{text:" "}:{})};await c("Input.dispatchKeyEvent",{type:o.text?"keyDown":"rawKeyDown",...o});await wait(30);await c("Input.dispatchKeyEvent",{type:"keyUp",...o,text:undefined});await wait(60)};
  b.type=t=>c("Input.insertText",{text:t});
  // where is it, is it on top
  b.find=(sel,{text,n=0,scroll=true}={})=>b.ev(`const w=ms=>new Promise(r=>setTimeout(r,ms));let els=[...document.querySelectorAll(arg.sel)].filter(e=>e.checkVisibility({visibilityProperty:true}));if(arg.text)els=els.filter(e=>(e.innerText||e.ariaLabel||'').includes(arg.text)||(e.ariaLabel||'').includes(arg.text));const e=els[arg.n];if(!e)return null;
    let fixed=false;for(let q=e;q;q=q.parentElement){const s=getComputedStyle(q).position;if(s==='fixed'||s==='sticky')fixed=true} let r=e.getBoundingClientRect(); if(arg.scroll&&(!fixed||r.bottom<0||r.top>innerHeight)){scrollTo(0,r.top+scrollY-innerHeight*.55);let l=-1;for(let k=0;k<14&&l!==scrollY;k++){l=scrollY;await w(110)}} if(arg.scroll){const p0=scrollY;e.scrollIntoView({block:'nearest',inline:'center'});await w(60)} r=e.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2,top=document.elementFromPoint(x,y);
    return {x,y,w:r.width,h:r.height,ok:!!top&&(e===top||e.contains(top)||top.closest('label')?.contains(e)||top.closest('label')?.control===e),top:top?top.tagName+'.'+String(top.className?.baseVal??top.className).slice(0,40):'none',text:(e.innerText||e.ariaLabel||'').trim().replace(/\\n/g,' ').slice(0,40)}`,{sel,text,n,scroll});
  b.press=async(sel,o)=>{const f=await b.find(sel,o);if(!f||typeof f==="string")throw new Error("not found "+sel+" "+JSON.stringify(o||{})+" "+f);if(!f.ok)console.log("   !! covered:",sel,f.top,f.x,f.y);await b.tap(f.x,f.y);return f};
  b.shot=async(name)=>{const r=await c("Page.captureScreenshot",{format:"jpeg",quality:70});writeFileSync(`${S}/${name}.jpg`,Buffer.from(r.data,"base64"))};
  b.until=async(x,ms=8000,arg)=>{const t0=Date.now();while(Date.now()-t0<ms){let v;try{v=await b.ev(x,arg)}catch{};if(v&&!(typeof v==="string"&&v.startsWith("ERR")))return Date.now()-t0||1;await wait(100)}return 0};
  // the doors, then the blessing card, then in
  b.enter=async()=>{ const g=await b.find('#gate .gate-cta button',{scroll:false}); await b.tap(g.x,g.y); await b.until(`const e=document.querySelector('.inv-enter button,button.inv-enter');return !!e&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&+getComputedStyle(e.closest('.inv-enter')??e).opacity>.9`,9000); await wait(500); const t=await b.find('.inv-enter button,button.inv-enter',{scroll:false}); await b.tap(t.x,t.y); return b.until(`return !document.getElementById('gate')`,9000)};
  /** Both of them at the palace doors: he on the guest's left, she on the right, whole, and their faces clear of the button. */
  b.doors=()=>b.ev(`const at=k=>{const f=document.querySelector('.gate-'+k+' .character');if(!f)return null;const r=f.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,seen:+getComputedStyle(f).opacity>.9&&[...f.querySelectorAll('img,canvas')].some(e=>+getComputedStyle(e).opacity>.9)}},g=at('groom'),h=at('bride');if(!g||!h)return {ok:false,text:'missing: '+(g?'':'groom ')+(h?'':'bride')};
    const c=document.querySelector('.gate-cta button').getBoundingClientRect(),m=innerWidth/2,free=k=>k.t+(k.b-k.t)*.3<c.top||k.r<c.left||k.l>c.right,inside=k=>k.l>-(k.r-k.l)*.08&&k.r<innerWidth+(k.r-k.l)*.08&&k.t>0;
    return {ok:g.seen&&h.seen&&(g.l+g.r)/2<m&&(h.l+h.r)/2>m&&inside(g)&&inside(h)&&free(g)&&free(h),text:[g,h].map(k=>(k.seen?'':'unseen ')+[k.l,k.r].map(Math.round).join('..')+' from '+Math.round(k.t)).join(', ')+' of '+innerWidth}`);
  return b;
}
let n=0,f=0; export const ok=(name,v,extra="")=>{v?n++:f++;console.log((v?"PASS ":"FAIL ")+name+(extra!==""?"  ["+extra+"]":""))}; export const done=()=>console.log(`-- ${n} pass, ${f} fail`);
