import { blend, bump, F, hand, mirror, shift, ss, type Act } from "./kit";
/** Komal, sitting with Avyukt on her lap. One arm is always round him; whatever else she does, she does with the other. */
const { sin } = Math;
const UNDER = hand([0.86, 4.02, 1.5], [1, -0.5, -0.4], [-0.95, -0.12, 0.3], [-0.3, 0.75, -0.6], [0.3, 0.12, 0]), ROUND = hand([0.5, 4.3, 1.74], [1, -0.4, -0.3], [-0.94, -0.16, 0.18], [0.1, 0.1, -1], [0.26, 0.12, 0]);
const hold = (dy = 0) => ({ L: mirror(shift(ROUND, 0, dy, 0)), R: shift(UNDER, 0, dy, 0) });
export const CRADLE = {
  /** Side to side, the way one rocks a baby without thinking about it. */
  herRestRock: { dur: 7, into: 0.9, hold: true, pose: (t) => { const s = sin(t * 1.35); return { ...hold(0.02 * sin(t * 2.7)), che: [0.09 * s, -0.01, 0.02], roll: 0.05 * s, yaw: 0.07 * s, head: { yaw: -0.1 * s, roll: 0.05 * s, pitch: 0.04 } }; }, face: () => ({ smile: 0.45 }) },
  /** Looks down at him, and cannot stop looking. */
  herAdore: { dur: 4.6, into: 0.8, hold: true, pose: (t) => { const k = ss(0.1, 0.9, t) * (1 - ss(3.7, 4.6, t)), s = sin(t * 1.5); return { ...hold(), che: [0.04 * s, -0.03 * k, 0.05 * k], roll: 0.03 * s, lean: 0.05 * k, head: { pitch: 0.24 * k, yaw: 0.08 * k, roll: 0.12 * k + 0.03 * s } }; }, face: (t) => ({ smile: 0.95, look: 4 * bump(0.3, 4.2, t), squint: 0.25 }) },
  /** Up and down on her knee: he likes that best. */
  herBounce: { dur: 3.6, into: 0.5, pose: (t, _B, _e, b) => { const k = ss(0.1, 0.5, t) * (1 - ss(3, 3.6, t)), h = Math.abs(sin(Math.PI * b)) * k; return { ...hold(0.12 * h), che: [0, 0.1 * h, 0.02], hip: [0, 0.05 * h, 0], head: { pitch: 0.13 * k - 0.05 * h, roll: 0.07 * sin(Math.PI * b) * k, yaw: 0.06 * k } }; }, face: (t) => ({ smile: 1, open: 9 * bump(0.5, 2.9, t), squint: 0.35, brow: 3 * bump(0.3, 2, t) }) },
  /** Look, there they are! A wave to the guest with the free hand. */
  herWaveBoth: { dur: 3.4, into: 0.55, pose: (t) => { const k = ss(0, 0.5, t) * (1 - ss(2.6, 3.4, t)), w = sin(t * 9.5) * k; return { ...hold(), R: blend(UNDER, shift(F.wave, 0.06 * w, -0.35, 0.3, { d: [0.12 + 0.3 * w, 1, 0.12] }), k), che: [-0.04 * k, 0.01, 0.02], roll: -0.04 * k, head: { roll: -0.07 * k, pitch: -0.02 } }; }, face: (t) => ({ smile: 1, open: 5 * bump(0.4, 1.6, t), brow: 4 * bump(0.1, 1.2, t) }) },
  /** Turns a little, so that his father can see him laugh. */
  herShowBoth: { dur: 4, into: 0.7, hold: true, pose: (t, _B, e) => { const k = ss(0.1, 0.8, t) * (1 - ss(3.2, 4, t)); return { ...hold(0.03 * sin(t * 3)), yaw: 0.2 * e * k, che: [0.08 * e * k, -0.01, 0.02], roll: 0.04 * e * k, head: { yaw: 0.3 * e * k, roll: 0.07 * e * k, pitch: 0.03 } }; }, face: (t) => ({ smile: 0.9, near: 0.8, open: 3 * bump(1, 2.4, t) }) },
  /** A finger for him to look at, up and down and round. */
  herPlay: { dur: 4.4, into: 0.6, pose: (t) => { const k = ss(0.1, 0.6, t) * (1 - ss(3.6, 4.4, t)), c = sin(t * 4.2), d = Math.cos(t * 4.2); return { ...hold(), R: blend(UNDER, shift(F.say, -0.12 + 0.12 * c, 0.02 + 0.1 * d, 0.62, { d: [-0.35, 0.75, 0.3], n: [-0.4, 0, -0.9], c: [0.6, 0.12, 0] }), k), head: { pitch: 0.17 * k, yaw: 0.12 * k, roll: 0.06 * c * k } }; }, face: (t) => ({ smile: 1, open: 6 * bump(0.8, 3.4, t), look: 2.5, brow: 3 * bump(0.4, 1.4, t) }) },
} satisfies Record<string, Act>;
