/** The painted palace front and its door, in the sizes the opening asks for.   node scripts/blender/gate-publish.mjs <folder with gate-tall.png, gate-wide.png, gate-door.png and gate-portal.png> */
import fs from "node:fs"; import sharp from "sharp";
const src = process.argv[2], BG = "public/assets/backgrounds/palace";
for (const [n, w, h, out, quality] of [["tall", 1440, 2880, `${BG}/gate-tall.webp`, 74], ["tall", 1080, 2160, `${BG}/gate-tall-m.webp`, 74], ["wide", 2560, 883, `${BG}/gate-wide.webp`, 76], ["wide", 1600, 552, `${BG}/gate-wide-m.webp`, 76], ["door", 590, 1700, "public/assets/palace/door.webp", 78], ["portal", 1500, 1764, "public/assets/palace/portal.webp", 80]]) {
  const f = `${src}/gate-${n}.png`; if (!fs.existsSync(f)) { console.log("waiting for", n); continue; }
  // what can be seen through the side arches is wall in shade; only the doorway in the middle stays open
  let pic = f; if (n === "wide") { const { width: W, height: H } = await sharp(f).metadata(), box = (x0, x1) => `<rect x="${W * x0}" y="${H * 0.6}" width="${W * (x1 - x0)}" height="${H * 0.34}" fill="url(#g)"/>`; pic = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#8a4a28"/><stop offset="1" stop-color="#c07a4c"/></linearGradient></defs>${box(0, 0.4)}${box(0.6, 1)}</svg>`)).composite([{ input: f }]).png().toBuffer(); }
  await sharp(pic).resize(w, h, { fit: "fill", kernel: "lanczos3" }).sharpen({ sigma: 0.5 }).webp({ quality, alphaQuality: 92, effort: 6, smartSubsample: true }).toFile(out); console.log(out.split("/").pop(), Math.round(fs.statSync(out).size / 1024) + " KB");
}
