// famsec.mjs <out.jpg> <WxH> <arch,arch…> : each arch in the middle of the screen, a while after arriving
import { open, wait } from "./lib.mjs"; import sharp from "sharp";
const [, , out, size, list, ms = "2600", tap = ""] = process.argv, [w, h] = size.split("x").map(Number), b = await open({ port: +(process.env.PORT || 9756), w, h }), T = [];
try { await b.goto("/#family", { settle: 3000 }); for (const i of list.split(",").map(Number)) { if (i >= 0) await b.ev(`const k=document.querySelectorAll(".kin")[${i}].getBoundingClientRect(); scrollTo(0,scrollY+k.top+k.height/2-innerHeight/2-20)`); await wait(+ms); if (tap && i >= 0) { await b.ev(`document.querySelectorAll(".kin-plate")[${i}].click()`); await wait(+tap); } const p = await b.c("Page.captureScreenshot", { format: "jpeg", quality: 88 }); T.push(Buffer.from(p.data, "base64")); }
  console.log(JSON.stringify(await b.ev(`return {wide:document.documentElement.scrollWidth,view:innerWidth,sec:document.querySelector("#family").offsetHeight}`)), [...new Set(b.errors)].slice(0, 4));
  await sharp({ create: { width: (w + 8) * T.length, height: h, channels: 3, background: "#fff" } }).composite(await Promise.all(T.map(async (input, k) => ({ input: await sharp(input).resize(w, h).toBuffer(), left: k * (w + 8), top: 0 })))).jpeg({ quality: 86 }).toFile(out);
} finally { await b.close(); } process.exit();
