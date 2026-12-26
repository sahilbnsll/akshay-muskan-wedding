/** The two heads, cut from the supplied artwork and otherwise left as they are. */
import sharp from "sharp"; import { slim } from "../slim.mjs";
export const ART = {
  groom: { f: "public/assets/groom-chibi.png", w: 338, h: 995, cx: 163, pivot: [163, 332], head: [300, 400], face: [158, 220], eyes: [[104, 203, 27, 19], [209, 198, 27, 19]], sh: [-0.98, 6.06],
    poly: [[-5, -5], [343, -5], [343, 256], [286, 258], [264, 262], [252, 284], [233, 302], [208, 316], [180, 325], [150, 326.5], [122, 318], [98, 303], [80, 285], [66, 271], [30, 271], [-5, 255]] },
  bride: { f: "public/assets/bride-chibi.png", w: 360, h: 916, cx: 185, pivot: [184, 280], head: [230, 430], face: [190, 172], eyes: [[148, 165, 31, 20], [246, 171, 28, 20]], sh: [-0.595, 5.88],
    // round the hair, down to its tips, along the shoulders and up the neck to the chin: her own neck, necklace, arms and dress stay behind
    poly: [[-5, -5], [365, -5], [365, 398], [303, 398], [284, 407], [282.5, 402], [280.5, 390], [281, 378], [278, 370], [275, 356], [271, 343], [267, 329], [262, 317], [254, 307], [244, 299.5], [232, 294.5], [221, 292], [219, 283], [216, 279], [214, 277], [214, 268], [205, 269.3], [190, 269.3], [180, 268.8], [170, 267], [161, 264.6], [154, 261.8], [147, 259.2], [146, 262], [145.5, 281], [144.5, 283], [143, 289.5], [130, 295], [129, 305], [130.5, 316], [130.5, 330], [129.5, 345], [130, 370], [133, 385], [136.5, 394], [133, 393.7], [120, 387], [108, 378], [98, 365], [90, 351], [85.8, 353], [82.8, 368], [79.2, 384], [76.2, 398], [75.5, 414], [-5, 430]] },
};
async function cut(who, k) { // cut from the supplied artwork, untouched apart from the outline and, for her, slimmer cheeks and jaw (slim.mjs)
  const a = ART[who], { data, info } = await sharp(a.f).resize(a.w, a.h, { fit: "fill" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const m = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${a.w}" height="${a.h}"><polygon points="${a.poly.map((p) => p.join()).join(" ")}" fill="#fff"/></svg>`)).blur(0.6).extractChannel(3).raw().toBuffer();
  for (let i = 0; i < a.w * a.h; i++) { const o = i * 4 + 3; data[o] = Math.round((data[o] * m[i]) / 255); }
  if (who === "bride") { const o = slim(data, a.w, a.h, k); return sharp(o.data, { raw: o.info }).png().toBuffer(); }
  return sharp(data, { raw: info }).resize(Math.round(a.w * k), Math.round(a.h * k), { kernel: "lanczos3" }).png().toBuffer();
}
/** A head at k pixels per unit, with the place where it sits on the neck. */
export async function head(who, k) { const a = ART[who], q = k / 100, png = await cut(who, q), m = await sharp(png).metadata(); return { png, w: m.width, h: m.height, px: a.pivot[0] * q, py: a.pivot[1] * q }; }
