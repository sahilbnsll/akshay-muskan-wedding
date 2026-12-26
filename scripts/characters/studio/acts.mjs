/** Everything the two of them can do. Each act starts and ends at rest unless it is a cycle, so any act can follow any other. */
import { mix, over } from "./rig.mjs";
/** Movements that go round and round. */
export const CYCLES = new Set(["walk", "dance", "aarti", "sway"]);
/** Movements that end where they began. The rest go to a gesture, may hold it, and are played backwards to leave. */
export const ROUNDS = new Set(["toss", "ahuti"]);
const pi = Math.PI, sin = Math.sin, cos = Math.cos, ease = (t) => (1 - cos(pi * Math.max(0, Math.min(1, t)))) / 2;
const flip = (h) => ({ ...h, w: [-h.w[0], h.w[1], h.w[2]], p: [-h.p[0], h.p[1], h.p[2]], d: [-h.d[0], h.d[1], h.d[2]], n: [-h.n[0], h.n[1], h.n[2]] });
const both = (r) => ({ L: flip(r), R: r }), still = { hip: [0, 0, 0], che: [0, 0, 0], roll: 0, hyaw: 0, yaw: 0, sw: [0, 0, 0], fl: 0, br: 0, prop: [0, 4.7, 1.3], head: { tilt: 0, turn: 0, nod: 0 } };
// hands, given for his or her left side (the right of the picture): w wrist, p which way the elbow points, d fingers, n palm, c curl, spread, pinch
const M = {
  hang: { w: [1.24, 3.9, 0.2], p: [0.5, 0, -1], d: [0.02, -1, 0.14], n: [-1, 0, 0.35], c: [0.42, 0.1, 0] },
  namaste: { w: [0.135, 5.02, 0.98], p: [1, -0.45, 0.1], d: [-0.05, 1, 0.12], n: [-1, 0, 0], c: [0, 0, 0] },
  welcome: { w: [1.78, 4.72, 0.92], p: [0.4, -1, -0.3], d: [0.72, 0.18, 0.55], n: [-0.28, 0.86, 0.45], c: [0.08, 0.35, 0] },
  wave: { w: [1.72, 6.82, 0.5], p: [0.7, -0.9, 0.1], d: [0.16, 1, 0.04], n: [0, -0.04, 1], c: [0.03, 0.6, 0] },
  up: { w: [1.82, 7.0, 0.55], p: [1, -0.4, 0], d: [-0.10, 1, 0.12], n: [-0.2, 0, 1], c: [0.1, 0.5, 0.9] },
  heart: { w: [-0.12, 5.12, 0.86], p: [1, -0.5, 0.1], d: [-1, 0.25, 0.1], n: [0, 0.05, -1], c: [0.1, 0.1, 0] },
  offer: { w: [0.75, 4.78, 1.32], p: [0.8, -0.8, -0.2], d: [-0.1, 0.12, 1], n: [-0.1, 1, -0.1], c: [0.12, 0.2, 0] },
  knee: { w: [1.22, 3.72, 0.92], p: [1, 0.3, -0.2], d: [0.04, -0.42, 0.9], n: [0, -1, -0.5], c: [0.25, 0.25, 0] },
};
const F = {
  hang: { w: [0.98, 4.02, 0.52], p: [0.7, 0, -1], d: [0.24, -1, 0.2], n: [-0.8, 0, 0.5], c: [0.3, 0.15, 0.2] },
  clasp: { w: [0.3, 4.52, 0.86], p: [1, -0.2, -0.25], d: [-1, -0.22, 0.16], n: [0, 0.2, -1], c: [0.28, 0, 0] },
  namaste: { w: [0.112, 4.9, 0.8], p: [1, -0.4, 0], d: [-0.05, 1, 0.1], n: [-1, 0, 0], c: [0, 0, 0] },
  welcome: { w: [1.34, 4.5, 0.82], p: [0.5, -1, -0.4], d: [0.7, 0.05, 0.6], n: [-0.2, 0.9, 0.4], c: [0.1, 0.35, 0.1] },
  wave: { w: [1.52, 6.38, 0.70], p: [0.7, -0.9, 0], d: [0.2, 1, 0.05], n: [0, -0.04, 1], c: [0.04, 0.6, 0] },
  up: { w: [1.50, 6.72, 0.66], p: [1, -0.6, -0.1], d: [-0.2, 1, 0.15], n: [-0.1, 0.1, 1], c: [0.12, 0.7, 1] },
  hip: { w: [0.74, 4.36, 0.34], p: [1, 0.2, -0.15], d: [-0.6, -0.7, 0.25], n: [-0.7, 0.4, -0.3], c: [0.3, 0.2, 0] },
  thali: { w: [0.6, 4.56, 0.98], p: [1, -0.5, -0.4], d: [-0.42, 0.16, 0.7], n: [-0.55, 0.85, 0.05], c: [0.32, 0.1, 0] },
  bowl: { w: [0.42, 4.2, 1.0], p: [1, -0.3, -0.3], d: [-0.55, 0.1, 0.75], n: [-0.8, 0.6, 0.1], c: [0.4, 0.1, 0] },
  palms: { w: [0.62, 4.62, 1.12], p: [0.9, -0.8, -0.2], d: [0.12, 1, 0.12], n: [0, -0.1, 1], c: [0.03, 0.35, 0] },
  offer: { w: [0.5, 4.5, 1.3], p: [0.9, -0.8, -0.2], d: [-0.1, 0.12, 1], n: [-0.1, 1, -0.1], c: [0.12, 0.2, 0] },
  lap: { w: [0.34, 4.0, 1.1], p: [1, 0.1, -0.2], d: [-0.9, -0.1, 0.35], n: [0, -0.9, -0.3], c: [0.25, 0, 0] },
  cheek: { w: [0.5, 6.0, 0.78], p: [1, -0.7, 0.1], d: [0.12, 1, -0.1], n: [-0.8, 0.1, -0.6], c: [0.2, 0.1, 0] },
};
const feet = { fL: { a: [-0.44, 0.4, 0.05], r: -0.3, t: 0 }, fR: { a: [0.44, 0.4, 0.05], r: 0.3, t: 0 } };
const REST = {
  groom: { ...still, ...both(M.hang), ...feet }, bride: { ...still, ...both(F.clasp), ...feet },
  groomSit: { ...still, ...both({ ...M.knee, free: 0 }), ...feet }, brideSit: { ...still, ...both(F.lap), ...feet },
};
/** Runs through key poses: [[time, pose], …] at n even steps, slowing into each one. */
const keys = (list, n, cyc) => Array.from({ length: n }, (_, i) => { const t = i / (cyc ? n : n - 1); let k = 0; while (k < list.length - 2 && t > list[k + 1][0]) k++; const [a, p] = list[k], [b, q] = list[k + 1]; return mix(p, q, ease((t - a) / (b - a))); });
const cycle = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * 2 * pi));

