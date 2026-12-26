"use client";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { addPuppet, PAD, RIGS, type Mood, type Puppet, type Who } from "@/lib/puppet";

type Props = { who: Who; mood?: Mood; dir?: 1 | -1; followPointer?: boolean; eager?: boolean; className?: string };

/** One character. Sized by the CSS variable --couple-h set on any ancestor. */
export function Character({ who, mood = "idle", dir = who === "groom" ? 1 : -1, followPointer, eager, className = "" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const puppet = useRef<Puppet | null>(null);
  const [alive, setAlive] = useState(false);
  const rig = RIGS[who];

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !canvas.current) return;
    const el = canvas.current;
    const p: Puppet = (puppet.current = {
      who, mood, dir, canvas: el, visible: false, intro: !!el.closest("#opening"), drawn: false, pointer: 0,
      pose: { tilt: 0, lean: 0, turn: 0, gaze: 0 }, seed: who === "bride" ? 1.7 : 4.1,
      nextBlink: performance.now() / 1000 + 1 + Math.random() * 2, onFirstFrame: () => setAlive(true),
    });
    const io = new IntersectionObserver(([e]) => { p.visible = e.isIntersecting; }, { rootMargin: "80px" });
    io.observe(el);
    const lost = () => setAlive(false);
    el.addEventListener("puppetlost", lost);
    const move = (e: PointerEvent) => {
      if (!p.visible || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      p.pointer = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (innerWidth * 0.35)));
    };
    if (followPointer) window.addEventListener("pointermove", move, { passive: true });
    const remove = addPuppet(p, { bride: wedding.couple.bride.image, groom: wedding.couple.groom.image });
    return () => { remove(); io.disconnect(); el.removeEventListener("puppetlost", lost); window.removeEventListener("pointermove", move); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [who, followPointer]);

  useEffect(() => { if (puppet.current) { puppet.current.mood = mood; puppet.current.dir = dir; } }, [mood, dir]);

  const name = wedding.couple[who].name;
  return (
    <div className={`character ${className}`} style={{ height: `calc(var(--couple-h) * ${rig.h / RIGS.groom.h})`, aspectRatio: `${rig.w} / ${rig.h}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={wedding.couple[who].image} width={rig.w} height={rig.h} alt={`${name}, illustrated`} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} draggable={false} style={{ opacity: alive ? 0 : 1 }} />
      <canvas ref={canvas} aria-hidden style={{ opacity: alive ? 1 : 0, left: `${-PAD.x * 100}%`, width: `${(1 + 2 * PAD.x) * 100}%`, top: `${-PAD.top * 100}%`, height: `${(1 + PAD.top) * 100}%` }} />
    </div>
  );
}

/** Groom on the viewer's left, bride on the right: her traditional place at his left side. */
export function Couple({ mood, followPointer, eager, className = "" }: Omit<Props, "who" | "dir">) {
  return (
    <div className={`couple ${className}`}>
      <div className="couple-groom"><Character who="groom" {...{ mood, followPointer, eager }} /></div>
      <div className="couple-bride"><Character who="bride" {...{ mood, followPointer, eager }} /></div>
    </div>
  );
}
