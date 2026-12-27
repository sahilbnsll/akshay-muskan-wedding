import {open,ok,done,wait} from "./lib.mjs"; const [,,port="9752",wh="390x844"]=process.argv,[w,h]=wh.split("x").map(Number);
const b=await open({port:+port,w,h}); try{
 await b.goto("/",{entered:false,settle:3500});
 const st=()=>b.ev(`const g=document.getElementById('gate');return {gate:!!g&&g.checkVisibility({visibilityProperty:true}),cls:g?.className,locked:document.documentElement.classList.contains('locked'),inert:document.querySelectorAll('[inert]').length,y:scrollY,seen:sessionStorage.getItem('palace:entered'),focus:document.activeElement?.id||document.activeElement?.tagName}`);
 let s=await st(); ok("gate shown on first visit",s.gate&&s.locked,JSON.stringify(s));
 // page must not scroll behind
 if(b.mobile)await b.drag(w/2,h*.8,w/2,h*.3);else await b.wheel(w/2,h/2,600); await wait(800); s=await st(); ok("page does not scroll while gate shut",s.y===0,"y="+s.y);
 await b.shot(`gate-${w}-closed`);
 const d=await b.doors(); ok("both of them at the doors",d.ok,d.text); const f=await b.find("#gate .gate-cta button",{scroll:false}); ok("button on top",f.ok,f.text+" "+Math.round(f.w)+"x"+Math.round(f.h)+" top="+f.top);
 await b.tap(f.x,f.y); await wait(600); s=await st(); ok("doors start opening",s.cls==="opening"&&s.seen==="1",JSON.stringify(s)); await b.shot(`gate-${w}-opening`);
 await b.until(`const e=document.querySelector('.inv-enter');return !!e&&getComputedStyle(e).opacity>.95&&getComputedStyle(e).pointerEvents==='auto'`,9000); await b.shot(`gate-${w}-card`); s=await st(); ok('card stays until the guest enters',s.gate&&s.locked,JSON.stringify(s)); const f2=await b.find('.inv-enter .rbtn,.inv-enter button,button.inv-enter',{scroll:false}); ok('enter button on top',f2?.ok,f2?.text+' '+Math.round(f2?.w)+'x'+Math.round(f2?.h)); await b.tap(f2.x,f2.y); const t=await b.until(`return !document.getElementById('gate')`,15000); await b.until(`return document.querySelectorAll('[inert]').length<=3`,6000); s=await st(); ok("gate gone",t>0&&!s.locked&&s.inert<=3&&s.focus==='main',t+"ms "+JSON.stringify(s));
 await wait(600); if(b.mobile){await b.drag(w/2,h*.8,w/2,h*.25,14);}else for(let i=0;i<4;i++){await b.wheel(w/2,h/2,200);await wait(80)} await wait(1500); s=await st(); ok("page scrolls after entering",s.y>150,"y="+s.y); await b.shot(`gate-${w}-after`);
 // second visit
 await b.goto("/",{entered:null,settle:300}); s=await st(); ok("reload skips gate",!s.gate&&!s.locked,JSON.stringify(s));
 if(b.mobile){await b.drag(w/2,h*.8,w/2,h*.25,14)}else for(let i=0;i<4;i++){await b.wheel(w/2,h/2,200);await wait(80)} await wait(1500); s=await st(); ok("scrolls on second visit",s.y>150,"y="+s.y);
 // keyboard
 await b.goto("/",{entered:false,settle:3500}); let a; const on=[]; for(let i=0;i<3;i++){await b.key("Tab"); on.push(await b.ev(`const a=document.activeElement;return (a.closest('#gate')?'':'OUTSIDE ')+(a.closest('.gate-cta')?'doors':a.classList[0]||a.tagName)`))} ok("Tab goes over the two switches to the doors",on.join()==="sw-lang,sw-tone,doors",on.join(" > "));
 await b.key("Tab"); a=await b.ev(`const a=document.activeElement;return a.tagName+' ingate='+!!a.closest('#gate')`); ok('the card behind the closed doors cannot be reached',!a.includes('BUTTON ingate=true'),a); await b.ev(`document.querySelector('.gate-cta button').focus()`);
 await b.key('Enter'); await b.until(`const e=document.querySelector('.inv-enter');return !!e&&getComputedStyle(e).opacity>.95`,12000); await wait(400); await b.key('Tab'); a=await b.ev(`return document.activeElement.innerText`); ok('Tab goes from the card to its button',a.includes('Enter the celebration'),a); await b.key('Enter'); const t2=await b.until(`return !document.getElementById('gate')`,8000); s=await st(); ok("keyboard Enter opens the gate",t2>0&&s.focus==='main',t2+"ms focus="+s.focus);
 await b.key("Tab"); a=await b.ev(`const a=document.activeElement;return a.tagName+' '+(a.ariaLabel||a.innerText||a.href)`); console.log("   first Tab after entering ->",a);
 console.log("errors:",[...new Set(b.errors)].slice(0,8).join("\n        ")||"none");
 }catch(e){console.log("CRASH",e)} done(); await b.close(); process.exit();