// ── on their feet ──
const walkM = (R) => cycle(22, (w) => { const st = (o) => ({ z: 0.5 * cos(w + o), up: Math.max(0, -sin(w + o)) }), l = st(0), r = st(pi), foot = (s, f, x) => ({ a: [s * 0.34, 0.4 + f.up * 0.44, 0.05 + f.z], r: s * 0.16, t: f.z > 0 ? 0.25 * f.z - 0.1 * f.up : f.z * 0.9 - f.up * 0.35 }); const s = sin(w);
  return over(R, { hip: [-0.075 * s, -0.10 - 0.05 * cos(2 * w), 0], che: [-0.05 * s, -0.10 - 0.05 * cos(2 * w), 0.05], roll: 0.03 * s, yaw: 0.13 * cos(w), hyaw: -0.1 * cos(w), sw: [0.06 * s, 0.05 * cos(2 * w), 0], fL: foot(-1, l), fR: foot(1, r), L: { w: [-1.2, 4.0 + 0.06 * Math.abs(cos(w)), 0.26 - 0.62 * cos(w)], d: [-0.02, -1, 0.3 - 0.5 * cos(w)] }, R: { w: [1.2, 4.0 + 0.06 * Math.abs(cos(w)), 0.26 + 0.62 * cos(w)], d: [0.02, -1, 0.3 + 0.5 * cos(w)] }, head: { tilt: -0.018 * s, turn: 0, nod: 0.03 * cos(2 * w) } }); });
