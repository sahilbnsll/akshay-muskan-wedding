import { useId } from "react";
import { wedding } from "@/config/wedding";

const [g, b] = [wedding.couple.groom.name, wedding.couple.bride.name];
const at = (r: number, deg: number) => `${(60 + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)} ${(60 - r * Math.cos((deg * Math.PI) / 180)).toFixed(2)}`;
/** The scalloped rim of a struck medal. */
export const scallops = (n: number, r: number, bump: number) => Array.from({ length: n }, (_, i) => `${i ? "" : `M${at(r, 0)}`}A${bump} ${bump} 0 0 1 ${at(r, (360 / n) * (i + 1))}`).join("") + "Z";
/** One bud on a stem for the wreath, growing along the ring. */
const LEAF = "M0 0C6.5-1.5 11-7 11.5-15.5 3.5-13.5-1.5-7.5 0 0Z";

/**
 * The couple's crest: their initials on maroon enamel, set in a scalloped gold medal.
 * `wreath` adds the sprigs and the lotus, for places where it is shown large.
 */
export function Crest({ className = "", wreath = false }: { className?: string; wreath?: boolean }) {
  const id = useId(), gold = `url(#${id}g)`, enamel = `url(#${id}e)`;
  return (
    <svg viewBox={wreath ? "-26 -26 172 172" : "0 0 120 120"} className={`crest ${className}`} aria-hidden fill="none">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2=".35" y2="1"><stop stopColor="#fff0bd" /><stop offset=".42" stopColor="#d3a04a" /><stop offset=".72" stopColor="#8f6219" /><stop offset="1" stopColor="#e3bd6c" /></linearGradient>
        <radialGradient id={`${id}e`} cx=".5" cy=".22" r=".85"><stop stopColor="#8f2c3f" /><stop offset=".55" stopColor="#5d1420" /><stop offset="1" stopColor="#3f0a13" /></radialGradient>
      </defs>
      {wreath && [1, -1].map((s) => (
        <g key={s} transform={s === 1 ? undefined : "matrix(-1 0 0 1 120 0)"}>
          <path d={`M${at(71, 172)}A71 71 0 0 0 ${at(71, 24)}`} stroke="#e3c07a" strokeWidth="1.3" strokeLinecap="round" />
          {Array.from({ length: 9 }, (_, i) => { const a = 160 - i * 15.5, k = 1 - i * 0.045; return <g key={a} transform={`translate(${at(71, a)}) rotate(${a - 90}) scale(${k})`} fill={gold}><path d={LEAF} transform="scale(1.05)" /><path d={LEAF} transform="scale(-.8 .8)" /></g>; })}
          <circle cx={at(71, 20).split(" ")[0]} cy={at(71, 20).split(" ")[1]} r="2.2" fill="#f0d79c" />
        </g>
      ))}
      <path d={scallops(24, 55, 7.5)} fill={gold} />
      <circle cx="60" cy="60" r="51.5" fill="#6b4310" /><circle cx="60" cy="60" r="50" fill={enamel} />
      <circle cx="60" cy="60" r="45.5" stroke="#e3be73" strokeWidth="1.4" /><circle cx="60" cy="60" r="42.5" stroke="#e3be73" strokeWidth=".7" strokeDasharray=".1 3.7" strokeLinecap="round" />
      <g fontFamily="var(--font-serif)" fill="#fde9b8" textAnchor="middle"><text x="44.5" y="66" fontSize="45">{g[0]}</text><text x="75" y="87" fontSize="45">{b[0]}</text><text x="75.5" y="49" fontSize="22" fill="#e0b35c">&amp;</text></g>
      {wreath && <g transform="translate(60 134)" fill={gold}><path d="M0 0C-6-7-6-15 0-23 6-15 6-7 0 0Z" />{[1, -1].map((s) => <g key={s} transform={`scale(${s} 1)`}><path d="M2 0C10-2 15-8 15-16 7-14 2.5-8 2 0Z" /><path d="M3 1.5C11 4 18 1 21.5-6 14-7 7-4.5 3 1.5Z" /></g>)}</g>}
    </svg>
  );
}
