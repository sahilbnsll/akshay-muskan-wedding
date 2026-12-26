"use client";
/**
 * The website is one long page with one stage behind it. Each section names the scene it plays in
 * (data-scene), and the stage opens the next scene through a growing palace arch while the guest scrolls.
 * This file holds the arch itself and the way to travel to a section from the menu.
 */
import { stage } from "./motion";

/** A cusped palace arch: straight jambs, then scallops up to a point. `y` is the floor it stands on. */
export function archPath(x: number, y: number, w: number, h: number) {
  const s = w / 2, spring = y - h + s * 1.15, n = (v: number) => v.toFixed(1);
  // the left half of the head, from the spring line to the point, in half-widths
  const head: [number, number][] = [[-1, 0], [-0.9, 0.42], [-0.62, 0.74], [-0.27, 0.95], [0, 1.15]];
  const go = (a: [number, number], b: [number, number]) => { const r = Math.hypot(b[0] - a[0], b[1] - a[1]) * s * 0.56; return `A${n(r)} ${n(r)} 0 0 1 ${n(x + b[0] * s)} ${n(spring - b[1] * s)}`; };
  const right = head.map(([a, b]) => [-a, b] as [number, number]).reverse();
  return `M${n(x - s)} ${n(y)}V${n(spring)}${head.slice(1).map((p, i) => go(head[i], p)).join("")}${right.slice(1).map((p, i) => go(right[i], p)).join("")}V${n(y)}Z`;
}
/** A plain doorway, for the real resort. */
export const doorPath = (x: number, y: number, w: number, h: number) => `M${(x - w / 2).toFixed(1)} ${y.toFixed(1)}V${(y - h).toFixed(1)}H${(x + w / 2).toFixed(1)}V${y.toFixed(1)}Z`;

export const TRAVEL = "journey:travel";
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where a section wants to be read from: past its opening arch, or at its very top when it fills the screen itself. */
export function restingPlace(el: HTMLElement) {
  const rest = el.querySelector("[data-rest]"); if (rest) return rest.getBoundingClientRect().top + scrollY - innerHeight * 0.24;
  const top = el.getBoundingClientRect().top + scrollY, room = el.closest<HTMLElement>("[data-scene]");
  if (room === el && !el.hasAttribute("data-pin")) { const first = el.querySelector<HTMLElement>(".room-body > *"); if (first) return first.getBoundingClientRect().top + scrollY - 76; }
  return el.hasAttribute("data-pin") || el.classList.contains("cs-event") ? top + 2 : top - 90;
}
export function jumpTo(y: number) { stage.lenis?.resize(); if (stage.lenis) stage.lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); }

/** Goes to a section: the current scene opens straight onto the chosen one, however far away it is. */
export function travelTo(id: string, push = true) {
  const el = document.getElementById(id); if (!el) return false;
  if (push && location.hash !== `#${id}`) history.pushState(null, "", id === "home" ? location.pathname : `#${id}`);
  const land = () => { const to = document.getElementById(id); if (!to) return; const h = to.querySelector<HTMLElement>("h1, h2") ?? to; if (!h.hasAttribute("tabindex")) h.tabIndex = -1; h.focus({ preventScroll: true }); };
  if (calm()) { jumpTo(restingPlace(el)); land(); return true; }
  dispatchEvent(new CustomEvent(TRAVEL, { detail: { el, land } }));
  return true;
}
