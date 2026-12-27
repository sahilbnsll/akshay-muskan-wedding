"use client";
import { onScreen } from "@/lib/onScreen";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import type { Look } from "@/lib/looks";
import { gsap, ScrollTrigger, useMotion } from "@/lib/motion";
import type { Mood, Role } from "@/lib/puppet";
import { enter } from "@/lib/transition";
import { WeddingCharacters } from "../characters/WeddingCharacters";
import { Heading } from "../palace/pieces";
import { shower } from "../PetalAnimation";
import { Room, type SceneName } from "../palace/Room";
import { ArchWindow, Lotus } from "../rooms/art";
import { Words } from "../rooms/Words";
import { Garland } from "../rooms/Garland";

/** How each chapter is staged. `apart` is how far each of them stands from the middle, in widths of the picture. The words are in src/config/wedding.ts. */
const LEAVES: { scene: SceneName; look: Look; apart: number; mood: Mood; role: Role }[] = [
  { scene: "court", look: "original", apart: 0.15, mood: "idle", role: "beginning" },
  { scene: "lagan", look: "lagan", apart: 0.075, mood: "wave", role: "stories" },
  { scene: "hall", look: "reception", apart: 0.02, mood: "glance", role: "connection" },
  { scene: "phera", look: "couture", apart: -0.012, mood: "greet", role: "forever" },
];
const COUNT = ["One", "Two", "Three", "Four", "Five", "Six"], NUMERAL = "१२३४५६";

/** Four illuminated leaves. Each is laid down on the one before, and on each the two of them stand a little closer. */
export function Storybook() {
  const root = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(0);
  // The leaves cover each other, so a browser fetches their pictures too late by itself: ask for all of them two screens ahead.
  useEffect(() => {
    const book = root.current?.querySelector(".folios"); if (!book) return;
    const io = onScreen((e) => { if (!e.isIntersecting) return; io.disconnect(); book.querySelectorAll<HTMLImageElement>("img[loading=lazy]").forEach((p) => { p.loading = "eager"; }); }, { rootMargin: "200% 0px" });
    io.observe(book); return () => io.disconnect();
  }, []);
  useMotion(root, (q) => {
    enter(q(".heading > *"), q(".heading")[0]);
    const book = q(".folios")[0] as HTMLElement, leaves = q(".folio") as HTMLElement[], n = leaves.length;
    // The leaves are sticky, so their own position says nothing: where each one comes to rest is worked out from the book.
    const step = () => leaves[0].offsetHeight + parseFloat(getComputedStyle(leaves[0]).marginBottom);
    const when = (i: number, share: number) => () => book.getBoundingClientRect().top + scrollY + i * step() - innerHeight * share;
    const down = (i: number) => () => when(i, 0)() - parseFloat(getComputedStyle(leaves[i]).top);
    leaves.forEach((el, i) => {
      const plate = el.querySelector<HTMLElement>(".folio-plate")!, w = () => plate.clientWidth, now = LEAVES[i % 4].apart, was = i ? LEAVES[(i - 1) % 4].apart : now + 0.09, find = (s: string) => el.querySelector(s);
      const range = (from: number, to: number) => ({ start: when(i, from), end: when(i, to), scrub: 0.5, invalidateOnRefresh: true });
      gsap.fromTo(find(".folio-leaf"), { rotate: i % 2 ? -2.4 : 2.4, y: 60 }, { rotate: 0, y: 0, ease: "none", scrollTrigger: { start: when(i, 1), end: down(i), scrub: 0.4, invalidateOnRefresh: true } });
      gsap.fromTo(find(".rpaint"), { yPercent: -5, scale: 1.16 }, { yPercent: 3, scale: 1.08, ease: "none", scrollTrigger: range(1, -0.5) });
      gsap.fromTo(find(".swag"), { yPercent: -34 }, { yPercent: 0, ease: "none", scrollTrigger: range(1, 0) });
      gsap.fromTo(find(".couple-groom"), { x: () => -w() * was }, { x: () => -w() * now, ease: "none", scrollTrigger: range(0.62, -0.06) });
      gsap.fromTo(find(".couple-bride"), { x: () => w() * was }, { x: () => w() * now, ease: "none", scrollTrigger: range(0.62, -0.06) });
      gsap.fromTo(find(".lotusmark svg"), { rotate: -75 }, { rotate: 0, ease: "none", scrollTrigger: range(0.7, -0.05) });
      // (nothing here is recalculated on a resize, so words that have not had their turn stay faint)
      const words = el.querySelectorAll(".w"); gsap.set(words, { opacity: 0.16 }); gsap.to(words, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { start: when(i, 0.42), end: when(i, -0.02), scrub: 0.5 } });
      ScrollTrigger.create({ start: when(i, 0.45), onEnter: () => { setSeen(i + 1); if (i === n - 1) { const r = plate.getBoundingClientRect(); shower(root.current!.closest(".room") as HTMLElement, r.left + r.width / 2, r.top + r.height * 0.3, 70, "marigold"); } } });
      if (i === n - 1) return;
      // the next leaf covers this one: it sinks a little, and rests while it cannot be seen
      gsap.timeline({ scrollTrigger: { start: when(i + 1, 1), end: down(i + 1), scrub: true, invalidateOnRefresh: true } }).to(find(".folio-in"), { scale: 0.955, ease: "none" }, 0).fromTo(find(".folio-dim"), { opacity: 0 }, { opacity: 0.6, ease: "none" }, 0);
      // a moment late, because the leaf above settles a little behind the scroll
      ScrollTrigger.create({ start: () => down(i + 1)() + innerHeight * 0.1, end: "max", onToggle: (s) => el.classList.toggle("is-covered", s.isActive) });
    });
  });
  return (
    <Room id="story" nav="story" scene="lake" tone="dark" label="story-title">
      <div ref={root} className="wrap story">
        <div className="center"><Heading id="story-title" title="Our Story" hindi="हमारी कहानी"><p>Four chapters, two people and one very happy ending.</p></Heading></div>
        <ol className="folios">
          {wedding.story.map((c, i) => { const p = LEAVES[i % LEAVES.length]; return (
            <li key={c.title} className={`folio folio-${(i % 4) + 1}`} style={{ "--i": i, "--apart": p.apart } as React.CSSProperties}>
              <div className="folio-leaf"><div className="folio-in">
                <div className="folio-plate">
                  <ArchWindow scene={p.scene} at="50% 88%" corners><Garland swags={4} drop={2} /></ArchWindow>
                  <span className="folio-sill" aria-hidden />
                  <div className="folio-couple"><WeddingCharacters event={p.look} mood={seen > i ? p.mood : "idle"} role={p.role} /></div>
                </div>
                <div className="folio-text">
                  <Lotus lang="hi">{NUMERAL[i] ?? i + 1}</Lotus>
                  <h3><span className="sr-only">{`Chapter ${COUNT[i] ?? i + 1}: `}</span>{c.title}</h3>
                  <p><Words>{c.text}</Words></p>
                </div>
                <i className="folio-dim" aria-hidden />
              </div></div>
            </li>); })}
        </ol>
      </div>
    </Room>
  );
}
