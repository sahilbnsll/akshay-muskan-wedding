/** How a figure stands while it is being taken out of the studio: arms and fingers a little away from everything, so every surface knows where it belongs. */
const side = (s, w, d, n, p) => ({ w: [s * w[0], w[1], w[2]], p: [s * p[0], p[1], p[2]], d: [s * d[0], d[1], d[2]], n: [s * n[0], n[1], n[2]], c: [0.12, 0.45, 0] });
export function REST(who, sits) {
  const g = who === "groom", w = g ? [2.28, 4.28, 0.42] : [1.72, 4.42, 0.44], d = g ? [0.58, -0.78, 0.2] : [0.55, -0.78, 0.22], n = [-0.75, -0.62, 0.1], p = [0.3, 0.1, -1];
  const feet = { fL: { a: [g ? -0.44 : -0.26, 0.4, 0.05], r: 0, t: 0 }, fR: { a: [g ? 0.44 : 0.26, 0.4, 0.05], r: 0, t: 0 } };
  return { hip: [0, 0, 0], che: [0, 0, 0], roll: 0, hyaw: 0, yaw: 0, sw: [0, 0, 0], fl: 0, br: 0, prop: [0, 4.7, 3.2], head: { tilt: 0, turn: 0, nod: 0 }, L: side(-1, w, d, n, p), R: side(1, w, d, n, p), ...feet, sits };
}
