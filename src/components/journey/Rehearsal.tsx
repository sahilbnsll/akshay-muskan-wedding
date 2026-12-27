"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { weddingEvents } from "@/config/weddingEvents";
import { archPath } from "@/lib/journey";
import { stage } from "@/lib/motion";
import { Backdrop } from "../celebrations/Backdrop";
import { CeremonyBar } from "../celebrations/CeremonyBar";
import { CeremonyCard } from "../celebrations/CeremonyCard";
import { ArchFlowers, ArchSide, Strings } from "../celebrations/Flora";
import { Heap } from "../celebrations/Heaps";
import { Silk } from "../celebrations/Silk";
import { WORLDS } from "../celebrations/worlds";
import { PalaceButton } from "../palace/pieces";
import { Scenery } from "../palace/Room";

/** What is painted ahead of time, in the order a guest will meet it: a ceremony, or the screens of one section. */
const PROGRAMME = ["swatches", "bar 0", "bar 1", "bar 2", "#welcome", "#story", "#family", "#together", ...weddingEvents.flatMap((e) => [`${e.id} room`, `${e.id} words`]), "#find-us", "#gallery", "#guide", "#wishes", "#wall", "#farewell"];
type Net = { saveData?: boolean; effectiveType?: string };

/**
 * The rarer ways of painting that only come up in passing: every softness of shadow, coloured light laid over a picture, thin gilded
 * slivers, a picture that darkens for the night. Each takes the graphics card up to half a second to learn, so it learns them here.
 * (scripts/checks/recipes.mjs lists whatever the scroll still meets for the first time.)
 */
const SOFT = [0.3, 0.5, 0.8, 1, 1.4, 1.8, 2.2, 2.7, 3.2, 3.8, 4.6, 6, 8, 11, 16], WAYS = ["none", "rotate(3deg)", "translate3d(.4px,3.4px,0) scale(.83)", "translate3d(.4px,3.4px,0) scale(1.31)"];
const FRINGE = `M0 0H900V40${Array.from({ length: 45 }, (_, i) => `q${i % 2 ? "-4 34 -14 6" : "-6 -22 -26 14"}`).join("")}V0Z`;
const Swatches = () => (
  <div className="swatches">
    {/* shadows in the open, and shadows cut off by the edge of the screen */}
    {SOFT.map((r, n) => <span key={r}><i style={{ filter: `blur(${r}px)` }} /><i style={{ filter: `drop-shadow(0 ${r}px ${r}px #12050a99)` }} /><u style={{ filter: `blur(${r}px)`, left: -17, top: n * 44 }} /><u style={{ filter: `drop-shadow(0 ${r}px ${r}px #12050a99)`, right: -17, top: n * 44 }} /><u style={{ filter: `drop-shadow(0 ${r}px ${r}px #12050a99)`, bottom: -17, left: 60 + n * 44 }} />{["l", "r", "t", "b"].map((side) => <s key={side} className={`sw-${side}`} style={{ filter: `drop-shadow(0 ${r}px ${r}px #12050a99)` }} />)}</span>)}
    {WAYS.map((t) => (
      <span key={t} className="sw-pictures">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {["none", "brightness(.7) saturate(1.2)"].map((way) => <img key={way} src="/assets/palace/portal.webp" alt="" style={{ transform: t, filter: way }} />)}
        <b style={{ transform: t }} /><b className="sw-light" style={{ transform: t }} />
        <svg viewBox="0 0 60 60" style={{ transform: t }}>
          <defs>
            <linearGradient id="sw-a"><stop stopColor="#fdeebd" /><stop offset=".5" stopColor="#cf9a41" /><stop offset="1" stopColor="#8a5f1600" /></linearGradient><radialGradient id="sw-b"><stop stopColor="#fdeebd" /><stop offset="1" stopColor="#8a5f16" /></radialGradient>
            <pattern id="sw-c" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0H5V5Z" fill="#8a2b45" /><circle cx="2" cy="3" r="1" fill="#e6bd68" /></pattern>
          </defs>
          {["url(#sw-a)", "url(#sw-b)", "#b1465f", "url(#sw-c)"].map((fill, n) => [1, 0.5].map((o) => <g key={fill + o} fill={fill} fillOpacity={o} transform={`translate(${o * 28} ${n * 15})`}><path d="M1 1 9 3 8 5 1 3Z" /><path d="M12 1 20 9 14 8 13 12Z" /><path d="M1 14C5 6 10 18 14 14 10 19 5 17 1 14Z" /><ellipse cx="24" cy="9" rx="3.2" ry="5" transform="rotate(20 24 9)" /></g>))}
        </svg>
        <em><i style={{ transform: t }} /><i className="sw-own" style={{ transform: t }} />Akshay</em><em className="sw-plain"><i /><i style={{ transform: t }} />Muskan</em>
      </span>
    ))}
    <svg className="sw-fringe" viewBox="0 0 900 90" preserveAspectRatio="none"><path d={FRINGE} fill="#b1465f" /><path d={FRINGE} fill="url(#sw-a)" fillOpacity=".5" transform="translate(30 20) rotate(1)" /><path d={FRINGE} fill="url(#sw-c)" fillOpacity=".5" transform="translate(-20 30)" /></svg>
    <b className="sw-wide" />
    {/* small spots that light up on a picture that is already there, as the seals of the ceremony bar do */}
    <div className="sw-spots">{["linear", "radial", "solid"].map((k) => <i key={k} className={`sw-${k}`}>A</i>)}</div>
    <div className="sw-leaf"><div><s style={{ filter: "drop-shadow(0 5px 4px #12050a99)" }} /><s className="sw-own" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="sw-own" src="/assets/palace/portal.webp" alt="" /></div></div>
  </div>
);

