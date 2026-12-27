import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { isFlower, tidy, type Wish } from "./wishes";

/**
 * Where wishes are kept. Server only.
 *   WISHES_WEBHOOK_URL   a Google Sheet through Apps Script, or any address that speaks the same JSON (docs/WISHES_SETUP.md)
 *   WISHES_STORAGE=file  data/wishes.jsonl, for your own server. Also what `npm run dev` uses when nothing is connected.
 */
const hook = process.env.WISHES_WEBHOOK_URL, file = path.join(process.cwd(), "data", "wishes.jsonl");
const toFile = !hook && (process.env.WISHES_STORAGE === "file" || process.env.NODE_ENV === "development");
export const connected = Boolean(hook) || toFile;

const FRESH = 20_000; // a full wall is asked for again after this many ms
let known: { at: number; list: Wish[] } | null = null, coming: Promise<Wish[]> | null = null;

async function ask(body: object): Promise<{ wishes?: unknown }> {
  const res = await fetch(hook!, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, secret: process.env.WISHES_WEBHOOK_SECRET ?? "" }), signal: AbortSignal.timeout(15000), cache: "no-store" });
  const reply = await res.json().catch(() => null);
  if (!res.ok || reply?.ok !== true) throw new Error(`the wishes store did not confirm (HTTP ${res.status})`);
  return reply;
}
/** The couple may edit their sheet by hand, so every line is read with care. */
function read(raw: unknown, i: number): Wish | null {
  const r = (raw ?? {}) as Record<string, unknown>, name = tidy(r.name).slice(0, 80), text = tidy(r.text).slice(0, 2000), at = new Date(String(r.at ?? ""));
  return name && text && !r.hidden ? { id: tidy(r.id) || `line-${i}`, name, text, flower: isFlower(r.flower) ? r.flower : "marigold", at: Number.isNaN(+at) ? "" : at.toISOString() } : null;
}
async function fetchAll(): Promise<Wish[]> {
  const raw: unknown[] = hook ? (((await ask({ action: "list" })).wishes as unknown[]) ?? []) : (await readFile(file, "utf8").catch((e) => { if (e.code === "ENOENT") return ""; throw e; })).split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } });
  if (!Array.isArray(raw)) throw new Error("the wishes store did not send a list");
  const seen = new Set<string>(); return raw.map(read).filter((w): w is Wish => !!w && !seen.has(w.id) && !!seen.add(w.id)).sort((a, b) => b.at.localeCompare(a.at));
}
/** Every wish on the wall, the newest first. If the store is away for a moment, the wall as it was last seen. */
export async function allWishes(): Promise<Wish[]> {
  if (known && Date.now() - known.at < FRESH) return known.list;
  coming ??= fetchAll().then((list) => { known = { at: Date.now(), list }; return list; }).finally(() => { coming = null; });
  try { return await coming; } catch (e) { if (known) { console.error("Wishes not refreshed:", e instanceof Error ? e.message : e); return known.list; } throw e; }
}
/** Returns only once the store has confirmed. A second try with the same id is not kept twice. */
export async function keepWish(w: Wish) {
  if (hook) await ask({ action: "save", ...w });
  else if (!(await fetchAll()).some((x) => x.id === w.id)) { await mkdir(path.dirname(file), { recursive: true }); await appendFile(file, JSON.stringify(w) + "\n", "utf8"); }
  if (known && !known.list.some((x) => x.id === w.id)) known.list = [w, ...known.list];
}
