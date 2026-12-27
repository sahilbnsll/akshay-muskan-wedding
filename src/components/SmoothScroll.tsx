"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, onOpened, ScrollTrigger, stage } from "@/lib/motion";
import { keepPlace } from "@/lib/place";
import { watchPace } from "@/lib/lite";

export function SmoothScroll() {
  useEffect(keepPlace, []);
  useEffect(watchPace, []);
  useEffect(() => {
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = (stage.lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 }));
    if (!stage.opened) lenis.stop();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(250, 33); // after a long pause movements go on where they were instead of skipping ahead
    const off = onOpened(() => lenis.start()); // the doors refresh the page themselves (Gate.tsx)
    return () => { off(); gsap.ticker.remove(tick); lenis.destroy(); stage.lenis = null; };
  }, []);
  return null;
}
