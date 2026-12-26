"use client";
import type { Rope } from "@/lib/garland";
import { LivingGarland } from "../LivingGarland";

/** Marigolds and mango leaves tied over a doorway: `swags` curves side by side, with a string of `drop` flowers falling where they meet. */
const toran = (swags: number, drop: number) => (w: number): Rope[] => {
  const sw = w / swags, d = Math.max(12, Math.min(30, sw * 0.165)), y = d * 0.45, of: Rope["of"] = ["marigold", "marigold", "gold"];
  return [
    ...Array.from({ length: swags + 1 }, (_, i): Rope => ({ a: [i * sw, y], len: drop * d * 0.72, d: d * 0.92, of: i % 2 ? ["gold", "marigold"] : ["marigold", "gold"], tip: "leaf" })),
    ...Array.from({ length: swags }, (_, i): Rope => ({ a: [i * sw, y], b: [(i + 1) * sw, y], len: sw * 1.15, d, of, leaves: 3, knot: i % 2 ? "gold" : "marigold" })),
  ];
};
export const Garland = ({ swags = 4, drop = 3, className = "" }: { swags?: number; drop?: number; className?: string }) => (
  <span className={`swag ${className}`} style={{ aspectRatio: `${swags * 100} / ${56 + drop * 17}` }} aria-hidden><LivingGarland ropes={toran(swags, drop)} /></span>
);

/** A row of swags right across the page, as many as fit. */
export const GarlandRow = () => <span className="garland-row" aria-hidden><LivingGarland ropes={(w) => toran(Math.max(3, Math.round(w / 118)), 3)(w)} room={24} /></span>;
