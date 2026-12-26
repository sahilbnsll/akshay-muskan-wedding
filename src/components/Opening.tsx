"use client";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { gsap, OPENED, stage } from "@/lib/motion";
import type { Mood } from "@/lib/puppet";
import { Couple } from "./Character";
import { Flourish, Jaali } from "./ornaments";
import { PetalField } from "./PetalField";
import { SceneVideo } from "./SceneVideo";

const { groom, bride } = wedding.couple;

export function Opening() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const busy = useRef(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!gone) { html.classList.add("sealed"); history.scrollRestoration = "manual"; }
    return () => html.classList.remove("sealed");
  }, [gone]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".op-title > *", { y: 26, autoAlpha: 0, stagger: 0.12, duration: 0.9 }, 0.1)
        .from(".op-couple .couple-groom", { xPercent: -190, duration: 1.5, ease: "power2.out" }, 0.1)
        .from(".op-couple .couple-bride", { xPercent: 190, duration: 1.5, ease: "power2.out", onComplete: () => setMood("glance") }, 0.1)
        .from(".envelope", { y: 160, autoAlpha: 0, duration: 1.1 }, 0.35)
        .from(".op-cta", { autoAlpha: 0, y: 14, duration: 0.6 }, 0.9);
    }, root);
    return () => ctx.revert();
  }, []);

  const finish = () => {
    stage.opened = true;
    setGone(true);
    window.dispatchEvent(new Event(OPENED));
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => target.scrollIntoView());
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  const open = () => {
    if (busy.current) return;
    busy.current = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    const q = gsap.utils.selector(root);
    gsap.timeline({ onComplete: finish })
      .to(q(".op-cta"), { autoAlpha: 0, y: 10, duration: 0.25, overwrite: true }, 0)
      .to(q(".seal"), { scale: 1.15, rotate: -14, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, 0)
      .to(q(".flap"), { rotateX: 180, duration: 0.7, ease: "power2.inOut" }, 0.2)
      .set(q(".flap"), { zIndex: 0 }, 0.62)
      .to(q(".op-title"), { autoAlpha: 0, y: -24, duration: 0.4 }, 0.5)
      .to(q(".card"), { yPercent: -88, duration: 0.8, ease: "power3.out" }, 0.75)
      .add(() => { stage.opened = true; window.dispatchEvent(new Event(OPENED)); }, 1.45)
      .fromTo(root.current, { "--hole": "0vmax" }, { "--hole": "340vmax", duration: 1.15, ease: "power2.in" }, 1.35)
      .to(root.current, { autoAlpha: 0, duration: 0.35 }, 2.2);
  };

  if (gone) return null;
  return (
    <div ref={root} id="opening" role="dialog" aria-modal="true" aria-label="Wedding invitation">
      <Jaali className="op-jaali" />
      <div className="toran" aria-hidden />
      <PetalField petals={12} dust={34} />
      <div className="op-inner">
        <div className="op-title">
          <p className="font-hindi op-shubh" lang="hi">शुभ विवाह</p>
          <p className="op-lead">The Wedding Celebration of</p>
          <p className="op-names">{groom.name} <span className="amp">&amp;</span> {bride.name}</p>
        </div>
        <div className="op-stage">
          <SceneVideo clip="reveal">
            <div className="op-couple"><Couple mood={mood} eager /></div>
          </SceneVideo>
          <div className="envelope">
            <div className="env-back" />
            <div className="flap"><svg viewBox="0 0 460 190" preserveAspectRatio="none" aria-hidden><path d="M0 0H460L246 178Q230 192 214 178Z" fill="#8c2a35" /><path d="M14 6H446L240 168Q230 176 220 168Z" fill="none" stroke="#e3be73" strokeWidth="1.5" /></svg></div>
            <div className="card">
              <Flourish />
              <span className="card-names">{groom.name} <i>&amp;</i> {bride.name}</span>
              <span>{wedding.dateLabel}</span>
            </div>
            <svg className="env-front" viewBox="0 0 460 300" preserveAspectRatio="none" aria-hidden>
              <path d="M0 0L200 158V300H0ZM460 0L260 158V300H460Z" fill="#751f2b" />
              <path d="M0 300L208 142Q230 126 252 142L460 300Z" fill="#852633" />
              <path d="M12 300L212 148Q230 135 248 148L448 300" fill="none" stroke="#e3be73" strokeWidth="1.5" opacity=".75" />
            </svg>
            <div className="seal" aria-hidden><span>{groom.name[0]}<i>&amp;</i>{bride.name[0]}</span></div>
          </div>
        </div>
        <button type="button" className="btn btn-gold op-cta" onClick={open}>Open Our Invitation</button>
      </div>
    </div>
  );
}
