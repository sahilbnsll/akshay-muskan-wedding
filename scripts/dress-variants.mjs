/**
 * Alternative dress colours for the bride. Only fabric pixels change: her face, hair,
 * skin, jewellery, bouquet and shoes are copied across untouched.
 * Output: public/assets/characters/original/bride-<name>.webp  +  docs/dress-options.jpg
 */
import sharp from "sharp";
const { data, info } = await sharp("public/assets/bride-chibi.png").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const inside = (P, x, y) => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [xa, ya] = P[a], [xb, yb] = P[b]; if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) c = !c; } return c; };
const step = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const HEM = [[0,806],[12,807],[22,811],[38,814],[39,821],[50,823],[60,827],[75,826],[85,829],[100,827],[103,832],[120,834],[140,834],[160,833],[170,836],[180,837],[192,835],[205,836],[215,836],[225,833],[235,834],[245,829],[260,828],[275,830],[290,827],[300,825],[314,824],[317,816],[325,816],[340,809],[360,808]];
const hem = (x) => { let i = 1; while (i < HEM.length - 1 && HEM[i][0] < x) i++; const [a, b] = HEM[i - 1], [c, d] = HEM[i]; return b + ((d - b) * (x - a)) / (c - a); };
const BODICE = [[131,344],[140,338],[150,332],[160,331],[175,333],[190,339],[206,350],[218,340],[230,332],[240,331],[250,335],[257,345],[261,360],[261,376],[258,400],[200,420],[172,466],[167,463],[155,454],[145,446],[135,440],[131,427],[126,399],[125,395],[134,395],[136,392],[131,381],[128,370],[129,355]];
const SKIRT = [[112,473],[125,480],[140,486],[155,491],[170,498],[185,507],[200,516],[212,519],[225,521],[240,519],[250,512],[256,503],[260,492],[262,486],[285,486],[360,700],[360,840],[0,840],[0,700]];
const BOUQUET = [[171,447],[172,432],[176,420],[179,411],[183,404],[192,399],[200,396],[207,389],[212,391],[219,386],[232,385],[243,389],[250,398],[262,399],[290,400],[290,484],[170,470]];
const SPRIGS = [[[202,372],[206,364],[213,368],[217,384],[213,392],[205,394]], [[190,386],[195,377],[201,380],[203,394],[199,402],[190,402]], [[244,392],[250,376],[257,371],[260,378],[258,398],[248,400]]];
const STEMS = [[200,517],[233,520],[235,542],[225,546],[209,544],[195,536]];

// Fabric mask (feathered) and embroidery mask
const hard = new Float32Array(N), gold = new Float32Array(N), lum = new Float32Array(N), zoneOf = new Uint8Array(N);
for (let y = 325; y < 840; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], X = x + 0.5, Y = y + 0.5;
  lum[i] = 0.3 * r + 0.59 * g + 0.11 * b;
  const cloth = (inside(BODICE, X, Y) && !inside(BOUQUET, X, Y) && !SPRIGS.some((P) => inside(P, X, Y))) || (inside(SKIRT, X, Y) && Y < hem(X) && !inside(STEMS, X, Y));
  if (!cloth) continue;
  const leaf = y < 545 ? Math.max(step(0.8, 0.95, g / Math.max(r, 1)), y < 480 ? step(0.64, 0.76, g / Math.max(r, 1)) * step(0.66, 0.8, b / Math.max(g, 1)) : 0) : 0;
  hard[i] = 1 - leaf;
  const zone = (y < 400 || (y > 484 && y < 592 && (x < 168 || x > 245))) && y < 592;
  zoneOf[i] = zone && (y < 400 || (x > 118 && x < 168) || (x > 250 && x < 282)) ? 1 : 0;
  gold[i] = zone ? step(0.36, 0.5, (g - b) / Math.max(r - b, 1)) * step(95, 135, lum[i]) : 0;
}
// Embroidery is also the brightest thread in its neighbourhood, even where its hue is washed out.
for (let y = 330; y < 592; y++) for (let x = 6; x < W - 6; x++) {
  const i = y * W + x; if (!zoneOf[i] || hard[i] < 0.6) continue;
  let s = 0, n = 0; for (let dy = -6; dy <= 6; dy += 2) for (let dx = -6; dx <= 6; dx += 2) { const j = i + dy * W + dx; if (hard[j] > 0.6) { s += lum[j]; n++; } }
  gold[i] = Math.max(gold[i], step(6, 30, lum[i] - s / n));
}
// Take in the thin line of old fabric colour that is left where the cloth meets skin and stems.
for (let pass = 0; pass < 2; pass++) { const add = []; for (let y = 330; y < 838; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (hard[i] > 0.5) continue; const r = data[i * 4], g = data[i * 4 + 1]; if ((r - g) / Math.max(r, 1) > 0.5 && !inside(BOUQUET, x + 0.5, y + 0.5) && y < hem(x) && (hard[i - 1] > 0.5 || hard[i + 1] > 0.5 || hard[i - W] > 0.5 || hard[i + W] > 0.5)) add.push(i); } add.forEach((i) => { hard[i] = 1; }); }
const mask = new Float32Array(N);
for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx; if (X < 0 || X >= W) continue; const k = dx || dy ? 1 : 3; s += hard[(y + dy) * W + X] * k; n += k; } mask[y * W + x] = hard[y * W + x] ? Math.min(1, s / n + 0.12) : (s / n) * 0.35; }

