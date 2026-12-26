/**
 * Slims the bride's lower face. A smooth sideways warp, in the pixels of the supplied artwork:
 * nothing moves above the lower eyelids, the nose and smile are left alone, the cheeks and jaw come in,
 * the chin tapers, and the hair beside the face follows so that no gap opens.
 */
const Y =    [170, 184, 198, 212, 226, 240, 254, 268, 290, 320, 360, 400, 430];
const MOVE = [  0,   2,   6,  10,  14,  16,  17,  15,  12,   8,   5,   2,   0]; // how far the cheek and jaw line comes in on each side
const EDGE = [ 92,  90,  85,  79,  72,  65,  60,  58,  60,  63,  65,  66,  66]; // where that line ends up, measured from the middle of the face
const KEEP = [ 70,  66,  54,  36,  32,  26,   8,   0,   0,   0,   0,   0,   0]; // nothing closer to the middle than this moves
const HAIR = [  0, 0.3,   1, 1.8, 2.6, 3.2, 3.6, 3.8, 3.8, 3.2, 2.2,   1,   0]; // how far the outside of the hair follows
const CHIN = 5; // the chin ends this much lower, so the face reads as an oval

/** Smooth curve through the points of a table, without overshoot. */
function curve(v) {
  const n = Y.length, s = Y.slice(1).map((y, i) => (v[i + 1] - v[i]) / (y - Y[i])), m = v.map((_, i) => (i === 0 || i === n - 1 ? 0 : s[i - 1] * s[i] <= 0 ? 0 : (2 * s[i - 1] * s[i]) / (s[i - 1] + s[i])));
  return (y) => { if (y <= Y[0]) return v[0]; if (y >= Y[n - 1]) return v[n - 1]; let i = 0; while (y > Y[i + 1]) i++; const h = Y[i + 1] - Y[i], t = (y - Y[i]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * v[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * v[i + 1] + (t3 - t2) * h * m[i + 1]; };
}
const move = curve(MOVE), edge = curve(EDGE), keep = curve(KEEP), hair = curve(HAIR), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** For a point of the finished picture, the point of the artwork that is shown there. `body` also narrows the arms and waist of the full figure. */
export function from(x, y, body = 0) {
  if (body) x = 185 + (x - 185) * (1 + body * sm(290, 400, y) * sm(740, 500, y));
  if (y <= Y[0] || y >= Y.at(-1)) return [x, y];
  const mid = 191 + 4 * sm(215, 262, y), u = Math.abs(x - mid), side = x < mid ? -1 : 1, A = move(y), E = edge(y), K = keep(y), p = 1 + 0.5 * sm(262, 236, y) , out = side < 0 ? 140 : 122;
  const d = u <= K ? 0 : u < E ? A * ((u - K) / (E - K)) ** p : A + (hair(y) - A) * sm(E, out, u);
  return [x + side * d, y - CHIN * sm(241, 268, y) * sm(330, 276, y) * Math.exp(-((u / 52) ** 2))];
}

const L = (x) => { x = Math.abs(x); if (x < 1e-6) return 1; if (x >= 3) return 0; const a = Math.PI * x; return (3 * Math.sin(a) * Math.sin(a / 3)) / (a * a); };
/** Draws the warped head at k times its size in one step, so it is only resampled once. RGBA in, RGBA out. */
export function slim(src, w, h, k, body = 0) {
  const W = Math.round(w * k), H = Math.round(h * k), pre = new Float32Array(w * h * 4), o = Buffer.alloc(W * H * 4);
  for (let i = 0; i < w * h; i++) { const a = src[i * 4 + 3] / 255; for (let c = 0; c < 3; c++) pre[i * 4 + c] = src[i * 4 + c] * a; pre[i * 4 + 3] = a; }
  for (let Yo = 0; Yo < H; Yo++) for (let X = 0; X < W; X++) {
    const px = (X + 0.5) * (w / W), py = (Yo + 0.5) * (h / H), [sx, sy] = from(px, py, body), [ax] = from(px + 0.5, py, body), [bx] = from(px - 0.5, py, body), fx = Math.max(1, (ax - bx) * (w / W)), u = sx - 0.5, v = sy - 0.5, r = 3 * fx;
    let R = 0, G = 0, B = 0, A = 0, S = 0;
    for (let y = Math.ceil(v - 3); y <= v + 3; y++) { const wy = L(y - v), yy = Math.max(0, Math.min(h - 1, y)); if (!wy) continue; for (let x = Math.ceil(u - r); x <= u + r; x++) { const q = wy * L((x - u) / fx), j = (yy * w + Math.max(0, Math.min(w - 1, x))) * 4; S += q; R += pre[j] * q; G += pre[j + 1] * q; B += pre[j + 2] * q; A += pre[j + 3] * q; } }
    const a = Math.max(0, Math.min(1, A / S)), i = (Yo * W + X) * 4; if (a < 0.002) continue;
    for (const [c, n] of [R, G, B].entries()) o[i + c] = Math.max(0, Math.min(255, Math.round(n / S / a))); o[i + 3] = Math.round(a * 255);
  }
  return { data: o, info: { width: W, height: H, channels: 4 } };
}
