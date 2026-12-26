import { memo, useId, type CSSProperties } from "react";

/**
 * Lord Ganesha, drawn by hand for this invitation: large ears, a lotus crown, the third eye, one whole tusk and one
 * short one, and a trunk that curls under a modak, seated in a lotus inside a halo of rays and beads.
 *
 * Every line below is a centre line. `brush` swells and thins it like a pen, so the whole figure reads as one hand.
 */
type Ends = [number, number];
/** centre line, width, how much of the width is left at each end, and where along the line it is widest */
type Line = { d: string; w: number; ends?: Ends; peak?: number; /** also drawn on the other side */ pair?: 1; /** only in the large drawing */ fine?: 1 };

const LINES: Line[] = [
  // ears: his right one whole, his left one passing behind the modak
  { d: "M-74 -72C-90 -102 -124 -116 -148 -94C-172 -72 -166 -36 -155 -12C-149 1 -148 15 -140 30C-129 50 -112 52 -104 68C-98 81 -84 78 -78 62", w: 6.6, ends: [0.1, 0.2], peak: 0.35 },
  { d: "M74 -72C90 -102 124 -116 148 -94C172 -72 166 -36 155 -12C149 1 148 15 140 30C137 36 133 42 128 47", w: 6.6, ends: [0.1, 0.1], peak: 0.4 },
  { d: "M-82 -50C-94 -80 -122 -92 -137 -75C-152 -58 -145 -30 -135 -10C-128 4 -126 21 -111 34C-102 42 -94 46 -87 42", w: 3, peak: 0.4 },
  { d: "M82 -50C94 -80 122 -92 137 -75C152 -58 145 -30 135 -10C130 1 128 12 121 24", w: 3, peak: 0.4 },
  { d: "M90 -36C104 -53 120 -55 129 -45", w: 2.4, peak: 0.4, pair: 1, fine: 1 }, { d: "M91 -19C104 -29 117 -28 125 -17", w: 2.4, peak: 0.4, pair: 1, fine: 1 },
  { d: "M-89 -1C-99 -6 -110 0 -113 12", w: 2.4, peak: 0.4, fine: 1 }, { d: "M89 -1C97 -5 105 -3 109 3", w: 2.4, peak: 0.4, fine: 1 },
  // crown: the jewelled band, five lotus petals, the dome and its flame
  { d: "M0 -86C27 -86 56 -78 74 -55", w: 4.6, ends: [1, 0.3], peak: 0.2, pair: 1 }, { d: "M0 -103C31 -103 63 -94 81 -69", w: 4.6, ends: [1, 0.3], peak: 0.2, pair: 1 }, { d: "M74 -55C79 -57 82 -62 81 -69", w: 3, ends: [1, 1], pair: 1 },
  { d: "M0 -105C28 -112 25 -138 0 -156", w: 3.8, ends: [0.6, 0.1], pair: 1 }, { d: "M0 -113C12 -119 11 -133 0 -143", w: 1.8, pair: 1, fine: 1 },
  { d: "M23 -103C52 -107 56 -129 44 -146", w: 3.6, ends: [0.5, 0.1], pair: 1 }, { d: "M44 -146C32 -140 23 -132 19 -122", w: 3.6, ends: [0.1, 0.1], pair: 1 }, { d: "M30 -112C40 -115 44 -124 41 -134", w: 1.8, pair: 1, fine: 1 },
  { d: "M57 -94C78 -101 82 -116 74 -130", w: 3.6, ends: [0.5, 0.1], pair: 1 }, { d: "M74 -130C64 -126 56 -120 52 -112", w: 3.6, ends: [0.1, 0.1], pair: 1 },
  { d: "M39 -149C34 -166 14 -166 9 -178", w: 3.8, ends: [0.1, 0.5], pair: 1 }, { d: "M20 -139C18 -152 6 -160 0 -174", w: 2, pair: 1, fine: 1 },
  { d: "M-11 -178C-5 -182 5 -182 11 -178", w: 3.4, ends: [1, 1] }, { d: "M0 -181C9 -185 7 -193 0 -200", w: 3.2, ends: [0.6, 0.1], pair: 1 },
  // face, brows, eyes and the third eye
  { d: "M72 -56C84 -36 85 -8 73 14C66 27 57 36 46 45", w: 5, ends: [0.2, 0.1], pair: 1 },
  { d: "M20 -27C33 -41 58 -41 76 -25", w: 4.2, ends: [0.1, 0], peak: 0.4, pair: 1 }, { d: "M25 -3C35 -16 54 -18 75 -9", w: 6, ends: [0.1, 0], peak: 0.45, pair: 1 }, { d: "M25 -3C37 7 54 7 67 -8", w: 2.4, ends: [0.1, 0.1], pair: 1 },
  { d: "M0 -70C12 -55 11 -39 0 -31", w: 3, ends: [0, 0.3], peak: 0.6, pair: 1 },
  // trunk
  { d: "M-19 -20C-26 8 -39 30 -39 60C-39 104 -8 140 44 140C88 140 112 118 108 97C105 82 86 81 82 93", w: 6.6, ends: [0.1, 0.1] },
  { d: "M19 -20C25 8 22 30 19 52C16 80 28 107 54 108C69 108 79 102 82 93", w: 5.4, ends: [0.1, 0.1], peak: 0.6 },
  ...["M-25 10C-13 18 7 18 19 10", "M-31 27C-19 35 6 35 18 27", "M-34 44C-22 52 3 52 15 43", "M-34 61C-22 69 0 69 12 59", "M-31 78C-19 85 1 85 13 76", "M-23 97C-11 100 6 100 18 91", "M-9 115C3 111 15 111 27 102"].map((d): Line => ({ d, w: 2, fine: 1 })),
  // tusks: one whole, one short
  { d: "M49 49C52 60 60 69 73 73", w: 4.4, ends: [0.4, 0], peak: 0.4 }, { d: "M21 65C32 81 55 85 73 73", w: 4.4, ends: [0.2, 0], peak: 0.45 },
  { d: "M-49 49C-51 57 -55 63 -61 67", w: 4, ends: [0.4, 1] }, { d: "M-36 77C-42 82 -48 84 -55 84", w: 4, ends: [0.2, 1] }, { d: "M-61 67C-68 69 -65 82 -55 84C-52 77 -54 70 -61 67", w: 2.8, ends: [1, 1] },
  // modak
  { d: "M95 85C80 83 76 63 90 54C98 49 102 43 104 34C106 43 110 49 118 54C132 63 128 83 113 85C107 86 101 86 95 85", w: 3.8, ends: [1, 1] },
  { d: "M94 83C88 71 92 55 104 37", w: 1.8, fine: 1 }, { d: "M114 83C120 71 116 55 104 37", w: 1.8, fine: 1 }, { d: "M104 85C104 71 104 55 104 39", w: 1.8, fine: 1 },
  // necklace and shoulders
  { d: "M-72 78C-70 104 -50 124 -24 130", w: 3, ends: [0.1, 0], peak: 0.4, fine: 1 }, { d: "M-102 100C-118 102 -130 108 -137 119", w: 3.4, fine: 1 }, { d: "M114 102C124 104 133 109 138 117", w: 3.4, fine: 1 },
  // lotus
  { d: "M0 200C36 190 28 164 0 149", w: 4.4, ends: [0.5, 0.1], peak: 0.4, pair: 1 },
  { d: "M27 168C34 158 44 150 57 146", w: 3.8, ends: [0, 0.1], pair: 1 }, { d: "M57 146C64 170 46 196 10 200", w: 4, ends: [0.1, 0.1], peak: 0.45, pair: 1 },
  { d: "M62 160C72 148 87 138 104 134", w: 3.8, ends: [0, 0.1], pair: 1 }, { d: "M104 134C106 166 78 196 32 200", w: 4, ends: [0.1, 0.1], peak: 0.45, pair: 1 },
  { d: "M105 150C114 134 130 121 148 115", w: 3.8, ends: [0, 0.1], pair: 1 }, { d: "M148 115C143 158 108 192 56 200", w: 4, ends: [0.1, 0.1], peak: 0.45, pair: 1 },
  { d: "M0 192C0 184 0 174 0 164", w: 1.8, fine: 1 }, { d: "M30 188C42 180 49 170 52 158", w: 1.8, pair: 1, fine: 1 }, { d: "M64 185C82 175 94 162 97 146", w: 1.8, pair: 1, fine: 1 }, { d: "M94 179C114 167 131 149 139 130", w: 1.8, pair: 1, fine: 1 },
];
/** x, y, radius. The first list is mirrored: eyes and the jewels of the crown. */
const PAIRED = [[47, -5.6, 6.2], [15.5, -93.5, 2.7], [31, -90, 2.7], [46.5, -83.5, 2.7], [61.5, -73, 2.7]];
const JEWELS = [[0, -45, 3.6], [0, -94.5, 3.6], [0, -126, 4.6]];
const PEARLS = [[-92, 98.5, 2.8], [-80, 96, 3], [-74.5, 107, 3], [-66.5, 116.5, 3], [-57, 124.5, 3], [-46.5, 131, 3], [-35, 135.8, 3]];

