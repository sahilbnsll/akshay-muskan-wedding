import { jumpTo } from "./journey";
import { ScrollTrigger, stage } from "./motion";

/** Keeps the guest where they are when a tablet is turned or the language is changed: the page gets another length then, and the same number of pixels would be another ceremony. */
export function keepPlace() {
  let wide = innerWidth, place: { el: HTMLElement; share: number } | null = null, soon = 0, due = 0, busy = false;
  const span = (el: HTMLElement) => Math.max(1, el.offsetHeight - innerHeight), top = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY;
  const note = () => {
    if (busy || innerWidth !== wide) return; place = null; // a scroll that the turning itself causes says nothing
    for (const el of document.querySelectorAll<HTMLElement>("[data-scene]")) { const t = el.getBoundingClientRect().top; if (t > innerHeight * 0.35) break; place = { el, share: -t / span(el) }; }
  };
  const later = () => { due ||= window.setTimeout(() => { due = 0; note(); }, 140); }; // a few times a second is enough
  const back = () => { if (place && stage.opened) jumpTo(Math.max(0, top(place.el) + place.share * span(place.el))); };
  const turned = (e: Event) => {
    if (innerWidth === wide && e.isTrusted) return; // only the browser's own bar has moved
    busy = true; clearTimeout(soon); requestAnimationFrame(back);
    soon = window.setTimeout(() => { ScrollTrigger.refresh(); back(); wide = innerWidth; requestAnimationFrame(() => { busy = false; }); }, 260);
  };
  addEventListener("scroll", later, { passive: true }); addEventListener("resize", turned); note();
  return () => { clearTimeout(soon); clearTimeout(due); removeEventListener("scroll", later); removeEventListener("resize", turned); };
}
