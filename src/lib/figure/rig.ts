import type { Who } from "../looks";
/**
 * The skeleton of a live figure. A pose says where hands, feet, hips and chest are; elbows and knees follow from the
 * length of the bones, and every bone becomes a small matrix that carries its part of the body from rest to the pose.
 * Bones are numbered as in scripts/characters/figure/bones.mjs. 1 unit is 100 pixels of the original artwork.
 */
export type V3 = [number, number, number];
/** w wrist (in the space of the chest), p where the elbow points, d fingers, n palm, c curl, spread and pinch. */
export type Hand = { w: V3; p: V3; d: V3; n: V3; c: V3; /** 1: the wrist is given in the space of the body, not of the chest. */ free: number };
/** a ankle, yaw turns the toes out to the viewer's right, pitch lifts the toes, toe bends them. */
export type Foot = { a: V3; yaw: number; pitch: number; toe: number };
export type Pose = {
  hip: V3; che: V3; /** Bending forward, leaning to a side, and turning the hips and chest. */ lean: number; roll: number; hyaw: number; yaw: number;
  L: Hand; R: Hand; fL: Foot; fR: Foot; head: { yaw: number; pitch: number; roll: number }; prop: V3;
};
export type M34 = Float64Array;

const ARM = 15, LEG = 5;
export const BONE = { hip: 0, mid: 1, chest: 2, neck: 3, armL: 4, armR: 4 + ARM, legL: 4 + 2 * ARM, legR: 4 + 2 * ARM + LEG, prop: 4 + 2 * ARM + 2 * LEG, floor: 5 + 2 * ARM + 2 * LEG }, BONES = 6 + 2 * ARM + 2 * LEG;
export const BODY = {
  groom: { sh: [0.94, 5.9, 0], arm: [1.12, 1.03], neck: 6.63, leg: [1.72, 1.68], hip: [0.36, 3.75, 0], foot: [0.44, 0.4, 0.05], hand: 1.0 },
  bride: { sh: [0.555, 5.82, 0], arm: [1.0, 0.94], neck: 6.36, leg: [1.7, 1.7], hip: [0.2, 3.7, 0], foot: [0.24, 0.4, 0.05], hand: 0.84 },
} as const;

/** How large the head is on the body. The artwork was drawn with heads a third of the whole figure; this gives them the proportions of an animated film. */
export const HEAD: Record<Who, { k: number; y: number; z: number }> = { groom: { k: 0.74, y: -0.08, z: 0.03 }, bride: { k: 0.77, y: -0.05, z: 0.02 } };
export const grow = (k: number): M34 => Float64Array.of(k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0);
export const add = (a: readonly number[], b: readonly number[]): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: readonly number[], b: readonly number[]): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a: readonly number[], k: number): V3 => [a[0] * k, a[1] * k, a[2] * k], dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: readonly number[], b: readonly number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a: readonly number[]) => Math.hypot(a[0], a[1], a[2]), unit = (a: readonly number[]): V3 => mul(a, 1 / (len(a) || 1));
/** Rows of a 3 by 4 matrix, one after the other. */
export const times = (a: M34, b: M34): M34 => { const o = new Float64Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c]; o[r * 4 + 3] += a[r * 4 + 3]; } return o; };
export const point = (m: M34, p: readonly number[]): V3 => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
export const turn = (m: M34, p: readonly number[]): V3 => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];
/** A frame at o whose y axis is `y` and whose z axis leans towards `z`. */
const frame = (o: readonly number[], y0: readonly number[], z0: readonly number[]): M34 => { const y = unit(y0); let z = sub(z0, mul(y, dot(y, z0))); if (len(z) < 1e-4) z = Math.abs(y[0]) < 0.8 ? cross(y, [1, 0, 0]) : cross(y, [0, 0, 1]); z = unit(z); const x = cross(y, z); return Float64Array.of(x[0], y[0], z[0], o[0], x[1], y[1], z[1], o[1], x[2], y[2], z[2], o[2]); };
export const inverse = (m: M34): M34 => { const o = new Float64Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) o[r * 4 + c] = m[c * 4 + r]; o[r * 4 + 3] = -(m[r] * m[3] + m[4 + r] * m[7] + m[8 + r] * m[11]); } return o; };
export const move = (x: number, y: number, z: number): M34 => Float64Array.of(1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z);
export const spinY = (a: number): M34 => { const c = Math.cos(a), s = Math.sin(a); return Float64Array.of(c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0); }, spinX = (a: number): M34 => { const c = Math.cos(a), s = Math.sin(a); return Float64Array.of(1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0); }, spinZ = (a: number): M34 => { const c = Math.cos(a), s = Math.sin(a); return Float64Array.of(c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0); };
/** Turns about a point instead of the origin. */
const about = (r: M34, y: number) => times(move(0, y, 0), times(r, move(0, -y, 0)));

