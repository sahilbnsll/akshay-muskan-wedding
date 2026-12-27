import { blend, bump, F, mirror, patter, shift, ss, type Act, type Patch } from "./kit";
/** Komal, on her feet with Avyukt on her hip, cheek to cheek. One arm never lets go of him; whatever else she does, she does with the other. */
const { sin, cos, PI, abs } = Math;
const { cuddle: SEAT, round: ROUND } = F;
const hold = (dy = 0) => ({ L: mirror(shift(SEAT, 0, dy, 0)), R: shift(ROUND, 0, dy, 0) });
/** Her hip goes out under his weight and her head leans to his; from there she sways, the way everybody does who carries a baby. */
const rock = (t: number, k = 1, pace = 1.35): Patch => { const s = sin(t * pace); return { hip: [-0.07 + 0.08 * s * k, -0.035 - 0.012 * abs(cos(t * pace)) * k, 0], che: [0.05 + 0.04 * s * k, -0.01, -0.03], roll: 0.05 + 0.035 * s * k, hyaw: 0.05 * s * k, yaw: -0.24 + 0.05 * s * k }; };
/** Her cheek against his. */
const cheek = (t: number) => ({ roll: 0.16 + 0.025 * sin(t * 1.35), yaw: 0.1, pitch: 0.02 });
export const CRADLE = {
  /** Side to side, without thinking about it. */
  herRestRock: { dur: 7, into: 0.9, hold: true, pose: (t) => ({ ...rock(t), ...hold(0.02 * sin(t * 2.7)), head: cheek(t) }), face: () => ({ smile: 0.6 }) },
  /** Looks at him, and cannot stop looking. */
  herAdore: { dur: 4.6, into: 0.8, hold: true, pose: (t) => { const k = ss(0.1, 0.9, t) * (1 - ss(3.7, 4.6, t)), c = cheek(t); return { ...rock(t, 0.7, 1.5), ...hold(), head: { pitch: 0.06 * k, yaw: c.yaw - 0.36 * k, roll: c.roll + 0.03 * k } }; }, face: (t) => ({ smile: 0.95, gaze: -4 * bump(0.3, 4.3, t), squint: 0.25 }) },
  /** Little steps on the spot, up and down with him: he likes that best. */
  herBounce: { dur: 3.6, into: 0.5, pose: (t, _B, _e, b) => { const k = ss(0.1, 0.5, t) * (1 - ss(3, 3.6, t)), h = abs(sin(PI * b)) * k, s = sin(PI * b) * k, c = cheek(t); return { ...rock(t, 0.3), ...hold(0.08 * h), ...patter(t, 0.6 * k, false, 2), hip: [-0.07 + 0.07 * s, -0.07 * k + 0.07 * h, 0], che: [0.05 + 0.03 * s, 0.05 * h, 0], head: { ...c, roll: c.roll + 0.05 * s, yaw: c.yaw - 0.12 * k } }; }, face: (t) => ({ smile: 1, open: 9 * bump(0.5, 2.9, t), squint: 0.35, brow: 3 * bump(0.3, 2, t) }) },
  /** Look, there they are! A wave to the guest with the free hand. */
  herWaveBoth: { dur: 3.4, into: 0.55, pose: (t) => { const k = ss(0, 0.5, t) * (1 - ss(2.6, 3.4, t)), w = sin(t * 9.5) * k; return { ...rock(t, 0.6), ...hold(), R: blend(ROUND, shift(F.wave, -0.12 + 0.06 * w, -1.05, 0.3, { p: [0.4, -1, -0.15], d: [0.12 + 0.3 * w, 1, 0.12] }), k), head: cheek(t) }; }, face: (t) => ({ smile: 1, open: 5 * bump(0.4, 1.6, t), brow: 4 * bump(0.1, 1.2, t) }) },
  /** Turns a little, so that his father can see him laugh. */
  herShowBoth: { dur: 4, into: 0.7, hold: true, pose: (t, _B, e) => { const k = ss(0.1, 0.8, t) * (1 - ss(3.2, 4, t)), c = cheek(t); return { ...rock(t, 0.5), ...hold(0.03 * sin(t * 3)), hyaw: 0.14 * e * k, yaw: -0.24 + 0.24 * e * k, head: { yaw: c.yaw + 0.2 * e * k, roll: c.roll, pitch: 0.03 } }; }, face: (t) => ({ smile: 0.9, near: 0.8, open: 3 * bump(1, 2.4, t) }) },
  /** A finger for him to look at, up and down and round. */
  herPlay: { dur: 4.4, into: 0.6, pose: (t) => { const k = ss(0.1, 0.6, t) * (1 - ss(3.6, 4.4, t)), c = sin(t * 4.2), d = cos(t * 4.2), q = cheek(t); return { ...rock(t, 0.5), ...hold(), R: blend(ROUND, shift(F.say, -0.95 + 0.08 * c, 0.42 + 0.1 * d, 0.5, { d: [-0.55, 0.7, 0.2], n: [-0.4, 0, -0.9], c: [0.6, 0.12, 0] }), k), head: { pitch: 0.05 * k, yaw: q.yaw - 0.26 * k, roll: q.roll - 0.05 * c * k } }; }, face: (t) => ({ smile: 1, open: 6 * bump(0.8, 3.4, t), gaze: -3 * bump(0.3, 4, t), brow: 3 * bump(0.4, 1.4, t) }) },
  /** Round and round slowly, one hand out, as if he were asking for the dance. */
  herDanceBoth: { dur: 6, into: 0.6, dance: true, pose: (t, _B, _e, b) => { const k = ss(0.1, 0.7, t) * (1 - ss(5.2, 6, t)), s = sin(PI * b * 0.5) * k, q = cheek(t); return { ...rock(t, 0.2), ...hold(0.04 * abs(s)), R: blend(ROUND, shift(F.wave, 0.22, -0.55 + 0.08 * s, 0.1, { d: [0.55, 0.75, 0.2] }), k), ...patter(t, 0.5 * k, false, 1.7), turn: 0.34 * sin(t * 1.05) * k, hip: [-0.07 + 0.09 * s, -0.06 * k, 0], roll: 0.05 + 0.04 * s, head: { roll: q.roll + 0.05 * s, pitch: 0.03 * k, yaw: q.yaw - 0.1 * k } }; }, face: (t) => ({ smile: 1, open: 5 * bump(1, 4.6, t), squint: 0.3 }) },
} satisfies Record<string, Act>;
