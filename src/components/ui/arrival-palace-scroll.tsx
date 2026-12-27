"use client";
/**
 * The walk into the palace: from the courtyard gate, past the fountain and up to the open palace door, driven by
 * the scroll. Built on the "arrival palace scroll" idea (a film cut to the wheel, type that shares its clock) and
 * remade for this wedding: our own painted courtyard instead of a video, Akshay and Muskan standing in it, the
 * names, date and countdown as its opening line, and a last door that opens into the next scene instead of a cut.
 */
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { gsap, onOpened, stage, useMotion } from "@/lib/motion";
import { calm } from "@/lib/journey";
import type { Who } from "@/lib/looks";
import type { Mood } from "@/lib/puppet";
import { between, comeFrom } from "@/lib/stroll";
import { clamp, curve, gentle, lastOf, project, runFilm, shotAt, span, TALL, writer, type Beat as Timing, type Frame } from "@/lib/scrollFilm";
import { Character } from "../characters/Character";
import { PalaceCountdown } from "../PalaceCountdown";
import type { SceneName } from "../palace/Room";
import { Beat, FilmDoor, FilmStill, RingLink, Rows, stand, throughDoor } from "./scroll-film";

const { couple, hero, arrival, venue } = wedding;
/** When each piece of type arrives and leaves, as shares of the walk. In between, nothing but the courtyard. */
const BEATS: Record<string, Timing> = {
  opening: { in: [-1, -0.5], out: [0.05, 0.15] },
  note: { in: [0.28, 0.33], out: [0.4, 0.46] },
  statement: { in: [0.52, 0.58], out: [0.68, 0.75] },
  end: { in: [0.86, 0.92] },
  cta: { in: [0.9, 0.96] },
};
/** Evening falls a little wherever words are read. */
const DUSK = [[0.2, 0], [0.29, 0.54], [0.42, 0.54], [0.48, 0.3], [0.54, 0.52], [0.7, 0.52], [0.78, 0.05], [0.88, 0.4], [1, 0.4]] as const;
/** The share of the scroll spent walking; the rest is stepping through the door. */
const END = 0.84;
const DOOR = { at: [0, 0, -9.28], wide: 2.62, high: 3.62, arch: true } as const;

