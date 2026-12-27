import type { CSSProperties, ReactNode } from "react";

const A = "/assets/backgrounds/palace/";
/** The painted sets. "resort" is the real venue, built from photographs; the rest are the imagined palace. Portrait and landscape versions are separate renders, not crops of each other. */
export type SceneName = "hall" | "court" | "lake" | "resort" | "lagan" | "bhaat" | "haldi" | "mehendi" | "phera" | "baraat" | "reception";

/** A full-bleed palace setting. Children are placed in % of the picture, so props always line up with the painting. */
export function Scenery({ name, eager, className = "", children, style }: { name: SceneName; eager?: boolean; className?: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`scenery scenery-${name} ${className}`} style={style} aria-hidden>
      <div className="scenery-in">
        <picture>
          <source media="(min-aspect-ratio: 4/5)" srcSet={`${A}${name}-wide-m.webp 1600w, ${A}${name}-wide.webp 2560w`} sizes="112vw" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${A}${name}-tall-m.webp`} srcSet={`${A}${name}-tall-m.webp 1080w, ${A}${name}-tall.webp 1440w`} sizes="90vw" alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" draggable={false} />
        </picture>
        {children}
      </div>
    </div>
  );
}

/**
 * One room on the journey. It has no background of its own: it names the scene it plays in, and the stage behind
 * the page (components/journey/Journey.tsx) opens that scene through a palace arch when the guest scrolls to it.
 */
export function Room({ id, scene, nav, tone = "light", label, className = "", after, children }: { id: string; scene: SceneName; /** The menu entry this room belongs to. */ nav: string; tone?: "light" | "dark"; label?: string; className?: string; /** Follows one of the films, whose last door has already opened this scene. */ after?: boolean; children: ReactNode }) {
  return (
    <section id={id} data-scene={scene} data-nav={nav} className={`room tone-${tone} ${after ? "room-after" : ""} ${className}`} aria-labelledby={label}>
      <div className="room-body">{children}</div>
    </section>
  );
}
