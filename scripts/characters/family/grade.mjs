/**
 * A photographer's touch-up on a finished face: light on the skin, a cleaner line of beard and brows, clearer eyes. The features are not moved.
 *   node scripts/characters/family/grade.mjs [name …]     reads family/pristine, writes public/assets/characters/figure, and the colour of the hands
 */
import fs from "node:fs"; import sharp from "sharp";
/** light: how much brighter the skin; cool: how much of the orange goes; edge: how crisp hair, beard and brows; shine: the eyes and the smile. */
const WISH = { sahil: { light: 0.34, cool: 0.10, edge: 0.55, shine: 0.10 } };
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(WISH), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** How much this colour is skin, 0 to 1. */
const skin = (r, g, b) => { const v = Math.max(r, g, b), m = Math.min(r, g, b), s = v ? (v - m) / v : 0; if (r < g || g < b * 0.92) return 0; const h = v === m ? 0 : (60 * (g - b)) / (v - m); return ss(0.24, 0.46, v) * ss(0.14, 0.30, s) * ss(10, 17, h) * (1 - ss(36, 46, h)); };
function light(r, g, b, w, k) { // brighter as if by more light, not by white paint: the shadows of the face stay
  if (!w) return [r, g, b]; const lum = 0.3 * r + 0.59 * g + 0.11 * b, up = (x) => x + k.light * w * x * (1 - x) * 1.25, c = [up(r), up(g), up(b)], l2 = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; void lum; return [l2 + (c[0] - l2) * (1 - k.cool * w), l2 + (c[1] - l2) * (1 - k.cool * w * 0.7), l2 + (c[2] - l2) * (1 - k.cool * w * 1.15)];
}
for (const n of names) {
  const k = WISH[n];
  for (const part of ["face", "round"]) {
    const src = `scripts/characters/family/pristine/${n}-${part}.webp`, { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), soft = await sharp(src).ensureAlpha().blur(2.2).raw().toBuffer(), wide = await sharp(src).ensureAlpha().blur(1.1).raw().toBuffer(), out = Buffer.from(data);
    for (let i = 0; i < data.length; i += 4) {
      let [r, g, b] = [0, 1, 2].map((c) => data[i + c] / 255); const [sr, sg, sb] = [0, 1, 2].map((c) => wide[i + c] / 255), w = skin(sr, sg, sb), v = Math.max(r, g, b), s = v ? (v - Math.min(r, g, b)) / v : 0;
      const d = [0, 1, 2].map((c) => (data[i + c] - soft[i + c]) / 255), dark = 1 - ss(0.16, 0.5, v); r += d[0] * k.edge * (0.35 + 0.65 * dark) * (1 - 0.6 * w); g += d[1] * k.edge * (0.35 + 0.65 * dark) * (1 - 0.6 * w); b += d[2] * k.edge * (0.35 + 0.65 * dark) * (1 - 0.6 * w);
      [r, g, b] = light(clamp(r), clamp(g), clamp(b), w, k);
      const white = ss(0.55, 0.8, v) * (1 - ss(0.10, 0.26, s)); r += white * k.shine * (1 - r); g += white * k.shine * (1 - g); b += white * k.shine * 1.15 * (1 - b);
      const hair = (1 - ss(0.10, 0.30, v)) * (1 - w); r *= 1 - 0.14 * hair; g *= 1 - 0.14 * hair; b *= 1 - 0.12 * hair;
      out[i] = Math.round(clamp(r) * 255); out[i + 1] = Math.round(clamp(g) * 255); out[i + 2] = Math.round(clamp(b) * 255);
    }
    await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 90, alphaQuality: 95, effort: 6, smartSubsample: true }).toFile(`public/assets/characters/figure/${n}-${part}.webp`);
  }
  // the hands follow the face
  const f = "scripts/characters/family/skins.json", all = JSON.parse(fs.readFileSync(f, "utf8")), own = JSON.parse(fs.readFileSync("scripts/characters/family/pristine/skins.json", "utf8"))[n], g = (x) => x ** (1 / 2.2), c = light(g(own[0]), g(own[1]), g(own[2]), 1, k).map((x) => +clamp(x ** 2.2).toFixed(4)); all[n] = c; fs.writeFileSync(f, JSON.stringify(all) + "\n"); console.log(n, "hands", own, "→", c);
}
