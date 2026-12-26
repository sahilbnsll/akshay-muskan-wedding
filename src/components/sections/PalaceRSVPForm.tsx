"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { wedding } from "@/config/wedding";
import { gsap, useMotion } from "@/lib/motion";
import { travelTo } from "@/lib/journey";
import { eventDate } from "@/config/weddingEvents";
import { validateRsvp, type RsvpErrors } from "@/lib/rsvp";
import { WeddingCharacters } from "../characters/WeddingCharacters";
import { Flourish } from "../ornaments";
import { shower } from "../PetalAnimation";
import { PalaceButton, PalaceLink } from "../palace/pieces";
import { Room } from "../palace/Room";
import { WaxSeal } from "../rooms/art";
import { programme } from "../rooms/places";
import { LETTERS, SealedLetter } from "../rooms/SealedLetter";

type State = { kind: "idle" | "sending" } | { kind: "done"; name: string; yes: boolean } | { kind: "error"; text: string };
const { rsvp, contact, couple, places } = wedding;
/** The settled days, so that a guest who opens the letter first knows what they are replying to. */
const CORNERS = ["a", "b", "c", "d"], DAYS = programme().filter((d) => d.date).map((d) => ({ key: d.key, day: eventDate(d.events[0]), what: d.events.map((e) => (e.tentative ? `most likely ${e.name}` : e.name)).join(", "), where: places[d.place].short }));

