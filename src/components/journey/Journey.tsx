"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gentle, writer, type FlightName } from "@/lib/scrollFilm";
import { archPath, calm, jumpTo, restingPlace, TRAVEL, travelTo } from "@/lib/journey";
import { gsap, onOpened, ScrollTrigger, stage } from "@/lib/motion";
import { section as here } from "@/lib/sections";
import { PetalAnimation, type Burst } from "../PetalAnimation";
import { Scenery, type SceneName } from "../palace/Room";
import { FilmStill } from "../ui/scroll-film";

/** A painted scene, or a still from one of the two films ("arrival:first"). */
type Backdrop = SceneName | `${FlightName}:${"first" | "last"}`;
type Stop = { el: HTMLElement; scene: Backdrop; out: Backdrop; through: boolean; pin: boolean; body: HTMLElement | null };
type Layer = { name: Backdrop; dark: boolean };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const MIX: Partial<Record<Backdrop, Burst>> = { haldi: "marigold", mehendi: "leaf", phera: "marigold", baraat: "marigold", reception: "gold", lake: "gold" };

function Picture({ name }: { name: Backdrop }) {
  const [film, still] = name.split(":");
  return still ? <FilmStill name={film as FlightName} still={still as "first"} /> : <Scenery name={name as SceneName} eager />;
}

/**
 * The whole website is one walk. This is the stage behind it: a single fixed picture that never scrolls away.
 * Where one section ends and the next begins, the next scene opens through a palace arch that grows with the
 * scroll until the guest has walked through it, while the scene they are leaving comes closer and slips past.
 */
/** A damaged link is no reason to lose the whole page. */
const plain = (s: string) => { try { return decodeURIComponent(s); } catch { return ""; } };

