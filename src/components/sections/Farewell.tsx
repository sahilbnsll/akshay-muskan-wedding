"use client";
import { useRef, useState, type CSSProperties } from "react";
import { wedding } from "@/config/wedding";
import { eventDate } from "@/config/weddingEvents";
import { gsap, ScrollTrigger, useMotion } from "@/lib/motion";
import { comeFrom } from "@/lib/stroll";
import { CharacterScene } from "../characters/WeddingCharacters";
import { Lantern } from "../palace/pieces";
import { Room } from "../palace/Room";
import { shower } from "../PetalAnimation";
import { Diya, SkyLantern } from "../rooms/art";
import { Words } from "../rooms/Words";
import { Garland } from "../rooms/Garland";
import { programme } from "../rooms/places";

const { couple, finale, places } = wedding, LAMPS = 13;
/** Where each sky lantern comes to rest, in % of the screen, and its size. The larger ones are nearer and rise from further down. */
const SKY: [x: number, y: number, size: number][] = [[7, 17, 34], [91, 14.5, 40], [20, 12.5, 20], [78, 19.5, 18], [35, 15, 14], [62, 12, 16], [50, 18, 11]];
/** Both days and both places. */
const DAYS = programme().flatMap((d) => (d.date && d.place ? [{ key: d.key, day: eventDate(d.events[0]), where: places[d.place].short }] : []));

/** The last scene: night in the mandap. The closing words fade, the lamps are lit one by one, lanterns rise into the sky, and the two of them meet and bow to the guests. */
export function Farewell() {
  const root = useRef<HTMLDivElement>(null), [met, setMet] = useState(false);
  useMotion(root, (q) => {
    const words = q(".bye-title .w"), names = q(".bye-names > *"), couple = q(".bye-couple")[0], far = () => Math.min(innerWidth * 0.25, 420);
    const way = { p: 0 }, him = q(".couple-groom")[0] as HTMLElement, her = q(".couple-bride")[0] as HTMLElement, walk = () => { comeFrom(him, "groom", "couture", -far(), -4, way.p); comeFrom(her, "bride", "couture", far(), -4, way.p); }; walk();
    const hung = q(".bye-hang")[0]; gsap.set(hung, { y: () => -innerHeight * 0.5, autoAlpha: 0 }); // the garland and lanterns are let down from behind the header once the scene has filled the screen
    const drop = gsap.timeline({ paused: true }).to(hung, { autoAlpha: 1, duration: 0.2 }, 0).to(hung, { y: 0, duration: 1.7, ease: "elastic.out(1, .78)" }, 0);
    ScrollTrigger.create({ trigger: root.current, start: "top 4%", onEnter: () => drop.timeScale(1).play(), onLeaveBack: () => drop.timeScale(2.4).reverse() });
    let together = false;
    root.current!.classList.add("is-live"); // from here the names take the place of the closing words; until then both stand under each other
    gsap.set(words, { opacity: 0.08, y: 12 }); gsap.set(names, { opacity: 0, y: 34 }); gsap.set(q(".rdiya-flame"), { opacity: 0, scale: 0.2, transformOrigin: "50% 100%" }); gsap.set(q(".bye-lamp"), { "--glow-on": 0 });
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top 78%", end: "bottom bottom", scrub: 0.6, onUpdate: (s) => {
      const now = s.progress > 0.76; if (now === together) return; together = now; setMet(now);
      if (now) { const r = couple.getBoundingClientRect(); shower(root.current!, r.left + r.width / 2, r.top + r.height * 0.2, 110, "marigold"); }
    } } })
      .to(words, { opacity: 1, y: 0, duration: 6, stagger: 1.6 }, 0)
      .to(q(".bye-title"), { opacity: 0, y: -46, duration: 9 }, 43)
      .to(way, { p: 1, duration: 62, onUpdate: walk }, 12)
      .to(q(".rdiya-flame"), { opacity: 1, scale: 1, duration: 5, stagger: { each: 2.6, from: "edges" } }, 38).to(q(".bye-lamp"), { "--glow-on": 1, duration: 5, stagger: { each: 2.6, from: "edges" } }, 38)
      .fromTo(q(".skylamp"), { y: (i: number) => innerHeight * (0.34 + SKY[i][2] / 90), opacity: 0 }, { y: 0, opacity: 1, duration: 40, ease: "power1.out", stagger: 2.4 }, 44)
      .to(names, { opacity: 1, y: 0, duration: 9, stagger: 4 }, 52)
      .to({}, { duration: 6 }, 94);
    return () => root.current?.classList.remove("is-live");
  });
  return (
    <Room id="farewell" nav="wishes" scene="phera" tone="dark" label="bye-title" className="finale">
      <div ref={root} className="bye">
        <div className="bye-frame">
          <div className="bye-hang" aria-hidden><div className="bye-toran"><Garland swags={10} drop={3} /></div><Lantern className="swing" /><Lantern className="swing" /></div>
          <div className="bye-sky" aria-hidden>{SKY.map(([x, y, size], i) => <SkyLantern key={i} style={{ left: `${x}%`, top: `${y}%`, "--size": size, "--i": i } as CSSProperties} />)}</div>
          <div className="bye-words">
            <h2 id="bye-title" className="bye-title"><Words>{finale.title}</Words></h2>
            <div className="bye-names">
              <p className="script">{finale.signoff}</p>
              <p className="bye-both">{couple.groom.name} <i>&amp;</i> {couple.bride.name}</p>
              <ul role="list" className="bye-days">{DAYS.map((d) => <li key={d.key}><b>{d.day}</b><span>{d.where}</span></li>)}</ul>
            </div>
          </div>
          <div className="bye-couple"><CharacterScene clip="farewell" mood={met ? "greet" : "idle"} role="farewell" /></div>
          <div className="bye-lamps" aria-hidden>{Array.from({ length: LAMPS }, (_, i) => <span key={i} className="bye-lamp"><Diya /></span>)}</div>
        </div>
      </div>
    </Room>
  );
}
