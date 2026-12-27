/**
 * The engine behind the two scroll films in src/components/ui.
 *
 * The film does not play: the scroll position is its playhead, so the camera moves only while the guest does.
 * The film is a numbered set of pictures drawn on a canvas, not a video file. A phone can show any picture of
 * the set at once, where a video has to decode its way to each new moment, and the set can arrive in passes:
 * every eighth picture first, then the ones between, so scrolling works long before everything has loaded.
 */
import { onOpened } from "./motion";
import { onScreen } from "./onScreen";
import flights from "@/config/flights.json";

export type FlightName = keyof typeof flights;
type V3 = [number, number, number];
export type Shot = { eye: V3; look: V3; zoom: number; /** Filmed with upright walls: the view is raised by shifting the lens, not by tilting the camera. */ straight: boolean };
export type Pair = readonly [number, number];
/** When a piece of type arrives and leaves, as shares of the drive. Without `out` it stays. */
export type Beat = { in: Pair; out?: Pair };

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
/** Slow at both ends. */
export const gentle = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); };
/** Slow at the end, the way a thing settling into place stops. */
export const settle = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const span = (p: number, [a, b]: Pair) => (p - a) / (b - a);
/** A line through [position, value] pairs, eased between each two. */
export function curve(points: readonly Pair[], p: number) {
  if (p <= points[0][0]) return points[0][1];
  for (let i = 0; i < points.length - 1; i++) if (p <= points[i + 1][0]) return points[i][1] + (points[i + 1][1] - points[i][1]) * gentle(span(p, [points[i][0], points[i + 1][0]]));
  return points[points.length - 1][1];
}

/** Portrait screens get their own film, shot with a taller lens, not a crop of the wide one. */
export const TALL = "(max-aspect-ratio: 4/5)";

/** The film's picture number (with a fraction) for a share of the drive. */
export function pictureAt(name: FlightName, p: number) {
  const at = flights[name].at; let i = 0; while (i < at.length - 2 && p > at[i + 1]) i++;
  return i + clamp((p - at[i]) / Math.max(1e-6, at[i + 1] - at[i]));
}
/** Where the camera stands at that picture, so people can be placed in the film's own space. */
/** The number of the last picture. */
export const lastOf = (name: FlightName) => flights[name].at.length - 1;
export function shotAt(name: FlightName, picture: number, tall: boolean): Shot {
  const cams = flights[name].cam, i = Math.min(cams.length - 2, Math.floor(picture)), t = picture - i, a = cams[i], b = cams[i + 1], m = a.map((v, k) => v + (b[k] - v) * t);
  return { eye: [m[0], m[1], m[2]], look: [m[3], m[4], m[5]], zoom: tall ? m[7] : m[6], straight: flights[name].straight };
}
/** Where a point of the film's world appears in the frame, in pixels, and how many pixels a metre measures there. Null when it is behind the camera. */
export function project(s: Shot, at: V3, w: number, h: number, ratio: number) {
  const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
  const to = sub(s.look, s.eye), rise = s.straight ? to[1] / Math.hypot(to[0], to[2]) : 0; if (s.straight) to[1] = 0;
  const f = unit(to), r = unit([-f[2], 0, f[0]]), u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], d = sub(at, s.eye), z = dot(d, f);
  if (z < 0.35) return null;
  const high = Math.max(h, w / ratio), metre = high / 2 / (z * s.zoom); // the film covers the frame
  return { x: w / 2 + dot(d, r) * metre, y: h / 2 - (dot(d, u) - rise * z) * metre, metre, z };
}

/** Which painting of a film this is. Raise it when a film is painted again: phones keep pictures for a day, and must never mix two walks. */
const EDITION: Record<FlightName, number> = { arrival: 2, resort: 1 };
export const filmFile = (name: FlightName, file: string) => `/assets/films/${name}/${file}.webp?v=${EDITION[name]}`;