export function Journey({ children, first }: { children: ReactNode; first: Backdrop }) {
  const root = useRef<HTMLDivElement>(null), set = useRef<HTMLDivElement>(null), gate = useRef<HTMLImageElement>(null);
  const [layers, setLayers] = useState<Layer[]>([{ name: first, dark: false }]), [mix, setMix] = useState<Burst>("petals");
  const have = useRef(new Set<Backdrop>([first]));

  useEffect(() => {
    const box = set.current!, still = calm();
    const stops: Stop[] = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-scene]")).map((el) => ({ el, scene: el.dataset.scene as Backdrop, out: (el.dataset.out ?? el.dataset.scene) as Backdrop, through: el.hasAttribute("data-through"), pin: el.hasAttribute("data-pin"), body: el.querySelector<HTMLElement>(".room-body, [data-dissolve]") }));
    const dark = (s: Stop) => s.el.classList.contains("tone-dark");
    // the pictures React has put on the stage so far; none is ever taken away
    const pictures = new Map<string, HTMLElement>(), collect = () => { for (const l of box.querySelectorAll<HTMLElement>("[data-layer]")) pictures.set(l.dataset.layer!, l); }, layer = (n: Backdrop) => pictures.get(n), write = writer(); collect();
    const need = (list: Layer[]) => { const add = list.filter((l, n) => !have.current.has(l.name) && list.findIndex((x) => x.name === l.name) === n); if (add.length) { add.forEach((l) => have.current.add(l.name)); setLayers((old) => [...old, ...add]); } };
    let W = 0, H = 0, travelling = false, seen = "", mood = "", asked = -1, came = 0;

    /** Shows `base`, with `next` opened by t: 0 shut, 1 walked through. `drift` is the slow approach inside a section. */
    const show = (base: Backdrop, next: Backdrop | null, t: number, drift: number) => {
      came = drift;
      const key = `${base}|${next}|${t.toFixed(4)}|${drift.toFixed(3)}|${have.current.size}|${W}x${H}`; if (key === seen && layer(base)) return; seen = key;
      const b = layer(base), n = next && next !== base && t > 0 ? layer(next) : null, open = clamp(t);
      for (const l of pictures.values()) if (l !== b && l !== n) write(l, "visibility", "hidden");
      const put = (l: HTMLElement, z: string, opacity: string, clip: string, size: number, dim: string) => { write(l, "visibility", "visible"); write(l, "z-index", z); write(l, "opacity", opacity); write(l, "clip-path", clip); write(l.firstElementChild as HTMLElement, "transform", still ? "none" : `scale(${size.toFixed(4)})`); write(l.lastElementChild as HTMLElement, "opacity", dim); };
      if (b) put(b, "1", "1", "none", 1 + 0.05 * drift + (n ? 0.34 * open * open : 0), "0"); // and never still dimmed from a doorway that was passed in one flick
      if (!n) { write(gate.current, "visibility", "hidden"); return; }
      if (still) { write(gate.current, "visibility", "hidden"); put(n, "2", open > 0.5 ? "1" : "0", "none", 1, "0"); return; }
      // It appears as a doorway at the far end of the room and is walked through at an even pace.
      const e = 0.2 + 0.8 * Math.pow(open, 1.7), near = gentle(open / 0.14).toFixed(3), floor = H * (0.8 + 0.42 * e), full = Math.max(W * 1.06, (floor / 0.975) * 1.04), w = Math.max(2, full * e), d = archPath(W / 2, floor, w * 1.012, w * 1.561), done = open >= 1;
      put(n, "2", near, done ? "none" : `path("${d}")`, 1 + 0.2 * (1 - open) * (1 - open), (0.75 * (1 - gentle(open))).toFixed(3)); // both come to rest, so nothing stops short when the room takes over
      // the carved doorway itself: its picture is 4 half-openings wide and 4.7 high, and stands on the floor line
      const u = w / 2, g = gate.current; write(g, "visibility", done ? "hidden" : "visible"); write(g, "opacity", near); write(g, "transform", `translate3d(${(W / 2 - 2 * u).toFixed(2)}px,${(floor - 4.64 * u).toFixed(2)}px,0) scale(${((4 * u) / 1200).toFixed(5)})`);
    };

    const update = () => {
      if (!stops.length || !set.current) return;
      // the stage's own height, not innerHeight: that one jumps whenever a phone's address bar slides away, and every doorway would jump with it
      H = box.clientHeight; W = box.clientWidth; const view = H, tops = stops.map((s) => s.el.getBoundingClientRect());
      let i = 0; tops.forEach((r, k) => { if (r.top < view) i = k; });
      const s = stops[i], r = tops[i], before = stops[i - 1], after = stops[i + 1];
      if (!still) stops.forEach((x, k) => { if (x.pin) x.el.classList.toggle("is-pinned", tops[k].top <= 1 && tops[k].bottom > (x.body ? view * 0.45 : view - 1)); });
      const t = before ? clamp((view - r.top) / (view * 0.9)) : 1;
      // the guest's place in the menu
      let k = 0; tops.forEach((q, n) => { if (q.top < view * 0.45) k = n; }); here.set(stops[k].el.dataset.nav ?? "");
      if (travelling) return;
      if (i !== asked) { asked = i; need([s, before, after, stops[i + 2]].filter(Boolean).flatMap((x) => [{ name: x.scene, dark: dark(x) }, { name: x.out, dark: dark(x) }])); }
      const deep = !still && r.top < -view * 0.5, self = s.through && deep && after ? after.scene : deep ? s.out : s.scene;
      const drift = clamp(-r.top / Math.max(1, r.height - view));
      if (t >= 1 || !before || (before.through && !still)) show(self, null, 0, s.pin ? 0 : drift); else show(before.out, s.scene, t, before.pin ? 0 : 1);
      // words dissolve as their room is left behind
      // (the ceremonies' stage never moves, so it also has to fade in as its first room opens)
      stops.forEach((x, n) => { if (!x.body) return; const o = still ? (x.pin && !(tops[n].top < view * 0.5 && tops[n].bottom > view * 0.5) ? 0 : 1) : n === i - 1 ? 1 - gentle((t - 0.12) / 0.42) : x.pin ? (n === i ? gentle((t - 0.6) / 0.38) : 0) : 1; write(x.body, "opacity", o === 1 ? "" : o.toFixed(3)); });
      const m = MIX[t > 0.5 ? self : before?.out ?? self] ?? "petals"; if (m !== mood) { mood = m; setMix(m); }
    };
    let raf = 0; const soon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);
    const grown = new ResizeObserver(() => { soon(); clearTimeout(late); late = window.setTimeout(() => ScrollTrigger.refresh(), 250); }); let late = 0; grown.observe(root.current!);
    const fresh = new MutationObserver(() => { collect(); seen = ""; soon(); }); fresh.observe(box, { childList: true });
    update();

    // ── the menu, and every link to a place on this page ──
    const travel = (e: Event) => {
      const { el, land } = (e as CustomEvent).detail as { el: HTMLElement; land: () => void }; if (travelling) return;
      const to = stops.find((s) => s.el === el || s.el.contains(el)); if (!to) return;
      const room = el.dataset.backdrop as Backdrop | undefined, scene = room ?? to.scene, y = restingPlace(el);
      if (Math.abs(y - scrollY) < innerHeight * 1.2 && stage.lenis) { stage.lenis.scrollTo(y, { duration: 1.1, easing: gentle }); land(); return; } // next door: simply walk
      travelling = true; need([{ name: scene, dark: dark(to) }]); stage.lenis?.stop(); root.current!.classList.add("travelling");
      const now = stops.findLast((s) => s.el.getBoundingClientRect().top < innerHeight * 0.5) ?? stops[0], from = now.pin && now.el.getBoundingClientRect().top < -innerHeight * 0.5 ? (now.through ? now.scene : now.out) : now.scene, open = { t: 0 };
      const close = came; // they leave from exactly as near as they had come
      const go = () => {
        const base: Backdrop = from === scene ? (scene === "hall" ? "court" : "hall") : from; if (base !== from) need([{ name: base, dark: false }]);
        gsap.to(open, { t: 1, duration: 0.95, delay: 0, ease: "power1.inOut", onUpdate: () => show(from, scene === from ? null : scene, open.t, close), onComplete: () => {
          jumpTo(restingPlace(el)); ScrollTrigger.update(); travelling = false; seen = ""; update();
          requestAnimationFrame(() => { root.current?.classList.remove("travelling"); stage.lenis?.start(); land(); });
        } });
      };
      // the next scene should be painted before its arch opens, but nobody waits longer than a second for it
      const t0 = performance.now(), wait = () => { const img = layer(scene)?.querySelector("img"); if ((img?.complete && img.naturalWidth) || performance.now() - t0 > 1000) go(); else setTimeout(wait, 50); }; wait();
    };
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']"); if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href); if (url.origin !== location.origin || url.pathname !== location.pathname || a.classList.contains("skip")) return;
      if (travelTo(plain(url.hash.slice(1)))) e.preventDefault();
    };
    addEventListener(TRAVEL, travel); addEventListener("click", click);
    // Opened from a link to one section: start past its arch, not in the middle of it.
    const id = plain(location.hash.slice(1)), target = id ? document.getElementById(id) : null;
    const arrive = target ? setTimeout(() => { jumpTo(restingPlace(target)); update(); }, 120) : 0;
    const off = onOpened(soon);
    return () => { off(); clearTimeout(arrive); clearTimeout(late); cancelAnimationFrame(raf); grown.disconnect(); fresh.disconnect(); removeEventListener("scroll", soon); removeEventListener("resize", soon); removeEventListener(TRAVEL, travel); removeEventListener("click", click); };
  }, []);

  return (
    <div ref={root} className="journey">
      <div ref={set} className="journey-stage" aria-hidden>
        {layers.map((l, i) => <div key={l.name} data-layer={l.name} className={`js-layer ${l.dark ? "js-dark" : ""}`} style={{ visibility: i ? "hidden" : "visible" }}><Picture name={l.name} /><div className="js-veil" /><i className="js-dim" /></div>)}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={gate} className="js-gate" fetchPriority="low" src="/assets/palace/portal.webp" alt="" width={1200} height={1410} decoding="async" draggable={false} style={{ visibility: "hidden" }} />
        <PetalAnimation petals={16} dust={26} mix={mix} />
      </div>
      {children}
    </div>
  );
}
