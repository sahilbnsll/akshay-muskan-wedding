import { beat } from "./lite";
/**
 * Garlands that hang like garlands. Each string is a real rope of flowers: it has weight, it swings when the page moves, sways in the
 * breeze and gives way to a finger or a mouse. The flowers are pictures of modelled blooms (scripts/palace/flowers.glsl), each seen from
 * one of eight sides, threaded so that every one rests on the next.
 */
export type Bloom = "marigold" | "gold" | "ivory" | "rose" | "blush" | "coral" | "jasmine" | "leaf" | "pom-pink" | "pom-teal" | "pom-violet" | "pom-sun" | "pearl";
export type Tip = "leaf" | "bell" | "tassel" | "drop" | "none";
const ROW: Record<Exclude<Bloom, "pearl">, number> = { marigold: 0, gold: 1, ivory: 2, rose: 3, blush: 4, coral: 5, jasmine: 6, leaf: 7, "pom-pink": 8, "pom-teal": 9, "pom-violet": 10, "pom-sun": 1 };
const TRINKET = 11, SIDES = 8, ROWS = 12, PER = 1.25; // a flower fills 1/1.25 of its cell
/** One string. Points and sizes are in pixels of the box it hangs in; without `b` its lower end is free. */
export type Rope = { a: [number, number]; b?: [number, number]; len: number; d: number; of: Bloom[]; tip?: Tip; /** A leaf (or a fan of them) behind every nth flower. */ leaves?: number; /** How closely the flowers are pushed together, .4 to 1 */ pack?: number; /** A larger bloom where it is tied. */ knot?: Bloom };
/** A flower that stays where it is pinned. */
export type Pin = { k: Bloom; x: number; y: number; d: number; r?: number; view?: number };

