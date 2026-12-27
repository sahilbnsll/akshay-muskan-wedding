"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { wedding, type GalleryCategory, type GalleryItem } from "@/config/wedding";
import { gsap, ScrollTrigger, stage, useMotion } from "@/lib/motion";
import { enter } from "@/lib/transition";
import { CharacterGuide } from "../characters/CharacterGuide";
import { Heading } from "../palace/pieces";
import { Room } from "../palace/Room";
import { GiltFrame, PORTRAITS } from "../rooms/Portrait";
import { FrameContent, type Hung } from "./GalleryFrames";

/** Real photographs, as soon as any item in wedding.gallery has a src. Until then the painted portraits hang here. */
const photos: Hung[] = wedding.gallery.filter((g): g is GalleryItem & { src: string } => !!g.src).map((g, i) => ({ key: `${i}-${g.src}`, label: g.category, photo: g }));
const portraits: Hung[] = PORTRAITS.map((p, i) => ({ key: `${p.look}-${i}`, label: p.label, portrait: p }));
const categoryOf = (h: Hung) => ("photo" in h ? h.photo.category : null);

export function PalaceGallery() {
  const root = useRef<HTMLDivElement>(null), grid = useRef<HTMLUListElement>(null), dialog = useRef<HTMLDialogElement>(null), swipe = useRef<[number, number] | null>(null), dragged = useRef(false), opener = useRef<HTMLElement | null>(null);
  const [cat, setCat] = useState<"All" | GalleryCategory>("All"), [at, setAt] = useState<number | null>(null), [dir, setDir] = useState(1), [gone, setGone] = useState<string[]>([]);
  const there = photos.filter((p) => !gone.includes(p.key)), painted = !there.length, all = painted ? portraits : there;
  const cats = ["All", ...new Set(there.map(categoryOf))] as ("All" | GalleryCategory)[];
  const items = all.filter((h) => cat === "All" || categoryOf(h) === cat), noun = painted ? "portrait" : "photo";
  const step = (d: number) => { setDir(d); setAt((i) => (i === null ? i : (i + d + items.length) % items.length)); };

  useMotion(root, (q) => {
    enter(q(".heading > *"), q(".heading")[0]);
    (q(".hung") as HTMLElement[]).forEach((el, i) => {
      // Each picture settles on its nail, and the wall has depth: the small ones pass a little faster than the large ones.
      gsap.from(el.firstElementChild, { rotate: i % 2 ? 5 : -5, y: 46, opacity: 0, duration: 1.3, delay: (i % 3) * 0.08, ease: "back.out(1.5)", transformOrigin: "50% -20%", scrollTrigger: { trigger: el, start: "top 94%" } });
      const far = parseFloat(getComputedStyle(el).getPropertyValue("--drift")) || 0; // set for each place on the wall in rooms.css
      if (far) gsap.fromTo(el, { y: far }, { y: -far, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.4 } });
    });
  });
  function choose(c: typeof cat) {
    if (c === cat) return;
    setCat(c);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      const faces = [...grid.current!.children].map((li) => li.firstElementChild!);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) gsap.fromTo(faces, { y: 26, opacity: 0, rotate: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.05, ease: "power3.out", overwrite: true });
      else gsap.set(faces, { clearProps: "all" });
    });
  }
  const isOpen = at !== null;
  useEffect(() => {
    const d = dialog.current; if (!d) return;
    if (isOpen && !d.open) { d.showModal(); stage.lenis?.stop(); }
    if (!isOpen && d.open) d.close();
    if (!isOpen) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setAt(null); return; } const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (n) { setDir(n); setAt((i) => (i === null ? i : (i + n + items.length) % items.length)); } };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [isOpen, items.length]);

  const open = at !== null ? items[at] : undefined;
  return (
    <Room id="gallery" nav="gallery" scene="mehendi" label="photos-title">
      <div ref={root} className="wrap">
        <div className="center"><Heading id="photos-title" title="Our Memories" hindi="हमारी यादें"><p>{painted ? "Every palace has its wall of portraits. Ours is painted, for now." : "Every palace has its wall of portraits. This one is ours."}</p></Heading></div>
        {cats.length > 2 && <div className="chips" role="group" aria-label="Show">{cats.map((c) => <button key={c} type="button" className="chip" aria-pressed={c === cat} onClick={() => choose(c)}>{c}</button>)}</div>}
        <div className="salon">
          <ul ref={grid} role="list" className={painted ? "salon-hang" : "salon-photos"}>
            {items.map((h, i) => (
              <li key={h.key} className={`hung ${"portrait" in h ? `hung-${i + 1}` : `hung-${h.photo.shape}`}`}>
                <button type="button" onClick={(e) => { opener.current = e.currentTarget; setAt(i); }} aria-label={"portrait" in h ? `Open the painted portrait: ${h.label}` : `Open ${h.label} photo, ${i + 1} of ${items.length}`}>
                  <GiltFrame shape={"portrait" in h ? h.portrait.frame : h.photo.shape}><FrameContent item={h} sizes="(max-width: 520px) 88vw, (max-width: 960px) 45vw, 340px" onMissing={() => setGone((g) => [...g, h.key])} /></GiltFrame>
                  {painted && <span className="plaque" aria-hidden>{h.label}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {painted
          ? <CharacterGuide who="bride" look="mehendi" side="right" mood="talk" role="gallery">These are illustrations, not photographs. The real ones join them after the wedding.</CharacterGuide>
          : <CharacterGuide who="bride" look="mehendi" side="right" mood="welcome" role="gallery">Tap a picture to see it properly.</CharacterGuide>}
      </div>
      <dialog ref={dialog} className="lightbox" aria-label={painted ? "Portrait viewer" : "Photo viewer"} data-lenis-prevent onClose={() => { setAt(null); stage.lenis?.start(); opener.current?.focus({ preventScroll: true }); }} onClick={(e) => {
        // Beside the picture closes it. On the picture itself, or at the end of a drag with the mouse, it stays.
        const r = e.currentTarget.querySelector(".lb-photo")?.getBoundingClientRect(), inside = r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
        if (e.target === e.currentTarget && !inside && !dragged.current) setAt(null);
      }}
        onPointerDown={(e) => { swipe.current = [e.clientX, e.clientY]; dragged.current = false; }} onPointerUp={(e) => { if (!swipe.current) return; const dx = e.clientX - swipe.current[0], dy = e.clientY - swipe.current[1]; swipe.current = null; dragged.current = Math.hypot(dx, dy) > 10; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1); }}>
        {open && at !== null && (
          <>
            <figure key={at} style={{ "--from": `${dir * 40}px` } as React.CSSProperties}><div className={`lb-photo lb-${"portrait" in open ? "painted" : open.photo.shape}`}><FrameContent item={open} sizes="95vw" contain /></div><figcaption>{open.label} <span>{`${painted ? "Painted portrait" : "Photo"} ${at + 1} of ${items.length}`}</span></figcaption></figure>
            {/* the figure is new for every picture, so the change is told from here */}
            <p className="sr-only" aria-live="polite" aria-atomic>{open.label} <span>{`${painted ? "Painted portrait" : "Photo"} ${at + 1} of ${items.length}`}</span></p>
            {items.length > 1 && <button type="button" className="lb-btn prev" onClick={() => step(-1)} aria-label={`Previous ${noun}`}><ChevronLeft aria-hidden /></button>}
            {items.length > 1 && <button type="button" className="lb-btn next" onClick={() => step(1)} aria-label={`Next ${noun}`}><ChevronRight aria-hidden /></button>}
            <button type="button" className="lb-btn close" onClick={() => setAt(null)} aria-label="Close"><X aria-hidden /></button>
          </>
        )}
      </dialog>
    </Room>
  );
}
