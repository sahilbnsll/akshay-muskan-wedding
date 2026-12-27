import { beat, lite } from "../lite";
import { camera, draw, loadFigure, studio, type Figure, type Shot, type Studio } from "./body";
import { actor, live, pair, type Actor, type Pair } from "./actor";
import { drawChild } from "./child";
import { drawHead, headReady, loadHead, type Head } from "./head";
import { childOf, headOf, PAD, rigOf, type Look, type Who } from "../looks";
import { gsap, stage } from "../motion";
import { leaves } from "./knot";
import type { Puppet } from "../puppet";
/** Draws everyone on the page with one hidden WebGL canvas. Loaded only once the first of them is about to be seen. */
type Engine = { gl: WebGL2RenderingContext; el: HTMLCanvasElement; st: Studio };
let engine: Engine | null = null, last = 0, pace = 16.7, fine = 1, rest = 200, trial: { from: number; pace: number; down: boolean } | null = null; const small = innerWidth < 820 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3;
const figures = new Map<string, Figure | null>(), heads = new Map<string, Head | null>(); let everyone: Set<Puppet>;
const life = new WeakMap<Puppet, Actor>(), pairs = new WeakMap<Element, Pair>();
/** The other one, if both of them are in the same scene and on screen. */
const mateOf = (p: Puppet) => { if (p.scene) for (const q of everyone) if (q !== p && q.scene === p.scene && q.visible) return life.get(q) ?? null; return null; };
const pairOf = (p: Puppet) => { if (!p.scene) return undefined; let q = pairs.get(p.scene); if (!q) pairs.set(p.scene, (q = pair())); return q; };
/** How far the mehendi on somebody's hands has grown. */
const grown = new WeakMap<Puppet, number>();
const TILT = 0.1;
/** The very first drawing of an outfit takes a computer a moment. It is spent while the guest is reading, not while they scroll towards the ceremony. */
const fresh = new Set<Figure>(), ahead: [Look, Who][] = [["haldi-sit", "groom"], ["haldi-sit", "bride"]]; let wasY = 0, quiet = 0, round = 0;
function prepare(st: Studio, ms: number) {
  if (scrollY !== wasY || !stage.opened) { wasY = scrollY; quiet = ms; return; } if (ms - quiet < 700) return;
  const f = [...fresh].find((x) => x.prog.ready()), h = f && head(headOf(f.look, f.who)); if (!f && ahead.length && ms - quiet > 1500) { figure(...ahead.shift()!); return; } if (!f || !h || !headReady(st)) return;
  const v = live(actor(f.look, f.who, 0), f.rest, { mood: "idle", dir: 1, haldi: 0, pointer: 0, trip: null, tilt: TILT }, 0, 0.016);
  if (draw(st, { fig: f, built: v.built, hem: v.hem, at: v.at, view: { x: -2, y: 0, w: 4, h: 6, tilt: TILT }, W: 8, H: 8, head: (pass, VP, _e, SM) => drawHead(st, h, pass, VP, SM, v.head, v.chest, v.sway, v.face) })) { fresh.delete(f); quiet = ms - 450; }
}

export function begin(all: Set<Puppet>): boolean {
  everyone = all; const el = document.createElement("canvas"), gl = el.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return false;
  engine = { gl, el, st: studio(gl, small) };
  el.addEventListener("webglcontextlost", () => { engine = null; everyone.forEach((p) => p.canvas.dispatchEvent(new Event("puppetlost"))); });
  gsap.ticker.add(() => frame(performance.now())); return true; // after everything a scene has moved in this frame, so feet and floor always agree
}
function figure(look: Look, who: Who): Figure | null {
  const key = `${look}-${who}`, had = figures.get(key); if (had !== undefined) return had?.prog.ready() ? had : null; if (!engine) return null;
  figures.set(key, null); loadFigure(engine.st, look, who, small).then((f) => { figures.set(key, f); fresh.add(f); }, () => setTimeout(() => figures.delete(key), 6000)); return null;
}
function head(who: string): Head | null {
  const had = heads.get(who); if (had !== undefined) return had; if (!engine) return null;
  heads.set(who, null); loadHead(engine.st, who).then((h) => heads.set(who, h), () => setTimeout(() => heads.delete(who), 6000)); return null;
}
export const fetchLook = (look: Look, who: Who) => { if (look !== "original") { figure(look, who); head(headOf(look, who)); const little = childOf(look); if (little) head(little); } };

/** Whether both of them could appear in it right now. Asks for it if not. */
export const dressed = (look: Look) => look === "original" || !engine || [figure(look, "groom"), figure(look, "bride")].every(Boolean);