const near = (n: number) => String(Math.round(n * 10) / 10);
/** Turns a centre line into the outline of a pen stroke that is thin where it starts and ends. */
function brush({ d, w, ends: [a, b] = [0, 0], peak = 0.5 }: Line) {
  const n = d.match(/-?[\d.]+/g)!.map(Number), p = Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]]), segs = (p.length - 1) / 3;
  const half = (t: number) => { const k = t < peak ? t / peak : (1 - t) / (1 - peak), e = t < peak ? a : b; return (w / 2) * (e + (1 - e) * Math.sin((Math.min(1, Math.max(0, k)) * Math.PI) / 2)); };
  const normal = (u: number[], v: number[]) => { const x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
  const one: string[] = [], two: string[] = [];
  for (let s = 0; s < segs; s++) {
    const q = p.slice(s * 3, s * 3 + 4), m = [normal(q[0], q[1]), normal(q[0], q[2]), normal(q[1], q[3]), normal(q[2], q[3])];
    for (let i = s ? 1 : 0; i < 4; i++) { const h = half((s + i / 3) / segs); one.push(`${near(q[i][0] + m[i][0] * h)} ${near(q[i][1] + m[i][1] * h)}`); two.unshift(`${near(q[i][0] - m[i][0] * h)} ${near(q[i][1] - m[i][1] * h)}`); }
  }
  const curves = (l: string[]) => l.slice(1).map((v, i) => (i % 3 ? " " : "C") + v).join("");
  return `M${one[0]}${curves(one)}L${two[0]}${curves(two)}Z`;
}
const INK = LINES.map(brush);

