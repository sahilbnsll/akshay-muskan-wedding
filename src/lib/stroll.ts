import { rigOf, type Look, type Who } from "./looks";
import { lead } from "./puppet";
import { bodyAt, leadOf, line, type Path } from "./figure/gait";
/**
 * Walks that a scene leads. One number says how far they have come; the place on the page, the size and every footfall
 * follow from it, so nobody ever glides. box is the element around one character, look what it wears.
 */
const FAR = 30, TILT = 0.1, ease = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The size of one unit (100 artwork pixels) on the page. */
export const unitOf = (box: HTMLElement, look: Look, who: Who) => (box.offsetHeight / rigOf(look, who).h) * 100;
const paths = new WeakMap<HTMLElement, { key: string; path: Path }>();
/** Comes from (x, z) to where the page has placed them. x is in page pixels, z in units towards the guest. p goes from 0 to 1. */
export function comeFrom(box: HTMLElement | null, who: Who, look: Look, x: number, z: number, p: number) {
  if (!box) return; const u = unitOf(box, look, who); if (!u) return; const key = `${x.toFixed(0)}|${z}|${u.toFixed(2)}`; let had = paths.get(box); if (had?.key !== key) paths.set(box, (had = { key, path: line(x / u, z, 0, 0, 0, 0) }));
  const { path } = had, l = leadOf(who, path.S), q = -l + (path.S + 2 * l) * Math.max(0, Math.min(1, p)); put(box, who, look, bodyAt(who, path, q), u);
  lead(box, p > 0 && p < 1 ? { path, q } : null, "in");
}
/** Walks between two places measured in the scene's own way (metres in a film), where one unit is this much. The scene puts them there; p is how far they have come. */
export function between(box: HTMLElement | null, who: Who, a: number, b: number, unit: number, p: number): number {
  if (!box) return a; const d = (b - a) / unit, key = `~${d.toFixed(2)}`; let had = paths.get(box); if (had?.key !== key) paths.set(box, (had = { key, path: line(0, 0, d, Math.abs(d) * 0.42, 0, 0) }));
  const { path } = had, l = leadOf(who, path.S), q = -l + (path.S + 2 * l) * Math.max(0, Math.min(1, p)); lead(box, p > 0 && p < 1 ? { path, q } : null, "on"); return a + (d ? bodyAt(who, path, q).x / d : 0) * (b - a);
}
const spots = new WeakMap<HTMLElement, { x: number; y: number; k: number }>(), HERE = { x: 0, y: 0, k: 1 };
/** Where put() has moved this box: pixels to the right and down, and how much larger. */
export const placed = (box: HTMLElement) => (box.style.transform ? spots.get(box) : null) ?? HERE;
/** Puts them somewhere on the floor of the scene, further away or closer. */
export function put(box: HTMLElement, who: Who, look: Look, at: { x: number; z: number }, u: number, far = FAR, tilt = TILT) {
  const r = rigOf(look, who), k = far / (far - Math.cos(tilt) * at.z); box.style.transformOrigin = `${((-r.x * 1e4) / r.w).toFixed(2)}% ${(100 + (r.y * 1e4) / r.h).toFixed(2)}%`;
  spots.set(box, { x: at.x * k * u, y: Math.sin(tilt) * at.z * k * u, k });
  box.style.transform = at.x || at.z ? `translate3d(${(at.x * k * u).toFixed(2)}px,${(Math.sin(tilt) * at.z * k * u).toFixed(2)}px,0) scale(${k.toFixed(4)})` : "";
}
const ways = new Map<string, Path>();
/** Along the length of a room: away to the far door with their backs to the guest, or from there towards them. Says how much of the way is done, for the scene to place them. */
export function through(box: HTMLElement | null, who: Who, away: boolean, p: number): number {
  const key = `${who}${away}`, d = 9; if (!ways.has(key)) ways.set(key, away ? line(0, 0, 0, -d, 0, who === "groom" ? Math.PI : -Math.PI) : line(0, -d, 0, 0, 0, 0)); const path = ways.get(key)!, l = leadOf(who, path.S), q = -l + (path.S + 2 * l) * Math.max(0, Math.min(1, p));
  lead(box, p > 0 && p < 1 ? { path, q } : null, "room"); return Math.abs(bodyAt(who, path, q).z) / d;
}
/** Around the fire: far is how close the camera stands, which grows gently out of the usual view and back into it. */
export function around(box: HTMLElement, who: Who, look: Look, path: Path, p: number, x0: number, eyes: number) {
  const u = unitOf(box, look, who), l = leadOf(who, path.S), q = -l + (path.S + 2 * l) * p, at = bodyAt(who, path, q), b = ease(0, 0.14, p) * (1 - ease(0.86, 1, p)), far = 30, tilt = 0.19;
  put(box, who, look, at, u, far, tilt); lead(box, p > 0 && p < 1 ? { path, q, from: { far: FAR + (far - FAR) * b, tilt: TILT + (tilt - TILT) * b, x: (x0 + at.x) * b }, look: () => eyes * b } : null, "fire"); return at.z;
}
