"use client";
import { useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { gsap, useMotion } from "@/lib/motion";
import { enter } from "@/lib/transition";
import { WeddingCharacters } from "../characters/WeddingCharacters";
import { Blessing } from "../opening/Blessing";
import { DayBanners } from "../opening/DayBanners";
import { Heading } from "../palace/pieces";
import { Room } from "../palace/Room";

const { welcome } = wedding;

/** Through the palace door: a blessing, a welcome, the days and places on hanging banners, and the couple crossing the hall to each other. */
export function WelcomeRoom() {
  const root = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useMotion(root, (q) => {
    enter(q(".blessing > p"), q(".blessing")[0]);
    enter(q(".heading > *"), q(".heading")[0]);
    const t = q(".cross")[0], gap = () => Math.min(innerWidth * 0.3, 330);
    gsap.timeline({ scrollTrigger: { trigger: t, start: "top 92%", end: "bottom 78%", scrub: 0.6, onUpdate: (s) => setNear(s.progress > 0.9) } }).from(q(".cross .couple-groom"), { x: () => -gap(), ease: "none" }, 0).from(q(".cross .couple-bride"), { x: () => gap(), ease: "none" }, 0);
  });
  return (
    <Room id="welcome" nav="home" scene="hall" label="welcome-title" after>
      <div ref={root} className="wrap center">
        <Blessing />
        <Heading id="welcome-title" title={welcome.title}><p>{welcome.text}</p></Heading>
        <DayBanners />
        <div className="cross"><WeddingCharacters mood={near ? "glance" : "walk"} decorative /></div>
      </div>
    </Room>
  );
}
