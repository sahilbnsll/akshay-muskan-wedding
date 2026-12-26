/** Edge-aware à-trous filter guided by the albedo, normals and depth of each pixel. Returns premultiplied RGBA. */
export function denoise(raw, W, H, spp, sharp = 1) {
  const N = W * H, A = N * 4, B = N * 8; let cur = new Float32Array(A); const al = new Float32Array(N), alb = new Float32Array(N * 3), nor = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const a = raw[i * 4 + 3] / spp; al[i] = a; if (a <= 0) continue; const k = 1 / (spp * a);
    for (let c = 0; c < 3; c++) { alb[i * 3 + c] = raw[A + i * 4 + c] * k; nor[i * 4 + c] = raw[B + i * 4 + c] * k; cur[i * 4 + c] = Math.log1p((raw[i * 4 + c] * k) / (alb[i * 3 + c] + 0.02)); } nor[i * 4 + 3] = raw[B + i * 4 + 3] * k; }
  const K = [0.375, 0.25, 0.0625];
  for (let it = 0; it < 4; it++) { const st = 1 << it, nx = new Float32Array(A), sl = (0.5 / Math.sqrt(it + 1)) / sharp;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (al[i] <= 0) continue; const i3 = i * 3, i4 = i * 4; let r = 0, g = 0, b = 0, w = 0; const cl = cur[i4] + cur[i4 + 1] + cur[i4 + 2], dz = nor[i4 + 3];
      for (let dy = -2; dy <= 2; dy++) { const yy = y + dy * st; if (yy < 0 || yy >= H) continue; for (let dx = -2; dx <= 2; dx++) { const xx = x + dx * st; if (xx < 0 || xx >= W) continue; const j = yy * W + xx; if (al[j] <= 0) continue; const j3 = j * 3, j4 = j * 4;
        const da = Math.abs(alb[i3] - alb[j3]) + Math.abs(alb[i3 + 1] - alb[j3 + 1]) + Math.abs(alb[i3 + 2] - alb[j3 + 2]); if (da > 0.3) continue;
        const dn = nor[i4] * nor[j4] + nor[i4 + 1] * nor[j4 + 1] + nor[i4 + 2] * nor[j4 + 2]; if (dn < 0.6) continue;
        const dd = Math.abs(dz - nor[j4 + 3]) / (0.02 * dz + 0.01), dl = Math.abs(cl - cur[j4] - cur[j4 + 1] - cur[j4 + 2]) / 3;
        const q = K[Math.abs(dx)] * K[Math.abs(dy)] * Math.exp(-da * 14 - (1 - dn) * 24 - Math.min(dd, 20) * 0.4 / st - dl / sl); r += cur[j4] * q; g += cur[j4 + 1] * q; b += cur[j4 + 2] * q; w += q; } }
      nx[i4] = r / w; nx[i4 + 1] = g / w; nx[i4 + 2] = b / w; }
    cur = nx; }
  const out = new Float32Array(A); for (let i = 0; i < N; i++) { const a = al[i]; out[i * 4 + 3] = a; for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.expm1(cur[i * 4 + c]) * (alb[i * 3 + c] + 0.02) * a; }
  return out;
}
