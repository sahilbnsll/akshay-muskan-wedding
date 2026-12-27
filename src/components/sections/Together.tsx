"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { wedding } from "@/config/wedding";
import type { Look, Who } from "@/lib/looks";
import { gsap, useMotion } from "@/lib/motion";
import { onScreen } from "@/lib/onScreen";
import type { Mood } from "@/lib/puppet";
import { enter } from "@/lib/transition";
import { Character } from "../characters/Character";
import { Heading } from "../palace/pieces";
import { Room } from "../palace/Room";
import { shower } from "../PetalAnimation";

type Place = { look: Look; body: Who; /** across the steps, 0 to 100 */ x: number; /** 0 is the front step */ step: 0 | 1 | 2 };
/** Where everybody stands. His family is on the guest's left and hers on the right; every husband is a step behind his wife, and the two of them are in the middle. Close together, as in a family photograph, but nobody hidden: each step is half a person high and each row is spaced evenly, without a hole in the middle, so every face and outfit can be seen. Sahil, Vishal and Prachi are at the top. Those in one group look at each other now and then. */
const GROUPS: Place[][] = [
  [{ look: "sahil", body: "groom", x: 32.5, step: 2 }],
  [{ look: "vishal", body: "groom", x: 50.8, step: 2 }, { look: "prachi", body: "bride", x: 69, step: 2 }],
  [{ look: "avdesh", body: "groom", x: 23.5, step: 1 }, { look: "komal", body: "bride", x: 11.5, step: 0 }],
  [{ look: "pawan", body: "groom", x: 41.5, step: 1 }, { look: "nirmal", body: "bride", x: 29.5, step: 0 }],
  [{ look: "anil", body: "groom", x: 60, step: 1 }, { look: "ashu", body: "bride", x: 72.5, step: 0 }],
  [{ look: "saurabh", body: "groom", x: 78, step: 1 }, { look: "apoorva", body: "bride", x: 88.5, step: 0 }],
  [{ look: "couture", body: "groom", x: 44, step: 0 }, { look: "couture", body: "bride", x: 57.5, step: 0 }],
];
/** What a guest gets to see: folded hands, open arms, then a wave. */
const WELCOME: [Mood, number][] = [["greet", 4400], ["welcome", 3600], ["wave", 3800]];

/** Both families on the palace steps, side by side, welcoming whoever comes by. It runs through them like a ripple, from the middle outwards. */
export function Together() {
  const root = useRef<HTMLDivElement>(null), stage = useRef<HTMLButtonElement>(null), [moods, setMoods] = useState<Mood[]>(() => GROUPS.map(() => "idle")), timers = useRef<number[]>([]);
  const all = (scenes: [Mood, number][]) => {
    timers.current.forEach(clearTimeout); timers.current = [];
    GROUPS.forEach((g, i) => { let t = Math.abs(g[0].x - 50) * 16; const say = (m: Mood, at: number) => timers.current.push(window.setTimeout(() => setMoods((old) => old.map((x, k) => (k === i ? m : x))), at)); for (const [m, ms] of scenes) { say(m, t); t += ms; } say("idle", t); });
  };
  useEffect(() => {
    let last = -1e9; const io = onScreen((e) => { if (e.isIntersecting && performance.now() - last > 25000) { last = performance.now(); all(WELCOME); } }, { threshold: 0.55 });
    io.observe(stage.current!); const list = timers; return () => { io.disconnect(); list.current.forEach(clearTimeout); };
  }, []);
  const dance = () => { all([["celebrate", 9500], ["greet", 4000]]); const r = stage.current!.getBoundingClientRect(), room = root.current!.closest(".room") as HTMLElement; for (const x of [0.12, 0.88]) shower(room, r.left + r.width * x, r.top + r.height * 0.2, 36, "marigold"); };
  useMotion(root, (q) => {
    enter(q(".heading > *"), q(".heading")[0]);
    const range = { trigger: stage.current!, start: "top bottom", end: "bottom 96%", scrub: 0.5 };
    for (const step of [0, 1, 2]) gsap.fromTo(q(`.tg-row-${step}`), { y: 24 + 40 * step }, { y: 0, ease: "none", scrollTrigger: range });
  });
  return (
    <Room id="together" nav="family" scene="hall" label="together-title">
      <div ref={root} className="together">
        <div className="tg-hold">
          <div className="wrap center"><Heading id="together-title" title={wedding.family.together.title} hindi={wedding.family.together.hindi}><p>{wedding.family.together.text}</p></Heading></div>
          <button ref={stage} type="button" className="tg-stage" onClick={dance} aria-label="Both families stand together on the palace steps around Akshay and Muskan, welcoming you. Ask them all to dance">
            {[2, 1, 0].map((step) => <i key={step} className={`tg-step tg-row-${step}`} style={{ "--step": step } as CSSProperties} />)}
            {GROUPS.map((g, i) => (
              <span key={i} data-together style={{ display: "contents" }}>
                {g.map((p, k) => (
                  <span key={p.look + p.body} className={`tg-one tg-row-${p.step}`} style={{ "--x": p.x, "--step": p.step } as CSSProperties}>
                    <Character who={p.body} look={p.look} mood={moods[i]} role={p.look === "komal" ? undefined : "together"} dir={g.length > 1 ? (g[1 - k].x > p.x ? 1 : -1) : 1} decorative />
                  </span>
                ))}
              </span>
            ))}
          </button>
        </div>
      </div>
    </Room>
  );
}