// ── the pictures, shared by every garland ──
let sheet: Promise<ImageBitmap> | null = null; const sized = new Map<number, HTMLCanvasElement>();
export const loadFlowers = () => (sheet ??= fetch("/assets/decor/flowers.webp", { priority: "high" }).then((r) => { if (!r.ok) throw r.status; return r.blob(); }).then((b) => createImageBitmap(b)).then((im) => { STEPS.forEach((s, i) => setTimeout(() => cells(im, s), 400 + i * 160)); setTimeout(() => practise(im), 2200); return im; }).catch((e) => { sheet = null; throw e; }));
/** The sheet with cells of about `px` pixels, so the flowers are never shrunk while they move. */
function cells(im: ImageBitmap, px: number) {
  const full = im.width / SIDES, s = Math.min(full, STEPS.find((n) => n >= px * 0.94) ?? full); let c = sized.get(s); if (c) return { c, s };
  c = document.createElement("canvas"); c.width = s * SIDES; c.height = s * ROWS; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, c.width, c.height); sized.set(s, c); return { c, s };
}
let shade: HTMLCanvasElement | null = null;
const shadow = () => { if (shade) return shade; shade = document.createElement("canvas"); shade.width = shade.height = 64; const g = shade.getContext("2d")!, r = g.createRadialGradient(32, 32, 6, 32, 32, 32); r.addColorStop(0, "rgba(38,6,10,.62)"); r.addColorStop(0.55, "rgba(38,6,10,.34)"); r.addColorStop(1, "rgba(38,6,10,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return shade; };
const STEPS = [16, 20, 25, 32, 40, 50, 63, 80, 100, 128];
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

type P = { x: number; y: number; ox: number; oy: number; w: number };
type Bead = { i: number; f: number; k: Bloom; d: number; v: number; r: number };
type Leaf = { i: number; th: number; om: number; at: number; s: number; v: number; d: number };
type String_ = { rope: Rope; p: P[]; seg: number; beads: Bead[]; leaves: Leaf[]; seed: number; /** From the lowest flower up, so each one lies over the next and shades it. */ order: number[] };

/** One flower, one leaf and one shadow drawn where nobody sees them, so the first real garland is not the one that has to wait for the graphics card. */
function practise(im: ImageBitmap) {
  const c = document.createElement("canvas"); c.width = c.height = 320; const g = c.getContext("2d")!; const [bloom] = Object.keys(ROW) as (Bloom | Tip)[];
  stamp(g, im, bloom, 0, 90, 90, 80, 0.4, 1); stamp(g, im, bloom, 2, 200, 120, 80, -0.8, 1.5, 0.2); g.globalAlpha = 0.6; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(shadow(), 40, 200, 90, 90); g.globalAlpha = 1; g.strokeStyle = "#6b4a1e"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(10, 10); g.quadraticCurveTo(160, 220, 310, 30); g.stroke();
  createImageBitmap(c).then((b) => b.close(), () => {});
}
/** One picture of a flower, drawn round its middle (a leaf round its stalk). */
function stamp(g: CanvasRenderingContext2D, im: ImageBitmap, k: Bloom | Tip, view: number, x: number, y: number, d: number, r: number, dpr: number, dark = 0) {
  const w = d * PER, { c, s } = cells(im, w * dpr); let col = view % SIDES, row: number, up = 0.5;
  if (k === "pearl") { row = TRINKET; col = 3; } else if (k === "bell") { row = TRINKET; col = 0; up = 0.16; } else if (k === "tassel") { row = TRINKET; col = 1 + (view % 2); up = 0.12; } else if (k === "drop") { row = TRINKET; col = 5; up = 0.14; } else if (k === "leaf") { row = ROW.leaf; up = 0.08; } else row = ROW[k as keyof typeof ROW] ?? 0;
  const cos = Math.cos(r) * dpr, sin = Math.sin(r) * dpr; g.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr); if (dark) g.filter = `brightness(${1 - dark})`; g.drawImage(c, col * s, row * s, s, s, -w / 2, -w * up, w, w); if (dark) g.filter = "none";
}

// ── one clock for all of them ──
const live = new Set<Hung>(); let raf = 0, last = 0, page = 0, wasY = 0, pull = 0, speed = 0; const hand = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 };
const feel = (e: PointerEvent) => { const t = e.timeStamp, dt = Math.max(8, t - hand.t); if (dt < 120) { hand.vx = ((e.clientX - hand.x) / dt) * 1000; hand.vy = ((e.clientY - hand.y) / dt) * 1000; } hand.x = e.clientX; hand.y = e.clientY; hand.t = t; };
const moved = () => { page = scrollY; };
function clock(now: number) {
  raf = requestAnimationFrame(clock); const gap = now - last; if (gap < beat(7)) return; last = now; const dt = Math.min(0.05, gap / 1000), v = (page - wasY) / Math.max(dt, 0.008); wasY = page;
  pull = Math.max(-2600, Math.min(2600, (v - speed) / Math.max(dt, 0.008) * 0.05)); speed = v; if (now - hand.t > 90) { hand.vx *= 0.8; hand.vy *= 0.8; }
  for (const h of live) h.step(dt, now / 1000);
}
const wake = (h: Hung) => { if (!live.size) { last = performance.now(); wasY = page = scrollY; speed = 0; raf = requestAnimationFrame(clock); addEventListener("pointermove", feel, { passive: true }); addEventListener("scroll", moved, { passive: true }); } live.add(h); };
const rest = (h: Hung) => { if (live.delete(h) && !live.size) { cancelAnimationFrame(raf); removeEventListener("pointermove", feel); removeEventListener("scroll", moved); } };
type Hung = { step: (dt: number, t: number) => void };

const H = 1 / 60, G = 1500;
export type HangOptions = { /** Lays the strings out for a box of this size. */ ropes: (w: number, h: number) => Rope[]; pins?: (w: number, h: number) => Pin[]; /** Room for flowers that reach outside the box. */ room?: number; still?: boolean; /** The box is shown mirrored. */ mirror?: boolean; onDrawn?: () => void };

