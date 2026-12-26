/**
 * Paints every movement of both characters:  node scripts/characters/studio/build.mjs [look[.who[.act]] …] [--fast]
 * Without names it paints what is missing. Each act becomes one sheet of frames in public/assets/characters/live/,
 * and src/config/live.json tells the site where the neck and the hands are in every frame. The heads are separate,
 * so the faces stay the original artwork and can look around, blink and talk while the body moves.
 */
import fs from "node:fs"; import path from "node:path"; import sharp from "sharp";
import { studio } from "./studio.mjs"; import { LOOKS } from "./looks.mjs"; import { BONES, joints } from "./rig.mjs"; import { acts, CYCLES } from "./acts.mjs"; 
const args = process.argv.slice(2), fast = args.includes("--fast"), want = args.filter((a) => !a.startsWith("--")), K = 80, OUT = "public/assets/characters/live", JSONF = "src/config/live.json", r2 = (n) => Math.round(n * 100) / 100, r3 = (n) => Math.round(n * 1000) / 1000;
fs.mkdirSync(OUT, { recursive: true }); const meta = fs.existsSync(JSONF) ? JSON.parse(fs.readFileSync(JSONF)) : {}, hit = (id) => (want.length ? want.some((w) => id === w || id.startsWith(w + ".")) : true);
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
/** Hands that pass in front of the face or hair: elbow, wrist and fingertips, or 0. */
function inFront(J, who) { const at = (i) => J.slice(i * 3, i * 3 + 3), out = [0, 1].map((s) => { const E = at(1 + s * 3), W = at(2 + s * 3), D = unit(at(6 + s * 2)), T = W.map((v, i) => v + D[i] * (who === "groom" ? 1.02 : 0.86)); return W[2] > 0.4 && T[1] > (J[17 * 3 + 1] + BONES[who].sh[1] - 0.05) - (globalThis.seat ?? 0) ? [E[0], E[1], W[0], W[1], T[0], T[1]].map(r2) : 0; }); return out.some(Boolean) ? out : 0; }

const jobs = []; for (const look in LOOKS) for (const who of ["groom", "bride"]) { const seat = +(LOOKS[look][who].d.SIT ?? 0), todo = Object.entries(acts(look, who)).filter(([a]) => hit(`${look}.${who}.${a}`) && (want.length || !meta[look]?.[who]?.[a])); if (todo.length) jobs.push({ name: `${look}.${who}`, look, who, aa: fast ? 1 : 4, k: K, todo: todo.map(([act, list]) => { globalThis.seat = seat; return { act, list: list.map((p) => ({ ...joints(who, p, seat) })) .map((f) => ({ ...f, front: inFront(f.J, who) })) }; }) }); }
// They stand still most of the time, so the resting pose is painted larger than the frames of a movement.
for (const j of [...jobs]) { const still = j.todo.filter((a) => a.list.length === 1); if (still.length && !fast) { j.todo = j.todo.filter((a) => a.list.length > 1); if (j.todo.length) jobs.push({ ...j, k: 128, todo: still }); else { j.k = 128; j.todo = still; } } }
if (!jobs.length) { console.log("nothing to paint"); process.exit(); }
// 1: how much room each act needs, from thumbnails
const k0 = 10, W0 = 100, H0 = 118, box = {}; let t0 = Date.now();
await studio(jobs.map((j) => ({ ...j, k: k0, aa: 1, frames: j.todo.flatMap((a) => a.list.map((f, i) => ({ id: `${a.act}.${i}`, x: -5, y: -0.6, w: W0, h: H0, J: f.J, HP: f.HP }))) })), (j, id, w, h, px) => { const b = (box[`${j.name}.${id.split(".")[0]}`] ??= [99, 99, -99, -99]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 8) { b[0] = Math.min(b[0], x / k0 - 5); b[2] = Math.max(b[2], (x + 1) / k0 - 5); b[1] = Math.min(b[1], (h - 1 - y) / k0 - 0.6); b[3] = Math.max(b[3], (h - y) / k0 - 0.6); } }, 20);
console.log("measured in", ((Date.now() - t0) / 1000) | 0, "s"); t0 = Date.now();
// 2: the pictures
const total = jobs.reduce((s, j) => s + j.todo.reduce((n, a) => n + a.list.length, 0), 0); let n = 0; const sheets = {};
await studio(jobs.map((j) => ({ ...j, frames: j.todo.flatMap((a) => { const b = box[`${j.name}.${a.act}`], x = b[0] - 0.12, y = b[1] - 0.12, w = Math.ceil((b[2] - b[0] + 0.24) * j.k), h = Math.ceil((b[3] - b[1] + 0.24) * j.k); Object.assign(a, { x, y, w, h }); return a.list.map((f, i) => ({ id: `${a.act}.${i}`, x, y, w, h, J: f.J, HP: f.HP })); }) })), async (j, id, w, h, px) => {
  const [act, i] = id.split("."), a = j.todo.find((t) => t.act === act), key = `${j.name}.${act}`, s = (sheets[key] ??= []); s[+i] = { input: Buffer.from(px), raw: { width: w, height: h, channels: 4 } }; n++;
  if (s.filter(Boolean).length < a.list.length) return;
  const N = a.list.length, cols = Math.min(N, Math.max(1, Math.min((4096 / w) | 0, Math.ceil(Math.sqrt((N * h) / w))))), rows = Math.ceil(N / cols); if (rows * h > 4096) throw Error(key + " is too tall for one sheet");
  const pic = await sharp({ create: { width: cols * w, height: rows * h, channels: 4, background: "#0000" } }).composite(s.map((f, q) => ({ ...f, left: (q % cols) * w, top: ((q / cols) | 0) * h }))).webp({ quality: 84, alphaQuality: 92, effort: 5, smartSubsample: true }).toBuffer(); delete sheets[key];
  fs.writeFileSync(path.join(OUT, `${j.look}-${j.who}-${act}.webp`), pic);
  const m = fs.existsSync(JSONF) ? JSON.parse(fs.readFileSync(JSONF)) : {}; ((m[j.look] ??= {})[j.who] ??= {})[act] = { n: N, cols, w: r3(w / j.k), h: r3(h / j.k), x: r3(a.x), y: r3(a.y), sheet: [cols * w, rows * h], ...(CYCLES.has(act) ? { cyc: 1 } : {}), neck: a.list.map((f) => f.neck.map(r3)), ...(a.list.some((f) => f.front) ? { front: a.list.map((f) => f.front) } : {}) }; fs.writeFileSync(JSONF, JSON.stringify(m));
  console.log(`${key} ${N} frames ${w}x${h}, ${(pic.length / 1024) | 0} KB   ${n}/${total}, ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}, 400);
