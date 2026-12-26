"use client";
import { Fragment, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { gsap, useMotion } from "@/lib/motion";
import type { Mood } from "@/lib/puppet";
import { Couple } from "./Character";
import { LotusEdge, Mandala, Skyline } from "./ornaments";
import { PetalField, shower } from "./PetalField";
import { SceneVideo } from "./SceneVideo";

export function Finale() {
  const root = useRef<HTMLElement>(null);
  const [mood, setMood] = useState<Mood>("idle");
  const { finale, couple, venue } = wedding;
  useMotion(root, (q) => {
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom bottom", scrub: 0.8, onUpdate: (s) => setMood(s.progress > 0.9 ? "celebrate" : s.progress > 0.5 ? "glance" : "idle") } })
      .fromTo(q(".couple-groom"), { x: () => -innerWidth * 0.42 }, { x: 0 }, 0).fromTo(q(".couple-bride"), { x: () => innerWidth * 0.42 }, { x: 0 }, 0)
      .fromTo(q(".fin-sun"), { yPercent: 45, scale: 0.8 }, { yPercent: 0, scale: 1 }, 0).fromTo(q(".fin-mandala"), { rotate: -60 }, { rotate: 0 }, 0)
      .fromTo(q(".sky-far"), { yPercent: 30 }, { yPercent: 0 }, 0).fromTo(q(".sky-near"), { yPercent: 50 }, { yPercent: 0 }, 0);
    gsap.from(q(".fin-text .rise"), { yPercent: 115, stagger: 0.05, duration: 1, ease: "power3.out", scrollTrigger: { trigger: q(".fin-text")[0], start: "top 78%" } });
    gsap.from(q(".fin-sign > *"), { autoAlpha: 0, y: 24, stagger: 0.15, duration: 1, ease: "power3.out", scrollTrigger: { trigger: q(".fin-sign")[0], start: "top 85%", onEnter: () => shower(root.current!, innerWidth / 2, innerHeight * 0.2, 44) } });
  });
  return (
    <section ref={root} id="finale" className="finale" aria-labelledby="fin-title">
      <LotusEdge color="#4a0e1a" />
      <div className="fin-clip">
        <div className="fin-sun" aria-hidden /><Mandala className="fin-mandala" />
        <Skyline className="sky sky-far" variant={1} /><Skyline className="sky sky-near" />
        <div className="toran" aria-hidden />
        <div className="fin-text">
          <h2 id="fin-title" aria-label={finale.title}>{finale.title.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="clip" aria-hidden><span className="rise">{w}</span></span></Fragment>)}</h2>
          <div className="fin-sign">
            <p className="script">{finale.signoff}</p>
            <p className="fin-names">{couple.groom.name} <span className="amp">&amp;</span> {couple.bride.name}</p>
            <p className="fin-when">{wedding.dateLabel}<br />{venue.name}, {venue.city}, {venue.region}</p>
          </div>
        </div>
        <div className="fin-couple"><SceneVideo clip="farewell"><Couple mood={mood} /></SceneVideo></div>
        <div className="cel-bank" aria-hidden />
        <PetalField petals={40} dust={70} />
      </div>
    </section>
  );
}
