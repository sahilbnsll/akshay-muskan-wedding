export async function unzip(url: string) { const r = await fetch(url, { priority: "low" }); /* the still pictures stand in, so the rooms go first */ if (!r.ok) throw Error(`${r.status} ${url}`); return new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }
/** Unpacks what scripts/characters/figure/slim.mjs packed. The triangles of the figure come first, then the few that cast its shadow. */
export function unpack(buf: ArrayBuffer) {
  const [magic, n, ni, nt, nd, dt] = new Uint32Array(buf, 0, 6); if (magic !== 0x46494732) throw Error("not a figure"); const info = new Float32Array(buf, 24, 86), by = new Uint8Array(buf, 24 + 344); let at = 0;
  const lace = (k: number) => { const o = new Uint8Array(n * k); for (let c = 0; c < k; c++) for (let i = 0; i < n; i++) o[i * k + c] = by[at++]; return o; };
  const p3 = new Int16Array(lace(6).buffer), pos = new Int16Array(n * 4); for (let i = 3; i < p3.length; i++) p3[i] += p3[i - 3]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pos[i * 4 + c] = p3[i * 3 + c];
  const nor = new Int8Array(lace(4).buffer), m2 = lace(2), mat = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { mat[i * 4] = m2[i * 2]; mat[i * 4 + 1] = m2[i * 2 + 1]; } const bo = lace(4), we = lace(4), idx = new Uint32Array(ni + nd);
  for (const [from, end] of [[0, at + nt], [ni, at + nt + dt]]) for (let i = from, last = 0; at < end; i++) { let v = 0, s = 0, b; do { b = by[at++]; v |= (b & 127) << s; s += 7; } while (b & 128); last += v & 1 ? -((v + 1) >> 1) : v >> 1; idx[i] = last; }
  return { info, pos, nor, mat, bo, we, idx, body: ni };
}