const walkF = (R) => cycle(22, (w) => { const s = sin(w), B = over(R, { R: F.hang }); return over(B, { hip: [-0.085 * s, -0.04 * cos(2 * w), 0], che: [-0.03 * s, -0.03 * cos(2 * w), 0.03], roll: -0.035 * s, yaw: 0.09 * cos(w), sw: [0.17 * sin(w - 0.9), 0.1 * cos(2 * w), 0.10 * cos(w - 0.6)], fl: 0.05, L: { w: [-0.92, 4.25, 0.72 - 0.22 * cos(w)], d: [-0.2, -1, 0.35], n: [0.8, 0, 0.5], c: [0.55, 0.05, 0.4], p: [-0.8, 0, -1] }, R: { w: [0.98, 4.05, 0.45 + 0.34 * cos(w)], d: [0.2, -1, 0.25 + 0.3 * cos(w)] }, head: { tilt: 0.02 * s, turn: 0, nod: 0.02 * cos(2 * w) } }); });
// bhangra shoulders for him, a turning wrist and a swinging skirt for her
const danceM = (R) => cycle(28, (w) => { const s = sin(w), b = Math.abs(sin(w)), k = (x) => (1 + sin(x)) / 2, arm = (h, t) => { const o = mix(M.up, { ...M.up, w: [2.02, 6.35, 0.62], d: [0.3, 1, 0.2] }, k(2 * w + t)); return h < 0 ? flip(o) : o; };
  return over(R, { hip: [0.16 * s, -0.20 + 0.15 * b, 0], che: [0.05 * s, -0.17 + 0.17 * b, 0], roll: 0.075 * s, yaw: 0.16 * s, hyaw: -0.1 * s, sw: [-0.12 * sin(w - 0.7), 0.05, 0], fL: { a: [-0.52, 0.4 + 0.42 * Math.max(0, s) ** 1.4, 0.05 + 0.22 * Math.max(0, s)], r: -0.4, t: -0.35 * Math.max(0, s), k: -0.5 }, fR: { a: [0.52, 0.4 + 0.42 * Math.max(0, -s) ** 1.4, 0.05 + 0.22 * Math.max(0, -s)], r: 0.4, t: -0.35 * Math.max(0, -s), k: 0.5 }, L: arm(-1, 0), R: arm(1, 1.2), head: { tilt: 0.07 * s, turn: 3 * s, nod: 0.05 * cos(2 * w) } }); });
const danceF = (R) => cycle(28, (w) => { const s = sin(w), a = ease((1 + 1.5 * s) / 2 + 0.0), hi = (h) => over(h, { w: [h.w[0] + 0.07 * sin(2 * w), h.w[1] + 0.06 * cos(2 * w), h.w[2]], d: [-0.35 + 0.5 * sin(2 * w), 1, 0.2] }), up = hi(F.up), low = over(F.hip, {});
  return over(R, { hip: [-0.17 * s, 0.03 * cos(2 * w), 0], che: [0.05 * s, 0.03 * cos(2 * w), 0], roll: -0.075 * s, yaw: 0.2 * s, sw: [0.34 * sin(w - 0.9), 0.1 * cos(2 * w), 0.34 * cos(w - 0.7)], fl: 0.22, L: mix(flip(low), flip(up), a), R: mix(up, low, a), head: { tilt: -0.07 * s, turn: -4 * s, nod: 0.03 * cos(2 * w) } }); });
/** Goes to a gesture, holds it alive for a moment and leaves the way back to the player, which runs the frames in reverse. */
const go = (R, A, n = 10, hold) => { const inn = keys([[0, R], [1, A]], n); return hold ? [...inn, ...hold] : inn; };
const waveOf = (R, H, s) => { const k = s < 0 ? "L" : "R", P = (x) => { const h = over(H, { w: [H.w[0] + 0.16 * x, H.w[1] - 0.03 * Math.abs(x), H.w[2]], d: [H.d[0] + 0.42 * x, 1, 0.05] }); return over(R, { [k]: s < 0 ? flip(h) : h, che: [-0.04 * s, 0, 0], roll: -0.03 * s, yaw: 0.05 * s, head: { tilt: 0.05 * s, turn: 2 * s, nod: 0 } }); };
  return [...keys([[0, R], [0.55, over(P(-0.6), {})], [1, P(-1)]], 10), ...Array.from({ length: 8 }, (_, i) => P(-cos(((i + 1) / 8) * pi)))]; };

