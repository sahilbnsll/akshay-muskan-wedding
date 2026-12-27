import { FINGERS, FRAME, THUMB, tipOf } from "./hand";
/**
 * The mehendi for the two hands, as the strokes of a henna cone in the order they are made. Hers fills the palm, his is a small
 * round one, and each hides the first letter of the other's name, as is the custom.
 * A stroke is a row of points and how thick the line is; "leaf" swells in the middle, the way a drop is pulled out with the tip.
 */
export type Stroke = { p: [number, number][]; w: number; leaf?: boolean };
type P = [number, number];
const { PI, sin, cos, hypot, max } = Math, px = (x: number, y: number): P => [(x - FRAME.x) * FRAME.k, (FRAME.y - y) * FRAME.k];
const row = (n: number, f: (t: number) => P): P[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const line = (p: P[], w: number, leaf = false): Stroke => ({ p, w, leaf }), dot = (x: number, y: number, w: number): Stroke => ({ p: [[x, y]], w });
const ring = (x: number, y: number, r: number, w: number, from = -PI / 2): Stroke => line(row(48, (t) => [x + r * cos(from + t * 2 * PI), y + r * sin(from + t * 2 * PI)]), w);
/** A leaf pulled out from a point in a direction, bent a little. */
const leaf = (x: number, y: number, a: number, long: number, w: number, bend = 0): Stroke => line(row(10, (t) => [x + cos(a) * long * t - sin(a) * bend * sin(t * PI), y + sin(a) * long * t + cos(a) * bend * sin(t * PI)]), w, true);
/** An open petal: out on one side, back on the other. */
const petal = (x: number, y: number, a: number, r0: number, r1: number, wide: number, w: number): Stroke => line(row(26, (t) => { const u = t < 0.5 ? t * 2 : 2 - t * 2, s = t < 0.5 ? -1 : 1, r = r0 + (r1 - r0) * u, h = s * wide * sin(PI * Math.pow(u, 0.8)) * (1 - 0.25 * u); return [x + cos(a) * r - sin(a) * h, y + sin(a) * r + cos(a) * h]; }), w);
const round = (n: number, f: (a: number, i: number) => Stroke | Stroke[]): Stroke[] => Array.from({ length: n }, (_, i) => f(-PI / 2 + (i / n) * 2 * PI, i)).flat();
const curve = (a: P, b: P, c: P, d: P, w: number, n = 24): Stroke => line(row(n, (t) => { const s = 1 - t, k = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t]; return [a[0] * k[0] + b[0] * k[1] + c[0] * k[2] + d[0] * k[3], a[1] * k[0] + b[1] * k[1] + c[1] * k[2] + d[1] * k[3]]; }), w);
/** The end of a vine, rolled up. */
const curl = (x: number, y: number, a: number, r: number, way: 1 | -1, w: number): Stroke => line(row(30, (t) => { const q = a + way * t * 3.4 * PI, k = r * (1 - t * 0.86); return [x + cos(a) * r * -1 + cos(q) * k + cos(a) * 0, y - sin(a) * r + sin(q) * k]; }), w);
/** Leaves on both sides of a line that is already there. */
const leaves = (s: Stroke, every: number, long: number, w: number, from = 2): Stroke[] => { const out: Stroke[] = []; let run = 0, side = 1; for (let i = from; i < s.p.length - 1; i++) { const [x0, y0] = s.p[i - 1], [x, y] = s.p[i]; run += hypot(x - x0, y - y0); if (run < every) continue; run = 0; const a = Math.atan2(y - y0, x - x0); out.push(leaf(x, y, a + side * 0.95, long, w, side * 2)); side = -side; } return out; };

