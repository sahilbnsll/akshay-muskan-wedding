/**
 * The silk that sweeps across between two ceremonies, painted once: drawing it fresh each time made phones stop for a moment.
 *   node scripts/celebrations/silk.mjs            scripts/celebrations/silk/<ceremony>.svg becomes public/assets/celebrations/silk-<ceremony>.webp
 */
import fs from "node:fs"; import sharp from "sharp"; import { open } from "../checks/lib.mjs";
const DIR = "scripts/celebrations/silk", W = 1520, H = 900, b = await open({ port: 9890, w: W, h: H, mobile: false }); fs.mkdirSync("public/assets/celebrations", { recursive: true });
await b.c("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith(".svg"))) {
  await b.c("Page.navigate", { url: "about:blank" }); await b.ev(`document.documentElement.innerHTML='<body style="margin:0;overflow:hidden">'+arg+'</body>';await new Promise(r=>setTimeout(r,300))`, fs.readFileSync(`${DIR}/${f}`, "utf8"));
  const r = await b.c("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: W, height: H, scale: 1 } }), out = `public/assets/celebrations/silk-${f.slice(0, -4)}.webp`;
  await sharp(Buffer.from(r.data, "base64")).webp({ quality: 76, alphaQuality: 88, effort: 6 }).toFile(out); console.log(out, Math.round(fs.statSync(out).size / 1024) + " KB");
}
await b.close(); process.exit();
