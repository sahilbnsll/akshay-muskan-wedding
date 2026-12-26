"use client";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { wedding } from "@/config/wedding";
import { scrollToId, stage } from "@/lib/motion";

const LINKS = [["story", "Our Story"], ["events", "Celebrations"], ["gallery", "Gallery"], ["venue", "Venue"], ["rsvp", "RSVP"]] as const;

export function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    const onScroll = () => setSolid(scrollY > innerHeight * 0.25);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: "-45% 0px -50%" });
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
    return () => { removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);
  useEffect(() => {
    if (!open) return;
    stage.lenis?.stop();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => { stage.lenis?.start(); removeEventListener("keydown", esc); };
  }, [open]);
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault(); setOpen(false);
    history.replaceState(null, "", `#${id}`);
    setTimeout(() => scrollToId(id), 30);
  };
  const [g, b] = [wedding.couple.groom.name[0], wedding.couple.bride.name[0]];
  return (
    <header className={`nav ${solid || open ? "nav-solid" : ""}`}>
      <a href="#home" onClick={go("home")} className="nav-mark" aria-label="Back to the top">{g}<i>&amp;</i>{b}</a>
      <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="nav-links" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      <nav id="nav-links" className={open ? "open" : ""} aria-label="Main">
        {LINKS.map(([id, label]) => <a key={id} href={`#${id}`} onClick={go(id)} aria-current={active === id ? "true" : undefined}>{label}</a>)}
      </nav>
    </header>
  );
}
