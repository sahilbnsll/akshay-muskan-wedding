"use client";
import { useEffect, useLayoutEffect, useSyncExternalStore, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}
export { gsap, ScrollTrigger };

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Runs a GSAP setup scoped to `ref`, only when motion is welcome, and cleans itself up. */
export function useMotion(ref: RefObject<HTMLElement | null>, setup: (q: gsap.utils.SelectorFunc) => void | (() => void)) {
  useIso(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => setup(gsap.utils.selector(ref)), ref);
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

const RM = "(prefers-reduced-motion: reduce)";
export const useReducedMotion = () =>
  useSyncExternalStore(
    (cb) => { const m = matchMedia(RM); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(RM).matches,
    () => false,
  );

/** Tiny store for the one Lenis instance and the "invitation opened" moment. */
export const stage: { lenis: Lenis | null; opened: boolean } = { lenis: null, opened: false };
export const OPENED = "invitation:opened";
export function onOpened(cb: () => void) {
  if (stage.opened) { cb(); return () => {}; }
  window.addEventListener(OPENED, cb, { once: true });
  return () => window.removeEventListener(OPENED, cb);
}
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (stage.lenis) stage.lenis.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView();
}
