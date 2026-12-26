/** Renders the floral artwork (marigolds, roses, torans, garlands, petals) to WebP. Original artwork, no stock. */
import sharp from "sharp";
const OUT = "public/assets/decor";
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c) => `rgb(${c.join(",")})`;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let gid = 0;

function marigold(size, [deep, mid, tip]) {
  deep = hex(deep); mid = hex(mid); tip = hex(tip);
  let defs = "", body = ""; const id = `m${gid++}`, R = size / 2 * 0.94, c = size / 2;
  // 12 lighting directions x 6 rings
  const rings = 7;
  for (let r = 0; r < rings; r++) for (let d = 0; d < 12; d++) {
    const a = (d / 12) * Math.PI * 2, light = 0.5 + 0.5 * Math.cos(a - (-Math.PI * 0.68));
    const t = r / (rings - 1), k = 0.25 + light * 0.75;
    defs += `<linearGradient id="${id}${r}_${d}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${rgb(mix(deep, mid, 0.15))}"/><stop offset=".55" stop-color="${rgb(mix(deep, mid, 0.35 + k * 0.6))}"/><stop offset=".9" stop-color="${rgb(mix(mid, tip, k * (0.55 + t * 0.45)))}"/><stop offset="1" stop-color="${rgb(mix(mid, tip, k))}"/></linearGradient>`;
  }
  body += `<circle cx="${c}" cy="${c}" r="${R * 0.8}" fill="${rgb(deep)}"/>`;
  for (let r = 0; r < rings; r++) {
    const rad = R * (1 - r * 0.142), n = Math.round(17 - r * 1.7), len = R * (0.46 - r * 0.026), w = (Math.PI * 2 * rad / n) * 0.78, off = rnd() * 6;
    for (let i = 0; i < n; i++) {
      const a = ((i + off + (rnd() - 0.5) * 0.35) / n) * Math.PI * 2, L = len * (0.92 + rnd() * 0.16), x0 = rad - L;
      const d = ((Math.round((a / (Math.PI * 2)) * 12) % 12) + 12) % 12, h = w * (0.92 + rnd() * 0.2);
      const p = `M${x0} 0C${x0 + L * 0.3} ${-h * 0.62} ${x0 + L * 0.72} ${-h * 0.72} ${x0 + L * 0.92} ${-h * 0.46}Q${x0 + L * 1.04} ${-h * 0.3} ${x0 + L * 0.96} ${-h * 0.12}Q${x0 + L * 1.05} ${h * 0.08} ${x0 + L * 0.97} ${h * 0.2}Q${x0 + L * 1.02} ${h * 0.42} ${x0 + L * 0.86} ${h * 0.52}C${x0 + L * 0.6} ${h * 0.7} ${x0 + L * 0.3} ${h * 0.6} ${x0} 0Z`;
      const T = `translate(${c} ${c}) rotate(${(a * 180) / Math.PI})`;
      body += `<path d="${p}" transform="translate(${size * 0.008} ${size * 0.016}) ${T}" fill="${rgb(mix(deep, [40, 5, 0], 0.45))}" opacity=".45"/><path d="${p}" transform="${T}" fill="url(#${id}${r}_${d})"/>`;
    }
  }
  return `<defs>${defs}</defs>${body}`;
}
function rose(size, [deep, mid, tip]) {
  deep = hex(deep); mid = hex(mid); tip = hex(tip); const id = `r${gid++}`, c = size / 2, R = size * 0.41;
  let defs = "", body = "";
  for (let k = 0; k < 6; k++) defs += `<radialGradient id="${id}${k}" cx=".38" cy=".2" r=".95"><stop offset="0" stop-color="${rgb(mix(mid, tip, 1 - k * 0.1))}"/><stop offset=".5" stop-color="${rgb(mix(deep, mid, 0.95 - k * 0.08))}"/><stop offset="1" stop-color="${rgb(mix(deep, mid, 0.2))}"/></radialGradient>`;
  const rings = [[5, 1, 0.62], [5, 0.82, 0.56], [4, 0.62, 0.48], [3, 0.42, 0.4], [2, 0.24, 0.3]];
  rings.forEach(([n, rr, pr], k) => { for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + k * 0.9, d = R * rr * 0.5, x = c + Math.cos(a) * d, y = c + Math.sin(a) * d, r = R * pr;
    body += `<ellipse cx="${x + size * 0.006}" cy="${y + size * 0.018}" rx="${r}" ry="${r * 0.93}" fill="${rgb(mix(deep, [40, 5, 0], 0.4))}" opacity=".38"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.93}" transform="rotate(${(a * 180) / Math.PI} ${x} ${y})" fill="url(#${id}${k})"/><path d="M${x - r * 0.72} ${y - r * 0.5}A${r} ${r * 0.93} 0 0 1 ${x + r * 0.72} ${y - r * 0.5}" transform="rotate(${(a * 180) / Math.PI + 90} ${x} ${y})" fill="none" stroke="${rgb(tip)}" stroke-width="${size * 0.014}" stroke-linecap="round" opacity=".55"/>`;
  } });
  body += `<path d="M${c - R * 0.16} ${c}a${R * 0.16} ${R * 0.15} 0 1 1 ${R * 0.2} ${R * 0.14}a${R * 0.09} ${R * 0.09} 0 1 1 ${-R * 0.06} ${-R * 0.16}" fill="none" stroke="${rgb(deep)}" stroke-width="${size * 0.018}" stroke-linecap="round" opacity=".7"/>`;
  return `<defs>${defs}</defs>${body}`;
}
const leaf = (L, w, dark, light) => { const id = `l${gid++}`; return `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${light}"/><stop offset=".49" stop-color="${dark}"/><stop offset=".51" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><path d="M0 0C${w} ${L * 0.18} ${w * 0.95} ${L * 0.62} 0 ${L}C${-w * 0.95} ${L * 0.62} ${-w} ${L * 0.18} 0 0Z" fill="url(#${id})"/><path d="M0 4V${L * 0.9}" stroke="${light}" stroke-width="1.6" opacity=".7"/>`; };
const png = (inner, w, h = w) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`)).png().toBuffer();
const PAL = { orange: ["#a83206", "#e8740f", "#ffb63d"], yellow: ["#b86a04", "#efa51c", "#ffe07a"], terra: ["#7a2413", "#c95a37", "#f09a72"], blush: ["#b97a63", "#ecbfa9", "#fff0e4"] };
const S = {};
await Promise.all(Object.entries({ orange: marigold(240, PAL.orange), yellow: marigold(240, PAL.yellow), terra: rose(240, PAL.terra), blush: rose(240, PAL.blush) }).map(async ([k, v]) => { S[k] = await png(v, 240); }));
S.mango = await png(`<g transform="translate(60 4)">${leaf(232, 46, "#3f5a34", "#6f8a55")}</g>`, 120, 240);
S.euca = await png(`<path d="M80 236C78 160 84 80 96 14" stroke="#66806c" stroke-width="4" fill="none"/>${[[84, 200, -62, 46], [82, 186, 64, 48], [83, 146, -58, 44], [84, 130, 60, 42], [87, 96, -54, 36], [89, 78, 58, 34], [93, 46, -44, 28], [94, 34, 48, 26], [96, 22, 4, 22]].map(([x, y, r, l]) => `<g transform="translate(${x} ${y}) rotate(${r + 180})">${leaf(l * 1.25, l * 0.52, "#6d8a75", "#a5bba6")}</g>`).join("")}`, 160, 240);
S.jas = await png(`<radialGradient id="j" cx=".35" cy=".3"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#e2d3b6"/></radialGradient><circle cx="30" cy="30" r="27" fill="url(#j)"/>`, 60);
const cache = new Map();
const at = async (k, x, y, size, rot = 0) => {
  const q = Math.round(rot / 15) * 15, key = `${k}|${Math.round(size)}|${q}`;
  if (!cache.has(key)) cache.set(key, sharp(await sharp(S[k]).resize({ height: Math.round(size) }).toBuffer()).rotate(q, { background: "#0000" }).png().toBuffer({ resolveWithObject: true }));
  const { data, info } = await cache.get(key);
  return { input: data, left: Math.round(x - info.width / 2), top: Math.round(y - info.height / 2), w: info.width, h: info.height };
};
const compose = async (w, h, items, file, q = 84) => {
  const P = 260, list = await Promise.all(items.map((a) => at(...a)));
  const big = await sharp({ create: { width: w + 2 * P, height: h + 2 * P, channels: 4, background: "#0000" } }).composite(list.map((l) => ({ input: l.input, left: l.left + P, top: l.top + P })).filter((l) => l.left >= 0 && l.top >= 0)).png().toBuffer();
  await sharp(big).extract({ left: P, top: P, width: w, height: h }).webp({ quality: q, alphaQuality: 88 }).toFile(`${OUT}/${file}`);
};
// Tileable toran: mango leaves + marigold row + swag + drops
const W = 640, toran = [];
for (let x = -40; x <= W + 40; x += 64) toran.push(["mango", x + 0, 78, 118, 0]);
for (let i = 0; i <= 32; i++) { const t = i / 32, x = t * W, y = 34 + Math.sin(t * Math.PI) * 128; toran.push([i % 4 === 0 ? "yellow" : "orange", x, y, 44, (i * 45) % 360]); }
for (let x = 0; x <= W; x += 32) toran.push([(x / 32) % 2 ? "yellow" : "orange", x, 16, 42, x % 360]);
for (const cx of [0, W]) for (let j = 0; j < 6; j++) toran.push([j === 5 ? "terra" : j % 2 ? "jas" : "orange", cx, 58 + j * 32, j === 5 ? 52 : j % 2 ? 20 : 40, j * 60]);
// Vertical strand
const strand = []; for (let j = 0; j < 26; j++) strand.push([j % 5 === 4 ? "jas" : j % 5 === 2 ? "yellow" : "orange", 40, 24 + j * 29, j % 5 === 4 ? 22 : 46, j * 45]);
strand.push(["mango", 40, 806, 74, 0], ["terra", 40, 776, 62, 0]);
// Corner cluster (top-left), density falls away along both edges
const corner = []; seed = 41;
const pts = []; for (let i = 0; i < 900 && pts.length < 46; i++) { const u = rnd() * 600, v = rnd() * 600; const edge = Math.min(u, v), far = Math.max(u, v); if (edge > 150 - far * 0.24 || far > 560) continue; const s = 128 - far * 0.13 + rnd() * 22; if (pts.some((p) => Math.hypot(p[0] - u, p[1] - v) < (p[2] + s) * 0.3)) continue; pts.push([u, v, s]); }
for (const [u, v, s] of pts) { const a = (Math.atan2(v, u) * 180) / Math.PI; for (const o of [-34, 30]) corner.push([rnd() > 0.35 ? "euca" : "mango", u + Math.cos(((a + o) * Math.PI) / 180) * s * 0.62, v + Math.sin(((a + o) * Math.PI) / 180) * s * 0.62, s * 1.15, a + o + (rnd() > 0.5 ? 90 : 90)]); }
pts.sort((a, b) => Math.max(b[0], b[1]) - Math.max(a[0], a[1])).forEach(([u, v, s], i) => corner.push([["terra", "orange", "blush", "terra", "yellow", "blush"][i % 6], u, v, s, (i * 45) % 360]));
// Low floral bank to stand in front of
const bank = []; seed = 99;
for (let i = 0; i < 54; i++) { const x = (i / 53) * 1200, d = Math.abs(x - 600) / 600; bank.push([i % 3 ? "euca" : "mango", x, 190 - d * d * 90 - rnd() * 30, 120 + rnd() * 40, (i % 3 ? 0 : 180) + (rnd() - 0.5) * 70]); }
for (let row = 0; row < 3; row++) for (let i = 0; i < 22; i++) { const x = ((i + (row % 2) * 0.5) / 21) * 1200, d = Math.abs(x - 600) / 600; bank.push([["orange", "terra", "yellow", "blush", "orange", "blush", "terra"][(i * 3 + row * 2) % 7], x, 205 + row * 40 - d * d * 70 + rnd() * 16, 74 + rnd() * 30, Math.round(rnd() * 24) * 15]); }
const petal = (id, [a, b, c], p) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs><path d="${p}" fill="url(#${id})"/>`;
const P1 = "M8 40C6 18 26 4 42 8C60 12 60 34 48 48C36 60 12 60 8 40Z", P2 = "M6 30C16 8 44 4 58 16C52 24 56 28 50 34C44 50 18 54 6 30Z";
const sheet = [[PAL.terra, P1], [PAL.blush, P1], [PAL.orange, P2], [PAL.yellow, P2]].map(([c, p], i) => `<g transform="translate(${i * 64} 0)">${petal("p" + i, c, p)}</g>`).join("");
await Promise.all([
  compose(W, 260, toran, "toran.webp"), compose(80, 850, strand, "strand.webp"), compose(640, 640, corner, "corner.webp", 80), compose(1200, 320, bank, "bank.webp", 80),
  ...["orange", "yellow", "terra", "blush"].map((k) => sharp(S[k]).resize(160).webp({ quality: 86 }).toFile(`${OUT}/${{ orange: "marigold-orange", yellow: "marigold-yellow", terra: "rose-terracotta", blush: "rose-blush" }[k]}.webp`)),
  sharp(await png(sheet, 256, 64)).webp({ quality: 88 }).toFile(`${OUT}/petals.webp`),
]);
