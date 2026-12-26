/**
 * Renders the two scroll films and publishes them as numbered pictures.
 *   node scripts/palace/films.mjs path                       only rewrites the camera data the website reads
 *   node scripts/palace/films.mjs arrival wide [pass]        one film in one shape (arrival or resort, wide or tall)
 * Passes: 8 draws every eighth picture, 4 and 2 fill in between, 1 completes it. Leave it out for all of them, coarse first,
 * so the film is usable early. The camera always comes to rest on an even picture; the odd ones are only seen in passing and are packed smaller. Pictures newer than the scene files are kept, so a stopped run can simply be started again.
 */
import { spawnSync } from "node:child_process"; import fs from "node:fs"; import sharp from "sharp";
import { FLIGHTS, frames } from "./flights.mjs"; import { SHOTS } from "./shots.mjs";
const [name = "path", shape, only] = process.argv.slice(2), out = "scripts/palace/out", round = (v) => +v.toFixed(4);
const data = {}; for (const [n, f] of Object.entries(FLIGHTS)) { const w = SHOTS[f.shot + "-wide"], t = SHOTS[f.shot + "-tall"], all = frames(n, w.frames); data[n] = { straight: !!f.straight, wide: round(w.w / w.h), tall: round(t.w / t.h), at: all.map((x) => round(x.p)), cam: all.map((x) => [...x.eye, ...x.look, x.wide, x.tall].map(round)) }; }
fs.writeFileSync("src/config/flights.json", JSON.stringify(data));
if (name === "path") { console.log("camera data written"); process.exit(); }
const shot = `${FLIGHTS[name].shot}-${shape}`, n = SHOTS[shot].frames, dir = `public/assets/films/${name}/${shape}`, pad = (i) => String(i).padStart(3, "0"); fs.mkdirSync(dir, { recursive: true });
const source = Math.max(...["flights.mjs", "fine.glsl", "lib.glsl", shape && SHOTS[shot].file ? SHOTS[shot].file : "scenes.glsl"].map((f) => fs.statSync("scripts/palace/" + f).mtimeMs));
const done = (i) => fs.existsSync(`${dir}/${pad(i)}.webp`) && fs.statSync(`${dir}/${pad(i)}.webp`).mtimeMs > source;
for (const step of only ? [+only] : [8, 4, 2, 1]) {
  const list = [...new Set([...Array.from({ length: Math.ceil(n / step) }, (_, k) => k * step), n - 1])].filter((i) => !done(i));
  for (let k = 0; k < list.length; k += 16) {
    const set = list.slice(k, k + 16);
    for (let go = 0; go < 3 && set.some((i) => !done(i)); go++) {
      const left = set.filter((i) => !done(i)), t0 = Date.now(); for (const i of left) fs.rmSync(`${out}/${shot}-${pad(i)}.png`, { force: true });
      spawnSync(process.execPath, ["scripts/palace/fine.mjs", `${shot}@${left.join(".")}`, "1", out, "3"], { encoding: "utf8" });
      for (const i of left) { const png = `${out}/${shot}-${pad(i)}.png`; if (fs.existsSync(png)) await sharp(png).removeAlpha().webp({ quality: i % 2 ? (shape === "tall" ? 40 : 46) : shape === "tall" ? 60 : 62, effort: 6 }).toFile(`${dir}/${pad(i)}.webp`); }
      console.log(new Date().toTimeString().slice(0, 8), shot, "step", step, `${left.filter(done).length}/${left.length}`, Math.round((Date.now() - t0) / 1000) + "s");
    }
  }
}
// The still shown before the film has loaded, and instead of it when motion is unwelcome.
for (const [i, tag] of [[0, "first"], [n - 1, "last"]]) if (fs.existsSync(`${out}/${shot}-${pad(i)}.png`)) await sharp(`${out}/${shot}-${pad(i)}.png`).removeAlpha().webp({ quality: 78, effort: 6 }).toFile(`public/assets/films/${name}/${shape}-${tag}.webp`);
console.log("film done", name, shape);
