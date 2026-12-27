/**
 * Turns finished pictures into the web images the site uses. Only pictures newer than their web image are redone.
 *   node scripts/palace/publish.mjs [renders folder] [name filter] [all]      "all" redoes every match
 * Rooms are saved twice: full size, and "-m" for smaller screens. Nothing is ever enlarged.
 */
import fs from "node:fs"; import sharp from "sharp";
const [src = "scripts/palace/out", filter = ".", all] = process.argv.slice(2), BG = "public/assets/backgrounds/palace", EL = "public/assets/palace";
const rooms = ["gate", "hall", "court", "lake", "lagan", "bhaat", "haldi", "mehendi", "phere", "baraat", "reception", "resort"], SIZES = { tall: [1440, 1080], wide: [2560, 1600] };
const jobs = [
  ...rooms.flatMap((n) => Object.entries(SIZES).flatMap(([s, ws]) => ws.map((w, i) => [`${n}-${s}`, `${BG}/${n === "phere" ? "phera" : n}-${s}${i ? "-m" : ""}.webp`, i ? 74 : 72, w]))),
  ...["door", "portal", "slab", "jharokha", "chandelier", "lantern", "frame-tall", "frame-wide", "frame-square"].map((n) => [n, `${EL}/${n}.webp`, 84, 0]),
  ["props", "public/assets/decor/props.webp", 82, 1536], ["flowers", "public/assets/decor/flowers.webp", 80, 1024], ["marigold-turn", "public/assets/decor/marigold-turn.webp", 80, 2048],
].filter(([n]) => new RegExp(filter).test(n));
const missing = new Set(), done = [], time = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);
async function one([name, out, quality, width]) {
  const f = `${src}/${name}.png`; if (!fs.existsSync(f)) return missing.add(name); if (!all && time(out) > time(f)) return;
  const im = sharp(f); if (width) { im.resize({ width, withoutEnlargement: true, kernel: "lanczos3" }); if (width < 1700) im.sharpen({ sigma: 0.45 }); }
  await im.webp({ quality, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(out); done.push(`${path(out)} ${Math.round(fs.statSync(out).size / 1024)}KB`);
}
const path = (f) => f.split("/").pop();
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await one(jobs.shift()); }));
console.log("published:", done.join(", ") || "nothing new", missing.size ? "| waiting for: " + [...missing].join(" ") : "");
