import { memo } from "react";
import type { EventId } from "@/config/weddingEvents";

const n1 = (n: number) => +n.toFixed(1);
/** A string of little silk flags that sags between two walls. */
function Flags({ y, sag, colours }: { y: number; sag: number; colours: string[] }) {
  const N = 13, at = (t: number) => [t * 1000, y + Math.sin(t * Math.PI) * sag] as const;
  return (
    <g>
      <path d={`M0 ${y}Q500 ${y + sag * 2} 1000 ${y}`} fill="none" stroke="#f3cf7c" strokeWidth="3" />
      {Array.from({ length: N }, (_, i) => { const [x, h] = at((i + 0.5) / N), c = colours[i % colours.length]; return <g key={i} transform={`translate(${n1(x)} ${n1(h)}) rotate(${n1((0.5 - (i + 0.5) / N) * -14)})`}><path d="M-29-2H29L22 40C16 34 8 38 0 62-8 38-16 34-22 40Z" fill={c} /><path d="M-29-2H29L27.5 8H-27.5Z" fill="#ffe39a" fillOpacity=".9" /><path d="M0 8V62C8 38 16 34 22 40L29-2 27 8Z" fill="#000" fillOpacity=".12" />{[[-13, 18], [0, 18], [13, 18], [-7, 29], [7, 29], [0, 40]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r="2.2" fill="#fff6e0" fillOpacity=".85" />)}<circle cy="64" r="4" fill="#ffd15c" /></g>; })}
    </g>
  );
}

/** One half of the mehndi that draws itself in the air beside them. */
const Vine = () => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g className="vine-stem" strokeWidth="5.5">
      <path pathLength="1" d="M70 990C40 900 150 860 120 760S30 640 90 560 190 460 130 370 60 250 120 170 230 90 210 40" />
      <path pathLength="1" d="M118 800C170 800 210 770 214 730 217 700 190 688 176 706 166 720 180 734 192 726" />
      <path pathLength="1" d="M66 640C20 636-4 604 6 574 14 552 40 556 42 576 43 590 28 594 24 584" />
      <path pathLength="1" d="M146 480C196 486 232 462 234 424 235 398 208 390 198 408 191 422 206 432 216 424" />
      <path pathLength="1" d="M92 300C46 300 16 270 22 238 27 214 54 216 57 236 59 250 44 256 38 246" />
      <path pathLength="1" d="M140 150C176 168 214 160 226 136" />
    </g>
    <g className="vine-leaf" strokeWidth="3.5">
      {[[120, 760, -60], [104, 700, 62], [62, 640, -118], [78, 590, 40], [140, 480, 70], [150, 420, -64], [122, 360, 58], [82, 290, -110], [94, 210, 46], [136, 160, -70], [186, 110, 40], [96, 880, 62], [84, 930, -66]].map(([x, y, r], i) => (
        <g key={i} style={{ "--i": i } as React.CSSProperties}><path transform={`translate(${x} ${y}) rotate(${r})`} d="M0 0C20-12 46-12 62 0 46 12 20 12 0 0ZM8 0H50M20-1l7-6M20 1l7 6M32-1l7-5M32 1l7 5" /></g>
      ))}
      {[[202, 716, 1], [26, 576, 0.9], [216, 410, 1], [42, 238, 0.9], [210, 34, 1.3], [70, 990, 1.2]].map(([x, y, s], i) => (
        <g key={i} style={{ "--i": i + 9 } as React.CSSProperties}><g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({ length: 8 }, (_, k) => <path key={k} transform={`rotate(${k * 45})`} d="M0-9C-9-18-8-28 0-36 8-28 9-18 0-9Z" />)}<circle r="8" fill="currentColor" /></g></g>
      ))}
    </g>
    <g className="vine-dots" fill="currentColor" stroke="none">{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={n1(110 + Math.sin(i * 1.05) * 104)} cy={960 - i * 35} r={i % 3 ? 4 : 6} />)}</g>
  </g>
);

/** What stands between the painting and the two of them, and moves at a pace of its own. `drawn` counts how often a guest asked for more mehndi. */
export const Backdrop = memo(function Backdrop({ id, drawn = 0 }: { id: EventId; drawn?: number }) {
  if (id === "bhaat") return <div className="cw-back cw-flags"><svg viewBox="0 0 1000 220" preserveAspectRatio="xMidYMin meet" aria-hidden><Flags y={14} sag={62} colours={["#d42a6b", "#f2a71b", "#12817d", "#6d3fa0", "#e8552b"]} /></svg><svg viewBox="0 0 1000 220" preserveAspectRatio="xMidYMin meet" aria-hidden><Flags y={6} sag={24} colours={["#12817d", "#e8552b", "#f2a71b", "#d42a6b", "#6d3fa0"]} /></svg></div>;
  if (id === "mehendi") return <div className="cw-back cw-vines" key={drawn} data-again={drawn ? "" : undefined}>{[0, 1].map((s) => <svg key={s} viewBox="-20 0 280 1000" preserveAspectRatio="xMinYMax meet" aria-hidden><Vine /></svg>)}</div>;
  if (id === "phera") return <div className="cw-back cw-firelight"><i /><i /><i /></div>;
  if (id === "reception") return <div className="cw-back cw-lustre"><i /><i /></div>;
  return <div className={`cw-back cw-sun cw-sun-${id}`}><i /><i /><i /></div>;
});
