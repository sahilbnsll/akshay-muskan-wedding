import { useId, type CSSProperties, type ReactNode } from "react";
import type { SceneName } from "../palace/Room";

/** Drawings shared by the story, the venue, the portraits, the letter and the farewell. Whatever is repeated many times is a small file in public/assets/rooms, drawn by scripts/make-room-art.mjs. */
const FILES = "/assets/rooms/";

const Gold = ({ id }: { id: string }) => <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fdeebd" /><stop offset=".28" stopColor="#d6a045" /><stop offset=".5" stopColor="#f7dc97" /><stop offset=".74" stopColor="#a87022" /><stop offset="1" stopColor="#e9c26c" /></linearGradient>;

/** The gold rim of an arched window. `corners` adds the carving above the arch, like the one over a palace door. Its outline is also cut in rooms.css (--arch-cut). */
export const ArchRim = ({ corners }: { corners?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className="archwin-rim" aria-hidden><img src={`${FILES}arch-rim${corners ? "-carved" : ""}.svg`} alt="" width={400} height={1400} loading="lazy" decoding="async" draggable={false} /></span>
);

/** One of the painted palace scenes, as a picture inside something. It is the lighter copy, large enough for every frame here, and on a phone the stage behind the page uses the same file, so there it costs nothing. */
export const Painting = ({ scene, at = "50% 80%", className = "" }: { scene: SceneName; /** object-position */ at?: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className={`rpaint ${className}`} aria-hidden><img src={`/assets/backgrounds/palace/${scene}-tall-m.webp`} alt="" loading="lazy" decoding="async" style={{ objectPosition: at }} draggable={false} /></span>
);

/** A painted scene behind a gold arch. */
export const ArchWindow = ({ scene, at, corners, children, className = "" }: { scene: SceneName; at?: string; corners?: boolean; children?: ReactNode; className?: string }) => (
  <span className={`archwin ${corners ? "archwin-carved" : ""} ${className}`}><span className="archwin-pic"><Painting scene={scene} at={at} />{children}</span><ArchRim corners={corners} /></span>
);

/** A string of marigolds and mango leaves, the kind tied over a doorway. Each length is its own file: a new pair of numbers goes into GARLANDS in scripts/make-room-art.mjs.
 *  The picture reaches a little past its box on both sides (EDGE), for the flowers and leaves at the two ends. */
const EDGE = 20;
export function Garland({ swags = 4, drop = 3, className = "" }: { swags?: number; drop?: number; className?: string }) {
  const w = swags * 100, h = 56 + drop * 17, real = [w + 2 * EDGE, 36 + drop * 17] as const, pct = (v: number) => `${+(v * 100).toFixed(3)}%`;
  return (
    <span className={`swag ${className}`} style={{ aspectRatio: `${w} / ${h}` }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${FILES}swag-${swags}-${drop}.svg`} alt="" width={real[0]} height={real[1]} style={{ left: pct(-EDGE / w), top: pct(-6 / h), width: pct(real[0] / w) }} loading="lazy" decoding="async" draggable={false} />
    </span>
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
export const SkyLantern = ({ className = "", style }: { className?: string; style?: CSSProperties }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className={`skylamp ${className}`} style={style}><img src={`${FILES}sky-lantern.svg`} alt="" width={60} height={76} loading="lazy" decoding="async" draggable={false} /></span>
);

/** Text whose words can arrive one after another. Read out as one ordinary sentence. */
export const Words = ({ children }: { children: string }) => <>{children.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className="w">{w}</span></span>)}</>;
