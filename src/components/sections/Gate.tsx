"use client";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { wedding } from "@/config/wedding";
import { gsap, OPENED, ScrollTrigger, stage, useIsoLayoutEffect } from "@/lib/motion";
import { Character } from "../characters/Character";
import { Seal } from "../opening/Ganesha";
import { LangSwitch, ToneSwitch } from "../palace/Switches";
import { InvitationCard } from "../opening/InvitationCard";
import { PetalAnimation, shower } from "../PetalAnimation";
import { PalaceButton } from "../palace/pieces";

const P = "/assets/palace/", WALL = "/assets/backgrounds/palace/gate-";
const SEEN = "palace:entered";
const { couple, gate } = wedding;
/** Remembers, while moving between pages, that the guest is already inside: no flash of the gate on the way back. */
let entered = false;
/** Runs before the first paint of a full page load. Guests who are already inside never see the gate flash up,
 *  and a tap on the button before the page is ready is remembered (see "early" below). It listens on the window,
 *  ahead of everything: while React is still waking the page up it swallows taps before they reach the gate. */
const FIRST = `(function(){var g=document.getElementById("gate"),s=!!location.hash;try{s=s||sessionStorage.getItem("${SEEN}")==="1"}catch(e){}if(s)g.style.display="none";else addEventListener("click",function f(e){if(!g.isConnected)removeEventListener("click",f,true);else if(e.target.closest(".gate-cta button"))window.gateTapped=!!(g.dataset.early="1")},true)})()`;
const tapped = () => (window as { gateTapped?: boolean }).gateTapped;

/** While the gate is shut, everything except the gate itself is out of reach. The gate lives inside
 *  <main>, so <main> must never be made inert: that would switch off its own button. */
function holdPage(gate: HTMLElement, held: boolean) {
  const main = document.getElementById("main"), rest = [...(main?.children ?? []), ...(main?.parentElement?.children ?? [])];
  for (const n of rest) if (n !== gate && n !== main && n.tagName !== "SCRIPT") n.toggleAttribute("inert", held);
}

/**
 * The palace gate and the invitation behind it. The two of them wait at the doors, side by side and equally tall,
 * and Ganesha sits in the balcony above. The doors swing open, light spills out, and the invitation card comes forward to be
 * read. "Enter the celebration" lifts the card away and leaves the guest in the courtyard.
 * Shown once per visit: coming back to the home page goes straight in.
 */
