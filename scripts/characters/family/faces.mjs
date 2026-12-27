/** Hands the relatives' measurements to the page and to the wardrobe:  node scripts/characters/family/faces.mjs
 *  Writes src/lib/figure/faces.ts (where eyes, brows and mouth are on each picture) and skins.json (the colour of their hands). */
import fs from "node:fs"; import { PEOPLE, NAMES, boxOf } from "./people.mjs"; import { maps } from "./maps.mjs";
const out = {}, skins = {};
for (const n of NAMES) { const p = PEOPLE[n], b = boxOf(n), m = await maps(n), ey = (p.eyes[0][1] + p.eyes[1][1]) / 2, fx = (p.jaw[0][0] + p.jaw.at(-1)[0]) / 2; skins[n] = m.def.SKN.match(/[\d.]{3,}/g).map(Number); out[n] = { pivot: [0, 0], box: [b.x, b.y, b.w, b.h], low: m.low, long: m.long, face: [fx, +(ey + 0.28 * (p.mouth[1] - ey)).toFixed(1)], eyes: p.eyes, brows: p.brows, mouth: p.mouth, bow: p.bow }; }
fs.writeFileSync("scripts/characters/family/skins.json", JSON.stringify(skins) + "\n");
fs.writeFileSync("src/lib/figure/faces.ts", `// Written by scripts/characters/family/faces.mjs from people.mjs. Change it there.\nexport type FaceMap = { pivot: [number, number]; box: [number, number, number, number]; low: number; /** Hair that rests on the shoulders. */ long: boolean; face: number[]; eyes: number[][]; brows: number[][]; mouth: number[]; bow: number[] };\nexport const FACES: Record<string, FaceMap> = {\n${Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n")}\n};\n`);
console.log(JSON.stringify(skins));
