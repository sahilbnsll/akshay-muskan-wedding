import { GarlandRow } from "./rooms/Garland";
import { PAGES, wedding, type PlaceId } from "@/config/wedding";
import { eventDay, listed, weddingEvents } from "@/config/weddingEvents";
import { directionsTo } from "@/lib/calendar";
import { Flourish } from "./ornaments";
import { Crest } from "./palace/Crest";
import { PalaceLine } from "./palace/PalaceLine";

/** The ceremonies at one place, gathered by day, the ones still likely last: [["Haldi and Mehendi", "15 February 2027"], ["Bhaat", "Most likely 15 February 2027"]] */
const daysAt = (id: PlaceId) => {
  const days = new Map<string, string[]>();
  for (const e of [...weddingEvents].sort((a, b) => +!!a.tentative - +!!b.tentative)) if (e.place === id) days.set(eventDay(e), [...(days.get(eventDay(e)) ?? []), e.name]);
  return Array.from(days, ([day, names]) => [listed(names), day] as const);
};
const VENUES = (Object.keys(wedding.places) as PlaceId[]).map((id) => { const p = wedding.places[id]; return { id, name: p.name, where: p.full.replace(p.name, "").replace(/^,\s*/, ""), days: daysAt(id), directions: directionsTo(p) }; }).filter((v) => v.days.length);

/** The last panel of the invitation: the palace by night, both names, the day and the two places. */
export function PalaceFooter() {
  const { couple, contact } = wedding;
  return (
    <footer className="rfooter">
      <GarlandRow />
      <div className="rf-night" aria-hidden><Crest wreath /><PalaceLine /></div>
      <div className="rfooter-in">
        <p className="rfooter-names">{couple.groom.name} <span><i>&amp;</i> {couple.bride.name}</span></p>
        <p className="rfooter-date">{wedding.dateLabel}</p>
        <Flourish />
        <div className="rfooter-places">
          {VENUES.map((v) => (
            <section key={v.id} aria-label={v.name}>
              <h2>{v.name}</h2>{v.where && <p>{v.where}</p>}
              <dl>{v.days.map(([names, day]) => <div key={names}><dt>{names}</dt><dd>{day}</dd></div>)}</dl>
              {v.directions && <a className="textlink" href={v.directions} target="_blank" rel="noopener noreferrer">Get directions</a>}
            </section>
          ))}
        </div>
        <nav aria-label="Footer"><ul>{PAGES.map((p) => <li key={p.href}><a href={p.href}>{p.label}</a></li>)}</ul></nav>
        {contact.phone && <p className="rfooter-contact">{contact.name && <>{contact.name} </>}<a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a></p>}
      </div>
    </footer>
  );
}
