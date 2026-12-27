import { BEAT } from "../beat";
import type { Look, Who } from "../looks";
import type { Face } from "./head";
import type { Foot, Hand, Pose, V3 } from "./rig";
/**
 * The words every movement is written in: hands, feet, weight, jumps and time. A movement knows where the body is at any moment, so it can be
 * drawn as often as the screen can show it. Units are 100 pixels of the original artwork; L is the hand on the viewer's
 * left. Yaw and roll are positive towards the viewer's right.
 */
export type Body = Pose & { /** How high off the floor. */ y: number; /** The whole figure turning on its feet. */ turn: number };
export type HandPart = Partial<Hand>; export type FootPart = Partial<Foot>;
export type Patch = Partial<Omit<Body, "L" | "R" | "fL" | "fR" | "head">> & { L?: HandPart; R?: HandPart; fL?: FootPart; fR?: FootPart; head?: Partial<Pose["head"]> };
export type Feeling = Partial<Face> & { /** 0 looks at the guest, 1 at the partner. */ near?: number };
/** t: seconds since it began. e: which side the partner is on. */
export type Act = { /** Seconds before something else may follow. */ dur: number; /** Seconds to go into it. */ into?: number; /** b: beats of the drum so far, the same for everybody, so whoever dances is always in time. */ pose: (t: number, B: Body, e: number, b: number) => Patch; face?: (t: number, b: number) => Feeling; /** Needs both hands free. */ free?: boolean; /** Goes with the drum, so it is never played faster or slower. */ dance?: boolean; /** May be done to the other side just as well. */ flip?: boolean; /** Can be held for as long as it feels right. */ hold?: boolean };

