"use client";
import type { ReactNode } from "react";
import { wedding } from "@/config/wedding";
import type { Look } from "@/lib/looks";
import { SceneVideo } from "../SceneVideo";
import { Character, type CharacterProps } from "./Character";

type Props = Omit<CharacterProps, "who" | "look" | "dir"> & {
  /** A ceremony id ("lagan", "haldi", "phera"…) picks the right outfits. Leave out for their wedding couture. */
  event?: Look;
  /** Shown between them, for example the sacred fire. */
  children?: ReactNode;
};

/**
 * Akshay and Muskan, dressed and acting for the given event:  <WeddingCharacters event="haldi" />
 * He stands on the viewer's left and she on the right: her traditional place at his left side.
 */
export function WeddingCharacters({ event = "couture", children, className = "", ...rest }: Props) {
  return (
    <div className={`couple look-${event} ${className}`}>
      <div className="couple-groom"><Character who="groom" look={event} {...rest} /></div>
      {children}
      <div className="couple-bride"><Character who="bride" look={event} {...rest} /></div>
    </div>
  );
}

/** Uses a real video for a scene when one is set in the config, otherwise the animated characters. */
export function CharacterScene({ clip, ...rest }: Props & { clip: keyof typeof wedding.videos }) {
  return <SceneVideo clip={clip}><WeddingCharacters {...rest} /></SceneVideo>;
}
