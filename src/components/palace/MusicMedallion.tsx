"use client";
import { useId } from "react";
import { Music } from "lucide-react";
import { wedding } from "@/config/wedding";
import { useMusic } from "@/lib/sections";
import { scallops } from "./Crest";

/**
 * A small gold medallion that plays or mutes the music. Silent, a line is struck through its note.
 * Playing, its petals turn slowly and three strings sound. It is shown only while there is a track to play.
 */
export function MusicMedallion({ className = "" }: { className?: string }) {
  const { ready, on, toggle } = useMusic(), id = useId();
  if (!wedding.music.src) return null;
  return (
    <button type="button" className={`music ${on ? "playing" : ""} ${className}`} style={ready ? undefined : { visibility: "hidden" }} aria-pressed={on} aria-label={on ? "Mute music" : "Play music"} title={on ? "Mute music" : "Play music"} onClick={toggle}>
      <svg viewBox="0 0 120 120" className="music-rim" aria-hidden><defs><linearGradient id={id} x1="0" y1="0" x2=".35" y2="1"><stop stopColor="#fff0bd" /><stop offset=".42" stopColor="#d3a04a" /><stop offset=".72" stopColor="#8f6219" /><stop offset="1" stopColor="#e3bd6c" /></linearGradient></defs><path d={scallops(16, 53, 10.5)} fill={`url(#${id})`} /></svg>
      <span className="music-face" aria-hidden><Music /><i className="music-off" /><span className="music-bars"><i /><i /><i /></span></span>
    </button>
  );
}
