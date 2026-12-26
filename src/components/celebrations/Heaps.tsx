import { memo, type ReactNode } from "react";
import type { EventId } from "@/config/weddingEvents";
import { Flower } from "./Flora";
import type { Bloom } from "./worlds";

type Pile = { blooms: Bloom[]; big?: number; leaves?: boolean; thing?: ReactNode; front?: ReactNode };
/** Where the flowers of a heap lie, back to front: x, y, size. */
const LIE: [number, number, number][] = [[22, 96, 1.5], [14, 130, 2.1], [58, 128, 1.7], [30, 162, 2.4], [78, 160, 2.2], [120, 176, 1.8], [6, 196, 2.7], [54, 198, 2.7], [100, 204, 2.3], [142, 210, 1.8], [172, 216, 1.3]];

/** Brass pot, bowl, boxes: small things each ceremony cannot do without. All stand on y = 0. */
const Kalash = <g><path d="M-11-62C-24-54-26-34-14-28H14C26-34 24-54 11-62Z" fill="#7a3d1c" /><path d="M-11-62C-24-54-26-34-14-28H14C26-34 24-54 11-62Z" fill="url(#cf-side)" /><path d="M0-64v-8M-3-62l-4-7M3-62l4-7" stroke="#c99a5b" strokeWidth="2.2" strokeLinecap="round" />{[-62, -34, 34, 62].map((r) => <use key={r} href="#cf-leaf" transform={`translate(0 -30) rotate(${180 + r}) scale(1.35)`} />)}<path d="M-15-34h30l-4 9C16-21 31-14 31-4 31 9 16 14 0 14S-31 9-31-4C-31-14-16-21-11-25Z" transform="translate(0 -14)" fill="url(#cf-brass)" /><path d="M-29-21c12 6 46 6 58 0" fill="none" stroke="#b3203a" strokeWidth="3.4" /><path d="M-31-15c13 7 49 7 62 0" fill="none" stroke="#7d5411" strokeWidth="1.2" /><path d="M0-15v11M-5.5-9.5h11" stroke="#9c2a16" strokeWidth="2.4" strokeLinecap="round" transform="rotate(45 0 -9)" opacity="0" /><circle cy="-10" r="3" fill="#9c2a16" /></g>;
const Box = ({ c, d, w, h, r }: { c: string; d: string; w: number; h: number; r: string }) => <g><path d={`M${-w / 2} ${-h}h${w}v${h}h${-w}Z`} fill={c} /><path d={`M${-w / 2 - 3} ${-h - 11}h${w + 6}v13h${-w - 6}Z`} fill={d} />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-w / 2 + 7 + (i % 6) * ((w - 14) / 5)} cy={-h + 14 + (i > 5 ? 16 : 0)} r="1.7" fill="#fff3cf" fillOpacity=".75" />)}<path d={`M-6 ${-h - 11}h12V0h-12Z`} fill={r} /><path d={`M${-w / 2} ${-h}h${w}v${h}h${-w}Z`} fill="url(#cf-side)" /><path d={`M0 ${-h - 11}c-9 1-24-2-22-12 2-9 18-4 22 12ZM0 ${-h - 11}c9 1 24-2 22-12-2-9-18-4-22 12Z`} fill={r} /><path d={`M0 ${-h - 11}c-6-1-15-4-15-9M0 ${-h - 11}c6-1 15-4 15-9`} fill="none" stroke="#0003" strokeWidth="1.6" /><ellipse cy={-h - 12} rx="5" ry="4.6" fill="#fff3cf" /></g>;
const Gifts = <g><Box c="#12817d" d="#0c5f5c" w={86} h={52} r="#ffc52e" /><g transform="translate(6 -63)"><Box c="#d42a6b" d="#a4134a" w={58} h={34} r="#ffe39a" /></g></g>;
const Silks = <g>{([["#6d3fa0", 0], ["#f2a71b", -17], ["#d42a6b", -34], ["#12817d", -51]] as const).map(([c, y], i) => <g key={c} transform={`translate(${i % 2 ? 2 : -2} ${y})`}><path d="M-50-17C-55-17-55 0-50 0H46C53-1 53-16 46-17Z" fill={c} /><path d="M-50-17H46C53-16 53-12 50-10-10-13-35-12-53-10-54-14-53-17-50-17Z" fill="#fff" fillOpacity=".16" /><path d="M-52-4C-10-7 20-6 50-4" stroke="#ffe39a" strokeWidth="2.6" strokeDasharray="4 3" fill="none" /><path d="M46-17C53-16 53-1 46 0 41-2 41-15 46-17Z" fill="#0003" /></g>)}<g transform="translate(-28 -70)" color="#c21c5f"><use href="#cf-tassel" transform="rotate(16) scale(1.1)" /></g></g>;
const Turmeric = <g><path d="M-44-44C-36-74-14-84 2-84S38-72 46-44Z" fill="#f2b01c" /><path d="M-44-44C-36-74-14-84 2-84-12-74-22-60-24-44Z" fill="#fff" fillOpacity=".26" /><path d="M20-79c12 7 22 19 26 35H28C30-56 28-68 20-79Z" fill="#b87408" fillOpacity=".5" /><path d="M-54-46H56C56-18 36 0 0 0S-54-18-54-46Z" fill="url(#cf-brass)" /><path d="M-57-49H59v7H-57Z" fill="#fbe7b4" /><path d="M-57-44H59v2H-57Z" fill="#8a5f16" /><path d="M-46-30C-20-20 24-20 48-30" fill="none" stroke="#8a5f16" strokeWidth="1.6" strokeDasharray=".1 6" strokeLinecap="round" /><path d="M-24-1h48l5 7h-58Z" fill="#a9771f" /></g>;
const Cones = <g><g transform="translate(-16 0) rotate(-62)"><path d="M0 0-13-78C-9-86 9-86 13-78Z" fill="#8f3a1c" /><path d="M0 0-13-78C-9-86 9-86 13-78Z" fill="url(#cf-side)" /><path d="M-11.4-68h22.8l-1.7 10h-19.4Z" fill="url(#cf-goldv)" /></g><g transform="translate(26 4) rotate(-38)"><path d="M0 0-13-78C-9-86 9-86 13-78Z" fill="#1f7a5c" /><path d="M0 0-13-78C-9-86 9-86 13-78Z" fill="url(#cf-side)" /><path d="M-11.4-68h22.8l-1.7 10h-19.4Z" fill="url(#cf-goldv)" /></g></g>;
const Candle = ({ h }: { h: number }) => <g><path d={`M-9 ${-h}h18V-8H-9Z`} fill="#fff1d6" /><path d={`M-9 ${-h}h18V-8H-9Z`} fill="url(#cf-side)" /><ellipse cy={-h} rx="9" ry="3" fill="#ffe7b8" /><use href="#cf-flame" transform={`translate(0 ${-h - 1}) scale(.9)`} /><path d="M-22-10h44l-6 10h-32Z" fill="url(#cf-brass)" /><path d="M-24-13h48v4h-48Z" fill="#fbe7b4" /></g>;
const Diya = ({ x, y, s }: { x: number; y: number; s: number }) => <use href="#cf-diya" transform={`translate(${x} ${y}) scale(${s})`} />;

