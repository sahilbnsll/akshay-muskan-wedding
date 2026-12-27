"use client";
import type { ReactNode } from "react";
import type { Look, Who } from "@/lib/looks";
import type { Mood, Role } from "@/lib/puppet";
import { Character } from "./Character";

/** One of the two, stepping in to say something useful. */
export function CharacterGuide({ who, look = "couture", side = "left", mood = "idle", role, children }: { who: Who; look?: Look; side?: "left" | "right"; mood?: Mood; role?: Role; children: ReactNode }) {
  return (
    <aside className={`guide guide-${side}`}>
      <div className="guide-figure"><Character who={who} look={look} mood={mood} role={role} dir={side === "left" ? 1 : -1} /></div>
      <div className="guide-says"><p>{children}</p></div>
    </aside>
  );
}
