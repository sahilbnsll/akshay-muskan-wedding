import { memo, type ReactNode } from "react";
import type { World } from "./worlds";

const MOTIF: Record<World["motif"], ReactNode> = {
  gota: <path d="M30 14C37 22 37 32 30 40 23 32 23 22 30 14ZM30 46v6M0 44C7 52 7 62 0 70M60 44c-7 8-7 18 0 26M0-16C7-8 7 2 0 10M60-16c-7 8-7 18 0 26" fill="currentColor" fillOpacity=".75" />,
  bandhani: <g fill="none" stroke="currentColor" strokeWidth="4.2">{[[30, 12], [17, 25], [30, 38], [43, 25], [30, 25], [0, 45], [60, 45], [0, 58], [60, 58], [8, 51], [52, 51]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="2.8" />)}</g>,
  blossom: <g fill="currentColor">{[0, 60, 120, 180, 240, 300].map((r) => <path key={r} transform={`translate(30 26) rotate(${r})`} d="M0-3C-5-8-4-14 0-17 4-14 5-8 0-3Z" />)}<circle cx="30" cy="26" r="2.6" /><circle cx="0" cy="54" r="3.4" /><circle cx="60" cy="54" r="3.4" /></g>,
  leaves: <g fill="currentColor"><path d="M30 50C30 40 30 28 30 10M30 40C20 40 14 34 13 25 23 25 29 31 30 40ZM30 30C40 30 46 24 47 15 37 15 31 21 30 30Z" stroke="currentColor" strokeWidth="1.5" /><circle cx="0" cy="54" r="3" /><circle cx="60" cy="54" r="3" /></g>,
  brocade: <g fill="currentColor"><path d="M30 6C37 15 39 23 30 32 21 23 23 15 30 6ZM30 34c4 5 12 5 17 1-3 8-11 10-17 6-6 4-14 2-17-6 5 4 13 4 17-1Z" /><path d="M0 46 5 54 0 62-5 54ZM60 46l5 8-5 8-5-8Z" /></g>,
  sequin: <g fill="currentColor">{[[30, 10, 3.6], [12, 24, 2.2], [48, 24, 2.2], [30, 30, 2.4], [0, 40, 3], [60, 40, 3], [18, 46, 2], [42, 46, 2], [30, 54, 1.6]].map(([x, y, r]) => <path key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(${r})`} d="M0-1.8.6-.6 1.8 0 .6.6 0 1.8-.6.6-1.8 0-.6-.6Z" />)}</g>,
};

/* A long dupatta caught by the wind: the top and the hem as one outline, then folds that run its whole length. */
const CLOTH = "M40 190C150 60 260 110 400 128S640 20 800 74 1040 190 1180 118 1330 60 1400 150C1350 260 1392 330 1360 430 1330 520 1372 580 1330 690 1230 760 1130 640 980 668S760 790 600 742 380 640 250 690 90 760 60 700C96 600 30 520 66 420 96 330 10 280 40 190Z";
/** One fold: a soft shadow or a soft shine, built from ever thinner strokes along the same wave. */
const wave = (y: number) => `M20 ${y}C170 ${y - 100} 270 ${y - 55} 410 ${y - 42}S650 ${y - 142} 806 ${y - 95} 1040 ${y + 15} 1180 ${y - 52} 1330 ${y - 95} 1420 ${y - 20}`;
const FOLDS: [number, "lit" | "dark"][] = [[232, "lit"], [322, "dark"], [424, "lit"], [520, "dark"], [618, "lit"], [726, "dark"]];
const SOFT = { lit: [74, 62, 50, 38, 26, 14], dark: [102, 87, 72, 57, 42, 27, 13] };

/** The silk itself. It is moved by CelebrationStage.tsx. */
export const Silk = memo(function Silk({ id, world }: { id: string; world: World }) {
  const [main, fold, shine, zari] = world.silk;
  return (
    <svg viewBox="0 0 1440 820" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={`sk-${id}`} x1="0" y1="0" x2="1" y2=".25">{[[0, fold], [0.1, main], [0.2, shine], [0.29, main], [0.4, fold], [0.52, main], [0.62, shine], [0.7, main], [0.82, fold], [0.93, main], [1, shine]].map(([o, c]) => <stop key={o} offset={o} stopColor={c as string} />)}</linearGradient>
        <pattern id={`sk-${id}p`} width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)" color={zari}>{MOTIF[world.motif]}</pattern>
        <clipPath id={`sk-${id}c`}><path d={CLOTH} /></clipPath>
      </defs>
      <path d={CLOTH} fill="#1c0508" fillOpacity=".3" transform="translate(-10 26)" />
      <path d={CLOTH} fill={`url(#sk-${id})`} />
      <g clipPath={`url(#sk-${id}c)`}>
        <path d={CLOTH} fill={`url(#sk-${id}p)`} opacity=".62" />
        <g fill="none">{FOLDS.map(([y, k]) => SOFT[k].map((w) => <path key={`${y} ${w}`} d={wave(y)} stroke={k === "lit" ? shine : fold} strokeWidth={w} strokeOpacity={k === "lit" ? 0.11 : 0.145} />))}</g>
        {/* zari along the top and a wide border at the hem */}
        <path d={CLOTH} fill="none" stroke={zari} strokeWidth="30" /><path d={CLOTH} fill="none" stroke={fold} strokeWidth="19" /><path d={CLOTH} fill="none" stroke={zari} strokeWidth="13" strokeDasharray=".1 24" strokeLinecap="round" />
        <path d="M54 640C190 590 290 590 430 640S650 690 810 650 1050 560 1190 590 1300 640 1350 610" fill="none" stroke={zari} strokeWidth="5" /><path d="M54 622C190 572 290 572 430 622S650 672 810 632 1050 542 1190 572 1300 622 1350 592" fill="none" stroke={zari} strokeWidth="9" strokeDasharray=".1 19" strokeLinecap="round" />
      </g>
      {/* latkans at the end that arrives first */}
      {[[44, 200], [24, 290], [76, 410], [50, 520], [72, 610], [62, 700]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${78 + (i % 3) * 9})`} color={i % 2 ? zari : main}><use href="#cf-tassel" transform="scale(1.5)" /></g>)}
    </svg>
  );
});
