// node audit.mjs <port> <WxH> [day|evening] [en|hi]   the closed gate and then the whole page, screen by screen: names, ids, headings, touch targets, contrast, heavy pictures, overflow, errors
import {open,ok,done} from "./lib.mjs"; const [,,port="9752",wh="390x844",tone="day",lang="en"]=process.argv,[w,h]=wh.split("x").map(Number),b=await open({port:+port,w,h}),wait=ms=>new Promise(r=>setTimeout(r,ms));
/** Runs in the page. What is wrong with the screen as it is now, as [kind, text]. */
const look=async({w,dense})=>{
  const out=[],H=innerHeight,OFF=".rehearsal,[inert],.hp,nextjs-portal",all=[...document.body.querySelectorAll("*")].filter(e=>!e.closest(OFF));
  const cls=e=>String(e.className?.baseVal??e.className??"").trim().split(/\s+/)[0],where=e=>(e.closest("section[id],article[id],#gate,footer,header")?.id||e.closest("header,footer")?.className.split(" ")[0]||"page")+" "+e.tagName.toLowerCase()+(cls(e)?"."+cls(e):""),add=(k,e,x="")=>out.push([k,(where(e)+" "+x).trim()]);
  const vis=e=>{let o=1;for(let q=e;q;q=q.parentElement){const s=getComputedStyle(q);if(s.display==="none"||s.visibility==="hidden"&&q===e)return 0;o*=+s.opacity}return o},inView=r=>r.width>1&&r.height>1&&r.bottom>0&&r.top<H&&r.right>0&&r.left<w;
  // what a screen reader would read out for it
  const words=e=>{if(e.nodeType===3)return e.data;if(e.nodeType!==1||e.getAttribute("aria-hidden")==="true")return "";return e.getAttribute("aria-label")||(e.matches("img")?e.alt:e.matches("title")||!e.closest("svg")||e.querySelector("title")?[...e.childNodes].map(words).join(" "):"")};
  const name=e=>(e.getAttribute("aria-label")||(e.getAttribute("aria-labelledby")||"").split(" ").map(i=>document.getElementById(i)?.textContent||"").join(" ").trim()||[...(e.labels??[])].map(words).join(" ").trim()||words(e).trim()||e.title||"").trim();
  const heard=e=>!e.closest("[aria-hidden=true],dialog:not([open])")&&e.checkVisibility();
  for(const e of all){ if(!heard(e))continue;
    if(e.matches("img:not([alt])"))add("name",e,(e.currentSrc||e.src).split("/").pop());
    if(e.matches("a[href],button,input:not([type=hidden]),select,textarea,summary,iframe,dialog,[role=button],[role=switch],[role=dialog],svg[role=img]")&&!name(e))add("name",e); }
  // the same id twice, wherever it is; only what is really in the page, not the painter's copies
  const ids=new Map();for(const e of document.querySelectorAll("[id]"))if(!e.closest(".rehearsal,nextjs-portal"))ids.set(e.id,(ids.get(e.id)??0)+1);for(const [id,n] of ids)if(n>1)out.push(["id",`#${id} x${n}`]);
  const heads=all.filter(e=>e.matches("h1,h2,h3,h4,h5,h6")&&heard(e));let last=0;for(const e of heads){const l=+e.tagName[1];if(last&&l>last+1||!last&&l>1&&!document.getElementById("gate"))add("head",e,`h${last} > h${l} "${e.textContent.trim().slice(0,30)}"`);last=l}
  const h1=heads.filter(e=>e.tagName==="H1").length;if(h1!==1&&!document.getElementById("gate"))out.push(["head",`${h1} main headings (h1)`]);
  if(document.documentElement.scrollWidth>w)out.push(["wide","the page is "+document.documentElement.scrollWidth+" px wide"]);
  // ── touch targets: the size before any movement, or what a finger beside it still reaches ──
  for(const e of all){ if(!e.matches("a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button]"))continue; const t=e.matches("[type=radio],[type=checkbox]")?e.closest("label")??e:e,s=getComputedStyle(t),r=t.getBoundingClientRect(); if(!inView(r)||s.pointerEvents==="none"||vis(t)<.9)continue;
    if(s.display==="inline"&&[...t.parentElement.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue; // a link in the middle of a sentence
    const W=Math.max(r.width,t.offsetWidth||0),T=Math.max(r.height,t.offsetHeight||0),x=r.left+r.width/2,y=r.top+r.height/2,hit=(p,q)=>{const m=document.elementFromPoint(p,q);return !!m&&(m===t||t.contains(m))};
    if((T<43.5&&!(hit(x,y-21)&&hit(x,y+21)))||(W<43.5&&!(hit(x-21,y)&&hit(x+21,y))))add("tap",t,`${Math.round(W)}x${Math.round(T)} "${name(t).replace(/\s+/g," ").slice(0,24)}"`); }
  // ── contrast, only where one plain colour lies behind the words and nothing else does ──
  const g=(window.auditInk??=Object.assign(document.createElement("canvas"),{width:1,height:1}).getContext("2d",{willReadFrequently:true})),seen=(window.auditSeen??=new Map());
  const rgba=c=>{let v=seen.get(c);if(!v){g.clearRect(0,0,1,1);g.fillStyle="#0000";g.fillStyle=c;g.fillRect(0,0,1,1);v=[...g.getImageData(0,0,1,1).data];v[3]/=255;seen.set(c,v)}return v},over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1),lum=c=>[.2126,.7152,.0722].reduce((s,k,i)=>{const v=c[i]/255;return s+k*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},0);
  const paints=s=>s.backgroundImage!=="none"||rgba(s.backgroundColor)[3]>0;
  const behind=(e,r)=>{const veils=[],x=r.left+r.width/2,y=r.top+r.height/2; for(let q=e;q&&q.id!=="main"&&q!==document.body;q=q.parentElement){const s=getComputedStyle(q); if(s.backgroundImage!=="none"||s.filter!=="none"||s.mixBlendMode!=="normal"||(s.backdropFilter??"none")!=="none")return null;
      for(const p of ["::before","::after"]){const k=getComputedStyle(q,p);if(k.content!=="none"&&k.content!=="normal"&&paints(k)&&parseFloat(k.width)>=r.width*.5&&parseFloat(k.height)>=r.height*.5)return null}
      for(const c of q.children){if(c.contains(e))continue;const k=getComputedStyle(c);if(!/absolute|fixed|sticky/.test(k.position))continue;const z=c.getBoundingClientRect();if(z.left<x&&z.right>x&&z.top<y&&z.bottom>y&&(paints(k)||c.matches("img,svg,canvas,video,picture")||c.querySelector("img,svg,canvas,video")))return null}
      const c=rgba(s.backgroundColor);if(c[3]>.99)return veils.reduceRight((under,v)=>over(v,under),c);if(c[3]>0)veils.push(c)} return null};
  let judged=0; for(const e of all){ if(e.closest("svg,.sr-only")||e.matches(":disabled,:disabled *")||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue; const r=e.getBoundingClientRect(); if(!inView(r)||vis(e)<.95)continue; const s=getComputedStyle(e),ink=rgba(s.webkitTextFillColor||s.color);
    if(s.backgroundClip==="text"||ink[3]<.05)continue; const under=behind(e,r); if(!under)continue; judged++; const a=lum(over(ink,under)),c=lum(under),ratio=(Math.max(a,c)+.05)/(Math.min(a,c)+.05),size=parseFloat(s.fontSize),big=size>=24||size>=18.66&&+s.fontWeight>=700;
    if(ratio<(big?3:4.5))add("ink",e,`${ratio.toFixed(1)} "${e.textContent.trim().replace(/\s+/g," ").slice(0,24)}"`); }
  // ── pictures: the real width of the file, against the widest it is ever shown ──
  const real=(window.auditReal??=new Map()),pics=[]; await Promise.all(all.map(async e=>{ if(!e.matches("img")||!e.complete||!e.naturalWidth||!e.currentSrc||/\.svg|^data:/.test(e.currentSrc))return; const r=e.getBoundingClientRect(); if(!inView(r)||!vis(e))return;
    if(!real.has(e.currentSrc)){const i=new Image();i.src=e.currentSrc;await Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);if(i.naturalWidth)real.set(e.currentSrc,[i.naturalWidth,i.naturalHeight])}
    const n=real.get(e.currentSrc);if(n)pics.push([e.currentSrc,n[0],Math.max(r.width/n[0],r.height/n[1])*dense*n[0],where(e)]); }));
  return {out,pics,judged};
};
const WHAT={name:"everything has a name or an alt text",id:"no id is used twice",head:"headings go down one step at a time",tap:"touch targets of 44 px",ink:"contrast of words on plain colours",wide:"no sideways overflow"},bad=Object.fromEntries(Object.keys(WHAT).map(k=>[k,new Map()])),pics=new Map(); let judged=0;
const take=async(at,few)=>{const r=await b.ev(`return await (${look})(arg)`,{w,dense:b.mobile?3:2}); if(typeof r==="string"||!r)throw new Error(r); judged+=r.judged; for(const [k,x] of r.out)if(!few||few.includes(k)){const m=bad[k],key=x.replace(/\s+\d+x\d+(?= ")/,"");if(!m.has(key))m.set(key,x+" @"+at)} for(const [src,n,need,e] of r.pics){const p=pics.get(src);if(!p||need>p.need)pics.set(src,{n,need,e})}};
try{ await b.c("Page.addScriptToEvaluateOnNewDocument",{source:`try{localStorage.setItem('palace:tone','${tone==="evening"?"evening":"day"}');localStorage.setItem('palace:lang','${lang==="hi"?"hi":"en"}')}catch{}`});
 await b.goto("/",{entered:false,settle:3500}); await take("gate");
 await b.goto("/",{settle:2500}); const as=await b.ev(`const d=document.documentElement;return (d.dataset.tone==='evening'?'evening':'day')+' '+d.lang`); ok(`${wh} shown as asked`,as===`${tone} ${lang}`,as);
 const H=await b.ev(`return document.documentElement.scrollHeight-innerHeight`),step=Math.round(h*.7); for(let y=0;y<H+step;y+=step){await b.ev(`scrollTo({top:arg,behavior:'instant'})`,Math.min(y,H)); await wait(280); await take(Math.min(y,H))}
 for(const k in WHAT){const l=[...bad[k].values()];ok(`${wh} ${WHAT[k]}`,!l.length,(l.length?l.length+": ":"")+l.slice(0,8).join(" | ")+(k==="ink"&&!l.length?judged+" looks":""))}
 const heavy=[...pics].filter(([,p])=>p.n>=600&&p.n>p.need*1.5).sort((a,b)=>b[1].n/b[1].need-a[1].n/a[1].need).map(([s,p])=>`${s.split("/").slice(-2).join("/").slice(0,60)} ${p.n} px, ${Math.round(p.need)} would do (${p.e})`); ok(`${wh} no picture much larger than shown`,!heavy.length,(heavy.length?heavy.length+": ":pics.size+" pictures")+heavy.slice(0,6).join(" | "));
 const e=[...new Set(b.errors)].filter(e=>!/favicon|hmr/i.test(e)); ok(`${wh} console clean`,!e.length,e.slice(0,5).join(" | "));
}catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
