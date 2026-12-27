import { wedding } from "@/config/wedding";
import type { Place } from "@/config/wedding";
import { placeOf, type WeddingEvent } from "@/config/weddingEvents";

/** Calendar links need a confirmed date, and one that is no longer only likely. */
export type DatedEvent = WeddingEvent & { date: string };
export const isDated = (e: WeddingEvent): e is DatedEvent => e.date !== null && !e.tentative;

const compact = (s: string) => s.replace(/[-:]/g, "");
const nextDay = (d: string) => new Date(Date.parse(d + "T00:00:00Z") + 864e5).toISOString().slice(0, 10);
const title = (e: WeddingEvent) => `${e.name}: ${wedding.couple.groom.name} & ${wedding.couple.bride.name}`;

export const mapsSearch = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(wedding.venue.mapsQuery)}`;
/** Directions to a place, or null while its address is not known. */
export const directionsTo = (p: Place) => (p.mapsQuery ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.mapsQuery)}` : null);
/** The three ways to plan a trip to the resort. */
export const planLink = (mode: "driving" | "transit" | "stay") => (mode === "stay" ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`hotels near ${wedding.venue.mapsQuery}`)}` : `https://www.google.com/maps/dir/?api=1&travelmode=${mode}&destination=${encodeURIComponent(wedding.venue.mapsQuery)}`);
export const mapsDirections = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(wedding.venue.mapsQuery)}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(wedding.venue.mapsQuery)}&output=embed`;

/** When it is over: after midnight means the next day, and without an end it is taken to last two hours in the guest's calendar. */
function ends(e: DatedEvent) {
  const [h, m] = e.startTime!.split(":").map(Number), to = e.endTime ?? `${String((h + 2) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  return `${compact(to <= e.startTime! ? nextDay(e.date) : e.date)}T${compact(to)}00`;
}
const whereIs = (e: DatedEvent) => (e.place === "resort" ? `${placeOf(e).name}, ${wedding.venue.address}` : placeOf(e).full);

/** Without a confirmed time the entry is an all-day one, so no timing is ever made up. */
export function googleCalendar(e: DatedEvent) {
  const day = compact(e.date);
  const dates = e.startTime
    ? `${day}T${compact(e.startTime)}00/${ends(e)}`
    : `${day}/${compact(nextDay(e.date))}`;
  const q = new URLSearchParams({ action: "TEMPLATE", text: title(e), dates, ...(e.place && { location: whereIs(e) }), ctz: wedding.timeZone });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function icsFile(e: DatedEvent) {
  const day = compact(e.date);
  const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1");
  // India has no daylight saving, so IST converts to UTC with a fixed offset.
  const utc = (t: string, day2 = e.date) => compact(new Date(`${day2}T${t}:00+05:30`).toISOString().slice(0, 19)) + "Z";
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "BEGIN:VEVENT",
    `UID:${e.id}-${day}@wedding-invitation`,
    `DTSTAMP:${compact(new Date().toISOString().slice(0, 19))}Z`,
    ...(e.startTime
      ? [`DTSTART:${utc(e.startTime)}`, ...(e.endTime ? [`DTEND:${utc(e.endTime, e.endTime <= e.startTime ? nextDay(e.date) : e.date)}`] : [])]
      : [`DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${compact(nextDay(e.date))}`]),
    `SUMMARY:${esc(title(e))}`, ...(e.place ? [`LOCATION:${esc(whereIs(e))}`] : []), "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}
