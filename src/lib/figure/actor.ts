import type { Look, Who } from "../looks";
import { RING } from "./body";
import { leadOf, walk, type Path, type Spot } from "./gait";
import { calmFace, type Face } from "./head";
import { ACTS, base, carries, clamp, mix, partOf, seated, ss, wear, type Act, type ActName, type Body, type Feeling, type Patch } from "./moves";
import { build, move, point, spinX, spinY, spinZ, times, turn, type Built, type M34, type Rest, type V3 } from "./rig";
/** What each scene asks of them. */
export type Mood = "idle" | "glance" | "celebrate" | "walk" | "greet" | "wave" | "welcome" | "act" | "talk";
/** A walk somebody else is in charge of: a scroll position or a circle around the fire. */
export type Trip = { path: Path; /** How far the feet have come, from -lead to S + lead. */ q: number; /** The scene's own camera: how far away, how steep, and how far to the side it stands from them. */ from?: { far: number; tilt: number; x: number }; /** Somewhere to look while walking: a turn of the head. */ look?: (s: number) => number };
/**
 * One of them, alive: decides what to do, goes from one movement into the next with a little anticipation, lets hands,
 * head, hair and cloth follow in their own time, breathes, blinks and looks around.
 */
const { sin, cos, PI, max, min, abs, exp, random } = Math;

const flat = (b: Body, o: Float64Array) => { let i = 0; const v = (a: readonly number[]) => { for (const x of a) o[i++] = x; }; v(b.hip); v(b.che); o[i++] = b.lean; o[i++] = b.roll; o[i++] = b.hyaw; o[i++] = b.yaw; for (const h of [b.L, b.R]) { v(h.w); v(h.p); v(h.d); v(h.n); v(h.c); } for (const f of [b.fL, b.fR]) { v(f.a); o[i++] = f.yaw; o[i++] = f.pitch; o[i++] = f.toe; } o[i++] = b.head.yaw; o[i++] = b.head.pitch; o[i++] = b.head.roll; v(b.prop); o[i++] = b.y; return o; };
const full = (o: Float64Array): Body => { let i = 0; const v = (): V3 => [o[i++], o[i++], o[i++]], hip = v(), che = v(), lean = o[i++], roll = o[i++], hyaw = o[i++], yaw = o[i++], h = () => ({ w: v(), p: v(), d: v(), n: v(), c: v(), free: 0 }), L = h(), R = h(), f = () => ({ a: v(), yaw: o[i++], pitch: o[i++], toe: o[i++] }), fL = f(), fR = f(), head = { yaw: o[i++], pitch: o[i++], roll: o[i++] }, prop = v(); return { hip, che, lean, roll, hyaw, yaw, L, R, fL, fR, head, prop, y: o[i++], turn: 0 }; };
const AT = { L: 10, R: 25, fL: 40, fR: 46, head: 52, prop: 55, y: 58 }, N = 59;
/** How quickly each part follows (turns a second) and how much it overshoots. Feet are exact. */
const SOFT = Array.from({ length: N }, (_, i): [number, number] | null => (i < 6 ? [6, 0.92] : i < 10 ? [4.6, 0.8] : i < 40 ? ((i - 10) % 15 < 3 ? [5.2, 0.74] : (i - 10) % 15 < 12 ? [4.4, 0.66] : [5, 0.9]) : i >= AT.head && i < AT.prop ? [3.4, 0.72] : null));
/** Goes a little the other way first, and a little too far at the end. */
const swing = (u: number) => ss(0, 1, u) - 0.055 * sin(2 * PI * u) * (1 - u * 0.4);

