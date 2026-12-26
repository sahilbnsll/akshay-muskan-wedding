/**
 * Makes the picture shown when the link is shared (1200x630): node scripts/share.mjs
 * Needs one earlier `npm run build` or `npm run dev`, because it borrows the site's fonts from .next.
 */
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { pathToFileURL } from "node:url"; import sharp from "sharp";
const root = [".next/static", ".next/dev/static"].find((d) => fs.existsSync(d)), faces = [];
for (const f of fs.readdirSync(root, { recursive: true }).filter((n) => String(n).endsWith(".css"))) for (const m of fs.readFileSync(path.join(root, String(f)), "utf8").matchAll(/@font-face\s*\{[^}]*\}/g)) faces.push(m[0].replace(/url\(["']?[^"')]*?media\/([^"')]+)["']?\)/g, (_, n) => `url("${pathToFileURL(path.resolve(root, "media", n))}")`));
const url = (p) => pathToFileURL(path.resolve("public/assets", p)).href, tmp = path.resolve(".next/share"); fs.mkdirSync(tmp, { recursive: true });
// The words sit in the middle too: WhatsApp often shows only the central square.
fs.writeFileSync(`${tmp}/share.html`, `<!doctype html><meta charset="utf-8"><style>${[...new Set(faces)].join("\n")}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#5a0f1c;font-family:"Anek Latin";color:#fff3da}
.room{position:absolute;inset:0;background:url("${url("backgrounds/palace/phera-wide.webp")}") 50% 60%/108%}
.dusk{position:absolute;inset:0;background:linear-gradient(90deg,#3a0a18f2 0,#4c0a17e0 34%,#4c0a1766 56%,transparent 74%),linear-gradient(transparent 60%,#2a040a99)}
.text{position:absolute;left:78px;top:0;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.hi{font-family:"Tiro Devanagari Hindi";font-size:30px;color:#f0c878;margin-bottom:22px}
p{font-size:31px;color:#f6dcae}h1{font-family:Kalnia;font-weight:400;font-size:98px;line-height:1.04;margin:10px 0 26px;letter-spacing:-.01em}h1 b{font-weight:300;color:#e8b956}
.edge{position:absolute;inset:20px;border:2px solid #d9a441;border-radius:6px;opacity:.75}.edge:after{content:"";position:absolute;inset:6px;border:1px solid #d9a44188;border-radius:3px}
.c{position:absolute;bottom:-8px;right:58px;height:566px;filter:drop-shadow(0 16px 14px #1a0508b0)}
</style><div class="room"></div><div class="dusk"></div><div class="edge"></div><div class="text"><div class="hi">॥ श्री गणेशाय नमः ॥</div><p>The Wedding of</p><h1>Akshay<br><b>&amp;</b> Muskan</h1><p>16 February 2027</p><p>Krishna Resort, Bari</p></div>
<img class="c" src="${url("characters/couture/couple.webp")}">`);
const edge = [process.env["ProgramFiles(x86)"], process.env.ProgramFiles].map((d) => `${d}/Microsoft/Edge/Application/msedge.exe`).find((f) => fs.existsSync(f));
spawnSync(edge, ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", "--window-size=1200,630", "--force-device-scale-factor=2", `--user-data-dir=${tmp}/profile`, "--virtual-time-budget=4000", `--screenshot=${tmp}/share.png`, pathToFileURL(`${tmp}/share.html`).href], { timeout: 60000 });
await sharp(`${tmp}/share.png`).extract({ left: 0, top: 0, width: 2400, height: 1260 }).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile("public/assets/backgrounds/share-palace.jpg"); console.log("share picture made,", faces.length, "font files");
