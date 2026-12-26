import { memo } from "react";
import type { Bloom, World } from "./worlds";

const f = (n: number) => +n.toFixed(1);
const TAU = Math.PI * 2;

/** A ruffled petal ring: n little bumps on a circle. */
function ruffle(r: number, n: number, turn = 0, puff = 0.62) {
  const at = (i: number) => { const a = (i / n) * TAU + turn; return [f(Math.cos(a) * r), f(Math.sin(a) * r)]; };
  const bump = f(2 * r * Math.sin(Math.PI / n) * puff);
  return `M${at(0)}` + Array.from({ length: n }, (_, i) => `A${bump} ${bump} 0 0 1 ${at(i + 1)}`).join("") + "Z";
}
const Marigold = ({ id, c }: { id: string; c: [string, string, string, string] }) => (
  <g id={id}>
    <path d={ruffle(9, 14)} fill={c[0]} /><path d={ruffle(7.6, 13, 0.2)} fill={c[1]} /><path d={ruffle(5.9, 11, 0.5)} fill={c[2]} /><path d={ruffle(4.2, 9, 0.1)} fill={c[1]} /><path d={ruffle(2.5, 7, 0.4)} fill={c[3]} />
    <circle r="10.4" fill="url(#cf-ball)" />
  </g>
);
const Rose = ({ id, c }: { id: string; c: [string, string, string] }) => (
  <g id={id}>
    <path d={ruffle(7.6, 5, 0, 0.7)} fill={c[0]} /><path d={ruffle(6.4, 5, 0.6, 0.68)} fill={c[1]} /><path d={ruffle(4.6, 5, 0.1, 0.68)} fill={c[2]} /><path d={ruffle(3, 4, 0.7, 0.7)} fill={c[1]} />
    <path d="M.4-1.3C2-1.2 2.3.8 1 1.5-.8 2.4-2.6.9-2.2-1-1.7-3 1.2-3.7 3-2.3" fill="none" stroke={c[0]} strokeWidth=".8" strokeLinecap="round" /><circle r="10" fill="url(#cf-ball)" />
  </g>
);
const Pom = ({ id, c }: { id: string; c: [string, string] }) => (
  <g id={id}><path d={ruffle(8.4, 24, 0, 0.8)} fill={c[1]} /><path d={ruffle(6.6, 19, 0.2, 0.8)} fill={c[0]} /><path d={ruffle(3.6, 11, 0, 0.8)} fill={c[1]} opacity=".55" /><circle r="9.6" fill="url(#cf-ball)" /></g>
);

