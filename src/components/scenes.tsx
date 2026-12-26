import { archPath, Jaali, Mandala } from "./ornaments";

const Flame = () => (
  <g className="flame">
    <path d="M0 0C-26 -14 -22 -44 -6 -58C-8 -42 4 -42 2 -78C26 -56 34 -18 0 0Z" fill="#e8741c" />
    <path d="M0 0C-15 -10 -13 -28 -3 -38C-3 -28 6 -30 5 -50C19 -34 20 -10 0 0Z" fill="#ffc24a" />
    <path d="M0 0C-7 -6 -5 -14 0 -22C7 -14 8 -6 0 0Z" fill="#fff2c4" />
  </g>
);

/** Phere: a flower-hung mandap around the sacred fire. */
export function MandapScene() {
  return (
    <svg viewBox="0 0 480 400" className="scene" role="img" aria-label="A wedding mandap with the sacred fire">
      <defs>
        <clipPath id="ms"><path d={archPath(480, 400, 40, 5)} /></clipPath>
        <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c4553a" /><stop offset=".55" stopColor="#ee9f55" /><stop offset="1" stopColor="#f9d9a0" /></linearGradient>
        <linearGradient id="mgold" x1="0" x2="1"><stop stopColor="#96661a" /><stop offset=".4" stopColor="#f4d890" /><stop offset="1" stopColor="#a87520" /></linearGradient>
        <radialGradient id="mglow"><stop stopColor="#ffe9a8" stopOpacity=".95" /><stop offset="1" stopColor="#ffb648" stopOpacity="0" /></radialGradient>
      </defs>
      <g clipPath="url(#ms)">
        <rect width="480" height="400" fill="url(#msky)" />
        <g transform="translate(120 70)" color="#fff1cf" opacity=".32"><Mandala style={{ width: 240, height: 240 }} /></g>
        <path d="M0 352H480V400H0Z" fill="#8c2f2a" /><path d="M70 340H410L436 366H44Z" fill="#b14a35" /><path d="M62 349H418" stroke="#f4d890" strokeWidth="2" strokeDasharray="8 5" />
        {/* canopy */}
        <path d="M96 152C96 116 178 116 240 74C302 116 384 116 384 152Z" fill="#7a1f2b" /><path d="M96 152C150 132 200 118 240 74C280 118 330 132 384 152" fill="none" stroke="#f4d890" strokeWidth="2.500" /><path d="M240 74V56" stroke="#f4d890" strokeWidth="4" /><circle cx="240" cy="53" r="5" fill="#f4d890" />
        <path d={"M88 150H392V168" + Array.from({ length: 8 }, (_, i) => `Q${392 - 19 - i * 38} 194 ${392 - 38 - i * 38} 168`).join("") + "Z"} fill="#9d2f38" /><path d="M88 152H392" stroke="url(#mgold)" strokeWidth="7" />
        {[104, 368].map((x) => <path key={x} d={`M${x - 6} 152h13v190h-13Z`} fill="url(#mgold)" />)}
        {[150, 324].map((x) => <path key={x} d={`M${x - 3} 160h8v168h-8Z`} fill="#b98435" />)}
        <image href="/assets/decor/toran.webp" x="104" y="150" width="134" height="54" /><image href="/assets/decor/toran.webp" x="238" y="150" width="134" height="54" />
        {[88, 122, 346, 380].map((x) => <image key={x} href="/assets/decor/strand.webp" x={x} y="152" width="15" height="160" />)}
        {/* fire */}
        <circle className="glow" cx="240" cy="300" r="92" fill="url(#mglow)" />
        <g transform="translate(240 322) scale(1.050)"><Flame /></g>
        <path d="M206 318H274L266 332H278V342H202V332H214Z" fill="#6b1a22" /><path d="M206 319H274" stroke="#f4d890" strokeWidth="3" />
        {[160, 288].map((x) => <g key={x}><rect x={x - 4} y="326" width="40" height="9" rx="4" fill="#e3be73" /><rect x={x - 2} y="334" width="36" height="8" fill="#7a1f2b" /></g>)}
      </g>
      <path d={archPath(480, 400, 40, 5)} fill="none" stroke="#b8862f" strokeWidth="2.500" /><path d={archPath(480, 400, 29, 5)} fill="none" stroke="#b8862f" strokeWidth="1" />
    </svg>
  );
}

