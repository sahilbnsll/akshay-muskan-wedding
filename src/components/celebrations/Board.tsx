"use client";
import { memo } from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { eventDay, eventTime, placeOf, type WeddingEvent } from "@/config/weddingEvents";
import type { Bloom, Pin, Rope } from "@/lib/garland";
import { LivingGarland } from "../LivingGarland";
import type { World } from "./worlds";

/** Even, but never the same twice: a number between 0 and 1 for each n. */
const chance = (n: number) => { const s = Math.sin(n * 91.7 + 4.3) * 24634.6345; return s - Math.floor(s); };

/** The flowers on the frame of a board: thick at the two upper corners, thinning towards the middle and down the sides, with a small bunch below. */
function wreath(of: Bloom[], w: number, h: number): Pin[] {
  const big = Math.max(21, Math.min(38, w * 0.092)), leaves: Pin[] = [], blooms: Pin[] = []; let n = 0;
  const put = (x: number, y: number, size: number, out: number) => {
    n++; const k = of[n % of.length], d = big * size * (0.88 + 0.26 * chance(n)), jx = (chance(n * 3) - 0.5) * big * 0.3, jy = (chance(n * 7) - 0.5) * big * 0.3;
    if (n % 2) for (const s of [-1, 1]) leaves.push({ k: "leaf", x: x + jx, y: y + jy, d: d * 1.12, r: out + s * (0.55 + 0.5 * chance(n + s)), view: n % 7 });
    blooms.push({ k, x: x + jx, y: y + jy, d, view: n % 5, r: chance(n * 5) * 6.28 });
  };
  for (const side of [-1, 1]) {
    const cx = side < 0 ? 0 : w, at = (x: number) => cx - side * x, away = side < 0 ? 0.7 : -0.7;
    // along the top, from the corner to where the crest begins
    const top = w * 0.36; for (let x = 0, i = 0; x < top; i++) { const s = 1 - 0.52 * (x / top); put(at(x), -1, s, Math.PI + away * 0.4); x += big * s * 0.62; }
    // down the side
    const down = h * 0.62; for (let y = big * 0.6; y < down;) { const s = 0.98 - 0.56 * (y / down); put(at(-1), y, s, away * 1.6); y += big * s * 0.64; }
    // the corner itself, two deep, and a small bunch at the foot
    put(at(big * 0.42), big * 0.4, 1.12, away); put(at(-big * 0.28), -big * 0.3, 1.02, Math.PI - away);
    put(at(0), h - 2, 0.8, away); put(at(big * 0.56), h, 0.62, away); put(at(-1), h - big * 0.56, 0.6, away);
  }
  return [...leaves, ...blooms.sort((a, b) => a.d - b.d)];
}

/** What hangs in the room beside the couple: a painted board in a frame of flowers, on two cords. It carries whatever words it is given. */
export const BoardFrame = memo(function BoardFrame({ world }: { world: World }) {
  const ropes = (w: number, h: number): Rope[] => [0, 1].map((s) => ({ a: [s ? w - 3 : 3, h + 2], len: Math.min(54, w * 0.15), d: Math.max(9, w * 0.033), of: world.strings, pack: 0.64, tip: world.tip }));
  return (
    <span className="bd-frame">
      <i className="bd-cord" /><i className="bd-cord" />
      <svg className="bd-crest" viewBox="0 0 120 34" fill="none"><path d="M60 3C66 12 66 20 60 30 54 20 54 12 60 3ZM60 30C68 29 75 23 77 13 68 14 62 20 60 30ZM60 30C52 29 45 23 43 13 52 14 58 20 60 30ZM60 30C71 33 82 30 90 22 79 19 68 22 60 30ZM60 30C49 33 38 30 30 22 41 19 52 22 60 30Z" fill="url(#cf-goldv)" stroke="#7d5411" strokeWidth=".7" /><path d="M94 27H116M4 27H26" stroke="url(#cf-brass)" strokeWidth="1.6" strokeLinecap="round" /></svg>
      <LivingGarland ropes={ropes} pins={(w, h) => wreath(world.wreath, w, h)} room={76} />
    </span>
  );
});

/** Day, time and place on the board. A time appears as soon as one is set. */
export function BoardFacts({ event: ev }: { event: WeddingEvent }) {
  return (
    <span className="bd-facts">
      <span><CalendarDays size={17} strokeWidth={1.9} aria-hidden />{eventDay(ev)}</span>
      {ev.startTime && <span><Clock size={17} strokeWidth={1.9} aria-hidden />{eventTime(ev)}</span>}
      <span><MapPin size={17} strokeWidth={1.9} aria-hidden />{placeOf(ev).short}</span>
    </span>
  );
}
