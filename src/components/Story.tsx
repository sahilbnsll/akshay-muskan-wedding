"use client";
import { useRef, useState } from "react";
import { wedding } from "@/config/wedding";
import { gsap, useMotion, useReducedMotion } from "@/lib/motion";
import type { Mood } from "@/lib/puppet";
import { Character, Couple } from "./Character";
import { archPath, Flourish, LotusEdge } from "./ornaments";
import { Copy } from "./Text";

const CH = ["Chapter one", "Chapter two", "Chapter three", "Chapter four"];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * The scroll itself tells the story: the couple start at opposite edges joined by one
 * strand of marigolds, and every chapter brings them closer until the strand becomes a heart.
 */
export function Story() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mood, setMood] = useState<Mood>("idle");
  const reduced = useReducedMotion();

  useMotion(root, (q) => {
    const c = canvas.current!, ctx = c.getContext("2d")!, stageEl = c.parentElement!;
    const [groom] = q(".story-groom") as HTMLElement[], [bride] = q(".story-bride") as HTMLElement[];
    const flowers = ["marigold-orange", "marigold-yellow", "marigold-orange", "rose-terracotta"].map((n) => { const i = new Image(); i.src = `/assets/decor/${n}.webp`; i.onload = () => draw(); return i; });
    const windows = q(".story-window") as HTMLElement[];
    // Heart outline resampled so the flowers sit evenly along it.
    const curve = Array.from({ length: 241 }, (_, i) => { const t = -Math.PI + (Math.PI * 2 * i) / 240; return [16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), 0]; });
    for (let i = 1; i < curve.length; i++) curve[i][2] = curve[i - 1][2] + Math.hypot(curve[i][0] - curve[i - 1][0], curve[i][1] - curve[i - 1][1]);
    const total = curve[240][2], heartAt = (u: number) => curve[Math.max(0, curve.findIndex((p) => p[2] >= u * total - 1e-6))];
    const s = { gap: 1, heart: 0 };
    let W = 0, H = 0, h = 0, dpr = 1, last: Mood = "idle";
    const size = () => { W = stageEl.clientWidth; H = stageEl.clientHeight; h = groom.offsetHeight; dpr = Math.min(devicePixelRatio, 2); c.width = W * dpr; c.height = H * dpr; draw(); };
    function draw() {
      if (!W) return;
      const cx = W / 2, base = H - parseFloat(getComputedStyle(stageEl).getPropertyValue("--floor")) , max = Math.min(W / 2 - h * 0.17, W * 0.38), D = lerp(h * 0.165, max, s.gap);
      gsap.set(groom, { x: cx - D }); gsap.set(bride, { x: cx + D }); gsap.set(windows[0], { x: cx - D }); gsap.set(windows[1], { x: cx + D });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const x0 = cx - D + h * 0.06, x1 = cx + D - h * 0.05, y = base - h * 0.42, sag = lerp(h * 0.26, h * 0.07, s.gap);
      const n = W < 700 ? 46 : 60, k = Math.min(h * 0.04, W * 0.0272), midY = base - (k < h * 0.038 ? h * 0.82 : h * 0.69), e = s.heart;
      for (let i = 0; i <= n; i++) {
        const u = i / n, [px, py] = heartAt(u);
        const gx = lerp(x0, x1, u), gy = y + sag * 4 * u * (1 - u);
        const hx = cx + k * px, hy = midY - k * py;
        const f = Math.max(0, Math.min(1, e * 1.5 - Math.abs(u - 0.5))), ease = f * f * (3 - 2 * f);
        const r = h * lerp(0.026, i % 4 === 3 ? 0.05 : 0.043, ease), img = flowers[i % 4];
        if (!img.complete || !img.naturalWidth) continue;
        ctx.save(); ctx.translate(lerp(gx, hx, ease), lerp(gy, hy, ease)); ctx.rotate(i * 1.3 + ease * 2 + s.gap); ctx.drawImage(img, -r, -r, r * 2, r * 2); ctx.restore();
      }
      const next: Mood = s.gap < 0.6 ? "glance" : "idle";
      if (next !== last) setMood((last = next));
    }
    size();
    const ro = new ResizeObserver(size); ro.observe(stageEl);
    const chapters = q(".story-chapter") as HTMLElement[];
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(".story-track")[0], start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true }, onUpdate: draw });
    chapters.forEach((el, i) => {
      if (i) tl.fromTo(el, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.28, ease: "power2.out" }, i);
      if (i) tl.fromTo(el.querySelector("h3"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 -5% -20% -5%)", duration: 0.34, ease: "power1.inOut" }, i + 0.04);
      if (i < chapters.length - 1) tl.to(el, { autoAlpha: 0, y: -46, duration: 0.24, ease: "power2.in" }, i + 0.76);
    });
    tl.fromTo(q(".story-window"), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.4 }, 0.9).to(q(".story-window"), { autoAlpha: 0, duration: 0.3 }, 1.75)
      .to(s, { gap: 0.86, duration: 1 }, 0.4).to(s, { gap: 0.36, duration: 0.9, ease: "power1.inOut" }, 1.7).to(s, { gap: 0, duration: 0.6, ease: "power1.inOut" }, 2.75)
      .to(s, { heart: 1, duration: 0.8 }, 2.85)
      .to(q(".story-stage"), { backgroundColor: "#f6d9c9", duration: 1 }, 2.6)
      .to({}, { duration: 0.35 }, 3.65);
    return () => ro.disconnect();
  });

  return (
    <section ref={root} id="story" className={`story ${reduced ? "story-static" : ""}`} aria-labelledby="story-title">
      <LotusEdge color="#fff7ea" />
      <h2 id="story-title" className="sr-only">Our Story</h2>
      <div className="story-track">
        <div className="story-stage">
          <svg className="story-window left" viewBox="0 0 300 460" aria-hidden><path d={archPath(300, 460, 2)} fill="#e9b99d" /><path d={archPath(300, 460, 14)} fill="#f3d3bf" stroke="#b8862f" strokeWidth="1.500" /></svg>
          <svg className="story-window right" viewBox="0 0 300 460" aria-hidden><path d={archPath(300, 460, 2)} fill="#b9c6b3" /><path d={archPath(300, 460, 14)} fill="#d5decd" stroke="#b8862f" strokeWidth="1.500" /></svg>
          <canvas ref={canvas} className="story-canvas" aria-hidden />
          <div className="story-chapters">
            {wedding.story.map((c, i) => (
              <article key={c.title} className="story-chapter">
                <p className="story-no">{CH[i]}</p>
                <h3>{c.title}</h3>
                <p className="story-text"><Copy>{c.text}</Copy></p>
              </article>
            ))}
          </div>
          {reduced ? <Couple /> : (
            <>
              <div className="story-groom"><Character who="groom" mood={mood} /></div>
              <div className="story-bride"><Character who="bride" mood={mood} /></div>
            </>
          )}
          <Flourish className="story-floor" />
        </div>
      </div>
    </section>
  );
}