const R = Math.PI / 180, at = (r: number, a: number) => `${near(r * Math.sin(a * R))} ${near(-r * Math.cos(a * R))}`;
const halo = (r: number, a: number) => `M${at(r, -a)}A${r} ${r} 0 1 1 ${at(r, a)}`;
const wedge = (a: number, from: number, to: number, w: number) => `M${at(from, a - w)}L${at(to, a)}L${at(from, a + w)}Z`;
const around = Array.from({ length: 72 }, (_, i) => i * 5 - 180).filter((a) => Math.abs(a) < 135);
/** Rays outside the halo, and finer ones behind the crown. */
const RAYS = around.filter((a) => a % 10 === 0).map((a) => wedge(a, 218, a % 20 ? 232 : 239, 0.4)).join("") + [19, 26, 33, 40, 47].flatMap((a, i) => [a, -a].map((s) => wedge(s, 200, i % 2 ? 172 : 160, 0.37))).join("");
const BEADS = around.filter((a) => a % 10).map((a) => at(221, a).split(" ").map(Number));

type Props = {
  /** "full" has the rays, folds and pearls. "mark" is the same figure cut heavier, for 40 to 100 pixels. */
  size?: "full" | "mark";
  /** Leave out for the finished drawing. "wait" is a blank page, "go" lets the pen run and then the gold settle. */
  draw?: "wait" | "go";
  decorative?: boolean;
  /** Without the halo, for a medallion that already has a rim of its own. */
  bare?: boolean;
  className?: string;
};

export const Ganesha = memo(function Ganesha({ size = "full", draw, decorative, bare, className = "" }: Props) {
  const id = useId(), full = size === "full", shown = LINES.map((l, i) => ({ ...l, ink: INK[i] })).filter((l) => full || !l.fine);
  const both = (key: string, l: Line, node: (mirror?: string) => React.ReactNode) => <g key={key}>{node()}{l.pair && node("scale(-1 1)")}</g>;
  return (
    <svg viewBox={full ? "-242 -242 484 484" : bare ? "-210 -210 420 420" : "-216 -216 432 432"} className={`ganesha ganesha-${size} ${className}`} data-draw={draw} {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": "Lord Ganesha, seated in a lotus with a modak" })}>
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-170" y1="-210" x2="170" y2="210"><stop className="gan-a" /><stop offset=".34" className="gan-b" /><stop offset=".58" className="gan-a" /><stop offset=".8" className="gan-c" /><stop offset="1" className="gan-a" /></linearGradient></defs>
      {draw && (
        <g className="gan-pen" fill="none" stroke={`url(#${id})`} strokeWidth={full ? 2.2 : 5}>
          {!bare && <path pathLength={1} d={halo(208, 132)} style={{ "--i": 0 } as CSSProperties} />}
          {shown.map((l, i) => both(l.d, l, (m) => <path pathLength={1} d={l.d} transform={m} style={{ "--i": i } as CSSProperties} />))}
        </g>
      )}
      <g className="gan-ink" fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth={full ? 0.5 : bare ? 2.8 : 3.6} strokeLinejoin="round" strokeLinecap="round">
        {!bare && <path fill="none" strokeWidth={full ? 2.8 : 5} d={halo(208, 132)} />}
        {full && <><path fill="none" strokeWidth="1.2" d={halo(214, 133)} /><path stroke="none" d={RAYS} />{BEADS.map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="2" stroke="none" />)}</>}
        {shown.map((l) => both(l.d, l, (m) => <path d={l.ink} transform={m} />))}
        {PAIRED.flatMap(([x, y, r], i) => (full || !i ? [x, -x] : []).map((cx) => <circle key={cx + "," + y} cx={cx} cy={y} r={r} />))}
        {JEWELS.map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} />)}
        {full && <>{PEARLS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}<circle cx="-92" cy="88" r="4.4" fill="none" strokeWidth="2.8" /></>}
      </g>
    </svg>
  );
});

/** The gold and maroon medallion: above the palace doors, on the cover of the invitation and at the head of the card. */
export const Seal = ({ draw, className = "", decorative = true }: Pick<Props, "draw" | "className" | "decorative">) => (
  <span className={`seal ${className}`}><i aria-hidden /><Ganesha size="mark" bare draw={draw} decorative={decorative} /></span>
);
