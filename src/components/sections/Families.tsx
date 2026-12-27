"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { wedding, type FamilyGroup } from "@/config/wedding";
import type { Look, Who } from "@/lib/looks";
import { gsap, useMotion } from "@/lib/motion";
import { onScreen } from "@/lib/onScreen";
import type { Mood } from "@/lib/puppet";
import { enter } from "@/lib/transition";
import { Character } from "../characters/Character";
import { Heading } from "../palace/pieces";
import { shower } from "../PetalAnimation";
import { Room, type SceneName } from "../palace/Room";
import { ArchWindow } from "../rooms/art";
import { Garland } from "../rooms/Garland";

const names = (g: FamilyGroup) => g.people.map((p) => p.name.split(" ")[0]).join(", ").replace(/, ([^,]*)$/, " and $1");

/** Under one arch: those who belong together. They greet a guest who arrives, and dance for one who taps. */
function Arch({ group }: { group: FamilyGroup }) {
  const box = useRef<HTMLButtonElement>(null), [mood, setMood] = useState<Mood>("idle"), acting = useRef(0);
  const act = (m: Mood, s: number) => { clearTimeout(acting.current); setMood(m); acting.current = window.setTimeout(() => setMood("idle"), s * 1000); };
  useEffect(() => {
    const io = onScreen((e) => { if (e.isIntersecting) { io.disconnect(); act("greet", 4.2); } }, { threshold: 0.6 });
    io.observe(box.current!); return () => { io.disconnect(); clearTimeout(acting.current); };
  }, []);
  const dance = () => { act("celebrate", 9); const r = box.current!.getBoundingClientRect(); shower(box.current!.closest(".room") as HTMLElement, r.left + r.width / 2, r.top + r.height * 0.25, 34, "marigold"); };
  const grown = group.people.filter((p) => p.look);
  return (
    <li className={`kin ${grown.length === 1 ? "kin-one" : ""}`}>
      <button ref={box} type="button" className="kin-plate" onClick={dance} aria-label={`${names(group)}: ask them to dance`}>
        <ArchWindow scene={group.scene as SceneName} at="50% 90%" corners><Garland swags={4} drop={2} /></ArchWindow>
        <span className="folio-sill" aria-hidden />
        <span className="kin-pair couple" data-together>
          {grown.map((p, i) => <span key={p.look} className={`couple-${p.body}`}><Character who={p.body as Who} look={p.look as Look} mood={mood} dir={i ? -1 : 1} decorative /></span>)}
        </span>
      </button>
      <ul className="kin-names">{group.people.map((p) => <li key={p.name}><b>{p.name}</b><span>{p.relation}</span></li>)}</ul>
    </li>
  );
}

/** Everybody who will be standing beside them: his family first, then hers. */
export function Families() {
  const root = useRef<HTMLDivElement>(null);
  useMotion(root, (q) => {
    q(".heading").forEach((h) => enter(h.children, h));
    q(".kin-title").forEach((t) => enter(t.children, t, { y: 26 }));
    (q(".kin") as HTMLElement[]).forEach((el) => {
      const find = (s: string) => el.querySelector(s), range = { trigger: el, start: "top 96%", end: "top 38%", scrub: 0.5 };
      gsap.fromTo(find(".rpaint"), { yPercent: -4, scale: 1.2 }, { yPercent: 2, scale: 1.08, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(find(".swag"), { yPercent: -40 }, { yPercent: 0, ease: "none", scrollTrigger: range });
      gsap.fromTo(el, { y: 46 }, { y: 0, ease: "none", scrollTrigger: range });
      const him = find(".couple-groom"), her = find(".couple-bride");
      if (him) gsap.fromTo(him, { xPercent: her ? -30 : 0 }, { xPercent: 0, ease: "none", scrollTrigger: range });
      if (her) gsap.fromTo(her, { xPercent: him ? 30 : 0 }, { xPercent: 0, ease: "none", scrollTrigger: range });
    });
  });
  return (
    <Room id="family" nav="family" scene="court" label="family-title">
      <div ref={root} className="wrap families">
        <div className="center"><Heading id="family-title" title="Our Families" hindi="हमारे परिवार"><p>{wedding.family.text} <span className="kin-hint">{wedding.family.hint}</span></p></Heading></div>
        {wedding.family.sides.map((s, i) => (
          <section key={s.title} className="kin-side" aria-labelledby={`side-${i}`} style={{ "--side": i } as CSSProperties}>
            <div className="kin-title"><h3 id={`side-${i}`}>{s.title}</h3><span lang="hi">{s.hindi}</span></div>
            <ul className="kin-row">{s.groups.map((g) => <Arch key={g.people[0].name} group={g} />)}</ul>
          </section>
        ))}
      </div>
    </Room>
  );
}
