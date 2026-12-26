"use client";
import { useEffect, useRef, useState } from "react";
import { Music, VolumeX } from "lucide-react";
import { wedding } from "@/config/wedding";
import { gsap, onOpened } from "@/lib/motion";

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
  if (!wedding.music.src || !ok) return null;
  return (
    <>
      <audio ref={audio} src={wedding.music.src} loop preload="none" onError={() => setOk(false)} />
      <button type="button" className={`music ${on ? "playing" : ""}`} aria-pressed={on} aria-label={on ? "Mute music" : "Play music"} title={on ? "Mute music" : "Play music"} onClick={() => (on ? stop() : void play())}>
        {on ? <Music size={18} /> : <VolumeX size={18} />}
      </button>
    </>
  );
}