export function ArrivalPalaceScroll({ next = "hall" }: { /** The scene behind the palace door. */ next?: SceneName }) {
  const track = useRef<HTMLElement>(null), frame = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), dusk = useRef<HTMLDivElement>(null), him = useRef<HTMLDivElement>(null), her = useRef<HTMLDivElement>(null);
  const [mood, setMood] = useState<Mood>("glance"), now = useRef<Mood>("glance");

  useEffect(() => {
    const feel = (m: Mood) => { if (now.current !== m) { now.current = m; setMood(m); } };
    // On a phone the couple stands in the part of the screen that is really visible: hair just under the words, shoes above the browser's own bar.
    const words = frame.current!.querySelector<HTMLElement>(".film-opening")!, seen = frame.current!.querySelector<HTMLElement>(".film-seen")!, place = { z: 9.9, tall: 2.35, stale: true };
    const settle = (f: Frame) => {
      place.stale = false; const shot = shotAt("arrival", 0, true), foot = seen.offsetHeight * 0.975, top = words.offsetTop + words.offsetHeight + 4;
      for (place.z = 9.9; place.z > 5; place.z -= 0.1) { const q = project(shot, [0, 0, place.z], f.w, f.h, f.ratio); if (q && q.y <= foot) { place.tall = clamp((q.y - top) / q.metre, 1.5, place.z > 9.8 ? 2.35 : 2.75); return; } }
    };
    const watch = new ResizeObserver(() => { place.stale = true; }); watch.observe(words); watch.observe(seen);
    // At the door they stand as far back as it takes for their shoes to be on the screen: a tablet sees less of the floor than a phone, and on a small one they wait on the carpet inside the door.
    const wait = { key: "", z: -8.2 }, atDoor = (f: Frame) => {
      const key = `${f.w}x${f.h}`; if (wait.key === key) return wait.z; wait.key = key; const shot = shotAt("arrival", lastOf("arrival"), f.tall);
      for (wait.z = -8.2; wait.z > -10.4; wait.z -= 0.05) { const q = project(shot, [0, 0, wait.z], f.w, f.h, f.ratio); if (q && q.y <= f.h * 0.96) break; }
      return wait.z;
    };
    const step = (f: Frame, write: ReturnType<typeof writer>) => {
      if (f.tall && place.stale) settle(f);
      const door = throughDoor(f, DOOR, frame.current!, write), p = f.p;
      write(dusk.current, "opacity", (curve(DUSK, p) * (1 - gentle(f.through / 0.3))).toFixed(3));
      // They greet the guest on the path and step aside; later they are waiting at the palace door.
      const late = p > 0.5, part = clamp(span(p, [0.03, 0.2])), meet = clamp(span(p, [0.75, 0.92])), z = late ? atDoor(f) : f.tall ? place.z : 6.7, tall = late ? 1.95 : f.tall ? place.tall : 2.75, near = f.tall ? place.tall * 0.18 : 0.62, x = (el: HTMLElement | null, who: Who, side: number) => (late ? between(el, who, side * 2.7, side * 0.72, tall / 10, meet) : between(el, who, side * near, side * (near + (f.tall ? 1.5 : 2.4)), tall / 10, part));
      const show = late ? gentle(span(p, [0.72, 0.78])) * (1 - gentle(f.through / 0.32)) : 1 - gentle(span(p, [0.16, 0.24]));
      stand(him.current, f, { x: x(him.current, "groom", -1), z, tall, show }, door, write); stand(her.current, f, { x: x(her.current, "bride", 1), z, tall: tall * 0.93, show }, door, write);
      feel(late ? (meet >= 0.98 ? "celebrate" : "idle") : part > 0 ? "idle" : "greet");
    };
    if (calm()) { // no scrubbing: the couple in front of the palace, and the words
      const write = writer(), tall = matchMedia(TALL), rest = () => { const el = frame.current!; step({ p: 0, through: 0, picture: 0, shot: shotAt("arrival", 0, tall.matches), w: el.clientWidth, h: el.clientHeight, ratio: tall.matches ? 0.4746 : 1.7778, tall: tall.matches }, write); };
      const ro = new ResizeObserver(rest); ro.observe(frame.current!); ro.observe(words); return () => { ro.disconnect(); watch.disconnect(); };
    }
    const stop = runFilm({ name: "arrival", track: track.current!, frame: frame.current!, canvas: canvas.current!, beats: BEATS, end: END, seek: (y) => (stage.lenis ? stage.lenis.scrollTo(y, { duration: 0.8, easing: gentle }) : scrollTo(0, y)), step });
    return () => { stop(); watch.disconnect(); };
  }, []);

  useMotion(track, (q) => onOpened(() => {
    const come = { p: scrollY > 40 ? 1 : 0 }, [he, she] = q(".film-person > *") as HTMLElement[], arrive = () => { comeFrom(he, "groom", "couture", -innerWidth * 0.36, -2.4, come.p); comeFrom(she, "bride", "couture", innerWidth * 0.36, -2.4, come.p); }; arrive();
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(q(".hero-name span"), { yPercent: 105, duration: 1.1, stagger: 0.14 }, 0.3)
      .from(q(".hero-line, .hero-date, .hero-count, .film-hint"), { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.65)
      .to(come, { p: 1, duration: 2.5, ease: "none", onUpdate: () => arrive() }, 0.1); // they walk in from both sides
  }));

  return (
    <section ref={track} id="home" data-scene="arrival:first" data-out="arrival:last" data-pin data-through data-nav="home" className="film film-arrival tone-light" aria-labelledby="hero-title">
      <div ref={frame} className="film-frame">
        <i className="film-seen" aria-hidden />
        <div className="film-scene">
          <div className="film-picture"><FilmStill name="arrival" still="first" /><canvas ref={canvas} className="film-canvas" role="img" aria-label="A slow walk through a palace courtyard, past a marble fountain and flower beds, to a tall carved door that stands open" /></div>
          <div ref={dusk} className="film-dusk" aria-hidden />
          <FilmDoor scene={next} />
        </div>
        <div ref={him} className="film-person" style={{ visibility: "hidden" }}><Character who="groom" role="arrival" mood={mood} followPointer eager /></div>
        <div ref={her} className="film-person" style={{ visibility: "hidden" }}><Character who="bride" role="arrival" mood={mood} followPointer eager /></div>

        <Beat name="opening" open className="film-opening">
          <p className="hero-line">{hero.line1} {hero.line2}</p>
          <h1 id="hero-title" className="hero-name" aria-label={`${couple.groom.name} & ${couple.bride.name}`}>
            <b aria-hidden><span>{couple.groom.name}</span></b> <b aria-hidden><span><i>&amp;</i> {couple.bride.name}</span></b>
          </h1>
          <p className="hero-date">{wedding.dateLabel} <span>{venue.name}, {venue.city}</span></p>
          <div className="hero-count"><PalaceCountdown /></div>
          <p className="film-hint">{arrival.hint}</p>
        </Beat>
        <Beat name="note" className="film-note"><p className="script">{arrival.note.title}</p><p>{arrival.note.text}</p></Beat>
        <Beat name="statement" className="film-statement"><p><Rows rows={arrival.statement} /></p></Beat>
        <Beat name="end" className="film-end"><h2><Rows rows={arrival.end} /></h2></Beat>
        <Beat name="cta" className="film-cta"><RingLink href="#welcome" ring={arrival.ring} label={arrival.cta} /></Beat>
      </div>
    </section>
  );
}
