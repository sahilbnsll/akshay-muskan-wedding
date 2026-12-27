"use client";
import { useEffect, useRef, useState } from "react";
import { PAGES, wedding } from "@/config/wedding";
import { stage } from "@/lib/motion";
import { useSection } from "@/lib/sections";
import { archPath, LotusIcon } from "./ornaments";
import { Crest } from "./palace/Crest";
import { MusicMedallion } from "./palace/MusicMedallion";
import { Chandelier, PalaceLink } from "./palace/pieces";
import { ProgressGarland } from "./palace/ProgressGarland";
import { LangSwitch, ToneSwitch } from "./palace/Switches";

const [g, b] = [wedding.couple.groom.name, wedding.couple.bride.name];
/** The head of the arch around the menu, open at the foot so the sides can run on to the floor. */
const DOORWAY = [archPath(362, 210, 1).slice(0, -1), archPath(362, 210, 8).slice(0, -1)];
export const Monogram = () => <Crest className="mono" />;

export function PalaceNavigation() {
  const at = useSection(), [solid, setSolid] = useState(false), [open, setOpen] = useState(false), bar = useRef<HTMLElement>(null), drawer = useRef<HTMLDivElement>(null), toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const on = () => setSolid(scrollY > 40); // React ignores it until the answer changes
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const btn = toggle.current, behind = document.querySelectorAll<HTMLElement>("#main, .rfooter");
    stage.lenis?.stop(); document.documentElement.classList.add("locked"); behind.forEach((e) => { e.inert = true; });
    (drawer.current!.querySelector<HTMLElement>("a[aria-current]") ?? drawer.current!.querySelector("a"))?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btn?.focus(); }
      if (e.key === "Tab") {
        const all = Array.from(bar.current!.querySelectorAll<HTMLElement>("a, button")).filter((x) => x.getClientRects().length && getComputedStyle(x).visibility !== "hidden");
        const i = all.indexOf(document.activeElement as HTMLElement), n = e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : i === all.length - 1 ? 0 : i + 1;
        e.preventDefault(); all[n]?.focus();
      }
    };
    // Turning a tablet sideways swaps the menu for the full bar: never leave the page locked behind a menu nobody can see.
    const wide = matchMedia("(min-width: 1000px)"), widened = () => setOpen(false);
    addEventListener("keydown", key); wide.addEventListener("change", widened);
    return () => { wide.removeEventListener("change", widened); stage.lenis?.start(); document.documentElement.classList.remove("locked"); behind.forEach((e) => { e.inert = false; }); removeEventListener("keydown", key); };
  }, [open]);
  const here = (href: string) => (href === `/#${at}` ? "location" as const : undefined), place = PAGES.find((p) => here(p.href));
  return (
    <header ref={bar} className={`rnav ${solid ? "solid" : ""} ${open ? "is-open" : ""}`} onClick={(e) => { if (open && !(e.target as Element).closest("a, button")) { setOpen(false); toggle.current?.focus({ preventScroll: true }); } }}>
      <a href="/#home" className="rnav-mark" aria-label={`${g} and ${b}, back to the start`} onClick={() => setOpen(false)}><Monogram /></a>
      <span className="rnav-place" aria-hidden>{place && !["/#home", "/#wishes"].includes(place.href) && <b key={place.href}>{place.label}</b>}</span>
      <nav className="rnav-links" aria-label="Main">
        {PAGES.slice(1, -1).map((p) => <a key={p.href} href={p.href} aria-current={here(p.href)}>{p.label}<LotusIcon size={16} /></a>)}
      </nav>
      <div className="rnav-end">
        <PalaceLink href="/#wishes" look="maroon" className="rnav-wish" aria-label="Send your wishes" aria-current={here("/#wishes")}><span className="rnav-long">Send your wishes</span><span className="rnav-short">Wishes</span></PalaceLink>
        <LangSwitch /><ToneSwitch />
        <MusicMedallion className="music-bar" />
        <button ref={toggle} type="button" className="rnav-toggle" aria-expanded={open} aria-controls="palace-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><span aria-hidden><i /><i /><i /></span></button>
      </div>
      <ProgressGarland />
      <div ref={drawer} id="palace-menu" className={`drawer ${open ? "open" : ""}`} data-lenis-prevent>
        <div className="drawer-arch" aria-hidden><svg viewBox="0 0 362 210" fill="none" stroke="currentColor"><path d={DOORWAY[0]} /><path d={DOORWAY[1]} opacity=".5" /></svg><i /><Chandelier className="swing" /></div>
        <nav aria-label="Places on this page"><ul>
          {PAGES.map((p, i) => <li key={p.href} style={{ transitionDelay: open ? `${300 + i * 60}ms` : "0ms" }}><a href={p.href} aria-current={here(p.href)} onClick={() => setOpen(false)}><b><LotusIcon size={20} />{p.label}<LotusIcon size={20} /></b><span>{p.room}</span></a></li>)}
        </ul></nav>
      </div>
    </header>
  );
}
