import type { Who } from "../looks";
import { clamp, mix, ss } from "./moves";
import { point, type M34, type V3 } from "./rig";
/**
 * The gathbandhan: his patka and her chunni, tied together before the first phera and never let go until the last. A real
 * little cloth: it hangs from two shoulders that move, has weight, swings with every step and drags its knot behind.
 * It always lies over the shoulder that is nearer to the other one, so it can be seen all the way from him to her.
 */
const SHOULDER: Record<Who, { front: V3; top: V3; back: V3 }> = {
  groom: { front: [0.74, 5.86, 0.34], top: [0.7, 6.1, 0.02], back: [0.62, 5.5, -0.46] },
  bride: { front: [0.6, 5.66, 0.32], top: [0.56, 5.9, -0.02], back: [0.6, 5.1, -0.5] },
};
/** Where the cloth leaves the body: over the shoulder to the front when the partner walks ahead, down the back otherwise. */
export function leaves(who: Who, chest: M34 | null, seat: number, ahead: number, /** 1: the partner is at their left, -1: at their right. In between it passes behind the neck. */ side = 1): V3 {
  const s = SHOULDER[who], k = clamp(ahead), a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k, p: V3 = [0, 1, 2].map((i) => s.back[i] * a + (s.top[i] * 1.0 + (i === 1 ? 0.3 : 0)) * b + s.front[i] * c) as V3, across = 1 - Math.abs(side); p[0] *= side; p[1] += 0.28 * across - seat; p[2] -= 0.55 * across; return chest ? point(chest, p) : p;
}
export type Held = { x: number; y: number; z: number };
const N = 17, MID = 8, TAIL = 5, LONG = 6.1, G = 46;
type Cloth = { p: Float64Array; o: Float64Array; w: Float64Array; ready: boolean; /** seconds it has been hanging, for the breeze */ t: number; /** the last step of time: speed is carried over in proportion to it, or an uneven frame would kick the cloth */ h: number };
export type Drawn = { /** Twice as many points as nodes, on the page. */ his: number[][]; hers: number[][]; knot: number[]; tails: number[][][]; };
export const cloth = (): Cloth => ({ p: new Float64Array((N + 2 * TAIL) * 3), o: new Float64Array((N + 2 * TAIL) * 3), w: new Float64Array(N + 2 * TAIL).map((_, i) => (i === 0 || i === N - 1 ? 0 : i === MID ? 0.62 : 1)), ready: false, t: 0, h: 0.006 });
const LINKS: [number, number, number][] = [...Array.from({ length: N - 1 }, (_, i): [number, number, number] => [i, i + 1, LONG / (N - 1)]), ...[0, 1].flatMap((t) => Array.from({ length: TAIL }, (_, i): [number, number, number] => [i ? N + t * TAIL + i - 1 : MID, N + t * TAIL + i, 0.27 - t * 0.03]))];
/** Moves the cloth on by dt seconds. a is where it leaves him, b where it leaves her, in the same space of the scene. */
export function swingCloth(c: Cloth, a: Held, b: Held, dt: number, /** How much longer his half is than hers: whoever has more of it behind the back needs more. */ more = 0) {
  const { p, o, w } = c, jump = c.ready ? Math.hypot(p[0] - a.x, p[1] - a.y, p[2] - a.z) + Math.hypot(p[N * 3 - 3] - b.x, p[N * 3 - 2] - b.y, p[N * 3 - 1] - b.z) : 99;
  if (jump > 3) { const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), sag = Math.sqrt(Math.max(0.05, 0.375 * d * (LONG - d))); for (let i = 0; i < N; i++) { const t = i / (N - 1); p[i * 3] = mix(a.x, b.x, t); p[i * 3 + 1] = mix(a.y, b.y, t) - 4 * sag * t * (1 - t); p[i * 3 + 2] = mix(a.z, b.z, t); } for (let t = 0; t < 2; t++) for (let i = 0; i < TAIL; i++) { const k = (N + t * TAIL + i) * 3; p[k] = p[MID * 3] + (t - 0.5) * 0.12 * (i + 1); p[k + 1] = p[MID * 3 + 1] - 0.26 * (i + 1); p[k + 2] = p[MID * 3 + 2]; } o.set(p); c.ready = true; dt = 0.016; }
  if (dt < 0.001) return;
  const n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n, damp = Math.exp(-2.6 * h), x0 = [p[0], p[1], p[2]], x1 = [p[N * 3 - 3], p[N * 3 - 2], p[N * 3 - 1]];
  for (let s = 1; s <= n; s++) {
    const keep = damp * Math.min(1.6, h / c.h); c.h = h; c.t += h; const air = 1.5 * Math.sin(c.t * 1.15) + 0.9 * Math.sin(c.t * 2.3 + 1.1);
    for (let i = 0; i < w.length; i++) { if (!w[i]) continue; for (let k = 0; k < 3; k++) { const q = i * 3 + k, v = Math.max(-0.075, Math.min(0.075, (p[q] - o[q]) * keep)); o[q] = p[q]; p[q] += v + (k === 1 ? -G : k === 0 ? air * (0.6 + 0.4 * Math.sin(i * 0.7 + c.t)) : 1.1 * Math.sin(c.t * 0.9 + i * 0.45)) * h * h; } }
    const t = s / n; [a.x, a.y, a.z].forEach((v, k) => { p[k] = mix(x0[k], v, t); }); [b.x, b.y, b.z].forEach((v, k) => { p[N * 3 - 3 + k] = mix(x1[k], v, t); });
    for (let r = 0; r < 14; r++) for (const [i, j, l0] of LINKS) { const l = j < N && i < N ? l0 * (i < MID ? 1 + more : 1 - more) : l0, I = i * 3, J = j * 3, dx = p[J] - p[I], dy = p[J + 1] - p[I + 1], dz = p[J + 2] - p[I + 2], d = Math.hypot(dx, dy, dz) || 1e-6, W = w[i] + w[j]; if (!W || (d < l && i < N && j < N)) continue; const f = (d - l) / d / W; p[I] += dx * f * w[i]; p[I + 1] += dy * f * w[i]; p[I + 2] += dz * f * w[i]; p[J] -= dx * f * w[j]; p[J + 1] -= dy * f * w[j]; p[J + 2] -= dz * f * w[j]; }
    // silk bends in a curve, it does not fold back on itself
    for (let i = 0; i < N - 2; i++) { const I = i * 3, J = I + 6, W = w[i] + w[i + 2], least = (LONG / (N - 1)) * 1.45, dx = p[J] - p[I], dy = p[J + 1] - p[I + 1], dz = p[J + 2] - p[I + 2], d = Math.hypot(dx, dy, dz) || 1e-6; if (!W || d >= least) continue; const f = (0.5 * (d - least)) / d / W; p[I] += dx * f * w[i]; p[I + 1] += dy * f * w[i]; p[I + 2] += dz * f * w[i]; p[J] -= dx * f * w[i + 2]; p[J + 1] -= dy * f * w[i + 2]; p[J + 2] -= dz * f * w[i + 2]; }
    // the two ends of the bow keep a little apart
    for (let i = 0; i < TAIL; i++) { const A = (N + i) * 3, B = (N + TAIL + i) * 3, want = 0.1 + 0.05 * i, dx = p[B] - p[A]; if (Math.abs(dx) < want) { const f = ((want - Math.abs(dx)) / 2) * (dx < 0 ? -1 : 1) * 0.3; p[A] -= f; p[B] += f; } }
  }
}
export type Eye = { far: number; tilt: number };
/** The cloth as the guest sees it, in units from the middle of the couple, upwards. fix: how far the two ends are off, so they always meet the shoulders exactly. */
export function seen(c: Cloth, eye: Eye, fixA: [number, number], fixB: [number, number]) {
  const s = Math.sin(eye.tilt), k = Math.cos(eye.tilt), q = (i: number, t: number): [number, number, number] => { const x = c.p[i * 3], y = c.p[i * 3 + 1], z = c.p[i * 3 + 2], f = eye.far / (eye.far - s * y - k * z); return [x * f + mix(fixA[0], fixB[0], t), (k * y - s * z) * f + mix(fixA[1], fixB[1], t), f]; };
  const line = Array.from({ length: N }, (_, i) => q(i, i / (N - 1))); return { his: line.slice(0, MID + 1), hers: line.slice(MID).reverse(), knot: line[MID], tails: [0, 1].map((t) => [line[MID], ...Array.from({ length: TAIL }, (_, i) => q(N + t * TAIL + i, 0.5))]) };
}

