import { wedding } from "@/config/wedding";
import { eventTime, PLACE_PLACEHOLDER, TIME_PLACEHOLDER, weddingEvents } from "@/config/weddingEvents";
import { ArchWindow, Festoon, Lotus } from "./art";
import { programme, type Day } from "./places";

const part = (date: string, o: Intl.DateTimeFormatOptions) => new Date(date + "T12:00:00Z").toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const anyTime = weddingEvents.some((e) => e.startTime);

function DayTab({ day }: { day: Day }) {
  const place = day.place && wedding.places[day.place].short;
  return (
    <header className="prog-tab">
      {day.date ? <h4><span className="sr-only">{part(day.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span><b aria-hidden>{part(day.date, { day: "numeric" })}</b><span aria-hidden>{part(day.date, { month: "long", year: "numeric" })}<br />{part(day.date, { weekday: "long" })}</span></h4>
        : <h4><Lotus lang="hi" className="lotus-word">शुभ</Lotus><span>Day to be announced</span></h4>}
      <p>{place ? `at ${place}` : PLACE_PLACEHOLDER}</p>
    </header>
  );
}

/** The wedding programme: every ceremony under its day and its place, straight from weddingEvents.ts. */
export function Programme() {
  return (
    <div className="prog">
      <Festoon />
      <h3 id="timings">When everything happens</h3>
      {programme().map((d) => (
        <section key={d.key} className={`prog-day prog-${d.place ?? "open"}`}>
          <DayTab day={d} />
          <ul role="list">
            {d.events.map((e) => (
              <li key={e.id} style={{ "--accent": e.colors.accent } as React.CSSProperties}>
                <a href={`#${e.id}`}>
                  <ArchWindow scene={e.id} at="50% 70%" />
                  <span className="prog-rite"><b>{e.name} <span lang="hi">{e.hindi}</span></b>{e.tentative && <em>Most likely here, and on this day</em>}{anyTime && <em>{eventTime(e)}</em>}<span><i>To wear:</i> {e.wear[0].toLowerCase() + e.wear.slice(1)}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!anyTime && <p className="prog-time">{`${TIME_PLACEHOLDER.replace("Timing", "Timings")}. They will appear here first.`}</p>}
    </div>
  );
}
