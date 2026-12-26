/**
 * Cuts the bride and groom out of the supplied couple artwork.
 * Source : public/assets/couple/chibi-couple-original.webp
 * Output : public/assets/{bride,groom}-chibi.png  +  public/assets/characters/*.webp
 *
 * The artwork itself is untouched: only the studio backdrop is removed.
 */
import sharp from "sharp";
import { existsSync } from "node:fs";

const SRC = "public/assets/couple/chibi-couple-original.webp";
if (!existsSync(SRC)) throw new Error(`Missing ${SRC}`);
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const px = (i, c) => data[i * 3 + c];

// 1. Background model: iterative smooth fill from known backdrop pixels, on a coarse grid.
const boxes = [ // generous silhouettes (x0,y0,x1,y1) that may contain a character
  [112, 195, 474, 1115], [445, 120, 782, 1118], [745, 1040, 810, 1110],
];
const inBox = (x, y) => boxes.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
const S = 8, gw = Math.ceil(W / S), gh = Math.ceil(H / S);
const bg = new Float32Array(gw * gh * 3), known = new Uint8Array(gw * gh);
for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
  const x = Math.min(W - 1, gx * S + 4), y = Math.min(H - 1, gy * S + 4), g = gy * gw + gx;
  const i = y * W + x;
  const sat = Math.max(px(i, 0), px(i, 1), px(i, 2)) - Math.min(px(i, 0), px(i, 1), px(i, 2));
  const lum = (px(i, 0) + px(i, 1) + px(i, 2)) / 3;
  known[g] = !inBox(x, y) || (sat < 34 && sat > 6 && lum > 128 && lum < 200) ? 1 : 0;
  for (let c = 0; c < 3; c++) bg[g * 3 + c] = known[g] ? px(i, c) : 165;
}
for (let it = 0; it < 900; it++) for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
  const g = gy * gw + gx; if (known[g]) continue;
  for (let c = 0; c < 3; c++) {
    let s = 0, n = 0;
    if (gx) { s += bg[(g - 1) * 3 + c]; n++; } if (gx < gw - 1) { s += bg[(g + 1) * 3 + c]; n++; }
    if (gy) { s += bg[(g - gw) * 3 + c]; n++; } if (gy < gh - 1) { s += bg[(g + gw) * 3 + c]; n++; }
    bg[g * 3 + c] = s / n;
  }
}
const bgAt = (x, y, c) => {
  const fx = Math.max(0, Math.min(gw - 1.001, (x - 4) / S)), fy = Math.max(0, Math.min(gh - 1.001, (y - 4) / S));
  const x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, g = y0 * gw + x0;
  return (bg[g * 3 + c] * (1 - u) + bg[(g + 1) * 3 + c] * u) * (1 - v) + (bg[(g + gw) * 3 + c] * (1 - u) + bg[(g + gw + 1) * 3 + c] * u) * v;
};

// 2. Distance to the backdrop. Shadows only darken, so chroma counts for more than luma near the floor.
const dist = new Float32Array(N);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x;
  const r = px(i, 0), g = px(i, 1), b = px(i, 2);
  const br = bgAt(x, y, 0), bb = bgAt(x, y, 2), bgr = bgAt(x, y, 1);
  const l = (r + g + b) / 3, bl = (br + bgr + bb) / 3, k = l / bl;
  const chroma = Math.hypot(r - br * k, g - bgr * k, b - bb * k);
  let dl = l - bl;
  if (y > 985 && dl < 0) dl = Math.min(0, dl + 62) * 1.4; // ignore soft floor shadow
  dist[i] = Math.hypot(chroma * 1.7, dl);
}

