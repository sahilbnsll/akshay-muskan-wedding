"use client";
import { memo, type ReactNode } from "react";
import type { EventId } from "@/config/weddingEvents";
import type { Pin } from "@/lib/garland";
import { LivingGarland } from "../LivingGarland";
import type { Bloom } from "./worlds";

type Pile = { blooms: Bloom[]; big?: number; leaves?: boolean; thing?: ReactNode; front?: ReactNode };
/** Where the flowers of a heap lie, back to front: x, y, size. */
const LIE: [number, number, number][] = [[22, 96, 1.5], [14, 130, 2.1], [58, 128, 1.7], [30, 162, 2.4], [78, 160, 2.2], [120, 176, 1.8], [6, 196, 2.7], [54, 198, 2.7], [100, 204, 2.3], [142, 210, 1.8], [172, 216, 1.3]];

/** Small things each ceremony cannot do without, and that its painting does not already show. All stand on y = 0. */
const Laddoo = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><circle r="15" fill="#e88f1d" />{[[-7, -6], [1, -9], [8, -4], [-10, 2], [-2, -1], [6, 4], [-5, 8], [3, 11], [11, 1]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="2.3" fill="#ffc85a" />)}<circle r="15" fill="url(#cf-ball)" /><path d="M-3-14.5 1-11 5-14" stroke="#fff6dc" strokeWidth="2.4" strokeLinecap="round" fill="none" /></g>;
const Sweets = <g>{[[-39, -31], [-13, -31], [13, -31], [39, -31], [-26, -51], [0, -51], [26, -51], [-13, -71], [13, -71], [0, -91]].map(([x, y]) => <Laddoo key={`${x} ${y}`} x={x} y={y} />)}<path d="M-68-24C-50-8 50-8 68-24L60-12C44 2-44 2-60-12Z" fill="url(#cf-brass)" /><path d="M-70-27C-50-13 50-13 70-27" fill="none" stroke="#fbe7b4" strokeWidth="3.4" strokeLinecap="round" /><path d="M-52-10C-34-2 34-2 52-10" fill="none" stroke="#7d5411" strokeWidth="1.6" strokeDasharray=".1 6" strokeLinecap="round" /><path d="M-22-3h44l8 9h-60Z" fill="#a9771f" /></g>;
const Bangles = <g><path d="M-58 0h116l-9-10h-98Z" fill="url(#cf-brass)" /><path d="M-4-62h8v54h-8Z" fill="url(#cf-brass)" /><path d="M-60-62C-60-70 60-70 60-62S-60-54-60-62Z" fill="url(#cf-brass)" /><circle cx="-62" cy="-62" r="6" fill="url(#cf-pearl)" /><circle cx="62" cy="-62" r="6" fill="url(#cf-pearl)" />{["#d42a6b", "#ffc52e", "#d42a6b", "#12817d", "#ffe39a", "#12817d", "#e8552b", "#ffc52e", "#6d3fa0", "#ffe39a", "#6d3fa0"].map((c, i) => <g key={i} transform={`translate(${-47 + i * 9.4} -56)`}><ellipse rx="7" ry="31" cy="4" fill="none" stroke="#2a0710" strokeOpacity=".3" strokeWidth="6.5" transform="translate(1.5 1)" /><ellipse rx="7" ry="31" cy="4" fill="none" stroke={c} strokeWidth="5.4" /><path d="M-6.6-6C-6-20-3.5-27 0-27" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.8" strokeLinecap="round" /></g>)}</g>;
const Silks = <g>{([["#6d3fa0", 0], ["#f2a71b", -17], ["#d42a6b", -34], ["#12817d", -51]] as const).map(([c, y], i) => <g key={c} transform={`translate(${i % 2 ? 2 : -2} ${y})`}><path d="M-50-17C-55-17-55 0-50 0H46C53-1 53-16 46-17Z" fill={c} /><path d="M-50-17H46C53-16 53-12 50-10-10-13-35-12-53-10-54-14-53-17-50-17Z" fill="#fff" fillOpacity=".16" /><path d="M-52-4C-10-7 20-6 50-4" stroke="#ffe39a" strokeWidth="2.6" strokeDasharray="4 3" fill="none" /><path d="M46-17C53-16 53-1 46 0 41-2 41-15 46-17Z" fill="#0003" /></g>)}<g transform="translate(-28 -70)" color="#c21c5f"><use href="#cf-tassel" transform="rotate(16) scale(1.1)" /></g></g>;
const Turmeric = <g><path d="M-44-44C-36-74-14-84 2-84S38-72 46-44Z" fill="#f2b01c" /><path d="M-44-44C-36-74-14-84 2-84-12-74-22-60-24-44Z" fill="#fff" fillOpacity=".26" /><path d="M20-79c12 7 22 19 26 35H28C30-56 28-68 20-79Z" fill="#b87408" fillOpacity=".5" /><path d="M-54-46H56C56-18 36 0 0 0S-54-18-54-46Z" fill="url(#cf-brass)" /><path d="M-57-49H59v7H-57Z" fill="#fbe7b4" /><path d="M-57-44H59v2H-57Z" fill="#8a5f16" /><path d="M-46-30C-20-20 24-20 48-30" fill="none" stroke="#8a5f16" strokeWidth="1.6" strokeDasharray=".1 6" strokeLinecap="round" /><path d="M-24-1h48l5 7h-58Z" fill="#a9771f" /></g>;
const Cones = <g><g transform="translate(-16 0) rotate(-62)"><path d="M0 0-13-78C-9-86 9-86 13-78Z" fill="#8f3a1c" /><path d="M0 0-13-78C-9-86 9-86 13-78Z" fill="url(#cf-side)" /><path d="M-11.4-68h22.8l-1.7 10h-19.4Z" fill="url(#cf-goldv)" /></g><g transform="translate(26 4) rotate(-38)"><path d="M0 0-13-78C-9-86 9-86 13-78Z" fill="#1f7a5c" /><path d="M0 0-13-78C-9-86 9-86 13-78Z" fill="url(#cf-side)" /><path d="M-11.4-68h22.8l-1.7 10h-19.4Z" fill="url(#cf-goldv)" /></g></g>;
const Candle = ({ h }: { h: number }) => <g><path d={`M-9 ${-h}h18V-8H-9Z`} fill="#fff1d6" /><path d={`M-9 ${-h}h18V-8H-9Z`} fill="url(#cf-side)" /><ellipse cy={-h} rx="9" ry="3" fill="#ffe7b8" /><use href="#cf-flame" transform={`translate(0 ${-h - 1}) scale(.9)`} /><path d="M-22-10h44l-6 10h-32Z" fill="url(#cf-brass)" /><path d="M-24-13h48v4h-48Z" fill="#fbe7b4" /></g>;
const Diya = ({ x, y, s }: { x: number; y: number; s: number }) => <use href="#cf-diya" transform={`translate(${x} ${y}) scale(${s})`} />;

/** What lies in the two front corners of each room, close to the guest. */
const PILES: Record<EventId, [Pile, Pile]> = {
  lagun: [
    { blooms: ["coral", "ivory", "coral", "rose"], leaves: true, thing: <g transform="translate(96 186)">{Sweets}</g>, big: 3 },
    { blooms: ["ivory", "coral", "ivory", "coral"], leaves: true, front: <><Diya x={124} y={176} s={0.8} /><Diya x={176} y={212} s={1.05} /></> },
  ],
  bhaat: [
    { blooms: ["pom-sun", "pom-pink", "pom-teal", "pom-violet"], thing: <g transform="translate(88 200) scale(1.2)">{Bangles}</g>, big: 3 },
    { blooms: ["pom-teal", "pom-sun", "pom-pink", "pom-violet"], thing: <g transform="translate(88 200) scale(1.2)">{Silks}</g>, big: 3 },
  ],
  haldi: [
    { blooms: ["ivory", "jasmine", "ivory", "gold"], leaves: true, thing: <g transform="translate(98 196) scale(1.12)">{Turmeric}</g>, big: 3 },
    { blooms: ["ivory", "gold", "jasmine", "ivory"], leaves: true },
  ],
  mehendi: [
    { blooms: ["jasmine", "blush", "leaf", "jasmine", "rose"], leaves: true },
    { blooms: ["blush", "jasmine", "leaf", "jasmine"], leaves: true, front: <g transform="translate(128 210)">{Cones}</g> },
  ],
  phera: [
    { blooms: ["rose", "ivory", "rose", "rose"], leaves: true, front: <><Diya x={122} y={170} s={0.8} /><Diya x={176} y={212} s={1.1} /></> },
    { blooms: ["rose", "rose", "ivory", "rose"], leaves: true, front: <><Diya x={122} y={170} s={0.8} /><Diya x={176} y={212} s={1.1} /></> },
  ],
  reception: [
    { blooms: ["blush", "ivory", "rose", "blush"], leaves: true, front: <><g transform="translate(118 206)"><Candle h={92} /></g><g transform="translate(166 214)"><Candle h={58} /></g></> },
    { blooms: ["ivory", "blush", "blush", "rose"], leaves: true, front: <g transform="translate(142 212)"><Candle h={74} /></g> },
  ],
};

const LEAVES: [number, number, number, number][] = [[30, 150, 152, 2.6], [10, 130, 186, 2.6], [58, 150, 124, 2.5], [84, 176, 104, 2.6], [20, 118, 168, 2.1], [40, 126, 138, 2.2], [120, 200, 96, 2.2]];
const rad = Math.PI / 180;

export const Heap = memo(function Heap({ id, side }: { id: EventId; side: 0 | 1 }) {
  const { blooms, leaves, thing, front, big = 0 } = PILES[id][side];
  const green = (w: number): Pin[] => LEAVES.map(([x, y, r, s], i) => ({ k: "leaf", x: (x * w) / 240, y: (y * w) / 240, d: (s * 19 * w) / 240, r: r * rad, view: i % 7 }));
  const flowers = (w: number): Pin[] => LIE.slice(thing ? 3 + big : 0).flatMap(([x, y, s], i): Pin[] => { const k = blooms[i % blooms.length], u = w / 240, at = { x: x * u, y: y * u }; return k === "leaf" ? [120, 165, 210].map((r, j) => ({ k, ...at, d: s * 17 * u, r: r * rad, view: j })) : [{ k, ...at, d: s * (k === "jasmine" ? 18 : k.startsWith("pom") ? 21 : 22.5) * u, view: (i * 5 + side * 2) % 6 }]; });
  return (
    <span className="cw-heap" aria-hidden>
      {leaves && thing && <LivingGarland ropes={none} pins={green} room={24} mirror={!!side} />}
      {thing && <svg viewBox="0 0 240 230">{thing}</svg>}
      <LivingGarland ropes={none} pins={(w) => [...(leaves && !thing ? green(w) : []), ...flowers(w)]} room={24} mirror={!!side} />
      {front && <svg viewBox="0 0 240 230">{front}</svg>}
    </span>
  );
});
const none = () => [];
