/**
 * Writes the drawings that the rooms repeat many times (src/components/rooms/art.tsx) as small files, so that the page itself stays light.
 *   node scripts/make-room-art.mjs   ->  public/assets/rooms/*.svg
 */
import { mkdir, writeFile } from "node:fs/promises";

const OUT = new URL("../public/assets/rooms/", import.meta.url);
/** [swags, drop] of every garland that art.tsx asks for. */
const GARLANDS = [[4, 2], [5, 3], [6, 3], [12, 3], [10, 3]];
const gold = '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdeebd"/><stop offset=".28" stop-color="#d6a045"/><stop offset=".5" stop-color="#f7dc97"/><stop offset=".74" stop-color="#a87022"/><stop offset="1" stop-color="#e9c26c"/></linearGradient>';
const n = (v) => String(+v.toFixed(1)), list = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join("");

/* ───────── a string of marigolds and mango leaves ───────── */
const flower = (id, a, b, c) => `<g id="${id}"><path fill="${a}" d="M0-10C2.6-10 3.5-8.600 4.200-7.800C5.600-8.200 7.800-7.200 7.900-5C9.600-4 10.200-1.800 8.900 0C10.200 1.800 9.600 4.200 7.700 5C7.500 7.300 5.600 8.300 3.900 7.800C2.700 9.800-.4 10.400-2.100 8.600C-4.200 9.700-6.800 8.400-6.900 6C-9 5.600-10.100 3-8.900 1C-10.400-.7-9.800-3.500-7.700-4.300C-7.800-6.800-5.400-8.300-3.500-7.600C-2.800-9.200-1.500-10 0-10Z"/><path fill="${b}" d="M0-7C1.900-7 2.500-5.900 3-5.300C4.300-5.500 5.700-4.500 5.500-3C6.900-2.200 7-.3 6 .7C6.600 2.200 5.600 3.900 4.100 4C3.600 5.600 1.700 6.300 .4 5.400C-1 6.500-3 5.900-3.500 4.400C-5.200 4.300-6.200 2.500-5.600 1C-6.900 0-6.700-2.100-5.200-2.900C-5.300-4.600-3.700-5.700-2.300-5.300C-1.800-6.400-1-7 0-7Z"/><circle r="3.1" fill="${c}"/><circle cx="-.8" cy="-.9" r="1.2" fill="#fff2b8" opacity=".7"/></g>`;
const FLOWERS = flower("w", "#c8570c", "#ec8a17", "#ffb93a") + flower("y", "#d98a08", "#f7b21c", "#ffdc6a");
const LEAVES = '<g id="l"><path transform="rotate(-26)" fill="#24573a" d="M0 2C-7 14-6 28 0 38C6 28 7 14 0 2Z"/><path transform="rotate(26)" fill="#2f6b45" d="M0 2C-7 14-6 28 0 38C6 28 7 14 0 2Z"/></g>';
function garland(swags, drop) {
  const w = 100, W = swags * w, sag = 26, per = 7;
  const bloom = (warm, x, y, s) => `<use href="#${warm ? "w" : "y"}" transform="translate(${n(x)} ${n(y)})scale(${s})"/>`;
  const strings = `<path fill="none" stroke="#7a5210" d="${list(swags, (k) => `M${k * w} 2Q${k * w + w / 2} ${sag * 2 + 2} ${(k + 1) * w} 2`)}"/>`;
  const swag = list(swags, (k) => list(per, (i) => { const t = (i + 0.5) / per; return bloom(i % 2 === 0, (k + t) * w, 2 + 4 * sag * t * (1 - t), 0.86); }));
  const hanging = list(swags + 1, (k) => { const c = drop - (k % 2 ? 1 : 0), y = c * 17; return `<g transform="translate(${k * w})"><use href="#l"/><path d="M0 0V${y + 14}" stroke="#7a5210"/>${list(c, (i) => bloom((i + k) % 2 === 1, 0, 6 + i * 17, 0.92))}<path d="M-4 ${y + 1}h8l-1.5 5h-5Z" fill="#b8862f"/><path d="M-3 ${y + 6}L-5 ${y + 19}H5L3 ${y + 6}Z" fill="#a83a55"/></g>`; });
  // 20 units more on both sides, for the flowers and leaves at the two ends (EDGE in art.tsx)
  const h = drop * 17 + 36; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W + 40}" height="${h}" viewBox="-20 -12 ${W + 40} ${h}"><defs>${FLOWERS}${LEAVES}</defs>${strings}${swag}${hanging}</svg>`;
}