/** Along a finger: t runs from its root (0) to its tip (1), s across it from -1 to 1. Lines bow outwards, because a finger is round. */
type Along = { at: (t: number, s: number) => P; a: number; r: number; long: number };
const finger = (base: P, tip: P, r: number): Along => { const d: P = [tip[0] - base[0], tip[1] - base[1]], l = hypot(...d), u: P = [d[0] / l, d[1] / l]; return { r, long: l, a: Math.atan2(u[1], u[0]), at: (t, s) => { const bow = (1 - s * s) * 5; return [base[0] + u[0] * (l * t + bow) - u[1] * s * r, base[1] + u[1] * (l * t + bow) + u[0] * s * r]; } }; };
const across = (f: Along, t: number, w: number, k = 0.93): Stroke => line(row(10, (q) => f.at(t, (q * 2 - 1) * k)), w);
/** The fingertip: filled from side to side up to the very end, then drawn round once, so its edge is clean. */
const cap = (f: Along, from: number): Stroke[] => {
  const end = 1 + (0.86 * f.r) / f.long, bend = end - (0.8 * f.r) / f.long, half = (t: number) => { const o = max(0, (t - bend) / (end - bend)); return 0.86 * Math.sqrt(max(0, 1 - o * o)); };
  const on = (t: number, s: number): P => { const [x, y] = f.at(t, s), bow = (1 - s * s) * 5 * max(0, (t - from) / (end - from)); return [x - cos(f.a) * bow, y - sin(f.a) * bow]; }, n = Math.round(((end - from) * f.long) / 5);
  return [line(Array.from({ length: n * 6 + 1 }, (_, i) => { const u = i / (n * 6), t = from + (end - from) * u; return on(t, sin(u * n * PI) * half(t) * 0.9); }), 9),
    line([...row(22, (q) => on(from + (end - from) * sin((q * PI) / 2), -half(from + (end - from) * sin((q * PI) / 2)))), ...row(22, (q) => on(from + (end - from) * cos((q * PI) / 2), half(from + (end - from) * cos((q * PI) / 2)))), ...row(8, (q) => on(from, half(from) * (1 - 2 * q)))], 9)];
};

/** A letter, as somebody writes it with a cone. `flip` writes it in mirror image, for the hand that is shown mirrored. */
const letter = (which: string, x: number, y: number, k: number, w: number, flip: boolean): Stroke[] => {
  const L: Record<string, P[][]> = { A: [[[-0.62, 0.8], [-0.3, 0.15], [0.02, -0.85], [0.28, -0.05], [0.62, 0.8]], [[-0.42, 0.28], [0, 0.18], [0.44, 0.3]]], M: [[[-0.82, 0.8], [-0.66, 0], [-0.52, -0.8], [-0.26, -0.2], [0, 0.42], [0.26, -0.2], [0.52, -0.8], [0.66, 0], [0.82, 0.8]]] };
  return (L[which] ?? []).map((q) => line(q.map(([a, b]): P => [x + (flip ? -a : a) * k, y + b * k]), w));
};
const F = FINGERS.map((f) => finger(px(f.x, f.y), px(...tipOf(f)), f.r * FRAME.k * 0.98)), T = finger(px(THUMB.knee[0], THUMB.knee[1]), px(THUMB.tip[0], THUMB.tip[1]), 40), [CX, CY] = px(-0.012, -0.045);

