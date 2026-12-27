/** The still pictures of every outfit, taken from the live figures, so the still and the living one are the same:
 *  node scripts/characters/figure/stills.mjs [look ...]      (the dev server must be running)
 *  Writes public/assets/characters/<look>/{groom,bride,couple}.webp and src/config/characterRigs.json. */
import fs from "node:fs"; import sharp from "sharp"; import { open } from "../../checks/lib.mjs"; import { LOOKS, wearers } from "../studio/looks.mjs";
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LOOKS), page = "src/app/zz-player", had = fs.existsSync(page), K = 200; // pixels in a unit
if (!had) { fs.mkdirSync(page, { recursive: true }); fs.copyFileSync("scripts/characters/figure/preview.tsx", page + "/page.tsx"); }
const b = await open({ port: 9744, w: 900, h: 900, mobile: false }), rigs = JSON.parse(fs.readFileSync("src/config/characterRigs.json", "utf8"));
try {
  await b.c("Page.navigate", { url: (process.env.BASE || "http://localhost:3000") + "/zz-player?n=1&who=groom&look=couture&h=60" }); if (!(await b.until("return document.title.startsWith('ok')", 40000))) throw Error("the preview page did not start");
  for (const look of want) { const got = {};
    for (const who of wearers(look)) {
      const url = await b.ev("return await window.still(arg[0], arg[1])", [look, who]); if (!url?.startsWith?.("data:")) throw Error(String(url)); const png = Buffer.from(url.split(",")[1], "base64"), { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height; let x0 = W, x1 = 0, y0 = H, y1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      x0 = Math.floor(x0 / 2 - 3) * 2; y0 = Math.floor(y0 / 2 - 3) * 2; const w = Math.ceil((x1 - x0) / 2 + 4) * 2, h = Math.ceil((y1 - y0) / 2 + 4) * 2, pic = await sharp(png).extract({ left: x0, top: y0, width: w, height: h }).resize(w / 2, h / 2, { kernel: "lanczos3" }).png().toBuffer();
      const seated = look.endsWith("-sit") || undefined; got[who] = { pic, rig: { x: +(x0 / K - 4.5).toFixed(2), y: +((H - y0 - h) / K - 0.8).toFixed(2), w: w / 2, h: h / 2, ...(seated && { seated }) } };
    }
    if (wearers(look).length < 2) { const [who] = wearers(look), dir = "public/assets/characters/family/"; fs.mkdirSync(dir, { recursive: true }); await sharp(got[who].pic).webp({ quality: 88, alphaQuality: 92, effort: 6, smartSubsample: true }).toFile(dir + look + ".webp"); rigs.looks[look] = { [who]: got[who].rig }; console.log(look, JSON.stringify(rigs.looks[look])); continue; }
    fs.mkdirSync("public/assets/characters/" + look, { recursive: true }); const dir = "public/assets/characters/" + look + "/", q = { quality: 88, alphaQuality: 92, effort: 6, smartSubsample: true }, g = got.groom.rig, r = got.bride.rig, gap = look.startsWith("phera") ? 40 : -35, low = Math.min(g.y, r.y), up = (k) => Math.round((k.y - low) * 100), h = Math.max(g.h + up(g), r.h + up(r));
    for (const who of ["groom", "bride"]) await sharp(got[who].pic).webp(q).toFile(dir + who + ".webp");
    await sharp({ create: { width: g.w + r.w + gap, height: h, channels: 4, background: "#0000" } }).composite([{ input: got.groom.pic, left: 0, top: h - g.h - up(g) }, { input: got.bride.pic, left: g.w + gap, top: h - r.h - up(r) }]).webp(q).toFile(dir + "couple.webp");
    rigs.looks[look] = { groom: g, bride: r }; console.log(look, JSON.stringify(rigs.looks[look]));
  }
  fs.writeFileSync("src/config/characterRigs.json", JSON.stringify(rigs));
} finally { await b.close(); if (!had) fs.rmSync(page, { recursive: true }); }
