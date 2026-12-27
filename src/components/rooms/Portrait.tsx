"use client";
import { useState } from "react";
import { wedding } from "@/config/wedding";
import { eventById } from "@/config/weddingEvents";
import type { Look, Who } from "@/lib/looks";
import type { SceneName } from "../palace/Room";
import { ArchRim, Painting } from "./art";

export type FrameShape = "arch" | "oval" | "round" | "tall" | "wide" | "square";
/** One picture on the wall: an outfit, who is in it, the painting behind them and the frame it hangs in. */
export type PortraitPiece = { look: Look; who?: Who; scene: SceneName; frame: FrameShape; label: string; /** width of the figures in the frame and where their hair begins, in % */ fit: [width: number, top: number]; at?: string; seated?: boolean };

/** The wall, in hanging order: one painting for each outfit, and a small one of each of them. */
export const PORTRAITS: PortraitPiece[] = [
  { look: "couture", scene: "court", frame: "arch", label: "The wedding clothes", fit: [92, 25], at: "50% 60%" },
  { look: "lagan", scene: "lagan", frame: "oval", label: "Lagan", fit: [100, 20], at: "50% 66%" },
  { look: "bhaat", scene: "bhaat", frame: "oval", label: "Bhaat", fit: [100, 20], at: "50% 40%" },
  { look: "haldi-sit", scene: "haldi", frame: "tall", label: "Haldi", seated: true, fit: [92, 31], at: "50% 66%" },
  { look: "mehendi-sit", scene: "mehendi", frame: "arch", label: "Mehendi", seated: true, fit: [100, 33], at: "50% 70%" },
  { look: "phera-sit", scene: "phera", frame: "wide", label: "Phere", seated: true, fit: [58, 27], at: "50% 66%" },
  { look: "baraat", scene: "baraat", frame: "oval", label: "Baraat", fit: [100, 20], at: "50% 45%" },
  { look: "reception", scene: "reception", frame: "oval", label: "Reception", fit: [100, 19], at: "50% 45%" },
  { look: "couture", who: "groom", scene: "hall", frame: "round", label: wedding.couple.groom.name, fit: [80, 17], at: "50% 40%" },
  { look: "couture", who: "bride", scene: "lake", frame: "round", label: wedding.couple.bride.name, fit: [98, 16], at: "50% 45%" },
];
const NAMES = `${wedding.couple.groom.name} and ${wedding.couple.bride.name}`;
export function describe(p: PortraitPiece) {
  const e = eventById(p.look.replace("-sit", "")); if (p.who) return `Painted portrait of ${wedding.couple[p.who].name}`;
  return `Painted portrait of ${NAMES}, dressed for the ${e ? e.name : "wedding"}`;
}

/** The two of them in one outfit. The joint picture is used when there is one, then the two single ones, then the plain artwork. */
function Figures({ look, who }: { look: Look; who?: Who }) {
  const [step, setStep] = useState(0), of = (w: Who) => (step < 2 ? `/assets/characters/${look}/${w}.webp` : wedding.couple[w].image), next = () => setStep((s) => Math.min(2, s + 1));
  /* eslint-disable @next/next/no-img-element */
  if (who) return <img className="pt-one" src={of(who)} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setStep(2)} />;
  if (step === 0 && look !== "couture") return <img className="pt-both" src={`/assets/characters/${look}/couple.webp`} alt="" loading="lazy" decoding="async" draggable={false} onError={next} />;
  return <span className="pt-pair"><img src={of("groom")} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setStep(2)} /><img src={of("bride")} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setStep(2)} /></span>;
  /* eslint-enable @next/next/no-img-element */
}

/** A painted portrait: the palace behind, the two of them in front, and a coat of varnish over both. */
export const PortraitPicture = ({ piece }: { piece: PortraitPiece }) => (
  <span className={`pt ${piece.seated ? "pt-seated" : ""}`} role="img" aria-label={describe(piece)} style={{ "--pw": piece.fit[0], "--pt": piece.fit[1] } as React.CSSProperties}>
    <Painting scene={piece.scene} at={piece.at} /><span className="pt-figure"><Figures look={piece.look} who={piece.who} /></span><i className="pt-varnish" aria-hidden />
  </span>
);

/** A gold frame around anything. "tall", "wide" and "square" use the carved palace frames, the others are gilded here. */
export function GiltFrame({ shape, children }: { shape: FrameShape; children: React.ReactNode }) {
  if (shape === "arch") return <span className="gilt gilt-arch"><span className="archwin-pic">{children}</span><ArchRim /><i className="gilt-sill" /></span>;
  if (shape === "oval" || shape === "round") return <span className={`gilt gilt-${shape}`}><span className="gilt-in">{children}</span></span>;
  return <span className={`pframe pframe-${shape}`}><span className="pframe-in">{children}</span></span>;
}
