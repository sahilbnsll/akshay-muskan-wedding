"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { wedding, type GalleryItem } from "@/config/wedding";
import { gsap, stage, useMotion } from "@/lib/motion";
import { archPath, Flourish, LotusEdge } from "./ornaments";

const items = wedding.gallery;
const TINTS = ["#e9b99d", "#c9d3c0", "#ecd3a0", "#e5b7ac"];

function Frame({ item, index, large }: { item: GalleryItem; index: number; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (item.src && !failed) return <Image src={item.src} alt={item.alt} fill sizes={large ? "95vw" : "(max-width: 760px) 50vw, 33vw"} style={{ objectFit: large ? "contain" : "cover" }} onError={() => setFailed(true)} />;
  return (
    <div className="ph" style={{ background: TINTS[index % TINTS.length] }}>
      <svg viewBox="0 0 120 150" aria-hidden><path d={archPath(120, 150, 3)} fill="none" stroke="currentColor" strokeWidth="1.500" /><path d={archPath(120, 150, 10)} fill="#fff7ea" opacity=".45" /><circle cx="48" cy="92" r="12" fill="currentColor" opacity=".5" /><circle cx="73" cy="95" r="12" fill="currentColor" opacity=".35" /><path d="M26 138c0-22 44-22 44 0M52 138c0-20 42-20 42 0" fill="currentColor" opacity=".3" /></svg>
      <p><b>{item.category}</b><span>Your photo goes here</span></p>
    </div>
  );
}

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const swipe = useRef(0);
  const step = (d: number) => setAt((i) => (i === null ? i : (i + d + items.length) % items.length));

  useMotion(root, (q) => {
    gsap.from(q(".gallery-head > *"), { y: 40, autoAlpha: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: q(".gallery-head")[0], start: "top 82%" } });
    (q(".tile") as HTMLElement[]).forEach((el, i) => {
      gsap.fromTo(el, { clipPath: i % 2 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, delay: (i % 4) * 0.08, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 92%" } });
      gsap.fromTo(el.querySelector(".tile-in"), { yPercent: -5, scale: 1.14 }, { yPercent: 5, scale: 1.14, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });

  const isOpen = at !== null;
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (isOpen && !d.open) { d.showModal(); stage.lenis?.stop(); }
    if (!isOpen && d.open) d.close();
    if (!isOpen) return;
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [isOpen]);

  return (
    <section ref={root} id="gallery" className="gallery" aria-labelledby="gallery-title">
      <LotusEdge color="#fff7ea" />
      <div className="wrap">
        <header className="gallery-head"><h2 id="gallery-title">Moments Along the Way</h2><Flourish /></header>
        <ul className="tiles">
          {items.map((it, i) => (
            <li key={i} className={`tile ${it.shape}`}>
              <button type="button" onClick={() => setAt(i)} aria-label={`Open ${it.category.toLowerCase()}, ${i + 1} of ${items.length}`}>
                <span className="tile-in"><Frame item={it} index={i} /></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog ref={dialog} className="lightbox" aria-label="Photo viewer" data-lenis-prevent onClose={() => { setAt(null); stage.lenis?.start(); }} onClick={(e) => { if (e.target === e.currentTarget) setAt(null); }}
        onPointerDown={(e) => { swipe.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - swipe.current; if (Math.abs(d) > 60) step(d < 0 ? 1 : -1); }}>
        {at !== null && (
          <>
            <figure key={at}><div className={`lb-frame ${items[at].shape}`}><Frame item={items[at]} index={at} large /></div><figcaption aria-live="polite">{items[at].category} <span>{at + 1} / {items.length}</span></figcaption></figure>
            <button type="button" className="lb-btn prev" onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft /></button>
            <button type="button" className="lb-btn next" onClick={() => step(1)} aria-label="Next photo"><ChevronRight /></button>
            <button type="button" className="lb-btn close" onClick={() => setAt(null)} aria-label="Close"><X /></button>
          </>
        )}
      </dialog>
    </section>
  );
}
