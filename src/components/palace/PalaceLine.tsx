import { archPath } from "../ornaments";

/**
 * A front view of the imagined palace in fine gold line: a domed gate, two wings of cusped arches
 * and a pavilion at each end, with lamps lit in the windows. Decorative: not a picture of either venue.
 */
const GROUND = 300;
/** A ribbed onion dome with its finial, standing on y. */
const Dome = ({ x, y, w }: { x: number; y: number; w: number }) => {
  const h = w * 0.78, s = w / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-s} 0C${-s * 1.34} ${-h * 0.42} ${-s * 0.42} ${-h * 0.66} 0 ${-h}C${s * 0.42} ${-h * 0.66} ${s * 1.34} ${-h * 0.42} ${s} 0Z`} />
      <path d={`M${-s * 0.52} 0C${-s * 0.78} ${-h * 0.42} ${-s * 0.24} ${-h * 0.68} 0 ${-h}C${s * 0.24} ${-h * 0.68} ${s * 0.78} ${-h * 0.42} ${s * 0.52} 0M0 0V${-h}`} opacity=".55" />
      <path d={`M0 ${-h}V${-h - w * 0.2}M${-w * 0.045} ${-h - w * 0.06}H${w * 0.045}`} /><circle cy={-h - w * 0.13} r={Math.max(1.4, w * 0.032)} fill="currentColor" stroke="none" />
      <path d={`M${-s * 1.12} 0H${s * 1.12}M${-s * 1.12} ${w * 0.07}H${s * 1.12}M${-s * 1.12} 0V${w * 0.07}M${s * 1.12} 0V${w * 0.07}`} />
    </g>
  );
};
/** One cusped arch with its lamp-lit inside. */
const Arch = ({ x, y, w, h, lit = true }: { x: number; y: number; w: number; h: number; lit?: boolean }) => (
  <g transform={`translate(${x - w / 2} ${y - h})`}>{lit && <path d={archPath(w, h, 3)} fill="currentColor" opacity=".13" stroke="none" />}<path d={archPath(w, h, 0)} /><path d={archPath(w, h, 3)} opacity=".6" /></g>
);
/** An open pavilion on four pillars under a dome. */
const Chhatri = ({ x, y, w }: { x: number; y: number; w: number }) => {
  const h = w * 0.62;
  return <g><Dome x={x} y={y - h} w={w * 0.86} />{[-0.36, -0.12, 0.12].map((k) => <Arch key={k} x={x + w * (k + 0.12)} y={y} w={w * 0.24} h={h * 0.86} lit={false} />)}<path d={`M${x - w * 0.58} ${y}H${x + w * 0.58}V${y + w * 0.09}H${x - w * 0.58}Z`} /></g>;
};
const row = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
/** The leaf-shaped battlements along a parapet. */
const kangura = (x0: number, x1: number, y: number) => { const n = Math.round((x1 - x0) / 14), s = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => { const x = x0 + i * s; return `M${(x + 1.5).toFixed(1)} ${y}C${(x + 1).toFixed(1)} ${y - 6} ${(x + s / 2 - 1).toFixed(1)} ${y - 7} ${(x + s / 2).toFixed(1)} ${y - 11}C${(x + s / 2 + 1).toFixed(1)} ${y - 7} ${(x + s - 1).toFixed(1)} ${y - 6} ${(x + s - 1.5).toFixed(1)} ${y}`; }).join(""); };

export function PalaceLine({ className = "" }: { className?: string }) {
  const wing = (
    <g>
      <path d={`${kangura(850, 1150, 186)}M850 186H1150M850 192H1150M850 206H1150M850 ${GROUND}V186M1150 186V${GROUND}`} />
      {row(887.5, 1112.5, 75).map((x) => <g key={x}><Arch x={x} y={GROUND} w={60} h={84} /><path d={`M${x + 37.5} 206V${GROUND}`} opacity={x > 1100 ? 0 : 1} /></g>)}
      <Chhatri x={925} y={172} w={62} /><Chhatri x={1075} y={172} w={62} />
      <path d={`${kangura(1150, 1290, 150)}M1150 ${GROUND}V150H1290V${GROUND}M1150 157H1290M1150 226H1290M1150 232H1290`} />
      <Arch x={1220} y={222} w={46} h={56} /><Arch x={1176} y={222} w={24} h={38} /><Arch x={1264} y={222} w={24} h={38} /><Arch x={1220} y={GROUND} w={52} h={58} /><path d="M1164 238h22v22h-22zM1254 238h22v22h-22z" opacity=".7" />
      <Chhatri x={1220} y={136} w={104} /><Chhatri x={1164} y={138} w={36} /><Chhatri x={1276} y={138} w={36} />
      <path d={`${kangura(1290, 1700, 214)}M1290 214H1700M1290 220H1700`} />{row(1322, 1680, 64).map((x) => <Arch key={x} x={x} y={GROUND} w={48} h={66} />)}
    </g>
  );
  return (
    <svg viewBox="0 0 1440 306" preserveAspectRatio="xMidYMax slice" className={`pline ${className}`} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
      {wing}<g transform="matrix(-1 0 0 1 1440 0)">{wing}</g>
      {/* the gate */}
      <path d={`M590 ${GROUND}V128H850V${GROUND}M590 135H850M604 ${GROUND}V150H836V${GROUND}${kangura(590, 850, 128)}`} />
      <Dome x={720} y={96} w={98} /><path d="M664 128V103H776V128" />{row(678, 762, 21).map((x) => <Arch key={x} x={x} y={127} w={15} h={19} />)}
      <Chhatri x={622} y={114} w={50} /><Chhatri x={818} y={114} w={50} />
      <Arch x={720} y={GROUND} w={132} h={136} /><g transform="translate(662 172)"><path d={archPath(116, 128, 0)} opacity=".5" /></g>
      <Arch x={629} y={220} w={32} h={50} /><Arch x={811} y={220} w={32} h={50} /><Arch x={629} y={GROUND} w={32} h={58} /><Arch x={811} y={GROUND} w={32} h={58} /><path d="M612 226h34v5h-34zM794 226h34v5h-34z" />
      <path d={`M-300 ${GROUND}H1740M-300 305H1740`} />
      {/* lamps along the steps */}
      {[-1, 1].flatMap((s) => [84, 118, 152, 200, 260, 330].map((d, i) => <path key={s * d} className="pl-lamp" style={{ animationDelay: `${((i * 7 + (s > 0 ? 3 : 0)) % 5) * -0.9}s` }} transform={`translate(${720 + s * d} 298)`} d="M0-9C2.6-6 2.6-3.5 0-2.5-2.6-3.5-2.6-6 0-9ZM-4.5-1.8H4.5L2.5 1H-2.5Z" fill="#ffd98a" stroke="none" />))}
    </svg>
  );
}
