import fs from "node:fs";
/** The wardrobe. Colours are ordinary web colours; numbers are units of 100 artwork pixels. No turban for him, no veil or maang tikka for her.
 *  c: [main cloth, gold-side thread A, thread B, second garment, trousers or border, shawl, extra] */
const SHEET = { jaal: 0, buti: 1, kali: 2, border: 3, bandhani: 4, yoke: 5, mehndi: 6, gota: 7 };
/** Flowers at even steps along a hanging loop. Mirrored left to right by the studio. */
const strung = (n, w, y0, l, step) => { const at = (t) => [w * Math.cos(t) ** 0.8, y0 - l * Math.sin(t)], pts = [at(Math.PI / 2)]; for (let t = Math.PI / 2; t > 0; t -= 0.002) { const q = at(t), z = pts.at(-1); if (Math.hypot(q[0] - z[0], q[1] - z[1]) >= step) pts.push(q); } for (let y = y0 + step * 0.6; y < y0 + 0.2; y += step) pts.push([w, y]); return { [n + "_N"]: pts.length, [n + "_P"]: `vec2[${pts.length}](${pts.map(([x, y]) => `vec2(${x.toFixed(3)},${y.toFixed(3)})`).join(",")})` }; };
const mala = (l) => ({ MALA: 1, MALA_R: ".150", _mala: l }), S = 2.56;
const g = { MAIN_S: SHEET.jaal, MAIN_K: ".62", HEM: "1.95", FRONTZ: ".62", SHAWL_S: SHEET.buti }, b = { HEM: ".46", SKW: "1.98", KALI: "22.", BORDER: ".80", SKIRT_S: SHEET.kali, SKIRT_K: "1.", CHOLI_S: SHEET.jaal, CHOLI_K: "1.1", SLV: ".62", BANGLES: 1, FRONTZ: ".42", SHAWL_S: SHEET.buti };
const seat = { SIT: S.toFixed(2), CUSH: ".40", CUSH_TOP: ".40", CUSHW: "1.70" };
const GOLD = "#e6b04e";

