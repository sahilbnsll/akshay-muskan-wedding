"use client";
import { useRef, type ReactNode } from "react";
import { useMotion } from "@/lib/motion";
import { enter } from "@/lib/transition";

/** Brings its direct children in, one after another, as the block scrolls into view. */
export function Reveal({ children, className = "", as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, () => { enter(Array.from(ref.current!.children), ref.current!); });
  return <Tag ref={ref as never} className={className}>{children}</Tag>;
}
