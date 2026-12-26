"use client";
import { onScreen } from "@/lib/onScreen";
import { useCallback, useEffect, useRef, useState } from "react";
import { Hand } from "lucide-react";
import { wedding } from "@/config/wedding";
import { useReducedMotion } from "@/lib/motion";

/** A full turn around the resort, photographed from the 3D model (scripts/palace/resort.glsl) every 5 degrees. */
const N = 72, src = (i: number) => `/assets/venue/model/${String(i).padStart(2, "0")}.webp`;
const VIEWS = [
  { at: 68, label: "Garden side" },
  { at: 6, label: "Entrance porch" },
  { at: 23, label: "Forecourt side" },
  { at: 53, label: "Tower end" },
];
const wrap = (f: number) => ((f % N) + N) % N;

/** Krishna Resort in 3D: drag, use the arrow keys or pick a side. */
export function VenueModel() {
  const box = useRef<HTMLDivElement>(null), dial = useRef<SVGPathElement>(null), canvas = useRef<HTMLCanvasElement>(null), pics = useRef<(HTMLImageElement | null)[]>(Array(N).fill(null));
  const at = useRef(0), goal = useRef<number | null>(null), spin = useRef(0), raf = useRef(0), held = useRef<{ x: number; f: number; t: number } | null>(null);
  const [touched, setTouched] = useState(false), [side, setSide] = useState(0), [ready, setReady] = useState(false), still = useReducedMotion();

  const draw = useCallback(() => {
    const c = canvas.current, g = c?.getContext("2d"); if (!c || !g) return;
    // Nearest loaded pictures on either side, blended, so the turn stays smooth while the rest arrive.
    const f = wrap(at.current), a = Math.floor(f); dial.current?.setAttribute("stroke-dashoffset", (at.current * 16).toFixed(1));
    const near = (i: number, d: number) => { for (let k = 0; k < N; k++) { const p = pics.current[wrap(i + k * d)]; if (p) return [p, k] as const; } return null; };
    const lo = near(a, -1), hi = near(a + 1, 1); if (!lo || !hi) return;
    // The canvas is as large as the pictures are, whatever size they were painted at.
    const W = Math.max(lo[0].naturalWidth, hi[0].naturalWidth), H = Math.max(lo[0].naturalHeight, hi[0].naturalHeight); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const gap = lo[1] + hi[1] + 1, mix = (lo[1] + f - a) / gap;
    g.globalAlpha = 1; g.drawImage(gap > 2 && mix >= 0.5 ? hi[0] : lo[0], 0, 0, W, H);
    if (gap <= 2 && mix > 0.02) { g.globalAlpha = mix; g.drawImage(hi[0], 0, 0, W, H); g.globalAlpha = 1; }
    let best = 0, d = 99; VIEWS.forEach((v, i) => { const e = Math.abs(wrap(v.at - f + N / 2) - N / 2); if (e < d) { d = e; best = i; } }); setSide(best);
  }, []);
  const run = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const step = () => {
      let more = false;
      if (goal.current !== null) { const d = wrap(goal.current - at.current + N / 2) - N / 2; if (Math.abs(d) < 0.05) { at.current = goal.current; goal.current = null; } else { at.current += d * 0.09; more = true; } }
      else if (Math.abs(spin.current) > 0.01 && !held.current) { at.current += spin.current; spin.current *= 0.94; more = true; }
      else if (!held.current) at.current = Math.abs(at.current - Math.round(at.current)) < 0.02 ? Math.round(at.current) : at.current + (Math.round(at.current) - at.current) * 0.15, more = at.current !== Math.round(at.current);
      draw(); if (more) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [draw]);
  const go = (f: number) => { setTouched(true); if (still) { at.current = Math.round(wrap(f)); goal.current = null; draw(); } else { goal.current = Math.round(f); run(); } };

  useEffect(() => {
    let live = true; const el = box.current; if (!el) return;
    const get = (i: number) => new Promise<void>((ok) => { const p = new Image(); p.onload = () => { if (live) pics.current[i] = p; ok(); }; p.onerror = () => ok(); p.src = src(i); });
    const io = onScreen(async (e) => {
      if (!e.isIntersecting) return; io.disconnect();
      // Every twelfth picture first, then the ones between. Phones and data-saver connections stop at every second picture.
      const light = matchMedia("(max-width: 760px)").matches || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData, steps = light ? [12, 6, 2] : [12, 6, 2, 1];
      const order = steps.flatMap((s, k) => Array.from({ length: N }, (_, i) => i).filter((i) => i % s === 0 && (k === 0 || i % steps[k - 1] !== 0)));
      for (let i = 0; i < order.length && live; i += 6) { await Promise.all(order.slice(i, i + 6).map(get)); if (!live) return; if (i === 0) setReady(pics.current.some(Boolean)); if (!held.current && goal.current === null) draw(); }
    }, { rootMargin: "500px" });
    io.observe(el); const id = raf;
    return () => { live = false; io.disconnect(); cancelAnimationFrame(id.current); };
  }, [draw]);

  return (
    <figure className="vmodel">
      <div className="vm-frame">
      <div ref={box} className={`vm-stage ${ready ? "is-ready" : ""}`} role="slider" tabIndex={0} aria-label={`Turn the 3D model of ${wedding.venue.name}`} aria-valuemin={0} aria-valuemax={VIEWS.length - 1} aria-valuenow={side} aria-valuetext={VIEWS[side].label}
        onKeyDown={(e) => { const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 6 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -6 : 0; if (d) { e.preventDefault(); go((goal.current ?? at.current) + d); } }}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); held.current = { x: e.clientX, f: at.current, t: performance.now() }; goal.current = null; spin.current = 0; setTouched(true); }}
        onPointerMove={(e) => { const h = held.current; if (!h) return; const w = box.current?.clientWidth || 1, next = h.f - ((e.clientX - h.x) / w) * 32; spin.current = Math.max(-1.4, Math.min(1.4, next - at.current)); at.current = next; h.t = performance.now(); cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(draw); }}
        onPointerUp={() => { if (held.current && performance.now() - held.current.t > 90) spin.current = 0; held.current = null; if (still) spin.current = 0; run(); }} onPointerCancel={() => { held.current = null; spin.current = 0; run(); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(0)} alt={`3D model of ${wedding.venue.name}: a cream and tan building with a wide entrance porch and a lawn`} loading="lazy" draggable={false} />
        <canvas ref={canvas} aria-hidden />
        <span className={`vm-hint ${touched ? "is-off" : ""}`} aria-hidden><Hand size={18} /> Drag to walk around</span>
      </div>
      </div>
      {/* a brass turntable: its marks run past the pointer as the model turns */}
      <svg className="vm-dial" viewBox="0 0 880 74" aria-hidden fill="none">
        <defs><linearGradient id="vm-brass"><stop stopColor="#7d5210" /><stop offset=".3" stopColor="#e6bd68" /><stop offset=".5" stopColor="#fdeebd" /><stop offset=".72" stopColor="#d6a045" /><stop offset="1" stopColor="#7d5210" /></linearGradient></defs>
        <path d="M14 0A426 52 0 0 0 866 0" stroke="url(#vm-brass)" strokeWidth="26" /><path ref={dial} d="M14 0A426 52 0 0 0 866 0" stroke="#4a2a08" strokeWidth="13" strokeDasharray="1.600 14.400" opacity=".75" /><path d="M24 12A416 50 0 0 0 856 12" stroke="#5a3608" strokeWidth="2" opacity=".6" />
        <path d="M440 34L432 58Q440 70 448 58Z" fill="#9b1f2e" stroke="#fbe7b4" strokeWidth="1.500" />
      </svg>
      <div className="vm-views" role="group" aria-label="Choose a side">{VIEWS.map((v, i) => <button key={v.label} type="button" className={i === side ? "is-on" : ""} aria-pressed={i === side} onClick={() => go(v.at)}>{v.label}</button>)}</div>
      <figcaption className="fineprint">A 3D model we built from photographs of the resort.</figcaption>
    </figure>
  );
}
