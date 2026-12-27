"use client";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import type { Who } from "@/lib/looks";
import { draw, mehndi, steps, type Step } from "@/lib/mehndi";

const { groom, bride } = wedding.couple, HANDS: { who: Who; hides: string }[] = [{ who: "groom", hides: bride.name[0] }, { who: "bride", hides: groom.name[0] }];
/** Seconds: the hands come in, the cone works, the paste dries and leaves its colour, and there is time to look. */
const COME = 0.55, WORK = 7.2, DRY = 1.5, LOOK = 3.6;
const ease = (t: number) => (t < 0.08 ? (t * t) / 0.16 : t > 0.94 ? 1 - ((1 - t) * (1 - t)) / 0.12 : 0.04 + ((t - 0.08) / 0.86) * 0.93);

/** The henna cone. Its tip is the lower left corner. */
const Cone = () => (
  <svg viewBox="0 0 150 190" aria-hidden><defs><linearGradient id="mh-foil" x1="0" y1="0" x2="1" y2=".5"><stop stopColor="#8f1f3d" /><stop offset=".3" stopColor="#e0557a" /><stop offset=".46" stopColor="#ffd0da" /><stop offset=".6" stopColor="#c22f58" /><stop offset="1" stopColor="#6d1230" /></linearGradient></defs>
    <path d="M2 188L84 22Q112 22 134 52Z" fill="url(#mh-foil)" /><path d="M84 22Q90 2 116 8Q142 20 134 52Q112 22 84 22Z" fill="#e9c26c" /><path d="M58 75Q84 84 98 104M44 103Q64 110 76 125" stroke="#f3d590" strokeWidth="5" fill="none" /><path d="M2 188L9 174L14 179Z" fill="#3a1c0e" />
  </svg>
);

/** A close look at both their hands while the mehendi is drawn on them, line by line. In hers hides his first letter, and in his hides hers. */
export function MehndiHands({ onDone }: { onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null), [phase, setPhase] = useState<"work" | "dry" | "gone">("work"), done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, el = box.current!, t0 = performance.now(), y0 = scrollY; let raf = 0, ended = false; const later: number[] = [];
    const hands = HANDS.map(({ who, hides }) => { const h = el.querySelector<HTMLElement>(`[data-hand="${who}"]`)!, [paste, stain] = Array.from(h.querySelectorAll("canvas")).map((c) => c.getContext("2d")!); return { all: steps(mehndi(who, hides, who === "bride")), at: 0, paste, stain, cone: h.querySelector<HTMLElement>(".mh-cone")! }; });
    const to = (h: (typeof hands)[number], k: number) => { let i = h.at; while (i < h.all.length && h.all[i].at <= k) i++; if (i === h.at) return; draw(h.paste, h.all, h.at, i, true); draw(h.stain, h.all, h.at, i, false); h.at = i; const s: Step = h.all[i - 1]; h.cone.style.transform = `translate(${(s.x / 7.5).toFixed(2)}cqw,${(s.y / 7.5).toFixed(2)}cqw)`; };
    const leave = () => { if (ended) return; ended = true; cancelAnimationFrame(raf); later.forEach(clearTimeout); setPhase("gone"); setTimeout(() => done.current(), still ? 0 : 450); };
    const dry = () => { hands.forEach((h) => to(h, 2)); setPhase("dry"); later.push(window.setTimeout(leave, (DRY + LOOK) * 1000)); };
    if (still) dry(); else { const frame = () => { const t = (performance.now() - t0) / 1000 - COME; if (t >= WORK) { dry(); return; } if (t > 0) hands.forEach((h) => to(h, ease(t / WORK))); raf = requestAnimationFrame(frame); }; raf = requestAnimationFrame(frame); }
    const away = () => { if (Math.abs(scrollY - y0) > innerHeight * 0.12) leave(); }; addEventListener("scroll", away, { passive: true });
    return () => { ended = true; cancelAnimationFrame(raf); later.forEach(clearTimeout); removeEventListener("scroll", away); };
  }, []);
  return (
    <div ref={box} className={`mh mh-${phase}`}><div className="mh-in">
      <div className="mh-hands" aria-hidden>
        {HANDS.map(({ who }) => (
          <div key={who} data-hand={who} className={`mh-hand mh-${who}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/assets/celebrations/palm-${who}.webp`} alt="" width={750} height={950} draggable={false} />
            <canvas className="mh-paste" width={750} height={950} /><canvas className="mh-stain" width={750} height={950} />
            <span className="mh-cone"><Cone /></span>
          </div>
        ))}
      </div>
      <p className="mh-names" aria-hidden><b>{groom.name}</b><b>{bride.name}</b></p>
      <p className="mh-secret" role="status">{phase === "work" ? "" : `Did you find them? ${bride.name}’s mehendi hides an ${groom.name[0]}, and ${groom.name}’s an ${bride.name[0]}.`}</p>
    </div></div>
  );
}
