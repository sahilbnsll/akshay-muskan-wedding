import { blend, bump, F, mirror, patter, shift, ss, type Act, type Patch } from "./kit";
/** Komal, on her feet with Avyukt on her arm. That arm never lets go of him; whatever else she does, she does with the other. */
const { sin, cos, PI, abs } = Math;
/** The arm right round his tummy, and the hand under his other side. */
const { cuddle: SEAT, round: ROUND } = F;
const hold = (dy = 0) => ({ L: mirror(shift(SEAT, 0, dy, 0)), R: shift(ROUND, 0, dy, 0) });
/** From one foot to the other and back, the way everybody stands who carries a baby. */
const rock = (t: number, k = 1, pace = 1.35): Patch => { const s = sin(t * pace); return { hip: [0.1 * s * k, -0.035 - 0.012 * abs(cos(t * pace)) * k, 0], che: [0.05 * s * k, -0.01, -0.03], roll: 0.045 * s * k, hyaw: 0.05 * s * k, yaw: 0.07 * s * k }; };
export const CRADLE = {
  /** Side to side, without thinking about it. */
  herRestRock: { dur: 7, into: 0.9, hold: true, pose: (t) => { const s = sin(t * 1.35); return { ...rock(t), ...hold(0.02 * sin(t * 2.7)), head: { yaw: -0.1 * s, roll: 0.05 * s, pitch: 0.04 } }; }, face: () => ({ smile: 0.45 }) },
  /** Looks down at him, and cannot stop looking. */
  herAdore: { dur: 4.6, into: 0.8, hold: true, pose: (t) => { const k = ss(0.1, 0.9, t) * (1 - ss(3.7, 4.6, t)), s = sin(t * 1.5); return { ...rock(t, 0.7, 1.5), ...hold(), lean: 0.03 * k, head: { pitch: 0.22 * k, yaw: -0.12 * k, roll: -0.12 * k + 0.03 * s } }; }, face: (t) => ({ smile: 0.95, look: 4 * bump(0.3, 4.2, t), squint: 0.25 }) },
  /** Little steps on the spot, up and down with him: he likes that best. */
  herBounce: { dur: 3.6, into: 0.5, pose: (t, _B, _e, b) => { const k = ss(0.1, 0.5, t) * (1 - ss(3, 3.6, t)), h = abs(sin(PI * b)) * k, s = sin(PI * b) * k; return { ...hold(0.1 * h), ...patter(t, 0.6 * k, false, 2), hip: [0.08 * s, -0.07 * k + 0.07 * h, 0], che: [0.03 * s, 0.05 * h, 0], roll: 0.04 * s, head: { pitch: 0.12 * k - 0.05 * h, roll: 0.07 * s, yaw: -0.08 * k } }; }, face: (t) => ({ smile: 1, open: 9 * bump(0.5, 2.9, t), squint: 0.35, brow: 3 * bump(0.3, 2, t) }) },
  /** Look, there they are! A wave to the guest with the free hand. */
  herWaveBoth: { dur: 3.4, into: 0.55, pose: (t) => { const k = ss(0, 0.5, t) * (1 - ss(2.6, 3.4, t)), w = sin(t * 9.5) * k; return { ...rock(t, 0.6), ...hold(), R: blend(ROUND, shift(F.wave, 0.06 * w, -0.1, 0.2, { d: [0.12 + 0.3 * w, 1, 0.12] }), k), head: { roll: -0.07 * k, pitch: -0.02 } }; }, face: (t) => ({ smile: 1, open: 5 * bump(0.4, 1.6, t), brow: 4 * bump(0.1, 1.2, t) }) },
  /** Turns a little, so that his father can see him laugh. */
  herShowBoth: { dur: 4, into: 0.7, hold: true, pose: (t, _B, e) => { const k = ss(0.1, 0.8, t) * (1 - ss(3.2, 4, t)); return { ...hold(0.03 * sin(t * 3)), hip: [0.08 * e * k, -0.035, 0], che: [0.05 * e * k, -0.01, 0], hyaw: 0.18 * e * k, yaw: 0.34 * e * k, roll: 0.04 * e * k, head: { yaw: 0.22 * e * k, roll: 0.07 * e * k, pitch: 0.03 } }; }, face: (t) => ({ smile: 0.9, near: 0.8, open: 3 * bump(1, 2.4, t) }) },
  /** A finger for him to look at, up and down and round. */
  herPlay: { dur: 4.4, into: 0.6, pose: (t) => { const k = ss(0.1, 0.6, t) * (1 - ss(3.6, 4.4, t)), c = sin(t * 4.2), d = cos(t * 4.2); return { ...rock(t, 0.5), ...hold(), R: blend(ROUND, shift(F.say, 0.36 + 0.1 * c, 0.02 + 0.1 * d, 0.5, { d: [-0.35, 0.75, 0.3], n: [-0.4, 0, -0.9], c: [0.6, 0.12, 0] }), k), head: { pitch: 0.17 * k, yaw: -0.06 * k, roll: -0.06 * c * k } }; }, face: (t) => ({ smile: 1, open: 6 * bump(0.8, 3.4, t), look: 2.5, brow: 3 * bump(0.4, 1.4, t) }) },
  /** Round and round slowly, one hand out, as if he were asking for the dance. */
  herDanceBoth: { dur: 6, into: 0.6, dance: true, pose: (t, _B, _e, b) => { const k = ss(0.1, 0.7, t) * (1 - ss(5.2, 6, t)), s = sin(PI * b * 0.5) * k; return { ...hold(0.04 * abs(s)), R: blend(ROUND, shift(F.wave, 0.22, -0.55 + 0.08 * s, 0.1, { d: [0.55, 0.75, 0.2] }), k), ...patter(t, 0.5 * k, false, 1.7), turn: 0.42 * sin(t * 1.05) * k, hip: [0.11 * s, -0.06 * k, 0], che: [0.04 * s, 0, -0.02], roll: 0.05 * s, head: { roll: -0.09 * s, pitch: 0.05 * k, yaw: -0.1 * k } }; }, face: (t) => ({ smile: 1, open: 5 * bump(1, 4.6, t), squint: 0.3 }) },
} satisfies Record<string, Act>;
