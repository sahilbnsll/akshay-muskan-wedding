/** Takes a relative out of the studio backdrop of the supplied picture. Only the backdrop goes: every pixel of the person stays as it is. */
import sharp from "sharp";
export const SRC = (n) => `scripts/characters/family/source/${n}.webp`;
/** The picture with its backdrop made transparent, as raw RGBA. Gaps are only looked for `below` that line, so the light in an eye is never mistaken for one. */
export async function cut(name, below = 1e9, T = 17) {
  const { data, info } = await sharp(SRC(name)).resize(1500, 2000, { fit: "fill", kernel: "lanczos3" }).removeAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height, N = W * H, C = info.channels;
  // the backdrop is a soft gradient: a curved plane laid through the two outer strips and the top of the picture
  const f = (x, y) => { const u = x / W - 0.5, v = y / H - 0.5; return [1, u, v, u * u, u * v, v * v, u * u * v, u * v * v, v * v * v, u * u * u]; }, n = 10, coef = [];
  const pts = []; for (let y = 6; y < 1640; y += 14) for (let x = 6; x < W; x += 14) if (x < 230 || x > W - 230 || y < 80) pts.push([x, y]);
  for (let c = 0; c < 3; c++) { const A = Array.from({ length: n }, () => new Float64Array(n + 1)); for (const [x, y] of pts) { const b = f(x, y), t = data[(y * W + x) * C + c]; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += b[i] * b[j]; A[i][n] += b[i] * t; } } for (let i = 0; i < n; i++) { let p = i; for (let r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let j = i; j <= n; j++) A[r][j] -= k * A[i][j]; } } coef.push(A.map((r, i) => r[n] / r[i])); }
  const far = new Float32Array(N), bg = new Float32Array(3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const b = f(x, y), i = y * W + x; for (let c = 0; c < 3; c++) { let s = 0; for (let k = 0; k < n; k++) s += coef[c][k] * b[k]; bg[c] = s; } const r = data[i * C], g = data[i * C + 1], bl = data[i * C + 2], l = (r + g + bl) / (bg[0] + bg[1] + bg[2]); far[i] = Math.hypot(Math.hypot(r - bg[0] * l, g - bg[1] * l, bl - bg[2] * l) * 2.2, (l - 1) * 150); }
  const back = new Uint8Array(N), st = []; const push = (i) => { if (!back[i] && far[i] < T) { back[i] = 1; st.push(i); } }; for (let x = 0; x < W; x++) push(x); for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); } while (st.length) { const i = st.pop(), x = i % W; if (x) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < N - W) push(i + W); }
  // backdrop seen through a gap: between an arm and the body, inside a loop of hair
  const seen = new Uint8Array(N); for (let i = Math.round(Math.min(below, H)) * W; i < N; i++) if (!back[i] && !seen[i] && far[i] < 7) { const reg = [i]; seen[i] = 1; for (let k = 0; k < reg.length; k++) { const j = reg[k]; for (const q of [j - 1, j + 1, j - W, j + W]) if (q > 0 && q < N && !seen[q] && !back[q] && far[q] < 11) { seen[q] = 1; reg.push(q); } } if (reg.length > 260 && ((i / W) | 0) < 1500) for (const j of reg) back[j] = 2; }
  const out = Buffer.alloc(N * 4); for (let i = 0; i < N; i++) { out[i * 4] = data[i * C]; out[i * 4 + 1] = data[i * C + 1]; out[i * 4 + 2] = data[i * C + 2]; out[i * 4 + 3] = back[i] ? 0 : 255; }
  return { data: out, w: W, h: H, gaps: back };
}
