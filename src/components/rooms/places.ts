import type { PlaceId } from "@/config/wedding";
import { eventDate, listed, weddingEvents, type WeddingEvent } from "@/config/weddingEvents";

const settledFirst = (a: WeddingEvent, b: WeddingEvent) => Number(!!a.tentative) - Number(!!b.tentative);
/** What happens where, always worked out from weddingEvents.ts. Whatever is only likely comes last. */
export const eventsAt = (p: PlaceId) => weddingEvents.filter((e) => e.place === p).sort(settledFirst);
/** "Lagan, Phere and Reception", or "Haldi and Mehendi, and most likely Bhaat" while one of them is not settled. */
export function heldLine(p: PlaceId) {
  const all = eventsAt(p), sure = all.filter((e) => !e.tentative).map((e) => e.name), likely = all.filter((e) => e.tentative).map((e) => e.name);
  return !likely.length ? listed(sure) : sure.length ? `${listed(sure)}, and most likely ${listed(likely)}` : `Most likely ${listed(likely)}`;
}
/** The settled days at one place: "15 February 2027". Empty while none is known. */
export const daysAt = (p: PlaceId) => listed([...new Set(eventsAt(p).filter((e) => e.date && !e.tentative).map((e) => eventDate(e)))]);

export type Day = { key: string; date: string | null; /** null: not known yet */ place: PlaceId | null; events: WeddingEvent[] };
/** The ceremonies as a programme: one entry for each day and place, in order, with anything undated at the end. */
export function programme(): Day[] {
  const days = new Map<string, Day>();
  for (const e of weddingEvents) { const key = `${e.date ?? "later"}-${e.place}`; if (!days.has(key)) days.set(key, { key, date: e.date, place: e.place, events: [] }); days.get(key)!.events.push(e); }
  return [...days.values()].map((d) => ({ ...d, events: d.events.sort(settledFirst) })).sort((a, b) => (a.date ?? "9").localeCompare(b.date ?? "9"));
}
