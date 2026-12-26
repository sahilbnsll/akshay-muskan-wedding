import { useId, type CSSProperties } from "react";

const f = (n: number) => n.toFixed(1);

/** Cusped (multifoil) arch, the outline of a Rajasthani jharokha. Closed at the bottom. */
export function archPath(w: number, h: number, inset = 0, foils = 4) {
  const x0 = inset, x1 = w - inset, cx = w / 2, half = cx - inset, rise = half * 0.86, spring = inset + rise + half * 0.16;
  const pt = (t: number): [number, number] => { const a = (t * Math.PI) / 2; return [cx - half * Math.cos(a), spring - rise * Math.sin(a) * 0.93]; };
  const left = Array.from({ length: foils + 1 }, (_, i) => pt((i / foils) * 0.88));
  let d = `M${f(x0)} ${f(h)}L${f(x0)} ${f(spring)}`;
  for (let i = 1; i <= foils; i++) { const [ax, ay] = left[i - 1], [bx, by] = left[i], r = Math.hypot(bx - ax, by - ay) * 0.56; d += `A${f(r)} ${f(r)} 0 0 1 ${f(bx)} ${f(by)}`; }
  const [ex, ey] = left[foils], top = inset;
  d += `C${f(ex + half * 0.02)} ${f(ey - half * 0.1)} ${f(cx - half * 0.03)} ${f(top + half * 0.07)} ${f(cx)} ${f(top)}C${f(cx + half * 0.03)} ${f(top + half * 0.07)} ${f(w - ex - half * 0.02)} ${f(ey - half * 0.1)} ${f(w - ex)} ${f(ey)}`;
  for (let i = foils; i > 0; i--) { const [ax, ay] = left[i], [bx, by] = left[i - 1], r = Math.hypot(bx - ax, by - ay) * 0.56; d += `A${f(r)} ${f(r)} 0 0 1 ${f(w - bx)} ${f(by)}`; }
  return d + `L${f(x1)} ${f(h)}Z`;
}

/** Lotus-petal edge that joins one section to the next. Takes the colour of the section it belongs to. */
export function LotusEdge({ color }: { color: string }) {
  const id = useId();
  return (
    <svg className="lotus-edge" aria-hidden width="100%" height="34" style={{ color }}>
      <defs><pattern id={id} width="56" height="34" patternUnits="userSpaceOnUse"><path d="M0 34V30C0 17 17 14 28 0C39 14 56 17 56 30V34Z" fill="currentColor" /></pattern></defs>
      <rect width="100%" height="34" fill={`url(#${id})`} />
    </svg>
  );
}