// 3. Flood the backdrop in from the border.
const T = 21, back = new Uint8Array(N), stack = [];
const push = (i) => { if (!back[i] && dist[i] < T) { back[i] = 1; stack.push(i); } };
for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
const flood = () => { while (stack.length) { const i = stack.pop(), x = i % W; if (x) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < N - W) push(i + W); } };
flood();
// Enclosed backdrop pockets (between arm and body, inside the bouquet).
const POCKETS = [[641, 139], [700, 600], [234, 618], [412, 657]];
const seen = new Uint8Array(N);
for (let i = 0; i < N; i++) if (!back[i] && !seen[i] && dist[i] < 15) {
  const st = [i], reg = [i]; seen[i] = 1; const ok = true;
  while (st.length) { const j = st.pop(); for (const k of [j - 1, j + 1, j - W, j + W]) if (k > 0 && k < N && !seen[k] && !back[k] && dist[k] < 19) { seen[k] = 1; st.push(k); reg.push(k); } }
  if (ok && POCKETS.some(([px0, py0]) => reg.includes(py0 * W + px0))) { console.log("pocket", i % W, (i / W) | 0, reg.length); for (const j of reg) back[j] = 1; }
}
// Hand-traced corrections where shoes / cuffs share the backdrop's colour.
const inside = (P, x, y) => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [xa, ya] = P[a], [xb, yb] = P[b]; if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) c = !c; } return c; };
const KEEP = [
  [[243,1020],[242,1045],[240,1062],[239,1090],[241,1101],[250,1106],[268,1108],[283,1105],[291,1097],[292,1088],[290,1078],[287,1070],[283,1050],[280,1030],[280,1020]],
  [[309,1020],[310,1028],[304,1035],[302,1044],[303,1054],[308,1063],[310,1075],[311,1087],[314,1088],[321,1088],[322,1078],[324,1071],[330,1084],[335,1095],[348,1099],[370,1100],[384,1098],[388,1092],[387,1085],[380,1076],[366,1060],[353,1038],[349,1020]],
  [[525,1030],[526,1040],[530,1041],[521,1052],[508,1063],[494,1071],[485,1079],[482,1088],[480,1095],[483,1100],[500,1101],[530,1100],[548,1096],[560,1089],[575,1089],[588,1085],[589,1072],[588,1060],[586,1046],[589,1044],[589,1030]],
  [[638,1030],[641,1048],[647,1050],[646,1070],[645,1078],[646,1092],[648,1098],[648,1106],[655,1110],[670,1112],[690,1111],[705,1108],[711,1101],[710,1088],[706,1076],[700,1062],[694,1050],[700,1048],[701,1030]],
  [[640,960],[699,960],[699,1000],[701,1020],[701,1036],[638,1036]],
  [[453,722],[457,724],[458,732],[470,731],[485,733],[497,736],[500,730],[500,724],[460,716]],
];
const DROP = [[[422,425],[445,425],[445,458],[422,458]], [[231,617],[243,622],[246,631],[232,624]], [[159,555],[161.5,555],[167,580],[163,582]], [[416,572],[418,576],[413,591],[409,591]], [[390,684],[399,679],[399,693],[391,693]]];
// Eucalyptus sprigs: [cx, cy, rx, ry, degrees], traced because the leaves nearly match the backdrop.
const LEAVES = [[409,608,5.2,8.2,0],[425,607,6.6,7.2,0],[414.5,619,8.6,4.8,42],[397,612,5,8.5,-10],[408,656,9,5.2,-28],[402.5,671,5.6,9.6,-8],[420,673,9.2,9.2,0]];
const SPRIG = [[[390,618],[402,622],[418,635],[419,639],[408,637],[402,631],[404,640],[404,648],[400,653],[401,659],[398,662],[390,662]], [[400,616],[408,614],[409,617],[401,621]]];
const inLeaf = (x, y) => LEAVES.some(([a, b, rx, ry, d]) => { const t = (d * Math.PI) / 180, u = (x - a) * Math.cos(t) + (y - b) * Math.sin(t), v = -(x - a) * Math.sin(t) + (y - b) * Math.cos(t); return (u / rx) ** 2 + (v / ry) ** 2 < 1; });
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, k = KEEP.some((P) => inside(P, x + 0.5, y + 0.5));
  if (x >= 395 && x < 440 && y >= 602 && y <= 690) { back[i] = inLeaf(x + 0.5, y + 0.5) || SPRIG.some((P) => inside(P, x + 0.5, y + 0.5)) ? 0 : 1; continue; }
  if (k) back[i] = 0; else if (y >= 1031 || (y >= 1022 && x > 474) || DROP.some((P) => inside(P, x, y))) { if (y >= 1036 || !(x > 520 && x < 705)) back[i] = 1; }
}

