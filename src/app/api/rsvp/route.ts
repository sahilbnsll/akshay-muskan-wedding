import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { validateRsvp } from "@/lib/rsvp";

export const runtime = "nodejs";

/**
 * Receives an RSVP and stores it. It only answers { ok: true } once the store has confirmed.
 *   RSVP_WEBHOOK_URL  Google Apps Script (or any JSON endpoint answering { "ok": true })
 *   RSVP_STORAGE=file Appends to data/rsvps.jsonl. For local use or your own server only.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ ok: false, code: "bad_request" }, { status: 400 }); }
  if (!body || typeof body !== "object") return Response.json({ ok: false, code: "bad_request" }, { status: 400 });
  if (body.website) return Response.json({ ok: false, code: "rejected" }, { status: 400 }); // honeypot
  const { data, errors } = validateRsvp(body);
  if (Object.keys(errors).length) return Response.json({ ok: false, code: "invalid", errors }, { status: 422 });

  const record = { ...data, submittedAt: new Date().toISOString() };
  const hook = process.env.RSVP_WEBHOOK_URL;
  try {
    if (hook) {
      const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...record, secret: process.env.RSVP_WEBHOOK_SECRET ?? "" }), signal: AbortSignal.timeout(15000) });
      const reply = await res.json().catch(() => null);
      if (!res.ok || reply?.ok !== true) throw new Error(`RSVP webhook did not confirm (HTTP ${res.status})`);
    } else if (process.env.RSVP_STORAGE === "file") {
      const dir = path.join(process.cwd(), "data");
      await mkdir(dir, { recursive: true });
      await appendFile(path.join(dir, "rsvps.jsonl"), JSON.stringify(record) + "\n", "utf8");
    } else return Response.json({ ok: false, code: "not_configured" }, { status: 503 });
  } catch (e) {
    console.error("RSVP not saved:", e instanceof Error ? e.message : e);
    return Response.json({ ok: false, code: "store_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
