"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronDown } from "lucide-react";
import { flushSync } from "react-dom";
import { wedding } from "@/config/wedding";
import { leaderOf, vows, weddingEvents, type WeddingEvent } from "@/config/weddingEvents";
import { BEAT } from "@/lib/beat";
import { playDhol } from "@/lib/dhol";
import { archPath } from "@/lib/journey";
import { imageOf, rigOf, UNIT, type Look, type Who } from "@/lib/looks";
import { gsap, ScrollTrigger, stage, useIsoLayoutEffect } from "@/lib/motion";
import { inside, lead, ready, type Mood } from "@/lib/puppet";
import { circle, pass } from "@/lib/figure/gait";
import { around, through, unitOf } from "@/lib/stroll";
import { Backdrop } from "../celebrations/Backdrop";
import { BoardFacts, BoardFrame } from "../celebrations/Board";
import { CeremonyBar } from "../celebrations/CeremonyBar";
import { CeremonyCard } from "../celebrations/CeremonyCard";
import { ArchFlowers, ArchSide, FloraDefs, Strings } from "../celebrations/Flora";
import { Heap } from "../celebrations/Heaps";
import { Silk } from "../celebrations/Silk";
import { WORLDS } from "../celebrations/worlds";
import { Character, preloadLook } from "../characters/Character";
import { CharacterScene } from "../characters/WeddingCharacters";
import { PetalAnimation, shower, type Burst } from "../PetalAnimation";
import { Heading, PalaceButton } from "../palace/pieces";
import { Gathbandhan } from "../palace/Gathbandhan";
import { writer } from "@/lib/scrollFilm";
import { PAINT_SECONDS } from "@/lib/figure/mehendi";
import { SacredFire } from "../palace/SacredFire";
import { Scenery, fetchRooms } from "../palace/Room";
import { onScreen } from "@/lib/onScreen";
import { first } from "@/lib/line";

/** Who stands behind the two of them and claps along: always one from each family. */
const GUESTS: Record<WeddingEvent["id"], [[Look, Who], [Look, Who]]> = { lagan: [["pawan", "groom"], ["anil", "groom"]], bhaat: [["nirmal", "bride"], ["ashu", "bride"]], haldi: [["sahil", "groom"], ["vishal", "groom"]], mehendi: [["komal", "bride"], ["prachi", "bride"]], phera: [["anil", "groom"], ["pawan", "groom"]], baraat: [["sahil", "groom"], ["saurabh", "groom"]], reception: [["avdesh", "groom"], ["apoorva", "bride"]] };
/** Four beats of the dhol, in milliseconds: they dance for whole bars. */
const BAR = BEAT * 4000;

const EV = weddingEvents, N = EV.length;
/** On wide screens the picture moves aside and closer while the details are read. */
const ZOOM = 1.24, SHIFT = 0.115;
/** The walk to the next room, in screens above the top of its ceremony: it begins at OPEN and is over at DONE. */
const OPEN = 1.12, DONE = 0.05;
/** Where the details card lets go, in screens before that walk begins, and how long the picture takes to settle again. */
const CARD = 0.2, SETTLE = 0.42;
/** How small they are when they reach the doorway, and how far down the picture its threshold lies. */
const FAR = 0.58, SILL = 0.8;
const ORDER = ["groom", "bride"] as const, NAMES = { groom: wedding.couple.groom.name, bride: wedding.couple.bride.name };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** How far below the top of its ceremony the details card rests. Not offsetTop: that includes the distance the
 *  sticky card has already travelled, so it changes with the scroll position. */
const restOf = (article: Element) => parseFloat(getComputedStyle(article, "::before").height) || 0;
/** They sit for the turmeric, the henna and the sacred fire once the details are read, and stand and move the rest of the time. */
/** The still pictures of the outfits: how many of the two have arrived. */
const stills = new Map<Look, number>(), pictured = (l: Look) => (stills.get(l) ?? 0) >= 2;
const stock = (l: Look, now: boolean) => { if (stills.has(l)) return; stills.set(l, 0); for (const w of ["groom", "bride"] as const) { const im = new Image(), free = first(); im.fetchPriority = now ? "high" : "low"; im.onload = () => { free(); stills.set(l, (stills.get(l) ?? 0) + 1); }; im.onerror = () => { free(); stills.delete(l); }; im.src = imageOf(l, w); } };
const SITS = new Set(["haldi", "mehendi", "phera"]), dressed = (id: WeddingEvent["id"], seated: boolean): Look => (seated ? (`${id}-sit` as Look) : id);
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const ease = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Geo = { top: number; h: number; pin: number; /** Where the walk to the next room begins. */ end: number; panel: number; y: number; k: number; /** Their size while the name of the ceremony stands above them. */ k0: number; feet: number };
/** A chosen ceremony further away: one doorway leads straight there, however many rooms lie between. */
type Ride = { from: number; to: number; y0: number; y1: number; m: number; end: number; /** The doorway that was half open when they chose: it settles first. */ pre: { a: number; b: number; t: number } | null };
/** What the stage shows at one scroll position. a is the room we are in, b the one that opens, t how far it has opened, m how near the details are. */
type View = { a: number; b: number; t: number; m: number; of: number; d: number; card: number; past: boolean };

/**
 * Seven ceremonies on one stage, and one unbroken walk through them. Everything that moves here is worked out from the
 * scroll position alone (view, then paint), so it plays backwards as well as forwards and can never be left half done.
 * React only hears about it when the guest has reached the next room.
 */
