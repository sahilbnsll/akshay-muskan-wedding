/** The little marigold string under the header: one swag of real flowers (public/assets/decor/flowers.webp) as a picture that repeats. node scripts/palace/garland-tile.mjs */
import sharp from "sharp";
const S = 5, W = 64 * S, H = 20 * S, CELL = 160, sheet = "public/assets/decor/flowers.webp"; // 64 x 20 in the page, five times as fine
const put = async (row, col, d, x, y, turn = 0, up = 0.5) => {
  const w = Math.round(d * 1.25 * S); let im = await sharp(sheet).extract({ left: col * CELL, top: row * CELL, width: CELL, height: CELL }).toBuffer(); if (turn) im = await sharp(im).rotate(turn, { background: "#0000" }).extract((await centre(im, turn))).toBuffer();
  im = await sharp(im).resize(w, w, { kernel: "lanczos3" }).toBuffer(); const out = []; for (const dx of [-W, 0, W]) { const l = Math.round(x * S - w / 2 + dx), t = Math.round(y * S - w * up); if (l < W && l + w > 0) { const cl = Math.max(0, -l), ct = Math.max(0, -t), cw = Math.min(w - cl, W - Math.max(0, l)), ch = Math.min(w - ct, H - Math.max(0, t)); if (cw > 0 && ch > 0) out.push({ input: await sharp(im).extract({ left: cl, top: ct, width: cw, height: ch }).toBuffer(), left: Math.max(0, l), top: Math.max(0, t) }); } } return out;
};
const centre = async (im, turn) => { const m = await sharp(await sharp(im).rotate(turn, { background: "#0000" }).toBuffer()).metadata(); return { left: Math.floor((m.width - CELL) / 2), top: Math.floor((m.height - CELL) / 2), width: CELL, height: CELL }; };
const layers = [], n = 14, sag = (t) => 3.2 + 9.5 * 4 * t * (1 - t);
for (const [i, r] of [[3, 14], [7, 0], [11, -14]]) layers.push(...await put(7, i % 6, 7.5, (i / n) * 64, sag(i / n) + 1.2, r, 0.08));
for (const r of [32, -32, 0]) layers.push(...await put(7, 2, 9, 0, 4.4, r, 0.08));
for (let i = 1; i < n; i++) layers.push(...await put(i % 3 ? 0 : 1, (i * 5) % 6, 5.6, (i / n) * 64, sag(i / n)));
layers.push(...await put(1, 0, 8.4, 0, 4.3));
await sharp({ create: { width: W, height: H, channels: 4, background: "#0000" } }).composite(layers).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile("public/assets/ui/garland.webp"); console.log("garland.webp", (await sharp("public/assets/ui/garland.webp").metadata()).width);
