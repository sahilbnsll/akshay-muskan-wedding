"use client";
/**
 * Flying in to Krishna Resort: over the trees, down across the lawn, round to the porch and up to its lit doors.
 * Built on the "stone house scroll hero" idea (the scroll is the playhead, words stand where the picture leaves
 * room) and remade for this wedding: the film is made from our own 3D model of the real resort, the ceremonies held here
 * gather across the lawn with the ones held at the other place beside them, and the couple wait at the doors.
 */
import { useEffect, useRef, useState } from "react";
import { Music, Navigation } from "lucide-react";
import { wedding } from "@/config/wedding";
import { mapsDirections } from "@/lib/calendar";
import { calm } from "@/lib/journey";
import { stage } from "@/lib/motion";
import type { Who } from "@/lib/looks";
import type { Mood } from "@/lib/puppet";
import { between } from "@/lib/stroll";
import { clamp, curve, gentle, runFilm, span, type Beat as Timing } from "@/lib/scrollFilm";
import { useMusic } from "@/lib/sections";
import { Character } from "../characters/Character";
import { PalaceAnchor } from "../palace/pieces";
import type { SceneName } from "../palace/Room";
import { daysAt, eventsAt, heldLine } from "../rooms/places";
import { Beat, FilmDoor, FilmStill, RingLink, Rows, stand, throughDoor } from "./scroll-film";

const { venue, resort, places } = wedding;
/** Everything is not in one place, so the film says from the start what is held here and what is not. */
const HOSTS = [{ id: "resort", beat: "here", say: `Here at ${places.resort.name}` }, { id: "skyzza", beat: "there", say: `At ${places.skyzza.name}` }] as const, ORDER = HOSTS.flatMap((h) => eventsAt(h.id));
const BEATS: Record<string, Timing> = {
  opening: { in: [-1, -0.5], out: [0.13, 0.2] },
  lawn: { in: [0.25, 0.3], out: [0.36, 0.42] },
  here: { in: [0.42, 0.47], out: [0.57, 0.62] },
  there: { in: [0.46, 0.51], out: [0.57, 0.62] },
  ...Object.fromEntries(ORDER.map((e, i) => [e.id, { in: [0.44 + i * 0.013, 0.48 + i * 0.013], out: [0.57, 0.62] } satisfies Timing])),
  porch: { in: [0.66, 0.71], out: [0.77, 0.83] },
  end: { in: [0.88, 0.93] },
  cta: { in: [0.91, 0.96] },
};
const DUSK = [[0, 0.34], [0.14, 0.34], [0.22, 0.04], [0.28, 0.24], [0.6, 0.26], [0.72, 0.3], [0.84, 0.05], [0.93, 0.24], [1, 0.24]] as const;
const END = 0.86;
const DOOR = { at: [7.95, 0.15, 0.1], wide: 2.9, high: 3.7 } as const;

export function ResortScrollHero({ next = "hall" }: { /** The scene behind the resort's doors. */ next?: SceneName }) {
  const track = useRef<HTMLElement>(null), frame = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), dusk = useRef<HTMLDivElement>(null), him = useRef<HTMLDivElement>(null), her = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<Mood>("idle"), now = useRef<Mood>("idle"), tune = useMusic();

  useEffect(() => {
    if (calm()) return;
    return runFilm({
      name: "resort", track: track.current!, frame: frame.current!, canvas: canvas.current!, beats: BEATS, end: END, seek: (y) => (stage.lenis ? stage.lenis.scrollTo(y, { duration: 0.8, easing: gentle }) : scrollTo(0, y)),
      step: (f, write) => {
        const door = throughDoor(f, DOOR, frame.current!, write), p = f.p, show = gentle(span(p, [0.72, 0.8])) * (1 - gentle(f.through / 0.32)), near = clamp(span(p, [0.8, 0.93]));
        write(dusk.current, "opacity", (curve(DUSK, p) * (1 - gentle(f.through / 0.3))).toFixed(3));
        const x = (el: HTMLElement | null, who: Who, side: number) => 7.95 + between(el, who, side * 2.3, side * 0.72, 0.2, near); stand(him.current, f, { x: x(him.current, "groom", -1), z: 2.3, tall: 2, show }, door, write); stand(her.current, f, { x: x(her.current, "bride", 1), z: 2.3, tall: 1.86, show }, door, write);
        const m: Mood = near >= 0.98 ? "celebrate" : "idle"; if (m !== now.current) { now.current = m; setMood(m); }
      },
    });
  }, []);

  return (
    <section ref={track} id="venue" data-scene="resort:first" data-out="resort:last" data-pin data-through data-nav="venue" className="film film-resort tone-dark" aria-labelledby="venue-title">
      <div ref={frame} className="film-frame">
        <div className="film-scene">
          <div className="film-picture"><FilmStill name="resort" still="first" /><canvas ref={canvas} className="film-canvas" role="img" aria-label={`A flight over the trees to ${venue.name}, across its lawn and under the lit entrance porch, up to the doors`} /></div>
          <div ref={dusk} className="film-dusk" aria-hidden />
          <FilmDoor scene={next} />
        </div>
        <div ref={him} className="film-person" style={{ visibility: "hidden" }}><Character who="groom" look="bhaat" role="resort" mood={mood} /></div>
        <div ref={her} className="film-person" style={{ visibility: "hidden" }}><Character who="bride" look="lagan" role="resort" mood={mood} /></div>

        <Beat name="opening" open className="film-opening film-title">
          <p className="script">Come along to</p>
          <h2 id="venue-title">{venue.name}</h2>
          <p className="film-place">{venue.city}, {venue.region}</p>
          <p className="film-held"><b>{`${heldLine("resort")} are held here.`}</b> <span>{`${heldLine("skyzza")}, are at ${places.skyzza.name}.`}</span></p>
          <div className="btn-row">
            <PalaceAnchor href={mapsDirections}><Navigation size={18} aria-hidden /> Get directions</PalaceAnchor>
            {tune.ready && !tune.on && <button type="button" className="film-music" onClick={tune.toggle}><Music size={18} aria-hidden /> {resort.music}</button>}
          </div>
        </Beat>
        <Beat name="lawn" className="film-low"><p className="film-line"><Rows rows={resort.lawn} /></p></Beat>
        <div className="film-beat film-hosts">
          {HOSTS.map((h) => (
            <div key={h.id} className={`film-host film-host-${h.id}`}>
              <p data-beat={h.beat} style={{ opacity: 0 }}>{h.id !== "resort" && daysAt(h.id) ? `${h.say}, ${daysAt(h.id)}` : h.say}</p>
              <ul>{eventsAt(h.id).map((e) => <li key={e.id} data-beat={e.id} style={{ opacity: 0 }}><a href={`#${e.id}`}>{e.name}{e.tentative && <small>most likely</small>}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <Beat name="porch" className="film-low"><p className="film-line"><Rows rows={resort.porch} /></p></Beat>
        <Beat name="end" className="film-end"><p className="film-line"><Rows rows={resort.end} /></p></Beat>
        <Beat name="cta" className="film-cta"><RingLink href="#find-us" ring={resort.ring} label={resort.cta} /></Beat>
      </div>
    </section>
  );
}
