/**
 * Where the flowers sit on the garlands that follow an arch: one flower beside the next, the same distance apart all the way round.
 *   node scripts/palace/arches.mjs        writes the lists into scenes.glsl, between the two "garland rows" lines
 */
import fs from "node:fs";
const H = Math.hypot, b2 = (x, y, a, b) => { const q = Math.abs(x) - a, w = Math.abs(y) - b; return H(Math.max(q, 0), Math.max(w, 0)) + Math.min(Math.max(q, w), 0); };
const arch = (w, s) => (x, y) => { x = Math.abs(x); const rc = b2(x, y - s * 0.5, w, s * 0.5 + 0.1 * w), X = x / w, Y = (y - s) / w; let d = Math.max((H(X / 0.8, Y / 1.02) - 1) * 0.8, -Y - 0.35); for (const [a, b, r] of [[0.785, 0.13, 0.215], [0.7, 0.46, 0.21], [0.52, 0.75, 0.205], [0.29, 0.98, 0.2]]) d = Math.min(d, H(X - a, Y - b) - r); return Math.min(rc, Math.min(d, H(X + 0.42, Y - 1.02) - 0.6) * w); };
const way = (x, y) => { const q = [Math.abs(x), y - 1.95], P = [[1, 0], [0.9, 0.42], [0.62, 0.74], [0.27, 0.95], [0, 1.15]]; let d = q[0] - 1, c = 9; for (let i = 0; i < 4; i++) { const e = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], l = H(...e), n = [e[1] / l, -e[0] / l]; d = Math.max(d, (q[0] - P[i][0]) * n[0] + (q[1] - P[i][1]) * n[1]); c = Math.min(c, H(q[0] - (P[i][0] + P[i + 1][0]) / 2 + n[0] * l * 0.2522, q[1] - (P[i][1] + P[i + 1][1]) / 2 + n[1] * l * 0.2522) - l * 0.56); } return Math.min(d, q[1] > -0.3 ? c : 9); };
/** name, outline, how far outside it, where the garland ends below, size of a flower, how close they sit */
const ROWS = [["GATE", arch(1.7, 2.9), 0.145, 1.25, 0.105], ["GLIP", arch(1.7, 2.9), 0.012, 1.22, 0.052], ["DOORW", arch(1.28, 2.15), 0.15, 1.0, 0.072], ["PORT", way, 0.115, 0.95, 0.06]];
const text = ROWS.map(([name, f, off, low, r]) => {
  let x = 0, y = low; while (f(x, y) < off) x += 0.0005; const line = [[x, y]]; let tx = 0, ty = 1;
  for (let k = 0; k < 200000 && x > 0; k++) { x += tx * 0.002; y += ty * 0.002; for (let n = 0; n < 4; n++) { const e = 1e-4, gx = (f(x + e, y) - f(x - e, y)) / 2 / e, gy = (f(x, y + e) - f(x, y - e)) / 2 / e, g = gx * gx + gy * gy || 1, v = f(x, y) - off; x -= (v * gx) / g; y -= (v * gy) / g; if (n === 3) { const l = Math.sqrt(g); let a = -gy / l, b = gx / l; if (a * tx + b * ty < -0.2) { a = -a; b = -b; } tx = a; ty = b; } } line.push([x, y]); }
  const run = [0]; for (let i = 1; i < line.length; i++) run[i] = run[i - 1] + H(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); const L = run.at(-1), n = Math.round(L / (1.5 * r)), out = []; let j = 0; for (let i = 0; i <= n; i++) { while (j < run.length - 1 && run[j] < (i * L) / n) j++; out.push(line[j]); } out[n][0] = 0;
  console.log(name, "length", L.toFixed(2), "flowers", n + 1, "top", out[n][1].toFixed(2));
  return `const vec2 ${name}_P[${n + 1}]=vec2[${n + 1}](${out.map((p) => `vec2(${p.map((v) => v.toFixed(3)).join(",")})`).join(",")}); GARLAND(${name},${n + 1},${name}_P)`;
});
const file = "scripts/palace/scenes.glsl", s = fs.readFileSync(file, "utf8"), a = "// garland rows: written by arches.mjs\n", b = "// end of garland rows\n", i = s.indexOf(a), k = s.indexOf(b); if (i < 0 || k < i) throw Error("marks not found in scenes.glsl");
fs.writeFileSync(file, s.slice(0, i + a.length) + text.join("\n") + "\n" + s.slice(k));
