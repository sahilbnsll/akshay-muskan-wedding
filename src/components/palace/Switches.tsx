"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/motion";
import { firstLang, setLang, useLang } from "@/lib/speak";
import { setTone, useTone } from "@/lib/mood";

/** Puts the page into the language the guest chose, once it has come to life. Mounted once, in the layout. */
export function Speaker() {
  const lang = useLang(), before = useRef(lang), [said, tell] = useState("");
  useEffect(() => { setLang(firstLang(), false); if (document.documentElement.dataset.tone === "evening") document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#1a0a1c"); document.documentElement.classList.add("said"); }, []);
  // Hindi lines are taller or shorter than the English ones, so everything that follows the scroll is measured again.
  useEffect(() => { let on = true; const again = () => { if (on) ScrollTrigger.refresh(); }; document.fonts.ready.then(() => requestAnimationFrame(again)); return () => { on = false; }; }, [lang]);
  useEffect(() => { if (before.current === lang) return; before.current = lang; const id = setTimeout(() => tell(lang === "hi" ? "यह पृष्ठ अब हिंदी में है" : "This page is now in English"), 400); return () => clearTimeout(id); }, [lang]);
  return <p className="sr-only" role="status" lang={lang} translate="no">{said}</p>;
}

/** Shows the other language, written the way its own readers know it. */
export function LangSwitch({ long }: { long?: boolean }) {
  const lang = useLang(), to = lang === "hi" ? "en" : "hi";
  return <button type="button" className="sw-lang" lang={to} translate="no" aria-label={to === "hi" ? "हिंदी में पढ़ें" : "Read in English"} onClick={(e) => { e.stopPropagation(); setLang(to); }}>{to === "hi" ? "हिंदी" : long ? "English" : "Eng"}</button>;
}

/** The sun sets behind the moon, and the other way round. */
export function ToneSwitch() {
  const bite = useId(), tone = useTone(), evening = tone === "evening", label = "Evening light";
  return (
    <button type="button" role="switch" aria-checked={evening} className="sw-tone" aria-label={label} title={label} onClick={(e) => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); setTone(evening ? "day" : "evening", r.left + r.width / 2, r.top + r.height / 2); }}>
      <svg viewBox="0 0 32 32" aria-hidden><mask id={bite}><rect width="32" height="32" fill="#fff" /><circle className="sw-bite" cx="22" cy="11" r="8" fill="#000" /></mask><circle className="sw-disc" cx="16" cy="16" r="6.4" fill="currentColor" mask={`url(#${bite})`} /><g className="sw-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M16 6.2V3.4" transform={`rotate(${a} 16 16)`} />)}</g></svg>
    </button>
  );
}
