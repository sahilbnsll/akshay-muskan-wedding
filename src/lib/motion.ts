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

export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Runs a GSAP setup scoped to `ref`, only when motion is welcome, and cleans itself up. */
export function useMotion(ref: RefObject<HTMLElement | null>, setup: (q: gsap.utils.SelectorFunc) => void | (() => void)) {
  useIsoLayoutEffect(() => {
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
/** opened is false only while the palace gate is closed on a first visit to the home page. */
export const stage: { lenis: Lenis | null; opened: boolean } = { lenis: null, opened: true };
export const OPENED = "invitation:opened";
export function onOpened(cb: () => void) {
  if (stage.opened) { cb(); return () => {}; }
  let ctx: gsap.Context | null = null; // animations started later still clean up with their component
  const run = () => { ctx = gsap.context(cb); };
  window.addEventListener(OPENED, run, { once: true });
  return () => { window.removeEventListener(OPENED, run); ctx?.revert(); };
}
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  // A plain number, not the element: Lenis would add its own idea of the scroll position, which is stale right after the page got shorter.
  if (stage.lenis) stage.lenis.scrollTo(el.getBoundingClientRect().top + scrollY, { duration: 1.4 });
  else el.scrollIntoView();
}
