"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { weddingEvents } from "@/config/weddingEvents";
import { archPath } from "@/lib/journey";
import { Backdrop } from "../celebrations/Backdrop";
import { ArchSide } from "../celebrations/Flora";
import { Silk } from "../celebrations/Silk";
import { WORLDS } from "../celebrations/worlds";
import { Scenery } from "../palace/Room";

/** What is painted ahead of time, in the order a guest will meet it: a ceremony, or everything that lies in one section. */
const PROGRAMME = ["#welcome", "#story", "lagun", "bhaat", "haldi", "mehendi", "phera", "reception", "#look-around", "#find-us", "#gallery", "#guide", "#rsvp", "#farewell"];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A browser prepares each kind of painting the first time it meets it, and holds the page still while it does. So while the
 * guest is reading, every scene to come is painted once, the size of a thumbnail and invisible. When they scroll to it nothing is new.
 */
export function Rehearsal() {
  const box = useRef<HTMLDivElement>(null), [scene, setScene] = useState<string | null>(null);
  useEffect(() => {
    if (calm() || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let n = 0, wasY = scrollY, still = 0, id = 0;
    const next = () => {
      const moved = scrollY !== wasY; wasY = scrollY; still = moved || document.hidden ? 0 : still + 1; id = window.setTimeout(next, 260);
      if (still < 4) { clear(); return; } if (still % 2) { clear(); return; } if (n >= PROGRAMME.length) { clear(); clearTimeout(id); return; }
      const what = PROGRAMME[n++]; if (what[0] !== "#") { setScene(what); return; }
      const from = document.querySelector<HTMLElement>(what); if (!from || !box.current) return;
      const copy = from.cloneNode(true) as HTMLElement; copy.removeAttribute("id"); copy.querySelectorAll("canvas, video, iframe, script, audio").forEach((e) => e.remove()); box.current.append(copy);
    }, clear = () => { setScene(null); box.current?.querySelectorAll(":scope > :not([data-kept])").forEach((e) => e.remove()); };
    const begin = () => { id = window.setTimeout(next, 900); }; if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
    return () => { clearTimeout(id); removeEventListener("load", begin); };
  }, []);
  const e = weddingEvents.find((x) => x.id === scene);
  return (
    <div ref={box} className="rehearsal" aria-hidden inert>
      {e && (
        <div data-kept="" className="cw" style={{ "--accent": e.colors.accent, "--deep": e.colors.deep, "--glow-c": e.colors.glow, visibility: "visible" } as CSSProperties}>
          <div className="cs-layer"><Backdrop id={e.id} drawn={0} /></div>
          <div className="cw-shade" /><div className="cw-side"><ArchSide id={e.id} world={WORLDS[e.id]} flip={false} /></div>
          {/* a doorway cut out of the next room, its marble at night, and silk that turns as it passes */}
          <div className="cs-layer" style={{ clipPath: `path("${archPath(300, 500, 320, 500)}")`, transform: "scale(1.1)" }}><Scenery name={e.id} eager /></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cs-gate" src="/assets/palace/portal.webp" alt="" style={{ transform: "translate3d(20px,30px,0) scale(.61)", filter: WORLDS[e.id].night ? "brightness(.7) saturate(1.2)" : undefined }} />
          <div className="cs-silk" style={{ transform: "translate3d(9px,4px,0) rotate(2.4deg) skewX(3deg) scaleY(.96)" }}><Silk id={e.id} world={WORLDS[e.id]} /></div>
        </div>
      )}
    </div>
  );
}
