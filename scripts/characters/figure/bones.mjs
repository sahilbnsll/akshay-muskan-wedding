/** The live skeleton. Bones are numbered here once, for the baker (which vertex follows which bone) and for the page (where each bone is). */
export const ARM = 15, LEG = 5, B = { hip: 0, mid: 1, chest: 2, neck: 3, armL: 4, armR: 4 + ARM, legL: 4 + 2 * ARM, legR: 4 + 2 * ARM + LEG, prop: 4 + 2 * ARM + 2 * LEG, floor: 5 + 2 * ARM + 2 * LEG }, COUNT = 6 + 2 * ARM + 2 * LEG;
// in an arm: 0 upper, 1 elbow, 2 forearm, 3 forearm turned with the hand, 4 palm, 5…12 four fingers of two joints, 13 14 thumb. In a leg: 0 thigh, 1 knee, 2 shin, 3 foot, 4 toes
/** Where the joints of a hand lie, in the hand's own space (x towards the thumb, y along the fingers, z out of the palm). The same rule the studio models them by. */
export function fingers([curl, spread, pinch]) {
  const out = [], sin = Math.sin, cos = Math.cos; let tip = [0, 0, 0];
  for (let i = 0; i < 4; i++) { let k = curl * (1 + 0.1 * i); if (i === 0) k += (0.62 - k) * pinch; else k *= 1 - 0.9 * pinch; const sp = (1.5 - i) * (0.05 + 0.17 * spread), l = [0.138, 0.15, 0.142, 0.112][i], b = [0.126 - 0.084 * i, 0.315 - 0.012 * Math.abs(i - 1.2), 0], a = k * 1.25, c = k * 2.75, s2 = sp * 0.9;
    const m = [b[0] + sin(sp) * l, b[1] + cos(sp) * cos(a) * l, b[2] + sin(a) * l], z = [m[0] + sin(s2) * l * 0.95, m[1] + cos(s2) * cos(c) * l * 0.95, m[2] + sin(c) * l * 0.95]; if (i === 0) tip = z; out.push([b, m, [cos(sp), -sin(sp), 0]], [m, z, [cos(s2), -sin(s2), 0]]); }
  const mx = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), add = (a, b) => a.map((v, i) => v + b[i]), b = [0.125, 0.06, 0.035], m = add(b, mx([0.105, 0.105, 0.02], [0.02, 0.13, 0.1], Math.max(curl, pinch))), z = mx(add(m, mx([0.045, 0.12, 0], [-0.09, 0.08, 0.03], curl)), add(tip, [0.02, -0.02, 0.05]), pinch);
  out.push([b, m, [0, 0, 1]], [m, z, [0, 0, 1]]); return out;
}