/** Hangs garlands on a canvas laid over `box`. Returns how to run, pause and take them down. */
export function hang(canvas: HTMLCanvasElement, box: HTMLElement, o: HangOptions) {
  const g = canvas.getContext("2d")!, room = o.room ?? 40; let w = 0, h = 0, dpr = 1, im: ImageBitmap | null = null, strings: String_[] = [], pins: Pin[] = [], debt = 0, gone = false, on = false, idle = 0, odd = false, tick = 0, seen = true, back: HTMLCanvasElement | null = null;
  const lay = () => {
    w = box.clientWidth; h = box.clientHeight; if (!w) return false; dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round((w + room * 2) * dpr); canvas.height = Math.round((h + room * 2) * dpr); Object.assign(canvas.style, { position: "absolute", left: `${-room}px`, top: `${-room}px`, width: `${w + room * 2}px`, height: `${h + room * 2}px`, maxWidth: "none", pointerEvents: "none" });
    pins = o.pins?.(w, h) ?? []; back = null;
    strings = o.ropes(w, h).map((rope, n) => {
      const pack = rope.pack ?? 0.56, seed = n * 17 + rope.of.length, count = Math.max(2, Math.round(rope.len / (rope.d * pack))), N = Math.max(4, Math.min(26, Math.round(count * 0.8))), seg = rope.len / (N - 1), [ax, ay] = rope.a, p: P[] = [];
      for (let i = 0; i < N; i++) { const t = i / (N - 1), sag = rope.b ? Math.sqrt(Math.max(0, rope.len ** 2 - Math.hypot(rope.b[0] - ax, rope.b[1] - ay) ** 2)) * 0.43 * 4 * t * (1 - t) : 0, x = rope.b ? ax + (rope.b[0] - ax) * t : ax, y = rope.b ? ay + (rope.b[1] - ay) * t + sag : ay + rope.len * t; p.push({ x, y, ox: x, oy: y, w: i === 0 || (rope.b && i === N - 1) ? 0 : 1 }); }
      const beads: Bead[] = [], leaves: Leaf[] = []; for (let j = 0; j < count; j++) { const at = (j / (count - 1)) * (N - 1), i = Math.min(N - 2, Math.floor(at)), k = rope.of[j % rope.of.length], q = hash(seed + j * 3.1); if (k === "leaf") { for (const s of [-1, 1]) leaves.push({ i, th: s * 0.9, om: 0, at: s * 0.9, s: 1, v: (j * 3 + (s > 0 ? 1 : 0)) % SIDES, d: rope.d * 1.5 }); continue; } beads.push({ i, f: at - i, k, d: rope.d * (k === "pearl" ? (j % 6 === 5 ? 1 : 0.55) : k === "jasmine" ? 1.02 : 0.95 + 0.14 * q), v: Math.floor(hash(seed + j * 7.7) * SIDES), r: (hash(seed + j * 5.3) - 0.5) * 0.9 }); if (rope.leaves && j % rope.leaves === Math.floor(rope.leaves / 2)) { const a = (hash(seed + j) - 0.5) * 0.34; leaves.push({ i, th: a, om: 0, at: a, s: 1, v: Math.floor(q * SIDES), d: rope.d * (1.75 + 0.35 * q) }); } }
      const order = rope.b ? beads.map((_, i, a) => (i % 2 ? a.length - 1 - (i >> 1) : i >> 1)).reverse() : beads.map((_, i, a) => a.length - 1 - i);
      return { rope, p, seg, beads, leaves, seed, order };
    });
    for (let i = 0; i < 150; i++) move(H, 0, 0.9); return true;
  };
  /** One small step of time for every string. */
  const move = (dt: number, t: number, keep = 0.991) => {
    // where the canvas is matters only while a hand is passing by
    const r = on && t && Math.abs(hand.vx) + Math.abs(hand.vy) > 1 ? canvas.getBoundingClientRect() : null, k = r && r.width ? (w + room * 2) / r.width : 1, hx = r ? (o.mirror ? r.right - hand.x : hand.x - r.left) * k - room : -1e4, hy = r ? (hand.y - r.top) * k - room : -1e4, reach = Math.min(70, 34 + w * 0.03);
    for (const s of strings) {
      const air = t ? 58 * Math.sin(t * 0.83 + s.seed) + 34 * Math.sin(t * 1.9 + s.seed * 2.3) : 0, last = s.p.length - 1;
      for (let i = 0; i <= last; i++) { const p = s.p[i]; if (!p.w) continue; const vx = (p.x - p.ox) * keep, vy = (p.y - p.oy) * keep; p.ox = p.x; p.oy = p.y; let ax = air * (0.5 + 0.5 * Math.sin(p.x * 0.013 + t * 0.6)), ay = G; if (t) { ay -= pull * 0.55; ax += pull * 0.16 * Math.sin(s.seed * 1.7 + p.x * 0.004); const dx = p.x - hx, dy = p.y - hy, q = dx * dx + dy * dy; if (q < reach * reach) { const f = 1 - Math.sqrt(q) / reach; ax += Math.max(-9000, Math.min(9000, hand.vx * 5 * f)) * (o.mirror ? -1 : 1); ay += Math.max(-5000, Math.min(5000, hand.vy * 2 * f)); } } p.x += vx + ax * dt * dt; p.y += vy + ay * dt * dt; }
      for (let n = 0; n < 9; n++) for (let i = 0; i < last; i++) { const a = s.p[i], b = s.p[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-3, e = (l - s.seg) / l / ((a.w + b.w) || 1); a.x += dx * e * a.w; a.y += dy * e * a.w; b.x -= dx * e * b.w; b.y -= dy * e * b.w; }
      for (const f of s.leaves) { const p = s.p[f.i], ax = (p.x - p.ox) / dt; f.om += (-(f.th - f.at) * 62 - f.om * 2.6 - ax * 0.35 + (t ? air * 0.02 * Math.sin(t * 2.2 + f.i) : 0)) * dt; f.th += f.om * dt; }
    }
  };
  const spot = (s: String_, b: { i: number; f: number }) => { const a = s.p[b.i], c = s.p[b.i + 1] ?? a; return { x: a.x + (c.x - a.x) * b.f + room, y: a.y + (c.y - a.y) * b.f + room, r: Math.atan2(c.y - a.y, c.x - a.x) }; };
  const draw = () => {
    if (!im) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); const sh = shadow();
    const under = (x: number, y: number, d: number, a = 1) => { g.globalAlpha = a; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(sh, x - d * 0.60, y - d * 0.50, d * 1.36, d * 1.36); g.globalAlpha = 1; };
    if (pins.length) { // pinned flowers never move, so they are drawn once and kept
      if (!back) { back = document.createElement("canvas"); back.width = canvas.width; back.height = canvas.height; const b = back.getContext("2d")!; pins.forEach((p, i) => { const v = p.view ?? Math.floor(hash(i * 3.3 + p.d) * 6), r = p.r ?? (hash(i * 9.1) - 0.5) * 1.2; if (p.k !== "leaf") { b.setTransform(dpr, 0, 0, dpr, 0, 0); b.drawImage(sh, p.x + room - p.d * 0.62, p.y + room - p.d * 0.50, p.d * 1.42, p.d * 1.42); } stamp(b, im!, p.k, v, p.x + room, p.y + room, p.d, r, dpr); }); }
      g.drawImage(back, 0, 0);
    }
    for (const s of strings) {
      const { rope, p } = s; for (const f of s.leaves) { const a = p[f.i]; stamp(g, im, "leaf", f.v, a.x + room, a.y + room, f.d, f.th, dpr); }
      if (!rope.b && rope.tip && rope.tip !== "none") { const n = p.length - 1, e = p[n], q = p[n - 1], r = Math.atan2(e.y - q.y, e.x - q.x) - Math.PI / 2, x = e.x + room, y = e.y + room; if (rope.tip === "leaf") for (const a of [-0.62, 0.62, 0]) stamp(g, im, "leaf", 1 + Math.round(a * 3 + 3), x, y, rope.d * 1.9, r + a, dpr); else stamp(g, im, rope.tip, s.seed, x, y + rope.d * 0.25, rope.d * 2.1, r, dpr); }
      for (const i of s.order) { const b = s.beads[i], q = spot(s, b); under(q.x, q.y, b.d, 0.9); stamp(g, im, b.k, b.v, q.x, q.y, b.d, b.r + (rope.b ? q.r : q.r - Math.PI / 2) * 0.9, dpr); }
      if (rope.knot) for (const [x, y] of rope.b ? [rope.a, rope.b] : [rope.a]) { under(x + room, y + room, rope.d * 1.5); stamp(g, im, rope.knot, s.seed % 3, x + room, y + room, rope.d * 1.5, 0, dpr); }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  };
  /** The garland fades in when it has been drawn for the first time, also when its box only got a size later. */
  let told = false; const shown = () => { if (!told) { told = true; o.onDrawn?.(); } };
  const me: Hung = { step: (dt, t) => {
    if (tick++ % 10 === 0) seen = canvas.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? true; if (!seen) return; // a ceremony that is not on stage costs nothing
    debt = Math.min(debt + dt, 0.05); let n = 0, stir = 0; while (debt >= H && n++ < 3) { move(H, t); debt -= H; } if (!n) return;
    for (const s of strings) for (const p of s.p) stir = Math.max(stir, Math.abs(p.x - p.ox) + Math.abs(p.y - p.oy)); idle = stir < 0.16 ? Math.min(60, idle + 1) : 0; odd = !odd; if (idle >= 60 && odd) return; draw(); // in still air every second picture is enough
  } };
  loadFlowers().then((i) => { if (gone) return; im = i; if (lay()) { draw(); shown(); } if (on && !o.still && strings.length) wake(me); }, () => {});
  return {
    run: (yes: boolean) => { on = yes; if (yes && im && !o.still && strings.length) wake(me); else rest(me); },
    size: () => { if (im && box.clientWidth && (box.clientWidth !== w || Math.abs(box.clientHeight - h) > 1)) { if (lay()) { draw(); shown(); } } },
    end: () => { gone = true; rest(me); },
  };
}
