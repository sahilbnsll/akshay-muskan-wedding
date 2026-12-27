/** Every picture the palace needs. `def` becomes #defines for the scene, `fine` is the size in pixels where it differs from the usual one. */
const DUSK = { NIGHT: 1, SUN: "vec3(-.5,.35,.6)", SUNC: "vec3(.42,.30,.42)" };
const HALL = { SUN: "vec3(.80,.50,.22)", SUNC: "vec3(14.,9.6,6.0)", SKYK: 2.3, FARZ: 45, NL: 5, VISTA: ".34" };
const AL = { ALPHA: 1, BOUNCE: 3 };
const EVE = { EVENING: 1, SUN: "vec3(-.92,.25,-.20)", SUNC: "vec3(1.0,.55,.31)", SKYK: ".42", NL: 9, FARZ: 190, BOUNCE: 3, EMC: ".7", EMS: "2." };
const RESORT = { file: "resort.glsl", bloom: .6, exp: 1.6, signs: [["कृष्णा रिसोर्ट", "bold 170px 'Nirmala UI'"]] };
export const SHOTS = {
  "gate-tall": { scene: 1, w: 760, h: 1520, fine: [1440, 2880], exp: 0.74, def: { GH: "7.8", GY: "6.6", ALPHA: 1, FARZ: 70, BOUNCE: 3 } },
  "gate-wide": { scene: 1, w: 1900, h: 655, fine: [3420, 1179], exp: 0.74, def: { GH: "6.7", GY: "5.5", ALPHA: 1, FARZ: 70, BOUNCE: 3 } },
  door: { scene: 2, w: 420, h: 1200, fine: [770, 2200], gw: 200, exp: 0.7, def: { ...AL } },
  "hall-tall": { scene: 3, w: 720, h: 1310, exp: .82, def: { ...HALL, CZ: "9.4", CF: ".66", SHY: ".34" } },
  "hall-wide": { scene: 3, w: 1360, h: 765, exp: .82, def: { ...HALL, CZ: "9.4", CF: ".50", SHY: ".34" } },
  "reception-tall": { scene: 3, w: 720, h: 1310, exp: 1.4, def: { REC: 1, NIGHT: 1, NOSUN: 1, FARZ: 45, NL: 5, CZ: "9.4", CF: ".66", SHY: ".34" } },
  "reception-wide": { scene: 3, w: 1360, h: 765, exp: 1.4, def: { REC: 1, NIGHT: 1, NOSUN: 1, FARZ: 45, NL: 5, CZ: "9.4", CF: ".50", SHY: ".34" } },
  "court-tall": { scene: 4, w: 720, h: 1310, def: { CZ: "13.", CY: "2.0", CF: ".55", SHY: ".34", WINK: ".5" } },
  "court-wide": { scene: 4, w: 1360, h: 765, def: { CZ: "13.", CY: "2.0", CF: ".40", SHY: ".34", WINK: ".5" } },
  "phere-tall": { scene: 4, w: 720, h: 1310, exp: 1.5, def: { MANDAP: 1, FZ: "2.1", ...DUSK, NL: 11, CZ: "10.4", CY: "2.2", CF: ".52", SHY: ".34" } },
  "phere-wide": { scene: 4, w: 1360, h: 765, exp: 1.5, def: { MANDAP: 1, FZ: "2.1", ...DUSK, NL: 11, CZ: "12.", CY: "2.2", CF: ".36", SHY: ".34" } },
  ...Object.fromEntries([["lagan", 1, "10.5", ".46"], ["bhaat", 2, "11.", ".46"], ["haldi", 3, "10.6", ".52"], ["mehendi", 4, "11.2", ".52"]].flatMap(([n, v, cz, cf]) => [[n + "-tall", { scene: 4, w: 720, h: 1310, def: { VAR: v, CZ: cz, CY: "2.2", CF: cf, SHY: ".34", WINK: ".5" } }], [n + "-wide", { scene: 4, w: 1360, h: 765, def: { VAR: v, CZ: (+cz + 1.2) + "1", CY: "2.2", CF: ".36", SHY: ".34", WINK: ".5" } }]])),
  "baraat-tall": { scene: 4, w: 720, h: 1310, exp: 1.5, def: { VAR: 5, ...DUSK, NL: 12, CZ: "11.4", CY: "2.0", CF: ".50", SHY: ".34" } },
  "baraat-wide": { scene: 4, w: 1360, h: 765, exp: 1.5, def: { VAR: 5, ...DUSK, NL: 12, CZ: "12.41", CY: "2.0", CF: ".36", SHY: ".34" } },
  "lake-tall": { scene: 5, w: 760, h: 1210, def: { ...DUSK, SUNC: "vec3(.9,.5,.5)", BUMP: 1, NL: 5, FARZ: 120, CF: ".30", SHY: ".34", WINK: "2.2" } },
  "lake-wide": { scene: 5, w: 1440, h: 720, def: { ...DUSK, SUNC: "vec3(.9,.5,.5)", BUMP: 1, NL: 5, FARZ: 120, CF: ".25", SHY: ".40", WINK: "2.2" } },
  slab: { scene: 6, w: 1200, h: 920, fine: [1500, 1150], gw: 300, exp: 0.62, def: { ...AL, VK: 2.6666667, VO: ".62" } },
  jharokha: { scene: 7, w: 800, h: 1160, fine: [1000, 1450], gw: 260, exp: 0.62, def: { ...AL, EL: 0, CY: "1.0", CZ: "10.", CF: ".222", SHY: ".22" } },
  chandelier: { scene: 7, w: 760, h: 900, fine: [1140, 1350], gw: 240, exp: 0.7, def: { ...AL, EL: 1, CY: "-.6", CZ: "9.", CF: ".158", SHY: ".75" } },
  // the doorway scenes open through: opening 1 unit to each side, 3.44 high; picture 4 wide, 4.7 high, ground at .06 from the bottom
  portal: { scene: 7, fine: [1500, 1763], w: 1500, h: 1763, gw: 300, exp: 0.6, def: { ...AL, EL: 5, VK: "6.6", VO: ".542", CY: "2.29", CZ: "14.", CF: ".1679", SHY: ".0", SUN: "vec3(-.45,.60,.75)", FARZ: 40 } },
  lantern: { scene: 7, w: 260, h: 700, fine: [390, 1050], gw: 160, exp: 0.7, def: { ...AL, EL: 2, CY: "-1.9", CZ: "9.", CF: ".149", SHY: ".45" } },
  "frame-tall": { scene: 7, w: 800, h: 1040, fine: [1200, 1560], gw: 240, exp: 0.62, def: { ...AL, EL: 3, FA: "2.", FB: "2.6", FK: ".8" } },
  "frame-wide": { scene: 7, w: 1040, h: 780, fine: [1560, 1170], gw: 300, exp: 0.62, def: { ...AL, EL: 3, FA: "2.6", FB: "1.95", FK: ".5" } },
  "frame-square": { scene: 7, w: 880, h: 880, fine: [1320, 1320], gw: 260, exp: 0.62, def: { ...AL, EL: 3, FA: "2.2", FB: "2.2", FK: ".62" } },
  // the small things in the corners of the ceremonies (props.glsl)
  props: { file: "props.glsl", w: 1536, h: 768, fine: [1536, 768], gw: 480, exp: 1, bloom2: 0.4, def: { ...AL, SUN: "vec3(-.46,.72,.62)", FARZ: 30 } },
  // flowers for the garlands, one kind to a row, and two marigolds rolling over (flowers.glsl)
  flowers: { file: "flowers.glsl", w: 1024, h: 1536, fine: [1024, 1536], gw: 384, exp: 0.88, bloom2: 0.4, def: { ...AL, SUN: "vec3(-.46,.72,.62)", FARZ: 30 } },
  "marigold-turn": { file: "flowers.glsl", w: 2048, h: 256, fine: [2048, 256], gw: 768, exp: 0.88, bloom2: 0.4, def: { ...AL, TURN: 1, SUN: "vec3(-.46,.72,.62)", FARZ: 30 } },
  // the two flights guests scroll through (flights.mjs)
  ...Object.fromEntries([["wide", 1280, 720, [1600, 900]], ["tall", 560, 1180, [728, 1534]]].flatMap(([n, w, h, fine]) => [
    [`arrival-${n}`, { scene: 4, fly: "arrival", tall: n === "tall", frames: 96, w, h, fine, bloom: 0.3, def: { FLY: 1 } }],
    [`flight-${n}`, { ...RESORT, fly: "resort", tall: n === "tall", frames: 120, w, h, fine, def: EVE }],
  ])),
  // the real venue, built from photographs (resort.glsl)
  "resort-tall": { ...RESORT, exp: 1.85, fine: [1440, 2294], w: 1080, h: 1720, def: EVE, cam: [[-34, 1.7, 21, 0.93], [0.88, 0.27, 0, 0]] },
  "resort-wide": { ...RESORT, exp: 1.85, fine: [2560, 1280], w: 1600, h: 800, def: EVE, cam: [[-31, 1.7, 17.5, 0.95], [0.46, 0.62, 0, 0]] },
  "resort-orbit": { ...RESORT, frames: 72, from: -0.8727, w: 880, h: 620, fine: [1320, 930], def: EVE, cam: [[0, 0, 0, 0], [0.335, 0, 61, 0]] },
};

