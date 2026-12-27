"use client";
import type { Look, Who } from "./looks";
import type { Mood, Trip } from "./figure/actor";
import type { Role } from "./figure/cast";
/**
 * The two of them, alive: real figures with bones, cloth, hair and faces (src/lib/figure), made from the studio models and
 * the original artwork by scripts/characters/figure. This file is the small part every page needs; the rest is fetched when
 * the first of them comes into view. Without WebGL 2 the still picture simply stays.
 */
export type { Mood, Role, Trip };
export type Puppet = {
  who: Who; look: Look; mood: Mood; /** The part of the page they are in: it gives them movements of their own (figure/cast.ts). */ role?: Role; /** The box they share with the other one. */ scene: Element | null;
  /** +1 when the partner stands to the right, -1 when to the left. */
  dir: 1 | -1;
  /** Turmeric on the cheeks, 0 to 1. */
  haldi: number;
  /** Mehendi on the hands, 0 or 1, where the scene decides about it. */
  henna?: number; /** Seconds the mehendi takes to spread. */ dries?: number;
  /** How much closer than usual the scene shows them: drawn that much finer. */
  zoom?: number;
  /** They hold a henna cone: it is laid over the picture, where the fingers are. */
  cone?: SVGElement | null;
  /** What they are doing at this moment and for how long, for a scene that waits for it. */
  doing?: string; since?: number;
  /** Hidden by its scene just now. */
  away?: boolean;
  /** Part of the palace gate. Everyone else waits until the doors are open. */
  intro: boolean; visible: boolean; canvas: HTMLCanvasElement; /** Height of the canvas on the page. */ h: number; pointer: number; onFirstFrame: () => void; drawn: boolean;
  /** A walk the scene leads. */
  trip: Trip | null; /** Which part of the scene leads it. */ by?: string; ink?: CanvasRenderingContext2D; air?: number;
  /** Set while their clothes are tied together: ahead says how far the partner is in front of them (0 to 1), the rest where the cloth leaves the body. */
  tie?: Tie | null;
};
export type Tie = { ahead: number; /** 1: the partner is at their left, -1: at their right */ side: number; /** On the page, as a share of the canvas. */ u: number; v: number; /** In units, from where they stand: over the floor of the scene and turned with them. */ x: number; y: number; z: number; /** On the side of the body the guest can see. */ near: boolean; heading: number; spot: { x: number; z: number }; eye: { far: number; tilt: number }; fresh: boolean };
type Player = typeof import("./figure/player");
const all = new Set<Puppet>(), known = new WeakMap<Element, Puppet>(); let player: Player | null = null, coming: Promise<Player | null> | null = null, able: boolean | undefined;
const can = () => (able ??= typeof DecompressionStream === "function" && typeof createImageBitmap === "function" && typeof WebGL2RenderingContext === "function");
function wake() { if (!can()) return Promise.resolve(null); return (coming ??= import("./figure/player").then((m) => { if (!m.begin(all)) { able = false; return null; } return (player = m); }, () => { coming = null; return null; })); }
/** Outfits shown as a picture instead of a living figure (docs/OUTFIT_PROMPTS.md). */
const STILLS: Look[] = ["original"];
export const isLive = (look: Look) => !STILLS.includes(look);
/** Makes a character known, so scenes can lead it even before it is on screen. */
export function enrol(p: Puppet) { known.set(p.canvas, p); return () => { all.delete(p); }; }
export function show(p: Puppet) { all.add(p); void wake().then((m) => m?.fetchLook(p.look, p.who)); }
export function preload(look: Look, who: Who) { if (player) player.fetchLook(look, who); }
/** Whether an outfit is ready to be put on. Always, where only the still pictures are shown. */
export const ready = (look: Look) => !player || player.dressed(look);
/** The same for one person. */
export const fitted = (look: Look, who: Who) => !player || player.fitted(look, who);
/** The one drawn inside this box. */
export const inside = (box: Element | null | undefined) => { const c = box?.querySelector(".character canvas"); return (c && known.get(c)) || null; };
/** Leads one of them along a path (see figure/gait.ts), or lets go again. */
export function lead(inside: Element | null | undefined, trip: Trip | null, by = "") { const c = inside?.querySelector(".character canvas"), p = c && known.get(c); if (!p) return; if (trip) { p.trip = trip; p.by = by; } else if (p.by === by) p.trip = null; }
