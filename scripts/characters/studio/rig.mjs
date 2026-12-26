/** The skeleton. A pose says where the hands, feet, hips and chest are; elbows and knees follow from the length of the bones. */
export const BONES = {
  groom: { sh: [0.94, 5.9, 0], arm: [1.12, 1.03], neck: 6.63, leg: [1.72, 1.68], hip: [0.36, 3.75, 0], feet: [0.43, 0.4, 0.05] },
  bride: { sh: [0.555, 5.82, 0], arm: [1.0, 0.94], neck: 6.36, leg: [1.7, 1.7], hip: [0.2, 3.7, 0], feet: [0.2, 0.4, 0.1] },
};
const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map((v) => v * k), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), len = (a) => Math.sqrt(dot(a, a)), norm = (a) => mul(a, 1 / (len(a) || 1));
/** Two bones from a to b, bending towards `pole`. Returns the joint and the reachable end. */
function bend(a, b, [l1, l2], pole) { let D = sub(b, a), d = len(D); const n = norm(D), max = l1 + l2 - 0.012; if (d > max) { d = max; b = add(a, mul(n, max)); } d = Math.max(d, Math.abs(l1 - l2) + 0.02); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), q = norm(sub(pole, mul(n, dot(n, pole)))); return [add(a, add(mul(n, x), mul(q, h))), b]; }
/** From the resting body to where the swaying, turning chest puts that point. */
export function chest(p, o) { const y = p.yaw, r = p.roll, c = Math.cos(y), s = Math.sin(y), x = c * o[0] - s * o[2], z = s * o[0] + c * o[2], Y = o[1] - 4.9, C = Math.cos(r), S = Math.sin(r); return add([C * x - S * Y, S * x + C * Y + 4.9, z], p.che); }
export function joints(who, pose, seat = 0) {
  const B = BONES[who], out = [], down = (v) => [v[0], v[1] - seat, v[2]];
  for (const [side, s] of [["L", -1], ["R", 1]]) { const h = pose[side], S = chest(pose, [s * B.sh[0], B.sh[1], B.sh[2]]), W0 = h.free ? h.w : chest(pose, h.w), [E, W] = bend(S, W0, B.arm, h.p); out.push(down(S), down(E), down(W)); }
  const dir = (v) => { const a = chest(pose, v), z = chest(pose, [0, 0, 0]); return sub(a, z); };
  out.push(dir(pose.L.d), dir(pose.L.n), dir(pose.R.d), dir(pose.R.n));
  for (const [side, s] of [["fL", -1], ["fR", 1]]) { const f = pose[side], H = add([s * B.hip[0], B.hip[1], B.hip[2]], pose.hip), [K, A] = bend(H, f.a, B.leg, [s * 0.12 + (f.k ?? 0), 0, 1]); out.push(H, K, A); }
  out.push(pose.hip, pose.che, [pose.roll, pose.hyaw, pose.yaw], pose.sw, [pose.fl, pose.br, 0], down(chest(pose, pose.prop)), [0, 0, 0]);
  const hp = [pose.L.c, pose.R.c, [pose.fL.r, pose.fL.t, 0, 0], [pose.fR.r, pose.fR.t, 0, 0]].map((v) => [...v, 0, 0, 0].slice(0, 4));
  const n = down(chest(pose, [0, B.neck, 0])); return { J: out.flat(), HP: hp.flat(), neck: [n[0], n[1], pose.head.tilt + pose.roll * 0.6, pose.head.turn - pose.yaw * 9, pose.head.nod] };
}
/** Blends two poses. */
export const mix = (a, b, t) => typeof a === "number" ? a + (b - a) * t : Array.isArray(a) ? a.map((v, i) => mix(v, b[i] ?? v, t)) : a && typeof a === "object" ? Object.fromEntries(Object.keys(a).map((k) => [k, b && k in b ? mix(a[k], b[k], t) : a[k]])) : t < 0.5 ? a : b;
/** Lays changes over a pose. */
export const over = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] ? over(a[k], b[k]) : b[k]; return o; };