/** Two bones from a to b, bending towards the pole. Returns the joint and the end they can reach. */
function bend(a: V3, b: V3, l1: number, l2: number, pole: readonly number[]): [V3, V3] {
  const D = sub(b, a), far = l1 + l2 - 0.008, n = unit(D); let d = len(D); if (d > far) { d = far; b = add(a, mul(n, d)); }
  d = Math.max(d, Math.abs(l1 - l2) + 0.02); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), q = unit(sub(pole, mul(n, dot(n, pole)))); return [add(a, add(mul(n, x), mul(q, h))), b];
}
/** The trunk at height s: 0 at the hips, 1 at the chest. Yaw is positive when the body turns to the viewer's right. */
export const trunk = (p: Pose, s: number): M34 => { const o = [0, 1, 2].map((i) => p.hip[i] + (p.che[i] - p.hip[i]) * s); return times(move(o[0], o[1], o[2]), times(about(spinZ(-p.roll * s), 4.9), times(about(spinX(p.lean * s), 4.1), spinY(p.hyaw + (p.yaw - p.hyaw) * s)))); };

type Joint = { o: V3; y: V3; z: V3 };
/** The two joints of every finger and the thumb, in the space of the hand: the same rule the studio models them by. */
function fingers(curl: number, spread: number, pinch: number): Joint[] {
  const out: Joint[] = [], sin = Math.sin, cos = Math.cos, mx = (a: number[], b: number[], t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; let tip: V3 = [0, 0, 0]; const seg = (a: V3, b: V3, side: V3) => { const y = unit(sub(b, a)); out.push({ o: a, y, z: cross(side, y) }); };
  for (let i = 0; i < 4; i++) { let k = curl * (1 + 0.1 * i); if (i === 0) k += (0.62 - k) * pinch; else k *= 1 - 0.9 * pinch; const sp = (1.5 - i) * (0.05 + 0.17 * spread), l = [0.138, 0.15, 0.142, 0.112][i], b: V3 = [0.126 - 0.084 * i, 0.315 - 0.012 * Math.abs(i - 1.2), 0], a = k * 1.25, c = k * 2.75, s2 = sp * 0.9, m: V3 = [b[0] + sin(sp) * l, b[1] + cos(sp) * cos(a) * l, b[2] + sin(a) * l], z: V3 = [m[0] + sin(s2) * l * 0.95, m[1] + cos(s2) * cos(c) * l * 0.95, m[2] + sin(c) * l * 0.95]; if (i === 0) tip = z; seg(b, m, [cos(sp), -sin(sp), 0]); seg(m, z, [cos(s2), -sin(s2), 0]); }
  const b: V3 = [0.125, 0.06, 0.035], m = add(b, mx([0.105, 0.105, 0.02], [0.02, 0.13, 0.1], Math.max(curl, pinch))), z = mx(add(m, mx([0.045, 0.12, 0], [-0.09, 0.08, 0.03], curl)), add(tip, [0.02, -0.02, 0.05]), pinch); seg(b, m, [1, 0, 0]); seg(m, z, [1, 0, 0]); return out;
}

/** Where every bone is, from the joints. Used for the resting body as well as for every pose. */
type Joints = { S: V3[]; E: V3[]; W: V3[]; pole: V3[]; d: V3[]; n: V3[]; c: V3[]; H: V3[]; K: V3[]; A: V3[]; foot: Foot[]; knee: V3[] };
function frames(who: Who, j: Joints, out: M34[]) {
  for (const s of [0, 1]) {
    const b = s ? BONE.armR : BONE.armL, k = BODY[who].hand, u = unit(sub(j.E[s], j.S[s])), d = unit(sub(j.W[s], j.E[s])), dh = unit(j.d[s]), nh = j.n[s], side = mul(cross(dh, unit(sub(nh, mul(dh, dot(dh, nh))))), s ? -1 : 1);
    out[b] = frame(j.S[s], u, j.pole[s]); out[b + 1] = frame(j.E[s], add(u, d), j.pole[s]); out[b + 2] = frame(j.E[s], d, j.pole[s]); out[b + 3] = frame(j.W[s], d, nh);
    const hand = (out[b + 4] = frame(j.W[s], dh, nh)), sx = dot([hand[0], hand[4], hand[8]], side) < 0 ? -1 : 1; // the hand's own x points to the thumb
    fingers(j.c[s][0], j.c[s][1], j.c[s][2]).forEach((f, i) => { out[b + 5 + i] = times(hand, frame([f.o[0] * sx * k, f.o[1] * k, f.o[2] * k], [f.y[0] * sx, f.y[1], f.y[2]], [f.z[0] * sx, f.z[1], f.z[2]])); });
    const l = s ? BONE.legR : BONE.legL, a1 = sub(j.K[s], j.H[s]), a2 = sub(j.A[s], j.K[s]), f = j.foot[s]; out[l] = frame(j.H[s], a1, j.knee[s]); out[l + 1] = frame(j.K[s], add(unit(a1), unit(a2)), j.knee[s]); out[l + 2] = frame(j.K[s], a2, j.knee[s]);
    out[l + 3] = times(move(...j.A[s]), times(spinY(f.yaw), spinX(-f.pitch))); out[l + 4] = times(out[l + 3], times(move(0, -0.3, 0.42), times(spinX(-f.toe), move(0, 0.3, -0.42)))); // the ball of the foot
  }
}
export type Rest = { who: Who; seat: number; inv: M34[]; J: Float32Array };
/** Reads the resting joints a figure was baked with. */
export function restOf(who: Who, J: Float32Array, HP: Float32Array, seat: number): Rest {
  const at = (i: number): V3 => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]], flat: Foot = { a: [0, 0, 0], yaw: 0, pitch: 0, toe: 0 }, f: M34[] = [];
  frames(who, { S: [at(0), at(3)], E: [at(1), at(4)], W: [at(2), at(5)], pole: [[-0.3, 0.1, -1], [0.3, 0.1, -1]], d: [at(6), at(8)], n: [at(7), at(9)], c: [0, 1].map((s) => [HP[s * 4], HP[s * 4 + 1], HP[s * 4 + 2]] as V3), H: [at(10), at(13)], K: [at(11), at(14)], A: [at(12), at(15)], foot: [flat, flat], knee: [[0, 0, 1], [0, 0, 1]] }, f);
  const inv = f.map((m) => m && inverse(m)); return { who, seat, inv, J };
}
export type Built = { bones: M34[]; neck: M34; hips: V3[]; ankles: V3[]; knees: V3[]; elbows: V3[]; wrists: V3[] };
/** Turns a pose into bones. `root` carries the whole figure: where it stands, which way it faces, how high it jumps. */
export function build(r: Rest, p: Pose, root: M34): Built {
  const B = BODY[r.who], out: M34[] = [], T = [trunk(p, 0), trunk(p, 0.5), trunk(p, 1)], lift = move(0, r.seat, 0), S: V3[] = [], E: V3[] = [], W: V3[] = [], H: V3[] = [], K: V3[] = [], A: V3[] = [], d: V3[] = [], n: V3[] = [], pole: V3[] = [], knee: V3[] = [];
  for (const s of [0, 1]) {
    const g = s ? 1 : -1, h = s ? p.R : p.L, f = s ? p.fR : p.fL, chest = T[2], sh = point(chest, [g * B.sh[0], B.sh[1], B.sh[2]]), raw = add(mul(point(chest, h.w), 1 - h.free), mul(h.w, h.free)), po = turn(chest, h.p), [e, w] = bend(sh, raw, B.arm[0], B.arm[1], po);
    S.push(sh); E.push(e); W.push(w); pole.push(unit(po)); d.push(turn(chest, h.d)); n.push(turn(chest, h.n));
    const hip = point(T[0], [g * B.hip[0], B.hip[1], B.hip[2]]), kn = turn(T[0], [g * 0.1 + Math.sin(f.yaw) * 0.6, 0, 1]), [k, a] = bend(hip, f.a, B.leg[0], B.leg[1], kn); H.push(hip); K.push(k); A.push(a); knee.push(kn);
  }
  const low = (v: V3): V3 => [v[0], v[1] - r.seat, v[2]], f: M34[] = [];
  frames(r.who, { S: S.map(low), E: E.map(low), W: W.map(low), pole, d, n, c: [p.L.c, p.R.c], H: H.map(low), K: K.map(low), A: A.map(low), foot: [p.fL, p.fR], knee }, f);
  const unseat = move(0, -r.seat, 0); for (let i = 0; i < 3; i++) out[i] = times(root, times(unseat, times(T[i], lift)));
  const nk = B.neck - 0.35, half = times(move(0, nk, 0), times(spinY(p.head.yaw * 0.4), times(spinX(p.head.pitch * 0.4), times(spinZ(-p.head.roll * 0.4), move(0, -nk, 0))))); out[BONE.neck] = times(root, times(unseat, times(times(T[2], half), lift)));
  for (let i = BONE.armL; i < BONE.prop; i++) out[i] = times(root, times(f[i], r.inv[i]));
  const rp = [r.J[63], r.J[64], r.J[65]], pp = low(point(T[2], p.prop)); out[BONE.prop] = times(root, times(move(pp[0], pp[1], pp[2]), move(-rp[0], -rp[1], -rp[2]))); out[BONE.floor] = root;
  return { bones: out, neck: times(root, times(unseat, times(T[2], move(0, B.neck, 0)))), hips: H.map((v) => point(root, low(v))), ankles: A.map((v) => point(root, low(v))), knees: K.map((v) => point(root, low(v))), elbows: E.map((v) => point(root, low(v))), wrists: W.map((v) => point(root, low(v))) };
}