/* ───────── the gold rim of an arched window: the outline is archPath() of src/components/ornaments.tsx ───────── */
function archPath(w, h, inset, foils = 4) {
  const cx = w / 2, half = cx - inset, rise = half * 0.86, spring = inset + rise + half * 0.16, f = n;
  const pt = (t) => { const a = (t * Math.PI) / 2; return [cx - half * Math.cos(a), spring - rise * Math.sin(a) * 0.93]; }, left = Array.from({ length: foils + 1 }, (_, i) => pt((i / foils) * 0.88));
  let d = `M${f(inset)} ${f(h)}L${f(inset)} ${f(spring)}`;
  for (let i = 1; i <= foils; i++) { const [ax, ay] = left[i - 1], [bx, by] = left[i], r = Math.hypot(bx - ax, by - ay) * 0.56; d += `A${f(r)} ${f(r)} 0 0 1 ${f(bx)} ${f(by)}`; }
  const [ex, ey] = left[foils], top = inset;
  d += `C${f(ex + half * 0.02)} ${f(ey - half * 0.1)} ${f(cx - half * 0.03)} ${f(top + half * 0.07)} ${f(cx)} ${f(top)}C${f(cx + half * 0.03)} ${f(top + half * 0.07)} ${f(w - ex - half * 0.02)} ${f(ey - half * 0.1)} ${f(w - ex)} ${f(ey)}`;
  for (let i = foils; i > 0; i--) { const [ax, ay] = left[i], [bx, by] = left[i - 1], r = Math.hypot(bx - ax, by - ay) * 0.56; d += `A${f(r)} ${f(r)} 0 0 1 ${f(w - bx)} ${f(by)}`; }
  return d + `L${f(w - inset)} ${f(h)}Z`;
}
const petal = "M0 0C-9-10-7-22 0-30C7-22 9-10 0 0Z", leaf = "M0 0C16-4 30 2 40 16C24 18 8 14 0 0Z";
/** Drawn far taller than any window is, so its head keeps its shape while the jambs run on to the floor. */
function rim(corners) {
  const H = 1400, edge = archPath(400, H, 9), line = archPath(400, H, 19);
  const carving = `<g fill="url(#g)"><g transform="translate(48 48)">${[0, 60, 120, 180, 240, 300].map((d) => `<path d="${petal}" transform="rotate(${d})translate(0-5)scale(.86)"/>`).join("")}<circle r="5.5" fill="#fff1c4"/></g><path d="${leaf}" transform="translate(78 26)"/><path d="${leaf}" transform="translate(126 20)scale(.62)"/><path d="${leaf}" transform="translate(26 78)rotate(90)scale(1-1)"/><path d="${leaf}" transform="translate(17 124)rotate(90)scale(.55-.55)"/><circle cx="160" cy="21" r="2.6"/><circle cx="172" cy="17" r="1.8"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="${H}" viewBox="0 0 400 ${H}" fill="none"><defs>${gold}</defs>${corners ? `${carving}<g transform="translate(400)scale(-1 1)">${carving}</g>` : ""}<path d="${edge}" stroke="url(#g)" stroke-width="14" stroke-linejoin="round"/><path d="${edge}" stroke="#7a4b10" stroke-width="4.6" stroke-opacity=".5"/><path d="${edge}" stroke="#fff3cf" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="0 10.5"/><path d="${line}" stroke="#4a0e18" stroke-width="4"/><path d="${line}" stroke="#f0d79c" stroke-width="1.3"/></svg>`;
}

/* ───────── a paper lantern let go into the night sky ───────── */
const LANTERN = '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="76" viewBox="0 0 60 76"><defs><radialGradient id="p" cx=".5" cy=".86" r=".95"><stop stop-color="#fff3c4"/><stop offset=".3" stop-color="#ffc85c"/><stop offset=".68" stop-color="#ee8130"/><stop offset="1" stop-color="#b9482a"/></radialGradient></defs><path d="M30 3C45 3 55 12 54 25C53 41 47 54 44 66H16C13 54 7 41 6 25C5 12 15 3 30 3Z" fill="url(#p)"/><path d="M30 3C22 14 20 40 24 66M30 3C38 14 40 40 36 66M9 38C22 43 38 43 51 38" fill="none" stroke="#8a3216" opacity=".45"/><path d="M15 65H45L43.5 71H16.5Z" fill="#8a3a18"/><path d="M30 52C34 59 34 64 30 67C26 64 26 59 30 52Z" fill="#fffbe6"/></svg>';

await mkdir(OUT, { recursive: true });
const files = { ...Object.fromEntries(GARLANDS.map(([s, d]) => [`swag-${s}-${d}.svg`, garland(s, d)])), "arch-rim.svg": rim(false), "arch-rim-carved.svg": rim(true), "sky-lantern.svg": LANTERN };
for (const [name, svg] of Object.entries(files)) { await writeFile(new URL(name, OUT), svg); console.log(name.padEnd(22), (svg.length / 1024).toFixed(1), "KB"); }
