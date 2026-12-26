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
const FOLDS: [string, "lit" | "dark"][] = [
  ["M52 236C170 130 270 176 410 190S650 92 806 140 1040 250 1180 184 1320 140 1385 214L1376 262C1310 196 1270 206 1180 244 1040 306 940 218 806 200S550 236 410 246 170 200 44 300Z", "lit"],
  ["M34 300C170 214 270 262 410 288S640 206 800 262 1040 356 1180 290 1300 250 1378 312L1372 352C1300 300 1270 306 1180 346 1040 404 940 330 800 312S550 340 410 340 200 300 52 374Z", "dark"],
  ["M66 420C190 330 280 378 420 398S650 316 810 372 1050 470 1190 404 1310 372 1366 414L1360 470C1310 420 1280 424 1190 458 1050 512 950 430 810 416S560 450 420 450 200 410 62 494Z", "lit"],
  ["M58 520C190 446 290 486 430 506S650 428 810 484 1050 572 1190 512 1300 486 1352 526L1344 576C1290 532 1270 532 1190 560 1050 612 940 538 810 528S560 556 430 554 210 520 66 590Z", "dark"],
];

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
        {FOLDS.map(([d, k], i) => <path key={i} d={d} fill={k === "lit" ? shine : fold} fillOpacity={k === "lit" ? 0.3 : 0.46} />)}
        {/* zari along the top and a wide border at the hem */}
        <path d={CLOTH} fill="none" stroke={zari} strokeWidth="30" /><path d={CLOTH} fill="none" stroke={fold} strokeWidth="19" /><path d={CLOTH} fill="none" stroke={zari} strokeWidth="13" strokeDasharray=".1 24" strokeLinecap="round" />
        <path d="M54 640C190 590 290 590 430 640S650 690 810 650 1050 560 1190 590 1300 640 1350 610" fill="none" stroke={zari} strokeWidth="5" /><path d="M54 622C190 572 290 572 430 622S650 672 810 632 1050 542 1190 572 1300 622 1350 592" fill="none" stroke={zari} strokeWidth="9" strokeDasharray=".1 19" strokeLinecap="round" />
      </g>
      {/* latkans at the end that arrives first */}
      {[[44, 200], [24, 290], [76, 410], [50, 520], [72, 610], [62, 700]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${78 + (i % 3) * 9})`} color={i % 2 ? zari : main}><use href="#cf-tassel" transform="scale(1.5)" /></g>)}
    </svg>
  );
});
