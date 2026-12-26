"use client";
import { useId, useState } from "react";
import { wedding } from "@/config/wedding";

/** The questions, one open at a time. Closed answers are out of reach of the Tab key and of screen readers. */
export function Questions() {
  const [open, setOpen] = useState(0), id = useId();
  return (
    <div className="qs">
      {wedding.faq.map((f, i) => { const on = open === i; return (
        <div key={f.q} className={`q ${on ? "is-open" : ""}`}>
          <h4><button type="button" id={`${id}q${i}`} aria-expanded={on} aria-controls={`${id}a${i}`} onClick={() => setOpen(on ? -1 : i)}>{f.q}<svg viewBox="0 0 24 24" aria-hidden><path d="M12 3C9 7 9 9 12 12C15 9 15 7 12 3ZM12 21C9 17 9 15 12 12C15 15 15 17 12 21Z" /><path className="q-bar" d="M3 12C7 9 9 9 12 12C9 15 7 15 3 12ZM21 12C17 9 15 9 12 12C15 15 17 15 21 12Z" /></svg></button></h4>
          <div className="q-a" id={`${id}a${i}`} role="region" aria-labelledby={`${id}q${i}`} inert={!on}><div><p>{f.a}</p></div></div>
        </div>); })}
    </div>
  );
}