/** The drawings every garland, arch and flower heap below is made of. Mounted once, never seen itself. */
export const FloraDefs = memo(function FloraDefs() {
  return (
    <svg width="0" height="0" className="flora-defs" aria-hidden>
      <defs>
        <radialGradient id="cf-ball" cx=".36" cy=".3" r=".78"><stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset=".42" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#4a1205" stopOpacity=".5" /></radialGradient>
        <linearGradient id="cf-brass" x1="0" x2="1"><stop stopColor="#8f6215" /><stop offset=".3" stopColor="#f8e0a0" /><stop offset=".62" stopColor="#cf9a3a" /><stop offset="1" stopColor="#7d5411" /></linearGradient>
        <linearGradient id="cf-goldv" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#fbe7b4" /><stop offset=".5" stopColor="#d9a545" /><stop offset="1" stopColor="#8a5f16" /></linearGradient>
        <linearGradient id="cf-clay" x1="0" x2="1"><stop stopColor="#8d3a1d" /><stop offset=".35" stopColor="#e08a55" /><stop offset="1" stopColor="#7a2d14" /></linearGradient>
        <linearGradient id="cf-side" x1="0" x2="1"><stop stopColor="#fff" stopOpacity=".28" /><stop offset=".4" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#2a0a10" stopOpacity=".42" /></linearGradient>
        <radialGradient id="cf-fire" cx=".5" cy=".72" r=".62"><stop stopColor="#fffbe0" /><stop offset=".4" stopColor="#ffd452" /><stop offset=".8" stopColor="#ff8a1c" /><stop offset="1" stopColor="#e8490f" /></radialGradient>
        <radialGradient id="cf-glow"><stop stopColor="#ffd98a" stopOpacity=".75" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
        <radialGradient id="cf-pearl" cx=".34" cy=".3" r=".8"><stop stopColor="#fff" /><stop offset=".45" stopColor="#f7e3b4" /><stop offset="1" stopColor="#a87b35" /></radialGradient>
        <linearGradient id="cf-leafg" x1="0" x2="1"><stop stopColor="#5f9a4a" /><stop offset=".49" stopColor="#3f7d3c" /><stop offset=".51" stopColor="#2c6433" /><stop offset="1" stopColor="#1f4f2b" /></linearGradient>

        <Marigold id="cf-marigold" c={["#c9510c", "#f0831b", "#ffa92f", "#d8620f"]} />
        <Marigold id="cf-gold" c={["#d98a0c", "#f8b41c", "#ffd84e", "#ec9a12"]} />
        <Marigold id="cf-ivory" c={["#d9c39a", "#f4e6c8", "#fffaf0", "#e3c98f"]} />
        <Rose id="cf-rose" c={["#7c1024", "#b3203a", "#d4455a"]} /><Rose id="cf-coral" c={["#a83a1c", "#e2613f", "#fa9c7a"]} /><Rose id="cf-blush" c={["#c9767a", "#eba8a2", "#f9d2c6"]} />
        <Pom id="cf-pom-pink" c={["#f0508e", "#c21c5f"]} /><Pom id="cf-pom-teal" c={["#2fb3a8", "#0f7772"]} /><Pom id="cf-pom-violet" c={["#a06cd0", "#663a99"]} /><Pom id="cf-pom-sun" c={["#ffce3d", "#ec9a10"]} />
        <g id="cf-pearl-b"><circle r="4.2" fill="url(#cf-pearl)" /></g>
        <g id="cf-jasmine">{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0C-4.6-2-4.2-8 0-9.2 4.2-8 4.6-2 0 0Z" fill="#fffdf4" stroke="#cfd6ae" strokeWidth=".5" />)}<circle r="2.1" fill="#e9c659" /></g>
        <g id="cf-leaf"><path d="M0 0C7.5 5 8 16 0 26-8 16-7.5 5 0 0Z" fill="url(#cf-leafg)" /><path d="M0 2V23M0 7l3.6 2.7M0 7l-3.6 2.7M0 12l3.8 2.7M0 12l-3.8 2.7M0 17l2.6 2M0 17l-2.6 2" stroke="#a9cf83" strokeOpacity=".55" strokeWidth=".7" fill="none" /></g>
        <g id="cf-flame"><circle cy="-9" r="22" fill="url(#cf-glow)" /><path d="M0-22C5-14 6.5-9.5 5-4.5 3.8-.8 2 0 0 0S-3.8-.8-5-4.5C-6.5-9.5-5-14 0-22Z" fill="url(#cf-fire)" /></g>
        <g id="cf-bell"><path d="M0 0v5M-1 5h2C5 6 5.5 12 6.5 17c.5 2 2 3 3 4H-9.5c1-1 2.5-2 3-4C-5.5 12-5 6-1 5Z" fill="url(#cf-brass)" /><path d="M-9.5 21h19v2.2h-19Z" fill="#8a5f16" /><circle cy="25.5" r="2.6" fill="#c98f34" /></g>
        <g id="cf-tassel"><circle cy="3.5" r="3.8" fill="url(#cf-pearl)" /><path d="M-4 7h8l3 21H-7Z" fill="currentColor" /><path d="M-4 7h8l.6 3.5h-9.2Z" fill="#f3cf6c" /><path d="M-2.5 12-4.5 28M0 12V28M2.5 12l2 16" stroke="#0004" strokeWidth=".9" /></g>
        <g id="cf-drop"><path d="M0 0C4.5 7 6 11 5 15 4 19 2 20.5 0 20.5S-4 19-5 15C-6 11-4.5 7 0 0Z" fill="#fff3d2" fillOpacity=".82" /><path d="M0 0C4.5 7 6 11 5 15 4 19 2 20.5 0 20.5Z" fill="#d9a94f" fillOpacity=".55" /><path d="M-2 9c-1 3-1 5 .4 7" stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" /></g>
        <g id="cf-diya"><path d="M-27-12c0 11 12 18 27 18s27-7 27-18c-9 4-45 4-54 0Z" fill="url(#cf-clay)" /><ellipse cy="-12" rx="27" ry="6.5" fill="#5a2210" /><ellipse cy="-11.5" rx="22" ry="4.2" fill="#e8a33a" /><path d="M-22-3c9 5 35 5 44 0" fill="none" stroke="#ffe3a0" strokeWidth="1.6" strokeDasharray=".1 4" strokeLinecap="round" /><use href="#cf-flame" transform="translate(0 -13) scale(1.15)" /></g>
      </defs>
    </svg>
  );
});

const idOf = (b: Bloom) => `#cf-${b === "pearl" ? "pearl-b" : b}`;
/** One flower. Leaves hang from their stem, everything else sits on its middle. */
export const Flower = ({ b, x, y, s = 1, r = 0 }: { b: Bloom; x: number; y: number; s?: number; r?: number }) => <use href={idOf(b)} transform={`translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s.toFixed(2)})`} />;

/** The edge of a cusped arch, from its point down to the straight jamb. */
function edgeOf(foils: number) {
  const x0 = 176, xj = 17, y0 = 74, yj = 400, at = (k: number) => { const a = (k * Math.PI) / 2; return [x0 - (x0 - xj) * Math.cos(a), yj - (yj - y0) * Math.sin(a)] as const; };
  const cusps = Array.from({ length: foils + 1 }, (_, i) => at(1 - i / foils));
  const arcs = cusps.slice(1).map(([x, y], i) => { const r = f(Math.hypot(x - cusps[i][0], y - cusps[i][1]) * 0.56); return `A${r} ${r} 0 0 0 ${f(x)} ${f(y)}`; }).join("");
  // the same curve again, as points to pin flowers to
  const pins = cusps.slice(1).flatMap(([x, y], i) => { const [px, py] = cusps[i], n = Math.max(2, Math.round(Math.hypot(x - px, y - py) / 17)); return Array.from({ length: n }, (_, k) => { const t = k / n, mx = px + (x - px) * t, my = py + (y - py) * t, l = Math.hypot(x - px, y - py), sag = Math.sin(t * Math.PI) * l * 0.3; return { x: mx - ((py - y) / l) * -sag, y: my - ((x - px) / l) * -sag, cusp: k === 0 }; }); });
  // it reaches past the corner of the screen, so no edge of the paper shows while the arch is still coming closer
  return { d: `M-150-140H${x0}V${y0}${arcs}V1400H-150Z`, line: `M${x0} ${y0}${arcs}V1400`, cusps, pins };
}

/** The left half of the doorway a guest looks through, cut from two sheets of paper. The right half is its mirror image. */
export const ArchSide = memo(function ArchSide({ id, world, flip }: { id: string; world: World; flip?: boolean }) {
  const { d, line, cusps, pins } = edgeOf(world.foils), g = `ca-${id}${flip ? "r" : ""}`, [lit, dark, back] = world.paper, rich = world.edge.length > 1;
  return (
    <svg viewBox="0 0 200 1400" className="cw-arch" aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2=".25" y2="1"><stop stopColor={dark} /><stop offset=".2" stopColor={lit} /><stop offset="1" stopColor={dark} /></linearGradient>
        <pattern id={`${g}p`} width="26" height="34" patternUnits="userSpaceOnUse"><path d="M13 5C15.5 9 16.5 12 13 16 9.5 12 10.5 9 13 5ZM13 16.5c1.5 1.5 4 1.7 6 .6-1.3 2.6-4 3.3-6 2.2-2 1.1-4.7.4-6-2.2 2 1.1 4.5.9 6-.6ZM0 22C2.5 26 3.5 29 0 33M26 22c-2.5 4-3.5 7 0 11" fill={back} fillOpacity=".34" /></pattern>
      </defs>
      <g transform="translate(9 9)"><path d={d} fill={back} /><path d={line} fill="none" stroke="#fff3cf" strokeWidth="1.6" strokeOpacity=".8" /></g>
      <path d={d} fill="#2a0710" fillOpacity=".34" transform="translate(4.5 6)" />
      <path d={d} fill={`url(#${g})`} /><path d={d} fill={`url(#${g}p)`} />
      <path d={line} fill="none" stroke="url(#cf-goldv)" strokeWidth="3.4" /><path d={line} fill="none" stroke="#fff3cf" strokeWidth="1.7" strokeDasharray=".1 5.5" strokeLinecap="round" transform="translate(-7.5 -6)" strokeOpacity=".85" />
      {rich
        ? pins.map((p, i) => { const b = world.edge[i % world.edge.length]; return b === "leaf" ? <g key={i}><Flower b="leaf" x={p.x} y={p.y} s={0.62} r={-58 + ((i * 37) % 30)} /><Flower b="leaf" x={p.x} y={p.y} s={0.54} r={20 + ((i * 23) % 24)} /></g> : <Flower key={i} b={b} x={p.x} y={p.y} s={(p.cusp ? 1.2 : 0.86) + ((i * 7) % 3) * 0.05} r={i * 47} />; })
        : pins.map((p, i) => <Flower key={i} b="pearl" x={p.x} y={p.y} s={p.cusp ? 2 : 0.95} />)}
      {cusps.slice(1).map(([x, y], i) => <path key={i} d="M0-7C2.5-3 2.5 3 0 7-2.5 3-2.5-3 0-7Z" transform={`translate(${f(x * 0.46)} ${f(y - 26)}) rotate(${-34 + i * 9}) scale(1.5)`} fill="url(#cf-goldv)" opacity=".85" />)}
    </svg>
  );
});

/** Flower strings that hang from the points of the arch and sway a little. */
export const Strings = memo(function Strings({ world, flip }: { world: World; flip?: boolean }) {
  const { cusps } = edgeOf(world.foils), pearl = world.strings[0] === "pearl", from = cusps.slice(world.foils - 3, world.foils), long = flip ? [40, 150, 262] : [54, 176, 300];
  return (
    <svg viewBox="0 0 200 1400" className="cw-strings" aria-hidden>
      {from.map(([x, y], i) => {
        const step = pearl ? 9 : 13.5, n = Math.round(long[i] / step), sx = f(x + (i === 2 ? 5 : 2)), tone = world.strings[(i + 1) % world.strings.length];
        return (
          <g key={i} transform={`translate(${sx} ${f(y)})`} color={tone === "pom-teal" ? "#12817d" : tone === "pom-violet" ? "#663a99" : tone === "pom-sun" ? "#e08a10" : "#c21c5f"}>
            <path d={`M0 0V${f(n * step + 6)}`} stroke="#f0d79c" strokeWidth="1.1" />
            {Array.from({ length: n }, (_, k) => { const b = world.strings[(k + i) % world.strings.length]; return b === "leaf" ? <g key={k}><Flower b="leaf" x={0} y={k * step + 4} s={0.5} r={-52} /><Flower b="leaf" x={0} y={k * step + 4} s={0.5} r={52} /></g> : <Flower key={k} b={b} x={0} y={k * step + 12} s={pearl ? (k % 6 === 5 ? 1.5 : 0.8) : 0.8 + ((k * 5 + i) % 3) * 0.05} r={k * 61} />; })}
            <g transform={`translate(0 ${f(n * step + 10)})`}>{world.tip === "leaf" ? [-38, 0, 38].map((r) => <use key={r} href="#cf-leaf" transform={`rotate(${r}) scale(.8)`} />) : <use href={`#cf-${world.tip}`} transform={`scale(${world.tip === "drop" ? 1.05 : 0.95})`} />}</g>
          </g>
        );
      })}
    </svg>
  );
});
