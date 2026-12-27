import { Navigation } from "lucide-react";
import { wedding, type PlaceId } from "@/config/wedding";
import { eventDate } from "@/config/weddingEvents";
import { directionsTo, mapsEmbed, mapsSearch } from "@/lib/calendar";
import { PalaceAnchor } from "../palace/pieces";
import { ArchWindow } from "./art";
import { Garland } from "./Garland";
import { daysAt, eventsAt } from "./places";

/** A folded map that has not been filled in yet: a road, a hill and a flag, and no place names. */
const BlankMap = () => (
  <svg viewBox="0 0 320 150" aria-hidden className="blank-map">
    <path d="M8 22L84 8L160 22L236 8L312 22V128L236 142L160 128L84 142L8 128Z" fill="#fdf1d6" /><path d="M84 8L160 22V128L84 142ZM236 8L312 22V128L236 142Z" fill="#ecd3a0" opacity=".55" />
    <g fill="none" stroke="#b8862f"><path d="M8 22L84 8L160 22L236 8L312 22V128L236 142L160 128L84 142L8 128Z" strokeWidth="1.500" /><path d="M84 8V142M160 22V128M236 8V142" strokeWidth=".8" opacity=".7" /><path d="M20 60C50 50 62 70 92 58S140 34 170 46M200 120C224 104 250 122 300 100" strokeWidth="1" opacity=".55" /><path d="M118 118l9-15 9 15ZM131 118l7-11 7 11Z" strokeWidth="1.200" opacity=".7" /></g>
    <path d="M26 112C62 96 74 118 108 92S168 96 192 80S222 66 232 66" fill="none" stroke="#a8452b" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8" />
    <g transform="translate(240 66)"><ellipse cy="1" rx="11" ry="3" fill="#35070f" opacity=".25" /><path d="M0 0C-5 -12 -17 -17 -17 -31A17 17 0 0 1 17 -31C17 -17 5 -12 0 0Z" fill="#9b1f2e" /><path d="M0 -44C-6 -38 -6 -31 0 -21C6 -31 6 -38 0 -44Z" fill="#f0d79c" /></g>
  </svg>
);

/** One of the two places: its name, its day, its ceremonies, and the way there as far as it is known. */
export function PlacePanel({ id }: { id: PlaceId }) {
  const place = wedding.places[id], go = directionsTo(place), home = place.mapsQuery === wedding.venue.mapsQuery, day = daysAt(id), rites = eventsAt(id);
  const embed = home ? mapsEmbed : place.mapsQuery && `https://www.google.com/maps?q=${encodeURIComponent(place.mapsQuery)}&output=embed`;
  return (
    <article className={`place place-${id}`} aria-labelledby={`place-${id}`}>
      <Garland swags={5} drop={3} />
      <header><h3 id={`place-${id}`}>{place.name}</h3>{day && <p>{day}</p>}</header>
      <ul role="list" className="place-rites">
        {rites.map((e) => <li key={e.id}><a href={`#${e.id}`}><ArchWindow scene={e.id} at="50% 70%" /><b>{e.name}</b>{e.tentative ? <span>most likely</span> : !e.date && <span>day to be announced</span>}</a></li>)}
      </ul>
      {go ? (
        <div className="place-way">
          <address>{home ? wedding.venue.address : place.full}{home && wedding.venue.note && <><br />{wedding.venue.note}</>}</address>
          <div className="place-map"><iframe title={`Google map: ${place.short}`} src={embed!} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
          <div className="btn-row"><PalaceAnchor href={go}><Navigation size={18} aria-hidden /> Get directions</PalaceAnchor>{home && <PalaceAnchor look="line" href={mapsSearch}>Open the map</PalaceAnchor>}</div>
        </div>
      ) : (
        <div className="place-way place-soon"><BlankMap /><p>Address and directions will follow.</p></div>
      )}
    </article>
  );
}
