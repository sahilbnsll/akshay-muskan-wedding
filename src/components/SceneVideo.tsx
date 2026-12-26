"use client";
import { onScreen } from "@/lib/onScreen";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { wedding } from "@/config/wedding";
import { useReducedMotion } from "@/lib/motion";

/** Plays the configured clip for a scene, or shows the built-in animated scene (children) if there is none. */
export function SceneVideo({ clip, children, className = "" }: { clip: keyof typeof wedding.videos; children: ReactNode; className?: string }) {
  const src = wedding.videos[clip], [failed, setFailed] = useState(false), reduced = useReducedMotion(), ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = onScreen((e) => { if (e.isIntersecting) void v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => io.disconnect();
  }, [failed, reduced, src]);
  if (!src || failed || reduced) return <>{children}</>;
  return <video ref={ref} className={`scene-video ${className}`} src={src} muted loop playsInline preload="metadata" onError={() => setFailed(true)} aria-label={`${wedding.couple.groom.name} and ${wedding.couple.bride.name}, animated`} />;
}
