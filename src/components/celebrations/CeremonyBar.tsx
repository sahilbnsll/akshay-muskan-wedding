import { memo, useEffect, useRef } from "react";
import { weddingEvents as EV, type WeddingEvent } from "@/config/weddingEvents";
import { Emblem } from "./Emblem";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** "15 Feb", "Likely 15 Feb" or "Date to come": only on wide screens. */
const short = (e: WeddingEvent) => (e.date ? `${e.tentative ? "Likely " : ""}${new Date(e.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}` : "Date to come");

/** The seven ceremonies as medallions on one gold thread. It brings the current one into view by itself. */
export const CeremonyBar = memo(function CeremonyBar({ at, onPick }: { at: number; onPick: (i: number) => void }) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => { const ul = list.current, li = ul?.children[at] as HTMLElement | undefined; if (ul && li) ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2, behavior: calm() ? "auto" : "smooth" }); }, [at]);
  return (
    <nav className="cs-bar" aria-label="Choose a ceremony"><ul ref={list}>
      {EV.map((ev, i) => <li key={ev.id} data-past={i <= at ? "" : undefined}><button type="button" aria-current={i === at ? "true" : undefined} onClick={() => onPick(i)}><span className="cb-seal"><Emblem id={ev.id} /></span><span className="cb-name">{ev.name}</span><span className="cb-day" aria-hidden>{short(ev)}</span></button></li>)}
    </ul></nav>
  );
});