export function CelebrationStage() {
  const root = useRef<HTMLElement>(null), scene = useRef<HTMLDivElement>(null), couple = useRef<HTMLDivElement>(null), title = useRef<HTMLDivElement>(null), gate = useRef<HTMLImageElement>(null), spill = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0), [look, setLook] = useState<Look>(EV[0].id), [mood, setMoodNow] = useState<Mood>("idle"), [bound, setBound] = useState<number | null>(null), [met, setMet] = useState<ReadonlySet<number>>(() => new Set([0, 1]));
  const [near, setNear] = useState(false), [rounds, setRounds] = useState(0), /** The phera they are walking now, or 0. */ [turn, setTurn] = useState(0), /** Who stands on the guest's left in the mandap. */ [left, setLeft] = useState<Who>(leaderOf(0)), /** All seven are done and she sits at his left. */ [vam, setVam] = useState(false), [smeared, setSmeared] = useState(false), [drawn, setDrawn] = useState(0), [busy, setBusy] = useState(false);
  const [cone, setCone] = useState<Who | null>(null), [hers, setHers] = useState(false), [his, setHis] = useState(false), /** Somebody has drawn their mehendi. It stays on. */ [hennaed, setHennaed] = useState(false);
  const live = useRef({ at: 0, seated: false, look: EV[0].id as Look, mood: "idle" as Mood, ride: null as Ride | null, t: 1, covered: false, left: leaderOf(0) as Who, vam: false, /** how far the eye has gone in to their hands */ close: 0 }), closer = useRef<gsap.core.Tween | null>(null), brush = useRef<number[]>([]), later = useRef<number[]>([]), walk = useRef<gsap.core.Tween | null>(null), sweep = useRef<gsap.core.Tween | null>(null), sync = useRef(() => {}), landing = useRef(0), acting = useRef(0), resting = useRef(0), geo = useRef<Geo[]>([]), jumpRef = useRef<(i: number) => void>(() => {});
  const hennaedRef = useRef(false);
  const e = EV[at];

  const setMood = useCallback((m: Mood) => { if (live.current.mood !== m) { live.current.mood = m; setMoodNow(m); } }, []);
  /** Plays a few moods one after another, then lets them be. */
  const play = useCallback((...scenes: [Mood, number][]) => { clearTimeout(acting.current); const next = (k: number) => { if (k >= scenes.length) { setMood("idle"); return; } setMood(scenes[k][0]); acting.current = window.setTimeout(() => next(k + 1), scenes[k][1]); }; next(0); }, [setMood]);
  const burst = useCallback((type: Burst, n: number, high = 0.45) => { const r = couple.current?.getBoundingClientRect(); if (!r || !scene.current) return; if (type === "haldi") { shower(scene.current, r.left + r.width / 2, r.top + r.height * high, n, type); return; }
    for (const x of [r.left - r.width * 0.06, r.right + r.width * 0.06]) shower(scene.current, x, r.top + r.height * high, Math.ceil(n / 2), type); /* from both sides, so their faces stay free */ }, []);
  /** Leaving in the middle of a circle: stop walking, or the next room would inherit their steps. */
  const halt = useCallback(() => { later.current.forEach(clearTimeout); later.current = []; clearTimeout(acting.current); clearTimeout(resting.current); setBusy(false); setTurn(0); if (walk.current) { walk.current.kill(); walk.current = null; for (const el of couple.current?.querySelectorAll<HTMLElement>(".couple, .couple-groom, .couple-bride") ?? []) { el.style.cssText = ""; lead(el, null, "fire"); } const fire = couple.current?.querySelector<HTMLElement>(".agni"); if (fire) fire.style.zIndex = ""; } }, []);

  // Everything on the stage follows the scroll position, so it is always right after a jump, a resize or the back button.
  useEffect(() => {
    const el = root.current!, arts = Array.from(el.querySelectorAll<HTMLElement>(".cs-event")), pans = arts.map((a) => a.querySelector<HTMLElement>(".cs-panel")!), acts = arts.map((a) => a.querySelector<HTMLElement>(".cs-act")!), sc = scene.current!, cp = couple.current!, still = calm();
    const bar = el.querySelector<HTMLElement>(".cs-bar")!;
    let owed = false, H = 0, SW = 0, SH = 0, wide = false, side = false, seen = -1, was = "", late = 0, fitting = 0;

    const measure = () => {
      if (walk.current) { owed = true; return; } owed = false; // not in the middle of a round, but right after it
      H = innerHeight; SW = sc.offsetWidth; SH = sc.offsetHeight; side = matchMedia("(min-width: 640px) and (max-height: 500px) and (min-aspect-ratio: 5/4)").matches; wide = innerWidth >= 900 && innerWidth > innerHeight;
      const head = bar.offsetHeight + parseFloat(getComputedStyle(bar).top) + 6, unit = parseFloat(getComputedStyle(cp, "::before").height) || cp.offsetHeight, set = (cp.parentElement as HTMLElement).offsetHeight, floor = matchMedia("(min-aspect-ratio: 4/5)").matches ? "wide" : "tall";
      const words = title.current!, lamps = words.querySelector(".lamps"), under = words.offsetTop + words.offsetHeight - (lamps ? 26 : 0), vowed = words.offsetTop + (words.querySelector<HTMLElement>(".cs-ghost")?.offsetHeight ?? 0);
      // Every ceremony is measured with its own outfits, floor and card, so the faces stay clear of the bar and the details in all seven.
      geo.current = arts.map((a, n) => {
        const ev = EV[n], pose = dressed(ev.id, false), gr = rigOf(pose, "groom"), br = rigOf(pose, "bride"), panel = pans[n].offsetHeight, gap = parseFloat(getComputedStyle(pans[n].parentElement!).paddingBottom) || 0;
        const tall = (Math.max(gr.h, br.h) / UNIT) * unit + 6, broad = ((gr.w + br.w) / UNIT + (pose === "phera" ? 0.2 : -0.035)) * unit, feet = SH - (set * ev.floor[floor]) / 100, sill = H - panel - gap - 2, room = sill - head;
        const k0 = wide || side ? 1 : clamp((feet - (pose === "phera" ? Math.max(under + 26, vowed) : under) - Math.max(14, SH * 0.024)) / tall, 0.7, 1);
        // Beside the details some of them sit. Where a small screen leaves little room above the card, they step back until their faces look over it.
        const low = (Math.max(...(["groom", "bride"] as const).map((who) => rigOf(dressed(ev.id, SITS.has(ev.id)), who).h)) / UNIT) * unit + 6;
        let k = Math.min(k0, room < tall * 0.5 ? clamp((room + 16) / (tall * 0.46), 0.4, 0.56) : clamp(room / low, 0.56, 1)), y = Math.min(0, Math.max(head + low * k, sill - Math.max(0, room - low) * 0.3) - feet);
        if (wide) { k = clamp(Math.min((SH * 0.82 + (feet - SH * 0.82) * ZOOM - head) / (tall * ZOOM), (innerWidth - pans[n].offsetWidth - parseFloat(getComputedStyle(pans[n].parentElement!).paddingRight) - 18 - innerWidth * (0.5 - SHIFT)) / ((broad / 2) * ZOOM)), 0.56, 1); y = 0; }
        const h = a.offsetHeight; return { top: a.getBoundingClientRect().top + scrollY, h, pin: restOf(a), end: h - (n === N - 1 ? 0.95 : OPEN) * H, panel, y, k, k0, feet };
      });
      seen = -1;
    };

    /** The scroll position, as rooms and doorways. */
    const view = (y: number): View => {
      const G = geo.current, L = live.current; let ride = L.ride;
      if (ride) {
        const r = clamp((y - ride.y0) / (ride.y1 - ride.y0));
        if (r >= 1) { L.ride = ride = null; setBound(null); } else { if (ride.pre && r < 0.22) return { ...ride.pre, t: mix(ride.pre.t, ride.pre.t >= 0.5 ? 1 : 0, ease(r / 0.22)), m: ride.m * (1 - r / 0.22), of: ride.from, d: 1, card: 0, past: true };
          const q = ride.pre ? (r - 0.22) / 0.78 : r, leave = ride.pre ? 0 : 1 - ease(q / 0.3), come = ease((q - 0.72) / 0.28); return { a: ride.from, b: ride.to, t: clamp((q - 0.06) / 0.94), m: leave * ride.m + come * ride.end, of: leave * ride.m > 0 ? ride.from : ride.to, d: 1, card: 0, past: true }; }
      }
      let i = 0; G.forEach((g, n) => { if (y >= g.top - OPEN * H) i = n; });
      const t = i ? clamp((y - (G[i].top - OPEN * H)) / ((OPEN - DONE) * H)) : 1, a = i && t < 1 ? i - 1 : i, g = G[a], d = y - g.top, end = g.end;
      const p = Math.min(clamp((d - (g.pin - g.panel)) / g.panel), 1 - clamp((d - (end - CARD * H)) / (SETTLE * H)));
      return { a, b: i, t: a === i ? 0 : t, m: ease(p), of: a, d: d / H, card: 1 - ease((d - (end - CARD * H)) / (CARD * H)), past: d > g.pin };
    };

    const world = (n: number) => el.querySelector<HTMLElement>(`.cw[data-world="${n}"]`), roomOf = (n: number) => sc.querySelector<HTMLElement>(`[data-room="${n}"]`);
    /** The silk crosses from right to left: u is 0 before it comes, 1 once it is gone. */
    const silk = (n: number, u: number) => { for (const s of all(sc, ".cs-silk")) { const on = s.dataset.silk === String(n) && u > 0 && u < 1; s.style.visibility = on ? "visible" : "hidden"; if (on) { const x = 1 - 2 * u, reach = (SW + s.clientWidth) / 2; s.style.transform = `translate3d(${(x * reach).toFixed(1)}px,${(Math.cos(x * Math.PI * 0.5) * -0.03 * SH + x * x * 0.05 * SH).toFixed(1)}px,0) rotate(${(x * 5).toFixed(2)}deg) skewX(${(Math.sin(x * 3) * 5).toFixed(2)}deg) scaleY(${(0.9 + 0.1 * Math.cos(x * 5)).toFixed(3)})`; } } };

    const wear = (n: number, seated: boolean, moved: boolean) => {
      const L = live.current, want = dressed(EV[n].id, seated); L.seated = seated; if (want === L.look) return;
      // An outfit that is still on its way is not put on, or they would vanish: they keep what they wear, and the silk brings it once it is there.
      if (!ready(want) && performance.now() - (late ||= performance.now()) < (pictured(want) ? 900 : 60000)) { clearTimeout(fitting); fitting = window.setTimeout(() => wear(L.at, L.seated, false), 90); return; } late = 0;
      if (moved || still || L.covered) { sweep.current?.kill(); sweep.current = null; L.look = want; setLook(want); setLeft(L.left); return; }
      if (sweep.current) return; // it will bring whatever is right when it gets there
      const u = { v: 0 }; let done = false; setMood("idle");
      sweep.current = gsap.to(u, { v: 1, duration: 1.15, ease: "sine.inOut", onUpdate: () => { silk(n, u.v); if (!done && u.v >= 0.5) { done = true; const now = dressed(EV[L.at].id, L.seated); if (now !== L.look) { L.look = now; setLook(now); setLeft(L.left); } } }, onComplete: () => { sweep.current = null; seen = -1; wear(L.at, L.seated, false); } });
    };

    const write = writer(), kept = new Map<Element, Map<string, HTMLElement[]>>();
    /** What is on the stage, looked up once: update(true) runs whenever React has changed something there. */
    const all = (box: Element, q: string) => { let m = kept.get(box); if (!m) kept.set(box, (m = new Map())); let l = m.get(q); if (!l) m.set(q, (l = [...box.querySelectorAll<HTMLElement>(q)])); return l; };

    const update = (force = false) => {
      const G = geo.current; if (!G.length || !scene.current) return; // before the first measurement, or while leaving the page
      if (force) kept.clear(); const y = scrollY, L = live.current; if (!force && y === seen) return; seen = y;
      const v = view(y), { a, b, t, m, d } = v, n = t >= 0.5 ? b : a, g = G[v.of], moved = n !== L.at, intro = clamp((y - (G[0].top - 1.02 * H)) / (0.9 * H)), first = a === 0 && b === 0 && intro < 1;

      if (moved) { halt(); L.at = n; L.left = leaderOf(0); L.vam = false; setLeft(L.left); setVam(false); setAt(n); setDrawn(0); setRounds(0); setSmeared(false); if (brush.current.length) { brush.current.forEach(clearTimeout); brush.current = []; closer.current?.kill(); L.close = 0; setCone(null); setHers(hennaedRef.current); setHis(hennaedRef.current); } setMet((old) => { const s = new Set(old); for (const k of [n - 1, n, n + 1]) if (EV[k]) s.add(k); return s.size === old.size ? old : s; }); }
      L.covered = t > 0.4 && t < 0.6;
      wear(n, SITS.has(EV[n].id) && !walk.current && !brush.current.length && (L.ride ? n === L.ride.from && L.seated && t === 0 : t === 0 && (m > 0.3 || L.vam)), moved);

      // ── the camera: aside and closer on a wide screen, down to the details on a phone ──
      const zoom = !side && wide ? 1 + (ZOOM - 1) * m : 1;
      const c = L.close; if (c > 0) { // close to their hands: from the knees to the hair, in the middle of what can be seen
        const u = unitOf(all(cp, ".couple-groom")[0]!, L.look, "groom") * g.k0, top = bar.offsetHeight + 6, free = SH - top - 24, s = Math.min(2.4, SW / (4.7 * u), free / (5 * u)), eye = g.feet - 5.75 * u, oy = SH * 0.82, ty = top + free / 2 - (oy + (eye - oy) * s), x0 = wide ? -innerWidth * SHIFT * m : 0, y0 = wide || side ? 0 : g.y * m;
        write(sc, "transform", `translate3d(${(x0 * (1 - c)).toFixed(1)}px,${mix(y0, ty, c).toFixed(1)}px,0) scale(${mix(zoom, s, c).toFixed(4)})`);
      } else write(sc, "transform", side ? "" : wide ? `translate3d(${(-innerWidth * SHIFT * m).toFixed(1)}px,0,0) scale(${zoom.toFixed(4)})` : `translate3d(0,${(g.y * m).toFixed(1)}px,0)`);
      // the air belongs to the screen, not to the room: it stays where it is while the room makes way
      const air = all(sc, ":scope > .petal-field")[0]; if (air) write(air, "opacity", L.close ? (1 - L.close).toFixed(3) : ""), write(air, "transform", side || !m ? "" : wide ? `translate3d(${((innerWidth * SHIFT * m) / zoom).toFixed(1)}px,0,0)` : `translate3d(0,${(-g.y * m).toFixed(1)}px,0)`);

      // ── the doorway into the next room ──
      const e2 = Math.pow(t, 1.55), floor = SH * (SILL - 0.005 + 0.46 * e2), full = Math.max(SW * 1.08, (floor / 0.975) * 1.04), door = SW * (SW > SH * 0.8 ? 0.135 : 0.36), w = mix(door, full, e2), drift = clamp(d / 1.28), key = `${a}|${b}`;
      if (key !== was) { was = key; const c = WORLDS[EV[b].id].spill; spill.current!.style.background = `radial-gradient(closest-side, ${c}, ${c}00)`; gate.current!.style.filter = WORLDS[EV[a].id].night ? "brightness(.7) saturate(1.2)" : ""; }
      for (const r of all(sc, ".cs-layer")) {
        const k = +r.dataset.room!, isA = k === a, isB = k === b && t > 0; write(r, "visibility", isA || isB ? "visible" : "hidden"); if (!isA && !isB) continue;
        write(r, "z-index", isB ? "1" : "0"); const near = all(r, ".cw-back")[0], paint = r.firstElementChild as HTMLElement, dim = all(r, ".cs-dim")[0]!;
        if (still) { write(r, "opacity", isB ? ease((t - 0.3) / 0.4).toFixed(3) : ""); continue; }
        const s = isB ? 1 + 0.2 * (1 - t) * (1 - t) : 1 + 0.05 * drift + 0.42 * e2, s2 = isB ? 1 + 0.42 * (1 - t) * (1 - t) : 1 + 0.1 * drift + 0.85 * e2;
        write(paint, "transform", `scale(${s.toFixed(4)})`); if (near) write(near, "transform", `scale(${s2.toFixed(4)})`); write(dim, "opacity", isB ? "0" : (0.62 * ease(t / 0.6)).toFixed(3));
        write(r, "clip-path", isB ? `path("${archPath(SW / 2, floor, w * 1.012, w * 1.561)}")` : ""); write(r, "opacity", isB && t < 0.1 ? ease(t / 0.1).toFixed(3) : "");
      }
      if (!still) {
        // the painted marble doorway: its picture is 4 half-openings wide and 4.7 high, and stands on the floor line
        const on = t > 0, u = w / 2; write(gate.current, "visibility", on ? "visible" : "hidden"); write(gate.current, "opacity", ease(t / 0.1).toFixed(3)); write(gate.current, "transform", `translate3d(${(SW / 2 - 2 * u).toFixed(2)}px,${(floor - 4.64 * u).toFixed(2)}px,0) scale(${((4 * u) / 1200).toFixed(5)})`);
        write(spill.current!, "opacity", on ? (0.42 * ease(t / 0.16) * (1 - ease((t - 0.45) / 0.35))).toFixed(3) : "0"); write(spill.current!, "transform", `translate3d(0,${(floor - w * 0.7).toFixed(1)}px,0) scale(${((w * 2.5) / 400).toFixed(3)})`);
        if (!sweep.current || on) silk(b, on ? clamp((t - 0.2) / 0.6) : 0);
      }

      // ── the two of them: back to the doorway, past the silk, and forward again ──
      const away = !first && t > 0 && t < 0.5, step = still ? 1 : first ? intro : t === 0 ? 1 : away ? t / 0.47 : (t - 0.53) / 0.47, him = all(cp, ".couple-groom")[0], her = all(cp, ".couple-bride")[0], walking = !still && (first || t > 0), back = walking ? through(him, "groom", away, step) : 0; if (walking) through(her, "bride", away, step); else if (!still) { through(him, "groom", false, 1); through(her, "bride", false, 1); }
      // as the eye sees it: the same steps look shorter and shorter towards the far door
      const deep = 1 / (1 + back * (1 / FAR - 1)), up = ((SH * SILL - G[n].feet) * (1 - deep)) / (1 - FAR), size = deep * (side ? 1 : mix(mix(G[a].k0, G[b].k0, t), g.k, m));
      write(cp, "transform", `translate3d(0,${up.toFixed(1)}px,0) scale(${size.toFixed(4)})`); write(cp, "opacity", first ? ease((y - (G[0].top - 1.1 * H)) / (0.22 * H)).toFixed(3) : still && t > 0 ? ease(Math.abs(t - 0.5) / 0.3).toFixed(3) : "");

      // ── what hangs and lies in front of them, close to the guest, so it moves the most ──
      for (const c of all(el, ".cw")) {
        const k = +c.dataset.world!, isA = k === a && t < 0.75, isB = k === b && t > 0.3; write(c, "visibility", isA || isB ? "visible" : "hidden"); if (!isA && !isB) continue;
        const come = ease((t - 0.42) / 0.56), gone = ease(t / 0.62), clear = isB ? ease((t - 0.42) / 0.24) * ease((w / SW - 0.8) / 0.26) : 0, shade = c.firstElementChild as HTMLElement; write(shade, "opacity", (isB ? ease((t - 0.45) / 0.4) : (1 - ease((t - 0.2) / 0.4)) * (1 - 0.62 * m)).toFixed(3));
        for (const p of all(c, ".cw-p")) {
          const z = +p.dataset.z!, low = p.dataset.low !== undefined;
          if (still) { write(p, "opacity", isB ? ease((t - 0.4) / 0.3).toFixed(3) : (1 - ease((t - 0.3) / 0.3)).toFixed(3)); if (low && !wide && !side) write(p, "transform", `translate3d(0,${(-Math.max(0, g.panel - 34) * m).toFixed(1)}px,0)`); continue; }
          const s = isB ? mix(0.84, 1, come) : (1 + 0.09 * drift * z) * (1 + 1.5 * gone * z), lift = low && !wide && !side ? Math.max(0, g.panel - 34) * m : 0;
          write(p, "transform", `translate3d(0,${(-(isB ? 0 : drift * z * 16) - (isB ? 0 : lift)).toFixed(1)}px,0) scale(${s.toFixed(4)})`); write(p, "opacity", isB ? clear.toFixed(3) : (1 - ease((t - 0.12) / 0.42)).toFixed(3));
        }
      }

      // ── words. Nothing but the room and the couple until the opening words have passed. ──
      const lead = clamp((y - G[0].top + H * 0.42) / (H * 0.34)), welcome = t > 0 ? (n === b ? ease((t - 0.74) / 0.24) : 0) : v.past ? 0 : 1 - clamp(m * 2.6), words = Math.min(lead, welcome) * (1 - L.close);
      write(bar, "opacity", String(lead)); write(bar, "visibility", lead < 0.02 ? "hidden" : "");
      if (title.current) { write(title.current, "opacity", words.toFixed(3)); write(title.current, "visibility", words < 0.02 ? "hidden" : ""); write(title.current, "transform", still ? "" : `translate3d(0,${(t > 0 ? (1 - words) * 34 : (words - 1) * 26).toFixed(1)}px,0)`); }
      for (const k of all(cp.parentElement!, ".cs-kin")) { write(k, "opacity", words.toFixed(3)); write(k, "visibility", words < 0.02 ? "hidden" : ""); }
      acts.forEach((c, k) => { const o = k === n && !L.ride ? words : 0; write(c, "opacity", o.toFixed(3)); write(c, "visibility", o < 0.02 ? "hidden" : ""); });
      pans.forEach((c, k) => { const o = L.ride ? 0 : k === a ? v.card : k === b ? 1 : 0, out = k === a ? y - G[k].top - (G[k].h - H) : 0; write(c, "opacity", o.toFixed(3)); write(c, "pointer-events", o < 0.6 ? "none" : ""); write(c, "transform", k === a && !still ? `translate3d(0,${(Math.max(0, out) + (1 - o) * 46).toFixed(1)}px,0) scale(${mix(0.95, 1, o).toFixed(3)})` : ""); });

      // ── how they feel about it ──
      const stepping = !still && ((t > 0 && t < 1) || (first && intro > 0));
      if ((stepping || m > 0.25) && brush.current.length && EV[n].id === "mehendi") { // the guest scrolls on while they draw: the eye goes back out, and they can begin again later
        brush.current.forEach(clearTimeout); brush.current = []; setBusy(false); setCone(null); setHers(hennaedRef.current); setHis(hennaedRef.current); closer.current?.kill(); closer.current = gsap.to(L, { close: 0, duration: 0.6, ease: "power2.out", onUpdate: () => sync.current() });
      }
      if (stepping) { clearTimeout(acting.current); setMood("idle"); }
      else if (L.t !== 0 && !walk.current) { if (EV[n].id === "baraat") play(["greet", 1900], ["celebrate", BAR * 3]); else play(["greet", 3000], ["glance", 1900]); } // they have arrived
      else if (n === N - 1 && y > G[n].top + G[n].h - H * 1.02 && L.mood === "idle") play(["wave", 2600]);
      L.t = stepping ? 1 : 0;
    };

    sync.current = () => { if (owed) measure(); update(true); }; measure();
    const st = ScrollTrigger.create({ trigger: el, start: "top bottom+=70%", end: "bottom top", onUpdate: () => update(), onRefresh: () => { measure(); update(true); }, onToggle: (s) => setNear(s.isActive) });
    const begin = requestAnimationFrame(() => { measure(); update(true); setNear(st.isActive); });
    const grown = new ResizeObserver(() => { measure(); update(true); }); pans.forEach((p) => grown.observe(p));
    const timers = [landing, acting, resting];
    return () => { cancelAnimationFrame(begin); clearTimeout(fitting); grown.disconnect(); timers.forEach((x) => clearTimeout(x.current)); walk.current?.kill(); sweep.current?.kill(); st.kill(); };
  }, [halt, play, setMood]);
  // Whatever React has just drawn takes its place on the stage before anybody sees it.
  useIsoLayoutEffect(() => { sync.current(); }, [at, look, near, bound, met, left]);

  // All seven rooms start to arrive a few screens before the guest does: on mobile data they would otherwise walk into rooms that are still on the way.
  useEffect(() => { let stop = () => {}; const io = onScreen((e) => { if (!e.isIntersecting) return; io.disconnect(); stop = fetchRooms(EV.map((e) => e.id), (i) => stock(dressed(EV[i].id, false), false)); }, { rootMargin: "1400% 0px" }); io.observe(root.current!); return () => { io.disconnect(); stop(); }; }, []);

  // The clothes for this room and for the ones beside it, fetched before they are needed.
  useEffect(() => {
    if (!near) return; const now = bound ?? at, ids: number[] = [];
    const bring = (k: number, first: boolean) => { if (!EV[k]) return; for (const l of first && SITS.has(EV[k].id) ? [dressed(EV[k].id, false), dressed(EV[k].id, true)] : [dressed(EV[k].id, false)]) { stock(l, first); preloadLook(l); } };
    ids.push(window.setTimeout(() => bring(now, true), 60));
    // The next rooms wait until this one is dressed, so on a slow line one couple arrives whole instead of three in parts.
    const from = performance.now(), then = () => { if (!ready(dressed(EV[now].id, false)) && performance.now() - from < 6000) { ids.push(window.setTimeout(then, 250)); return; } bring(now + 1, false); bring(now - 1, false); }; ids.push(window.setTimeout(then, 400));
    return () => ids.forEach(clearTimeout);
  }, [at, near, bound]);

  // A shy look at each other every few seconds.
  useEffect(() => { if (!near) return; const id = setInterval(() => { if (live.current.mood === "idle") play(["glance", 2300]); }, 6200); return () => clearInterval(id); }, [play, near]);

  const jump = useCallback((i: number) => jumpRef.current(i), []);
  useEffect(() => { jumpRef.current = (i) => {
    const G = geo.current, L = live.current, a = document.getElementById(EV[i].id)!, top = a.getBoundingClientRect().top + scrollY, y = top + restOf(a) + 2, y0 = scrollY, H = innerHeight;
    history.replaceState(history.state, "", `#${EV[i].id}`);
    const tell = () => { const h = document.getElementById(`t-${EV[i].id}`); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }; // a screen reader hears where the guest has gone
    if (!stage.lenis) { scrollTo(0, y); tell(); return; }
    const land = () => { tell(); clearTimeout(landing.current); if (live.current.ride) { live.current.ride = null; setBound(null); } sync.current(); };
    clearTimeout(landing.current); let long = 1.1;
    const G0 = [...G].reverse().find((g) => y0 >= g.top - OPEN * H), b0 = G0 ? G.indexOf(G0) : 0, t0 = b0 ? clamp((y0 - (G[b0].top - OPEN * H)) / ((OPEN - DONE) * H)) : 1, half = t0 > 0 && t0 < 1, next = i !== L.at && !(half && (i === b0 || i === b0 - 1));
    if (next) {
      const on = y > y0, y1 = on ? top - DONE * H : top + G[i].end, d = y0 - G[L.at].top, g = G[L.at], end = g.end;
      const m = ease(Math.min(clamp((d - (g.pin - g.panel)) / g.panel), 1 - clamp((d - (end - CARD * H)) / (SETTLE * H))));
      L.ride = { from: L.at, to: i, y0, y1, m: clamp(m), end: on ? 0 : ease(1 - clamp(CARD / SETTLE)), pre: half ? { a: b0 - 1, b: b0, t: t0 } : null }; setBound(i); setMet((old) => new Set([...old, i])); long = 1.5;
    }
    const go = () => stage.lenis?.scrollTo(y, { duration: long, easing: ease, lock: true, force: true, onComplete: land });
    const id = (landing.current = window.setTimeout(land, long * 1000 + 1400));
    // The next room should be painted before its door opens, but nobody waits long for it.
    const since = performance.now(), wait = () => { if (landing.current !== id) return; const img = scene.current?.querySelector<HTMLImageElement>(`[data-room="${i}"] img`); if ((img?.complete && img.naturalWidth) || performance.now() - since > 700) go(); else setTimeout(wait, 40); };
    if (next) requestAnimationFrame(wait); else go();
  }; });

  /** Something that follows in this room. Whoever goes on to the next one leaves it behind. */
  const after = (ms: number, f: () => void) => { later.current.push(window.setTimeout(f, ms)); };
  /** Runs once both of them are really there. Without living figures (an old device), or if they take too long, `without` runs instead. */
  const together = (then: () => void, without: () => void) => {
    const p0 = performance.now(), look = () => { brush.current = []; if (ORDER.every((w) => inside(couple.current?.querySelector(`.couple-${w}`) ?? null)?.drawn)) then(); else if (performance.now() - p0 > 10000) without(); else brush.current = [window.setTimeout(look, 80)]; }; setBusy(true); look();
  };

  function act() {
    const { kind } = e.activity; if (busy) return;
    const cheer = (ms: number, as: Mood = "act") => { play([as, ms], ["glance", 2400]); setBusy(true); after(ms, () => setBusy(false)); };
    if (kind === "phera") { if (calm()) walkRound(); else together(walkRound, walkRound); return; } // nobody walks before both of them are there: still pictures would only slide
    if (kind === "flowers") { burst("petals", 60, 0.1); after(380, () => burst("marigold", 34, 0.05)); cheer(5200); }
    if (kind === "dhol") { playDhol(); burst("confetti", 80); after(1300, () => burst("confetti", 60)); cheer(BAR * 2, "celebrate"); }
    if (kind === "baraat") { playDhol(4); setDrawn((n) => n + 1); burst("marigold", 60, 0.3); [2, 4, 6].forEach((k) => after((BAR / 2) * k, () => burst(k % 4 ? "confetti" : "marigold", 40))); cheer(BAR * 4, "celebrate"); }
    if (kind === "haldi") { setSmeared(true); burst("haldi", 48); after(300, () => burst("marigold", 30, 0.2)); after(1500, () => burst("haldi", 26)); cheer(6000); }
    if (kind === "mehendi") { if (calm()) painted(); else together(drawForEachOther, painted); }
    if (kind === "confetti") { burst("gold", 70, 0.2); after(260, () => burst("confetti", 80, 0.3)); after(1200, () => burst("gold", 60, 0.1)); cheer(6800, "celebrate"); }
  }

  /** The mehendi is on: now they hold it up for everybody to see, and the garden joins in. */
  const painted = () => { setHennaed(true); hennaedRef.current = true; setHers(true); setHis(true); setCone(null); brush.current = []; if (live.current.at !== EV.indexOf(e)) return; setDrawn((n) => n + 1); burst("leaf", 26, 0.3); play(["act", 7600], ["glance", 2400]); after(1800, () => setBusy(false)); };

  /** He takes her hand and draws, then she draws on his. The eye goes in to their hands meanwhile, and comes back when they show them. */
  function drawForEachOther() {
    const y = geo.current[at]?.top; if (live.current.t && stage.lenis && y !== undefined) { stage.lenis.scrollTo(y + 2, { duration: 0.6, easing: ease, onComplete: () => { if (live.current.t) setBusy(false); else drawForEachOther(); } }); return; } // the room is still arriving
    const L = live.current, look = (v: number, seconds: number) => { closer.current?.kill(); closer.current = gsap.to(L, { close: v, duration: seconds, ease: "power2.inOut", onUpdate: () => sync.current() }); }, S = PAINT_SECONDS;
    /** Waits for the movement itself, not for a clock: a slow phone draws at its own pace. */
    const when = (who: Who, name: string, t: number, then: () => void) => { const p0 = performance.now(), check = () => { const p = inside(couple.current?.querySelector(`.couple-${who}`) ?? null); if ((p?.doing === name && (p.since ?? 0) >= t) || performance.now() - p0 > 13000) then(); else brush.current = [window.setTimeout(check, 70)]; }; check(); };
    clearTimeout(acting.current); clearTimeout(resting.current); brush.current.forEach(clearTimeout); setBusy(true); setHers(false); setHis(false); setCone("groom"); setMood("act"); look(1, 1.6);
    when("groom", "paintsHers", 0.9, () => { setHers(true); when("groom", "paintsHers", S * 0.86, () => { setCone("bride"); when("bride", "herPaints", 0.9, () => { setHis(true); when("bride", "herPaints", S * 0.86, () => { look(0, 1.5); painted(); }); }); }); });
  }

  /** Runs a walk they do by themselves. put gets 0 to 1 and places both; afterwards everything stands where the page puts it. */
  function stride(seconds: number, room: number, put: (p: number, g: HTMLElement, b: HTMLElement) => number, then: () => void) {
    const pair = couple.current!.querySelector<HTMLElement>(".couple")!, [g, b] = ORDER.map((w) => pair.querySelector<HTMLElement>(`.couple-${w}`)!), fire = pair.querySelector<HTMLElement>(".agni"), t = { p: 0 };
    // the eye steps back while they walk, so all of it fits between the pillars
    const wide = scene.current!.offsetWidth * (scene.current!.offsetWidth < 700 ? 0.93 : 0.8), fit = Math.min(1, wide / room); pair.style.transformOrigin = "50% 100%";
    const paint = () => { pair.style.transform = fit < 1 ? `scale(${mix(1, fit, ease(t.p / 0.16) * ease((1 - t.p) / 0.16)).toFixed(4)})` : ""; const deep = put(t.p, g, b); if (fire) fire.style.zIndex = String(100 + Math.round(deep * 10)); };
    setMood("idle"); walk.current = gsap.to(t, { p: 1, duration: seconds, ease: "none", onUpdate: paint, onComplete: () => { walk.current = null; flushSync(then); for (const el of [g, b, pair, fire]) if (el) el.style.cssText = el === fire ? `--boost:${el.style.getPropertyValue("--boost")}` : ""; sync.current(); } });
  }
  /** Half the distance between them, in units, and how deep one of them stands, as an order of layers. */
  const apart = () => { const [g, b] = ORDER.map((w) => couple.current!.querySelector<HTMLElement>(`.couple-${w}`)!); return Math.abs(b.offsetLeft + b.offsetWidth / 2 - g.offsetLeft - g.offsetWidth / 2) / 2 / unitOf(g, "phera", "groom"); }, layer = (el: HTMLElement, z: number) => { el.style.zIndex = String(100 + Math.round(z * 10)); };

  /** Whoever walks ahead stands on the guest's left. When that changes they step around each other in front of the fire: she passes closer to the guest. */
  function stepAround(first: Who, then: () => void) {
    if (live.current.left === first) { then(); return; }
    const settle = () => { live.current.left = first; setLeft(first); }; if (calm()) { settle(); then(); return; }
    const hx = apart(), u = unitOf(couple.current!.querySelector<HTMLElement>(".couple-groom")!, "phera", "groom"), side = first === "groom" ? 1 : -1, his = pass(side * hx, -side * hx, -0.35), hers = pass(-side * hx, side * hx, 3);
    stride(3.3, (2 * hx + 3) * u, (p, g, b) => { layer(g, around(g, "groom", "phera", his, p, side * hx, 0)); layer(b, around(b, "bride", "phera", hers, p, -side * hx, 0)); return -2.3; }, () => { settle(); requestAnimationFrame(then); });
  }

  /** One phera: clockwise around the fire, which stays on their right, one behind the other, their clothes tied together. */
  function walkRound() {
    const L = live.current;
    if (rounds >= 7) { L.vam = false; L.left = leaderOf(0); setVam(false); setRounds(0); if (calm() || !L.seated) setLeft(L.left); setBusy(false); sync.current(); return; } // from the beginning: the silk brings them back to their feet
    const n = rounds + 1, first = leaderOf(n), last = n === 7;
    const sit = () => { L.vam = true; setVam(true); setBusy(false); sync.current(); }, finish = () => {
      setRounds(n); setTurn(0); burst("marigold", last ? 120 : 16); if (!last) { play(["glance", 1900]); setBusy(false); return; }
      if (calm()) { stepAround("groom", sit); return; } play(["celebrate", 3600], ["glance", 1500]); resting.current = window.setTimeout(() => stepAround("groom", sit), 4300); // and she takes her place at his left
    };
    clearTimeout(acting.current); setBusy(true); setTurn(n);
    stepAround(first, () => {
      if (calm()) { finish(); return; }
      const hx = apart(), u = unitOf(couple.current!.querySelector<HTMLElement>(".couple-groom")!, "phera", "groom"), A0 = (38 * Math.PI) / 180, R = hx / Math.cos(A0), ahead = circle(R, Math.PI - A0), behind = circle(R, A0), eyes = { groom: -0.3, bride: -0.42 };
      stride(7.6, (2 * R + 2.9) * u * 0.92, (p, g, b) => { const near = p + 0.055 * Math.sin(Math.PI * p) ** 2; for (const [el, who] of [[g, "groom"], [b, "bride"]] as const) { const leads = who === first; layer(el, around(el, who, "phera", leads ? ahead : behind, leads ? p : near, leads ? -hx : hx, eyes[who])); } return -R * Math.sin(A0); }, finish);
    });
  }

  const said = !cone ? "" : cone === "groom" ? `${NAMES.groom} draws on ${NAMES.bride}'s hand` : `And now ${NAMES.bride} draws on his`;
  const n = turn || rounds, verse = e.id !== "phera" || !n ? null : vam ? { over: "Seven pheras complete", name: "Vamangi", theme: "", text: `${NAMES.bride} now sits at ${NAMES.groom}'s left.` } : { over: `Phera ${n} of 7 · ${NAMES[leaderOf(n)]} leads`, name: vows[n - 1].name, theme: vows[n - 1].theme, text: vows[n - 1].vow };
  const shown = (i: number) => near && met.has(i) && (Math.abs(i - at) <= 1 || i === bound), tones = (ev: WeddingEvent) => ({ "--accent": ev.colors.accent, "--deep": ev.colors.deep, "--glow-c": ev.colors.glow }) as CSSProperties;
  return (
    <section ref={root} id="celebrations" data-scene="lagan" data-out="reception" data-pin data-nav="celebrations" className="cstage tone-dark" data-near={near ? "" : undefined} aria-labelledby="cel-title" style={tones(e)}>
      <FloraDefs />
      <div className="cs-stage" data-dissolve>
        <CeremonyBar at={bound ?? at} onPick={jump} />
        <div ref={scene} className="cs-scene" data-round={turn ? "" : undefined}>
          {EV.map((ev, i) => shown(i) && <div key={ev.id} data-room={i} className="cs-layer" style={tones(ev)}><Scenery name={ev.id} eager soon={i !== (bound ?? at)} /><Backdrop id={ev.id} drawn={ev.id === e.id ? drawn : 0} /><i className="cs-dim" /></div>)}
          <div ref={spill} className="cs-spill" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={gate} className="cs-gate" src="/assets/palace/portal.webp" alt="" width={1200} height={1410} decoding="async" draggable={false} />
          <div className="cs-actors"><div className="on-set" style={{ "--ft": `${e.floor.tall}%`, "--fw": `${e.floor.wide}%` } as CSSProperties}>
            {near && GUESTS[e.id].map(([l, w], i) => <div key={`${e.id}-${l}`} className={`cs-kin cs-kin-${i ? "r" : "l"}`} data-together><Character who={w} look={l} dir={i ? -1 : 1} mood={mood === "act" || mood === "celebrate" ? "celebrate" : mood === "greet" || mood === "wave" ? "greet" : "idle"} role="stage" decorative /></div>)}
            <div ref={couple} className="cs-couple">{near && <CharacterScene clip={e.id} event={look} mood={mood} haldi={smeared} drawing={e.id === "mehendi" ? { cone, his, hers, seconds: 4.6, zoom: cone ? 1.8 : 1 } : undefined} role={e.id !== "mehendi" ? undefined : cone ? (cone === "groom" ? "hisCone" : "herCone") : hennaed ? undefined : "unpainted"} herRight={e.id === "phera" && left === "bride"} followPointer decorative>{e.id === "phera" && <><SacredFire lamps={rounds} /><Gathbandhan /></>}</CharacterScene>}</div>
          </div></div>
          {EV.map((ev, i) => shown(i) && <div key={ev.id} data-silk={i} className="cs-silk"><Silk id={ev.id} /></div>)}
          <PetalAnimation air={WORLDS[e.id].air} live={near} className={WORLDS[e.id].air === "sparkle" ? "field-behind" : ""} />
        </div>
        {EV.map((ev, i) => shown(i) && (
          <div key={ev.id} data-world={i} className={`cw cw-${ev.id}`} style={tones(ev)} aria-hidden>
            <div className="cw-shade" />
            {[0, 1].map((s) => <div key={`a${s}`} className="cw-p" data-half={s} data-z=".5"><div className="cw-side" data-right={s ? "" : undefined}><ArchSide id={ev.id} world={WORLDS[ev.id]} flip={!!s} /><ArchFlowers world={WORLDS[ev.id]} flip={!!s} /></div></div>)}
            {[0, 1].map((s) => <div key={`s${s}`} className="cw-p" data-half={s} data-z=".72"><div className="cw-side" data-right={s ? "" : undefined}><Strings world={WORLDS[ev.id]} flip={!!s} /></div></div>)}
            {([0, 1] as const).map((s) => <div key={`h${s}`} className="cw-p" data-half={s} data-z="1" data-low=""><div className="cw-side cw-low" data-right={s ? "" : undefined}><Heap id={ev.id} side={s} /></div></div>)}
          </div>
        ))}
        {cone && <p key={cone} className="cs-says" aria-hidden>{said}</p>}
        {/* the board of this ceremony: it hangs over the couple and says what, when and where */}
        <div ref={title} className="cs-title" aria-hidden><div className={WORLDS[e.id].night ? "board board-night" : "board"}>
          {near && <BoardFrame key={`f-${e.id}`} world={WORLDS[e.id]} />}
          {/* the longest of the seven, only to know how much room the words need */}
          <span className="cs-ghost">{(({ name, theme, vow }) => <><b className="cs-round">Phera 4 of 7</b><b className="cs-name cs-verse">{name} <small>{theme}</small></b><span className="lamps"><i /></span><b className="cs-tag cs-vow">{vow}</b></>)(vows[3])}</span>
          {verse ? <p className="cs-round" key={`r${verse.over}`}>{verse.over}</p> : <p className="heading-hindi" lang="hi">{e.hindi}</p>}
          {verse ? <p className="cs-name cs-verse" key={verse.name}>{verse.name} {verse.theme && <small>{verse.theme}</small>}</p> : <p className="cs-name">{e.name}</p>}
          {e.id === "phera" && <span className="lamps">{vows.map((_, n) => <i key={n} className={n < rounds ? "lit" : ""} />)}</span>}
          <p className={verse ? "cs-tag cs-vow" : "cs-tag"} key={verse?.text ?? e.id}>{verse?.text ?? e.tagline}</p>
          {!verse && <BoardFacts event={e} />}
        </div></div>
      </div>

      <p className="sr-only" role="status">{said || (verse ? `${verse.over}. ${verse.name}${verse.theme ? `, ${verse.theme}` : ""}. ${verse.text}` : "")}</p>
      {/* The arch opens on the first room while this rises, and the menu of ceremonies follows it. */}
      <header className="cs-intro"><div data-rest><Heading id="cel-title" title="Seven celebrations, one palace"><p>Every ceremony has its own room, its own colours and its own clothes. Come along with us.</p></Heading></div></header>
      {EV.map((ev, i) => (
        <article key={ev.id} id={ev.id} data-backdrop={ev.id} className="cs-event" aria-labelledby={`t-${ev.id}`} style={tones(ev)}>
          <div className="cs-rail"><div className="cs-act">
            <PalaceButton onClick={act} disabled={i !== at || busy}>{ev.id === "phera" && (rounds || turn) ? (rounds === 7 ? "Begin again" : "Walk the next phera") : ev.id === "mehendi" && hennaed && !cone ? "Draw it once more" : ev.activity.label}</PalaceButton>
            <button type="button" className="cs-more" onClick={() => jump(i)}>Day, place and colours <ChevronDown size={18} aria-hidden /></button>
          </div></div>
          <div className="cs-pin"><CeremonyCard event={ev} /></div>
        </article>
      ))}
    </section>
  );
}
