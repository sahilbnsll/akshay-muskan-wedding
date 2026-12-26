/** Synthesises an original placeholder loop (soft drone + plucked strings). No samples, no copyright. */
import { writeFileSync } from "node:fs";
const SR = 22050, BEAT = 0.75, BEATS = 32, N = Math.round(SR * BEAT * BEATS), out = new Float32Array(N);
let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
const pluck = (t, f, g, decay = 0.9968) => {
  const L = Math.round(SR / f), buf = Float32Array.from({ length: L }, rnd);
  for (let k = 0; k < 3; k++) for (let i = 0; i < L; i++) buf[i] = (buf[i] + buf[(i + 1) % L]) / 2; // soft mallet
  let p = 0; const start = Math.round(t * SR);
  for (let i = 0; i < SR * 3.4; i++) { const v = buf[p]; buf[p] = decay * 0.5 * (v + buf[(p + 1) % L]); p = (p + 1) % L; out[(start + i) % N] += v * g * Math.min(1, i / 60); }
};
const sa = 146.83, R = { S: 1, R: 9 / 8, G: 5 / 4, P: 3 / 2, D: 5 / 3, "S'": 2, "R'": 9 / 4, "G'": 5 / 2 };
[["G", 0], ["P", 1], ["D", 2], ["S'", 3], ["D", 4.5], ["P", 5], ["G", 6], ["R", 8], ["G", 9], ["P", 10], ["G", 11.5], ["R", 12], ["S", 13], ["P", 16], ["D", 17], ["S'", 18], ["R'", 19], ["G'", 20], ["R'", 21.5], ["S'", 22], ["D", 24], ["P", 25], ["G", 26], ["R", 27.5], ["S", 28], ["G", 30], ["R", 31]].forEach(([n, b]) => { pluck(b * BEAT, sa * 2 * R[n], 0.5); pluck(b * BEAT + 0.012, sa * 4 * R[n], 0.12, 0.993); });
for (let b = 0; b < BEATS; b += 4) [0.75, 1, 1, 0.5].forEach((r, i) => pluck((b + i) * BEAT, sa * r, 0.3, 0.9985));
for (let i = 0; i < N * 2; i++) { const j = i % N, e = Math.round(SR * 0.31); out[j] += i >= N ? 0 : out[(j - e + N) % N] * 0.22; }
let m = 0; for (const v of out) m = Math.max(m, Math.abs(v));
const b = Buffer.alloc(44 + N * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + N * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) b.writeInt16LE(Math.round((out[i] / m) * 0.7 * 32767), 44 + i * 2);
writeFileSync("public/assets/audio/placeholder-music.wav", b);
