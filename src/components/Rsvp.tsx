"use client";
import { useRef, useState, type FormEvent } from "react";
import { wedding } from "@/config/wedding";
import { validateRsvp, type RsvpErrors } from "@/lib/rsvp";
import { gsap, useMotion } from "@/lib/motion";
import { Character } from "./Character";
import { Flourish, LotusEdge } from "./ornaments";
import { PetalField, shower } from "./PetalField";
import { Copy } from "./Text";

type State = { kind: "idle" | "sending" } | { kind: "done"; name: string; yes: boolean } | { kind: "error"; text: string };

export function RsvpSection() {
  const root = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [errors, setErrors] = useState<RsvpErrors>({});
  const [attending, setAttending] = useState<"" | "yes" | "no">("");
  const [guests, setGuests] = useState(1);
  const { rsvp, contact } = wedding;

  useMotion(root, (q) => {
    gsap.from(q(".letter"), { y: 140, rotate: -2.5, autoAlpha: 0, duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: q(".letter")[0], start: "top 90%" } });
    gsap.from(q(".rsvp-groom"), { x: -220, autoAlpha: 0, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: q(".letter")[0], start: "top 60%" } });
    gsap.from(q(".rsvp-bride"), { x: 220, autoAlpha: 0, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: q(".letter")[0], start: "top 60%" } });
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    const raw = { ...Object.fromEntries(new FormData(form.current!)), attending: attending || undefined, guests };
    const { data, errors } = validateRsvp(raw);
    setErrors(errors);
    const first = Object.keys(errors)[0];
    if (first) { form.current!.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
    setState({ kind: "sending" });
    try {
      const res = await fetch(rsvp.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, website: (raw as Record<string, unknown>).website }) });
      const reply = await res.json().catch(() => ({}));
      if (res.ok && reply.ok === true) {
        setState({ kind: "done", name: data.name, yes: data.attending === "yes" });
        if (data.attending === "yes") shower(root.current!, innerWidth / 2, innerHeight * 0.5, 70);
        return;
      }
      if (reply.code === "invalid" && reply.errors) { setErrors(reply.errors); setState({ kind: "idle" }); return; }
      setState({ kind: "error", text: reply.code === "not_configured" ? "Online RSVPs are not switched on yet, so your reply was not sent. Please contact us directly." : "Your reply could not be saved. Please try again in a moment." });
    } catch { setState({ kind: "error", text: "You seem to be offline, so your reply was not sent. Please check your connection and try again." }); }
  }

  const err = (k: keyof RsvpErrors) => (errors[k] ? <p className="field-error" id={`err-${k}`}>{errors[k]}</p> : null);
  const aria = (k: keyof RsvpErrors) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `err-${k}` : undefined });
  const wa = contact.whatsapp && `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`RSVP for ${wedding.couple.groom.name} & ${wedding.couple.bride.name}'s wedding: `)}`;

  return (
    <section ref={root} id="rsvp" className="rsvp" aria-labelledby="rsvp-title">
      <LotusEdge color="#efc9ba" />
      <div className="rsvp-stage">
        <div className="rsvp-groom"><Character who="groom" mood={state.kind === "done" ? "celebrate" : "glance"} /></div>
        <div className="letter">
          <div className="letter-in">
            <Flourish />
            <h2 id="rsvp-title">{rsvp.heading}</h2>
            {state.kind === "done" ? (
              <div className="rsvp-done" role="status">
                <p className="script">Thank you, {state.name}</p>
                <p>{state.yes ? `Your reply is in. We cannot wait to see you on ${wedding.dateLabel}.` : "Your reply is in. We will miss you, and we will save you some sweets."}</p>
              </div>
            ) : (
              <>
                <p className="rsvp-lead">{rsvp.text}</p>
                <form ref={form} onSubmit={submit} noValidate>
                  <div className="field"><label htmlFor="r-name">Your name</label><input id="r-name" name="name" autoComplete="name" maxLength={100} required {...aria("name")} />{err("name")}</div>
                  <fieldset className="field" {...aria("attending")}>
                    <legend>Will you join us?</legend>
                    <div className="choices">
                      {([["yes", "Accept", "With pleasure"], ["no", "Regret", "With a heavy heart"]] as const).map(([v, a, b]) => (
                        <label key={v} className={attending === v ? "on" : ""}><input type="radio" name="attending" value={v} checked={attending === v} onChange={() => setAttending(v)} /><b>{a}</b><span>{b}</span></label>
                      ))}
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
                  <button type="submit" className="btn btn-maroon" disabled={state.kind === "sending"}>{state.kind === "sending" ? "Sending…" : "Send RSVP"}</button>
                </form>
                {(contact.name || contact.phone || wa) && <p className="rsvp-contact">Questions? {contact.name && <Copy>{contact.name}</Copy>} {contact.phone && <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a>} {wa && <a href={wa} target="_blank" rel="noopener noreferrer">Reply on WhatsApp</a>}</p>}
              </>
            )}
          </div>
        </div>
        <div className="rsvp-bride"><Character who="bride" mood={state.kind === "done" ? "celebrate" : "glance"} /></div>
      </div>
      <PetalField petals={8} dust={0} />
    </section>
  );
}
