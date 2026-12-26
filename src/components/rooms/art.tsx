import { useId, type CSSProperties, type ReactNode } from "react";
import { archPath } from "../ornaments";
import type { SceneName } from "../palace/Room";

/** Drawings shared by the story, the venue, the portraits, the letter and the farewell. All of it is drawn by hand here. */

const Gold = ({ id }: { id: string }) => <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fdeebd" /><stop offset=".28" stopColor="#d6a045" /><stop offset=".5" stopColor="#f7dc97" /><stop offset=".74" stopColor="#a87022" /><stop offset="1" stopColor="#e9c26c" /></linearGradient>;

/** The arch is drawn 400 wide and far taller than any window, so its head keeps its shape while the jambs run on to the floor. The same outline is cut in rooms.css (--arch-cut). */
const RIM = archPath(400, 1400, 9), LINE = archPath(400, 1400, 19), BEADS = archPath(400, 1400, 9);
const petal = "M0 0C-9 -10 -7 -22 0 -30C7 -22 9 -10 0 0Z", leaf = "M0 0C16 -4 30 2 40 16C24 18 8 14 0 0Z";

/** The gold rim of an arched window. With `corners` it also fills the two corners above the arch, like the carving over a palace door. */
export function ArchRim({ corners }: { corners?: boolean }) {
  const id = useId();
  return (
    <span className="archwin-rim" aria-hidden><svg viewBox="0 0 400 1400" fill="none">
      <defs><Gold id={id} /></defs>
      {corners && <>
        <path className="archwin-corners" d={`M0 0H400V1400H0Z${archPath(400, 1400, 9)}`} fillRule="evenodd" />
        {[1, -1].map((s) => <g key={s} transform={s > 0 ? undefined : "translate(400 0) scale(-1 1)"} fill={`url(#${id})`}>
          <g transform="translate(48 48)">{[0, 60, 120, 180, 240, 300].map((d) => <path key={d} d={petal} transform={`rotate(${d}) translate(0 -5) scale(.86)`} />)}<circle r="5.5" fill="#fff1c4" /></g>
          <path d={leaf} transform="translate(78 26)" /><path d={leaf} transform="translate(126 20) scale(.62)" /><path d={leaf} transform="translate(26 78) rotate(90) scale(1 -1)" /><path d={leaf} transform="translate(17 124) rotate(90) scale(.55 -.55)" />
          <circle cx="160" cy="21" r="2.6" /><circle cx="172" cy="17" r="1.8" />
        </g>)}
      </>}
      <path d={RIM} stroke={`url(#${id})`} strokeWidth="14" strokeLinejoin="round" />
      <path d={BEADS} stroke="#7a4b10" strokeWidth="4.6" strokeOpacity=".5" />
      <path d={BEADS} stroke="#fff3cf" strokeWidth="3.6" strokeLinecap="round" strokeDasharray="0 10.5" />
      <path d={LINE} stroke="#4a0e18" strokeWidth="4" /><path d={LINE} stroke="#f0d79c" strokeWidth="1.3" />
    </svg></span>
  );
}

