"use client";
import type { ReactNode } from "react";
import type { Look, Who } from "@/lib/looks";
import type { Mood } from "@/lib/puppet";
import { Character } from "./Character";

/** One of the two, stepping in to say something useful. */
export function CharacterGuide({ who, look = "couture", side = "left", mood = "idle", children }: { who: Who; look?: Look; side?: "left" | "right"; mood?: Mood; children: ReactNode }) {
  return (
    <aside className={`guide guide-${side}`}>
      <div className="guide-figure"><Character who={who} look={look} mood={mood} dir={side === "left" ? 1 : -1} /></div>
      <div className="guide-says"><p>{children}</p></div>
    </aside>
  );
}