type Doing = { name: ActName | "walk"; t: number; /** It has already gone past its end and waits. */ e: number };
export type Actor = {
  who: Who; look: Look; now: Doing; was: { pose: Float64Array; turn: number } | null; fade: number; into: number; x: Float64Array; v: Float64Array; out: Float64Array; turn: number;
  mood: Mood; since: number; chain: number; next: number; last: ActName | null; side: number; seed: number; face: Face; near: number; blink: number; wink: number; dart: [number, number]; dartAt: number;
  hem: Float64Array; hemV: Float64Array; hair: Float64Array; hairV: Float64Array; fresh: boolean; ground: [number, number]; path: Path | null; steps: number;
};
export const actor = (look: Look, who: Who, t: number): Actor => { const x = flat(base(look, who), new Float64Array(N)); return { who, look, now: { name: "rest", t: 0, e: 0 }, was: null, fade: 1, into: 0.6, x, v: new Float64Array(N), out: x.slice(), turn: 0, mood: "idle", since: t, chain: 0, next: t + (who === "bride" ? 1.6 : 3.4) + random() * 2, last: null, side: random() < 0.5 ? -1 : 1, seed: who === "bride" ? 1.7 : 4.1, face: calmFace(), near: 0, blink: t + 1 + random() * 2, wink: 0, dart: [0, 0], dartAt: t, hem: new Float64Array(RING * 3), hemV: new Float64Array(RING * 3), hair: new Float64Array(3), hairV: new Float64Array(3), fresh: true, ground: [0, 0], path: null, steps: 0 }; };

/** Leaves what they are doing for something else, from exactly where they are. */
function go(a: Actor, name: ActName | "walk", into: number) { a.was = { pose: a.out.slice(), turn: a.turn }; a.fade = 0; a.into = into; a.now = { name, t: 0, e: 0 }; if (name !== "walk" && !name.startsWith("rest")) a.last = name; }
const pick = (list: ActName[], not: ActName | null) => { const some = list.filter((n) => n !== not); return (some.length ? some : list)[Math.floor(random() * (some.length || list.length))]; };

/** Chooses what comes next, from the mood of the scene. */
function direct(a: Actor, mood: Mood, t: number, walking: boolean) {
  const part = partOf(a.look, a.who), act = a.now.name === "walk" ? null : (ACTS[a.now.name] as Act), rest = a.now.name.startsWith("rest"), sit = seated(a.look), changed = mood !== a.mood; if (changed) { a.mood = mood; a.since = t; a.chain = 0; }
  if (walking) { if (a.now.name !== "walk") go(a, "walk", 0.34); return; } const idle = (): ActName => (sit ? "rest" : (a.side = -a.side) > 0 ? "restR" : "restL"); if (!act) { go(a, "rest", 0.5); return; }
  const done = a.now.t >= act.dur, play = (n: ActName) => go(a, n, (ACTS[n] as Act).into ?? 0.5), loops = mood === "celebrate" || mood === "act" || mood === "talk";
  if (changed && a.now.name !== "twirl" && a.now.name !== "cheer" && a.now.name !== "hop") {
    const first: Partial<Record<Mood, ActName>> = { greet: part.greet, wave: part.wave, welcome: part.welcome, celebrate: part.party[0], act: part.act[0], talk: part.talk[0], glance: pick(part.near, a.last) }; const n = first[mood]; if (n) { a.chain = 1; if (n !== a.now.name) play(n); return; } if (!rest) { a.next = t + 2 + random() * 3; play(idle()); } return;
  }
  if (!done) { if (rest && t > a.next && a.now.t > 1.2) { a.next = t + 5 + random() * 4; play(mood === "glance" ? pick(part.near, a.last) : pick(part.own, a.last)); } return; }
  if (loops) { const list = mood === "celebrate" ? part.party : mood === "act" ? part.act : part.talk, n = list[a.chain++ % list.length]; if (n === a.now.name) a.now.t = 0; else play(n); return; }
  if (!rest) { a.next = t + 2.4 + random() * 3.6; play(idle()); } else { a.now.t = 0; if (random() < 0.8) play(idle()); }
}

const A = new Float64Array(N), Q = new Float64Array(N);
export type Look3 = { mood: Mood; dir: 1 | -1; haldi: number; pointer: number; trip: Trip | null; tilt: number };
export type Seen = { built: Built; head: M34; chest: M34; hem: Float32Array; sway: V3; face: Face; at: V3; spot: Spot };
const HEM = new Float32Array(RING * 3);

