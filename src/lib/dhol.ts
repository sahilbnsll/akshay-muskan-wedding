"use client";
/** A few bars of dhol, synthesised in the browser: no recording, so nothing to license. Only ever plays on a tap. */
import { BEAT, startBeat } from "./beat";
let ctx: AudioContext | null = null;
export function playDhol(bars = 2) {
  try {
    ctx ??= new AudioContext(); void ctx.resume();
    const c = ctx, out = c.createGain(), t0 = c.currentTime + 0.03; out.gain.value = 0.32; out.connect(c.destination);
    const hit = (t: number, low: boolean, v: number) => {
      const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(low ? 150 : 420, t); o.frequency.exponentialRampToValueAtTime(low ? 58 : 250, t + 0.12);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + (low ? 0.34 : 0.13)); o.connect(g).connect(out); o.start(t); o.stop(t + 0.4);
      if (low) return;
      const n = c.createBufferSource(), b = c.createBuffer(1, 1800, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
      const ng = c.createGain(); ng.gain.value = v * 0.3; n.buffer = b; n.connect(ng).connect(out); n.start(t);
    };
    startBeat(performance.now() + 30); // and they dance to it
    const bar = [1, 0, 2, 2, 1, 0, 2, 0, 1, 2, 2, 1, 1, 0, 2, 2], step = BEAT / 4;
    for (let b = 0; b < bars; b++) bar.forEach((k, i) => k && hit(t0 + (b * 16 + i) * step, k === 1, i % 4 === 0 ? 1 : 0.7));
  } catch { /* no sound available: the celebration goes on */ }
}
