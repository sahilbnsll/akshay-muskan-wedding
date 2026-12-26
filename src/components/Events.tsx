"use client";
import { useRef } from "react";
import { CalendarPlus, MapPin } from "lucide-react";
import { wedding, type WeddingEvent } from "@/config/wedding";
import { googleCalendar, icsFile, mapsSearch } from "@/lib/calendar";
import { gsap, useMotion } from "@/lib/motion";
import { Bell, Jaali, LotusEdge } from "./ornaments";
import { MandapScene, ReceptionScene } from "./scenes";
import { Copy } from "./Text";

const longDate = (d: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d + "T00:00:00Z"));
const clock = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };

function download(e: WeddingEvent) {
  const url = URL.createObjectURL(new Blob([icsFile(e)], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `${e.id}-${wedding.couple.groom.name}-${wedding.couple.bride.name}.ics`.toLowerCase() });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function Events() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, (q) => {
    gsap.from(q(".events-head > *"), { y: 40, autoAlpha: 0, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: q(".events-head")[0], start: "top 80%" } });
    (q(".event") as HTMLElement[]).forEach((el, i) => {
      gsap.from(el, { y: 130, rotateX: 14, rotateZ: i ? 2.5 : -2.5, autoAlpha: 0, duration: 1.3, delay: innerWidth > 900 ? i * 0.18 : 0, ease: "power3.out", transformOrigin: "50% 100%", scrollTrigger: { trigger: el, start: "top 88%" } });
      gsap.from(el.querySelectorAll(".event-body > *"), { y: 22, autoAlpha: 0, stagger: 0.07, duration: 0.7, delay: 0.35 + (innerWidth > 900 ? i * 0.18 : 0), ease: "power2.out", scrollTrigger: { trigger: el, start: "top 80%" } });
    });
    gsap.to(q(".events-bell"), { rotate: 9, transformOrigin: "50% 0", duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.4, scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" } });
    const tilt = (e: PointerEvent) => {
      const card = e.currentTarget as HTMLElement, r = card.getBoundingClientRect();
      card.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -5}deg`); card.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`);
    };
    const flat = (e: PointerEvent) => { const c = e.currentTarget as HTMLElement; c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); };
    const cards = matchMedia("(hover:hover)").matches ? (q(".event-card") as HTMLElement[]) : [];
    cards.forEach((c) => { c.addEventListener("pointermove", tilt); c.addEventListener("pointerleave", flat); });
    return () => cards.forEach((c) => { c.removeEventListener("pointermove", tilt); c.removeEventListener("pointerleave", flat); });
  });
  return (
    <section ref={root} id="events" className="events" aria-labelledby="events-title">
      <LotusEdge color="#c9d3c0" />
      <Jaali className="events-jaali" />
      <Bell className="events-bell left" /><Bell className="events-bell right" />
      <div className="wrap">
        <header className="events-head">
          <h2 id="events-title">The Wedding Celebrations</h2>
          <p>{wedding.dateLabel}, at {wedding.venue.name}</p>
        </header>
        <div className="events-grid">
          {wedding.events.map((e) => (
            <div key={e.id} className="event">
              <article className="event-card" aria-labelledby={`${e.id}-title`}>
                {e.illustration === "mandap" ? <MandapScene /> : <ReceptionScene />}
                <div className="event-body">
                  <h3 id={`${e.id}-title`}>{e.name}</h3>
                  <p className="event-desc">{e.description}</p>
                  <dl>
                    <div><dt>Date</dt><dd>{longDate(e.date)}</dd></div>
                    <div><dt>Time</dt><dd>{e.startTime ? `${clock(e.startTime)}${e.endTime ? ` to ${clock(e.endTime)}` : " onwards"}` : <Copy>{wedding.timePlaceholder}</Copy>}</dd></div>
                    <div><dt>Venue</dt><dd>{wedding.venue.name}, {wedding.venue.city}, {wedding.venue.region}</dd></div>
                  </dl>
                  <div className="event-actions">
                    <a className="btn btn-maroon" href={mapsSearch} target="_blank" rel="noopener noreferrer"><MapPin size={17} aria-hidden />View Location</a>
                    <button type="button" className="btn btn-line" onClick={() => download(e)}><CalendarPlus size={17} aria-hidden />Add to Calendar</button>
                  </div>
                  <a className="event-google" href={googleCalendar(e)} target="_blank" rel="noopener noreferrer">Use Google Calendar instead</a>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
