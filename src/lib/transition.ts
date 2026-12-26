"use client";
import { onScreen } from "./onScreen";
import { gsap } from "./motion";

/** Lenis-friendly class toggle for scenes that should only animate while visible. */
export function whileVisible(el: Element, cb: (on: boolean) => void, margin = "0px") {
  const io = onScreen((e) => cb(e.isIntersecting), { rootMargin: margin });
  io.observe(el);
  return () => io.disconnect();
}
/** The standard way anything enters a room: rising gently, one after another.
 *  Opacity only, never visibility: links must stay reachable with the Tab key and by screen readers before they appear. */
export const enter = (targets: gsap.TweenTarget, trigger: Element, extra: gsap.TweenVars = {}) =>
  gsap.from(targets, { y: 44, opacity: 0, duration: 0.95, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger, start: "top 82%" }, ...extra });
