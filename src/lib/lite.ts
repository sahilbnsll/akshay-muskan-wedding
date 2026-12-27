/**
 * For phones that cannot keep up. While the guest scrolls, the time between two pictures is watched; if it stays too long, everything that
 * only decorates (petals, garlands, figures standing about) moves on every second picture from then on, and the scrolling gets the rest.
 */
export const lite = { on: false };
/** The least time between two pictures of something decorative, in milliseconds. */
export const beat = (full: number) => (lite.on ? 30 : full);

export function watchPace() {
  let last = 0, mean = 16, slow = 0, moved = 0, raf = 0; const from = performance.now() + 4000; // the first seconds belong to loading
  const tick = (now: number) => {
    const gap = now - last; last = now; if (lite.on || now - moved > 400) { raf = 0; return; }
    if (gap < 250 && now > from) { mean += (gap - mean) * 0.08; slow = mean > 27 ? slow + 1 : 0; if (slow > 40) { lite.on = true; document.documentElement.dataset.lite = ""; } }
    raf = requestAnimationFrame(tick);
  };
  const go = () => { moved = performance.now(); if (!raf && !lite.on) { last = moved; raf = requestAnimationFrame(tick); } };
  addEventListener("scroll", go, { passive: true }); return () => { cancelAnimationFrame(raf); removeEventListener("scroll", go); };
}