/** One of the painted palace scenes, as a picture inside something. It is the lighter copy, large enough for every frame here, and on a phone the stage behind the page uses the same file, so there it costs nothing. */
export const Painting = ({ scene, at = "50% 80%", className = "" }: { scene: SceneName; /** object-position */ at?: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className={`rpaint ${className}`} aria-hidden><img src={`/assets/backgrounds/palace/${scene}-tall-m.webp`} alt="" loading="lazy" decoding="async" style={{ objectPosition: at }} draggable={false} /></span>
);

/** A painted scene behind a gold arch. */
export const ArchWindow = ({ scene, at, corners, children, className = "" }: { scene: SceneName; at?: string; corners?: boolean; children?: ReactNode; className?: string }) => (
  <span className={`archwin ${className}`}><span className="archwin-pic"><Painting scene={scene} at={at} />{children}</span><ArchRim corners={corners} /></span>
);

/** A marigold, 20 units across. */
function Marigold({ x, y, s = 1, warm }: { x: number; y: number; s?: number; warm?: boolean }) {
  const [a, b, c] = warm ? ["#c8570c", "#ec8a17", "#ffb93a"] : ["#d98a08", "#f7b21c", "#ffdc6a"];
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    <path fill={a} d="M0-10C2.600-10 3.500-8.600 4.200-7.800C5.600-8.200 7.800-7.200 7.900-5C9.600-4 10.200-1.800 8.900 0C10.200 1.800 9.600 4.200 7.700 5C7.500 7.300 5.600 8.300 3.900 7.800C2.700 9.800-.4 10.400-2.100 8.600C-4.200 9.700-6.800 8.400-6.900 6C-9 5.600-10.100 3-8.900 1C-10.400-.7-9.800-3.500-7.700-4.300C-7.800-6.800-5.400-8.300-3.500-7.600C-2.800-9.200-1.500-10 0-10Z" />
    <path fill={b} d="M0-7C1.900-7 2.500-5.900 3-5.300C4.300-5.500 5.700-4.500 5.500-3C6.900-2.200 7-.3 6 .7C6.600 2.200 5.600 3.900 4.100 4C3.600 5.600 1.700 6.300.4 5.400C-1 6.500-3 5.900-3.500 4.400C-5.200 4.300-6.200 2.500-5.600 1C-6.900 0-6.700-2.100-5.200-2.900C-5.300-4.600-3.700-5.700-2.300-5.300C-1.800-6.400-1-7 0-7Z" />
    <circle r="3.100" fill={c} /><circle cx="-.8" cy="-.9" r="1.200" fill="#fff2b8" opacity=".7" />
  </g>;
}

/** A string of marigolds and mango leaves, the kind tied over a doorway. */
export function Garland({ swags = 4, drop = 3, className = "" }: { swags?: number; drop?: number; className?: string }) {
  const w = 100, W = swags * w, sag = 26, per = 7;
  return (
    <svg className={`swag ${className}`} viewBox={`0 -6 ${W} ${30 + drop * 17 + 26}`} aria-hidden>
      <g fill="none" stroke="#7a5210" strokeWidth="1">{Array.from({ length: swags }, (_, k) => <path key={k} d={`M${k * w} 2Q${k * w + w / 2} ${sag * 2 + 2} ${(k + 1) * w} 2`} />)}</g>
      {Array.from({ length: swags }, (_, k) => Array.from({ length: per }, (_, i) => { const t = (i + 0.5) / per; return <Marigold key={`${k}-${i}`} x={(k + t) * w} y={2 + 4 * sag * t * (1 - t)} s={0.86} warm={i % 2 === 0} />; }))}
      {Array.from({ length: swags + 1 }, (_, k) => { const n = drop - (k % 2 ? 1 : 0); return <g key={k} transform={`translate(${k * w} 0)`}>
        {[-1, 1].map((s) => <path key={s} transform={`rotate(${s * 26})`} d="M0 2C-7 14 -6 28 0 38C6 28 7 14 0 2Z" fill={s > 0 ? "#2f6b45" : "#24573a"} />)}
        <path d={`M0 0V${n * 17 + 14}`} stroke="#7a5210" strokeWidth="1" />
        {Array.from({ length: n }, (_, i) => <Marigold key={i} x={0} y={6 + i * 17} s={0.92} warm={(i + k) % 2 === 1} />)}
        <path d={`M-4 ${n * 17 + 1}h8l-1.500 5h-5Z`} fill="#b8862f" /><path d={`M-3 ${n * 17 + 6}L-5 ${n * 17 + 19}H5L3 ${n * 17 + 6}Z`} fill="#a83a55" />
      </g>; })}
    </svg>
  );
}

/** The garland along the top of a wide panel: the same size of flower on a phone and on a large screen, where more of it hangs. */
export const Festoon = ({ swags = 6, wide = 2 }: { swags?: number; /** how many times longer it is on a large screen */ wide?: number }) => (
  <span className="festoon" aria-hidden><Garland swags={swags} drop={3} className="festoon-small" /><Garland swags={swags * wide} drop={3} className="festoon-large" /></span>
);

/** A gold lotus with something at its heart: the number of a chapter, or a day. */
export function Lotus({ children, className = "", lang }: { children?: ReactNode; className?: string; lang?: string }) {
  const id = useId();
  return (
    <span className={`lotusmark ${className}`} aria-hidden>
      <svg viewBox="-60 -60 120 120"><defs><Gold id={id} /></defs>
        <g fill={`url(#${id})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -33C-10 -40 -9 -51 0 -58C9 -51 10 -40 0 -33Z" />)}</g>
        <g fill="none" stroke={`url(#${id})`}><circle r="33" strokeWidth="2.500" /><circle r="28.500" strokeWidth=".9" />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30 + 15})`} d="M0 -37C-6 -42 -5 -48 0 -52C5 -48 6 -42 0 -37Z" strokeWidth="1" />)}</g>
      </svg>
      <b lang={lang}>{children}</b>
    </span>
  );
}

/** The wax seal of the invitation. The letters are drawn as text so they follow the site's own face. */
export function WaxSeal({ letters, className = "", style }: { letters: string; className?: string; style?: CSSProperties }) {
  const id = useId();
  return (
    <svg className={`waxseal ${className}`} viewBox="0 0 160 160" aria-hidden style={style}>
      <defs>
        <radialGradient id={`${id}a`} cx=".36" cy=".28" r=".85"><stop stopColor="#c8364a" /><stop offset=".45" stopColor="#971c30" /><stop offset="1" stopColor="#560a18" /></radialGradient>
        <radialGradient id={`${id}b`} cx=".62" cy=".7" r=".8"><stop stopColor="#b02a3e" /><stop offset="1" stopColor="#6b0f1f" /></radialGradient>
      </defs>
      <path fill={`url(#${id}a)`} d="M82 5C97 3 104 12 117 15C131 18 141 25 145 39C149 51 157 60 156 76C155 91 149 99 146 112C142 128 131 137 117 142C104 146 97 155 80 154C64 154 57 146 43 143C28 139 19 130 15 116C12 103 3 95 5 78C6 63 13 57 16 44C20 29 30 21 44 17C57 13 67 7 82 5Z" />
      <path d="M30 40C40 24 58 16 78 14" stroke="#f3a3a8" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".55" />
      <circle cx="80" cy="80" r="53" fill={`url(#${id}b)`} /><circle cx="80" cy="80" r="53" fill="none" stroke="#4a0813" strokeWidth="2.500" opacity=".7" /><path d="M36 109A53 53 0 0 0 124 109" fill="none" stroke="#e2707c" strokeWidth="2" opacity=".6" />
      <circle cx="80" cy="80" r="46" fill="none" stroke="#e78a92" strokeWidth="1.400" strokeDasharray="0 6.020" strokeLinecap="round" opacity=".8" />
      <g textAnchor="middle" fontSize="37" style={{ fontFamily: "var(--font-serif)" }}><text x="80" y="94.500" fill="#4a0813">{letters}</text><text x="80" y="93" fill="#f6b9b5">{letters}</text></g>
    </svg>
  );
}

/** A clay lamp. The flame is a separate shape so it can be lit. */
export const Diya = ({ className = "" }: { className?: string }) => (
  <svg className={`rdiya ${className}`} viewBox="0 0 60 64" aria-hidden>
    <g className="rdiya-flame"><path d="M41 6C49 17 50 27 41 33C32 27 33 17 41 6Z" fill="#ffb02e" /><path d="M41 15C45.500 21 45.500 27 41 31C36.500 27 36.500 21 41 15Z" fill="#fff1b0" /></g>
    <path d="M4 36C18 42 38 42 56 33C54 50 42 60 27 60C14 60 6 50 4 36Z" fill="#a8452b" /><path d="M4 36C18 42 38 42 56 33C44 31 18 31 4 36Z" fill="#5a1d10" /><path d="M10 47C20 52 38 51 49 43" stroke="#f0c56a" strokeWidth="2" strokeDasharray="0 5" strokeLinecap="round" fill="none" />
  </svg>
);

/** A paper lantern let go into the night sky. */
export const SkyLantern = ({ className = "", style }: { className?: string; style?: CSSProperties }) => {
  const id = useId();
  return (
    <span className={`skylamp ${className}`} style={style}><svg viewBox="0 0 60 76" aria-hidden>
      <defs><radialGradient id={id} cx=".5" cy=".86" r=".95"><stop stopColor="#fff3c4" /><stop offset=".3" stopColor="#ffc85c" /><stop offset=".68" stopColor="#ee8130" /><stop offset="1" stopColor="#b9482a" /></radialGradient></defs>
      <path d="M30 3C45 3 55 12 54 25C53 41 47 54 44 66H16C13 54 7 41 6 25C5 12 15 3 30 3Z" fill={`url(#${id})`} />
      <path d="M30 3C22 14 20 40 24 66M30 3C38 14 40 40 36 66M9 38C22 43 38 43 51 38" fill="none" stroke="#8a3216" strokeWidth="1" opacity=".45" />
      <path d="M15 65H45L43.500 71H16.500Z" fill="#8a3a18" /><path d="M30 52C34 59 34 64 30 67C26 64 26 59 30 52Z" fill="#fffbe6" />
    </svg></span>
  );
};

/** Text whose words can arrive one after another. Read out as one ordinary sentence. */
export const Words = ({ children }: { children: string }) => <>{children.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="w">{w}</span></span>)}</>;
