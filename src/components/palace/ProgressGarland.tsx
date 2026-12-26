"use client";
import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/motion";

/** The marigold string under the header. It is strung from left to right as the guest walks through the page. Moved straight in the DOM, never through React. */
export function ProgressGarland() {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const [clip, bead] = Array.from(root.current!.querySelectorAll<HTMLElement>(".garland-clip, .garland-bead")), run = clip.firstElementChild as HTMLElement;
    const string = (p: number) => { const left = `${((p - 1) * 100).toFixed(3)}%`; clip.style.transform = `translateX(${left})`; run.style.transform = `translateX(${((1 - p) * 100).toFixed(3)}%)`; bead.style.transform = `translateX(${left})`; };
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => string(s.progress), onRefresh: (s) => string(s.progress) });
    string(st.progress || 0);
    return () => st.kill();
  }, []);
  return <span ref={root} className="garland" aria-hidden><span className="garland-clip"><i /></span><span className="garland-bead" /></span>;
}
