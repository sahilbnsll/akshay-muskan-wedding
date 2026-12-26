"use client";
import { onScreen } from "@/lib/onScreen";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { calm } from "@/lib/journey";
import { Ganesha } from "./Ganesha";

/** Ganesha and the shlok, for guests who came in by another door. The drawing is made as it scrolls into view. */
export function Blessing() {
  const ref = useRef<HTMLDivElement>(null), [draw, setDraw] = useState<"wait" | "go">();
  useEffect(() => {
    if (calm()) return;
    const io = onScreen((e) => { setDraw(e.isIntersecting ? "go" : "wait"); if (e.isIntersecting) io.disconnect(); }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="blessing">
      <div className="blessing-figure"><i aria-hidden /><Ganesha draw={draw} /></div>
      <p lang="sa">{wedding.invitation.shlok}</p>
    </div>
  );
}
