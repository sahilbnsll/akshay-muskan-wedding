"use client";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { gsap, onOpened } from "@/lib/motion";
import { music } from "@/lib/sections";
import { MusicMedallion } from "./palace/MusicMedallion";

/** Holds the track. Nothing sounds before a guest's own tap. The header shows the medallion on phones, this one floats on wide screens. */
export function MusicToggle() {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const [ok, setOk] = useState(true);
  const play = async () => {
    const a = audio.current; if (!a) return;
    try { a.volume = 0; await a.play(); setOn(true); gsap.to(a, { volume: wedding.music.volume, duration: 1.5, overwrite: true }); }
    catch { setOn(false); }
  };
  const stop = () => { const a = audio.current; if (!a) return; setOn(false); gsap.to(a, { volume: 0, duration: 0.5, overwrite: true, onComplete: () => a.pause() }); };
  useEffect(() => (wedding.music.playOnOpen ? onOpened(() => void play()) : undefined), []);
  // Shared with the medallion in the header and with the venue film, which offers the music too.
  useEffect(() => { music.set({ ready: !!wedding.music.src && ok, on, toggle: () => (on ? stop() : void play()) }); });
  if (!wedding.music.src || !ok) return null;
  return (
    <>
      <audio ref={audio} src={wedding.music.src} loop preload="none" onError={() => setOk(false)} />
      <MusicMedallion className="music-float" />
    </>
  );
}
