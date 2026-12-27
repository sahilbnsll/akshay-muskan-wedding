import { allWishes, connected, keepWish } from "@/lib/wishStore";
import { validateWish, type Wish, type WishPage } from "@/lib/wishes";

const no = (code: string, status: number, more: object = {}) => Response.json({ ok: false, code, ...more }, { status });

/** One page of the wall: /api/wishes?page=2&size=6 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, num = (k: string, or: number, max: number) => Math.min(max, Math.max(1, Math.floor(Number(q.get(k))) || or));
  try {
    const all = connected ? await allWishes() : [], size = num("size", 6, 12), pages = Math.ceil(all.length / size), page = Math.min(num("page", 1, 1e6), Math.max(1, pages));
    return Response.json({ ok: true, wishes: all.slice((page - 1) * size, page * size), page, pages, total: all.length } satisfies WishPage, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Wishes not read:", e instanceof Error ? e.message : e);
    return no("store_failed", 502);
  }
}

/** One address cannot flood the wall. Generous, because a whole wedding may share one Wi-Fi. Kept in memory only. */
const sent = new Map<string, number[]>(), WINDOW = 600_000, MOST = 40;
function tooMany(req: Request) {
  const who = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "here", now = Date.now(), recent = (sent.get(who) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MOST) return true; if (sent.size > 5000) sent.clear();
  sent.set(who, [...recent, now]); return false; // only wishes that were let through count, so trying again does not prolong the wait
}

/** Keeps a wish. It only answers { ok: true } once the store has confirmed. */
export async function POST(req: Request) {
  // only this page's own letter speaks JSON to us, and a wish is never this long
  if (!req.headers.get("content-type")?.startsWith("application/json") || Number(req.headers.get("content-length") ?? 0) > 8192) return no("bad_request", 400);
  let body: Record<string, unknown>;
  try { const raw = await req.text(); if (raw.length > 8192) return no("bad_request", 400); body = JSON.parse(raw); } catch { return no("bad_request", 400); }
  if (!body || typeof body !== "object") return no("bad_request", 400);
  if (body.website) return no("rejected", 400); // honeypot
  const { data, errors } = validateWish(body);
  if (Object.keys(errors).length) return no("invalid", 422, { errors });
  if (!connected) return no("not_configured", 503);
  if (tooMany(req)) return no("too_many", 429);
  // the letter chooses the id, so that trying again after a lost answer does not hang the same wish twice
  const id = typeof body.id === "string" && /^[\w-]{16,48}$/.test(body.id) ? body.id : crypto.randomUUID(), wish: Wish = { id, ...data, at: new Date().toISOString() };
  try { await keepWish(wish); } catch (e) { console.error("Wish not saved:", e instanceof Error ? e.message : e); return no("store_failed", 502); }
  return Response.json({ ok: true, wish });
}
