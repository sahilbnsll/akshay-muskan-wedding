"use client";
import { Fragment, useRef } from "react";
import { wedding } from "@/config/wedding";
import { gsap, useMotion } from "@/lib/motion";
import { Couple } from "./Character";
import { LotusEdge, Mandala } from "./ornaments";
import { PetalField, shower } from "./PetalField";
import { SceneVideo } from "./SceneVideo";

const STRANDS = [[4, 62, 1], [12, 44, 0], [20, 30, 0], [29, 18, 0], [71, 18, 0], [80, 30, 0], [88, 44, 0], [96, 62, 1]];
const DIYAS = [7, 17, 27, 73, 83, 93];

export function Celebration() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, (q) => {
    const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
    gsap.timeline({ scrollTrigger: st, defaults: { ease: "none" } })
      .fromTo(q(".cel-mandala"), { rotate: -40, scale: 0.75 }, { rotate: 40, scale: 1.15 }, 0)
      .fromTo(q(".cel-strand.near"), { yPercent: -38 }, { yPercent: 6 }, 0).fromTo(q(".cel-strand.far"), { yPercent: -16 }, { yPercent: 0 }, 0)
      .fromTo(q(".cel-couple"), { yPercent: 14 }, { yPercent: -5 }, 0).fromTo(q(".cel-bank"), { yPercent: 26 }, { yPercent: -4 }, 0);
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 45%" }, defaults: { ease: "power3.out" } })
      .from(q(".cel-text h2 .rise"), { yPercent: 115, duration: 1.1, stagger: 0.07 }).from(q(".cel-text p, .cel-text button"), { autoAlpha: 0, y: 20, stagger: 0.12, duration: 0.8 }, 0.4)
      .add(() => { const r = root.current?.getBoundingClientRect(); if (r) shower(root.current!, r.left + r.width / 2, r.top + r.height * 0.55, 34); }, 0.5);
    gsap.to(q(".cel-strand img"), { rotate: 2.2, transformOrigin: "50% 0", duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.25 }, scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" } });
  });
  const { title, text, button } = wedding.celebration;
  return (
    <section ref={root} id="celebration" className="celebration" aria-labelledby="cel-title" onClick={(e) => { if (!(e.target as HTMLElement).closest("button,a")) shower(e.currentTarget, e.clientX, e.clientY); }}>
      <LotusEdge color="#36080f" />
      <div className="cel-clip">
        <Mandala className="cel-mandala" />
        <div className="toran" aria-hidden />
        {STRANDS.map(([x, y, near], i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <div key={i} className={`cel-strand ${near ? "near" : "far"}`} style={{ left: `${x}%`, height: `${y}%` }} aria-hidden><img src="/assets/decor/strand.webp" alt="" loading="lazy" /></div>
        ))}
        <div className="cel-text">
          <h2 id="cel-title" aria-label={title}>{title.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="clip" aria-hidden><span className="rise">{w}</span></span></Fragment>)}</h2>
          <p>{text}</p>
          <button type="button" className="btn btn-gold" onClick={() => shower(root.current!, innerWidth / 2, root.current!.getBoundingClientRect().bottom - innerHeight * 0.55, 60)}>{button}</button>
        </div>
        <div className="cel-couple"><SceneVideo clip="celebration"><Couple mood="celebrate" /></SceneVideo></div>
        {DIYAS.map((x, i) => <span key={x} className={i === 0 || i === DIYAS.length - 1 ? "diya edge" : "diya"} style={{ left: `${x}%`, bottom: `${11 + (i % 3) * 3}%`, animationDelay: `${i * 0.4}s` }} aria-hidden><i /></span>)}
        <div className="cel-bank" aria-hidden />
        <PetalField petals={34} dust={60} />
      </div>
    </section>
  );
}
