"use client";
/** The parts the two scroll films share. The engine that runs them is src/lib/scrollFilm.ts. */
import type { ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { archPath, doorPath } from "@/lib/journey";
import { useLang } from "@/lib/speak";
import { clamp, project, type Frame, type writer } from "@/lib/scrollFilm";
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
export const FilmStill = ({ name, still }: { name: string; still: "first" | "last" }) => (
  <div className="scenery js-still"><picture>
    <source media="(max-aspect-ratio: 4/5)" srcSet={`/assets/films/${name}/tall-${still}.webp`} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/assets/films/${name}/wide-${still}.webp`} alt="" decoding="async" draggable={false} />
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

/** Walks through the film's last door: the picture comes closer around the doorway while the next scene opens inside it. */
export function throughDoor(f: Frame, door: { at: Spot; wide: number; high: number; arch?: boolean }, frame: HTMLElement, write: Write) {
  const picture = frame.querySelector<HTMLElement>(".film-picture")!;
  write(frame, "--gone", clamp(f.through / 0.25).toFixed(3)); // the closing words are left behind at the door
  const next = frame.querySelector<HTMLElement>(".film-door")!, rim = frame.querySelector<SVGSVGElement>(".film-rim")!, foot = f.through > 0 ? project(f.shot, door.at as [number, number, number], f.w, f.h, f.ratio) : null;
  if (!foot) { write(next, "visibility", "hidden"); write(picture, "transform", "none"); rim.style.opacity = "0"; return { k: 1, x: 0, y: 0 }; }
  const w = door.wide * foot.metre, h = door.high * foot.metre, x = foot.x, y = foot.y - h * 0.45, full = Math.max((f.w * 1.1) / w, (f.h - y) / (foot.y - y), (y * (door.arch ? 1.9 : 1.1)) / (h * 0.55)) * 1.03, k = Math.pow(full, f.through), floor = y + (foot.y - y) * k;
  const d = (door.arch ? archPath : doorPath)(x, floor, w * k, h * k), done = f.through >= 1;
  write(picture, "transform-origin", `${x.toFixed(1)}px ${y.toFixed(1)}px`); write(picture, "transform", `scale(${k.toFixed(4)})`);
  write(next, "visibility", "visible"); write(next, "opacity", clamp(f.through / 0.2).toFixed(3)); write(next, "clip-path", done ? "none" : `path("${d}")`); write(next.firstElementChild as HTMLElement, "transform", `scale(${(1.2 - 0.2 * f.through).toFixed(4)})`);
  const [a, b] = rim.querySelectorAll("path"); a.setAttribute("d", d); b.setAttribute("d", d); rim.style.opacity = done ? "0" : clamp(f.through / 0.2).toFixed(3);
  return { k, x, y };
}

/** Stands someone in the film's own space: on the ground at (x, z), `tall` metres high. */
export function stand(el: HTMLElement | null, f: Frame, at: { x: number; z: number; tall: number; show: number }, door: { k: number; x: number; y: number }, write: Write) {
  if (!el) return; const q = at.show > 0.01 ? project(f.shot, [at.x, 0, at.z], f.w, f.h, f.ratio) : null;
  if (!q) { write(el, "visibility", "hidden"); return; }
  const base = el.offsetHeight || 1, X = door.x + (q.x - door.x) * door.k, Y = door.y + (q.y - door.y) * door.k;
  write(el, "visibility", "visible"); write(el, "opacity", clamp(at.show).toFixed(3));
  write(el, "transform", `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) translate(-50%,-100%) scale(${((at.tall * q.metre * door.k) / base).toFixed(4)})`);
}

export const Beat = ({ name, className = "", open, children }: { name: string; className?: string; /** There from the start, and kept when motion is unwelcome. */ open?: boolean; children: ReactNode }) => <div data-beat={name} data-open={open ? "" : undefined} className={`film-beat ${className}`} style={open ? undefined : { opacity: 0 }}>{children}</div>;