type Net = { saveData?: boolean; effectiveType?: string };
/** Loads the pictures in passes and draws the nearest one that has arrived. */
export class Film {
  private blobs: (Blob | null)[]; private ready = new Map<number, ImageBitmap>(); private busy = new Set<number>(); private stop = new AbortController(); private shown = -1; private mixed = 0; private started = false; private want = 0;
  private line: Promise<void> = Promise.resolve(); private free: (() => void) | null = null;
  /** A film the guest has walked past gives up its place in the queue, and goes on loading when they come back. */
  hold(yes: boolean) { if (yes && !this.free) this.line = new Promise((go) => { this.free = go; }); else if (!yes) { this.free?.(); this.free = null; } }
  readonly count: number; readonly ratio: number; private ctx: CanvasRenderingContext2D | null;
  constructor(private canvas: HTMLCanvasElement, private name: FlightName, private tall: boolean, private onPicture: () => void) {
    this.count = flights[name].at.length; this.ratio = tall ? flights[name].tall : flights[name].wide; this.blobs = new Array(this.count).fill(null); this.ctx = canvas.getContext("2d", { alpha: false });
  }
  /** How closely the pictures are spaced in the last pass: all of them, or every second or fourth on a slow or metered connection. */
  private finest() { const n = (navigator as Navigator & { connection?: Net }).connection; return n?.saveData || /2g/.test(n?.effectiveType ?? "") ? 4 : n?.effectiveType === "3g" ? 2 : 1; }
  async load() {
    if (this.started) return; this.started = true;
    const order: number[] = [], taken = new Set<number>(), last = this.count - 1, finest = this.finest();
    for (const step of [8, 4, 2, 1]) { if (step < finest) break; for (let i = 0; i < this.count; i += step) if (!taken.has(i)) { taken.add(i); order.push(i); } if (!taken.has(last)) { taken.add(last); order.push(last); } }
    // While the doors are still shut only the coarse passes come: enough to walk with, and the first screen has the line to itself.
    const coarse = order.filter((i) => i % 4 === 0 || i === last).length, open = new Promise<void>((go) => { onOpened(() => setTimeout(go, 600)); }); let taken2 = 0;
    const next = async (): Promise<void> => {
      if (++taken2 > coarse) await open; await this.line; const i = order.shift(); if (i === undefined || this.stop.signal.aborted) return;
      try { const r = await fetch(filmFile(this.name, `${this.tall ? "tall" : "wide"}/${String(i).padStart(3, "0")}`), { signal: this.stop.signal, priority: "low" }); if (r.ok) { this.blobs[i] = await r.blob(); this.draw(this.want); } } catch { /* offline, or the page has moved on: the nearest picture stands in */ }
      return next();
    };
    await Promise.all(Array.from({ length: 5 }, next));
  }
  private decode(i: number) {
    const b = this.blobs[i]; if (!b || this.ready.has(i) || this.busy.has(i)) return;
    this.busy.add(i);
    createImageBitmap(b).then((bmp) => { this.busy.delete(i); if (this.stop.signal.aborted) return bmp.close(); this.ready.set(i, bmp); this.tidy(); this.draw(this.want); }, () => this.busy.delete(i));
  }
  /** Only the pictures around the playhead are kept unpacked: a phone could not hold the whole film in memory. */
  private tidy() { for (const [i, b] of this.ready) if (Math.abs(i - this.want) > 14 && i !== this.shown && i !== this.shown + 1) { b.close(); this.ready.delete(i); } }
  private near(i: number, has: (n: number) => boolean) { for (let d = 0; d < this.count; d++) { if (i - d >= 0 && has(i - d)) return i - d; if (i + d < this.count && has(i + d)) return i + d; } return -1; }
  draw(picture: number) {
    const w = Math.round(clamp(picture, 0, this.count - 1)), dir = w >= this.want ? 1 : -1; this.want = w;
    const best = this.near(w, (n) => !!this.blobs[n]); if (best >= 0) this.decode(best);
    let ahead = 0; for (let n = w + dir; ahead < 5 && n >= 0 && n < this.count; n += dir) if (this.blobs[n]) { this.decode(n); ahead++; }
    // Between two pictures the camera is between two places: the later one is laid over the earlier one, so it glides instead of stepping.
    const at = clamp(picture, 0, this.count - 1), gap = this.finest() > 1 ? this.finest() : 1, low = Math.floor(at / gap) * gap, pair = this.ready.has(low) && this.ready.has(low + gap), i = pair ? low : this.near(w, (n) => this.ready.has(n)), mix = pair ? Math.round(clamp((at - low) / gap) * 32) / 32 : 0;
    if (i < 0 || (i === this.shown && mix === this.mixed) || !this.ctx) return;
    const b = this.ready.get(i)!; if (this.canvas.width !== b.width) { this.canvas.width = b.width; this.canvas.height = b.height; }
    if (mix < 1) this.ctx.drawImage(b, 0, 0);
    if (mix > 0) { this.ctx.globalAlpha = mix; this.ctx.drawImage(this.ready.get(low + gap)!, 0, 0); this.ctx.globalAlpha = 1; }
    if (this.shown < 0) this.onPicture(); this.shown = i; this.mixed = mix;
  }
  close() { this.stop.abort(); this.hold(false); for (const b of this.ready.values()) b.close(); this.ready.clear(); }
}

/** Writes a style only when it has changed: most pieces of type are at rest on most frames. */
export function writer() {
  const last = new WeakMap<Element, Record<string, string>>();
  return (el: HTMLElement | SVGSVGElement | null | undefined, property: string, value: string) => {
    if (!el) return; let was = last.get(el); if (!was) last.set(el, (was = {}));
    if (was[property] !== value) { was[property] = value; el.style.setProperty(property, value); }
  };
}

export type Frame = { p: number; /** 0 while the film runs, then up to 1 while the guest walks through its last door. */ through: number; picture: number; shot: Shot; w: number; h: number; ratio: number; tall: boolean };
/**
 * Runs one scroll film: eases the playhead, draws the picture and brings in every [data-beat] inside the frame.
 * `step` is called on each frame for anything the two films do differently. Returns the clean-up.
 */