const ring = (n: number, fn: (deg: number, i: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => fn((360 / n) * i, i));

export function Mandala({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-300 -300 600 600" className={className} style={style} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle r="22" /><circle r="34" /><circle r="98" /><circle r="104" /><circle r="190" /><circle r="196" /><circle r="280" strokeDasharray="1 9" strokeWidth="3" strokeLinecap="round" />
      {ring(12, (d) => <path key={d} transform={`rotate(${d})`} d="M0 -34C-17 -56 -11 -82 0 -98C11 -82 17 -56 0 -34ZM0 -48C-7 -62 -5 -76 0 -84C5 -76 7 -62 0 -48Z" />)}
      {ring(16, (d) => <path key={d} transform={`rotate(${d})`} d="M-20 -103C-34 -140 -14 -160 0 -188C14 -160 34 -140 20 -103M-9 -108C-16 -134 -7 -148 0 -164C7 -148 16 -134 9 -108" />)}
      {ring(16, (d) => <circle key={d} transform={`rotate(${d + 11.25})`} cy="-170" r="5" />)}
      {ring(24, (d) => <path key={d} transform={`rotate(${d})`} d="M-25 -196C-30 -226 -10 -238 0 -262C10 -238 30 -226 25 -196M0 -204V-238" />)}
      {ring(24, (d) => <circle key={d} transform={`rotate(${d + 7.5})`} cy="-246" r="3" fill="currentColor" />)}
    </svg>
  );
}

/** Pierced-stone lattice used as a quiet texture. */
export function Jaali({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg className={className} aria-hidden width="100%" height="100%">
      <defs>
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          <path d="M32 4L40 24L60 32L40 40L32 60L24 40L4 32L24 24ZM0 -10L8 8L0 14L-8 8ZM64 -10L72 8L64 14L56 8ZM0 50L8 56L0 74L-8 56ZM64 50L72 56L64 74L56 56ZM0 0L24 24M64 0L40 24M0 64L24 40M64 64L40 40" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function Flourish({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 28" className={`flourish ${className}`} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M120 3C113 10 113 18 120 25C127 18 127 10 120 3Z" fill="currentColor" stroke="none" />
      {[1, -1].map((s) => (
        <g key={s} transform={`translate(120 14) scale(${s} 1)`}>
          <path d="M13 0C20 -13 38 -11 36 0C34 8 24 6 26 0M13 0C22 12 44 10 58 0C66 -5 76 -4 82 0H112" /><circle cx="116" r="2.2" fill="currentColor" stroke="none" />
        </g>
      ))}
    </svg>
  );
}

const dome = (x: number, y: number, w: number) => `M${f(x - w / 2)} ${f(y)}C${f(x - w * 0.62)} ${f(y - w * 0.42)} ${f(x - w * 0.16)} ${f(y - w * 0.58)} ${f(x)} ${f(y - w * 0.86)}C${f(x + w * 0.16)} ${f(y - w * 0.58)} ${f(x + w * 0.62)} ${f(y - w * 0.42)} ${f(x + w / 2)} ${f(y)}Z M${f(x - 1.4)} ${f(y - w * 1.12)}h2.8V${f(y - w * 0.8)}h-2.8Z`;
const chhatri = (x: number, y: number, w: number) => `${dome(x, y, w)}M${f(x - w * 0.62)} ${f(y)}h${f(w * 1.24)}v${f(w * 0.1)}h${f(-w * 1.24)}Z${[-0.46, -0.18, 0.1, 0.38].map((k) => `M${f(x + w * k)} ${f(y)}h${f(w * 0.08)}v${f(w * 0.62)}h${f(-w * 0.08)}Z`).join("")}M${f(x - w * 0.6)} ${f(y + w * 0.6)}h${f(w * 1.2)}V340H${f(x - w * 0.6)}Z`;

/** An imagined Rajasthani skyline. Decorative only: not a picture of the venue. */
export function Skyline({ className, variant = 0 }: { className?: string; variant?: 0 | 1 }) {
  const spec: [number, number, number][] = variant
    ? [[90, 190, 70], [250, 150, 110], [410, 205, 60], [1030, 205, 60], [1190, 150, 110], [1350, 190, 70]]
    : [[40, 210, 90], [190, 240, 56], [330, 190, 80], [1110, 190, 80], [1250, 240, 56], [1400, 210, 90]];
  return (
    <svg viewBox="0 0 1440 340" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden fill="currentColor">
      <path d={spec.map((s) => chhatri(...s)).join("") + `M0 ${variant ? 268 : 284}H1440V340H0Z`} />
    </svg>
  );
}

export function Bell({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 150" className={className} aria-hidden>
      <path d="M30 0V70" stroke="#b8862f" strokeWidth="2" strokeDasharray="5 3" />
      <path d="M30 66c-4 0-6 3-6 7C14 78 12 92 11 106c-.5 7-3 11-6 14h50c-3-3-5.500-7-6-14-1-14-3-28-13-33 0-4-2-7-6-7Z" fill="url(#bellg)" />
      <path d="M5 120h50v5H5Z" fill="#8a5f16" /><circle cx="30" cy="131" r="6" fill="#a9771f" /><path d="M14 100h32M13 107h34" stroke="#8a5f16" strokeWidth="1.2" opacity=".6" />
      <defs><linearGradient id="bellg" x1="0" x2="1"><stop stopColor="#8f6215" /><stop offset=".35" stopColor="#f3d58d" /><stop offset=".65" stopColor="#c99434" /><stop offset="1" stopColor="#7d5411" /></linearGradient></defs>
    </svg>
  );
}
