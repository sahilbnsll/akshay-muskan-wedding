"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { wedding } from "@/config/wedding";
import { gsap, useMotion } from "@/lib/motion";
import { travelTo } from "@/lib/journey";
import { FLOWERS, validateWish, WISHED, type Flower, type WishErrors } from "@/lib/wishes";
import { WeddingCharacters } from "../characters/WeddingCharacters";
import { Flourish } from "../ornaments";
import { shower } from "../PetalAnimation";
import { PalaceButton, PalaceLink } from "../palace/pieces";
import { Room } from "../palace/Room";
import { WaxSeal } from "../rooms/art";
import { FlowerPicture } from "../rooms/FlowerPicture";
import { LETTERS, SealedLetter } from "../rooms/SealedLetter";

type State = { kind: "idle" | "sending" } | { kind: "done"; name: string } | { kind: "error"; text: string };
const { wishes, contact, couple } = wedding;
const CORNERS = ["a", "b", "c", "d"], KINDS = Object.keys(FLOWERS) as Flower[];
/** One id for each wish being written, so that sending it again after a lost answer never hangs it twice. (randomUUID needs https; a phone on the home network has none.) */
const newId = () => (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join(""));

/** The letter in which guests write their wishes. What they send hangs on the wall in the next room (WishWall.tsx). */
export function WishLetter() {
  const root = useRef<HTMLDivElement>(null), form = useRef<HTMLFormElement>(null), thanks = useRef<HTMLHeadingElement>(null), id = useRef("");
  const [state, setState] = useState<State>({ kind: "idle" }), [errors, setErrors] = useState<WishErrors>({}), [flower, setFlower] = useState<Flower>("marigold"), [length, setLength] = useState(0), [again, setAgain] = useState(false);
  const done = state.kind === "done", left = wishes.maxLength - length;

  useMotion(root, (q) => {
    const letter = q(".letter")[0], t = gsap.timeline({ scrollTrigger: { trigger: letter, start: "top 84%" } });
    t.from(q(".letter-couple .couple-groom"), { x: -120, opacity: 0, duration: 1.2, ease: "power3.out" }, 0).from(q(".letter-couple .couple-bride"), { x: 120, opacity: 0, duration: 1.2, ease: "power3.out" }, 0)
      // The sheet is laid on the table, then the seal is pressed on its ribbon.
      .from(letter, { y: 110, rotate: -2.2, opacity: 0, duration: 1.25, ease: "power3.out", clearProps: "transform,opacity" }, 0.1);
    gsap.from(q(".letter-seal .waxseal"), { scale: 1.9, rotate: -30, opacity: 0, duration: 0.6, ease: "power3.in", scrollTrigger: { trigger: q(".letter-seal")[0], start: "top 92%" } });
  });
  useEffect(() => { if (done) { thanks.current?.focus({ preventScroll: true }); travelTo("wishes", false); } }, [done]);
  // a fresh sheet for the next wish
  useEffect(() => { if (again) { travelTo("wishes", false); form.current?.querySelector<HTMLElement>("[name=name]")?.focus({ preventScroll: true }); } }, [again]);

  /** Petals, at the moment the wax is pressed. */
  const sealed = () => { const r = root.current?.querySelector(".env")?.getBoundingClientRect(); if (r) shower(root.current!, r.left + r.width / 2, r.top + r.height * 0.4, 100, "marigold"); };

  // The button is switched off while a wish is being sent, which drops the keyboard focus: hand it back for another try.
  useEffect(() => { if (state.kind === "error") form.current?.querySelector<HTMLElement>("[type=submit]")?.focus({ preventScroll: true }); }, [state]);

  /** Puts the field that needs attention in the middle of the screen, clear of the bar at the top. */
  function showField(name: string) {
    const el = form.current?.querySelector<HTMLElement>(`[name="${name}"]`);
    el?.focus({ preventScroll: true }); el?.closest(".field")?.scrollIntoView({ block: "center" });
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    const raw: Record<string, unknown> = Object.fromEntries(new FormData(form.current!)), { data, errors } = validateWish(raw);
    setErrors(errors);
    const first = Object.keys(errors)[0];
    if (first) { showField(first); return; }
    setState({ kind: "sending" }); id.current ||= newId();
    try {
      const res = await fetch(wishes.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, id: id.current, website: raw.website }) });
      const reply = await res.json().catch(() => ({}));
      // The thank-you appears only when the server confirms that the wish was stored.
      if (res.ok && reply.ok === true) { id.current = ""; dispatchEvent(new CustomEvent(WISHED, { detail: reply.wish })); setAgain(false); setLength(0); setState({ kind: "done", name: data.name }); return; }
      if (reply.code === "invalid" && reply.errors) { setErrors(reply.errors); setState({ kind: "idle" }); showField(Object.keys(reply.errors)[0]); return; }
      setState({ kind: "error", text: reply.code === "not_configured" ? "The wishing wall is not open yet, so your wish was not sent. Please try again in a few days." : reply.code === "too_many" ? "So many wishes at once! Please try again in a few minutes." : "Your wish could not be saved. Please try again in a moment." });
    } catch { setState({ kind: "error", text: "You seem to be offline, so your wish was not sent. Please check your connection and try again." }); }
  }
  const err = (k: keyof WishErrors) => (errors[k] ? <p className="field-error" id={`err-${k}`}>{errors[k]}</p> : null);
  const aria = (k: keyof WishErrors) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": [errors[k] && `err-${k}`, k === "text" && left <= 100 && "w-left"].filter(Boolean).join(" ") || undefined });
  /** A message goes as soon as the guest starts to put it right. */
  const mend = (k: keyof WishErrors) => { if (errors[k]) setErrors({ ...errors, [k]: undefined }); };
  const wa = contact.whatsapp && `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`Our wishes for ${couple.groom.name} & ${couple.bride.name}: `)}`;

  return (
    <Room id="wishes" nav="wishes" scene="hall" label="wishes-title" className="letter-room">
      <div ref={root} className="letter-body">
        <div className="letter-couple"><WeddingCharacters event={done ? "reception" : "couture"} mood={done ? "celebrate" : "welcome"} role={done ? "sent" : "letter"} /></div>
        <div className={`letter ${done ? "is-sent" : ""}`}>
          {CORNERS.map((c) => <svg key={c} className={`letter-corner lc-${c}`} viewBox="0 0 80 80" aria-hidden><path d="M6 78V30C6 14 14 6 30 6H78" /><path d="M14 78V36C14 22 22 14 36 14H78" /><path className="fill" d="M22 22C34 20 44 26 48 40C36 40 26 34 22 22ZM30 20C40 14 52 16 60 24C50 28 38 28 30 20ZM20 30C14 40 16 52 24 60C28 50 28 38 20 30Z" /></svg>)}
          <div className="letter-in">
            {done ? (
              <div className="letter-done" role="status">
                <SealedLetter onSealed={sealed} />
                <h2 id="wishes-title" ref={thanks} tabIndex={-1} className="script">{`Thank you, ${state.name}`}</h2>
                <p>{wishes.thanks}</p>
                <p className="done-names">{couple.groom.name} &amp; {couple.bride.name}</p>
                <div className="btn-row"><PalaceLink look="maroon" href="#pinned">See it on the wall</PalaceLink><PalaceButton look="line" onClick={() => { setState({ kind: "idle" }); setAgain(true); }}>Send another wish</PalaceButton></div>
              </div>
            ) : (
              <>
                <h2 id="wishes-title">{wishes.heading}</h2>
                <Flourish />
                <p className="letter-lead">{wishes.text}</p>
                <form ref={form} onSubmit={submit} noValidate>
                  <div className="field"><label htmlFor="w-name">Your name</label><input id="w-name" name="name" autoComplete="name" maxLength={60} required onInput={() => mend("name")} {...aria("name")} />{err("name")}</div>
                  <div className="field"><label htmlFor="w-text">Your wish</label><textarea id="w-text" name="text" rows={5} maxLength={wishes.maxLength} required onInput={(e) => { setLength(e.currentTarget.value.length); mend("text"); }} {...aria("text")} />{err("text")}{left <= 100 && <p className="field-left" id="w-left">{`${left} ${left === 1 ? "character" : "characters"} left`}</p>}</div>
                  <fieldset className="field">
                    <legend>Pin it with a flower</legend>
                    <div className="flower-row">
                      {KINDS.map((k) => <label key={k} className={flower === k ? "on" : ""}><input type="radio" name="flower" value={k} checked={flower === k} onChange={() => setFlower(k)} aria-label={FLOWERS[k].name} /><FlowerPicture kind={k} /></label>)}
                    </div>
                    <p className="flower-name" aria-hidden>{FLOWERS[flower].name}</p>
                  </fieldset>
                  <div className="hp" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                  {state.kind === "error" && <p className="form-error" role="alert">{state.text}</p>}
                  <p className="sr-only" role="status">{state.kind === "sending" ? "Sending your wish…" : ""}</p>
                  <PalaceButton type="submit" look="maroon" disabled={state.kind === "sending"}>{state.kind === "sending" ? "Sending your wish…" : "Send your wishes"}</PalaceButton>
                  <p className="letter-note">{wishes.note}</p>
                </form>
                <div className="letter-seal" aria-hidden><i /><i /><WaxSeal letters={LETTERS} /></div>
                {(contact.phone || wa) && <p className="letter-contact">Questions? {contact.name} {contact.phone && <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a>} {wa && <a href={wa} target="_blank" rel="noopener noreferrer">Write on WhatsApp</a>}</p>}
              </>
            )}
          </div>
        </div>
      </div>
    </Room>
  );
}
