/**
 * Puts the walk painted by walk.py into the site: every picture of it, and the first and last one as stills. Refuses to publish half a walk.
 *   node scripts/blender/walk-publish.mjs <folder with tall-000.png …> <tall|wide>
 */
import fs from "node:fs"; import sharp from "sharp";
const [src, shape] = process.argv.slice(2), N = JSON.parse(fs.readFileSync("src/config/flights.json", "utf8")).arrival.at.length, [w, h] = shape === "tall" ? [728, 1534] : [1600, 900], OUT = "public/assets/films/arrival", at = (i) => `${src}/${shape}-${String(i).padStart(3, "0")}.png`;
const missing = Array.from({ length: N }, (_, i) => i).filter((i) => !fs.existsSync(at(i))); if (missing.length) { console.log(`waiting for ${missing.length} of ${N}:`, missing.slice(0, 12).join(" ")); process.exit(1); }
let kb = 0; const one = async (i, out, quality) => { await sharp(at(i)).resize(w, h, { fit: "fill", kernel: "lanczos3" }).sharpen({ sigma: 0.5 }).webp({ quality, effort: 5, smartSubsample: true }).toFile(out); kb += fs.statSync(out).size / 1024; };
const jobs = Array.from({ length: N }, (_, i) => i); await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const i = jobs.shift(); await one(i, `${OUT}/${shape}/${String(i).padStart(3, "0")}.webp`, 66); } }));
await one(0, `${OUT}/${shape}-first.webp`, 78); await one(N - 1, `${OUT}/${shape}-last.webp`, 78); console.log(shape, N, "pictures,", Math.round(kb) + " KB");
