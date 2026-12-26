"use client";
import { useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { eventDate } from "@/config/weddingEvents";
import { gsap, useMotion } from "@/lib/motion";
import { CharacterScene } from "../characters/WeddingCharacters";
import { Lantern } from "../palace/pieces";
import { Room } from "../palace/Room";
import { shower } from "../PetalAnimation";
import { Diya, Garland, Words } from "../rooms/art";
import { programme } from "../rooms/places";

const { couple, finale, places } = wedding, LAMPS = 13;
/** Both days and both places. */
const DAYS = programme().filter((d) => d.date).map((d) => ({ key: d.key, day: eventDate(d.events[0]), where: places[d.place].short }));

/** The last scene: night in the mandap. The closing words fade, the lamps are lit one by one, the two of them meet and bow to the guests. */
export function Farewell() {
  const root = useRef<HTMLDivElement>(null), [met, setMet] = useState(false);
  useMotion(root, (q) => {
    const words = q(".bye-title .w"), names = q(".bye-names > *"), couple = q(".bye-couple")[0], far = () => Math.min(innerWidth * 0.25, 420);
    let together = false;
    root.current!.classList.add("is-live"); // from here the names take the place of the closing words; until then both stand under each other
    gsap.set(words, { opacity: 0.08, y: 12 }); gsap.set(names, { opacity: 0, y: 34 }); gsap.set(q(".rdiya-flame"), { opacity: 0, scale: 0.2, transformOrigin: "50% 100%" }); gsap.set(q(".bye-lamp"), { "--glow-on": 0 });
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top 78%", end: "bottom bottom", scrub: 0.6, onUpdate: (s) => {
      const now = s.progress > 0.76; if (now === together) return; together = now; setMet(now);
      if (now) { const r = couple.getBoundingClientRect(); shower(root.current!, r.left + r.width / 2, r.top + r.height * 0.2, 110, "marigold"); }
    } } })
      .to(words, { opacity: 1, y: 0, duration: 6, stagger: 1.6 }, 0)
      .to(q(".bye-title"), { opacity: 0, y: -46, duration: 9 }, 43)
      .fromTo(q(".couple-groom"), { x: () => -far() }, { x: 0, duration: 62 }, 12).fromTo(q(".couple-bride"), { x: () => far() }, { x: 0, duration: 62 }, 12)
      .to(q(".rdiya-flame"), { opacity: 1, scale: 1, duration: 5, stagger: { each: 2.6, from: "edges" } }, 38).to(q(".bye-lamp"), { "--glow-on": 1, duration: 5, stagger: { each: 2.6, from: "edges" } }, 38)
      .to(names, { opacity: 1, y: 0, duration: 9, stagger: 4 }, 52)
      .to({}, { duration: 6 }, 94);
    return () => root.current?.classList.remove("is-live");
  });
  return (
    <Room id="farewell" nav="rsvp" scene="phera" tone="dark" label="bye-title" className="finale">
      <div ref={root} className="bye">
        <div className="bye-frame">
          <div className="bye-toran" aria-hidden><Garland swags={10} drop={3} /></div>
          <Lantern className="swing" /><Lantern className="swing" />
          <div className="bye-words">
            <h2 id="bye-title" className="bye-title"><Words>{finale.title}</Words></h2>
            <div className="bye-names">
              <p className="script">{finale.signoff}</p>
              <p className="bye-both">{couple.groom.name} <i>&amp;</i> {couple.bride.name}</p>
              <ul className="bye-days">{DAYS.map((d) => <li key={d.key}><b>{d.day}</b><span>{d.where}</span></li>)}</ul>
            </div>
          </div>
          <div className="bye-couple"><CharacterScene clip="farewell" mood={met ? "greet" : "walk"} /></div>
          <div className="bye-lamps" aria-hidden>{Array.from({ length: LAMPS }, (_, i) => <span key={i} className="bye-lamp"><Diya /></span>)}</div>
        </div>
      </div>
    </Room>
  );
}
