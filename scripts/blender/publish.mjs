/**
 * Puts the rooms painted by rooms.py into the site, each in the sizes the page asks for. Only pictures newer than their web image are redone.
 *   node scripts/blender/publish.mjs <folder with <room>-<tall|wide>.png> [name filter] [all]
 */
import fs from "node:fs"; import sharp from "sharp";
const [src, filter = ".", all] = process.argv.slice(2), OUT = "public/assets/backgrounds/palace", SIZES = { tall: [[1440, 2620, ""], [1080, 1965, "-m"]], wide: [[2560, 1440, ""], [1600, 900, "-m"]] };
if (!src) { console.error("Which folder holds the paintings?"); process.exit(1); }
const time = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);
for (const f of fs.readdirSync(src).filter((n) => /-(tall|wide)\.png$/.test(n) && new RegExp(filter).test(n))) {
  const [, room, shape] = f.match(/^(.+)-(tall|wide)\.png$/);
  for (const [w, h, end] of SIZES[shape]) {
    const out = `${OUT}/${room}-${shape}${end}.webp`; if (!all && time(out) > time(`${src}/${f}`)) continue;
    await sharp(`${src}/${f}`).resize(w, h, { fit: "cover", kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).webp({ quality: end ? 74 : 72, effort: 6, smartSubsample: true }).toFile(out); console.log(out.split("/").pop(), Math.round(fs.statSync(out).size / 1024) + " KB");
  }
}
