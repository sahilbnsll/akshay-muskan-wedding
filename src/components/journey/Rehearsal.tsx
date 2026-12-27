"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { weddingEvents } from "@/config/weddingEvents";
import { archPath } from "@/lib/journey";
import { stage } from "@/lib/motion";
import { Backdrop } from "../celebrations/Backdrop";
import { ArchSide } from "../celebrations/Flora";
import { Silk } from "../celebrations/Silk";
import { WORLDS } from "../celebrations/worlds";
import { Scenery } from "../palace/Room";

/** What is painted ahead of time, in the order a guest will meet it: a ceremony, or the screens of one section. */
const PROGRAMME = ["#welcome", "#story", "#celebrations", "lagun", "bhaat", "haldi", "mehendi", "phera", "reception", "#look-around", "#find-us", "#gallery", "#guide", "#rsvp", "#farewell"];
type Net = { saveData?: boolean; effectiveType?: string };

/** Everything in the place it comes to rest, also what is still waiting outside the picture for its entrance. */
const rest = (el: HTMLElement) => { for (const e of el.querySelectorAll<HTMLElement>("[style]")) for (const p of ["transform", "translate", "rotate", "scale", "opacity", "visibility"]) e.style.removeProperty(p); };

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
    /** Leaves the picture up until it has been on the screen, then goes on. */
    const shown = (then: () => void) => { raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { id = window.setTimeout(then, 70); }); }); };
    const next = () => {
      if (over) return;
      if (document.hidden || performance.now() - moved < (stage.opened ? 1100 : 0)) { if (copy) part = Math.max(0, part - 1); sweep(); id = window.setTimeout(next, 240); return; }
      const what = PROGRAMME[n]; if (!what) { sweep(); return; }
      el.hidden = false;
      if (what[0] !== "#") { copy?.remove(); copy = null; setScene(what); n++; part = 0; shown(next); return; }
      setScene(null); const from = document.querySelector<HTMLElement>(what); if (!from) { n++; part = 0; next(); return; }
      if (!copy) { copy = from.cloneNode(true) as HTMLElement; copy.removeAttribute("id"); copy.querySelectorAll("canvas, video, iframe, script, audio").forEach((e) => e.remove()); rest(copy); el.append(copy); }
      el.scrollTop = part * innerHeight; part++; if (part * innerHeight >= from.offsetHeight) shown(() => { copy?.remove(); copy = null; n++; part = 0; next(); }); else shown(next);
    };
    const begin = () => { id = window.setTimeout(next, 700); }; if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
    addEventListener("scroll", scrolled, { passive: true });
    return () => { over = true; clearTimeout(id); cancelAnimationFrame(raf); copy?.remove(); removeEventListener("load", begin); removeEventListener("scroll", scrolled); };
  }, []);
  const e = weddingEvents.find((x) => x.id === scene);
  return (
    <div ref={box} className="rehearsal" aria-hidden inert hidden>
      {e && (
        <div className="cw" style={{ "--accent": e.colors.accent, "--deep": e.colors.deep, "--glow-c": e.colors.glow, visibility: "visible" } as CSSProperties}>
          <div className="cs-layer"><Backdrop id={e.id} drawn={0} /></div>
          <div className="cw-shade" /><div className="cw-side"><ArchSide id={e.id} world={WORLDS[e.id]} flip={false} /></div>
          {/* a doorway cut out of the next room, its marble at night, and silk that turns as it passes */}
          <div className="cs-layer" style={{ clipPath: `path("${archPath(300, 700, 460, 700)}")`, transform: "scale(1.1)" }}><Scenery name={e.id} eager /></div>
          <div className="js-layer js-dark" style={{ clipPath: `path("${archPath(180, 640, 330, 520)}")` }}><Scenery name={e.id} eager /><div className="js-veil" /><i className="js-dim" style={{ opacity: 0.5 }} /></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cs-gate" src="/assets/palace/portal.webp" alt="" style={{ transform: "translate3d(20px,30px,0) scale(.61)", filter: WORLDS[e.id].night ? "brightness(.7) saturate(1.2)" : undefined }} />
          <div className="cs-silk" style={{ transform: "translate3d(9px,4px,0) rotate(2.4deg) skewX(3deg) scaleY(.96)" }}><Silk id={e.id} world={WORLDS[e.id]} /></div>
        </div>
      )}
    </div>
  );
}
