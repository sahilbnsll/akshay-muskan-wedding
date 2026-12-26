/**
 * Paints the turning 3D model of Krishna Resort (resort.glsl), 72 pictures all the way round, and publishes it.
 *   node scripts/palace/venue.mjs          pictures newer than the scene are kept, so a stopped run can simply be started again
 */
import { spawnSync } from "node:child_process"; import fs from "node:fs"; import sharp from "sharp";
const out = "scripts/palace/out", model = "public/assets/venue/model", since = Math.max(...["resort", "fine"].map((f) => fs.statSync(`scripts/palace/${f}.glsl`).mtimeMs)), pad = (i) => String(i).padStart(2, "0"), done = (i) => fs.existsSync(`${model}/${pad(i)}.webp`) && fs.statSync(`${model}/${pad(i)}.webp`).mtimeMs > since;
fs.mkdirSync(model, { recursive: true });
for (const step of [4, 2, 1]) for (let list = Array.from({ length: 72 }, (_, i) => i).filter((i) => i % step === 0 && !done(i)); list.length; ) {
  const set = list.splice(0, 12), t0 = Date.now(), r = spawnSync(process.execPath, ["scripts/palace/fine.mjs", `resort-orbit@${set.join(".")}`, "1", out, "3"], { encoding: "utf8" });
  for (const i of set) if (fs.existsSync(`${out}/resort-orbit-${pad(i)}.png`)) await sharp(`${out}/resort-orbit-${pad(i)}.png`).removeAlpha().webp({ quality: 70, effort: 6 }).toFile(`${model}/${pad(i)}.webp`);
  console.log(new Date().toTimeString().slice(0, 8), "turn", set.filter(done).length + "/" + set.length, Math.round((Date.now() - t0) / 1000) + "s", /FAIL.*/.exec(r.stdout)?.[0] ?? "");
}
