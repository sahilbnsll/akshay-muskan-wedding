import { BEAT } from "../beat";
import { blend, bump, clamp, claps, F, M, mirror, mix, on, patter, shift, sideStep, ss, swap, type Act, type FootPart } from "./kit";
import type { Hand } from "./rig";
/**
 * What they dance: bhangra and luddi, taali, the nagin of every baraat, ghoomar from Rajasthan, and the small steps in between.
 * b counts the beats of the drum, so feet land, hands meet and hips swing on it, whoever starts when.
 */
const { sin, cos, PI, max, abs, sign } = Math;
const snap = (x: number) => sign(x) * abs(x) ** 0.6, face = (open: number, b: number, more = {}) => ({ smile: 1.15, open: open + 1.6 * sin(PI * b), squint: 0.45, brow: 3 + 1.5 * sin(2 * PI * b), ...more });
/** Dances that suit both of them, each with their own hands and stride. */
const forBoth = (g: boolean) => {
  const H = g ? M : F;
  return {
    /** Three claps from side to side and one high up, walking along with it. */
    taali: { dur: BEAT * 8, into: 0.45, free: true, dance: true, pose: (_t, _B, e, b) => {
      const S = sideStep(b, g ? 0.5 : 0.42, g), w = sin((PI * b) / 2), hi = bump(2.45, 3.75, b - 4 * Math.floor(b / 4)), turned = 0.16 * e;
      return { ...S, ...claps(H.namaste, b, g ? 0.44 : 0.36, 0.42 * w * (1 - hi), 0.1 + 0.85 * hi, 0.1 + 0.2 * hi), hip: [S.x + 0.05 * w, S.dip, 0], che: [S.x * 0.8, S.dip * 0.8 + 0.05 * hi, 0.03], roll: 0.05 * w, hyaw: turned, yaw: turned + 0.24 * w * (1 - hi), lean: 0.05 * (1 - hi) - 0.04 * hi, head: { roll: 0.08 * w, yaw: 0.1 * w, pitch: 0.05 - 0.13 * hi } };
    }, face: (_t, b) => face(3.2, b, { near: 0.35 }) },
    /** Not quite dancing yet: a foot that taps, a head that nods, fingers that snap. */
    groove: { dur: BEAT * 10, into: 0.6, free: true, dance: true, flip: true, pose: (_t, B, _e, b) => {
      const p = 0.5 + 0.5 * cos(2 * PI * b), slow = sin((PI * b) / 2), h = shift(H.say, 0.1 + 0.05 * p, -0.12 + 0.1 * p, 0.02, { c: [0.3, 0.2, 0.35 + 0.6 * p] });
      return { R: h, hip: [-0.1 + 0.05 * slow, -0.05 - 0.03 * p, 0], che: [-0.03 + 0.06 * slow, -0.03 - 0.02 * p, 0], roll: 0.035 * slow, yaw: 0.07 * slow, hyaw: -0.05 * slow, fR: { a: [B.fR.a[0] + 0.14, 0.43, 0.3], yaw: 0.42, pitch: 0.36 * (1 - p) }, head: { pitch: 0.03 + 0.07 * p, roll: 0.06 * slow, yaw: 0.05 * slow } };
    }, face: () => ({ smile: 0.85, squint: 0.25 }) },
  } satisfies Record<string, Act>;
};
const his = forBoth(true), hers = forBoth(false);
/** Holding each other at arm's length and swaying as one: both follow the same beat, so their weight moves together. */
const waltz = (g: boolean): Act => ({ dur: BEAT * 10, into: 0.8, dance: true, pose: (_t, _B, e, b) => {
  const w = (PI * b) / 2, s = sin(w), l = (k: number) => max(0, k), H = g ? M : F, foot = (side: number, k: number): FootPart => ({ a: [side * (g ? 0.44 : 0.24), 0.4 + 0.12 * k, 0.05], yaw: side * 0.3, pitch: -0.36 * k, toe: 0.36 * k });
  return { ...on(e, shift(H.reach, 0.1, 0.34 + 0.09 * sin(2 * w), -0.1)), ...on(-e, g ? shift(M.heart, 0.05, -0.42, 0.02) : F.skirt), hip: [0.13 * s, -0.05 - 0.03 * cos(2 * w), 0], che: [0.06 * s, -0.04 - 0.03 * cos(2 * w), 0], roll: 0.055 * s, hyaw: 0.1 * e, yaw: 0.24 * e + 0.06 * s, fL: foot(-1, l(s)), fR: foot(1, l(-s)), head: { yaw: 0.26 * e, roll: 0.08 * sin(w - 0.4), pitch: g ? 0.04 : -0.03 } };
}, face: () => ({ near: 1, smile: 1, squint: 0.4, blush: g ? 0.4 : 0.8 }) });