function hers(initial: string, flip: boolean): Stroke[] {
  const band = curve([212, 414], [290, 388], [420, 372], [548, 396], 4), out: Stroke[] = [
    ...letter(initial, CX, CY, 17, 5, flip), ring(CX, CY, 29, 4.5), ...round(14, (a) => dot(CX + cos(a) * 37, CY + sin(a) * 37, 5)), ring(CX, CY, 45, 4),
    ...round(10, (a) => [petal(CX, CY, a, 46, 84, 14, 4), leaf(CX + cos(a) * 52, CY + sin(a) * 52, a, 22, 8)]), ring(CX, CY, 91, 4.5), ring(CX, CY, 98, 2.6),
    ...round(20, (a, i) => (i % 2 ? dot(CX + cos(a) * 113, CY + sin(a) * 113, 7) : leaf(CX + cos(a) * 102, CY + sin(a) * 102, a, 25, 10))), ...round(10, (a) => dot(CX + cos(a) * 135, CY + sin(a) * 135, 5)),
    // the arch under the fingers
    band, curve([212, 402], [290, 376], [420, 360], [548, 384], 2.6), ...row(16, (t) => [214 + 332 * t, 427 - 30 * sin(t * PI * 0.86) - 1]).map(([x, y], i) => (i % 2 ? dot(x, y, 6) : leaf(x, y - 6, PI / 2, 15, 8))),
  ];
  F.forEach((f, i) => {
    const mid = line(row(12, (t) => f.at(0.27 + 0.3 * t, 0.3 * sin(t * 2 * PI))), 3.4);
    out.push(across(f, 0.13, 4.5), across(f, 0.17, 2.6), ...[-0.66, -0.22, 0.22, 0.66].map((s) => dot(...f.at(0.215, s), 5)), across(f, 0.255, 2.6), mid, ...leaves(mid, 13, 15, 7, 1), across(f, 0.615, 2.6), ...[-0.6, 0, 0.6].map((s) => dot(...f.at(0.65, s), 5.5)), across(f, 0.685, 4.5), ...cap(f, 0.76));
    if (i < 3) { const a = f.at(0.04, 1), b = F[i + 1].at(0.04, -1); out.push(leaf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 14, -PI / 2, 17, 8)); }
  });
  const vine = curve([478, 590], [505, 560], [512, 505], [548, 482], 4), side = curve([244, 600], [222, 560], [232, 500], [214, 456], 3.6);
  out.push(vine, ...leaves(vine, 17, 17, 8), across(T, 0.2, 4), across(T, 0.32, 2.6), ...[-0.55, 0, 0.55].map((s) => dot(...T.at(0.45, s), 5.5)), across(T, 0.56, 4), ...cap(T, 0.7), side, ...leaves(side, 17, 15, 8));
  // from the round one down to the bangles
  const l = curve([330, 662], [280, 650], [246, 672], [262, 640], 3.8), r = curve([400, 662], [450, 650], [490, 664], [470, 630], 3.8);
  out.push(l, ...leaves(l, 15, 14, 7), curl(262, 632, -1.2, 12, -1, 3.6), r, ...leaves(r, 15, 14, 7), curl(470, 622, -1.9, 12, 1, 3.6), petal(365, 668, PI / 2, 0, 40, 13, 4), leaf(365, 676, PI / 2, 24, 9), petal(365, 668, PI / 2 - 0.75, 6, 38, 9, 3.4), petal(365, 668, PI / 2 + 0.75, 6, 38, 9, 3.4),
    curve([276, 716], [330, 726], [410, 726], [470, 714], 4.5), curve([277, 725], [330, 735], [410, 735], [470, 723], 2.6), ...row(12, (t) => [282 + 184 * t, 708 + 10 * sin(t * PI)]).map(([x, y], i) => (i % 2 ? dot(x, y - 3, 5) : leaf(x, y, -PI / 2, 13, 7))));
  return out;
}
/** A row of points across the hand, up and down: the border men like. */
const zigzag = (n: number, from: P, to: P, deep: number, w: number, bow = 0): Stroke => line(row(n * 2, (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + bow * sin(t * PI) + (Math.round(t * n * 2) % 2 ? -deep : 0)]), w);
function his(initial: string, flip: boolean): Stroke[] {
  const out: Stroke[] = [
    ...letter(initial, CX, CY, 19, 5.5, flip), ring(CX, CY, 34, 5), ...round(12, (a) => leaf(CX + cos(a) * 40, CY + sin(a) * 40, a, 25, 11)), ring(CX, CY, 71, 4.5), ring(CX, CY, 78, 2.8),
    ...round(16, (a) => [petal(CX, CY, a, 80, 110, 11, 4), dot(CX + cos(a) * 93, CY + sin(a) * 93, 6)]), ...round(16, (a) => { const q = a + PI / 16; return [leaf(CX + cos(q) * 108, CY + sin(q) * 108, q, 19, 8), dot(CX + cos(q) * 134, CY + sin(q) * 134, 5)]; }),
    // the border under the fingers
    curve([208, 424], [290, 398], [430, 382], [552, 408], 4.5), curve([208, 396], [290, 370], [430, 354], [552, 380], 4.5), zigzag(15, [212, 419], [548, 403], 17, 3.4, -20),
  ];
  F.forEach((f) => {
    const vee = (t: number, w: number) => line([f.at(t, -0.72), f.at(t + 9 / f.long, -0.36), f.at(t + 17 / f.long, 0), f.at(t + 9 / f.long, 0.36), f.at(t, 0.72)], w);
    out.push(across(f, 0.15, 4.5), across(f, 0.19, 2.8), ...[0.26, 0.35, 0.44].flatMap((t) => [vee(t, 5), dot(...f.at(t + 1 / f.long, 0), 5.5)]), across(f, 0.6, 2.8), ...[-0.62, -0.2, 0.2, 0.62].map((s) => dot(...f.at(0.638, s), 5)), across(f, 0.685, 4.5), ...cap(f, 0.76));
  });
  const vine = curve([486, 604], [512, 572], [516, 512], [552, 488], 4.5), side = curve([240, 610], [216, 566], [226, 500], [212, 452], 4);
  out.push(vine, ...leaves(vine, 17, 18, 9), across(T, 0.18, 4.5), across(T, 0.3, 2.8), ...[-0.55, 0, 0.55].map((s) => dot(...T.at(0.43, s), 6)), across(T, 0.55, 4.5), ...cap(T, 0.7), side, ...leaves(side, 17, 16, 9),
    // down to the wrist
    petal(CX, 672, PI / 2, 0, 34, 13, 4.5), leaf(CX, 680, PI / 2, 19, 9), ...[-1, 1].flatMap((k) => [petal(CX, 672, PI / 2 + k * 0.8, 6, 36, 9, 4), leaf(CX + k * 42, 676, PI / 2 - k * 1.2, 30, 9, 3), leaf(CX + k * 78, 672, PI / 2 - k * 1.3, 24, 8, 3), dot(CX + k * 112, 668, 6)]),
    curve([272, 722], [330, 734], [410, 734], [476, 720], 4.5), curve([276, 752], [330, 764], [410, 764], [474, 750], 4.5), zigzag(9, [280, 750], [470, 748], 19, 3.4, 10), zigzag(9, [280, 728], [470, 726], -19, 3.4, 10));
  return out;
}
export const mehndi = (who: "bride" | "groom", initial: string, flip = false) => (who === "bride" ? hers : his)(initial, flip);

