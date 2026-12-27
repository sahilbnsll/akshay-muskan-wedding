"use client";
/** The parts the two scroll films share. The engine that runs them is src/lib/scrollFilm.ts. */
import type { ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { archPath, doorPath } from "@/lib/journey";
import { useLang } from "@/lib/speak";
import { clamp, gentle, project, type Frame, type writer, filmFile, type FlightName } from "@/lib/scrollFilm";
import { Scenery, type SceneName } from "../palace/Room";

type Write = ReturnType<typeof writer>;
type Spot = readonly [number, number, number];

/** Lines that rise out of their own masks, one after the other. */
export const Rows = ({ rows }: { rows: readonly string[] }) => <>{rows.map((r) => <span className="film-row" key={r}><span>{r}</span></span>)}</>;

/** The round gold button with its words turning slowly around it. */
export function RingLink({ href, ring, label }: { href: string; ring: string; label: string }) {
  const id = `ring-${href.replace(/\W/g, "")}`, hindi = useLang() === "hi"; // the letters of a Hindi word hang from one line: they are never pulled apart
  return (
    <a href={href} className="ring" aria-label={label}>
      <svg viewBox="0 0 132 132" aria-hidden><defs><path id={id} d="M66 13a53 53 0 1 1-.1 0" fill="none" /></defs><text><textPath href={`#${id}`} textLength={hindi ? undefined : 330} lengthAdjust="spacing">{`${ring} ✦ ${ring} ✦ `}</textPath></text></svg>
      <ArrowDown aria-hidden size={26} strokeWidth={1.6} />
    </a>
  );
}

/** One still from a film: shown before its pictures have loaded, and by the stage before and after the film. */
export const FilmStill = ({ name, still }: { name: FlightName; still: "first" | "last" }) => (
  <div className="scenery js-still"><picture>
    <source media="(max-aspect-ratio: 4/5)" srcSet={filmFile(name, `tall-${still}`)} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={filmFile(name, `wide-${still}`)} alt="" decoding="async" draggable={false} />
  </picture></div>
);

/** The next scene, seen through the film's last door. */
export function FilmDoor({ scene }: { scene: SceneName }) {
  return (
    <>
      <div className="film-door" aria-hidden><Scenery name={scene} /><div className="js-veil" /></div>
      <svg className="film-rim" aria-hidden style={{ opacity: 0 }}><path fill="none" /><path fill="none" /></svg>
    </>
  );
}

/** The pieces of a film's last door, looked up once. */
type Parts = { picture: HTMLElement; next: HTMLElement; scene: HTMLElement; rim: SVGSVGElement; lines: SVGPathElement[]; words: HTMLElement[] };
const doors = new WeakMap<HTMLElement, Parts>();
const partsOf = (frame: HTMLElement) => { let p = doors.get(frame); if (!p) { const next = frame.querySelector<HTMLElement>(".film-door")!, rim = frame.querySelector<SVGSVGElement>(".film-rim")!; doors.set(frame, (p = { picture: frame.querySelector<HTMLElement>(".film-picture")!, next, scene: next.firstElementChild as HTMLElement, rim, lines: [...rim.querySelectorAll("path")], words: [...frame.querySelectorAll<HTMLElement>(".film-end, .film-cta")] })); } return p; };

/** Walks through the film's last door: the picture comes closer around the doorway while the next scene opens inside it. */
export function throughDoor(f: Frame, door: { at: Spot; wide: number; high: number; arch?: boolean }, frame: HTMLElement, write: Write) {
  const { picture, next, scene, rim, lines, words } = partsOf(frame), gone = gentle(f.through / 0.25).toFixed(3);
  for (const el of words) write(el, "--gone", gone); // the closing words are left behind at the door
  const foot = f.through > 0 ? project(f.shot, door.at as [number, number, number], f.w, f.h, f.ratio) : null;
  if (!foot) { write(next, "visibility", "hidden"); write(picture, "transform", "none"); write(rim, "opacity", "0"); return { k: 1, x: 0, y: 0 }; }
  const w = door.wide * foot.metre, h = door.high * foot.metre, x = foot.x, y = foot.y - h * 0.45, full = Math.max((f.w * 1.1) / w, (f.h - y) / (foot.y - y), (y * (door.arch ? 1.9 : 1.1)) / (h * 0.55)) * 1.03, go = gentle(f.through), k = Math.pow(full, go), floor = y + (foot.y - y) * k;
  const d = (door.arch ? archPath : doorPath)(x, floor, w * k, h * k), done = f.through >= 1, near = gentle(f.through / 0.2).toFixed(3); // the camera has come to a stop at the door, so it sets off again gently
  write(picture, "transform-origin", `${x.toFixed(1)}px ${y.toFixed(1)}px`); write(picture, "transform", `scale(${k.toFixed(4)})`);
  write(next, "visibility", "visible"); write(next, "opacity", near); write(next, "clip-path", done ? "none" : `path("${d}")`); write(scene, "transform", `scale(${(1.2 - 0.2 * go).toFixed(4)})`);
  if (!done) for (const l of lines) l.setAttribute("d", d); write(rim, "opacity", done ? "0" : near);
  return { k, x, y };
}

/** How tall somebody's box is. Asked only when the frame or the box has changed: asking between two writes makes the browser work the page out again. */
const heights = new WeakMap<Element, { w: number; h: number; tall: number }>(); let sizes: ResizeObserver | null = null;
const heightOf = (el: HTMLElement, f: Frame) => { let was = heights.get(el); if (!was) { heights.set(el, (was = { w: -1, h: 0, tall: 1 })); (sizes ??= new ResizeObserver((all) => { for (const e of all) heights.get(e.target)!.w = -1; })).observe(el); } if (was.w !== f.w || was.h !== f.h) { was.w = f.w; was.h = f.h; was.tall = el.offsetHeight || 1; } return was.tall; };

/** Stands someone in the film's own space: on the ground at (x, z), `tall` metres high. */
export function stand(el: HTMLElement | null, f: Frame, at: { x: number; z: number; tall: number; show: number }, door: { k: number; x: number; y: number }, write: Write) {
  if (!el) return; const q = at.show > 0.01 ? project(f.shot, [at.x, 0, at.z], f.w, f.h, f.ratio) : null;
  if (!q) { write(el, "visibility", "hidden"); return; }
  const base = heightOf(el, f), X = door.x + (q.x - door.x) * door.k, Y = door.y + (q.y - door.y) * door.k;
  write(el, "visibility", "visible"); write(el, "opacity", clamp(at.show).toFixed(3));
  write(el, "transform", `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) translate(-50%,-100%) scale(${((at.tall * q.metre * door.k) / base).toFixed(4)})`);
}

export const Beat = ({ name, className = "", open, children }: { name: string; className?: string; /** There from the start, and kept when motion is unwelcome. */ open?: boolean; children: ReactNode }) => <div data-beat={name} data-open={open ? "" : undefined} className={`film-beat ${className}`} style={open ? undefined : { opacity: 0 }}>{children}</div>;