export const DANCES = {
  taali: his.taali, herTaali: hers.taali, groove: his.groove, herGroove: hers.groove, waltz: waltz(true), herWaltz: waltz(false),
  // ── his ──
  /** Bhangra's easy cousin: along with the steps, one hand high and turning, the other on the hip. */
  luddi: { dur: BEAT * 8, into: 0.4, free: true, dance: true, flip: true, pose: (_t, _B, _e, b) => {
    const S = sideStep(b, 0.56, true), a = swap(b, 4), p = sin(2 * PI * b), tw = sin(2 * PI * b + 0.6), hi = shift(M.up, -0.05 + 0.08 * tw, 0.1 * p, 0.08, { d: [-0.1 + 0.55 * tw, 1, 0.2] }), w = (S.x / 0.28) || 0;
    return { ...S, L: mirror(blend(M.hip, hi, 1 - a)), R: blend(M.hip, hi, a), hip: [S.x, S.dip, 0], che: [S.x * 0.86, S.dip * 0.7 + 0.03 * p, 0.02], roll: 0.07 * w * 0.6 + 0.05 * mix(-1, 1, a), yaw: 0.12 * mix(-1, 1, a), hyaw: -0.06 * w, head: { roll: 0.08 * mix(-1, 1, a) + 0.03 * p, yaw: 0.14 * mix(-1, 1, a), pitch: -0.03 + 0.04 * p } };
  }, face: (_t, b) => face(4, b) },
  /** He plays the dhol that is not there, and means it. */
  dhol: { dur: BEAT * 8, into: 0.4, free: true, dance: true, pose: (_t, _B, _e, b) => {
    const q = b - Math.floor(b), hR = bump(-0.24, 0.24, q) + bump(0.76, 1.24, q), hL = bump(0.26, 0.74, q), k = sin(PI * b), stick = (s: number, hit: number): Hand => { const h = { ...shift(M.cuff, 0.92 - 0.42 * hit, -0.2 - 0.24 * hit + 0.42 * (1 - hit), 0.02), d: [-0.75, 0.5 - 0.75 * hit, 0.45] as Hand["d"], n: [-0.2, -0.7, -0.5] as Hand["n"], c: [0.72, 0, 0.5] as Hand["c"] }; return s > 0 ? h : mirror(h); }, step = (side: number, l: number): FootPart => ({ a: [side * 0.52, 0.4 + 0.22 * l, 0.05 + 0.1 * l], yaw: side * 0.36, pitch: -0.3 * l, toe: 0.2 * l });
    return { L: stick(-1, hL), R: stick(1, hR), hip: [0.1 * k, -0.12 + 0.05 * cos(4 * PI * b), 0], che: [0.05 * k, -0.08 + 0.04 * cos(4 * PI * b), -0.05], lean: -0.07, roll: 0.07 * k, yaw: 0.12 * (hL - hR) * 0.6, fL: step(-1, max(0, k)), fR: step(1, max(0, -k)), head: { pitch: -0.06 + 0.1 * hR, roll: 0.1 * k, yaw: 0.08 * k } };
  }, face: (_t, b) => face(4.5, b, { squint: 0.65 }) },
  /** The snake dance no baraat goes without: a cobra's hood on one hand, knees that sink and a body that follows. */
  nagin: { dur: BEAT * 12, into: 0.55, free: true, dance: true, flip: true, pose: (_t, _B, _e, b) => {
    const w = (PI * b) / 2, s = sin(w), low = 0.36 - 0.28 * cos((PI * b) / 4), peck = max(0, sin(PI * b)) ** 3, hood = shift(M.up, -0.42 + 0.26 * s, -0.5 + 0.1 * cos(2 * w), 0.5 + 0.2 * peck, { p: [0.5, -1, 0.1], d: [0.35 * sin(w - 0.5), 0.12 - 0.3 * peck, 1], n: [0, -1, 0.16], c: [0.13, 0, 0] });
    return { R: hood, L: mirror(shift(M.heart, -0.32 - 0.1 * s, -0.02, 0.24, { d: [-1, 0.12, 0.1], n: [0, 0.9, -0.4], c: [0.2, 0.1, 0] })), hip: [0.2 * sin(w - 0.7), -low - 0.05, 0], che: [0.12 * s, -low * 0.92, 0.05], roll: 0.1 * sin(w - 0.35), hyaw: 0.12 * sin(w - 0.9), yaw: 0.2 * s, lean: 0.03 + 0.05 * peck, fL: { a: [-0.66, 0.4, 0.02], yaw: -0.5 }, fR: { a: [0.66, 0.4 + 0.05 * peck, 0.12], yaw: 0.5, pitch: 0.2 * peck }, head: { yaw: 0.24 * sin(w + 0.35), roll: 0.12 * sin(w - 0.2), pitch: 0.02 + 0.1 * peck } };
  }, face: (_t, b) => ({ smile: 0.9, open: 2 + 2.6 * max(0, sin(PI * b)) ** 3, squint: 0.7, brow: 5 * max(0, sin(PI * b)), gaze: 4 * sin((PI * b) / 2 + 0.35) }) },
  /** Arms wide, eyes nearly closed, turning with the music. */
  jhoom: { dur: BEAT * 8, into: 0.6, free: true, dance: true, flip: true, pose: (_t, _B, _e, b) => {
    const S = sideStep(b, 0.6, true), w = (PI * b) / 4, s = sin(2 * w), wing = (k: number) => shift(M.out, -0.1, 0.1 + 0.34 * k * s, 0.05, { d: [0.55, 0.85 + 0.2 * k * s, 0.15 + 0.3 * sin(PI * b + k)] });
    return { ...S, L: mirror(wing(-1)), R: wing(1), hip: [S.x, S.dip, 0], che: [S.x * 0.8, S.dip * 0.8, -0.05], roll: 0.1 * s, turn: 0.42 * sin(w), lean: -0.07, head: { pitch: -0.13, roll: 0.12 * sin(2 * w - 0.4), yaw: -0.1 * s } };
  }, face: (_t, b) => { const shut = ss(-0.2, 0.5, sin((PI * b) / 4 + 1)); return { smile: 1.1, open: 2.4, blinkL: shut, blinkR: shut, brow: 4 }; } },
  /** Shoulders that cannot keep still, leaning in and out again. */
  shimmy: { dur: BEAT * 8, into: 0.4, free: true, dance: true, pose: (_t, _B, e, b) => {
    const sh = sin(4 * PI * b), slow = sin((PI * b) / 4), h = (k: number) => shift(M.front, 0.12, 0.06 * sh * k + 0.12 * slow, 0, { d: [0.25, 0.75 + 0.15 * sh * k, 0.6] }), S = sideStep(b, 0.3, true);
    return { ...S, L: mirror(h(-1)), R: h(1), hip: [S.x, S.dip - 0.1 * max(0, slow), 0], che: [S.x, S.dip * 0.8 - 0.08 * max(0, slow), 0.08 * slow], lean: 0.11 * slow, roll: 0.055 * sh, yaw: 0.14 * e + 0.13 * sh, hyaw: 0.1 * e, head: { roll: -0.03 * sh + 0.05 * e, yaw: 0.12 * e, pitch: -0.05 * slow } };
  }, face: (_t, b) => face(3, b, { near: 0.8, squint: 0.6 }) },
  /** One arm to the sky and then the other, bouncing in the knees. */
  punjabi: { dur: BEAT * 8, into: 0.4, free: true, dance: true, pose: (_t, _B, _e, b) => {
    const k = snap(sin(PI * b)), p = 0.5 + 0.5 * cos(2 * PI * b), arm = (u: number) => blend(shift(M.front, 0.16, -0.18, -0.15, { c: [0.8, 0, 0], d: [-0.1, 0.8, 0.5] }), shift(M.up, 0.02, 0.16, 0, { c: [0.62, 0, 0.7], d: [0.05, 1, 0.08] }), u), foot = (side: number, l: number): FootPart => ({ a: [side * 0.5, 0.4 + 0.3 * l, 0.05 + 0.2 * l], yaw: side * 0.34, pitch: -0.35 * l, toe: 0 });
    return { L: mirror(arm(0.5 - 0.5 * k)), R: arm(0.5 + 0.5 * k), y: 0.05 * (1 - p), hip: [0.13 * k, -0.06 - 0.13 * p, 0], che: [-0.02 * k, -0.04 - 0.1 * p, 0], roll: -0.07 * k, hyaw: 0.08 * k, yaw: -0.13 * k, fL: foot(-1, max(0, k) * (1 - p)), fR: foot(1, max(0, -k) * (1 - p)), head: { roll: 0.09 * k, yaw: 0.12 * k, pitch: -0.07 + 0.05 * p } };
  }, face: (_t, b) => face(4.6, b) },
  /** A clap on every beat and a heel out to the side. */
  heels: { dur: BEAT * 8, into: 0.4, free: true, dance: true, pose: (_t, _B, _e, b) => {
    const i = Math.floor(b), f = b - i, side = i % 2 ? 1 : -1, k = sin(PI * clamp(f / 0.94)) ** 0.7, foot = (s: number): FootPart => (s === side ? { a: [s * (0.44 + 0.34 * k), 0.4 + 0.08 * k, 0.05 + 0.5 * k], yaw: s * (0.3 + 0.3 * k), pitch: 0.5 * k } : { a: [s * 0.42, 0.4, 0.05], yaw: s * 0.26 });
    return { ...claps(M.namaste, b, 0.46, -0.16 * side * k, 0.16, 0.06), fL: foot(-1), fR: foot(1), y: 0, hip: [-0.17 * side * k, -0.05 - 0.09 * k, -0.05 * k], che: [-0.08 * side * k, -0.04 - 0.07 * k, 0], roll: 0.09 * side * k, yaw: -0.15 * side * k, lean: -0.03, head: { roll: 0.09 * side * k, yaw: 0.14 * side * k, pitch: 0.02 + 0.05 * k } };
  }, face: (_t, b) => face(3.8, b) },
  /** Once around on the ball of the foot, and a grin about it. */
  spin: { dur: 2.7, into: 0.35, free: true, flip: true, pose: (t) => {
    const u = clamp((t - 0.42) / 1.15), turn = 2 * PI * (u < 1 ? u - (0.6 * sin(2 * PI * u)) / (2 * PI) : 0), wind = -0.5 * ss(0.05, 0.36, t) * (1 - ss(0.36, 0.7, t)), go = bump(0.36, 1.66, t), end = ss(1.45, 1.75, t) * (1 - ss(2.35, 2.7, t)), h = blend(blend(M.hang, M.heart, 0.7 * go), shift(M.out, -0.05, -0.1, 0.1), Math.max(end, 0.55 * bump(0.05, 0.6, t)));
    return { turn: turn + wind, y: 0.04 * go, L: mirror(h), R: h, hip: [0.05 * end, -0.14 * bump(0.02, 0.55, t) - 0.16 * bump(1.45, 2.1, t) - 0.02, 0], che: [0, -0.1 * bump(0.02, 0.55, t) - 0.12 * bump(1.45, 2.1, t), 0.04 * end], lean: 0.05 * end, ...patter(t, go, true, 3.4), head: { yaw: 0.45 * bump(1.0, 1.65, t) - 0.4 * bump(0.4, 0.9, t), roll: 0.08 * end, pitch: -0.05 * end } };
  }, face: (t) => ({ smile: 1.2, open: 3 + 3.5 * ss(1.4, 1.8, t), squint: 0.45, brow: 5 * ss(1.4, 1.8, t) }) },
  // ── hers ──
  /** Ghoomar: small steps in a slow circle, one arm curved overhead, one low, a stoop on every second beat. */
  ghoomar: { dur: BEAT * 11, into: 0.6, free: true, dance: true, flip: true, pose: (t, _B, _e, b) => {
    const T = BEAT * 11, u = clamp((t - 0.35) / (T - 0.95)), turn = 2 * PI * ss(0, 1, u) * 0.35 + 2 * PI * u * 0.65, p = sin(PI * b), stoop = max(0, sin(PI * b)) ** 1.4, a = ss(0.42, 0.58, u), wr = sin(PI * b * 2), hi = shift(F.up, -0.18, 0.02 + 0.06 * p, 0.16, { d: [-0.72 + 0.3 * wr, 0.8, 0.2 + 0.25 * wr] }), low = shift(F.side, -0.18, -0.55 - 0.05 * p, 0.2, { d: [0.7, -0.25 + 0.3 * wr, 0.45] }), on1 = t < 0.35 ? 0 : 1;
    return { turn: on1 ? turn : 0, L: mirror(blend(low, hi, a)), R: blend(hi, low, a), hip: [0.07 * sin((PI * b) / 2), -0.05 - 0.13 * stoop, 0], che: [0.05 * sin((PI * b) / 2), -0.03 - 0.13 * stoop, 0.05 * stoop], lean: 0.02 + 0.08 * stoop, roll: 0.09 * mix(-1, 1, a) * -1 * (0.6 + 0.4 * stoop), yaw: 0.1 * sin((PI * b) / 2), ...patter(t, 0.8, false, 1 / BEAT), head: { roll: 0.1 * mix(1, -1, a), pitch: 0.02 + 0.05 * stoop, yaw: 0.16 * mix(1, -1, a) } };
  }, face: () => ({ smile: 1, squint: 0.25, open: 1.6, brow: 2.4 }) },
  /** Fingers that snap at one shoulder and then the other. */
  chutki: { dur: BEAT * 8, into: 0.4, free: true, dance: true, pose: (_t, _B, _e, b) => {
    const S = sideStep(b, 0.42, false), k = snap(sin((PI * b) / 2 + 0.4)), q = 0.5 + 0.5 * cos(2 * PI * b), h = (s: number) => shift(F.front, 0.24 + 0.12 * k * s, 0.62 + 0.3 * k * s + 0.08 * q, -0.24, { d: [0.1 + 0.3 * k * s, 1, 0.25], c: [0.34, 0.15, 0.25 + 0.7 * q] });
    return { ...S, L: mirror(h(-1)), R: h(1), hip: [S.x - 0.12 * k, S.dip, 0], che: [S.x * 0.9 + 0.04 * k, S.dip * 0.7 + 0.03 * q, 0], roll: 0.09 * k, hyaw: -0.12 * k, yaw: 0.2 * k, head: { roll: 0.12 * k, yaw: 0.16 * k, pitch: -0.02 + 0.05 * q } };
  }, face: (_t, b) => face(2.6, b) },
  /** Her answer to his shoulders. */
  herShimmy: { dur: BEAT * 8, into: 0.4, free: true, dance: true, pose: (_t, _B, e, b) => {
    const sh = sin(4 * PI * b), slow = sin((PI * b) / 4), S = sideStep(b, 0.26, false), h = (k: number) => shift(F.side, -0.25, -0.2 + 0.1 * sh * k, 0.25, { d: [0.8, 0.35 + 0.3 * sh * k, 0.4] });
    return { ...S, L: mirror(h(-1)), R: h(1), hip: [S.x - 0.08 * slow, S.dip, 0], che: [S.x, S.dip * 0.7, -0.05 - 0.05 * slow], lean: -0.05 - 0.05 * slow, roll: 0.05 * sh, yaw: 0.12 * e + 0.12 * sh, hyaw: 0.1 * e, head: { roll: 0.08 * e - 0.02 * sh, yaw: 0.14 * e, pitch: 0.02 } };
  }, face: (_t, b) => face(2.6, b, { near: 0.75, squint: 0.55 }) },
  /** Wrists cross in front of her and open like a flower, and her eyes follow her hand. */
  mudra: { dur: BEAT * 8, into: 0.6, free: true, dance: true, flip: true, pose: (_t, _B, _e, b) => {
    const w = (PI * b) / 4, o = 0.5 - 0.5 * cos(2 * w), wr = sin(2 * w + 0.7), near = (s: number) => shift(F.namaste, 0.04 + 0.05 * s, 0.2, 0.22, { d: [-0.55, 0.85, 0.15], n: [-0.4, 0, 0.9], c: [0.12, 0.7, 0.9] }), far = shift(F.out, 0, 0.35 * wr, 0.1, { d: [0.6 + 0.3 * wr, 0.8, 0.2], c: [0.12, 0.75, 0.9] }), high = shift(F.up, -0.05, 0, 0.1, { d: [-0.4 + 0.5 * wr, 1, 0.2] });
    return { L: mirror(blend(near(-1), far, o)), R: blend(near(1), high, o), hip: [-0.13 * o, -0.04 - 0.06 * (1 - o), 0], che: [0.04 * o, -0.03 + 0.02 * o, 0], roll: 0.09 * o, hyaw: -0.12 * o, yaw: 0.2 * o - 0.05, fR: { a: [0.24 + 0.2 * o, 0.4 + 0.03 * o, 0.05 + 0.26 * o], yaw: 0.5, pitch: -0.3 * o, toe: 0.3 * o }, head: { yaw: 0.22 * o, roll: -0.06 + 0.13 * o, pitch: 0.05 - 0.1 * o } };
  }, face: (_t, b) => { const o = 0.5 - 0.5 * cos((PI * b) / 2); return { smile: 1, gaze: 5 * o, look: 1.5 - 3 * o, brow: 3.5 * o, squint: 0.2 }; } },
  /** She takes her skirt in both hands and swings it. */
  swish: { dur: BEAT * 8, into: 0.5, free: true, dance: true, pose: (_t, _B, _e, b) => {
    const w = (PI * b) / 2, s = sin(w), S = sideStep(b, 0.46, false), h = (k: number) => shift(F.skirt, 0.24 + 0.16 * s * k, 0.2 + 0.2 * max(0, s * k), 0.12 * s * k, { d: [0.6, -0.75, 0.2] });
    return { ...S, L: mirror(h(-1)), R: h(1), hip: [S.x + 0.1 * s, S.dip, 0], che: [S.x * 0.85, S.dip * 0.7, 0], roll: -0.05 * s, hyaw: 0.36 * sin(w - 0.2), yaw: 0.26 * sin(w - 0.55), head: { roll: 0.1 * sin(w - 0.8), yaw: -0.14 * s, pitch: 0.02 } };
  }, face: (_t, b) => face(2.2, b, { squint: 0.3 }) },
  /** Hips to one side twice, to the other twice, hands in the air. */
  jhatka: { dur: BEAT * 8, into: 0.4, free: true, dance: true, flip: true, pose: (_t, _B, _e, b) => {
    const side = mix(-1, 1, swap(b, 2)), k = max(0, sin(2 * PI * b - 0.6)) ** 0.8, wr = sin(2 * PI * b), h = (s: number) => shift(F.up, -0.05 + 0.1 * side * s, -0.1 + 0.05 * wr, 0.05, { d: [-0.3 + 0.45 * wr * s, 1, 0.25] }), foot = (s: number): FootPart => { const l = s === (side > 0 ? 1 : -1) ? abs(side) : 0; return { a: [s * (0.26 + 0.16 * l), 0.4 + 0.06 * l * k, 0.05 + 0.18 * l], yaw: s * 0.4, pitch: -0.3 * l, toe: 0.3 * l }; };
    return { L: mirror(h(-1)), R: h(1), hip: [side * (0.13 + 0.2 * k), -0.06 - 0.04 * k, 0], che: [-0.05 * side, -0.03, 0], roll: 0.07 * side + 0.06 * side * k, hyaw: 0.12 * side * k, yaw: -0.14 * side, fL: foot(-1), fR: foot(1), head: { roll: -0.09 * side, yaw: 0.14 * side, pitch: 0.02 } };
  }, face: (_t, b) => face(3, b) },
  /** Bangles up at her cheeks, chiming. */
  bangles: { dur: 3, into: 0.5, free: true, pose: (t) => { const j = sin(t * 19) * bump(0.4, 2.5, t), s = sin(t * 2.6), h = (k: number) => shift(F.front, 0.34, 0.72 + 0.05 * s * k, -0.18, { d: [0.1 + 0.22 * j * k, 1, 0.12], n: [-0.7, 0, 0.7], c: [0.14, 0.4, 0.3] }); return { L: mirror(h(-1)), R: h(1), hip: [0.09 * s, -0.04, 0], che: [0.02 * s, -0.01, 0], roll: -0.05 * s, hyaw: 0.1 * s, yaw: 0.1 * s, head: { roll: 0.12 * s, yaw: 0.14 * s, pitch: 0.03 } }; }, face: (t) => ({ smile: 1.1, open: 2, gaze: 4 * sin(t * 2.6), brow: 3, squint: 0.3 }) },
  /** With her hands full: along with the drum, the plate or bowl swinging a little behind. */
  carry: { dur: BEAT * 8, into: 0.5, dance: true, pose: (_t, B, _e, b) => {
    const S = sideStep(b, 0.42, false), w = (PI * b) / 2, s = sin(w), x = S.x * 0.9 + 0.05 * sin(w - 0.6), y = S.dip * 0.6 + 0.03, m = (h: Hand): { w: Hand["w"] } => ({ w: [h.w[0] + x, h.w[1] + y, h.w[2]] });
    return { ...S, prop: [B.prop[0] + x, B.prop[1] + y, B.prop[2]], L: m(B.L), R: m(B.R), hip: [S.x + 0.07 * s, S.dip, 0], che: [S.x * 0.85, S.dip * 0.6, 0], roll: 0.05 * s, hyaw: 0.14 * s, yaw: 0.1 * s, head: { roll: 0.1 * sin(w - 0.4), yaw: 0.1 * s, pitch: 0.03 } };
  }, face: (_t, b) => face(1.6, b, { squint: 0.3 }) },
  /** A slow round with her hands full, so everybody sees what she brings. */
  carryRound: { dur: 4.6, into: 0.5, flip: true, pose: (t, B) => { const u = clamp((t - 0.3) / 3.7), go = bump(0.3, 4, t); return { turn: 2 * PI * (u < 1 ? ss(0, 1, u) * 0.5 + u * 0.5 : 0), prop: B.prop, ...patter(t, 0.9 * go, false, 2.3), hip: [0.04 * sin(t * 3.4), -0.04 - 0.03 * go, 0], roll: 0.04 * sin(t * 3.4), head: { roll: 0.07 * sin(t * 1.7), pitch: 0.03, yaw: 0.2 * bump(2.6, 4.1, t) } }; }, face: () => ({ smile: 1, squint: 0.2, open: 1.4 }) },
} satisfies Record<string, Act>;
