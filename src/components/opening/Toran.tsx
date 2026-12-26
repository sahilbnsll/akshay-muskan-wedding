"use client";
import { LivingGarland } from "../LivingGarland";
import type { Rope } from "@/lib/garland";

/** A marigold toran in two swags, tied at the medallion in the middle, with a string of flowers falling at each corner. For the head of the invitation card, 340 wide. */
const ropes = (w: number): Rope[] => {
  const u = w / 340, d = 17 * u, of: Rope["of"] = ["marigold", "gold", "marigold"];
  return [
    { a: [10 * u, 10 * u], len: 58 * u, d: d * 0.94, of, tip: "leaf" }, { a: [330 * u, 10 * u], len: 58 * u, d: d * 0.94, of, tip: "leaf" },
    { a: [10 * u, 9 * u], b: [138 * u, 9 * u], len: 143 * u, d, of, leaves: 3, knot: "gold" }, { a: [330 * u, 9 * u], b: [202 * u, 9 * u], len: 143 * u, d, of, leaves: 3, knot: "gold" },
  ];
};
export const Toran = ({ className = "" }: { className?: string }) => <span className={`toran ${className}`} aria-hidden><LivingGarland ropes={ropes} room={28} /></span>;