export function Gate() {
  const root = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), show = useRef<gsap.core.Timeline | null>(null);
  const [state, setState] = useState<"closed" | "ready" | "open" | "gone">(() => (entered ? "gone" : "closed"));

  // A layout effect, so the gate is known to be shut before the hall behind it starts its own entrance.
  useIsoLayoutEffect(() => {
    let skip = entered || !!location.hash;
    try { skip ||= sessionStorage.getItem(SEEN) === "1"; } catch { /* private mode: just show the gate */ }
    if (skip) { entered = true; const t = setTimeout(() => setState("gone"), 0); return () => clearTimeout(t); }
    stage.opened = false;
    stage.lenis?.stop();
    document.documentElement.classList.add("locked");
    const el = root.current!;
    holdPage(el, true);
    // the card is put behind the doors once the page is alive, so the first screen stays light
    const ready = setTimeout(() => { setState((s) => (s === "closed" ? "ready" : s)); if (tapped()) open(); }, 60);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      show.current = gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(el.querySelector(".gate-scene"), { scale: 1.09, duration: 2.6, ease: "power2.out" }, 0)
        .from(el.querySelectorAll(".gate-title > *"), { y: 26, autoAlpha: 0, stagger: 0.14, duration: 1 }, 0.25)
        .from(el.querySelector(".gate-groom > *"), { x: -90, autoAlpha: 0, duration: 1.3 }, 0.5)
        .from(el.querySelector(".gate-bride > *"), { x: 90, autoAlpha: 0, duration: 1.3 }, 0.5)
        .from(el.querySelector(".gate-seal"), { scale: 0.7, autoAlpha: 0, duration: 1.2 }, 0.9)
        .fromTo(el.querySelector(".gate-cta"), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 1.1); // opacity only: it can be tapped from the start. Both ends are given: in Hindi it is still hidden by the style sheet at this moment
    }, el);
    return () => { clearTimeout(ready); mm.revert(); show.current?.kill(); holdPage(el, false); document.documentElement.classList.remove("locked"); if (!stage.opened) { stage.opened = true; stage.lenis?.start(); } };
  }, []);

  /** The doors open and the invitation comes forward. */
  function open() {
    if (entered) return;
    entered = true;
    try { sessionStorage.setItem(SEEN, "1"); } catch { /* the gate will simply greet them again */ }
    const el = root.current!, q = gsap.utils.selector(el);
    // after an early tap the doors already stand ajar (opening.css): the swing goes on from there
    const ajar = Math.round((Math.acos(Math.min(1, new DOMMatrix(getComputedStyle(q(".gate-door-l")[0]).transform).m11)) * 180) / Math.PI) || 0;
    flushSync(() => setState("open"));
    const paper = card.current!;
    paper.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    show.current?.kill();
    const b = q(".gate-doors")[0].getBoundingClientRect(), face = paper.getBoundingClientRect(), small = Math.min(0.42, (b.width / face.width) * 0.9);
    const down = b.top + b.height * 0.52 - (face.top + face.height / 2), seal = q(".inv-seal")[0], s = seal.getBoundingClientRect(), toMiddle = face.top + face.height * 0.47 - (s.top + s.height / 2);
    shower(el, b.left + b.width / 2, b.top + b.height * 0.4, 46);
    const tl = show.current = gsap.timeline({ defaults: { ease: "power3.out" } });
    // the doors, and the light behind them
    tl.set(q(".inv-card, .inv-covers"), { visibility: "visible" }, 0)
      .set(q(".inv-words, .inv-paper, .toran"), { visibility: "hidden" }, 0)
      .fromTo(q(".inv-card"), { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.out" }, 1.1)
      // one movement from the doorway to the reader's hands, without a stop on the way
      .fromTo(q(".inv-card"), { y: down, scale: small }, { y: 0, scale: 1, duration: 2, ease: "power3.inOut" }, 1.1)
      .set(seal, { y: toMiddle, scale: 1.55 }, 0)
      .to(q(".gate-title, .gate-cta"), { autoAlpha: 0, y: -18, duration: 0.5, ease: "power1.inOut" }, 0)
      // a tap may come while everybody is still arriving: the medallion finishes, and the two of them make way together, each a small step to their own side
      .to(q(".gate-seal"), { autoAlpha: 1, scale: 1, duration: 0.6 }, 0)
      .to(q(".gate-groom > *"), { x: 0, xPercent: -24, duration: 1.7, ease: "sine.inOut" }, 0.15)
      .to(q(".gate-bride > *"), { x: 0, xPercent: 24, duration: 1.7, ease: "sine.inOut" }, 0.15)
      .to(q(".gate-one > *"), { autoAlpha: 0, duration: 0.75, ease: "sine.inOut" }, 1.1)
      .fromTo(q(".gate-door-l"), { rotateY: -ajar }, { rotateY: -106, duration: 1.5, ease: "power1.inOut" }, 0.05)
      .fromTo(q(".gate-door-r"), { rotateY: ajar }, { rotateY: 106, duration: 1.5, ease: "power1.inOut" }, 0.05)
      .fromTo(q(".gate-burst"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: "power1.out" }, 0.3).fromTo(q(".gate-burst"), { scale: 0.16 }, { scale: 1, duration: 1.75, ease: "power2.in" }, 0.3)
      .to(q(".gate-scene"), { scale: Math.min(6, Math.max(3.4, (innerWidth * 1.1) / b.width)), duration: 2.05, ease: "power2.in" }, 0.4)
      .to(q(".gate-scene"), { autoAlpha: 0, duration: 0.8, ease: "sine.inOut" }, 1.65)
      // the courtyard they lead to, and the invitation walking out of it
      .fromTo(q(".inv-court"), { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.4, ease: "power2.out" }, 1.7)
      .to(q(".gate-burst"), { autoAlpha: 0, scale: 1.35, duration: 1.1, ease: "power2.out" }, 2.05)
      .fromTo(q(".inv-rays"), { opacity: 0 }, { opacity: 1, duration: 1.4 }, 2.1)
      // the covers fold back and the seal rises to its place
      .set(q(".inv-paper, .toran"), { visibility: "visible" }, 2.75)
      .from(q(".toran"), { y: -16, opacity: 0, duration: 0.9 }, 3.2)
      .to(q(".inv-cover-l"), { rotateY: -118, duration: 1.05, ease: "power2.inOut" }, 2.8)
      .to(q(".inv-cover-r"), { rotateY: 118, duration: 1.05, ease: "power2.inOut" }, 2.8)
      .to(q(".inv-cover"), { opacity: 0, duration: 0.5, ease: "sine.inOut" }, 3.4)
      .set(q(".inv-covers"), { visibility: "hidden" }, 3.92)
      .to(seal, { y: 0, scale: 1, duration: 1.05, ease: "power3.inOut" }, 2.85)
      // the words, one calm line after another
      .set(q(".inv-words"), { visibility: "visible" }, 3.2)
      .from(q(".inv-line"), { y: 14, opacity: 0, duration: 0.85, stagger: 0.19 }, 3.65)
      .from(q(".inv-him"), { xPercent: -60, opacity: 0, duration: 1.3 }, 3.5)
      .from(q(".inv-her"), { xPercent: 60, opacity: 0, duration: 1.3 }, 3.5)
      // opacity only: the Tab key can reach it from the start, but a finger cannot press what it does not see yet
      .set(q(".inv-enter"), { pointerEvents: "none" }, 0).from(q(".inv-enter"), { y: 14, opacity: 0, duration: 0.7 }, 5).set(q(".inv-enter"), { pointerEvents: "auto" }, 5.2);
  }
  /** A tap anywhere, or any key, brings the rest of the invitation at once. The second half of a double tap does not count. */
  const skip = () => { const t = show.current; if (state === "open" && !stage.opened && t?.isActive() && t.time() > 0.5) gsap.to(t, { timeScale: 9, duration: 0.25, overwrite: true }); };

  /** The card lifts away and the guest is in the courtyard. */
  function enter() {
    if (stage.opened) return;
    // Everything that waits for the guest starts here, inside their own tap, or phones would not allow music.
    stage.opened = true; stage.lenis?.start(); window.dispatchEvent(new Event(OPENED)); setTimeout(() => ScrollTrigger.refresh(), 1200);
    const el = root.current!, q = gsap.utils.selector(el);
    const finish = () => { document.documentElement.classList.remove("locked"); holdPage(el, false); setState("gone"); document.getElementById("main")?.focus({ preventScroll: true }); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
    show.current?.kill();
    const r = card.current!.getBoundingClientRect();
    shower(el, r.left + r.width / 2, r.top + r.height * 0.6, 40);
    show.current = gsap.timeline({ onComplete: finish })
      .to(card.current, { y: -r.bottom - 60, rotate: -2.5, scale: 0.94, duration: 0.95, ease: "power2.in" }, 0)
      .to(q(".inv-him"), { xPercent: -90, opacity: 0, duration: 0.6, ease: "power2.in" }, 0)
      .to(q(".inv-her"), { xPercent: 90, opacity: 0, duration: 0.6, ease: "power2.in" }, 0)
      .to(q(".inv-rays, .inv-court > i"), { opacity: 0, duration: 0.6 }, 0.2)
      .to(el, { autoAlpha: 0, duration: 0.75, ease: "power1.inOut" }, 0.5);
  }

  if (state === "gone") return null;
  const isOpen = state === "open";
  return (
    <>
    <div ref={root} id="gate" suppressHydrationWarning className={isOpen ? "opening" : ""} role="dialog" aria-modal="true" aria-label="Wedding invitation" onClick={skip} onKeyDown={(e) => { if (!e.repeat) skip(); }}>
      <div className="gate-scene">
        <div className="gate-sky" aria-hidden />
        <div className="gate-frame">
          <div className="gate-doors" aria-hidden>
            <span className="gate-glow" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {["l", "r"].map((s) => <span key={s} className={`gate-door gate-door-${s}`}><img src={`${P}door.webp`} alt="" /></span>)}
          </div>
          <picture>
            <source media="(min-aspect-ratio: 3/5)" srcSet={`${WALL}wide-m.webp 1600w, ${WALL}wide.webp 2560w`} sizes="(max-height: 500px) 60vw, max(210vh, 90vw)" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="gate-wall" src={`${WALL}tall-m.webp`} srcSet={`${WALL}tall-m.webp 1080w, ${WALL}tall.webp 1440w`} sizes="90vw" alt="" fetchPriority="high" />
          </picture>
          <Seal className="gate-seal" decorative={false} />
        </div>
        {/* the same frame once more, above the evening shade: the light of every lamp and window (evening.css) */}
        <div className="gate-frame gate-lamps" aria-hidden />
        {/* above the evening shade: they stand in the light of the lamps */}
        <div className="gate-frame gate-people">
          <div className="gate-one gate-bride"><Character who="bride" look="lagan" role="gate" eager mood={isOpen ? "greet" : "glance"} dir={-1} /></div>
          <div className="gate-one gate-groom"><Character who="groom" look="lagan" role="gate" eager mood={isOpen ? "greet" : "glance"} dir={1} /></div>
        </div>
      </div>
      <div className="gate-switches"><LangSwitch long /><ToneSwitch /></div>
      <div className="gate-burst" aria-hidden />
      <div className="gate-title">
        <p className="gate-hindi" lang="hi">शुभ विवाह</p>
        <p className="gate-names"><span>{couple.groom.name}</span> <span><i>&amp;</i> {couple.bride.name}</span></p>
        <p className="gate-date">{wedding.dateLabel}</p>
      </div>
      <div className="gate-cta"><p className="gate-over">{gate.overline}</p><PalaceButton onClick={open}>{gate.button}</PalaceButton></div>
      {state !== "closed" && <InvitationCard ref={card} out={isOpen} draw={isOpen ? "go" : "wait"} onEnter={enter} />}
      <PetalAnimation petals={18} dust={20} />
    </div>
    <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: FIRST }} />
    </>
  );
}
