"use client";
import { useRef } from "react";
import { BedDouble, Car, Navigation, Plane, TrainFront } from "lucide-react";
import { wedding } from "@/config/wedding";
import { mapsDirections, mapsEmbed } from "@/lib/calendar";
import { gsap, useMotion } from "@/lib/motion";
import { LotusEdge, Skyline } from "./ornaments";
import { Copy } from "./Text";

const ICON: Record<string, typeof Car> = { train: TrainFront, road: Car, air: Plane, stay: BedDouble };

export function Venue() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, (q) => {
    gsap.from(q(".venue-text > *"), { x: -40, autoAlpha: 0, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: q(".venue-top")[0], start: "top 75%" } });
    gsap.from(q(".venue-map"), { clipPath: "inset(0 0 0 100%)", duration: 1.4, ease: "power3.inOut", scrollTrigger: { trigger: q(".venue-top")[0], start: "top 75%" } });
    gsap.from(q(".travel > li"), { y: 36, autoAlpha: 0, stagger: 0.1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: q(".travel")[0], start: "top 88%" } });
    gsap.fromTo(q(".venue-sky"), { yPercent: 30 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } });
  });
  const v = wedding.venue;
  return (
    <section ref={root} id="venue" className="venue" aria-labelledby="venue-title">
      <LotusEdge color="#a8452b" />
      <div className="venue-skywrap"><Skyline className="venue-sky" variant={1} /></div>
      <div className="wrap">
        <div className="venue-top">
          <div className="venue-text">
            <p className="script">Join us at</p>
            <h2 id="venue-title">{v.name}</h2>
            <p className="venue-place">{v.city}, {v.region}, India</p>
            <p><Copy>{v.note}</Copy></p>
            <a className="btn btn-gold" href={mapsDirections} target="_blank" rel="noopener noreferrer"><Navigation size={17} aria-hidden />Get Directions</a>
          </div>
          <div className="venue-map"><iframe src={mapsEmbed} title={`Map showing ${v.full}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
        </div>
        <h3 className="travel-title">Travel and stay</h3>
        <ul className="travel">
          {wedding.travel.map((t) => { const I = ICON[t.id] ?? Car; return <li key={t.id}><I size={24} strokeWidth={1.500} aria-hidden /><h4>{t.title}</h4><p><Copy>{t.text}</Copy></p></li>; })}
        </ul>
      </div>
    </section>
  );
}
