"use client";
import { memo, useEffect, useRef } from "react";
import type { Burst } from "../PetalAnimation";
import type { Air } from "./worlds";

type Kind = "orange" | "yellow" | "rose" | "blush" | "bloomO" | "bloomY" | "leaf" | "jasmine" | "ember" | "fleck" | "bokeh" | "paper0" | "paper1" | "paper2" | "paper3" | "paper4";
type Bit = { x: number; y: number; vx: number; vy: number; r: number; spin: number; flip: number; turn: number; size: number; z: number; kind: Kind; age: number; life: number; puff?: boolean };

/** What drifts through each room: which pieces, how many on a wide screen, how fast they fall. */
const MIX: Record<Air, { kinds: Kind[]; n: number; fall: number; big: number }> = {
  petals: { kinds: ["orange", "yellow", "blush", "orange", "rose"], n: 20, fall: 34, big: 1 },
  bunting: { kinds: ["paper0", "paper1", "paper2", "paper3", "yellow", "orange"], n: 20, fall: 38, big: 0.86 },
  marigold: { kinds: ["bloomY", "yellow", "orange", "bloomO", "yellow", "bloomY", "yellow"], n: 34, fall: 62, big: 1.08 },
  garden: { kinds: ["leaf", "jasmine", "leaf", "blush", "jasmine"], n: 18, fall: 28, big: 1 },
  embers: { kinds: ["ember", "ember", "ember", "ember", "orange"], n: 36, fall: -46, big: 1 },
  sparkle: { kinds: ["fleck", "fleck", "fleck", "bokeh", "fleck"], n: 34, fall: 20, big: 1 },
};
const THROWN: Record<Burst, Kind[]> = { petals: ["orange", "yellow", "blush", "rose"], marigold: ["bloomO", "yellow", "orange", "bloomY"], leaf: ["leaf", "jasmine", "leaf", "blush"], gold: ["fleck", "yellow", "fleck", "blush"], haldi: ["yellow"], confetti: ["paper0", "paper1", "paper2", "paper3", "paper4", "fleck"] };
const PAPER = ["#d42a6b", "#f2a71b", "#12817d", "#e9d3a0", "#7a4bb0"];

function sprites() {
  const all = {} as Record<Kind, HTMLCanvasElement>, S = 72;
  const make = (k: Kind, draw: (c: CanvasRenderingContext2D) => void) => { const el = document.createElement("canvas"); el.width = el.height = S; const c = el.getContext("2d")!; c.translate(S / 2, S / 2); draw(c); all[k] = el; };
  const petal = (a: string, b: string, d: string) => (c: CanvasRenderingContext2D) => { const g = c.createLinearGradient(-14, -26, 12, 26); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, d); c.fillStyle = g; c.beginPath(); c.moveTo(0, 27); c.bezierCurveTo(-22, 12, -21, -20, -5, -26); c.quadraticCurveTo(0, -21, 5, -27); c.bezierCurveTo(22, -20, 21, 12, 0, 27); c.fill(); c.strokeStyle = "#ffffff55"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(-4, 0, -6, -16); c.moveTo(0, 20); c.quadraticCurveTo(4, 0, 6, -16); c.stroke(); };
  make("orange", petal("#ffc061", "#f28a1e", "#b8480c")); make("yellow", petal("#fff0a0", "#fbc42a", "#d08709")); make("rose", petal("#f07a88", "#c22b46", "#7a1024")); make("blush", petal("#fff0e6", "#f3bdb2", "#cf8079"));
  const ring = (c: CanvasRenderingContext2D, r: number, n: number, turn: number, fill: string) => { c.fillStyle = fill; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + turn; c.beginPath(); c.arc(Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76, r * 0.3, 0, 7); c.fill(); } c.beginPath(); c.arc(0, 0, r * 0.78, 0, 7); c.fill(); };
  const bloom = (d: string, m: string, l: string) => (c: CanvasRenderingContext2D) => { ring(c, 33, 13, 0, d); ring(c, 26, 12, 0.3, m); ring(c, 19, 10, 0.1, l); ring(c, 12, 8, 0.4, m); ring(c, 6, 6, 0, l); const g = c.createRadialGradient(-11, -12, 2, 0, 0, 34); g.addColorStop(0, "#ffffff70"); g.addColorStop(0.5, "#ffffff00"); g.addColorStop(1, "#4a120566"); c.globalCompositeOperation = "source-atop"; c.fillStyle = g; c.fillRect(-36, -36, 72, 72); };
  make("bloomO", bloom("#c9510c", "#f0831b", "#ffac38")); make("bloomY", bloom("#d98a0c", "#f8b41c", "#ffdc5a"));
  make("leaf", (c) => { const g = c.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, "#8fbf6a"); g.addColorStop(0.49, "#5a9448"); g.addColorStop(0.51, "#3c7539"); g.addColorStop(1, "#285a30"); c.fillStyle = g; c.beginPath(); c.moveTo(0, -31); c.bezierCurveTo(17, -14, 15, 12, 0, 31); c.bezierCurveTo(-15, 12, -17, -14, 0, -31); c.fill(); c.strokeStyle = "#d9eeb077"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -28); c.lineTo(0, 30); c.stroke(); });
  make("jasmine", (c) => { for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.2566); c.fillStyle = i % 2 ? "#fffdf4" : "#f4f1de"; c.beginPath(); c.ellipse(0, -17, 9.5, 15, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = "#e9c659"; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); });
  make("ember", (c) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, "#fff6cf"); g.addColorStop(0.16, "#ffc04a"); g.addColorStop(0.34, "#ff7a1c88"); g.addColorStop(1, "#ff5a0000"); c.fillStyle = g; c.fillRect(-36, -36, 72, 72); });
  make("fleck", (c) => { const g = c.createLinearGradient(-18, -18, 18, 18); g.addColorStop(0, "#fff6d2"); g.addColorStop(0.5, "#e6bd68"); g.addColorStop(1, "#a9771f"); c.fillStyle = g; c.beginPath(); c.moveTo(0, -26); c.lineTo(17, 0); c.lineTo(0, 26); c.lineTo(-17, 0); c.fill(); });
  make("bokeh", (c) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, "#ffe9b04d"); g.addColorStop(0.82, "#ffdc9040"); g.addColorStop(0.9, "#ffe9b066"); g.addColorStop(1, "#ffdc9000"); c.fillStyle = g; c.fillRect(-36, -36, 72, 72); });
  PAPER.forEach((p, i) => make(`paper${i}` as Kind, (c) => { c.fillStyle = p; c.beginPath(); if (i % 2) c.rect(-14, -22, 28, 44); else { c.moveTo(-20, -20); c.lineTo(20, -20); c.lineTo(0, 24); } c.fill(); c.fillStyle = "#ffffff30"; c.fillRect(-20, -20, 40, 12); }));
  return all;
}

