import { useId } from "react";

const n = (v: number) => v.toFixed(1);
/** One marigold: three frilled rings of petals. */
const frill = (count: number, r: number, bump: number, turn = 0) => {
  const at = (i: number) => { const a = ((i + turn) / count) * Math.PI * 2; return `${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}`; };
  return `M${at(0)}${Array.from({ length: count }, (_, i) => `A${bump} ${bump} 0 0 1 ${at(i + 1)}`).join("")}Z`;
};
const RINGS = [frill(11, 7, 2.1), frill(9, 4.9, 1.8, 0.5), frill(7, 2.7, 1.3)];
const ORANGE = ["#d9660f", "#ee8a1c", "#f9b04a"], YELLOW = ["#dc9312", "#f3b629", "#fbd76a"];

type Dot = { x: number; y: number };
/** Flowers strung along a hanging curve, evenly spaced. */
function swag(a: Dot, b: Dot, sag: number, step = 11): Dot[] {
  const at = (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + sag * 4 * t * (1 - t) }), out = [at(0)];
  for (let t = 0, last = out[0]; t <= 1; t += 0.004) { const p = at(t); if (Math.hypot(p.x - last.x, p.y - last.y) >= step) { out.push(p); last = p; } }
  return out;
}

/**
 * A marigold toran in two swags, tied at the medallion in the middle, with a string of flowers falling at each corner.
 * Drawn 340 wide, for the head of the invitation card.
 */
export function Toran({ className = "" }: { className?: string }) {
  const id = useId(), half = swag({ x: 10, y: 9 }, { x: 136, y: 9 }, 25), fall = Array.from({ length: 5 }, (_, i) => ({ x: 9, y: 21 + i * 11 }));
  const side = (
    <>
      {half.map((p, i) => i % 3 === 1 && i < half.length - 1 && <path key={i} d={`M${n(p.x)} ${n(p.y + 3)}q-5 9 0 19q5 -10 0 -19Z`} fill={i % 2 ? "#2f6b48" : "#3d7d52"} stroke="#235539" strokeWidth=".5" />)}
      <g className="toran-fall">
        <path d="M9 74q-5.500 9 0 21q5.500 -12 0 -21Z" fill="#2f6b48" stroke="#235539" strokeWidth=".5" />
        {fall.map((p, i) => <use key={i} href={`#${id}-${i % 3 === 1 ? "y" : "o"}`} x={n(p.x)} y={n(p.y)} />)}
        <circle cx="9" cy="73.500" r="3.2" fill="#fff6e4" stroke="#c79a3c" strokeWidth=".8" />
      </g>
      {half.map((p, i) => <use key={i} href={`#${id}-${i % 3 === 2 ? "y" : "o"}`} x={n(p.x)} y={n(p.y)} />)}
    </>
  );
  return (
    <svg viewBox="0 0 340 98" className={`toran ${className}`} aria-hidden>
      <defs>{[["o", ORANGE], ["y", YELLOW]].map(([k, c]) => <g key={k as string} id={`${id}-${k}`}>{RINGS.map((d, i) => <path key={i} d={d} fill={c[i]} stroke={i ? "none" : "#a84a08"} strokeWidth=".45" />)}</g>)}</defs>
      <g className="toran-l">{side}</g><g className="toran-r"><g transform="translate(340 0) scale(-1 1)">{side}</g></g>
    </svg>
  );
}
