"use client";
import { onScreen } from "@/lib/onScreen";
import { useEffect, useRef } from "react";

/**
 * A lotus between two tapering stems. It opens once, the first time it is seen: the petals unfold,
 * then the stems grow outward. Until the script runs (or when motion is unwelcome) it is simply drawn.
 */
export function Flourish({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current!; if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight * 0.3) return;
    el.dataset.draw = "wait";
    const io = onScreen((e) => { if (e.isIntersecting) { el.dataset.draw = "go"; io.disconnect(); } }, { rootMargin: "0px 0px -14% 0px" });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.draw; };
  }, []);
  return (
    <svg ref={ref} viewBox="0 0 300 40" className={`flourish ${className}`} aria-hidden fill="currentColor">
      {[1, -1].map((s) => (
        <g key={s} transform={`translate(150 25) scale(${s} 1)`}><g className="fl-stem">
          <path d="M25 .2C48-2.9 92-1.3 138 0 92 1.3 48 2.7 25 .2Z" />
          <path d="M25.5 .6C31-9.5 44-12.2 50.5-7.2 55-3.4 51.5 1.9 47.3 .2 45.6-.6 45.7-2.9 47.5-3 45.9-7 35.5-7.3 25.5 .6Z" />
          <path d="M60-1.2C63.5-7.9 70-10.7 77.5-10 74.6-4.5 68.5-1.3 60-1.2ZM74 1.2C78 6.7 84.5 8.7 91.5 7.7 88 3.2 82 .9 74 1.2ZM93-1C95.8-5.9 101-8 107-7.5 104.7-3.4 99.8-1.1 93-1Z" />
          <circle cx="115" cy="3.9" r="1.3" /><circle cx="122" cy="-3.5" r="1.1" /><path d="M138-3.2 142.5 0 138 3.2 133.5 0Z" />
        </g></g>
      ))}
      <g transform="translate(150 31)">
        {[1, -1].map((s) => <g key={s} transform={`scale(${s} 1)`}><path className="fl-petal fl-p3" d="M4-.3C13 1.9 22.5-1.8 26.5-10 17-11.2 8.5-7.7 4-.3Z" /><path className="fl-petal fl-p2" d="M2.6-1.8C12-3.2 19-10.5 19-20.2 9.5-18.3 3.2-11.5 2.6-1.8Z" /></g>)}
        <path className="fl-petal fl-p1" d="M0-1.5C-7.4-9-7.4-19.5 0-29 7.4-19.5 7.4-9 0-1.5Z" />
        <circle className="fl-petal fl-p3" cy="4.4" r="1.7" />
      </g>
    </svg>
  );
}