/** The air of each room: petals, marigold rain, leaves, embers from the fire or slow gold. Near pieces are larger, fall faster and
 *  slip past sooner while the guest scrolls. Listens for the same bursts as PetalAnimation, and rests while nobody is looking. */
export const Atmosphere = memo(function Atmosphere({ air, live }: { air: Air; live: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), now = useRef(air);
  useEffect(() => { now.current = air; }, [air]);
  useEffect(() => {
    const c = ref.current, host = c?.parentElement, ctx = c?.getContext("2d"); if (!live || !c || !host || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const art = sprites(), small = innerWidth < 760, many = small ? 0.6 : 1, dpr = small ? 1 : Math.min(devicePixelRatio || 1, 1.25);
    let w = 0, h = 0, raf = 0, last = performance.now(), was = scrollY, mode = now.current, bits: Bit[] = [], busy = 0;
    const size = () => { const nw = host.clientWidth, nh = host.clientHeight; if (nw === w && Math.abs(nh - h) < 90) return; w = nw; h = nh; c.width = w * dpr; c.height = h * dpr; };
    const make = (air: Air, first: boolean): Bit => {
      const m = MIX[air], kind = m.kinds[(Math.random() * m.kinds.length) | 0], z = 0.55 + Math.random() * 0.8, up = kind === "ember", soft = kind === "bokeh";
      const base = (kind === "ember" ? 5 + Math.random() * 9 : soft ? 20 + Math.random() * 34 : kind === "fleck" ? 4 + Math.random() * 4 : kind.startsWith("bloom") ? 11 + Math.random() * 6 : 8 + Math.random() * 7) * m.big * (small ? 0.86 : 1.12);
      const fire = up && Math.random() < 0.6;
      return { x: fire ? w * (0.5 + (Math.random() - 0.5) * 0.07) : Math.random() * w, y: up ? (first ? Math.random() * h : fire ? h * 0.82 : h * (0.7 + Math.random() * 0.35)) : first ? Math.random() * h : -30, vx: 0, vy: (up ? m.fall * (0.6 + Math.random() * 1.1) : Math.abs(m.fall) * (0.65 + Math.random() * 0.7) * (soft ? 0.3 : 1)) * z, r: Math.random() * 6.3, spin: (Math.random() - 0.5) * 1.5, flip: Math.random() * 6.3, turn: kind === "fleck" ? 1.6 + Math.random() * 2 : 0.8 + Math.random(), size: base * (0.7 + z * 0.4), z, kind, age: first ? 1 : 0, life: up ? 2.4 + Math.random() * 3.4 : Infinity };
    };
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (t - last) / 1000), s = t / 1000, slid = Math.max(-160, Math.min(160, scrollY - was)); last = t; was = scrollY; busy += ((dt > 0.03 ? 1 : 0) - busy) * 0.02;
      if (now.current !== mode) { mode = now.current; for (const b of bits) if (b.life === Infinity) { b.life = b.age + 0.5 + Math.random() * 0.8; } }
      const want = MIX[mode].n * many * (busy > 0.5 ? 0.55 : 1); let have = 0; for (const b of bits) if (!b.puff && b.spin < 90 && (b.life === Infinity || b.kind === "ember")) have++; if (have < want) bits.push(make(mode, bits.length < want * 0.5 && have === 0));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); const wind = Math.sin(s * 0.35) * 14 + 8;
      bits = bits.filter((b) => {
        b.age += dt; if (b.age > b.life) return false; const end = b.life === Infinity ? 1 : Math.min(1, (b.life - b.age) / 0.6), up = b.kind === "ember";
        if (b.puff) { // turmeric in the air: it spreads, slows and settles
          b.vx *= 1 - 2.6 * dt; b.vy = b.vy * (1 - 2.6 * dt) + 16 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const f = b.age / b.life, R = b.size * (1.2 + f * 5.5), g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, R);
          g.addColorStop(0, "#f2b01ccc"); g.addColorStop(1, "#f2b01c00"); ctx.globalAlpha = (1 - f) ** 1.4 * 0.55; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, 7); ctx.fill(); return true;
        }
        const target = up ? b.vy : b.life === Infinity ? b.vy : 74 * b.z; if (!up && b.life !== Infinity) b.vy += (target - b.vy) * dt * 1.1;
        b.vx += ((up ? Math.sin(s * 1.7 + b.flip) * 30 : wind * b.z + Math.sin(s * 1.1 + b.flip) * 22) - b.vx) * dt * 1.3;
        b.x += b.vx * dt; b.y += b.vy * dt - slid * 0.16 * b.z; b.r += b.spin * dt; b.flip += dt * b.turn;
        if (!up && b.y > h + 34) { if (b.life !== Infinity) return false; Object.assign(b, make(mode, false)); } else if (!up && b.y < -70) b.y = h + 24; else if (up && b.y < -30) return false;
        if (b.x > w + 40) b.x = -36; else if (b.x < -40) b.x = w + 36;
        const flat = b.kind === "fleck" || b.kind.startsWith("paper") ? Math.cos(b.flip * 1.5) : b.kind === "ember" || b.kind === "bokeh" || b.kind.startsWith("bloom") ? 1 : 0.4 + 0.6 * Math.abs(Math.cos(b.flip));
        ctx.globalAlpha = end * Math.min(1, b.age * 2.5) * (up ? 0.6 + 0.4 * Math.sin(s * 9 + b.flip * 7) : 1);
        const cos = Math.cos(b.r), sin = Math.sin(b.r); ctx.setTransform(dpr * cos, dpr * sin, -dpr * sin * flat, dpr * cos * flat, b.x * dpr, b.y * dpr); ctx.drawImage(art[b.kind], -b.size, -b.size, b.size * 2, b.size * 2); return true;
      });
      ctx.globalAlpha = 1;
    };
    const burst = (e: Event) => {
      const { x, y, n, type } = (e as CustomEvent).detail as { x: number; y: number; n: number; type: Burst }, box = c.getBoundingClientRect(), k = box.width / w || 1, count = small ? n * 0.6 : n, kinds = THROWN[type], puff = type === "haldi";
      for (let i = 0; i < count && bits.length < 230; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * (puff ? 6 : 2.6), v = puff ? 40 + Math.random() * 230 : 130 + Math.random() * 300, kind = kinds[(Math.random() * kinds.length) | 0]; bits.push({ ...make("petals", true), kind, size: (kind.startsWith("bloom") ? 13 : kind === "fleck" ? 7 : 10) * (0.7 + Math.random() * 0.6) + (puff ? 6 : 0), puff, spin: (Math.random() - 0.5) * 6, turn: 3, age: puff ? 0 : 0.4, life: puff ? 1.9 : 5 + Math.random() * 2, x: (x - box.left) / k + (Math.random() - 0.5) * Math.min(260, n * 5), y: (y - box.top) / k + (Math.random() - 0.5) * 70, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
    };
    size(); raf = requestAnimationFrame(tick); host.addEventListener("petals:shower", burst); const ro = new ResizeObserver(size); ro.observe(host);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener("petals:shower", burst); ctx.clearRect(0, 0, c.width, c.height); };
  }, [live]);
  return <canvas ref={ref} aria-hidden className="petal-field" />;
});