const { sin, cos, PI, max, min } = Math;
export const ss = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, clamp = (x: number, a = 0, b = 1) => min(b, max(a, x)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const bump = (a: number, b: number, x: number) => (x <= a || x >= b ? 0 : sin(((x - a) / (b - a)) * PI)), mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const hand = (w: V3, p: V3, d: V3, n: V3, c: V3): Hand => ({ w, p, d, n, c, free: 0 }), mirror = (h: Hand): Hand => ({ w: [-h.w[0], h.w[1], h.w[2]], p: [-h.p[0], h.p[1], h.p[2]], d: [-h.d[0], h.d[1], h.d[2]], n: [-h.n[0], h.n[1], h.n[2]], c: h.c, free: h.free });
export const blend = (a: Hand, b: Hand, t: number): Hand => ({ w: mix3(a.w, b.w, t), p: mix3(a.p, b.p, t), d: mix3(a.d, b.d, t), n: mix3(a.n, b.n, t), c: mix3(a.c, b.c, t), free: 0 }), shift = (h: Hand, x: number, y: number, z: number, more: HandPart = {}): Hand => ({ ...h, w: [h.w[0] + x, h.w[1] + y, h.w[2] + z], ...more });
/** Hands on the viewer's right. */
export const M = {
  hang: hand([1.25, 3.93, 0.2], [0.5, 0, -1], [0.05, -1, 0.16], [-1, 0, 0.3], [0.38, 0.12, 0.05]), pocket: hand([1.06, 4.02, 0.42], [1, 0, -0.7], [-0.35, -1, 0.1], [-0.6, 0.1, -0.6], [0.5, 0, 0]),
  namaste: hand([0.135, 5.02, 0.98], [1, -0.45, 0.1], [-0.05, 1, 0.12], [-1, 0, 0], [0, 0, 0]), welcome: hand([1.86, 4.78, 0.9], [0.4, -1, -0.3], [0.72, 0.18, 0.55], [-0.28, 0.86, 0.45], [0.08, 0.35, 0]), wave: hand([1.92, 6.98, 0.55], [0.8, -0.9, 0.1], [0.14, 1, 0.04], [0, -0.04, 1], [0.03, 0.6, 0]),
  up: hand([1.96, 7.32, 0.5], [1, -0.4, 0], [-0.1, 1, 0.12], [-0.2, 0, 1], [0.1, 0.5, 0.9]), out: hand([2.5, 6.5, 0.4], [0.2, -1, -0.1], [0.55, 0.85, 0.15], [-0.2, 0.2, 1], [0.12, 0.6, 0]), heart: hand([-0.12, 5.12, 0.86], [1, -0.5, 0.1], [-1, 0.25, 0.1], [0, 0.05, -1], [0.1, 0.1, 0]),
  offer: hand([0.75, 4.78, 1.32], [0.8, -0.8, -0.2], [-0.1, 0.12, 1], [-0.1, 1, -0.1], [0.12, 0.2, 0]), reach: hand([1.86, 4.7, 1.0], [0.5, -1, -0.2], [0.85, 0.02, 0.5], [0.1, 1, 0.1], [0.12, 0.2, 0]), knee: hand([1.22, 3.72, 0.92], [1, 0.3, -0.2], [0.04, -0.42, 0.9], [0, -1, -0.5], [0.25, 0.25, 0]),
  cuff: hand([0.34, 4.66, 0.98], [1, -0.4, -0.1], [-0.9, 0.05, 0.3], [0, -0.3, -1], [0.35, 0.1, 0.7]), say: hand([1.12, 4.86, 1.05], [0.9, -0.9, -0.3], [0.25, 0.4, 0.9], [-0.5, 0.85, 0], [0.18, 0.3, 0]), chin: hand([0.32, 5.7, 0.92], [0.9, -1, 0.1], [-0.4, 0.95, 0], [-0.3, 0, -1], [0.5, 0, 0.2]),
  hip: hand([1.02, 4.32, 0.36], [1, 0.2, -0.35], [-0.6, -0.7, 0.3], [-0.7, 0.4, -0.3], [0.34, 0.2, 0]), clasp: hand([0.24, 4.28, 0.98], [1, 0.1, -0.35], [-0.9, -0.4, 0.15], [0, 0.2, -1], [0.3, 0, 0]), mouth: hand([0.34, 5.98, 1.18], [1, -0.9, 0.2], [-0.7, 0.7, -0.1], [0, 0, -1], [0.22, 0.05, 0]), cheek: hand([0.76, 6.12, 1.0], [1, -0.8, 0.1], [0.05, 1, -0.1], [-0.75, 0.1, -0.7], [0.2, 0.1, 0]),
  brow: hand([0.68, 6.8, 1.1], [1, -0.6, 0.1], [-0.92, 0.36, -0.05], [0, -0.2, -1], [0.15, 0, 0]), lapel: hand([0.56, 5.3, 0.84], [1, -0.6, -0.2], [-0.3, 0.9, 0.1], [0, -0.1, -1], [0.62, 0, 0.7]), front: hand([1.06, 5.12, 1.24], [0.9, -0.9, -0.2], [0.1, 0.7, 0.7], [-0.2, 0.7, -0.6], [0.2, 0.35, 0]),
};
export const F = {
  // a baby on her hip: one arm round him with the hand under his legs, and the other hand meeting it from the front
  cuddle: hand([1.6, 4.58, 0.98], [1, -0.4, -0.5], [-0.96, 0.16, 0.22], [0.05, 0.3, -0.95], [0.2, 0.16, 0]), round: hand([-0.72, 4.5, 1.3], [1, -0.75, -0.15], [-0.99, 0.02, -0.04], [0, 0.35, -0.95], [0.2, 0.14, 0]),
  hang: hand([1.02, 4.06, 0.42], [0.7, 0, -1], [0.3, -1, 0.2], [-0.8, 0, 0.5], [0.3, 0.2, 0.25]), skirt: hand([1.08, 3.95, 0.5], [0.8, 0, -1], [0.45, -0.9, 0.15], [-0.7, -0.2, 0.4], [0.5, 0.1, 0.8]), clasp: hand([0.28, 4.5, 0.86], [1, -0.2, -0.25], [-1, -0.22, 0.16], [0, 0.2, -1], [0.28, 0, 0]),
  namaste: hand([0.112, 4.9, 0.8], [1, -0.4, 0], [-0.05, 1, 0.1], [-1, 0, 0], [0, 0, 0]), welcome: hand([1.4, 4.56, 0.82], [0.5, -1, -0.4], [0.7, 0.05, 0.6], [-0.2, 0.9, 0.4], [0.1, 0.35, 0.1]), wave: hand([1.62, 6.55, 0.7], [0.8, -0.9, 0], [0.18, 1, 0.05], [0, -0.04, 1], [0.04, 0.6, 0]),
  up: hand([1.46, 7.05, 0.6], [1, -0.6, -0.1], [-0.2, 1, 0.15], [-0.1, 0.1, 1], [0.12, 0.7, 1]), side: hand([1.85, 5.3, 0.5], [0.3, -1, -0.2], [0.95, 0.35, 0.15], [-0.25, 0.4, 0.9], [0.1, 0.6, 0.8]), hip: hand([0.74, 4.36, 0.34], [1, 0.2, -0.15], [-0.6, -0.7, 0.25], [-0.7, 0.4, -0.3], [0.3, 0.2, 0]),
  thali: hand([0.6, 4.56, 0.98], [1, -0.5, -0.4], [-0.42, 0.16, 0.7], [-0.55, 0.85, 0.05], [0.32, 0.1, 0]), bowl: hand([0.42, 4.2, 1.0], [1, -0.3, -0.3], [-0.55, 0.1, 0.75], [-0.8, 0.6, 0.1], [0.4, 0.1, 0]), palms: hand([0.62, 4.72, 1.12], [0.9, -0.8, -0.2], [0.12, 1, 0.12], [0, -0.1, 1], [0.03, 0.35, 0]),
  offer: hand([0.5, 4.5, 1.3], [0.9, -0.8, -0.2], [-0.1, 0.12, 1], [-0.1, 1, -0.1], [0.12, 0.2, 0]), reach: hand([1.46, 4.62, 1.0], [0.5, -1, -0.2], [0.85, -0.05, 0.5], [0.1, -1, 0.1], [0.14, 0.15, 0]), lap: hand([0.34, 4.0, 1.1], [1, 0.1, -0.2], [-0.9, -0.1, 0.35], [0, -0.9, -0.3], [0.25, 0, 0]),
  cheek: hand([0.70, 6.08, 0.86], [1, -0.7, 0.1], [0.1, 1, -0.15], [-0.75, 0.1, -0.7], [0.18, 0.1, 0]), hair: hand([1.04, 6.46, 0.46], [1, -0.7, 0.1], [-0.35, 0.9, -0.2], [-0.8, -0.1, -0.3], [0.3, 0.1, 0.6]), mouth: hand([0.28, 6.0, 1.04], [1, -0.8, 0.2], [-0.75, 0.65, -0.1], [0, 0, -1], [0.22, 0.05, 0]), say: hand([0.9, 4.72, 1.0], [0.9, -0.9, -0.3], [0.3, 0.45, 0.85], [-0.5, 0.85, 0], [0.16, 0.35, 0.2]),
  heart: hand([-0.06, 5.02, 0.78], [1, -0.5, 0.1], [-1, 0.28, 0.1], [0, 0.05, -1], [0.1, 0.1, 0]), brow: hand([0.56, 6.62, 1.06], [1, -0.6, 0.1], [-0.92, 0.36, -0.05], [0, -0.2, -1], [0.15, 0, 0]), front: hand([0.82, 5.0, 1.12], [0.9, -0.9, -0.2], [0.1, 0.75, 0.65], [-0.2, 0.6, -0.7], [0.18, 0.4, 0]), out: hand([1.95, 5.9, 0.4], [0.3, -1, -0.1], [0.75, 0.6, 0.15], [-0.2, 0.2, 1], [0.1, 0.65, 0.5]),
};
export const both = (h: Hand) => ({ L: mirror(h), R: h }), /** The hand on the partner's side (1) or on the other (-1), given for the viewer's right. */ on = (e: number, h: Hand): Patch => (e > 0 ? { R: h } : { L: mirror(h) });
export const pair = (e: number, near: Hand, far: Hand): Patch => ({ ...on(e, near), ...on(-e, far) });
const FEET: Record<Who, { fL: Foot; fR: Foot }> = { groom: { fL: { a: [-0.44, 0.4, 0.05], yaw: -0.3, pitch: 0, toe: 0 }, fR: { a: [0.44, 0.4, 0.05], yaw: 0.3, pitch: 0, toe: 0 } }, bride: { fL: { a: [-0.24, 0.4, 0.05], yaw: -0.3, pitch: 0, toe: 0 }, fR: { a: [0.24, 0.4, 0.05], yaw: 0.3, pitch: 0, toe: 0 } } };
export const seated = (look: Look) => look.endsWith("-sit"), ceremony = (look: Look) => look.replace("-sit", "") as Look;
/** Both her hands are busy: the aarti plate, or the bowl of turmeric. */
export const carries = (look: Look, who: Who) => who === "bride" && (look === "lagan" || look === "komal" || ceremony(look) === "haldi");

/** How somebody stands (or sits) in an outfit when nothing in particular is going on. */
export function base(look: Look, who: Who): Body {
  const g = who === "groom", sit = seated(look), L = ceremony(look), h = !g && L === "lagan" ? F.thali : !g && L === "haldi" ? F.bowl : L === "phera" && sit ? (g ? M : F).namaste : sit ? (g ? M.knee : F.lap) : g ? M.hang : F.clasp;
  return { hip: [0, -0.02, 0], che: [0, -0.02, 0], lean: 0, roll: 0, hyaw: 0, yaw: 0, ...(L === "komal" ? { L: mirror(F.cuddle), R: F.round } : both(h)), fL: { ...FEET[who].fL }, fR: { ...FEET[who].fR }, head: { yaw: 0, pitch: 0, roll: 0 }, prop: !g && L === "lagan" ? [0, 4.86, 1.3] : [0, 4.22, 1.42], y: 0, turn: 0 };
}
export function wear(B: Body, p: Patch): Body { const o = { ...B } as Body; for (const k in p) if ((p as Record<string, unknown>)[k] !== undefined) (o as Record<string, unknown>)[k] = (p as Record<string, unknown>)[k]; for (const k of ["L", "R", "fL", "fR", "head"] as const) (o as Record<string, unknown>)[k] = p[k] ? { ...B[k], ...p[k] } : B[k]; return o; }

/** Standing on one leg more than the other, the way people do. s: which leg, -1 or 1. */
export const lean = (B: Body, s: number, g: boolean): Patch => ({ hip: [0.1 * s, -0.045, 0], che: [0.03 * s, -0.04, 0.01], roll: -0.032 * s, hyaw: 0.05 * s, yaw: -0.03 * s, [s < 0 ? "fR" : "fL"]: { a: [(s < 0 ? 1 : -1) * (g ? 0.58 : 0.33), 0.4, 0.24], yaw: (s < 0 ? 1 : -1) * 0.46 }, head: { roll: 0.025 * s } });
export const jump = (t: number, a: number, h: number): Patch => { // gather, spring, fly, land, settle
  const fly = 0.46, u = (t - a) / fly, air = u > 0 && u < 1 ? 4 * u * (1 - u) : 0, low = -0.34 * ss(a - 0.34, a - 0.1, t) * (1 - ss(a - 0.1, a + 0.02, t)) - 0.3 * bump(a + fly - 0.03, a + fly + 0.36, t) * (1 - 0.5 * ss(a + fly, a + fly + 0.36, t)); const tuck = air * 0.55, toe = -0.75 * ss(a - 0.08, a + 0.05, t) * (1 - ss(a + fly - 0.08, a + fly, t));
  return { y: h * air, hip: [0, low - 0.02, low * -0.12], che: [0, low * 0.95 - 0.02, -low * 0.25], lean: -low * 0.5, fL: { a: [-0.46, 0.4 + tuck * 0.5 - toe * 0.16, 0.05 - tuck * 0.5], pitch: toe, toe: air ? 0 : -toe }, fR: { a: [0.46, 0.4 + tuck * 0.8 - toe * 0.16, 0.05 - tuck * 0.75], pitch: toe, toe: air ? 0 : -toe } }; };


/** Step and close to one side, step and close back: four beats, with the knees giving on every one. */
export const sideStep = (b: number, far: number, g: boolean) => {
  const q = b - 4 * Math.floor(b / 4), w = g ? 0.44 : 0.24, s = (k: number) => clamp((q - k) / 0.64), m = (k: number) => ss(0, 1, s(k)), up = (k: number) => sin(PI * s(k)), foot = (side: number, p: number, l: number): FootPart => ({ a: [side * w + far * (p - 0.5), 0.4 + 0.15 * l, 0.05 + 0.07 * l], yaw: side * 0.32, pitch: -0.42 * l, toe: 0.42 * l });
  return { x: far * (m(0) - m(2) - 0.5), dip: -0.06 - 0.05 * cos(2 * PI * b), fL: foot(-1, m(1) - m(2), up(1) + up(2)), fR: foot(1, m(0) - m(3), up(0) + up(3)) };
};
/** Small steps on the spot, for whoever turns: one foot after the other, never sliding. pace: steps a second. */
export const patter = (t: number, k: number, g: boolean, pace = 2.4): Patch => { const w = g ? 0.36 : 0.2, s = sin(PI * pace * t), f = (side: number, l: number): FootPart => ({ a: [side * w, 0.4 + 0.15 * k * l, 0.05], yaw: side * 0.26, pitch: -0.42 * k * l, toe: 0.42 * k * l }); return { fL: f(-1, max(0, s)), fR: f(1, max(0, -s)) }; };
/** 1 for some beats, 0 for as many, and quick but soft in between. */
export const swap = (b: number, n: number, early = 0.25) => ss(-0.32, 0.32, sin((PI * (b + early)) / n));
/** Both hands meet on every beat: how far apart they are now, and where. */
export const claps = (h: Hand, b: number, wide: number, x = 0, y = 0, z = 0): Patch => { const c = (0.5 - 0.5 * cos(2 * PI * b)) ** 0.8, p = shift(h, 0.03 + wide * c, y, z, { d: [-0.05 + 0.32 * c, 1, 0.18], c: [0.05, 0.22, 0] }), l = mirror(p); return { L: { ...l, w: [l.w[0] + x, l.w[1], l.w[2]] }, R: { ...p, w: [p.w[0] + x, p.w[1], p.w[2]] } }; };
/** The same movement seen in a mirror. */
export function flipped(p: Patch): Patch {
  const x = (v?: V3): V3 | undefined => v && [-v[0], v[1], v[2]], h = (a?: HandPart): HandPart | undefined => a && { ...a, ...(a.w && { w: x(a.w) }), ...(a.p && { p: x(a.p) }), ...(a.d && { d: x(a.d) }), ...(a.n && { n: x(a.n) }) }, f = (a?: FootPart): FootPart | undefined => a && { ...a, ...(a.a && { a: x(a.a) }), ...(a.yaw !== undefined && { yaw: -a.yaw }) }, no = (n?: number) => (n === undefined ? undefined : -n);
  return { ...p, hip: x(p.hip), che: x(p.che), roll: no(p.roll), hyaw: no(p.hyaw), yaw: no(p.yaw), turn: no(p.turn), prop: x(p.prop), L: h(p.R), R: h(p.L), fL: f(p.fR), fR: f(p.fL), head: p.head && { ...p.head, ...(p.head.yaw !== undefined && { yaw: -p.head.yaw }), ...(p.head.roll !== undefined && { roll: -p.head.roll }) } };
}