export function acts(look, who) {
  const g = who === "groom", sit = ["haldi", "mehendi", "phera"].includes(look), H = g ? M : F, R0 = REST[who + (sit ? "Sit" : "")], out = {};
  if (!sit) {
    let R = R0; if (look === "lagun" && !g) R = over(R0, { ...both(F.thali), prop: [0, 4.86, 1.3] });
    const plate = look === "lagun" && !g;
    out.rest = [R];
    if (plate) { // she circles the aarti plate, and offers it
      out.aarti = cycle(24, (w) => { const dx = 0.3 * sin(w), dy = 0.2 * (1 - cos(w)), z = 0.1 * sin(w); return over(R, { prop: [dx, 4.86 + dy, 1.3 + z], L: { w: [-0.6 + dx, 4.56 + dy, 0.98 + z] }, R: { w: [0.6 + dx, 4.56 + dy, 0.98 + z] }, che: [0.1 * dx, 0, 0], roll: -0.06 * dx, yaw: -0.2 * dx, hip: [-0.05 * sin(w), 0, 0], sw: [0.08 * sin(w - 0.8), 0, 0], head: { tilt: 0.09 * dx, turn: 5 * dx, nod: 0.03 * cos(w) } }); });
      out.offer = go(R, over(R, { prop: [0, 4.98, 1.62], L: { w: [-0.58, 4.68, 1.3] }, R: { w: [0.58, 4.68, 1.3] }, che: [0, -0.05, 0.16], hip: [0, 0, -0.05], head: { tilt: 0, turn: 0, nod: 0.12 } }), 9);
    } else {
      out.walk = (g ? walkM : walkF)(R);
      out.namaste = go(R, over(R, { ...both(H.namaste), che: [0, -0.05, 0.1], head: { tilt: 0, turn: 0, nod: 0.13 } }), 10);
      out.wave = waveOf(R, H.wave, g ? -1 : 1);
      out.welcome = go(R, over(R, { [g ? "L" : "R"]: g ? flip(H.welcome) : H.welcome, ...(g ? {} : { L: flip(F.hang) }), hip: [g ? 0.05 : -0.06, 0, 0], che: [g ? -0.08 : 0.06, 0, 0.05], roll: g ? 0.05 : -0.05, yaw: g ? 0.16 : -0.16, sw: [g ? 0 : -0.06, 0, 0], head: { tilt: g ? 0.05 : -0.06, turn: g ? -4 : 4, nod: 0.02 } }), 10);
      if (g && look !== "couture") out.heart = go(R, over(R, { R: H.heart, che: [0, -0.03, 0.06], head: { tilt: 0.05, turn: 0, nod: 0.1 } }), 9);
      if (["bhaat", "reception"].includes(look)) out.dance = (g ? danceM : danceF)(R);
      const keep = { couture: ["rest", "walk", "namaste", "wave", "welcome"], lagun: ["rest", "namaste", "wave", "welcome", "heart"], bhaat: ["rest", "dance", "namaste", "welcome"], reception: ["rest", "dance", "welcome", g ? "heart" : "wave"] }[look];
      for (const a in out) if (!keep.includes(a)) delete out[a];
    }
  } else if (look === "haldi") {
    const R = g ? R0 : over(R0, { ...both(F.bowl), prop: [0, 4.22, 1.42] }); out.rest = [R];
    if (g) { // he flicks petals, laughs and puts his hands together
      out.toss = keys([[0, R], [0.3, over(R, { L: { ...flip(M.offer), w: [-0.7, 4.4, 1.25] }, R: { ...M.offer, w: [0.7, 4.4, 1.25] }, che: [0, -0.06, 0.06], head: { tilt: 0, turn: 0, nod: 0.1 } })], [0.62, over(R, { L: { ...flip(M.up), c: [0, 0.8, 0] }, R: { ...M.up, c: [0, 0.8, 0] }, che: [0, 0.05, 0], head: { tilt: 0.03, turn: 0, nod: -0.1 } })], [1, R]], 34);
      out.reach = go(R, over(R, { R: { ...M.wave, w: [1.92, 5.75, 0.72], d: [0.75, 0.6, 0.1], n: [0.3, -0.3, 0.8], c: [0.15, 0.3, 0] }, che: [0.14, 0, 0], roll: -0.07, yaw: -0.2, head: { tilt: 0.07, turn: 6, nod: 0 } }), 10);
      out.clap = clap(R, M.namaste);
    } else {
      const one = over(R, { L: { ...flip(F.palms), w: [-1.12, 5.35, 0.92], d: [-0.62, 0.8, 0.1], n: [-0.3, -0.2, 0.9], c: [0.1, 0.3, 0] }, R: { ...F.bowl, w: [0.36, 4.12, 1.02] }, che: [-0.12, 0, 0], roll: 0.08, yaw: 0.2, head: { tilt: -0.08, turn: -6, nod: 0 } });
      out.reach = go(R, one, 10); out.offer = go(R, over(R, { prop: [0, 4.42, 1.66], L: { w: [-0.42, 4.4, 1.26] }, R: { w: [0.42, 4.4, 1.26] }, che: [0, -0.02, 0.1], head: { tilt: 0.05, turn: 0, nod: 0.08 } }), 9);
      out.sway = cycle(18, (w) => over(R, { che: [0.1 * sin(w), 0, 0], roll: -0.06 * sin(w), yaw: 0.1 * sin(w), head: { tilt: 0.08 * sin(w), turn: 3 * sin(w), nod: 0.03 * cos(2 * w) } }));
    }
  } else if (look === "mehendi") {
    const R = R0; out.rest = [R];
    if (g) { out.admire = go(R, over(R, { R: { ...M.offer, w: [1.55, 4.62, 1.12], d: [0.6, 0.2, 0.6], n: [-0.2, 0.9, 0.3] }, che: [0.14, 0, 0.03], roll: -0.06, yaw: -0.24, head: { tilt: 0.08, turn: 7, nod: 0.03 } }), 10); out.clap = clap(R, M.namaste); out.heart = go(R, over(R, { R: M.heart, head: { tilt: 0.06, turn: 0, nod: 0.08 } }), 9); }
    else { const P = over(R, { ...both(F.palms), head: { tilt: 0.05, turn: 0, nod: 0 } }); out.palms = go(R, P, 10, Array.from({ length: 10 }, (_, i) => { const w = ((i + 1) / 10) * pi, s = sin(w); return over(P, { L: { w: [-0.62 - 0.1 * s, 4.62 + 0.16 * s, 1.12], d: [-0.12 - 0.35 * s, 1, 0.12] }, R: { w: [0.62 + 0.1 * s, 4.62 + 0.16 * s, 1.12], d: [0.12 + 0.35 * s, 1, 0.12] }, head: { tilt: 0.05 - 0.1 * s, turn: 0, nod: 0 } }); }));
      out.show = go(R, over(R, { L: { ...flip(F.palms), w: [-1.0, 5.1, 1.02], d: [-0.3, 1, 0.1] }, che: [-0.1, 0, 0.03], roll: 0.06, yaw: 0.18, head: { tilt: -0.08, turn: -6, nod: 0 } }), 10); out.peek = go(R, over(R, { ...both(F.cheek), head: { tilt: 0.06, turn: 0, nod: 0.05 } }), 10); }
  } else {
    const N = over(R0, { ...both(H.namaste), head: { tilt: 0, turn: 0, nod: 0.05 } }); out.rest = [N];
    const give = { ...H.offer, w: g ? [0.5, 4.5, 1.5] : [0.36, 4.42, 1.36] }; // an offering to the fire
    out.ahuti = keys([[0, N], [0.42, over(N, { ...both({ ...give, d: [-0.35, 0.05, 0.9], n: [-0.35, 0.95, 0] }), che: [0, -0.03, 0.1], head: { tilt: 0, turn: 0, nod: 0.12 } })], [0.62, over(N, { ...both({ ...give, w: [give.w[0] + 0.12, give.w[1] - 0.12, give.w[2] + 0.1], d: [-0.1, -0.5, 0.9], n: [-0.6, 0.6, 0.3] }), che: [0, -0.06, 0.15], head: { tilt: 0, turn: 0, nod: 0.17 } })], [1, N]], 20);
    out.hold = go(N, over(N, g ? { R: { ...M.offer, w: [1.5, 4.42, 1.2], d: [0.65, 0.05, 0.55], n: [-0.1, 1, 0.1] }, L: flip(M.knee), che: [0.08, 0, 0], roll: -0.04, yaw: -0.18, head: { tilt: 0.06, turn: 6, nod: 0.02 } } : { L: { ...flip(F.welcome), w: [-1.12, 4.5, 1.16], d: [-0.7, -0.05, 0.5], n: [0.1, -1, 0.1] }, R: F.lap, che: [-0.08, 0, 0], roll: 0.04, yaw: 0.18, head: { tilt: -0.07, turn: -6, nod: 0.03 } }), 10);
    out.bow = go(N, over(N, { che: [0, -0.1, 0.18], head: { tilt: 0, turn: 0, nod: 0.22 } }), 8);
  }
  return out;
}
function clap(R, h) { const P = (x) => over(R, { ...both({ ...h, w: [h.w[0] + 0.34 * x, h.w[1] + 0.05, h.w[2] + 0.02], d: [-0.05 + 0.25 * x, 1, 0.15] }), che: [0, 0.02, 0.03], head: { tilt: 0.04, turn: 0, nod: -0.03 } }); return [...keys([[0, R], [1, P(1)]], 9), ...Array.from({ length: 5 }, (_, i) => P(cos(((i + 1) / 5) * pi) * 0.5 + 0.5))]; }
