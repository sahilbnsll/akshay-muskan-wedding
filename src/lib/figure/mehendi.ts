import { hand, M, F, mirror, ss, type Act, type Patch } from "./kit";
import { inverse, point, trunk, turn, type Hand, type M34, type Pose, type V3 } from "./rig";
/**
 * They draw the mehendi on each other. One gives a hand, palm up and turned a little to the guest; the other holds it from below
 * and draws on it with a henna cone. Both hands have to meet, so everything here is measured over the floor between them, not from
 * the body: x runs from one towards the other, and halfway is HALF.
 */
const { sin, cos } = Math, HALF = 1.7;
/** The middle of the open palm, seen from the one who draws. */
const PALM: V3 = [HALF - 0.12, 4.74, 1.3];
type Spot = { w: V3; d: V3; n: V3; p: V3; c: V3 };
/** A hand given in the room, in the words of a chest that leans and turns. */
const from = (T: M34, s: Spot): Hand => { const I = inverse(T); return hand(point(I, s.w), turn(I, s.p), turn(I, s.d), turn(I, s.n), s.c); };
/** Everything is written for a partner on the viewer's right. */
function toward(e: number, body: Patch, near: Spot, far: Spot | Hand): Patch {
  const x = (v: V3): V3 => [v[0] * e, v[1], v[2]], side = (s: Spot): Spot => ({ w: x(s.w), d: x(s.d), n: x(s.n), p: x(s.p), c: s.c });
  const b: Patch = { ...body, hip: x(body.hip as V3), che: x(body.che as V3), roll: (body.roll ?? 0) * e, hyaw: (body.hyaw ?? 0) * e, yaw: (body.yaw ?? 0) * e }, T = trunk(b as Pose, 1), a = from(T, side(near)), o = "free" in far ? (e > 0 ? mirror(far) : far) : from(T, side(far));
  return e > 0 ? { ...b, R: a, L: o } : { ...b, L: a, R: o };
}
/** Where the tip of the cone is on the palm: small rounds that grow, then along the fingers. */
const stroke = (t: number): V3 => { const r = 0.03 + 0.10 * ss(0.8, 4.6, t), a = t * 5.2; return [-r * cos(a) - 0.16 * ss(3.6, 5.6, t), r * 0.55 * sin(a), r * 0.6 * sin(a)]; };
const LONG = 6.4;

const paints = (g: boolean): Act => ({
  dur: LONG, into: 0.95, hold: true, free: true,
  pose: (t, _B, e) => {
    const s = stroke(t), stop = ss(LONG - 1.1, LONG - 0.4, t), y = g ? 0 : 0.04, breath = 0.012 * sin(t * 1.7);
    return { ...toward(e, { hip: [g ? 0.12 : 0.2, -0.05, 0.02], che: [g ? 0.26 : 0.4, -0.06 + breath, 0.08], lean: 0.12, roll: 0.05, hyaw: 0.34, yaw: g ? 0.6 : 0.66 },
      { w: [PALM[0] - 0.52, PALM[1] - 0.36, PALM[2] - 0.16], d: [0.95, 0.16, 0.2], n: [-0.1, 1, 0.12], p: [-0.2, -1, -0.3], c: [0.3, 0.2, 0.15] },
      { w: [PALM[0] - 0.50 + s[0], PALM[1] + 0.62 + s[1] + y + 0.28 * stop, PALM[2] + 0.30 + s[2]], d: [0.66, -0.7, -0.12], n: [0.3, -0.35, -0.9], p: [-0.7, -0.7, 0.2], c: [0.42, 0.05, 0.95] }),
      head: { yaw: 0.34 * e, pitch: 0.26 - 0.2 * stop, roll: 0.10 * e + 0.02 * sin(t * 1.3) } };
  },
  face: (t) => ({ near: 0.55, smile: 0.55 + 0.55 * ss(LONG - 1.2, LONG - 0.5, t), squint: 0.3, blush: 0.4, brow: 1.5 }),
});
const gives = (g: boolean): Act => ({
  dur: LONG, into: 0.95, hold: true, free: true,
  pose: (t, _B, e) => {
    const tickle = 0.018 * sin(t * 21) * ss(2.5, 2.8, t) * (1 - ss(3.4, 3.8, t)), look = ss(1.6, 2.4, t) * (1 - ss(3.9, 4.6, t));
    return { ...toward(e, { hip: [0.08, -0.04, 0], che: [0.2, -0.03 + tickle, 0.02], lean: 0.04, roll: 0.02 + tickle, hyaw: 0.18, yaw: 0.34 },
      // seen from here the palm lies on this side of the middle
      { w: [2 * HALF - PALM[0] - 0.40, PALM[1] - 0.02 + tickle, PALM[2] - 0.12], d: [0.94, 0.06, 0.26], n: [-0.06, 0.60, 0.80], p: [-0.1, -1, -0.25], c: [0.05, 0.36, 0] }, g ? M.hang : F.skirt),
      head: { yaw: 0.30 * e, pitch: 0.17 * (1 - look), roll: 0.09 * e - 0.06 * e * look } };
  },
  face: (t) => ({ near: 0.6 + 0.4 * ss(1.6, 2.4, t), smile: 0.95 + 0.25 * ss(2.5, 2.9, t) * (1 - ss(3.6, 4.2, t)), open: 1.6 * ss(2.5, 2.9, t) * (1 - ss(3.6, 4.2, t)), squint: 0.4, blush: 0.75 }),
});
export const MEHENDI = { paintsHers: paints(true), herGivesHand: gives(false), givesHand: gives(true), herPaints: paints(false) } satisfies Record<string, Act>;
export const PAINT_SECONDS = LONG;