/** Reception: a lit stage under string lights. */
export function ReceptionScene() {
  const bulbs = (y: number, sag: number, n: number, o: number) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return <circle key={`${y}${i}`} className="bulb" style={{ animationDelay: `${(i * 0.37 + o) % 2.4}s` }} cx={(u * 480).toFixed(1)} cy={(y + sag * 4 * u * (1 - u)).toFixed(1)} r="3" fill="#ffe3a0" />; });
  return (
    <svg viewBox="0 0 480 400" className="scene" role="img" aria-label="A reception stage with chandelier and string lights">
      <defs>
        <clipPath id="rs"><path d={archPath(480, 400, 40, 5)} /></clipPath>
        <linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2c0810" /><stop offset="1" stopColor="#7b2230" /></linearGradient>
        <radialGradient id="rglow"><stop stopColor="#ffdf9e" stopOpacity=".75" /><stop offset="1" stopColor="#ffb648" stopOpacity="0" /></radialGradient>
        <linearGradient id="rgold" x1="0" x2="1"><stop stopColor="#96661a" /><stop offset=".4" stopColor="#f4d890" /><stop offset="1" stopColor="#a87520" /></linearGradient>
      </defs>
      <g clipPath="url(#rs)">
        <rect width="480" height="400" fill="url(#rsky)" /><g color="#e3be73" opacity=".1"><Jaali /></g>
        <ellipse className="glow" cx="240" cy="210" rx="190" ry="150" fill="url(#rglow)" />
        <g transform="translate(130 130)"><path d={archPath(220, 226, 0, 4)} fill="#a8414a" /><path d={archPath(220, 226, 10, 4)} fill="#f2cdb9" stroke="#f4d890" strokeWidth="2" /></g>
        <image href="/assets/decor/corner.webp" x="122" y="124" width="104" height="104" /><g transform="translate(358 124) scale(-1 1)"><image href="/assets/decor/corner.webp" width="104" height="104" /></g>
        <path d="M0 350H480V400H0Z" fill="#4c0f1b" /><path d="M84 336H396V356H84Z" fill="#8c2a35" /><path d="M84 338H396" stroke="#f4d890" strokeWidth="2.500" />
        {/* sofa */}
        <path d="M176 270Q176 244 208 250Q240 226 272 250Q304 244 304 270V304H176Z" fill="#7a1f2b" stroke="url(#rgold)" strokeWidth="4" /><path d="M160 288q14 -10 20 4v14H300v-14q6 -14 20 -4v36H160Z" fill="#93303b" stroke="url(#rgold)" strokeWidth="3" /><path d="M170 324v12M310 324v12" stroke="#f4d890" strokeWidth="5" />
        {/* chandelier */}
        <path d="M240 26V84" stroke="#f4d890" strokeWidth="2" /><path d="M196 96C202 122 278 122 284 96M212 92C216 108 264 108 268 92M240 80V126" fill="none" stroke="#f4d890" strokeWidth="3" />
        {[196, 212, 240, 268, 284].map((x, i) => <g key={x}><path d={`M${x - 3} ${i === 2 ? 78 : 86}h6v10h-6Z`} fill="#fff1cf" /><circle className="bulb" style={{ animationDelay: `${i * 0.3}s` }} cx={x} cy={i === 2 ? 74 : 82} r="4" fill="#ffd982" /></g>)}
        {[206, 223, 240, 257, 274].map((x) => <path key={x} d={`M${x} 114l3 7l-3 7l-3 -7Z`} fill="#fff1cf" />)}
        <path d="M0 96Q240 180 480 96M0 58Q240 110 480 58" fill="none" stroke="#c99a5a" strokeWidth="1" opacity=".6" />{bulbs(96, 21, 18, 0)}{bulbs(58, 13, 16, 1)}
        <image href="/assets/decor/bank.webp" x="40" y="330" width="400" height="106" />
      </g>
      <path d={archPath(480, 400, 40, 5)} fill="none" stroke="#b8862f" strokeWidth="2.500" /><path d={archPath(480, 400, 29, 5)} fill="none" stroke="#b8862f" strokeWidth="1" />
    </svg>
  );
}
