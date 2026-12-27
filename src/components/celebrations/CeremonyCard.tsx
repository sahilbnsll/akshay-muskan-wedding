import { memo } from "react";
import { CalendarPlus, Navigation } from "lucide-react";
import { wedding } from "@/config/wedding";
import { eventDay, eventPlace, eventTime, placeOf, type WeddingEvent } from "@/config/weddingEvents";
import { directionsTo, googleCalendar, icsFile, isDated } from "@/lib/calendar";
import { PalaceAnchor } from "../palace/pieces";
import { Emblem } from "./Emblem";
import { SevenVows } from "./SevenVows";
import { WORLDS } from "./worlds";

/** The crown of the panel: shoulders that rise in cusps to a point, like the top of a jharokha. Stretched to the width of the panel. */
const CROWN = "M0 64C0 52 6 48 14 48 17 48 20 47 22 43 24 39 28 37 32 37 35 37 37 35 38.5 31 40 27 43 25 45.5 21 47.5 18 48.8 11 50 2 51.2 11 52.5 18 54.5 21 57 25 60 27 61.5 31 63 35 65 37 68 37 72 37 76 39 78 43 80 47 83 48 86 48 94 48 100 52 100 64";

function save(ev: WeddingEvent) { // iPhone and Outlook calendars
  if (!isDated(ev)) return;
  const url = URL.createObjectURL(new Blob([icsFile(ev)], { type: "text/calendar" })), a = Object.assign(document.createElement("a"), { href: url, download: `${wedding.couple.groom.name}-${wedding.couple.bride.name}-${ev.name}.ics` });
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Keeps the last part of a line together: a date, or a remark in brackets, never breaks in the middle. */
function Kept({ text, at }: { text: string; at: RegExp }) {
  const i = text.search(at); return i < 0 ? <>{/^\d/.test(text) ? <span className="cp-kept">{text}</span> : text}</> : <>{text.slice(0, i)} <span className="cp-kept">{text.slice(i + 1)}</span></>;
}

/** The invitation to one ceremony. */
export const CeremonyCard = memo(function CeremonyCard({ event: ev }: { event: WeddingEvent }) {
  const way = directionsTo(placeOf(ev)), dated = isDated(ev);
  return (
    <div className="cs-panel">
      <div className="cp-head">
        <svg className="cp-crown" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d={CROWN} /><path d={CROWN} /></svg>
        <Emblem id={ev.id} className="cp-emblem" />
        <h3 id={`t-${ev.id}`}>{ev.name} <small lang="hi">{ev.hindi}</small></h3>
        <p className="cs-desc">{ev.description}</p>
      </div>
      <div className="cp-body">
        <dl className="cp-facts">
          <div><dt>Day</dt><dd><Kept text={eventDay(ev)} at={/ (?=\d)/} /></dd></div>
          <div><dt>Timing</dt><dd>{eventTime(ev)}</dd></div>
          <div><dt>Place</dt><dd><Kept text={eventPlace(ev)} at={/ (?=\()/} /></dd></div>
          <div><dt>Colours of the day</dt><dd><span className="cp-threads" aria-hidden>{WORLDS[ev.id].threads.map((c) => <i key={c} style={{ background: c }} />)}</span>{ev.wear}</dd></div>
        </dl>
        <p className="sr-only">{`${wedding.couple.groom.name} is wearing ${ev.outfits.groom}. ${wedding.couple.bride.name} is wearing ${ev.outfits.bride}.`}</p>
        {ev.tentative && <p className="cp-note cp-likely">The day and the place are likely, but not confirmed yet.</p>}
        {(dated || way) && <div className="cp-acts">
          {dated && <PalaceAnchor look="maroon" href={googleCalendar(ev)}><CalendarPlus size={18} aria-hidden /> Add to calendar</PalaceAnchor>}
          {way && <PalaceAnchor look="line" href={way}><Navigation size={18} aria-hidden /> Directions</PalaceAnchor>}
          {dated && !way && <span className="cp-soon">Directions will follow</span>}
        </div>}
        <div className={ev.id === "phera" ? "cp-note cp-two" : "cp-note"}>
          {ev.id === "phera" && <SevenVows />}
          {dated && <button type="button" className="textlink" onClick={() => save(ev)}>Apple or Outlook calendar</button>}
          {!dated && !ev.tentative && <span>Its date will appear here once it is settled.</span>}
          {!dated && !way && <span>Directions will follow.</span>}
        </div>
      </div>
    </div>
  );
});