// 4. Keep the two largest components.
const label = new Int32Array(N); const comps = []; let id = 0;
for (let i = 0; i < N; i++) if (!back[i] && !label[i]) {
  id++; let n = 0, sx = 0; label[i] = id; const st = [i];
  while (st.length) { const j = st.pop(); n++; sx += j % W; const x = j % W;
    for (const k of [x ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (k >= 0 && k < N && !back[k] && !label[k]) { label[k] = id; st.push(k); } }
  comps.push({ id, n, cx: sx / n });
}
comps.sort((a, b) => b.n - a.n);
console.log("components", comps.slice(0, 6));
const two = comps.slice(0, 2).sort((a, b) => a.cx - b.cx);

// 5. Soft alpha at the edge + colour decontamination.
for (const [name, comp] of [["bride", two[0]], ["groom", two[1]]]) {
  const hard = new Float32Array(N); for (let i = 0; i < N; i++) hard[i] = label[i] === comp.id ? 1 : 0;
  const near = (i, r, want) => { const x = i % W, y = (i / W) | 0; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && hard[Y * W + X] === want) return true; } return false; };
  const out = Buffer.alloc(N * 4);
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  const sure = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (hard[i] && !near(i, 2, 0)) sure[i] = 1;
  for (let i = 0; i < N; i++) {
    const x = i % W, y = (i / W) | 0;
    let a = hard[i], col = [px(i, 0), px(i, 1), px(i, 2)];
    if (!sure[i] && (hard[i] || near(i, 1, 1))) {
      // local foreground colour = mean of nearest certain pixels
      let f = [0, 0, 0], n = 0;
      for (let r = 2; r <= 6 && !n; r += 2) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X;
        if (sure[j]) { f[0] += px(j, 0); f[1] += px(j, 1); f[2] += px(j, 2); n++; }
      }
      if (n && (y > 1031 || (x > 393 && x < 440 && y > 600 && y < 692))) { let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c += hard[i + dy * W + dx] || 0; a = Math.max(0, Math.min(1, (c / 9 - 0.2) / 0.7)); col = col.map((v, c) => v * a + (f[c] / n) * (1 - a)); }
      else if (n) {
        f = f.map((v) => v / n); const b = [0, 1, 2].map((c) => bgAt(x, y, c));
        const d = f.map((v, c) => v - b[c]); const dd = d.reduce((s, v) => s + v * v, 0);
        a = Math.max(0, Math.min(1, col.reduce((s, v, c) => s + (v - b[c]) * d[c], 0) / Math.max(dd, 1)));
        a = Math.max(0, Math.min(1, (a - 0.12) / 0.76));
        if (hard[i] && dd < 900) a = 1;
        if (a > 0.02) col = col.map((v, c) => Math.max(0, Math.min(255, (v - b[c] * (1 - a)) / a)));
        if (a < 0.7) col = col.map((v, c) => v * a + f[c] * (1 - a));
      } else a = hard[i] * 0.85;
    }
    out[i * 4] = col[0]; out[i * 4 + 1] = col[1]; out[i * 4 + 2] = col[2]; out[i * 4 + 3] = a * 255;
    if (a > 0.05) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  }
  const P = 10, box = { left: Math.max(0, x0 - P), top: Math.max(0, y0 - P) };
  box.width = Math.min(W, x1 + P) - box.left; box.height = Math.min(H, y1 + 2) - box.top;
  console.log(name, box);
  const cut = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).extract(box).png().toBuffer();
  await sharp(cut).png({ compressionLevel: 9 }).toFile(`public/assets/${name}-chibi.png`);
  await sharp(cut).webp({ quality: 90, alphaQuality: 95 }).toFile(`public/assets/characters/original/${name === "bride" ? "bride-terracotta" : name}.webp`);
}
