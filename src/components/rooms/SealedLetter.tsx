"use client";
import { useRef } from "react";
import { wedding } from "@/config/wedding";
import { gsap, useMotion } from "@/lib/motion";
import { WaxSeal } from "./art";

export const LETTERS = `${wedding.couple.groom.name[0]}&${wedding.couple.bride.name[0]}`;

/** The reply on its way: the letter goes into its envelope, the flap comes down and the wax is pressed.
 *  Shown only after the server has confirmed that the reply was stored. Without motion it is simply sealed. */
export function SealedLetter({ onSealed }: { onSealed: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useMotion(root, (q) => {
    gsap.timeline({ delay: 0.35 })
      .set(q(".env-flap"), { rotateX: 180, zIndex: 0 }).set(q(".env-seal"), { opacity: 0 })
      .fromTo(q(".env"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 0)
      .fromTo(q(".env-letter"), { yPercent: -92, rotate: -2 }, { yPercent: -92, rotate: 0, duration: 0.7, ease: "power2.out" }, 0)
      .to(q(".env-letter"), { yPercent: 0, duration: 1, ease: "power2.inOut" }, 0.85)
      .to(q(".env-flap"), { rotateX: 90, duration: 0.32, ease: "power2.in" }, 1.75).set(q(".env-flap"), { zIndex: 4 }).to(q(".env-flap"), { rotateX: 0, duration: 0.42, ease: "power2.out" })
      .fromTo(q(".env-seal"), { scale: 2.3, rotate: -28 }, { scale: 1, rotate: -8, opacity: 1, duration: 0.42, ease: "power3.in" }, "+=0.12")
      .to(q(".env"), { scale: 0.965, duration: 0.09, yoyo: true, repeat: 1, ease: "power1.inOut" }).call(onSealed);
  });
  return (
    <div ref={root} className="env-stage" aria-hidden>
      <div className="env">
        <span className="env-back" /><span className="env-letter"><b>{LETTERS}</b><i /><i /><i /></span>
        <svg className="env-front" viewBox="0 0 300 200" preserveAspectRatio="none"><path d="M0 0L150 112L0 200Z" fill="#f3e0b8" /><path d="M300 0L150 112L300 200Z" fill="#efd9ab" /><path d="M0 200L132 98Q150 86 168 98L300 200Z" fill="#fbeed0" stroke="#c98f34" strokeWidth="1" /></svg>
        <span className="env-flap"><svg viewBox="0 0 300 130" preserveAspectRatio="none"><path d="M0 0H300L166 122Q150 134 134 122Z" fill="#fdf4dd" stroke="#c98f34" strokeWidth="1.500" /><path d="M16 5H284L160 116Q150 124 140 116Z" fill="none" stroke="#c98f34" strokeWidth=".8" opacity=".7" /></svg><span className="env-lining" /></span>
        <WaxSeal letters={LETTERS} className="env-seal" />
      </div>
    </div>
  );
}