/** Every little step of the cone, with how far into the work it is made (0 to 1). */
export type Step = { x0: number; y0: number; x: number; y: number; w: number; at: number };
export function steps(strokes: Stroke[]): Step[] {
  const out: Step[] = []; let run = 0; const lift = 9;
  for (const s of strokes) { const n = s.p.length - 1; run += lift; if (!n) { run += 6; out.push({ x0: s.p[0][0], y0: s.p[0][1], x: s.p[0][0] + 0.01, y: s.p[0][1], w: s.w, at: run }); continue; }
    for (let i = 1; i <= n; i++) { const [x0, y0] = s.p[i - 1], [x, y] = s.p[i], t = (i - 0.5) / n; run += hypot(x - x0, y - y0) * (s.w > 9 ? 0.55 : 1); out.push({ x0, y0, x, y, w: s.leaf ? s.w * max(0.22, Math.pow(sin(PI * Math.pow(t, 0.8)), 0.8)) : s.w, at: run }); } }
  for (const s of out) s.at /= run; return out;
}
/** Draws the steps from one number up to another. */
export function draw(g: CanvasRenderingContext2D, all: Step[], from: number, to: number, paste: boolean) {
  g.lineCap = "round"; for (let i = from; i < to; i++) { const s = all[i]; g.strokeStyle = paste ? "#3a1c0e" : "#7a1d0c"; g.lineWidth = paste ? s.w : s.w * 0.94; g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(s.x, s.y); g.stroke();
    if (paste && s.w > 3) { g.strokeStyle = "#a8683f55"; g.lineWidth = s.w * 0.28; g.beginPath(); g.moveTo(s.x0 - s.w * 0.16, s.y0 - s.w * 0.18); g.lineTo(s.x - s.w * 0.16, s.y - s.w * 0.18); g.stroke(); } }
}
