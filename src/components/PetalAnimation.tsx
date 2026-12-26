"use client";
import { onScreen } from "@/lib/onScreen";
import { useEffect, useRef } from "react";
import { startPetals, type Air, type Burst, type Petals } from "@/lib/petals";

export type { Burst } from "@/lib/petals";
const SHOWER = "petals:shower";
/** Ask the petal layer inside `host`, or else the one behind the whole page, for a burst at viewport coordinates. */
export const shower = (host: HTMLElement, x: number, y: number, n = 26, type: Burst = "petals") => (host.querySelector(".petal-field") ?? document.querySelector(".journey-stage .petal-field"))?.parentElement?.dispatchEvent(new CustomEvent(SHOWER, { detail: { x, y, n, type } }));

/** The drift that suits each kind of handful. */
const DRIFT: Record<Burst, Air> = { petals: "petals", marigold: "marigold", leaf: "garden", gold: "sparkle", haldi: "marigold", confetti: "bunting" };
type Props = { /** How many drift by on a wide screen; the room's own number if left out. */ petals?: number; dust?: number; mix?: Burst; air?: Air; /** Off while the scene is far away. */ live?: boolean; /** Where embers rise from, as shares of the frame. */ fire?: [number, number]; className?: string };

/** Real petals in the air (src/lib/petals.ts). Rests whenever it is off screen, and stays away when motion is unwelcome. */
export function PetalAnimation({ petals, dust = 0, mix = "petals", air, live = true, fire, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null), drift = useRef<Petals | null>(null), mood = air ?? DRIFT[mix], first = useRef(mood);
  useEffect(() => { first.current = mood; drift.current?.air(mood); }, [mood]);
  useEffect(() => {
    const c = ref.current, host = c?.parentElement; if (!live || !c || !host || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const p = startPetals(c, host, { air: first.current, count: petals, dust, early: !!c.closest("#gate"), fire }); if (!p) return; drift.current = p;
    const burst = (e: Event) => { const d = (e as CustomEvent).detail as { x: number; y: number; n: number; type: Burst }; p.burst(d.x, d.y, d.n, d.type); };
    host.addEventListener(SHOWER, burst); const ro = new ResizeObserver(p.size); ro.observe(host);
    const io = onScreen((e) => p.run(e.isIntersecting)); io.observe(c);
    return () => { drift.current = null; host.removeEventListener(SHOWER, burst); ro.disconnect(); io.disconnect(); p.end(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [petals, dust, live]);
  return <canvas ref={ref} aria-hidden className={`petal-field ${className}`} />;
}