export const LOOKS = {
  // the wedding couture: ivory achkan with maroon velvet, and the bridal maroon lehenga
  couture: {
    groom: { d: { ...g, YOKE: 1, PEARLS: 1, STOLE: "2.35", MAIN_K: ".70" }, c: ["#f0e2c4", "#8e1f33", "#b5763a", "#f0e2c4", "#efe3cb", "#6e0f22", "#5a0c1c"] },
    bride: { d: { ...b, HAAR: 1, DIAG: "1.30", SKW: "2.10", KALI: "24.", BORDER: ".86" }, c: ["#75091d", "#d0485a", "#f0d49a", "#6d0a1c", "#480614", "#8a1128", "#5a0c1c"] },
  },
  lagan: {
    groom: { d: { ...g, JACKET: "3.86", JACK_S: SHEET.jaal, JACK_K: ".74", MAIN_S: SHEET.buti, MAIN_K: ".5", HEM: "2.15" }, c: ["#f4ead4", "#f0d9a6", "#e8a04a", "#a8391d", "#f1e7d2", "#a8391d", "#7d2412"] },
    bride: { d: { ...b, FALL: "1.55", SKIRT_S: SHEET.buti, SKIRT_K: "1.5", THALI: 1, SLV: "1.35", SKW: "1.92", CHOLI_S: SHEET.buti, BORDER: ".95", CHOLI_K: ".9" }, c: ["#d8452b", "#f3c25e", "#fff0c8", "#d23f28", "#8f1631", "#edc25c", "#8f1631"] },
  },
  bhaat: {
    groom: { d: { ...g, MAIN_S: SHEET.gota, MAIN_K: ".86", SASH: 1, YOKE: 1, SHAWL_S: SHEET.bandhani }, c: ["#0b6d74", "#f0d9a6", "#e23d74", "#0b6d74", "#f3ead6", "#d31a63", "#8f1246"] },
    bride: { d: { ...b, FALL: "1.45", PANELS: 1, LEHER: 1, SKIRT_S: SHEET.gota, SKIRT_K: "1.25", CHOLI_S: SHEET.bandhani, CHOLI_K: ".9", HAAR: 1, SHAWL_S: SHEET.bandhani, BORDER: ".72", KALI: "24.", SKW: "2.04" }, c: ["#cf1361", "#fbe7a8", "#fff4d8", "#c8105c", "#ec8a12", "#0c7f86", "#6b1c74"] },
  },
  "haldi-sit": {
    groom: { d: { ...g, ...seat, MAIN_S: SHEET.buti, MAIN_K: ".62", ...mala(1.55), TURMERIC: 1 }, c: ["#eaa312", "#fff3cf", "#fffaf0", "#eaa312", "#f7f0de", "#eaa312", "#c2541a"] },
    bride: { d: { ...b, ...seat, CUSHW: "1.92", SKW: "1.78", FLORAL: 1, BANGLES: undefined, BOWL: 1, TURMERIC: 1, SKIRT_S: SHEET.gota, SKIRT_K: "1.3", FALL: "4.55", BORDER: ".62", CHOLI_S: SHEET.buti, KALI: "20." }, c: ["#f6bd1c", "#fff6dc", "#ef7d14", "#f3b414", "#f08a14", "#fff0b8", "#c2541a"] },
  },
  "mehendi-sit": {
    groom: { d: { ...g, HENNA: 1, ...seat, JACKET: "3.86", JACK_S: SHEET.jaal, JACK_K: ".78", MAIN_S: SHEET.buti, MAIN_K: ".55" }, c: ["#d5dfb4", "#eef0cf", "#c99a3c", "#0f5a38", "#efe9d3", "#0f5a38", "#0c4a37"] },
    bride: { d: { ...b, ...seat, CUSHW: "1.92", SKW: "1.80", HENNA: 1, FALL: "4.40", SKIRT_S: SHEET.buti, SKIRT_K: "1.5", BORDER: ".66", KALI: "20." }, c: ["#0e7a45", "#f2a5b8", "#fbe6a2", "#0d6e40", "#c2185b", "#e0457f", "#0c4a37"] },
  },
  "phera-sit": {
    groom: { d: { ...g, HENNA: 1, ...seat, YOKE: 1, STOLE: "4.05", MAIN_K: ".70", ...mala(1.75) }, c: ["#f0e2c4", "#8e1f33", "#b5763a", "#f0e2c4", "#efe3cb", "#6e0f22", "#7a1226"] },
    bride: { d: { ...b, HENNA: 1, ...seat, CUSHW: "1.98", DIAG: "3.05", DSPR: ".62", SKW: "1.86", BORDER: ".70", KALI: "22.", ...mala(1.32) }, c: ["#75091d", "#d0485a", "#f0d49a", "#6d0a1c", "#480614", "#8a1128", "#7a1226"] },
  },
  baraat: {
    groom: { d: { ...g, HENNA: 1, MAIN_S: SHEET.jaal, MAIN_K: ".66", YOKE: 1, PEARLS: 1, STOLE: "2.55", HEM: "1.90" }, c: ["#6b1031", "#f1cf86", "#e08a3c", "#6b1031", "#f1e6cf", "#efdcb4", "#7c0d4c"], gold: "#edbb5c" },
    bride: { d: { ...b, HENNA: 1, OMBRE: 1, HAAR: 1, FALL: "1.35", SKW: "2.10", KALI: "24.", SKIRT_S: SHEET.gota, SKIRT_K: "1.2", CHOLI_S: SHEET.gota, CHOLI_K: "1.", BORDER: ".70", SLV: ".62", SHAWL_S: SHEET.gota }, c: ["#ef7a1c", "#fff0c4", "#ffd98a", "#c1105c", "#c30f63", "#f7b32a", "#7c0d4c"], gold: "#edbb5c" },
  },
  reception: {
    groom: { d: { ...g, HENNA: 1, YOKE: 1, MAIN_K: ".78", STOLE: "2.75", HEM: "1.85", SASH: undefined, PEARLS: 1 }, c: ["#141c40", "#c9b48a", "#5a6bb0", "#141c40", "#ece2cb", "#e3cfa4", "#0f1530"], gold: "#e2c089" },
    bride: { d: { ...b, HENNA: 1, OMBRE: 1, HAAR: 1, FALL: "1.25", SKW: "2.12", KALI: "26.", SKIRT_S: SHEET.kali, CHOLI_S: SHEET.jaal, BORDER: ".62", SLV: ".45" }, c: ["#efd6b4", "#fff3e2", "#c4566c", "#9c3049", "#86203c", "#d9909a", "#7a2a38"], gold: "#eec08a" },
  },
};
/** The three ceremonies they sit down for, on their feet: they walk in, dance, and circle the fire. */
const up = (look, groom, bride) => { const { groom: G, bride: B } = LOOKS[look + "-sit"], off = (d) => { for (const k of ["SIT", "CUSH", "CUSH_TOP", "CUSHW"]) delete d[k]; return d; }, { _mala: _g, ...gd } = G.d, { _mala: _b, ...bd } = B.d; LOOKS[look] = { groom: { ...G, d: off({ ...gd, ...(_g ? mala(_g) : {}), ...groom }) }, bride: { ...B, d: off({ ...bd, ...(_b ? mala(_b) : {}), ...bride }) } }; };
up("haldi", { HEM: "2.05" }, { FALL: "1.50", SKW: "1.94", BORDER: ".70", KALI: "22." }); up("mehendi", { HEM: "2.10" }, { FALL: "1.45", SKW: "1.98", BORDER: ".80", KALI: "22." }); up("phera", { STOLE: "2.35" }, { DIAG: "1.30", SKW: "2.10", BORDER: ".86", KALI: "24." });
/** The families, each in an outfit of their own. The name of the outfit is the name of the person: it also says whose head belongs on it. */
const M = (d, c, gold) => ({ groom: { d: { ...g, ...d }, c, ...(gold && { gold }) } }), W = (d, c, gold) => ({ bride: { d: { ...b, ...d }, c, ...(gold && { gold }) } });
export const FAMILY = {
  // Akshay's side: maroon, antique gold, rose and midnight blue
  pawan: M({ YOKE: 1, STOLE: "2.45", MAIN_S: SHEET.jaal, MAIN_K: ".64", HEM: "1.90" }, ["#5f1022", "#f0cf8e", "#d98a4a", "#5f1022", "#f1e6cf", "#e2c68c", "#3f0a16"]),
  nirmal: W({ DIAG: "1.30", SLV: "1.35", HAAR: 1, SKIRT_S: SHEET.buti, SKIRT_K: "1.5", CHOLI_S: SHEET.buti, CHOLI_K: ".9", BORDER: ".95", SKW: "1.94", KALI: "20." }, ["#b8860f", "#fff0c4", "#8e1f33", "#7a1226", "#7a1226", "#c99a24", "#5a0c1c"]),
  avdesh: M({ JACKET: "3.86", JACK_S: SHEET.jaal, JACK_K: ".74", MAIN_S: SHEET.buti, MAIN_K: ".5", HEM: "2.10" }, ["#ece0c6", "#d8b878", "#8fa3d0", "#1b2a57", "#f1e7d2", "#1b2a57", "#121b3a"]),
  komal: W({ SKW: "1.96", SLV: "1.35", SKIRT_S: SHEET.gota, SKIRT_K: "1.25", CHOLI_S: SHEET.buti, BORDER: ".66", KALI: "22." }, ["#c93a6a", "#ffe6b8", "#fff2d8", "#b52b5a", "#6d1440", "#f2b98a", "#8e1f4a"]),
  sahil: M({ JACKET: "3.86", JACK_S: SHEET.bandhani, JACK_K: ".9", MAIN_S: SHEET.buti, MAIN_K: ".55", HEM: "2.25" }, ["#f3e4c8", "#e8b45c", "#c8551f", "#c24a14", "#f1e7d2", "#c24a14", "#7d2a0c"]),
  // Muskan's side: plum, emerald, saffron, turquoise and sky blue
  anil: M({ YOKE: 1, STOLE: "2.55", MAIN_S: SHEET.buti, MAIN_K: ".56", HEM: "1.90" }, ["#e9dcc0", "#b98a3e", "#6b7f4a", "#e9dcc0", "#efe6d2", "#3f5a34", "#2c4024"]),
  ashu: W({ DIAG: "1.30", SLV: "1.35", SKIRT_S: SHEET.kali, CHOLI_S: SHEET.jaal, BORDER: ".90", SKW: "1.96", KALI: "20.", HAAR: 1 }, ["#4e2378", "#f0cf8e", "#d58ad0", "#45206b", "#7c1a52", "#6b2f94", "#2f1450"]),
  saurabh: M({ YOKE: 1, PEARLS: 1, MAIN_K: ".70", MAIN_S: SHEET.jaal, STOLE: "2.65", HEM: "1.88" }, ["#0e4a39", "#f0d9a6", "#c9a24a", "#0e4a39", "#f1e6cf", "#e6d2a4", "#0a3226"]),
  apoorva: W({ OMBRE: 1, FALL: "1.35", HAAR: 1, SKW: "2.06", KALI: "24.", SKIRT_S: SHEET.gota, SKIRT_K: "1.2", CHOLI_S: SHEET.gota, CHOLI_K: "1.", BORDER: ".70" }, ["#f2a51e", "#fff0c4", "#ffe0a0", "#d9591c", "#c8361f", "#f4c9a0", "#8f1f12"]),
  vishal: M({ JACKET: "3.86", JACK_S: SHEET.gota, JACK_K: ".9", MAIN_S: SHEET.buti, MAIN_K: ".5", HEM: "2.15" }, ["#eef0ea", "#c9a24a", "#7aa6c8", "#2c6f9e", "#f1ead8", "#2c6f9e", "#1b4a6d"]),
  prachi: W({ FALL: "1.45", HAAR: 1, SKIRT_S: SHEET.kali, SKW: "2.02", KALI: "24.", CHOLI_S: SHEET.jaal, SLV: "1.35", BORDER: ".80" }, ["#0f7f78", "#fbe7a8", "#ffd2b8", "#0c706a", "#0a4f56", "#f08a6b", "#0a3f46"]),
};
Object.assign(LOOKS, FAMILY);
/** Who wears an outfit: the couple's are made for both of them, a relative's for one. */
export const wearers = (look) => ["groom", "bride"].filter((w) => LOOKS[look][w]);
const SKINS = JSON.parse(fs.readFileSync(new URL("../family/skins.json", import.meta.url), "utf8")), OWN = { groom: [0.585, 0.265, 0.15], bride: [0.69, 0.365, 0.235] };
for (const l in FAMILY) for (const w of wearers(l)) LOOKS[l][w].skin = SKINS[l.replace("-sit", "")];
export const lin = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
export const defines = (who, l) => { const { _mala, ...d } = l.d; const [SKR, SKG, SKB] = (l.skin ?? OWN[who]).map((v) => v.toFixed(3)); return { ...d, SKR, SKG, SKB, ...(_mala ? strung("MALA", who === "groom" ? 0.6 : 0.42, who === "groom" ? 6.22 : 5.98, _mala, 0.215) : {}), ...(l.d.FLORAL ? { ...strung("NECK", 0.37, 5.98, 0.66, 0.145), ...strung("CHOK", 0.30, 6.02, 0.22, 0.1) } : {}) }; };
export const colours = (l) => [...l.c, l.gold ?? GOLD].map(lin);