/** Everything in the place it comes to rest, also what is still waiting for its entrance. How it leans or grows on the way there is kept for the second look at it. */
const rest = (el: HTMLElement) => {
  for (const e of el.querySelectorAll<HTMLElement>("[style]")) {
    const way = e.style.transform; for (const p of ["transform", "translate", "rotate", "scale", "opacity", "visibility"]) e.style.removeProperty(p);
    if (!way || way === "none") continue; let on = "translate3d(0,3.4px,0)";
    try { const m = new DOMMatrix(way); if (Math.abs(m.a) + Math.abs(m.b) > 0.3) { m.e = 0; m.f = 3.4; on = m.toString(); } } catch { /* a length only the page itself can work out */ }
    e.style.setProperty("--on-the-way", on); e.dataset.moves = "";
  }
};

/**
 * A browser prepares each kind of painting the first time it meets it, and holds the page still while it does. So every scene to
 * come is painted once ahead of time, at its real size (large shapes are painted differently from small ones) and far too faint to
 * see. Most of it happens while the guest is still at the palace doors, the rest while they are reading; never while they scroll.
 */
export function Rehearsal() {
  const box = useRef<HTMLDivElement>(null), [scene, setScene] = useState<string | null>(null);
  useEffect(() => {
    const net = (navigator as { connection?: Net }).connection;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || net?.saveData || /[23]g/.test(net?.effectiveType ?? "")) return;
    const el = box.current!; let n = 0, part = 0, copy: HTMLElement | null = null, id = 0, raf = 0, moved = performance.now(), over = false;
    const scrolled = () => { moved = performance.now(); if (scrollY > 0) sweep(); };
    const sweep = () => { copy?.remove(); copy = null; setScene(null); el.hidden = true; };
    /** Leaves the picture up until it has been on the screen, */
    const hold = (then: () => void) => { raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { id = window.setTimeout(then, 50); }); }); };
    /** once in full and once half faded in, the way things arrive: to the browser those are two different paintings. */
    const shown = (then: () => void) => { el.classList.remove("is-soft"); hold(() => { el.classList.add("is-soft"); hold(then); }); };
    const next = () => {
      if (over) return;
      if (document.hidden || performance.now() - moved < (stage.opened ? 1100 : 0)) { if (copy) part = Math.max(0, part - 1); sweep(); id = window.setTimeout(next, 240); return; }
      const what = PROGRAMME[n]; if (!what) { sweep(); return; }
      el.hidden = false;
      if (what[0] !== "#") { copy?.remove(); copy = null; setScene(what); n++; part = 0; shown(next); return; }
      setScene(null); const from = document.querySelector<HTMLElement>(what); if (!from) { n++; part = 0; next(); return; }
      if (!copy) { copy = from.cloneNode(true) as HTMLElement; copy.removeAttribute("id"); copy.querySelectorAll("canvas, video, iframe, script, audio").forEach((e) => e.remove()); for (const e of copy.querySelectorAll("[id], [name], [for]")) for (const a of ["id", "name", "for"]) e.removeAttribute(a); rest(copy); el.append(copy); }
      el.scrollTop = part * innerHeight; part++; if (part * innerHeight >= from.offsetHeight) shown(() => { copy?.remove(); copy = null; n++; part = 0; next(); }); else shown(next);
    };
    const begin = () => { id = window.setTimeout(next, 700); }; if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
    addEventListener("scroll", scrolled, { passive: true });
    return () => { over = true; clearTimeout(id); cancelAnimationFrame(raf); copy?.remove(); removeEventListener("load", begin); removeEventListener("scroll", scrolled); };
  }, []);
  const [id, half] = (scene ?? "").split(" "), i = weddingEvents.findIndex((x) => x.id === id), e = weddingEvents[i], world = e && WORLDS[e.id];
  return (
    <div ref={box} className="rehearsal" aria-hidden inert hidden>
      {scene === "swatches" && <Swatches />}
      {/* the bar alone, passing its light from one ceremony to the next */}
      {id === "bar" && <div className="cstage is-pinned tone-dark" data-near=""><div className="cs-stage" style={{ background: "none" }}><CeremonyBar at={+half} onPick={() => {}} /></div></div>}
      {e && (
        <div className="cstage is-pinned tone-dark" data-near="" style={{ "--accent": e.colors.accent, "--deep": e.colors.deep, "--glow-c": e.colors.glow } as CSSProperties}>
          {half === "room" ? (
            <div className="cs-stage">
              <div className="cs-layer"><Backdrop id={e.id} drawn={0} /></div>
              {/* a doorway cut out of the next room, its marble at night, and silk that turns as it passes */}
              <div className="cs-layer" style={{ clipPath: `path("${archPath(300, 700, 460, 700)}")`, transform: "scale(1.1)" }}><Scenery name={e.id} eager /></div>
              <div className="js-layer js-dark" style={{ clipPath: `path("${archPath(180, 640, 330, 520)}")` }}><Scenery name={e.id} eager /><div className="js-veil" /></div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="cs-gate" src="/assets/palace/portal.webp" alt="" style={{ transform: "translate3d(20px,30px,0) scale(.61)", filter: world.night ? "brightness(.7) saturate(1.2)" : undefined }} />
              <div className="cs-silk" style={{ transform: "translate3d(9px,4px,0) rotate(2.4deg) skewX(3deg) scaleY(.96)" }}><Silk id={e.id} world={world} /></div>
            </div>
          ) : (
            <>
              <div className="cs-stage" style={{ background: "none" }}>
                <CeremonyBar at={i} onPick={() => {}} />
                <div className={`cw cw-${e.id}`}>
                  <div className="cw-shade" /><div className="cw-side" data-moves=""><ArchSide id={e.id} world={world} flip={false} /><ArchFlowers world={world} flip={false} /></div>
                  <div className="cw-side" data-moves=""><Strings world={world} flip={false} /></div><div className="cw-side cw-low" data-moves=""><Heap id={e.id} side={0} /></div>
                </div>
                <div className="cs-title" data-moves=""><p className="heading-hindi" lang="hi">{e.hindi}</p><p className="cs-name">{e.name}</p><p className="cs-tag">{e.tagline}</p></div>
              </div>
              <article className="cs-event" style={{ position: "absolute", inset: 0 }}><div className="cs-rail"><div className="cs-act"><PalaceButton>{e.activity.label}</PalaceButton></div></div><div className="cs-pin"><CeremonyCard event={e} /></div></article>
            </>
          )}
        </div>
      )}
    </div>
  );
}