export function runFilm(o: { name: FlightName; track: HTMLElement; frame: HTMLElement; canvas: HTMLCanvasElement; beats: Record<string, Beat>; /** Share of the track the film takes; the rest is for its last door. */ end: number; /** Scrolls the page to a height. */ seek: (y: number) => void; step: (f: Frame, write: ReturnType<typeof writer>) => void }) {
  const write = writer(), tallQuery = matchMedia(TALL), parts = [...o.frame.querySelectorAll<HTMLElement>("[data-beat]")].map((el) => ({ el, beat: o.beats[el.dataset.beat!], link: !!el.querySelector("a, button"), rows: [...el.querySelectorAll<HTMLElement>(".film-row > span")] })).filter((x) => x.beat);
  let film: Film, raf = 0, on = false, first = true, eased = 0, before = 0, near = false, rest = 0;
  const reel = () => { film?.close(); o.canvas.classList.remove("live"); film = new Film(o.canvas, o.name, tallQuery.matches, () => o.canvas.classList.add("live")); if (near) void film.load(); };
  reel();
  const tick = (now: number) => {
    if (!on) return; raf = requestAnimationFrame(tick);
    const dt = before ? Math.min(64, now - before) : 16.7; before = now;
    const h = o.frame.clientHeight, w = o.frame.clientWidth, r = o.track.getBoundingClientRect(), range = Math.max(1, r.height - h), goal = clamp(-r.top / range);
    if (first) { eased = goal; first = false; }
    eased += (goal - eased) * (1 - Math.pow(0.86, dt / 16.7)); if (Math.abs(goal - eased) < 0.0003) eased = goal; // the notches of a wheel become one move, at any refresh rate
    // Once the guest stops, the camera settles onto the nearest whole picture, which is perfectly sharp.
    rest = Math.abs(goal - eased) < 0.0012 ? Math.min(1, rest + dt / 420) : Math.max(0, rest - dt / 160);
    const p = Math.min(1, eased / o.end), exact = pictureAt(o.name, p), picture = exact + (Math.round(exact / 2) * 2 - exact) * gentle(rest), tall = tallQuery.matches; film.draw(picture);
    for (const { el, beat, rows, link } of parts) {
      const inn = span(p, beat.in), out = beat.out ? gentle(span(p, beat.out)) : 0, a = settle(inn), show = a * (1 - out);
      write(el, "opacity", show.toFixed(3)); if (link) { write(el, "pointer-events", show < 0.4 ? "none" : "auto"); write(el, "--turn", show < 0.01 ? "paused" : "running"); } else write(el, "visibility", show < 0.01 ? "hidden" : "visible");
      // Lines rise out of their masks one after the other; on the way out the whole block only fades and lifts.
      if (rows.length) { rows.forEach((s, i) => write(s, "transform", `translate3d(0,${((1 - settle(inn - i * 0.35)) * 110).toFixed(1)}%,0)`)); write(el, "transform", `translate3d(0,${(-out * 10).toFixed(1)}px,0)`); }
      else write(el, "transform", `translate3d(0,${((1 - a) * 18 - out * 10).toFixed(1)}px,0)`);
    }
    o.step({ p, through: clamp((eased - o.end) / ((1 - o.end) * 0.9)), picture, shot: shotAt(o.name, picture, tall), w, h, ratio: film.ratio, tall }, write);
  };
  // Asleep unless the film is within half a screen; the pictures start loading a screen earlier than that.
  const wake = onScreen((e) => { if (e.isIntersecting === on) return; on = e.isIntersecting; before = 0; first = true; /* after a jump it is already where the page is, instead of winding there */ if (on) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); }, { rootMargin: "50% 0px" });
  const go = () => { near = true; void film.load(); };
  // Never in the way of the page itself: the first screen finishes loading before the film starts to arrive.
  const fetchSoon = onScreen((e) => { if (!e.isIntersecting) return film.hold(true); film.hold(false); if (near) return; if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true }); }, { rootMargin: "200% 0px" });
  const focus = (e: FocusEvent) => { const part = parts.find((x) => x.link && x.el.contains(e.target as Node)); if (!part || !(e.target as Element).matches(":focus-visible")) return; const range = o.track.offsetHeight - o.frame.clientHeight, top = o.track.getBoundingClientRect().top + scrollY, p = clamp((scrollY - top) / range / o.end); if (p < part.beat.in[1] || (part.beat.out && p > part.beat.out[0])) o.seek(top + range * o.end * (part.beat.in[1] + 0.01)); };
  o.frame.addEventListener("focusin", focus);
  wake.observe(o.track); fetchSoon.observe(o.track); tallQuery.addEventListener("change", reel);
  return () => { on = false; cancelAnimationFrame(raf); wake.disconnect(); fetchSoon.disconnect(); tallQuery.removeEventListener("change", reel); o.frame.removeEventListener("focusin", focus); removeEventListener("load", go); film.close(); };
}