/** Moves them on by dt seconds and says where every bone, thread and eyelash is now. */
export function live(a: Actor, rest: Rest, o: Look3, t: number, dt: number): Seen {
  const g = a.who === "groom", busy = carries(a.look, a.who), sit = seated(a.look), e = o.dir, trip = sit ? null : o.trip;
  direct(a, o.mood, t, !sit && (!!trip || o.mood === "walk"));
  a.now.t += dt; const B = base(a.look, a.who); let P: Patch, feel: Feeling = {}, spot: Spot = { x: 0, z: 0, h: 0 }, turnBy = 0;
  if (a.now.name === "walk") {
    let path = trip?.path, q = trip?.q ?? 0; if (!path) { a.steps += dt * (g ? 2.7 : 2.6); path = { S: 1e5, at: (s) => ({ x: 0, z: s, h: 0 }) }; q = a.steps + 30; } // walking on the spot, where a scene has no path
    const st = walk(a.who, path, q, busy); P = st.patch; spot = trip ? st.spot : { x: 0, z: 0, h: 0 }; feel = { smile: 0.5, squint: 0.1 };
    if (trip?.look) { const y = trip.look(q) * st.go; P.head = { ...P.head, yaw: (P.head?.yaw ?? 0) + y }; P.yaw = (P.yaw ?? 0) + y * 0.18; }
  } else { const act = ACTS[a.now.name] as Act; P = act.pose(a.now.t, B, e); feel = act.face?.(a.now.t) ?? {}; turnBy = P.turn ?? 0; if (busy && act.free) P = { ...P, L: undefined, R: undefined }; if (sit) P = { ...P, fL: undefined, fR: undefined, hip: P.hip && [P.hip[0] * 0.3, 0, 0], hyaw: (P.hyaw ?? 0) * 0.2, y: 0 }; }
  flat(wear(B, P), A);

  // out of the last movement and into this one
  if (a.fade < 1) { a.fade = min(1, a.fade + dt / a.into); const k = swing(a.fade), f = ss(0, 1, a.fade), W = a.was!; for (let i = 0; i < N; i++) A[i] = mix(W.pose[i], A[i], i >= AT.fL && i < AT.head ? f : i >= AT.prop ? f : k);
    for (const [i, s] of [[AT.fL, 0], [AT.fR, 1]] as const) { const d = Math.hypot(W.pose[i] - A[i], W.pose[i + 2] - A[i + 2]); if (a.now.name !== "walk") A[i + 1] += min(0.2, d * 0.8) * sin(PI * clamp(a.fade * 1.6 - s * 0.6)); }
    for (const i of [AT.L, AT.R]) { const d = Math.hypot(W.pose[i] - A[i], W.pose[i + 1] - A[i + 1]); A[i + 2] += min(0.28, d * 0.2) * sin(PI * f); } // hands travel in an arc, not through the body
    let from = W.turn; from -= 2 * PI * Math.round((from - turnBy) / (2 * PI)); a.turn = mix(from, turnBy, f); if (a.fade >= 1) a.was = null;
  } else a.turn = turnBy;
  a.out.set(A);

  // always a little alive: breath, balance, a head that never holds perfectly still
  const s = a.seed, w = (f: number, p = 0) => sin(t * f + s + p), still = a.now.name === "walk" ? 0.35 : 1, br = w(1.75), tw = still * (w(0.61) * 0.6 + w(0.97, 2) * 0.4);
  Q.set(A); Q[3] += 0.012 * tw; Q[4] += 0.016 * br; Q[0] += 0.02 * tw * (sit ? 0 : 1); Q[6] -= 0.007 * br; Q[7] += 0.006 * tw; for (const i of [AT.L, AT.R]) { Q[i + 1] += 0.012 * br; Q[i + 2] += 0.012 * w(1.1, i); }

  // where they look: at the guest, at each other, or wherever something just happened
  if (t > a.dartAt) { a.dartAt = t + (random() < 0.3 ? 0.25 : 0.9 + random() * 2.4); a.dart = random() < 0.45 ? [0, 0] : [(random() - 0.5) * 7, (random() - 0.5) * 2.6]; }
  const wantNear = a.now.name === "walk" ? 0 : (feel.near ?? (o.mood === "glance" ? 0.85 : 0)); a.near += (wantNear - a.near) * (1 - exp(-dt * 4.2)); const own = 1 - clamp(abs(A[AT.head]) * 2.2);
  Q[AT.head] += 0.42 * e * a.near * own + o.pointer * 0.24 * (1 - a.near) + 0.035 * w(0.43) * still + a.dart[0] * 0.006; Q[AT.head + 1] += 0.018 * w(0.71, 1) + 0.01 * br; Q[AT.head + 2] += 0.02 * w(0.53, 3) * still + 0.05 * e * a.near * own;

  // like good actors they stay open to the guest: the body may turn aside, the face comes along only so far, unless they are walking away
  { const f = spot.h + a.turn + Q[8] + Q[9] + Q[AT.head], face = f - 2 * PI * Math.round(f / (2 * PI)), m = abs(face), lim = a.now.name === "walk" ? 0.58 : 0.44, k = (1 - ss(1.95, 2.75, m)) * (trip?.look ? 0.55 : 1); Q[AT.head] = clamp((Q[AT.head] - Math.sign(face) * (m - lim * Math.tanh(m / lim)) * k + 1.15) / 2.3) * 2.3 - 1.15; }

  // everything but the feet follows with its own weight
  if (a.fresh) { a.x.set(Q); a.v.fill(0); } const n = max(1, Math.ceil(dt / 0.009)), h = dt / n; for (let i = 0; i < N; i++) { const so = SOFT[i]; if (!so) { a.x[i] = Q[i]; continue; } const om = so[0] * 2 * PI; let x = a.x[i], v = a.v[i]; for (let k = 0; k < n; k++) { v += (om * om * (Q[i] - x) - 2 * so[1] * om * v) * h; x += v * h; } a.x[i] = x; a.v[i] = v; }
  if (busy) for (let k = 0; k < 3; k++) a.x[AT.prop + k] += (a.x[AT.L + k] - Q[AT.L + k] + a.x[AT.R + k] - Q[AT.R + k]) / 2; // what they carry stays in their hands

  const body = full(a.x), lift = a.x[AT.y], root = times(move(0, lift, 0), spinY(spot.h + a.turn)), built = build(rest, body, root);
  const hd = body.head, head = times(built.neck, times(spinY(hd.yaw), times(spinX(hd.pitch), spinZ(-hd.roll)))), chest = times(built.neck, times(spinY(hd.yaw * 0.25), times(spinX(hd.pitch * 0.2), spinZ(-hd.roll * 0.25))));

  // ── cloth: sixteen points of the hem hang from the waist and feel every step, turn and landing ──
  const same = !!trip && a.path === trip.path, gx = same ? spot.x - a.ground[0] : 0, gz = same ? spot.z - a.ground[1] : 0, jumped = abs(gx) + abs(gz) > 1.6, M = built.bones[0], R0 = g ? 0.86 : 2.0, Y0 = (g ? 1.95 : 0.46) - rest.seat, om = g ? 10.5 : 8.2, ze = g ? 0.42 : 0.3; if (!jumped) { for (let k = 0; k < RING; k++) { a.hem[k * 3] -= gx; a.hem[k * 3 + 2] -= gz; } a.hair[0] -= gx; a.hair[2] -= gz; } const legs = sit ? [] : [0, 1].flatMap((i) => { const own = (v: V3): V3 => { const d = [v[0] - M[3], v[1] - M[7], v[2] - M[11]]; return [M[0] * d[0] + M[4] * d[1] + M[8] * d[2], M[1] * d[0] + M[5] * d[1] + M[9] * d[2], M[2] * d[0] + M[6] * d[1] + M[10] * d[2]]; }, K = own(built.knees[i]), F = own(built.ankles[i]), k = clamp((K[1] - Y0) / max(0.05, K[1] - F[1])); return [[mix(K[0], F[0], k), mix(K[2], F[2], k)]]; });
  if (!sit) { const fresh = a.fresh; for (let k = 0; k < RING; k++) { const f = (k / RING) * 2 * PI, dir: V3 = [sin(f), 0, cos(f)], an = point(M, [dir[0] * R0, Y0, dir[2] * R0]), i = k * 3; if (fresh) { a.hem.set(an, i); a.hemV.fill(0, i, i + 3); }
      let push = 0; for (const [x, z] of legs) push = max(push, x * dir[0] + z * dir[2] + (g ? 0.36 : 0.3) - R0); if (push > 0) { const p = turn(M, [dir[0] * push, 0, dir[2] * push]); an[0] += p[0]; an[2] += p[2]; }
      for (let q = 0; q < n; q++) for (let c = 0; c < 3; c++) { const K = c === 1 ? om * 1.25 : om; a.hemV[i + c] += (K * K * (an[c] - a.hem[i + c]) - 2 * ze * K * a.hemV[i + c]) * h; a.hem[i + c] += a.hemV[i + c] * h; }
      const d = [a.hem[i] - an[0], a.hem[i + 1] - an[1], a.hem[i + 2] - an[2]], l = [M[0] * d[0] + M[4] * d[1] + M[8] * d[2], M[1] * d[0] + M[5] * d[1] + M[9] * d[2], M[2] * d[0] + M[6] * d[1] + M[10] * d[2]], out = l[0] * dir[0] + l[2] * dir[2], cap = g ? 0.55 : 1.15, m = Math.hypot(l[0], l[2]), q = m > 1e-4 ? (cap * Math.tanh(m / cap)) / m : 1; HEM[i] = l[0] * q + dir[0] * max(0, push); HEM[i + 1] = clamp(l[1], -0.12, 0.8) + (out > 0 ? (g ? 0.2 : 0.3) * out * min(1, out) : 0); HEM[i + 2] = l[2] * q + dir[2] * max(0, push); if (out < -0.35 * R0) { const z = -0.35 * R0 - out; HEM[i] += dir[0] * z; HEM[i + 2] += dir[2] * z; } }
    for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) { let p = HEM[(RING - 1) * 3 + c]; const f0 = HEM[c]; for (let k = 0; k < RING; k++) { const i = k * 3 + c, me = HEM[i], nx = k === RING - 1 ? f0 : HEM[i + 3]; HEM[i] = me * 0.5 + (p + nx) * 0.25; p = me; } } } else HEM.fill(0);
  // ── her hair follows her head a moment later ──
  { const tip = point(chest, [0, -1.2, -0.45]); if (a.fresh) { a.hair.set(tip); a.hairV.fill(0); } for (let q = 0; q < n; q++) for (let c = 0; c < 3; c++) { a.hairV[c] += (81 * (tip[c] - a.hair[c]) - 2 * 0.3 * 9 * a.hairV[c]) * h; a.hair[c] += a.hairV[c] * h; } }
  const tip = point(chest, [0, -1.2, -0.45]), sway: V3 = [0, 1, 2].map((c) => 0.32 * Math.tanh((a.hair[c] - tip[c]) / 0.32)) as V3; a.ground = [spot.x, spot.z]; a.path = trip?.path ?? null; a.fresh = false;

  // ── the face ──
  const talk = o.mood === "talk" ? max(0, w(17) * 0.5 + w(26.3, 1) * 0.35 + w(9.1, 2) * 0.4 + 0.1) * ss(-0.35, 0.25, w(1.35) + 0.4 * w(2.2, 1)) : 0, soft = 1 - exp(-dt * 7), F = a.face, to = (k: keyof Face, v: number, r = soft) => { F[k] += (v - F[k]) * r; };
  to("smile", feel.smile ?? 0.3 + 0.15 * w(0.4)); to("open", max(feel.open ?? 0, 0) + talk * 9.5, 1 - exp(-dt * 26)); to("squint", (feel.squint ?? 0) + 0.12 * a.near); to("brow", (feel.brow ?? 0) + 0.8 + 0.8 * w(0.9, 2) + (talk > 0.4 ? 2.2 : 0)); to("quirk", a.who === "groom" && w(0.19) > 0.93 ? 3 : 0, 1 - exp(-dt * 4)); to("blush", max(feel.blush ?? 0, 0.5 * a.near)); to("haldi", o.haldi, 1 - exp(-dt * 3));
  to("gaze", 6.2 * e * a.near + (feel.gaze ?? 0) + (o.pointer * 4 + a.dart[0] * 0.6) * (1 - a.near), 1 - exp(-dt * 20)); to("look", (feel.look ?? 0) + a.dart[1] * 0.6, 1 - exp(-dt * 16));
  if (t > a.blink + 0.2) { a.blink = t + (random() < 0.16 ? 0.28 : 1.7 + random() * 3.4); a.wink = g && a.near > 0.5 && random() < 0.2 ? 1 : 0; } const bl = (t - a.blink) / 0.2, lid = bl > 0 && bl < 1 ? sin(PI * bl ** 0.75) ** 0.7 : 0; F.blinkL = max(lid, feel.blinkL ?? 0); F.blinkR = max(a.wink ? 0 : lid, feel.blinkR ?? 0);
  return { built, head, chest, hem: HEM, sway, face: F, at: [root[3], 0, root[11]], spot };
}
export { leadOf };
export type { Path };
