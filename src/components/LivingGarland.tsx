"use client";
import { onScreen } from "@/lib/onScreen";
import { useEffect, useRef } from "react";
import { hang, loadFlowers, type HangOptions } from "@/lib/garland";

/** Hangs garlands of real flowers over the element it sits in (src/lib/garland.ts). They rest off screen, and hang still when motion is unwelcome.
 *  `ropes` and `pins` are read once: change `key` to lay them out differently. */
export function LivingGarland({ ropes, pins, room, still, mirror, className = "" }: Pick<HangOptions, "ropes" | "pins" | "room" | "still" | "mirror"> & { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const soon = setTimeout(() => loadFlowers().catch(() => {}), 300); // ready before the first one is reached
    const c = ref.current!, box = c.parentElement!; let g: ReturnType<typeof hang> | null = null; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the flowers are fetched when the first garland comes near the screen
    const near = onScreen((e) => { if (!e.isIntersecting) return; near.disconnect(); g = hang(c, box, { ropes, pins, room, mirror, still: still || calm, onDrawn: () => c.classList.add("is-hung") }); see.observe(box); ro.observe(box); }, { rootMargin: "60% 40%" });
    const see = onScreen((e) => g?.run(e.isIntersecting), { rootMargin: "80px" }), ro = new ResizeObserver(() => g?.size()); near.observe(box);
    return () => { clearTimeout(soon); near.disconnect(); see.disconnect(); ro.disconnect(); g?.end(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={ref} aria-hidden className={`living-garland ${className}`} />;
}
