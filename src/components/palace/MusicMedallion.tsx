"use client";
import { useId } from "react";
import { Music } from "lucide-react";
import { wedding } from "@/config/wedding";
import { useMusic, type Music as Shared } from "@/lib/sections";
import { scallops } from "./Crest";

/** `wait`: the guest has asked for music and the track is still on its way. `cancel` calls it off. */
export type MusicState = Shared & { wait?: boolean; cancel?: () => void };

/**
 * A small gold medallion that plays or mutes the music. Silent, a line is struck through its note.
 * While the track loads, a bead of light runs around the rim. Once it really sounds, the petals turn
 * and three strings move. It is shown only while there is a track to play.
 */
export function MusicMedallion({ className = "" }: { className?: string }) {
  const { ready, on, wait, toggle, cancel } = useMusic() as MusicState, id = useId();
  if (!wedding.music.src) return null;
  const label = on ? "Mute music" : wait ? "Music is loading. Tap to cancel" : "Play music";
  return (
    <button type="button" className={`music ${on ? "playing" : wait ? "waiting" : ""} ${className}`} style={ready ? undefined : { visibility: "hidden" }} aria-label={label} aria-busy={wait || undefined} title={label} onClick={wait ? cancel : toggle}>
      <svg viewBox="0 0 120 120" className="music-rim" aria-hidden><defs><linearGradient id={id} x1="0" y1="0" x2=".35" y2="1"><stop stopColor="#fff0bd" /><stop offset=".42" stopColor="#d3a04a" /><stop offset=".72" stopColor="#8f6219" /><stop offset="1" stopColor="#e3bd6c" /></linearGradient></defs><path d={scallops(16, 53, 10.5)} fill={`url(#${id})`} /></svg>
      <span className="music-face" aria-hidden><Music /><i className="music-off" /><span className="music-bars"><i /><i /><i /></span></span>
      <span className="music-wait" aria-hidden />
    </button>
  );
}
