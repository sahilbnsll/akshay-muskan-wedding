/**
 * Turns the dressed bodies of the studio into live 3D figures:  node scripts/characters/figure/bake.mjs [look[.who] …]
 * Every cloth, jewel and hand is taken out of the studio as a smooth surface, told which bones it follows, and packed small.
 * The embroidery is not baked: the page lays the same thread on the same cloth, so it stays sharp however near one looks.
 */
import http from "node:http"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import zlib from "node:zlib"; import { spawn } from "node:child_process";
import { source } from "../studio/studio.mjs"; import { LOOKS } from "../studio/looks.mjs"; import { joints } from "../studio/rig.mjs"; import { B, fingers } from "./bones.mjs"; import { REST } from "./rest.mjs";
const small = process.argv.includes("small"), args = process.argv.slice(2).filter((a) => a !== "small"), OUT = "public/assets/characters/figure"; fs.mkdirSync(OUT, { recursive: true });
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")).replace(/%20/g, " ");
const jobs = []; for (const look in LOOKS) for (const who of ["groom", "bride"]) { const id = `${look}.${who}`; if (args.length && !args.some((a) => (a.includes(".") ? id === a : look === a))) continue; const d = LOOKS[look][who].d, seat = +(d.SIT ?? 0), j = joints(who, REST(who, !!d.SIT), seat); jobs.push({ id, look, who, seat, J: j.J, HP: j.HP, k: small ? 1.45 : 1, hem: +d.HEM, kali: parseFloat(d.KALI ?? 0) }); }
const page = `<!doctype html><script type="module">import "/mesh.js";</script>`;
let ed; const srv = http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, "http://x"), ch = []; for await (const c of rq) ch.push(c); const b = Buffer.concat(ch), js = (t) => rs.setHeader("content-type", "text/javascript").end(t);
  if (u.pathname === "/") return rs.setHeader("content-type", "text/html").end(page); if (u.pathname === "/mesh.js") return js(fs.readFileSync(path.join(here, "mesh.js"))); if (u.pathname === "/bones.mjs") return js(fs.readFileSync(path.join(here, "bones.mjs")));
  if (u.pathname === "/jobs") return rs.end(JSON.stringify(jobs)); if (u.pathname === "/src") { const j = jobs[+u.searchParams.get("j")]; return rs.end(source(j.look, j.who).replace("#version 300 es\n", `#version 300 es\n#define ${u.searchParams.get("m")}\n`)); }
  if (u.pathname === "/say") { console.log(b.toString()); return rs.end(); }
  if (u.pathname === "/done") { const j = jobs[+u.searchParams.get("j")], z = zlib.gzipSync(b, { level: 9 }); fs.writeFileSync(path.join(OUT, `${j.look}-${j.who}${small ? "-s" : ""}.bin`), z); console.log(`${j.id} ${(b.length / 1024) | 0} KB, packed ${(z.length / 1024) | 0} KB`); return rs.end(); }
  rs.end(); if (u.pathname === "/end") { ed.kill(); srv.close(); process.exit(0); }
}).listen(0, "127.0.0.1", () => { ed = spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless=new", "--use-angle=" + (process.env.ANGLE ?? "vulkan"), "--ignore-gpu-blocklist", "--disable-gpu-watchdog", `--user-data-dir=${os.tmpdir()}/figure-${process.env.LANE ?? "a"}`, `http://127.0.0.1:${srv.address().port}/`], { stdio: "ignore" }); });
setTimeout(() => { console.log("gave up"); ed?.kill(); process.exit(1); }, 25 * 60000); void B; void fingers;
