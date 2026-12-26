const FLAMES = [
  "M50 4C58 34 86 52 82 92 79 124 66 140 50 140S21 124 18 92C15 62 36 50 38 28 46 36 50 46 51 56 58 42 56 22 50 4Z",
  "M50 24C60 48 76 64 73 96 71 122 62 138 50 138S29 122 27 98C25 74 44 60 50 24Z",
  "M50 58C58 76 65 86 63 106 61 126 56 136 50 136S39 126 37 107C35 88 45 78 50 58Z",
];

/** The sacred fire of the mandap: logs in a brass kund and three sheets of flame that lean and breathe out of step. It grows a little with every circle walked. */
export const SacredFire = ({ lamps }: { lamps?: number }) => (
  <span className="agni" aria-hidden style={lamps === undefined ? undefined : ({ "--boost": 1 + lamps * 0.05 } as React.CSSProperties)}>
    <b /><b />
    <svg className="agni-kund" viewBox="0 0 140 70"><defs><linearGradient id="kund-brass" x1="0" x2="1"><stop stopColor="#7d5411" /><stop offset=".3" stopColor="#f3d58d" /><stop offset=".62" stopColor="#c48c30" /><stop offset="1" stopColor="#6d470d" /></linearGradient></defs><path d="M22 22 104 6M118 22 36 6M30 26 70 2 110 26" stroke="#5a2a12" strokeWidth="9" strokeLinecap="round" /><path d="M22 22 104 6M118 22 36 6" stroke="#a5552b" strokeWidth="3" strokeLinecap="round" /><path d="M8 22H132V34H8ZM18 34H122L114 54H26ZM12 54H128V66H12Z" fill="url(#kund-brass)" /><path d="M8 33.5H132M18 54H122" stroke="#5e3d0b" strokeOpacity=".6" strokeWidth="2" /><path d="M20 44H120" stroke="#fff0c4" strokeOpacity=".75" strokeWidth="3" strokeDasharray=".1 9" strokeLinecap="round" /></svg>
    {FLAMES.map((d, i) => <svg key={i} className="agni-flame" viewBox="0 0 100 144"><defs><linearGradient id={`agni-${i}`} x1="0" x2="0" y1="0" y2="1">{([["#f2611000", "#f26a14", "#ffab2e"], ["#ff9a1f55", "#ffb52e", "#ffe07a"], ["#ffe48a88", "#fff0b0", "#fffbe6"]][i]).map((c, k) => <stop key={k} offset={[0, 0.42, 1][k]} stopColor={c} />)}</linearGradient></defs><path d={d} fill={`url(#agni-${i})`} /></svg>)}
  </span>
);
