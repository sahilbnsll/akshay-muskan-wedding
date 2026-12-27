import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
/** Daylight or evening. The colours of each are in src/app/evening.css; the choice is kept for the next visit. */
export type Tone = "day" | "evening";
export const TONE = "palace:tone";
const ears = new Set<() => void>(), now = (): Tone => (document.documentElement.dataset.tone === "evening" ? "evening" : "day");
export const useTone = () => useSyncExternalStore((f) => { ears.add(f); return () => ears.delete(f); }, now, () => "day" as Tone);
let run = 0;
/** Changes it. The new light spreads over the page from where the guest tapped; without motion, or in an older browser, it simply changes. */
export function setTone(to: Tone, x = innerWidth / 2, y = 0) {
  const root = document.documentElement, put = () => { root.dataset.tone = to; document.querySelector('meta[name="theme-color"]')?.setAttribute("content", to === "evening" ? "#1a0a1c" : "#5a1522"); flushSync(() => ears.forEach((f) => f())); };
  try { localStorage.setItem(TONE, to); } catch { /* private window */ }
  if (to === now()) return; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) { put(); return; }
  root.classList.add("dusk"); const me = ++run, t = document.startViewTransition(put), r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 850, easing: "cubic-bezier(.45, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }), () => {}); t.finished.finally(() => { if (me === run) root.classList.remove("dusk"); });
}
