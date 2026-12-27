export async function unzip(url: string) { const r = await fetch(url); if (!r.ok) throw Error(`${r.status} ${url}`); return new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }
/** Unpacks what scripts/characters/figure/mesh.js packed. */
export function unpack(buf: ArrayBuffer) {
  const [magic, n, ni, nt] = new Uint32Array(buf, 0, 4); if (magic !== 0x46494731) throw Error("not a figure"); const info = new Float32Array(buf, 16, 86), by = new Uint8Array(buf, 16 + 344); let at = 0;
  const lace = (k: number) => { const o = new Uint8Array(n * k); for (let c = 0; c < k; c++) for (let i = 0; i < n; i++) o[i * k + c] = by[at++]; return o; };
  const pos = new Int16Array(lace(6).buffer); for (let i = 3; i < pos.length; i++) pos[i] += pos[i - 3]; const nor = new Int8Array(lace(4).buffer), mat = lace(2), bo = lace(4), we = lace(4), idx = new Uint32Array(ni); let last = 0; const end = at + nt;
  for (let i = 0; at < end; i++) { let v = 0, s = 0, b; do { b = by[at++]; v |= (b & 127) << s; s += 7; } while (b & 128); last += v & 1 ? -((v + 1) >> 1) : v >> 1; idx[i] = last; }
  return { info, pos, nor, mat, bo, we, idx };
}
