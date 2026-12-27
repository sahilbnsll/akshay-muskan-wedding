"use client";
import { useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { ScrollTrigger, useMotion } from "@/lib/motion";
import { comeFrom } from "@/lib/stroll";
import { enter } from "@/lib/transition";
import { WeddingCharacters } from "../characters/WeddingCharacters";
import { Blessing } from "../opening/Blessing";
import { DayBanners } from "../opening/DayBanners";
import { Heading } from "../palace/pieces";
import { Room } from "../palace/Room";

const { welcome } = wedding;

/** Through the palace door: a blessing, a welcome, the days and places on hanging banners, and the couple crossing the hall to each other. They keep to the foot of the screen while they walk, so every step is seen. */
export function WelcomeRoom() {
  const root = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useMotion(root, (q) => {
    enter(q(".blessing > p"), q(".blessing")[0]);
    enter(q(".heading > *"), q(".heading")[0]);
    const t = q(".cross-way")[0], gap = () => Math.min(innerWidth * 0.34, 430);
    const him = q(".cross .couple-groom")[0] as HTMLElement, her = q(".cross .couple-bride")[0] as HTMLElement, walk = (p: number) => { comeFrom(him, "groom", "couture", -gap(), -3.2, p); comeFrom(her, "bride", "couture", gap(), -3.2, p); setNear(p > 0.98); };
    ScrollTrigger.create({ trigger: t, start: "top 78%", end: "bottom 112%", onUpdate: (s) => walk(s.progress), onRefresh: (s) => walk(s.progress) });
  });
  return (
    <Room id="welcome" nav="home" scene="hall" label="welcome-title" after>
      <div ref={root} className="wrap center">
        <Blessing />
        <Heading id="welcome-title" title={welcome.title}><p>{welcome.text}</p></Heading>
        <DayBanners />
        <div className="cross-way"><div className="cross"><WeddingCharacters mood={near ? "greet" : "idle"} role="welcome" decorative /></div></div>
      </div>
    </Room>
  );
}
