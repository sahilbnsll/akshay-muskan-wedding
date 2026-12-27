"use client";
import { useRef } from "react";
import { eventDate, listed, placeOf, weddingEvents, type WeddingEvent } from "@/config/weddingEvents";
import { gsap, useMotion } from "@/lib/motion";

type Day = { date: string | null; sure: WeddingEvent[]; maybe: WeddingEvent[]; /** The day is known, the place is not. */ open: WeddingEvent[] };
const names = (l: WeddingEvent[]) => listed(l.map((e) => e.name));
const places = (l: WeddingEvent[]) => listed([...new Set(l.map((e) => placeOf(e).short))]);
/** The ceremonies gathered by day: the days that are fixed come first, in order, then whatever has no date yet. */
const DAYS: Day[] = [...new Set(weddingEvents.map((e) => e.date))]
  .sort((a, b) => (a ?? "9999").localeCompare(b ?? "9999"))
  .map((date) => { const all = weddingEvents.filter((e) => e.date === date); return { date, sure: all.filter((e) => e.place && !e.tentative), maybe: all.filter((e) => e.place && e.tentative), open: all.filter((e) => !e.place) }; });
const CLOTH = ["emerald", "maroon", "neel"];

const Tassel = () => (
  <svg viewBox="0 0 24 52" className="ban-tassel" aria-hidden>
    <path d="M12 0V10" stroke="#c99434" strokeWidth="1.6" /><circle cx="12" cy="12" r="4" fill="#f0d79c" stroke="#8a5f16" /><path d="M7 17h10l1.500 5h-13Z" fill="#c99434" stroke="#8a5f16" strokeWidth=".7" />
    <path d="M5.500 22h13L21 50C18 52 6 52 3 50Z" fill="#d9a944" /><path d="M8 23L6.500 50M12 23V51M16 23L17.500 50" stroke="#8a5f16" strokeWidth="1" fill="none" />
  </svg>
);
/** Stands where the number of the day will be, until there is one. */
const Lotus = () => (
  <svg viewBox="0 0 96 64" className="ban-lotus" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    <path d="M48 58C34 50 34 26 48 8C62 26 62 50 48 58Z" /><path d="M37 27C32 21 27 17 21 15C18 34 27 52 48 58C69 52 78 34 75 15C69 17 64 21 59 27" /><path d="M20 27C14 26 9 26 4 28C9 46 24 57 48 58C72 57 87 46 92 28C87 26 82 26 76 27" /><path d="M48 50V26" />
  </svg>
);

/** What happens on which day and where, on brocade banners hanging from a gold rod. Each leads to its first ceremony. */
export function DayBanners() {
  const ref = useRef<HTMLOListElement>(null);
  useMotion(ref, (q) => {
    // each one is let down from its rod and swings to rest like a pendulum, slowing at every turn; opacity only for hiding, so links can always be reached
    q(".ban").forEach((b, i) => {
      const t = gsap.timeline({ defaults: { ease: "sine.inOut" }, delay: innerWidth < 860 ? 0 : i * 0.16, scrollTrigger: { trigger: b, start: "top 88%" } });
      t.from(b, { opacity: 0, duration: 0.55 }, 0).fromTo(b, { rotationX: -72, transformOrigin: "50% 0%" }, { rotationX: 11, duration: 0.85 }, 0).to(b, { rotationX: -5, duration: 0.6 }).to(b, { rotationX: 2, duration: 0.55 }).to(b, { rotationX: 0, duration: 0.55 });
    });
  });
  return (
    <ol ref={ref} className="banners">
      {DAYS.map(({ date, sure, maybe, open }, i) => {
        const main = sure.length ? sure : maybe.length ? maybe : open, [num, ...rest] = eventDate(main[0]).split(" ");
        return (
          <li key={date ?? "later"} className={`ban ban-${CLOTH[i % 3]}`}>
            <span className="ban-rod" aria-hidden />
            <a href={`#${main[0].id}`} className="ban-cloth">
              <i aria-hidden /><i aria-hidden />
              {date ? <time dateTime={date} className="ban-day"><b>{num}</b> <span>{rest.join(" ")}</span></time> : <span className="ban-day"><Lotus /><span>{eventDate(main[0])}</span></span>}
              <span className="ban-what"><b>{names(main)}</b><span>{places(main)}</span>{sure.length > 0 && maybe.length > 0 && <em>{`${names(maybe)} most likely too`}</em>}{open.length > 0 && main !== open && <em>{`and the ${names(open)}, its place to be announced`}</em>}</span>
            </a>
            <Tassel />
          </li>
        );
      })}
    </ol>
  );
}
