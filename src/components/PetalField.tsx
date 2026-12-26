"use client";
import { useEffect, useRef } from "react";
import { stage } from "@/lib/motion";

type P = { x: number; y: number; vx: number; vy: number; r: number; spin: number; size: number; kind: number; flip: number; life: number };
const SHOWER = "petals:shower";
/** Ask the petal field inside `host` for a burst at viewport coordinates. */
export const shower = (host: HTMLElement, x: number, y: number, n = 26) => host.querySelector(".petal-field")?.parentElement?.dispatchEvent(new CustomEvent(SHOWER, { detail: { x, y, n } }));

/** Drifting petals and gold dust. Pauses itself whenever it is off screen. */
export function PetalField({ petals = 18, dust = 26, className = "" }: { petals?: number; dust?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, host = c?.parentElement, ctx = c?.getContext("2d");
    if (!c || !host || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sheet = new Image(); sheet.src = "/assets/decor/petals.webp";
    let w = 0, h = 0, raf = 0, last = 0; const small = innerWidth < 700, scale = small ? 0.5 : 1, dpr = Math.min(devicePixelRatio || 1, small ? 1 : 1.25), intro = !!c.closest("#opening");
    const make = (y = Math.random()): P => ({ x: Math.random() * w, y: y * h, vx: 0, vy: 22 + Math.random() * 30, r: Math.random() * 6.3, spin: (Math.random() - 0.5) * 1.4, size: 9 + Math.random() * (small ? 9 : 14), kind: (Math.random() * 4) | 0, flip: Math.random() * 6.3, life: Infinity });
    let list: P[] = [];
    const gold = Array.from({ length: Math.round(dust * scale) }, () => ({ x: Math.random(), y: Math.random(), s: 0.7 + Math.random() * 1.7, p: Math.random() * 6.3, v: 0.006 + Math.random() * 0.012 }));
    const size = () => { const nw = host.clientWidth, nh = host.clientHeight; if (nw === w && nh === h) return; w = nw; h = nh; c.width = w * dpr; c.height = h * dpr; if (!list.length) list = Array.from({ length: Math.round(petals * scale) }, () => make()); };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!intro && !stage.opened) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const g of gold) { g.y -= g.v * dt; if (g.y < -0.02) g.y = 1.02; ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.9 + g.p)); ctx.fillStyle = "#e6bf6b"; ctx.fillRect((g.x + Math.sin(t * 0.3 + g.p) * 0.01) * w - g.s, g.y * h - g.s, g.s * 2, g.s * 2); }
      const wind = Math.sin(t * 0.35) * 14 + 8;
      list = list.filter((p) => {
        p.vy += ((p.life === Infinity ? 34 : 62) - p.vy) * dt * 1.1; p.vx += (wind + Math.sin(t * 1.2 + p.flip) * 24 - p.vx) * dt * 1.2;
        p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.spin * dt; p.flip += dt * 1.6;
        if (p.y > h + 20) { if (p.life !== Infinity) return false; Object.assign(p, make(-0.04)); }
        if (p.x > w + 20) p.x = -18; else if (p.x < -20) p.x = w + 18;
        if (sheet.complete && sheet.naturalWidth) { ctx.save(); ctx.globalAlpha = 0.95; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.flip))); ctx.drawImage(sheet, p.kind * 64, 0, 64, 64, -p.size, -p.size, p.size * 2, p.size * 2); ctx.restore(); }
        return true;
      });
    };
    const burst = (e: Event) => {
      const { x, y, n } = (e as CustomEvent).detail, b = c.getBoundingClientRect();
      const count = small ? n * 0.55 : n;
      for (let i = 0; i < count && list.length < 220; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 120 + Math.random() * 260; list.push({ ...make(), x: x - b.left + (Math.random() - 0.5) * Math.min(260, n * 5), y: y - b.top + (Math.random() - 0.5) * 70, vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: (Math.random() - 0.5) * 6, life: 1 }); }
    };
    host.addEventListener(SHOWER, burst);
    const ro = new ResizeObserver(size); ro.observe(host);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { size(); last = performance.now(); raf = requestAnimationFrame(tick); } }); io.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener(SHOWER, burst); };
  }, [petals, dust]);
  return <canvas ref={ref} aria-hidden className={`petal-field ${className}`} />;
}
