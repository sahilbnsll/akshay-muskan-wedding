"use client";
// A page for looking at the live figures while working on them: a strip of moments from any movement, and the still pictures.
// stills.mjs puts it into the app for as long as it needs it. By hand: copy it to src/app/zz-player/page.tsx and open
// /zz-player?look=bhaat&who=groom&act=bhangra&n=8&to=2 (acts are listed in src/lib/figure/moves.ts; also walk and circle).
import { useEffect } from "react";
import { draw, loadFigure, studio } from "@/lib/figure/body";
import { actor, leadOf, live, type Mood, type Trip } from "@/lib/figure/actor";
import { drawHead, headReady, loadHead } from "@/lib/figure/head";
import { circle, line } from "@/lib/figure/gait";
import { ACTS, type ActName } from "@/lib/figure/moves";
import type { Look, Who } from "@/lib/looks";
export default function P() {
  useEffect(() => { (async () => {
    const q = new URLSearchParams(location.search), n = (k: string, d: number) => +(q.get(k) ?? d), looks = (q.get("look") ?? "couture").split(",") as Look[], whos = (q.get("who") ?? "groom,bride").split(",") as Who[], acts = (q.get("act") ?? "rest").split(","), H = n("h", 420), count = n("n", 8), from = n("from", 0), to = n("to", 3), wide = n("wide", 6.6), tilt = n("tilt", 0.1), small = q.has("s");
    const el = document.createElement("canvas"), gl = el.getContext("webgl2", { antialias: true, premultipliedAlpha: true })!, hu = 10.9, W = Math.round((H * wide) / hu); el.width = W; el.height = H; const st = studio(gl, small), host = document.getElementById("zz")!; let ms = 0, shots = 0;
    for (const l of looks) for (const w of whos) { const [f, hd] = await Promise.all([loadFigure(st, l, w), loadHead(st, w)]); while (!headReady(st) || !st.thread || !f.prog.ready() || !st.dark.ready()) await new Promise((r) => setTimeout(r, 50));
      for (const act of acts) { const row = document.createElement("div"); row.className = "strip"; row.style.cssText = "display:flex"; host.append(row); const a = actor(l, w, 0); const walkTo = n("d", 9), path = act === "circle" ? circle(n("r", 3), w === "groom" ? Math.PI * 0.78 : Math.PI * 0.22) : line(0, 0, walkTo, n("dz", 0), 0, 0), lead = leadOf(w, path.S), trip: Trip | null = act === "walk" || act === "circle" ? { path, q: -lead } : null;
        const moods = ["idle", "glance", "celebrate", "greet", "talk", "act"]; const dt = 1 / 60, pre = 30; let t = 0; for (let i = 0; i < pre; i++) { t += dt; live(a, f.rest, { mood: "idle", dir: w === "groom" ? 1 : -1, haldi: 0, pointer: 0, trip: null, tilt }, t, dt); }
        if (act in ACTS) { a.was = { pose: a.out.slice(), turn: 0 }; a.fade = 0; a.into = ACTS[act as ActName].into ?? 0.5; a.now = { name: act as ActName, t: 0, e: 0 }; } const t0 = t; let k = 0; const mood = (moods.includes(act) ? act : "idle") as Mood;
        while (k < count) { const at = from + ((to - from) * k) / Math.max(1, count - 1); if (trip) trip.q = -lead + ((path.S + 2 * lead) * Math.min(1, (t - t0) / Math.max(0.01, to))); const v = live(a, f.rest, { mood, dir: w === "groom" ? 1 : -1, haldi: n("haldi", 0), pointer: 0, trip, tilt }, t, dt);
          if (t - t0 >= at - 1e-6) { const c = document.createElement("canvas"); c.width = W; c.height = H; c.style.cssText = `display:block;flex:none;outline:1px solid #0001;width:${W}px;height:${H}px`; row.append(c); const b = performance.now(); draw(st, { fig: f, built: v.built, head: (p, VP, _e, SM) => drawHead(st, hd, p, VP, SM, v.head, v.chest, v.sway, v.face), hem: v.hem, at: v.at, view: q.has("face") ? { x: -2, y: 5.2, w: 4, h: (4 * H) / W, tilt } : { x: -wide / 2, y: -0.75, w: wide, h: hu, tilt }, W, H }); c.getContext("2d")!.drawImage(el, 0, 0); ms += performance.now() - b; shots++; k++; }
          t += dt; } } }
    (window as unknown as Record<string, unknown>).still = async (l: Look, w: Who) => { const f = await loadFigure(st, l, w), hd = await loadHead(st, w); while (!headReady(st) || !st.thread || !f.prog.ready() || !st.dark.ready()) await new Promise((r) => setTimeout(r, 40)); el.width = 1800; el.height = 2280; const a = actor(l, w, 0), v = live(a, f.rest, { mood: "idle", dir: w === "groom" ? 1 : -1, haldi: 0, pointer: 0, trip: null, tilt: 0.1 }, 0.5, 0.001); a.face.smile = 0.35; draw(st, { fig: f, built: v.built, head: (p, VP, _e, SM) => drawHead(st, hd, p, VP, SM, v.head, v.chest, v.sway, v.face), hem: v.hem, at: v.at, view: { x: -4.5, y: -0.8, w: 9, h: 11.4, tilt: 0.1 }, W: 1800, H: 2280 }); const u = el.toDataURL("image/png"); f.drop(); return u; };
    document.title = `ok ${gl.getError()} ${shots} drawn, ${(ms / shots).toFixed(1)} ms each`;
  })().catch((e) => { document.getElementById("zz")!.textContent = String(e.stack ?? e); document.title = "FAIL " + e; }); }, []);
  return <div id="zz" style={{ position: "fixed", inset: 0, zIndex: 9999, background: "linear-gradient(#f3dfbd,#d9b482)", overflow: "auto", color: "#000" }} />;
}
