"use client";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { gsap, onOpened } from "@/lib/motion";
import { music } from "@/lib/sections";
import { MusicMedallion, type MusicState } from "./palace/MusicMedallion";

/**
 * Holds the track. Nothing sounds before a guest's own tap. The header shows the medallion on phones, this one floats on wide screens.
 * The medallion says what is true: "off", "wait" while the track is on its way, and "on" only once it can be heard.
 */
export function MusicToggle() {
  const audio = useRef<HTMLAudioElement>(null), fading = useRef(false);
  const [now, setShown] = useState<"off" | "wait" | "on">("off"), is = useRef(now);
  /** What is true this very moment, for a second tap that comes before the medallion has been drawn again. */
  const setNow = (to: typeof now) => { is.current = to; setShown(to); };
  const [ok, setOk] = useState(true);
  const play = async () => {
    const a = audio.current; if (!a) return;
    if (a.paused) a.volume = 0;
    setNow("wait");
    // play() answers when the first sound is out. A refusal, or a second tap that called it off, leaves the music off.
    fading.current = false; gsap.killTweensOf(a);
    try { await a.play(); if (!a.paused && is.current !== "off") heard(); } catch { if (a.paused) setNow("off"); }
  };
  const heard = () => { fading.current = false; setNow("on"); gsap.to(audio.current, { volume: wedding.music.volume, duration: 1.5, overwrite: true }); };
  const stop = () => {
    const a = audio.current; if (!a) return;
    const was = is.current; setNow("off");
    if (was === "wait") { a.pause(); return; }
    fading.current = true; gsap.to(a, { volume: 0, duration: 0.5, overwrite: true, onComplete: () => { fading.current = false; a.pause(); } });
  };
  useEffect(() => (wedding.music.playOnOpen ? onOpened(() => void play()) : undefined), []);
  // Shared with the medallion in the header and with the venue film, which offers the music too.
  useEffect(() => { const state: MusicState = { ready: !!wedding.music.src && ok, on: now === "on", wait: now === "wait", toggle: () => { if (is.current === "off") void play(); else if (is.current === "on") stop(); }, cancel: stop }; music.set(state); });
  if (!wedding.music.src || !ok) return null;
  return (
    <>
      {/* a phone call, pulled-out headphones and the phone's own play and pause keys are heard too */}
      <audio ref={audio} src={wedding.music.src} loop preload="none" onPlaying={() => { if (is.current === "off" && !fading.current) heard(); }} onPause={() => setNow("off")} onError={() => setOk(false)} />
      <MusicMedallion className="music-float" />
    </>
  );
}
