// node html.mjs [base] : structure of the page as search engines, screen readers and people without scripts get it
const h=await (await fetch((process.argv[2]||"http://localhost:3000")+"/",{signal:AbortSignal.timeout(50000)})).text(); const b=h.slice(h.indexOf("<body")).replace(/<script[\s\S]*?<\/script>/g,"").replace(/<style[\s\S]*?<\/style>/g,"");
console.log("html",(h.length/1024|0)+"KB","body without scripts",(b.length/1024|0)+"KB","lang",/<html[^>]*lang="([^"]+)/.exec(h)?.[1]);
const strip=s=>s.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&#x27;/g,"'").replace(/\s+/g," ").trim();
let last=0;for(const m of b.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)){const l=+m[1];console.log((l>last+1?"!! ":"   ")+"  ".repeat(l)+"h"+l,strip(m[2]).slice(0,70));last=l}
const ids=[...b.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),dup=ids.filter((x,i)=>ids.indexOf(x)!==i);console.log("duplicate ids:",[...new Set(dup)].join(" ")||"none");
console.log("pictures without alt:",[...b.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]).filter(x=>!/\salt=/.test(x)).map(x=>/src="([^"]+)/.exec(x)?.[1]).join(" ")||"none","of",[...b.matchAll(/<img\b/g)].length);
for(const m of b.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)){if(!strip(m[3])&&!/aria-label(ledby)?=/.test(m[2])&&!/<title>|alt="[^"]+/.test(m[3]))console.log("!! no name:",m[1],m[2].slice(0,120))}
const L=[...new Set([...b.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m=>m[1].replace(/&amp;/g,"&")))];console.log("links:",L.map(x=>x.slice(0,110)).join("\n       "));for(const x of L)if(/^\/?#/.test(x)&&!ids.includes(x.split("#")[1]))console.log("!! goes nowhere:",x);
for(const m of b.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g))for(const i of m[1].split(" "))if(!ids.includes(i))console.log("!! points at missing id:",m[0]);
for(const m of b.matchAll(/<(input|select|textarea)\b([^>]*)>/g)){const id=/\sid="([^"]+)/.exec(m[2])?.[1];if(!/type="hidden"/.test(m[2])&&!(id&&b.includes(`for="${id}"`))&&!/aria-label/.test(m[2]))console.log("?? check label:",m[1],m[2].slice(0,110))}
const t=strip(b);console.log("words:",t.split(" ").length,"| leftovers:",(t.match(/\[[^\]]{3,60}\]|lorem|placeholder|undefined|NaN|\bnull\b|TODO|royal/gi)||[]).join(", ")||"none");
