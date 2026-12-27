"use client";
import { useEffect, useRef } from "react";
import { bow, cloth, DYES, leaves, seen, silk, swingCloth, type Held } from "@/lib/figure/knot";
import { PAD, rigOf, type Who } from "@/lib/looks";
import { gsap } from "@/lib/motion";
import { inside, type Tie } from "@/lib/puppet";
import { placed } from "@/lib/stroll";

const tie = (side: number): Tie => ({ ahead: 1, side, u: 0, v: 0, x: 0, y: 0, z: 0, near: false, heading: 0, spot: { x: 0, z: 0 }, eye: { far: 30, tilt: 0.1 }, fresh: false });
const ORDER = ["groom", "bride"] as const, clamp = (n: number) => Math.max(0, Math.min(1, n)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/**
 * The gathbandhan. Lies between the two of them in their .couple box: one canvas for his half and one for hers, so each
 * can pass in front of one of them and behind the other while they walk around the fire.
 */
export function Gathbandhan() {
  const his = useRef<HTMLCanvasElement>(null), hers = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = [his.current!, hers.current!], pair = cv[0].parentElement as HTMLElement, c = cloth(), longer = { v: 0 }, still = matchMedia("(prefers-reduced-motion: reduce)").matches; let last = 0, done = "", late = false, alive = false;
    const step = () => {
      const box = ORDER.map((w) => pair.querySelector<HTMLElement>(`.couple-${w}`)), pup = box.map(inside); if (!box[0] || !box[1]) return;
      const now = performance.now(), dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016), look = pair.dataset.look as "phera" | "phera-sit", W = pair.offsetWidth, H = pair.offsetHeight; if (!W || !H) return;
      const shown = pup.some((p) => p?.visible) || still; if (!shown) { last = 0; return; }
      const rigs = ORDER.map((w) => rigOf(look, w)), u = (box[0].offsetHeight / rigs[0].h) * 100, slot = box.map((b, i) => b!.offsetLeft + b!.offsetWidth * (-(rigs[i].x * 100) / rigs[i].w)), floor = box.map((b, i) => b!.offsetTop + b!.offsetHeight * (1 + (rigs[i].y * 100) / rigs[i].h)), mid = (slot[0] + slot[1]) / 2, base = (floor[0] + floor[1]) / 2;
      const T = pup.map((p, i) => (p && !still ? (p.tie ??= tie(slot[1 - i] > slot[i] ? 1 : -1)) : null)), living = T.every((t) => t?.fresh) && pup.every((p) => p?.drawn);
      if (living && !late) { late = true; gsap.ticker.remove(step); gsap.ticker.add(step); return; } // always after the figures: cloth and shoulder belong to the same moment
      const key = `${W}|${H}|${look}|${slot[0] < slot[1]}`; if (!living && done === key) return; done = living ? "" : key;
      const world = ORDER.map((w, i): Held => { const t = living ? T[i]! : null, a = t ? [t.x, t.y, t.z] : leaves(w, null, rigs[i].seated ? 2.56 : 0, 1, slot[1 - i] > slot[i] ? 1 : -1); return { x: (slot[i] - mid) / u + a[0], y: a[1], z: a[2] }; });
      if (living) ORDER.forEach((_, i) => { const me = T[i]!, o = T[1 - i]!, dx = slot[1 - i] / u + o.spot.x - slot[i] / u - me.spot.x, dz = o.spot.z - me.spot.z, l = Math.hypot(dx, dz) || 1, want = soft(-0.62, -0.08, (dx * Math.sin(me.heading) + dz * Math.cos(me.heading)) / l), side = Math.max(-1, Math.min(1, ((dx * Math.cos(me.heading) - dz * Math.sin(me.heading)) / l) * 2.2)); me.ahead += (want - me.ahead) * (1 - Math.exp(-dt * 5)); me.side += (side - me.side) * (1 - Math.exp(-dt * 4)); });
      { const X = ORDER.map((_, i) => (slot[i] - mid) / u + (living ? T[i]!.spot.x : 0)), Z = ORDER.map((_, i) => (living ? T[i]!.spot.z : 0)), dx = X[1] - X[0], dz = Z[1] - Z[0], l = Math.hypot(dx, dz) || 1, off = (i: number) => ((world[i].x - X[i]) * dx + (world[i].z - Z[i]) * dz) / l, want = Math.max(-0.26, Math.min(0.26, (-off(0) - off(1)) * 0.17)); longer.v += (want - longer.v) * (living ? 1 - Math.exp(-dt * 4) : 1); }
      if (living && alive && last) swingCloth(c, world[0], world[1], dt, longer.v); else { alive = living; // it already hangs at rest when it is first seen, and when the living figures take over
        c.ready = false; swingCloth(c, world[0], world[1], 0.016, longer.v); for (let k = 0; k < 60; k++) swingCloth(c, world[0], world[1], 0.03, longer.v); } last = now;
      // where the drawn shoulders really are on the page, so that cloth and body never part
      const eye = living ? T[0]!.eye : { far: 30, tilt: 0.1 }, end = ORDER.map((_, i): [number, number] => {
        const s = Math.sin(eye.tilt), k = Math.cos(eye.tilt), q = world[i], f = eye.far / (eye.far - s * q.y - k * q.z), X = q.x * f, Y = (k * q.y - s * q.z) * f; if (!living) return [0, 0];
        const r = rigs[i], b = box[i]!, at = placed(b), cw = b.offsetWidth * (1 + (2 * PAD.side) / r.w), ch = b.offsetHeight * (1 + (PAD.top + PAD.foot) / r.h), lx = -b.offsetWidth * (PAD.side / r.w) + T[i]!.u * cw, ly = -b.offsetHeight * (PAD.top / r.h) + T[i]!.v * ch, ox = slot[i] - b.offsetLeft, oy = floor[i] - b.offsetTop;
        return [(b.offsetLeft + ox + (lx - ox) * at.k + at.x - mid) / u - X, (base - (b.offsetTop + oy + (ly - oy) * at.k + at.y)) / u - Y]; });
      const S = seen(c, eye, end[0], end[1]), z = box.map((b) => +b!.style.zIndex || 0), near = ORDER.map((_, i) => living && T[i]!.near), at = z.map((v, i) => (living && !near[i] ? (v || 0) - 1 : (v || 0) + 1)), top = at[1] >= at[0] ? 1 : 0;
      const dpr = Math.min(2, devicePixelRatio || 1), ox = W * 0.16, oy = 0, w = Math.round((W + 2 * ox) * dpr), h = Math.round(H * 1.06 * dpr), px = (q: number[]) => [mid + ox + q[0] * u, base + oy - q[1] * u];
      cv.forEach((el, i) => { if (el.width !== w || el.height !== h) { el.width = w; el.height = h; el.style.width = `${w / dpr}px`; el.style.height = `${h / dpr}px`; el.style.left = `${-ox}px`; } if (el.style.zIndex !== String(at[i])) el.style.zIndex = String(at[i]); });
      ORDER.forEach((who, i) => {
        const g = cv[i].getContext("2d")!; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); const fine = u > 34 ? 4 : 3, len = who === "groom" ? S.his : S.hers;
        silk(g, len.map(px), (t) => u * (0.31 - 0.17 * t ** 1.5), DYES[who], { folds: 2, seed: i * 1.9 + 0.4, fine, over: u * 0.16 });
        if (i !== top) return; const [kx, ky] = px(S.knot);
        ([1, 0] as const).forEach((t) => silk(g, S.tails[t].map(px), (q) => u * (0.1 + 0.2 * q ** 0.8), DYES[ORDER[t]], { folds: 2, seed: 2.2 + t, fine: 3, fringe: u * 0.16 }));
        const a = px(S.his[S.his.length - 2]), b = px(S.hers[S.hers.length - 2]); bow(g, kx, ky, u * 0.36, Math.max(-0.7, Math.min(0.7, Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0]) + 0.01) * 0.6 * Math.sign(b[0] - a[0] || 1))));
      });
    };
    gsap.ticker.add(step); return () => { gsap.ticker.remove(step); for (const w of ORDER as readonly Who[]) { const p = inside(pair.querySelector(`.couple-${w}`)); if (p) p.tie = null; } };
  }, []);
  return <><canvas ref={his} className="knot" aria-hidden /><canvas ref={hers} className="knot" aria-hidden /></>;
}