const ramp = (stops, l) => { let i = 1; while (i < stops.length - 1 && stops[i][0] < l) i++; const [a, A] = stops[i - 1], [b, B] = stops[i], t = Math.max(0, Math.min(1, (l - a) / (b - a))); return A.map((v, k) => v + (B[k] - v) * t); };
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const R = (...c) => [18, 55, 95, 130, 170, 215].map((l, i) => [l, hex(c[i])]);
const GOLD = R("#5a3608", "#8f5f1a", "#c8963c", "#e6bf6a", "#f8e2a4", "#fff6d8");
const VARIANTS = {
  maroon: { label: "Bridal maroon and gold", cloth: R("#2a0409", "#5c0a18", "#8f1428", "#b02a3b", "#cf5a62", "#eaa3a0"), butis: 1 },
  rani: { label: "Rani pink and gold", cloth: R("#3d0420", "#7d0b45", "#b9176a", "#d63a86", "#ea78ab", "#f8bcd5"), butis: 1 },
  ivory: { label: "Ivory and gold", cloth: R("#7d6448", "#b59a78", "#e0cdb0", "#f2e6d0", "#fbf4e6", "#fffdf7"), butis: 1 },
};

/** Zari work: a woven border along the hem, a waistband, and small scattered motifs. Returns 0..1. */
function zari(x, y) {
  const d = hem(x) - y, line = (c, w) => 1 - step(w - 0.6, w + 0.6, Math.abs(d - c));
  if (y > 700) {
    if (d < 58) {
      const u = (((x - 180) / 17) % 1 + 1) % 1 - 0.5, px = u * 17, py = d - 31;
      const petal = Math.hypot(px, py * 0.72), diamond = Math.abs(px) * 1.15 + Math.abs(py) * 0.62;
      const v = (((x - 180) / 8.5) % 1 + 1) % 1 - 0.5, scallop = Math.hypot(v * 8.5, d - 50);
      return Math.max(line(15, 2.1), line(20.5, 0.8), line(42, 0.8), line(46, 1.7), 1 - step(3, 4.2, petal), step(5.8, 6.8, diamond) * (1 - step(7.8, 8.8, diamond)), 1 - step(1.9, 3, scallop));
    }
  }
  if (y > 560 && d >= 74) { // butis, spreading out with the skirt
    const k = (y - 380) / 430, cx = 182, row = (hem(x) - y - 74) / 46, r0 = Math.floor(row), gy = (row - r0 - 0.5) * 46;
    const sp = 47 * k + 8, col = (x - cx) / sp + (r0 % 2 ? 0.5 : 0), gx = (col - Math.floor(col) - 0.5) * sp;
    const a = Math.atan2(gy, gx), q = Math.hypot(gx, gy), rad = 3.1 + 2.2 * Math.abs(Math.cos(2 * a));
    return Math.max((1 - step(rad - 0.8, rad + 0.5, q)) * step(0.8, 1.7, q), 0) * 0.92;
  }
  if (y > 434 && y < 448 && x < 174) return 1 - step(2.2, 3.4, Math.abs(y - (437.5 + (x - 135) * 0.09)));
  return 0;
}

const cards = [["Current: terracotta", await sharp("public/assets/bride-chibi.png").png().toBuffer()]];
for (const [name, v] of Object.entries(VARIANTS)) {
  const out = Buffer.from(data);
  for (let i = 0; i < N; i++) {
    const m = mask[i]; if (!m || !data[i * 4 + 3]) continue;
    const x = i % W, y = (i / W) | 0, l = lum[i] || 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2];
    const cloth = ramp(v.cloth, l), g = Math.max(gold[i], hard[i] ? zari(x + 0.5, y + 0.5) : 0), foil = ramp(GOLD, gold[i] > 0.3 ? l : l * 1.12 + 14);
    for (let c = 0; c < 3; c++) out[i * 4 + c] = data[i * 4 + c] * (1 - m) + (cloth[c] * (1 - g) + foil[c] * g) * m;
  }
  const img = sharp(out, { raw: { width: W, height: H, channels: 4 } });
  await img.clone().webp({ quality: 90, alphaQuality: 95 }).toFile(`public/assets/characters/original/bride-${name}.webp`);
  cards.push([v.label, await img.clone().png().toBuffer()]);
}
// Comparison sheet, each beside the groom
const groom = await sharp("public/assets/groom-chibi.png").toBuffer(), CW = 690, CH = 1130;
await sharp({ create: { width: CW * 4, height: CH, channels: 3, background: "#f7ead6" } }).composite((await Promise.all(cards.map(async ([label, img], i) => [
  { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${CW - 24}" height="${CH - 24}"><rect width="100%" height="100%" rx="14" fill="${i % 2 ? "#efc9ba" : "#fbe3c4"}"/><text x="50%" y="${CH - 50}" text-anchor="middle" font-family="Georgia,serif" font-size="36" fill="#5a1522">${label}</text></svg>`), left: i * CW + 12, top: 12 },
  { input: groom, left: i * CW + 14, top: 32 }, { input: img, left: i * CW + 318, top: 111 },
]))).flat()).jpeg({ quality: 88 }).toFile("docs/dress-options.jpg");
