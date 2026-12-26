"use client";
import { useEffect, useRef } from "react";
import { stage } from "@/lib/motion";

export type Burst = "petals" | "marigold" | "leaf" | "gold" | "haldi" | "confetti";
type P = { x: number; y: number; vx: number; vy: number; r: number; spin: number; size: number; kind: number; flip: number; life: number; age: number; type: Burst };
const SHOWER = "petals:shower";
/** Ask the petal layer inside `host`, or else the one behind the whole page, for a burst at viewport coordinates. */
export const shower = (host: HTMLElement, x: number, y: number, n = 26, type: Burst = "petals") => (host.querySelector(".petal-field") ?? document.querySelector(".journey-stage .petal-field"))?.parentElement?.dispatchEvent(new CustomEvent(SHOWER, { detail: { x, y, n, type } }));

/** Which of the four painted petals each mix uses: 0 orange, 1 yellow, 2 blush, 3 terracotta. */
const KINDS: Record<Burst, number[]> = { petals: [0, 1, 2, 3], marigold: [0, 1, 0, 1], leaf: [2, 3, 2, 2], gold: [1, 2, 2, 1], haldi: [0, 1, 1, 0], confetti: [2, 3, 2, 3] };
const PAPER = ["#e9c46f", "#9b1f2e", "#f6ead2", "#c98a2e", "#d98a78"];

/** Drifting petals and gold dust. Pauses itself whenever it is off screen. */
export function PetalAnimation({ petals = 16, dust = 24, mix = "petals", className = "" }: { petals?: number; dust?: number; mix?: Burst; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), mixRef = useRef<Burst>(mix);
  useEffect(() => { mixRef.current = mix; }, [mix]);
  useEffect(() => {
    const c = ref.current, host = c?.parentElement, ctx = c?.getContext("2d");
    if (!c || !host || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sheet = new Image(); sheet.src = "/assets/decor/petals.webp";
    let w = 0, h = 0, raf = 0, last = 0; const small = innerWidth < 760, scale = small ? 0.5 : 1, dpr = small ? 1 : Math.min(devicePixelRatio || 1, 1.25), intro = !!c.closest("#gate");
    const pick = (t: Burst) => KINDS[t][(Math.random() * 4) | 0];
    const make = (y = Math.random()): P => ({ x: Math.random() * w, y: y * h, vx: 0, vy: 22 + Math.random() * 30, r: Math.random() * 6.3, spin: (Math.random() - 0.5) * 1.4, size: 8 + Math.random() * (small ? 8 : 12), kind: pick(mixRef.current), flip: Math.random() * 6.3, life: Infinity, age: 0, type: "petals" });
    let list: P[] = [];
    const gold = Array.from({ length: Math.round(dust * scale) }, () => ({ x: Math.random(), y: Math.random(), s: 0.7 + Math.random() * 1.5, p: Math.random() * 6.3, v: 0.006 + Math.random() * 0.012 }));
    const size = () => { const nw = host.clientWidth, nh = Math.min(host.clientHeight, innerHeight * 1.6); if (nw === w && Math.abs(nh - h) < 90) return; w = nw; h = nh; c.width = w * dpr; c.height = h * dpr; if (!list.length) list = Array.from({ length: Math.round(petals * scale) }, () => make()); };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!intro && !stage.opened) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#e9c46f";
      for (const g of gold) { g.y -= g.v * dt; if (g.y < -0.02) g.y = 1.02; ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.9 + g.p)); ctx.fillRect((g.x + Math.sin(t * 0.3 + g.p) * 0.01) * w - g.s, g.y * h - g.s, g.s * 2, g.s * 2); }
      const wind = Math.sin(t * 0.35) * 14 + 8;
      list = list.filter((p) => {
        p.age += dt;
        if (p.type === "haldi") { // a puff of turmeric: spreads, slows and fades
          p.vx *= 1 - 2.6 * dt; p.vy = p.vy * (1 - 2.6 * dt) + 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const f = p.age / 1.9; if (f >= 1) return false;
          const R = p.size * (1.2 + f * 5.5), gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); gr.addColorStop(0, "#f2b01ccc"); gr.addColorStop(1, "#f2b01c00"); ctx.globalAlpha = (1 - f) ** 1.4 * 0.55; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 7); ctx.fill(); return true;
        }
        p.vy += ((p.life === Infinity ? 34 : 66) - p.vy) * dt * 1.1; p.vx += (wind + Math.sin(t * 1.2 + p.flip) * 24 - p.vx) * dt * 1.2;
        p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.spin * dt; p.flip += dt * (p.type === "confetti" ? 6 : 1.6);
        if (p.y > h + 20) { if (p.life !== Infinity) return false; Object.assign(p, make(-0.04)); }
        if (p.x > w + 20) p.x = -18; else if (p.x < -20) p.x = w + 18;
        ctx.save(); ctx.globalAlpha = 0.95; ctx.translate(p.x, p.y); ctx.rotate(p.r);
        if (p.type === "confetti") { ctx.scale(1, Math.cos(p.flip)); ctx.fillStyle = PAPER[p.kind % 5]; ctx.fillRect(-p.size * 0.35, -p.size * 0.6, p.size * 0.7, p.size * 1.2); }
        else if (sheet.complete && sheet.naturalWidth) { ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.flip))); ctx.drawImage(sheet, p.kind * 64, 0, 64, 64, -p.size, -p.size, p.size * 2, p.size * 2); }
        ctx.restore(); return true;
      });
    };
    const burst = (e: Event) => {
      const { x, y, n, type } = (e as CustomEvent).detail as { x: number; y: number; n: number; type: Burst }, b = c.getBoundingClientRect(), count = small ? n * 0.55 : n;
      for (let i = 0; i < count && list.length < 220; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * (type === "haldi" ? 6 : 2.6), v = type === "haldi" ? 40 + Math.random() * 230 : 120 + Math.random() * 260; list.push({ ...make(), type, kind: type === "confetti" ? (Math.random() * 5) | 0 : pick(type), x: x - b.left + (Math.random() - 0.5) * Math.min(260, n * 5), y: y - b.top + (Math.random() - 0.5) * 70, vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: (Math.random() - 0.5) * 6, life: 1, ...(type === "haldi" ? { size: 10 + Math.random() * 14 } : {}) }); }
    };
    host.addEventListener(SHOWER, burst);
    const ro = new ResizeObserver(size); ro.observe(host);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { size(); last = performance.now(); raf = requestAnimationFrame(tick); } }); io.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener(SHOWER, burst); };
  }, [petals, dust]);
  return <canvas ref={ref} aria-hidden className={`petal-field ${className}`} />;
}
/** Only the gold: for rooms where petals would be in the way. */
export const GoldParticleEffect = ({ dust = 30 }: { dust?: number }) => <PetalAnimation petals={0} dust={dust} />;
