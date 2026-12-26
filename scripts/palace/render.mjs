/**
 * Renders the palace artwork with a small path tracer (WebGL2, run in headless Edge).
 *   node scripts/palace/render.mjs <shot> [quality]     quality 1 = final, .25 = quick look
 * Shots live in shots.mjs, geometry in lib.glsl and scenes.glsl.
 */
import http from "node:http"; import { spawn, spawnSync } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import sharp from "sharp";
import { SHOTS } from "./shots.mjs"; import { denoise } from "./denoise.mjs";
const dir = path.dirname(process.argv[1]), [names, q = "1", outDir = "scripts/palace/out"] = process.argv.slice(2);
const lib = fs.readFileSync(path.join(dir, "lib.glsl"), "utf8") + fs.readFileSync(path.join(dir, "scenes.glsl"), "utf8"), tracer = fs.readFileSync(path.join(dir, "tracer.glsl"), "utf8");
fs.mkdirSync(outDir, { recursive: true });
// One browser per picture: a fresh GPU context each time is slower to start but never runs out.
if (names.includes(",")) { for (const n of names.split(",")) spawnSync(process.execPath, [process.argv[1], n, q, outDir], { stdio: "inherit" }); process.exit(); }
const page = `<!doctype html><script>(${async function run() {
  const jobs = await (await fetch("/jobs")).json(), c = document.createElement("canvas"), gl = c.getContext("webgl2", { antialias: false }); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend");
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  for (const j of jobs) { try {
    const t0 = performance.now(), W = j.w, H = j.h, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(v,0,1);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, j.src)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); const txs = [0, 1, 2].map((i) => { const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, tx, 0); return tx; }); gl.drawBuffers(txs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);
    gl.uniform2f(gl.getUniformLocation(p, "R"), W, H); const uF = gl.getUniformLocation(p, "F"), one = new Float32Array(4), compile = performance.now() - t0; let T = 256;
    for (let f = 0; f < j.spp; f++) { gl.uniform1i(uF, f + (j.seed ?? 0)); for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) { gl.scissor(x, y, T, T); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, one); } if (performance.now() - t0 > j.max * 1000) { j.spp = f + 1; break; } }
    const px = new Float32Array(W * H * 12); for (let i = 0; i < 3; i++) { gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, px.subarray(W * H * 4 * i, W * H * 4 * (i + 1))); }
    await fetch("/done?n=" + j.name + "&w=" + W + "&h=" + H + "&spp=" + j.spp + "&s=" + ((performance.now() - t0) / 1000).toFixed(1) + "&c=" + (compile / 1000).toFixed(1), { method: "POST", body: px.buffer }); txs.forEach((x) => gl.deleteTexture(x)); gl.deleteFramebuffer(fb); gl.deleteProgram(p);
  } catch (e) { await fetch("/fail", { method: "POST", body: j.name + ": " + e.message }); } }
  await fetch("/end");
}})()</script>`;
const jobs = names.split(",").map((n) => { const s = SHOTS[n]; if (!s) throw Error("unknown shot " + n); const k = +q; return { name: n, w: Math.round(s.w * k), h: Math.round(s.h * k), spp: Math.max(6, Math.round(s.spp * (k < 1 ? 0.5 : 1))), max: k < 1 ? 25 : s.max ?? 90, shot: s, src: `#version 300 es\nprecision highp float;precision highp int;\n#define SCENE ${s.scene}\n${Object.entries(s.def ?? {}).map(([a, b]) => `#define ${a} ${/^(FARZ|SKYK|VK|VO|WINK)$/.test(a) && Number.isInteger(+b) ? b + "." : b}`).join("\n")}\n${lib}\n${tracer}` }; });
const aces = (x) => Math.max(0, Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14))), enc = (x) => Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
let ed; const srv = http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, "http://x"); if (u.pathname === "/") return rs.setHeader("content-type", "text/html").end(page); if (u.pathname === "/jobs") return rs.end(JSON.stringify(jobs));
  const ch = []; for await (const c of rq) ch.push(c); const b = Buffer.concat(ch);
  if (u.pathname === "/fail") { console.log("FAIL", b.toString().slice(0, 1500)); return rs.end(); }
  if (u.pathname === "/done") { const g = (k) => u.searchParams.get(k), W = +g("w"), H = +g("h"), n = g("n"), spp = +g("spp"), s = SHOTS[n], raw = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), f = denoise(raw, W, H, spp, s.sharp ?? 1), o = Buffer.alloc(W * H * 4), ex = s.exp ?? 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, k = (y * W + x) * 4, a = f[i + 3]; for (let c = 0; c < 3; c++) o[k + c] = a > 0 ? enc(aces((f[i + c] / a) * ex)) : 0; o[k + 3] = Math.round(a * 255); }
    await sharp(o, { raw: { width: W, height: H, channels: 4 } }).png().toFile(`${outDir}/${n}.png`); console.log(n, `${W}x${H}`, spp + "spp", g("s") + "s", "compile " + g("c") + "s"); return rs.end(); }
  rs.end(); if (u.pathname === "/end") { ed.kill(); srv.close(); process.exit(); }
}).listen(0, "127.0.0.1", () => { ed = spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless=new", "--use-angle=" + (process.env.ANGLE ?? "gl"), "--ignore-gpu-blocklist", "--disable-gpu-watchdog", `--user-data-dir=${os.tmpdir()}/palace-${process.pid}`, `http://127.0.0.1:${srv.address().port}/`], { stdio: "ignore" }); });
setTimeout(() => { console.log("timeout"); ed?.kill(); process.exit(1); }, 540000);
