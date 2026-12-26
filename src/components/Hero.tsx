"use client";
import { useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { gsap, onOpened, useMotion } from "@/lib/motion";
import type { Mood } from "@/lib/puppet";
import { Couple } from "./Character";
import { Countdown } from "./Countdown";
import { archPath, Jaali, Mandala, Skyline } from "./ornaments";
import { PetalField } from "./PetalField";
import { SceneVideo } from "./SceneVideo";

const { groom, bride } = wedding.couple;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [mood, setMood] = useState<Mood>("idle");

  useMotion(root, (q) => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
      .from(q(".hero-stage .couple-groom"), { x: () => -innerWidth * 0.5, autoAlpha: 0, duration: 1.7, ease: "power2.out" }, 0)
      .from(q(".hero-stage .couple-bride"), { x: () => innerWidth * 0.5, autoAlpha: 0, duration: 1.7, ease: "power2.out" }, 0.12)
      .from(q(".hero-bank"), { yPercent: 60, autoAlpha: 0, duration: 1.2 }, 0.3)
      .from(q(".hero-name span.rise"), { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.35)
      .from(q(".hero-tag > span"), { autoAlpha: 0, y: 14, stagger: 0.2, duration: 0.8 }, 0.8)
      .from(q(".hero-fade"), { autoAlpha: 0, y: 18, stagger: 0.12, duration: 0.8 }, 0.9)
      .add(() => setMood("glance"), 2)
      .add(() => setMood("idle"), 6.5);
    const off = onOpened(() => tl.play());
    const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
    gsap.timeline({ scrollTrigger: st, defaults: { ease: "none" } })
      .to(q(".sky-far"), { yPercent: 34 }, 0).to(q(".sky-near"), { yPercent: 18 }, 0)
      .to(q(".hero-mandala"), { rotate: 50, yPercent: 20 }, 0)
      .to(q(".hero-stage-inner"), { yPercent: 7, scale: 1.05 }, 0)
      .to(q(".hero-left"), { xPercent: -14, opacity: 0 }, 0).to(q(".hero-right"), { xPercent: 14, opacity: 0 }, 0);
    return off;
  });

  return (
    <section ref={root} id="home" className="hero" aria-labelledby="hero-title">
      <Mandala className="hero-mandala" />
      <Skyline className="sky sky-far" variant={1} /><Skyline className="sky sky-near" />
      <h1 id="hero-title" className="sr-only">{groom.name} &amp; {bride.name}: {wedding.dateLabel}</h1>
      <div className="hero-grid">
        <div className="hero-left">
          <p className="hero-name" aria-hidden><span className="clip"><span className="rise">{groom.name}</span></span></p>
          <div className="hero-fade hero-date">
            <p className="hero-date-main">{wedding.dateLabel}</p>
            <p>{wedding.venue.name}, {wedding.venue.city}</p>
          </div>
        </div>
        <div className="hero-stage">
          <div className="hero-stage-inner">
            <svg className="hero-arch" viewBox="0 0 520 760" preserveAspectRatio="none" aria-hidden>
              <defs>
                <radialGradient id="ha" cx=".5" cy=".62" r=".75"><stop stopColor="#d9743f" /><stop offset=".45" stopColor="#a33a33" /><stop offset="1" stopColor="#4c0f1b" /></radialGradient>
                <linearGradient id="hs" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fbeed8" /><stop offset=".5" stopColor="#ecc9a4" /><stop offset="1" stopColor="#d9a57e" /></linearGradient>
                <clipPath id="hc"><path d={archPath(520, 760, 30, 5)} /></clipPath>
              </defs>
              <path d={archPath(520, 760, 2, 5)} fill="url(#hs)" />
              <path d={archPath(520, 760, 17, 5)} fill="none" stroke="#b8862f" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
              <path d={archPath(520, 760, 30, 5)} fill="url(#ha)" stroke="#e3be73" strokeWidth="2.500" />
              <g clipPath="url(#hc)" color="#f3c98a" opacity=".14"><Jaali /></g>
            </svg>
            <p className="hero-tag"><span>{wedding.hero.line1}</span><span>{wedding.hero.line2}</span></p>
            <SceneVideo clip="entrance"><Couple mood={mood} followPointer eager /></SceneVideo>
          </div>
        </div>
        <div className="hero-right">
          <p className="hero-name" aria-hidden><span className="clip"><span className="rise"><span className="amp">&amp;</span>{bride.name}</span></span></p>
          <div className="hero-fade"><Countdown /></div>
        </div>
      </div>
      <div className="hero-bank" aria-hidden />
      <PetalField petals={20} dust={26} />
    </section>
  );
}