export function PalaceRSVPForm() {
  const root = useRef<HTMLDivElement>(null), form = useRef<HTMLFormElement>(null), thanks = useRef<HTMLHeadingElement>(null);
  const [state, setState] = useState<State>({ kind: "idle" }), [errors, setErrors] = useState<RsvpErrors>({}), [attending, setAttending] = useState<"" | "yes" | "no">(""), [guests, setGuests] = useState(1);
  const done = state.kind === "done";

  useMotion(root, (q) => {
    const letter = q(".letter")[0], t = gsap.timeline({ scrollTrigger: { trigger: letter, start: "top 84%" } });
    t.from(q(".rsvp-couple .couple-groom"), { x: -120, opacity: 0, duration: 1.2, ease: "power3.out" }, 0).from(q(".rsvp-couple .couple-bride"), { x: 120, opacity: 0, duration: 1.2, ease: "power3.out" }, 0)
      // The sheet is laid on the table, then the seal is pressed on its ribbon.
      .from(letter, { y: 110, rotate: -2.2, opacity: 0, duration: 1.25, ease: "power3.out", clearProps: "transform,opacity" }, 0.1);
    gsap.from(q(".letter-seal .waxseal"), { scale: 1.9, rotate: -30, opacity: 0, duration: 0.6, ease: "power3.in", scrollTrigger: { trigger: q(".letter-seal")[0], start: "top 92%" } });
  });
  useEffect(() => {
    if (!done) return;
    thanks.current?.focus({ preventScroll: true }); travelTo("rsvp", false);
  }, [done]);

  /** Petals, at the moment the wax is pressed. */
  const sealed = () => { const r = root.current?.querySelector(".env")?.getBoundingClientRect(); if (r) shower(root.current!, r.left + r.width / 2, r.top + r.height * 0.4, 100, "marigold"); };

  // The button is switched off while a reply is being sent, which drops the keyboard focus: hand it back for another try.
  useEffect(() => { if (state.kind === "error") form.current?.querySelector<HTMLElement>("[type=submit]")?.focus({ preventScroll: true }); }, [state]);

  /** Puts the field that needs attention in the middle of the screen, clear of the bar at the top. */
  function showField(name: string) {
    const el = form.current?.querySelector<HTMLElement>(`[name="${name}"]`);
    el?.focus({ preventScroll: true }); el?.closest(".field")?.scrollIntoView({ block: "center" });
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    const raw: Record<string, unknown> = { ...Object.fromEntries(new FormData(form.current!)), attending: attending || undefined, guests };
    const { data, errors } = validateRsvp(raw);
    setErrors(errors);
    const first = Object.keys(errors)[0];
    if (first) { showField(first); return; }
    setState({ kind: "sending" });
    try {
      const res = await fetch(rsvp.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, website: raw.website }) });
      const reply = await res.json().catch(() => ({}));
      // The thank-you appears only when the server confirms that the reply was stored.
      if (res.ok && reply.ok === true) { setState({ kind: "done", name: data.name, yes: data.attending === "yes" }); return; }
      if (reply.code === "invalid" && reply.errors) { setErrors(reply.errors); setState({ kind: "idle" }); showField(Object.keys(reply.errors)[0]); return; }
      setState({ kind: "error", text: reply.code === "not_configured" ? "Online replies are not switched on yet, so yours was not sent. Please contact us directly." : "Your reply could not be saved. Please try again in a moment." });
    } catch { setState({ kind: "error", text: "You seem to be offline, so your reply was not sent. Please check your connection and try again." }); }
  }
  const err = (k: keyof RsvpErrors) => (errors[k] ? <p className="field-error" id={`err-${k}`}>{errors[k]}</p> : null);
  const aria = (k: keyof RsvpErrors) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `err-${k}` : undefined });
  const wa = contact.whatsapp && `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`RSVP for ${couple.groom.name} & ${couple.bride.name}'s wedding: `)}`;

  return (
    <Room id="rsvp" nav="rsvp" scene="hall" label="rsvp-title" className="rsvp">
      <div ref={root} className="rsvp-body">
        <div className="rsvp-couple"><WeddingCharacters event={done ? "reception" : "couture"} mood={done ? (state.yes ? "celebrate" : "greet") : "welcome"} /></div>
        <div className={`letter ${done ? "is-sent" : ""}`}>
          {CORNERS.map((c) => <svg key={c} className={`letter-corner lc-${c}`} viewBox="0 0 80 80" aria-hidden><path d="M6 78V30C6 14 14 6 30 6H78" /><path d="M14 78V36C14 22 22 14 36 14H78" /><path className="fill" d="M22 22C34 20 44 26 48 40C36 40 26 34 22 22ZM30 20C40 14 52 16 60 24C50 28 38 28 30 20ZM20 30C14 40 16 52 24 60C28 50 28 38 20 30Z" /></svg>)}
          <div className="letter-in">
            {done ? (
              <div className="rsvp-done" role="status">
                <SealedLetter onSealed={sealed} />
                <h2 id="rsvp-title" ref={thanks} tabIndex={-1} className="script">Thank you, {state.name}</h2>
                <p>{state.yes ? "Your reply is safely in, and we cannot wait to see you." : "Your reply is safely in. We will miss you, and we will save you some sweets."}</p>
                <p className="done-names">{couple.groom.name} &amp; {couple.bride.name}</p>
                <div className="btn-row"><PalaceLink look="maroon" href="#celebrations">See the celebrations</PalaceLink><PalaceLink look="line" href="#find-us">Find the way</PalaceLink></div>
              </div>
            ) : (
              <>
                <h2 id="rsvp-title">{rsvp.heading}</h2>
                <Flourish />
                <p className="rsvp-lead">{rsvp.text}</p>
                <ul className="letter-days">{DAYS.map((d) => <li key={d.key}><b>{d.day}</b><span>{d.what}<br />{d.where}</span></li>)}</ul>
                <form ref={form} onSubmit={submit} noValidate>
                  <div className="field"><label htmlFor="r-name">Your name</label><input id="r-name" name="name" autoComplete="name" maxLength={100} required {...aria("name")} />{err("name")}</div>
                  <fieldset className="field" {...aria("attending")}>
                    <legend>Will you join us?</legend>
                    <div className="choices">
                      {([["yes", "Accept", "With pleasure"], ["no", "Regret", "With a heavy heart"]] as const).map(([v, a, b]) => <label key={v} className={attending === v ? "on" : ""}><input type="radio" name="attending" value={v} checked={attending === v} onChange={() => setAttending(v)} /><b>{a}</b><span>{b}</span></label>)}
                    </div>{err("attending")}
                  </fieldset>
                  <div className="row">
                    {attending !== "no" && (
                      <div className="field"><label htmlFor="r-guests">Number of guests</label>
                        <div className="stepper"><button type="button" aria-label="Fewer guests" disabled={guests <= 1} onClick={() => setGuests(guests - 1)}>−</button>
                          <input id="r-guests" name="guests" type="number" inputMode="numeric" min={1} max={rsvp.maxGuests} value={guests || ""} onChange={(e) => setGuests(Number(e.target.value))} {...aria("guests")} />
                          <button type="button" aria-label="More guests" disabled={guests >= rsvp.maxGuests} onClick={() => setGuests(guests + 1)}>+</button></div>{err("guests")}</div>
                    )}
                    <div className="field"><label htmlFor="r-phone">Contact number</label><input id="r-phone" name="phone" type="tel" autoComplete="tel" maxLength={24} required {...aria("phone")} />{err("phone")}</div>
                  </div>
                  <div className="field"><label htmlFor="r-msg">A message for the couple <em>(optional)</em></label><textarea id="r-msg" name="message" rows={3} maxLength={1000} /></div>
                  <div className="hp" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                  {state.kind === "error" && <p className="form-error" role="alert">{state.text}</p>}
                  <PalaceButton type="submit" look="maroon" disabled={state.kind === "sending"}>{state.kind === "sending" ? "Sending your reply…" : "Send your reply"}</PalaceButton>
                </form>
                <div className="letter-seal" aria-hidden><i /><i /><WaxSeal letters={LETTERS} /></div>
                {(contact.phone || wa) && <p className="rsvp-contact">Questions? {contact.name} {contact.phone && <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a>} {wa && <a href={wa} target="_blank" rel="noopener noreferrer">Reply on WhatsApp</a>}</p>}
              </>
            )}
          </div>
        </div>
      </div>
    </Room>
  );
}