// ───────── painting it ─────────
export type Dye = { cloth: [number, number, number]; gold: string };
export const DYES: Record<Who, Dye> = { groom: { cloth: [126, 22, 42], gold: "#e9bf6a" }, bride: { cloth: [178, 30, 52], gold: "#f3d083" } };
const rgb = (c: readonly number[], k: number, warm = 0) => `rgb(${Math.min(255, c[0] * k + 34 * warm) | 0},${Math.min(255, c[1] * k + 20 * warm) | 0},${Math.min(255, c[2] * k + 10 * warm) | 0})`;
/** A smooth line through the points, m steps between two of them. */
function smooth(P: number[][], m: number) { const out: number[][] = [], at = (i: number) => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < m; j++) { const t = j / m, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } out.push(P[P.length - 1].slice(0, 2)); return out; }
/** One length of pleated silk with a woven gold edge. width(t) is half its width in pixels, folds how many pleats show. */
export function silk(g: CanvasRenderingContext2D, line: number[][], width: (t: number) => number, dye: Dye, o: { folds: number; seed: number; fine: number; fringe?: number; /** how far its beginning is rounded, where it comes over a shoulder */ over?: number }) {
  const P = smooth(line, o.fine), n = P.length, L: number[][] = [], T: number[][] = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (i) { const [px, py] = L[i - 1]; if (nx * px + ny * py < 0) { nx = -nx; ny = -ny; } } L.push([nx, ny]); T.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]); }
  const strips = o.folds * 3, edge = (i: number, u: number): [number, number] => { const t = i / (n - 1), w = width(t) * (1 + 0.07 * Math.sin(t * 17 + o.seed)), v = u + 0.05 * Math.sin(t * 9 + u * 5 + o.seed) * (1 - u * u), over = o.over && i < 3 ? o.over * (1 - i / 3) * (1 - u * u) : 0; return [P[i][0] + L[i][0] * w * v - T[i][0] * over, P[i][1] + L[i][1] * w * v - T[i][1] * over]; };
  for (let s = 0; s < strips; s++) {
    const u0 = -1 + (2 * s) / strips, u1 = u0 + 2 / strips + 0.015, um = (u0 + u1) / 2, fold = Math.cos(um * Math.PI * o.folds + o.seed), up = L[n >> 1][1] < 0 ? 1 : -1, k = 0.74 + 0.32 * fold + 0.16 * um * up;
    g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = edge(i, u0); if (i) g.lineTo(x, y); else g.moveTo(x, y); } for (let i = n - 1; i >= 0; i--) g.lineTo(...edge(i, u1)); g.closePath(); g.fillStyle = rgb(dye.cloth, k, Math.max(0, fold) * 0.45); g.fill();
  }
  g.lineJoin = g.lineCap = "round"; for (const [u, w, c, a] of [[-0.93, 0.2, "#4a0815", 0.55], [0.93, 0.2, "#4a0815", 0.55], [-0.87, 0.13, dye.gold, 1], [0.87, 0.13, dye.gold, 1], [-0.68, 0.045, dye.gold, 0.85], [0.68, 0.045, dye.gold, 0.85]] as const) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = Math.max(0.7, width(0.4) * w); g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = edge(i, u); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } g.globalAlpha = 1;
  // small woven flowers down the middle
  let run = 0, next = width(0.3) * 1.6; for (let i = 1; i < n - 1; i++) { run += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (run > next) { next += width(0.4) * 1.75; const [x, y] = edge(i, 0.02), r = width(i / n) * 0.13; g.fillStyle = dye.gold; g.beginPath(); for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + Math.atan2(T[i][1], T[i][0]); g.moveTo(x + Math.cos(a) * r * 1.1 + r * 0.72, y + Math.sin(a) * r * 1.1); g.arc(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1, r * 0.72, 0, 7); } g.fill(); } }
  if (o.over) { // it turns away from the light where it comes over the shoulder
    const e = Math.min(n - 1, o.fine * 2), [ax, ay] = edge(0, 0), [bx, by] = P[e], f = g.createLinearGradient(ax, ay, bx, by); f.addColorStop(0, "rgba(52,6,16,.38)"); f.addColorStop(0.35, "rgba(52,6,16,.12)"); f.addColorStop(1, "rgba(52,6,16,0)"); g.fillStyle = f; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(...edge(0, -1 + k / 4)); for (let i = 1; i <= e; i++) g.lineTo(...edge(i, 1)); for (let i = e; i > 0; i--) g.lineTo(...edge(i, -1)); g.fill();
  }
  if (o.fringe) { const e = n - 1, w = width(1); g.strokeStyle = dye.gold; g.lineWidth = Math.max(0.7, w * 0.09); g.beginPath(); for (let k = 0; k <= 9; k++) { const u = -0.95 + (1.9 * k) / 9, [x, y] = edge(e, u); g.moveTo(x, y); g.lineTo(x + T[e][0] * o.fringe + L[e][0] * u * o.fringe * 0.25, y + T[e][1] * o.fringe + Math.abs(u) * -0.1 * o.fringe); } g.stroke(); g.lineWidth = Math.max(1.4, w * 0.24); g.beginPath(); g.moveTo(...edge(e, -1)); g.lineTo(...edge(e, 1)); g.stroke(); }
}
/** The knot itself: a loop of each cloth drawn tight around the other. */
export function bow(g: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number) {
  g.save(); g.translate(x, y); g.rotate(turn); const lump = (cx: number, cy: number, rx: number, ry: number, rot: number, d: Dye) => { g.save(); g.translate(cx, cy); g.rotate(rot); const f = g.createRadialGradient(-rx * 0.3, -ry * 0.45, r * 0.05, 0, 0, Math.max(rx, ry) * 1.05); f.addColorStop(0, rgb(d.cloth, 1.35, 0.5)); f.addColorStop(0.55, rgb(d.cloth, 0.95)); f.addColorStop(1, rgb(d.cloth, 0.42)); g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = rgb(d.cloth, 0.4); g.lineWidth = r * 0.06; for (const k of [-0.45, 0, 0.45]) { g.beginPath(); g.ellipse(0, 0, rx * 0.94, ry * Math.abs(k) + 0.01, 0, k < 0 ? Math.PI : 0, k < 0 ? 2 * Math.PI : Math.PI); g.stroke(); } g.strokeStyle = d.gold; g.lineWidth = r * 0.11; g.beginPath(); g.ellipse(0, 0, rx * 0.97, ry * 0.8, 0, 0.35, 2.8); g.stroke(); g.restore(); };
  lump(-r * 0.34, 0, r * 0.8, r * 0.62, 0.5, DYES.groom); lump(r * 0.34, r * 0.02, r * 0.8, r * 0.6, -0.5, DYES.bride); lump(0, 0, r * 0.4, r * 0.72, 0.08, DYES.groom); g.restore();
}
export { mix, ss };