/** What lies in the two front corners of each room, close to the guest. */
const PILES: Record<EventId, [Pile, Pile]> = {
  lagun: [
    { blooms: ["marigold", "gold", "rose", "marigold"], leaves: true, thing: <g transform="translate(92 176) scale(1.1)">{Kalash}</g> },
    { blooms: ["gold", "marigold", "marigold", "rose"], leaves: true, front: <Diya x={172} y={212} s={1.05} /> },
  ],
  bhaat: [
    { blooms: ["pom-sun", "pom-pink", "marigold", "pom-violet"], thing: <g transform="translate(86 196) scale(1.12)">{Gifts}</g>, big: 3 },
    { blooms: ["pom-teal", "marigold", "pom-pink", "pom-sun"], thing: <g transform="translate(88 200) scale(1.2)">{Silks}</g>, big: 3 },
  ],
  haldi: [
    { blooms: ["gold", "marigold", "ivory", "gold"], thing: <g transform="translate(96 178)">{Turmeric}</g> },
    { blooms: ["marigold", "gold", "gold", "marigold"], leaves: true },
  ],
  mehendi: [
    { blooms: ["jasmine", "blush", "leaf", "jasmine", "rose"], leaves: true },
    { blooms: ["blush", "jasmine", "leaf", "jasmine"], leaves: true, front: <g transform="translate(128 210)">{Cones}</g> },
  ],
  phera: [
    { blooms: ["marigold", "rose", "marigold", "gold"], front: <><Diya x={122} y={170} s={0.8} /><Diya x={176} y={212} s={1.1} /></> },
    { blooms: ["rose", "marigold", "gold", "marigold"], front: <><Diya x={122} y={170} s={0.8} /><Diya x={176} y={212} s={1.1} /></> },
  ],
  reception: [
    { blooms: ["blush", "ivory", "rose", "blush"], leaves: true, front: <><g transform="translate(118 206)"><Candle h={92} /></g><g transform="translate(166 214)"><Candle h={58} /></g></> },
    { blooms: ["ivory", "blush", "blush", "rose"], leaves: true, front: <g transform="translate(142 212)"><Candle h={74} /></g> },
  ],
};

export const Heap = memo(function Heap({ id, side }: { id: EventId; side: 0 | 1 }) {
  const { blooms, leaves, thing, front, big = 0 } = PILES[id][side];
  return (
    <svg viewBox="0 0 240 230" className="cw-heap" aria-hidden>
      {leaves && [[30, 150, 152, 2.6], [10, 130, 186, 2.6], [58, 150, 124, 2.5], [84, 176, 104, 2.6], [20, 118, 168, 2.1], [40, 126, 138, 2.2], [120, 200, 96, 2.2]].map(([x, y, r, s], i) => <use key={i} href="#cf-leaf" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />)}
      {thing}
      {LIE.slice(thing ? 3 + big : 0).map(([x, y, s], i) => { const b = blooms[i % blooms.length]; return b === "leaf" ? <g key={i}>{[120, 165, 210].map((r) => <Flower key={r} b="leaf" x={x} y={y} s={s * 0.8} r={r} />)}</g> : <Flower key={i} b={b} x={x} y={y} s={s * (b === "jasmine" ? 1.05 : 1.2)} r={i * 53} />; })}
      {front}
    </svg>
  );
});
