/**
 * The two camera flights guests scroll through.
 * Each key: [scroll position 0-1, where the camera is, what it looks at, zoom on wide screens, zoom on phones].
 * Keys close together in space but far apart in scroll are where the camera slows down and words are read.
 * The website reads src/config/flights.json, which films.mjs writes from here.
 */
export const FLIGHTS = {
  // Home: from the courtyard gate, past the fountain, to the palace door
  // straight: walls stay upright, the way an architect's camera shows them
  arrival: { shot: "arrival", straight: true, keys: [
    [0.00, [0, 2.0, 14.4], [0, 5.0, -8], 0.42, 0.62], [0.14, [0, 2.05, 13.2], [0, 4.7, -8], 0.42, 0.62], [0.30, [-0.6, 2.4, 8.2], [0, 3.8, -8], 0.42, 0.62],
    [0.42, [-1.9, 2.5, 5.0], [0.2, 2.9, -6], 0.44, 0.64], [0.56, [-2.35, 2.25, 1.0], [-0.3, 3.3, -8], 0.46, 0.66], [0.74, [-1.0, 1.95, -1.5], [0, 3.2, -9], 0.48, 0.66], [0.92, [0, 1.8, -2.5], [0, 2.85, -9], 0.50, 0.66], [1, [0, 1.8, -2.65], [0, 2.85, -9], 0.50, 0.66] ] },
  // Venue: over the trees, across the lawn, round to the porch and up to the doors of Krishna Resort
  resort: { shot: "flight", keys: [
    [0.00, [-55, 28, 49], [4, 4, -8], 0.40, 0.62], [0.16, [-41, 17, 36], [5, 5.5, -8], 0.42, 0.68], [0.33, [-24, 3.4, 20.5], [5, 6.2, -7], 0.46, 0.80],
    [0.46, [-16.5, 1.9, 16.5], [5, 5.8, -5], 0.48, 0.86], [0.57, [-11, 1.9, 17.2], [5.6, 5.0, -3], 0.48, 0.86], [0.70, [2.5, 2.05, 19.5], [8.0, 3.6, 0], 0.46, 0.80], [0.82, [8.2, 1.95, 14.0], [7.95, 3.1, 0], 0.46, 0.76], [0.94, [7.95, 1.8, 9.4], [7.95, 2.75, 0], 0.48, 0.68], [1, [7.95, 1.8, 9.25], [7.95, 2.75, 0], 0.48, 0.68] ] },
};
const flat = (k) => [...k[1], ...k[2], Math.log(k[3]), Math.log(k[4])];
/** Smooth path through the keys: speed never jumps and never overshoots (monotone cubic, one per number). */
export function pose(keys, p) {
  const n = keys.length, X = keys.map((k) => k[0]), Y = keys.map(flat); let i = 0; while (i < n - 2 && p > X[i + 1]) i++;
  const h = X[i + 1] - X[i], t = Math.min(1, Math.max(0, (p - X[i]) / h)), t2 = t * t, t3 = t2 * t;
  const slope = (j, c) => { if (j <= 0 || j >= n - 1) return 0; const a = (Y[j][c] - Y[j - 1][c]) / (X[j] - X[j - 1]), b = (Y[j + 1][c] - Y[j][c]) / (X[j + 1] - X[j]); if (a * b <= 0) return 0; const w = X[j] - X[j - 1], v = X[j + 1] - X[j], q = (2 * v + w), r = (v + 2 * w); return (q + r) / (q / a + r / b); };
  return Y[i].map((y, c) => (2 * t3 - 3 * t2 + 1) * y + (t3 - 2 * t2 + t) * h * slope(i, c) + (-2 * t3 + 3 * t2) * Y[i + 1][c] + (t3 - t2) * h * slope(i + 1, c));
}
const sub = (a, b) => a.map((x, i) => x - b[i]), len = (a) => Math.hypot(...a);
/** Frames for one flight: evenly mixed between scroll and movement, so slow stretches stay smooth and fast ones do not jump. */
export function frames(name, count) {
  const { keys } = FLIGHTS[name], N = 4000, at = (p) => { const v = pose(keys, p), eye = v.slice(0, 3), look = v.slice(3, 6); return { p, eye, look, wide: Math.exp(v[6]), tall: Math.exp(v[7]), d: len(sub(look, eye)) }; };
  const all = Array.from({ length: N + 1 }, (_, i) => at(i / N)), move = [0]; for (let i = 1; i <= N; i++) { const a = all[i - 1], b = all[i], da = sub(a.look, a.eye).map((x) => x / a.d), db = sub(b.look, b.eye).map((x) => x / b.d); move[i] = move[i - 1] + len(sub(b.eye, a.eye)) / b.d + len(sub(db, da)); }
  const u = all.map((a, i) => 0.3 * a.p + 0.7 * (move[i] / move[N])), out = []; let j = 0; for (let k = 0; k < count; k++) { const g = k / (count - 1); while (j < N && u[j] < g) j++; out.push(all[j]); }
  return out;
}
/** Uniforms for the renderer. */
export const camera = (f, tall, straight) => [[...f.eye, tall ? f.tall : f.wide], [...f.look, straight ? 2 : 1]];
