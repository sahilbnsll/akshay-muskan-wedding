"use client";
import type { ReactNode } from "react";
import { wedding } from "@/config/wedding";
import type { Look } from "@/lib/looks";
import { SceneVideo } from "../SceneVideo";
import { Character, type CharacterProps } from "./Character";

type Props = Omit<CharacterProps, "who" | "look" | "dir"> & {
  /** A ceremony id ("lagan", "haldi", "phera"…) picks the right outfits. Leave out for their wedding couture. */
  event?: Look;
  /** She stands on his right, as she does until the pheras are done. Everywhere else she is on his left. */
  herRight?: boolean;
  /** They draw the mehendi on each other: who has the cone, and whose hands are done. */
  drawing?: { cone: "groom" | "bride" | null; his: boolean; hers: boolean; seconds: number; zoom: number };
  /** Shown between them, for example the sacred fire. */
  children?: ReactNode;
};

/**
 * Akshay and Muskan, dressed and acting for the given event:  <WeddingCharacters event="haldi" />
 * He stands on the viewer's left and she on the right: her traditional place at his left side.
 */
export function WeddingCharacters({ event = "couture", herRight, drawing: d, children, className = "", ...rest }: Props) {
  const e = herRight ? -1 : 1;
  return (
    <div className={`couple look-${event} ${herRight ? "her-right" : ""} ${className}`} data-look={event} data-cone={d?.cone ?? undefined}>
      <div className="couple-groom"><Character who="groom" look={event} dir={e} {...rest} {...(d && { henna: d.his, dries: d.seconds, cone: d.cone === "groom", zoom: d.zoom })} /></div>
      {children}
      <div className="couple-bride"><Character who="bride" look={event} dir={e === 1 ? -1 : 1} {...rest} {...(d && { henna: d.hers, dries: d.seconds, cone: d.cone === "bride", zoom: d.zoom })} /></div>
    </div>
  );
}

/** Uses a real video for a scene when one is set in the config, otherwise the animated characters. */
export function CharacterScene({ clip, ...rest }: Props & { clip: keyof typeof wedding.videos }) {
  return <SceneVideo clip={clip}><WeddingCharacters {...rest} /></SceneVideo>;
}
