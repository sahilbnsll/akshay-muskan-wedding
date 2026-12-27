"use client";
import { memo } from "react";
import type { EventId } from "@/config/weddingEvents";
import type { Pin } from "@/lib/garland";
import { LivingGarland } from "../LivingGarland";
import type { Bloom } from "./worlds";

type Pile = { blooms: Bloom[]; big?: number; leaves?: boolean; things?: Thing[]; front?: Thing[] };
/** Where the flowers of a heap lie, back to front: x, y, size. */
const LIE: [number, number, number][] = [[22, 96, 1.5], [14, 130, 2.1], [58, 128, 1.7], [30, 162, 2.4], [78, 160, 2.2], [120, 176, 1.8], [6, 196, 2.7], [54, 198, 2.7], [100, 204, 2.3], [142, 210, 1.8], [172, 216, 1.3]];

/** A small thing of a ceremony: a picture out of props.webp (scripts/palace/props.glsl). x, y: where it stands, in a heap 240 wide; w: how wide. */
type Thing = { n: number; x: number; y: number; w: number };
const SWEETS = 0, BANGLES = 1, SILKS = 2, TURMERIC = 3, CONES = 4, CANDLE = 5, STUB = 6, DIYA = 7;
/** Where the wick ends, in shares of the picture, and how large its flame is. */
const WICK: Record<number, [number, number, number]> = { [CANDLE]: [0.5, 0.2, 0.2], [STUB]: [0.5, 0.435, 0.2], [DIYA]: [0.835, 0.61, 0.24] };
const Things = ({ of, flip }: { of: Thing[]; flip?: boolean }) => of.map(({ n, x, y, w }, i) => (
  <span key={i} className="cw-thing" data-flip={flip || undefined} style={{ left: `${(x - w / 2) / 2.4}%`, top: `${(y - w * 0.93) / 2.3}%`, width: `${w / 2.4}%`, backgroundPosition: `${((n % 4) / 3) * 100}% ${n < 4 ? 0 : 100}%` }}>
    {WICK[n] && <i style={{ left: `${WICK[n][0] * 100}%`, top: `${WICK[n][1] * 100}%`, width: `${WICK[n][2] * 100}%`, animationDelay: `-${i * 0.7 + n * 0.3}s` }}><svg viewBox="-9 -26 18 28"><use href="#cf-flame" /></svg></i>}
  </span>
));

/** What lies in the two front corners of each room, close to the guest. */
const PILES: Record<EventId, [Pile, Pile]> = {
  lagan: [
    { blooms: ["coral", "ivory", "coral", "rose"], leaves: true, things: [{ n: SWEETS, x: 100, y: 200, w: 186 }], big: 3 },
    { blooms: ["ivory", "coral", "ivory", "coral"], leaves: true, front: [{ n: DIYA, x: 118, y: 178, w: 62 }, { n: DIYA, x: 172, y: 218, w: 78 }] },
  ],
  bhaat: [
    { blooms: ["pom-sun", "pom-pink", "pom-teal", "pom-violet"], things: [{ n: BANGLES, x: 104, y: 206, w: 182 }], big: 3 },
    { blooms: ["pom-teal", "pom-sun", "pom-pink", "pom-violet"], things: [{ n: SILKS, x: 100, y: 208, w: 178 }], big: 3 },
  ],
  haldi: [
    { blooms: ["ivory", "jasmine", "ivory", "gold"], leaves: true, things: [{ n: TURMERIC, x: 104, y: 202, w: 172 }], big: 3 },
    { blooms: ["ivory", "gold", "jasmine", "ivory"], leaves: true },
  ],
  mehendi: [
    { blooms: ["jasmine", "blush", "leaf", "jasmine", "rose"], leaves: true },
    { blooms: ["blush", "jasmine", "leaf", "jasmine"], leaves: true, front: [{ n: CONES, x: 128, y: 220, w: 132 }] },
  ],
  phera: [
    { blooms: ["rose", "ivory", "rose", "rose"], leaves: true, front: [{ n: DIYA, x: 118, y: 178, w: 62 }, { n: DIYA, x: 172, y: 218, w: 78 }] },
    { blooms: ["rose", "rose", "ivory", "rose"], leaves: true, front: [{ n: DIYA, x: 118, y: 178, w: 62 }, { n: DIYA, x: 172, y: 218, w: 78 }] },
  ],
  baraat: [
    { blooms: ["pom-sun", "rose", "pom-pink", "pom-sun"], leaves: true, front: [{ n: DIYA, x: 118, y: 178, w: 62 }, { n: DIYA, x: 172, y: 218, w: 78 }] },
    { blooms: ["pom-pink", "pom-sun", "rose", "pom-sun"], leaves: true, front: [{ n: CANDLE, x: 142, y: 218, w: 116 }] },
  ],
  reception: [
    { blooms: ["blush", "ivory", "rose", "blush"], leaves: true, front: [{ n: CANDLE, x: 118, y: 208, w: 132 }, { n: STUB, x: 170, y: 220, w: 108 }] },
    { blooms: ["ivory", "blush", "blush", "rose"], leaves: true, front: [{ n: CANDLE, x: 142, y: 218, w: 116 }] },
  ],
};

const LEAVES: [number, number, number, number][] = [[30, 150, 152, 2.6], [10, 130, 186, 2.6], [58, 150, 124, 2.5], [84, 176, 104, 2.6], [20, 118, 168, 2.1], [40, 126, 138, 2.2], [120, 200, 96, 2.2]];
const rad = Math.PI / 180;

export const Heap = memo(function Heap({ id, side }: { id: EventId; side: 0 | 1 }) {
  const { blooms, leaves, things: thing, front, big = 0 } = PILES[id][side];
  const green = (w: number): Pin[] => LEAVES.map(([x, y, r, s], i) => ({ k: "leaf", x: (x * w) / 240, y: (y * w) / 240, d: (s * 19 * w) / 240, r: r * rad, view: i % 7 }));
  const flowers = (w: number): Pin[] => LIE.slice(thing ? 3 + big : 0).flatMap(([x, y, s], i): Pin[] => { const k = blooms[i % blooms.length], u = w / 240, at = { x: x * u, y: y * u }; return k === "leaf" ? [120, 165, 210].map((r, j) => ({ k, ...at, d: s * 17 * u, r: r * rad, view: j })) : [{ k, ...at, d: s * (k === "jasmine" ? 18 : k.startsWith("pom") ? 21 : 22.5) * u, view: (i * 5 + side * 2) % 6 }]; });
  return (
    <span className="cw-heap" aria-hidden>
      {leaves && thing && <LivingGarland ropes={none} pins={green} room={24} mirror={!!side} />}
      {thing && <Things of={thing} flip={!!side} />}
      <LivingGarland ropes={none} pins={(w) => [...(leaves && !thing ? green(w) : []), ...flowers(w)]} room={24} mirror={!!side} />
      {front && <Things of={front} />}
    </span>
  );
});
const none = () => [];
