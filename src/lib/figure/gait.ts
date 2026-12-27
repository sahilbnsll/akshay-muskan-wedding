import type { Who } from "../looks";
import { clamp, mix, ss, type Patch } from "./moves";
import type { Foot, V3 } from "./rig";
/**
 * Walking that never slides. Every step has a place on the floor: a foot lands there, carries the body over it, peels off
 * from the heel and swings to the next one. The pose depends only on how far they have walked, so it is just as true when
 * a guest scrolls slowly, stops halfway through a step, or goes backwards.
 */
export type Spot = { x: number; z: number; /** Which way they face: 0 to the guest, positive to the viewer's right. */ h: number };
export type Path = { /** Length in units of 100 artwork pixels. */ S: number; at: (s: number) => Spot };
const { sin, cos, PI, max, min, abs, sqrt } = Math;
const STEP: Record<Who, { stride: number; wide: number; rest: number; toe: number; lift: number; hip: number; legs: number; drop: number }> = {
  groom: { stride: 2.5, wide: 0.27, rest: 0.44, toe: 0.12, lift: 0.3, hip: 0.36, legs: 3.38, drop: 0.09 }, bride: { stride: 2.3, wide: 0.13, rest: 0.24, toe: 0.1, lift: 0.22, hip: 0.2, legs: 3.38, drop: 0.07 },
};
const BALL: V3 = [0, -0.3, 0.42], HEEL: V3 = [0, -0.4, -0.17];
/** One stride for a path, so that it takes a whole number of steps, and how much longer the feet move than the body. */
export const strideOf = (who: Who, S: number) => (2 * S) / max(1, Math.round((2 * S) / STEP[who].stride));
export const leadOf = (who: Who, S: number) => 0.2 * strideOf(who, S);
/** The body starts and stops gently: feet first, then the weight. */
const ride = (q: number, S: number, l: number) => (q <= -l ? 0 : q < l ? (q + l) ** 2 / (4 * l) : q > S + l ? S : q > S - l ? S - (S + l - q) ** 2 / (4 * l) : q);

