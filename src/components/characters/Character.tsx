"use client";
import { onScreen } from "@/lib/onScreen";
import { useEffect, useRef, useState } from "react";
import { kinOf, wedding } from "@/config/wedding";
import { eventById } from "@/config/weddingEvents";
import { imageOf, PAD, rigOf, UNIT, type Look, type Who } from "@/lib/looks";
import { enrol, isLive, preload, show, type Mood, type Puppet, type Role } from "@/lib/puppet";

export type CharacterProps = {
  who: Who;
  /** "couture" is their wedding couture. The id of a ceremony dresses them for it, "original" is the artwork as supplied. */
  look?: Look;
  mood?: Mood;
  /** The part of the page this is, for movements of its own (src/lib/figure/cast.ts). */
  role?: Role;
  /** Which side their partner is on. */
  dir?: 1 | -1;
  followPointer?: boolean;
  eager?: boolean;
  haldi?: boolean;
  /** Mehendi on the hands. Left out, it is what belongs to the outfit. */
  henna?: boolean;
  /** Set when the same picture is already described nearby. */
  decorative?: boolean;
  className?: string;
};

/** One character in one outfit. Sized by the CSS variable --couple-h set on any ancestor. */
export function Character({ who, look = "couture", mood = "idle", role, dir = who === "groom" ? 1 : -1, followPointer, eager, haldi, henna, decorative, className = "" }: CharacterProps) {
  const canvas = useRef<HTMLCanvasElement>(null), puppet = useRef<Puppet | null>(null);
  const [alive, setAlive] = useState(false);
  const rig = rigOf(look, who);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !canvas.current) return;
    const el = canvas.current;
    const p: Puppet = (puppet.current = { who, look, mood, role, scene: el.closest("[data-together], .couple"), dir, haldi: haldi ? 1 : 0, henna: henna === undefined ? undefined : +henna, canvas: el, visible: false, intro: !!el.closest("#gate"), drawn: false, pointer: 0, h: 0, trip: null, onFirstFrame: () => setAlive(true) }), remove = enrol(p);
    // Outfits are only fetched when their scene is near, so the first screen stays light.
    const io = onScreen((e) => { p.visible = e.isIntersecting; if (e.isIntersecting) show(p); }, { rootMargin: "160px" });
    io.observe(el); const size = new ResizeObserver(() => { p.h = el.clientHeight; }); size.observe(el);
    const lost = () => { p.drawn = false; setAlive(false); };
    el.addEventListener("puppetlost", lost);
    const move = (e: PointerEvent) => {
      if (!p.visible || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      p.pointer = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (innerWidth * 0.35)));
    };
    if (followPointer) window.addEventListener("pointermove", move, { passive: true });
    return () => { remove(); io.disconnect(); size.disconnect(); el.removeEventListener("puppetlost", lost); window.removeEventListener("pointermove", move); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [who, followPointer]);

  useEffect(() => { const p = puppet.current; if (p) Object.assign(p, { mood, role, dir, look, haldi: haldi ? 1 : 0, henna: henna === undefined ? undefined : +henna }); }, [mood, role, dir, look, haldi, henna]);

  const outfit = eventById(look.replace("-sit", ""))?.outfits[who], pct = (n: number) => `${(n * 100).toFixed(3)}%`, live = alive && isLive(look);
  return (
    <div className={`character ${rig.seated ? "seated" : ""} ${className}`} style={{ height: `calc(var(--couple-h) * ${(rig.h / UNIT).toFixed(4)})`, aspectRatio: `${rig.w} / ${rig.h}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imageOf(look, who)} width={Math.round(rig.w)} height={Math.round(rig.h)} alt={decorative ? "" : `${kinOf(look)?.name ?? wedding.couple[who].name}${outfit ? `, wearing ${outfit}` : ", illustrated in wedding clothes"}`} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} draggable={false} style={{ opacity: live ? 0 : 1 }} />
      <canvas ref={canvas} aria-hidden style={{ opacity: live ? 1 : 0, left: pct(-PAD.side / rig.w), width: pct(1 + (2 * PAD.side) / rig.w), top: pct(-PAD.top / rig.h), height: pct(1 + (PAD.top + PAD.foot) / rig.h) }} />
    </div>
  );
}
export const preloadLook = (look: Look) => { preload(look, "groom"); preload(look, "bride"); };