/** The same for one of them, or for a relative. */
export const fitted = (look: Look, who: Who) => look === "original" || !engine || !!figure(look, who);

type Job = { p: Puppet; W: number; H: number; X: number; Y: number; shot: Omit<Shot, "W" | "H" | "X" | "Y">; done: () => void };
let spare = 0;
/** Everybody goes onto one sheet, side by side, and is cut out afterwards: taking a picture out of the graphics chip is what costs, not painting it. */
function sheet({ el, st }: Engine, jobs: Job[]) {
  if (!jobs.length) return 0;
  let x = 0, y = 0, row = 0, w = 0; for (const j of jobs) { if (x && x + j.W > 4000) { y += row; x = row = 0; } j.X = x; j.Y = y; x += j.W; row = Math.max(row, j.H); w = Math.max(w, x); } const h = y + row;
  // the sheet grows at once, and shrinks when it has been far too large for a while
  spare = el.width * el.height > w * h * 1.8 ? spare + 1 : 0; if (el.width < w || el.height < h || spare > 40) { el.width = spare > 40 ? w : Math.max(el.width, w); el.height = spare > 40 ? h : Math.max(el.height, h); spare = 0; }
  const ready = jobs.filter((j) => draw(st, { ...j.shot, W: j.W, H: j.H, X: j.X, Y: j.Y }));
  for (const { p, W, H, X, Y, done } of ready) {
    const c = p.canvas; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = p.ink ?? (p.ink = c.getContext("2d")!); g.globalCompositeOperation = "copy"; g.drawImage(el, X, el.height - Y - H, W, H, 0, 0, W, H); done();
  }
  return ready.length;
}
function frame(ms: number) {
  if (!engine) return;
  const gap = ms - last; if (gap < (fine <= 0.6 && pace > 26 ? 30 : beat(6))) return; last = ms; const dt = Math.min(0.12, gap / 1000), t = ms / 1000; let busy = 0; const jobs: Job[] = [];
  const { el, st } = engine;
  // Where a whole family stands together they take turns: each of them is drawn on every second or third picture, which nobody can see.
  let crowd = 0, turn = 0, side = 0; for (const p of everyone) if (p.visible && p.look !== "original") crowd++; const all = crowd > 8 ? 3 : crowd > 4 ? 2 : 1; round++;
  for (const p of everyone) {
    if (!p.visible || (!p.intro && !stage.opened) || p.h < 8 || p.look === "original") continue;
    // Guests beside the couple take turns with each other, and while they are out of sight between two rooms they cost nothing.
    const guest = p.role === "stage", share = guest ? Math.max(2, all) : all;
    if (guest && p.drawn) { if ((round + side) % 6 === 0) p.away = !p.canvas.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }); side++; if (p.away) continue; }
    if (share > 1 && (turn++ + round) % share && p.drawn && !p.trip) continue;
    let me = life.get(p); const f = figure(p.look, p.who) ?? (me && figures.get(`${me.look}-${p.who}`)), h = head(headOf(p.look, p.who)); if (!f || !h || !headReady(st)) continue;
    const little = childOf(p.look), kid = little && head(little); if (little && !kid) continue;
    if (!me || me.look !== f.look) { const old = me; me = actor(f.look, p.who, t); if (old) { me.side = old.side; me.steps = old.steps; me.face = old.face; me.blink = old.blink; me.heat = old.heat; me.breath = old.breath; me.last = old.last; } if (p.trip || p.mood === "walk") me.now.name = "walk"; life.set(p, me); }
    const trip = p.trip, now = live(me, f.rest, { mood: p.mood, dir: p.dir, haldi: p.haldi, pointer: p.pointer, trip, tilt: TILT, role: p.role, mate: mateOf(p), pair: pairOf(p) }, t, Math.min(0.12, dt * share)), v = { ...now, hem: now.hem.slice(), face: { ...now.face }, sway: [...now.sway] as [number, number, number] }; // kept until the sheet is painted
    p.doing = me.now.name; p.since = me.now.t;
    if (p.henna === undefined) grown.delete(p); else { const g = grown.get(p) ?? p.henna; grown.set(p, g + Math.max(-1, Math.min((dt * share) / (p.henna > g ? p.dries ?? 1.8 : 0.5), p.henna - g))); }
    // the canvas is a window around the feet, with room for raised arms and a turning skirt
    const r = rigOf(p.look, p.who), uw = (r.w + 2 * PAD.side) / 100, uh = (r.h + PAD.top + PAD.foot) / 100, dpr = devicePixelRatio || 1, H = Math.round(Math.min((small ? 940 : 1400) * Math.min(1.6, p.zoom ?? 1), p.h * (p.zoom ?? 1) * Math.min(2, dpr < 1.5 && !small && share === 1 ? dpr * 1.25 : dpr)) * fine), W = Math.round((H * uw) / uh);
    const own = trip?.from, tilt = own?.tilt ?? TILT, z = v.spot.z, from: [number, number, number] | undefined = own && [own.x, -Math.sin(tilt) * z, own.far - Math.cos(tilt) * z];
    jobs.push({ p, W, H, X: 0, Y: 0, shot: { fig: f, henna: grown.get(p), built: v.built, hem: v.hem, at: v.at, view: { x: r.x - PAD.side / 100, y: r.y - PAD.foot / 100, w: uw, h: uh, tilt }, from, head: (pass, VP, _e, SM) => { drawHead(st, h, pass, VP, SM, v.head, v.chest, v.sway, v.face); if (kid) drawChild(st, kid, pass, VP, SM, v, t); } }, done: () => {
    fresh.delete(f);
    if (p.tie) { // where the cloth that ties them leaves the shoulder, as the guest sees it
      const a = leaves(p.who, v.built.bones[2], f.rest.seat, p.tie.ahead, p.tie.side), { VP } = camera({ x: r.x - PAD.side / 100, y: r.y - PAD.foot / 100, w: uw, h: uh, tilt }, from), k = (i: number) => VP[i] * a[0] + VP[4 + i] * a[1] + VP[8 + i] * a[2] + VP[12 + i], q = k(3);
      Object.assign(p.tie, { u: (k(0) / q) * 0.5 + 0.5, v: 0.5 - (k(1) / q) * 0.5, x: a[0] + v.spot.x, y: a[1], z: a[2] + v.spot.z, near: a[2] > 0, heading: v.spot.h, spot: v.spot, eye: { far: own?.far ?? 30, tilt }, fresh: true });
    }
    if (p.cone) { // between thumb and forefinger of the hand that is not towards the partner
      const s = p.dir > 0 ? 0 : 1, w = v.built.wrists[s], e = p.dir, grip = [w[0] + e * 0.36, w[1] - 0.42, w[2] - 0.02], { VP } = camera({ x: r.x - PAD.side / 100, y: r.y - PAD.foot / 100, w: uw, h: uh, tilt }, from), at = (q: number[]) => { const k = (i: number) => VP[i] * q[0] + VP[4 + i] * q[1] + VP[8 + i] * q[2] + VP[12 + i], o = k(3); return [((k(0) / o) * 0.5 + 0.5) * uw, (0.5 - (k(1) / o) * 0.5) * uh]; };
      const draws = /[pP]aints/.test(life.get(p)?.now.name ?? "") && life.get(p)!.now.t > 0.35; p.cone.style.opacity = draws ? "1" : "0"; // it appears in the hand that really draws
      const tip = at([grip[0] + e * 0.14, grip[1] - 0.22, grip[2] - 0.12]), back = at([grip[0] - e * 0.40, grip[1] + 0.62, grip[2] + 0.30]); p.cone.setAttribute("viewBox", `0 0 ${uw} ${uh}`); p.cone.firstElementChild!.setAttribute("transform", `translate(${tip[0].toFixed(3)} ${tip[1].toFixed(3)}) rotate(${((Math.atan2(back[1] - tip[1], back[0] - tip[0]) * 180) / Math.PI).toFixed(1)}) scale(${Math.hypot(back[0] - tip[0], back[1] - tip[1]).toFixed(3)})`);
    }
    const air = Math.round(Math.min(1, v.at[1] * 1.1) * 50) / 50; if (air !== p.air) { p.air = air; p.canvas.parentElement?.style.setProperty("--air", String(air)); }
    if (!p.drawn) { p.drawn = true; p.onFirstFrame(); }
    } });
  }
  busy = sheet(engine, jobs);
  if (busy && gap < 120) tune(lite.on ? gap / 2 : gap); // at half the pace on purpose they need not get coarser
  prepare(st, ms);
}
/** Where a device cannot keep up, they get a little coarser, but only if that really helps: often it is something else that is slow. They get their sharpness back as soon as there is room for it. */
function tune(gap: number) {
  pace += (gap - pace) * 0.05; if (rest-- > 0) return;
  if (trial) { const worse = trial.down ? pace > trial.pace * 0.88 : pace > trial.pace * 1.15 && pace > 19; if (worse) { fine = trial.from; rest = 900; } else rest = trial.down ? 60 : 200; trial = null; }
  else if (pace > 23 && fine > 0.6) { trial = { from: fine, pace, down: true }; fine = Math.max(0.6, fine * 0.8); rest = 50; }
  else if (pace < 18.5 && fine < 1) { trial = { from: fine, pace, down: false }; fine = Math.min(1, fine * 1.25); rest = 60; }
}