/** Where the body is when the feet have come as far as q. */
export const bodyAt = (who: Who, path: Path, q0: number) => { const l = leadOf(who, path.S), q = clamp(q0, -l, path.S + l); return path.at(path.S > 2 * l ? ride(q, path.S, l) : path.S * ss(-l, path.S + l, q)); };
export type Step = { spot: Spot; patch: Patch; /** How far into walking they are, 0 to 1. */ go: number; w: number };
/** q runs from -lead to S + lead. */
export function walk(who: Who, path: Path, q0: number, busy = false): Step {
  const k = STEP[who], S = path.S, C = strideOf(who, S), l = 0.2 * C, q = clamp(q0, -l, S + l), spot = bodyAt(who, path, q), go = ss(-l, 0.3 * C, q) * (1 - ss(S - 0.3 * C, S + l, q)), w = (2 * PI * q) / C, ch = cos(spot.h), sh = sin(spot.h);
  const plant = (at: number, side: number) => { const p = clamp(at, 0, S), end = ss(0, 0.45 * C, min(p, S - p)), o = path.at(p), off = side * mix(k.rest, k.wide, end), yaw = side * mix(0.3, k.toe, end); return { p, x: o.x + cos(o.h) * off, z: o.z - sin(o.h) * off, h: o.h, yaw }; };
  const foot = (side: number, off: number): Foot & { far: number } => {
    const n = Math.floor((q - off * C) / C + 0.3 + 0.4), here = (n + off) * C; // the last place this foot landed
    const u = (q - (here - 0.3 * C)) / (0.6 * C), a = plant(here, side), was = plant(here - C, side), next = plant(here + C, side), big = (d: number) => clamp(d / C), gone = big(next.p - a.p), came = big(a.p - was.p);
    let x = a.x, z = a.z, h = a.h, yaw = a.yaw, pitch: number, lift = 0;
    if (u <= 1) pitch = 0.3 * came * (1 - ss(0, 0.17, u)) - 0.72 * gone * ss(0.52, 1, u) ** 1.25;
    else { const e = clamp((u - 1) / (0.4 / 0.6)), g = e * e * (3 - 2 * e) * 0.55 + e * 0.45; x = mix(a.x, next.x, g); z = mix(a.z, next.z, g); let d = next.h - a.h; d -= 2 * PI * Math.round(d / (2 * PI)); h = a.h + d * g; yaw = mix(a.yaw, next.yaw, g); pitch = gone * (e < 0.2 ? mix(-0.72, -0.8, e / 0.2) : mix(-0.8, 0.3, ss(0.2, 0.96, e))); lift = k.lift * gone * sin(PI * e) ** 1.2; }
    // while the heel is up the foot stands on its ball, and when the toes are up it stands on its heel
    const piv = pitch < 0 ? BALL : HEEL, c = cos(-pitch), si = sin(-pitch), ry = piv[1] * c - piv[2] * si, rz = piv[1] * si + piv[2] * c, H = h + yaw, dz = piv[2] - rz, X = x + sin(H) * dz - spot.x, Z = z + cos(H) * dz - spot.z;
    let turn = H - spot.h; turn -= 2 * PI * Math.round(turn / (2 * PI)); return { a: [X * ch - Z * sh, 0.4 + piv[1] - ry + lift, X * sh + Z * ch + 0.05], yaw: turn, pitch, toe: u <= 1 ? max(0, -pitch) : max(0, -pitch) * 0.45, far: 0 };
  };
  const L = foot(-1, 0), R = foot(1, 0.5), side = cos(w), fore = sin(w); let y = -k.drop + 0.035 * cos(2 * w) - 0.02; const hx = -0.075 * side * go, hz = 0.03 * go;
  for (const [f, g] of [[L, -1], [R, 1]] as const) { const dx = f.a[0] - (g * k.hip + hx), dz = f.a[2] - hz, r = k.legs - 0.02; const lim = f.a[1] + sqrt(max(0.5, r * r - dx * dx - dz * dz)) - 3.75; const d = lim - y; y = d < 0.05 ? min(y, lim) - max(0, 0.05 - abs(d)) * 0.3 : y; }
  y = mix(-0.02, y, max(go, abs(L.a[2] - R.a[2]) > 0.05 ? 0.6 : 0)); const g = who === "groom", sw = fore * go;
  const patch: Patch = { hip: [hx, y, hz], che: [-0.02 * side * go, y * 0.98, 0.05 * go], lean: 0.035 * go, roll: (g ? -0.028 : 0.04) * side * go, hyaw: -0.13 * sw, yaw: 0.14 * sw, fL: { a: L.a, yaw: L.yaw, pitch: L.pitch, toe: L.toe }, fR: { a: R.a, yaw: R.yaw, pitch: R.pitch, toe: R.toe }, head: { yaw: -0.05 * sw, roll: 0.02 * side * go, pitch: 0.025 * cos(2 * w) * go } };
  if (!busy) {
    const a = 0.33 * sin(w + 0.15) * go;
    if (g) { patch.L = { w: [-1.22, 3.98 + 0.12 * abs(a) * 2, 0.22 + 2.3 * a], d: [-0.04, -1, 0.2 + 1.5 * a], n: [1, 0, 0.3], p: [-0.5, 0, -1], c: [0.42, 0.1, 0.05] }; patch.R = { w: [1.22, 3.98 + 0.12 * abs(a) * 2, 0.22 - 2.3 * a], d: [0.04, -1, 0.2 - 1.5 * a], n: [-1, 0, 0.3], p: [0.5, 0, -1], c: [0.42, 0.1, 0.05] }; }
    else { const h = go; // one hand lifts the lehenga a little, the other swings
      patch.L = { w: [mix(-0.28, -0.98, h), mix(4.5, 4.2, h), mix(0.86, 0.66, h) + 0.5 * a], d: [mix(1, -0.3, h), mix(-0.22, -1, h), 0.3], n: [0.5 * h, 0.1, 1 - 0.6 * h], p: [-0.9, 0, -0.8], c: [mix(0.28, 0.5, h), 0.05, 0.7 * h] }; patch.R = { w: [mix(0.28, 1.06, h), mix(4.5, 4.1, h), mix(0.86, 0.42, h) - 1.5 * a], d: [mix(-1, 0.25, h), mix(-0.22, -1, h), 0.25 - 1.1 * a], n: [-0.8 * h, 0, 1 - 0.5 * h], p: [0.8, 0, -1], c: [0.3, 0.2 * h, 0.3 * h] }; }
  }
  return { spot, patch, go, w };
}
/** Along a line, turning into it at the start and back to the guest at the end. dir: heading while walking. */
export function line(x0: number, z0: number, x1: number, z1: number, from: number, to: number): Path {
  const dx = x1 - x0, dz = z1 - z0, S = Math.hypot(dx, dz) || 0.001, h = Math.atan2(dx, dz), near = (a: number) => { let d = h - a; d -= 2 * PI * Math.round(d / (2 * PI)); return a + d; }, r = min(1.5, S * 0.42), h0 = near(from), back = (() => { let d = to - h0; d -= 2 * PI * Math.round(d / (2 * PI)); return h0 + d; })();
  return { S, at: (s) => { const t = clamp(s / S); return { x: x0 + dx * t, z: z0 + dz * t, h: s < S / 2 ? mix(from, h0, ss(0, r, s)) : mix(h0, back, ss(S - r, S, s)) }; } };
}
/** Changes places with somebody: from x0 to x1 and round them on the way, bulge units closer to the guest in the middle. */
export function pass(x0: number, x1: number, bulge: number): Path {
  const M = 48, P = Array.from({ length: M + 1 }, (_, i) => { const t = i / M, b = sin(PI * t) ** 2; return { x: (x1 - x0) * t, z: bulge * b, s: 0 }; }); for (let i = 1; i <= M; i++) P[i].s = P[i - 1].s + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
  const S = P[M].s, r = min(1.7, S * 0.3), head = (i: number) => Math.atan2(P[min(M, i + 1)].x - P[max(0, i - 1)].x, P[min(M, i + 1)].z - P[max(0, i - 1)].z);
  return { S, at: (s0) => { const s = clamp(s0, 0, S); let i = 1; while (i < M && P[i].s < s) i++; const f = (s - P[i - 1].s) / (P[i].s - P[i - 1].s || 1), h = mix(head(i - 1), head(i), f); return { x: mix(P[i - 1].x, P[i].x, f), z: mix(P[i - 1].z, P[i].z, f), h: clamp(h, -1.55, 1.55) * ss(0, r, s) * (1 - ss(S - r, S, s)) }; } }; // the last steps go diagonally, so they never turn their back to the guest
}
/** Once around the fire: the way it is walked, with the fire always on their right hand, starting and ending where they stood and facing the guest again.
 *  a0: where on the circle they stand, a quarter turn being right in front. Depth is measured from there. */
export function circle(R: number, a0: number): Path {
  const S = 2 * PI * R, r = 1.8;
  return { S, at: (s) => { const a = a0 + s / R, full = -a; return { x: R * (cos(a) - cos(a0)), z: R * (sin(a) - sin(a0)), h: s < r ? mix(0, full, ss(0, r, s)) : s > S - r ? mix(full, -2 * PI, ss(S - r, S, s)) : full }; } };
}
