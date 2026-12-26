/** Every picture the palace needs. `def` becomes #defines for the scene. */
const DUSK = { NIGHT: 1, SUN: "vec3(-.5,.35,.6)", SUNC: "vec3(.42,.30,.42)" };
const HALL = { SUN: "vec3(.80,.56,-.30)", SUNC: "vec3(17.,10.5,5.6)", SKYK: 3.2, FARZ: 45, NL: 3 };
const AL = { ALPHA: 1, BOUNCE: 3 };
export const SHOTS = {
  "gate-tall": { scene: 1, w: 1080, h: 2160, spp: 40, max: 150, def: { ALPHA: 1, FARZ: 70, BOUNCE: 3 } },
  "gate-wide": { scene: 1, w: 2400, h: 1350, spp: 40, max: 170, def: { ALPHA: 1, FARZ: 70, BOUNCE: 3 } },
  door: { scene: 2, w: 420, h: 1200, spp: 90, max: 60, def: { ...AL, SUNC: "vec3(3.,2.1,1.3)" } },
  "hall-tall": { scene: 3, w: 1080, h: 1920, spp: 220, max: 210, exp: 1, def: { ...HALL, CZ: "9.4", CF: ".66", SHY: ".34" } },
  "hall-wide": { scene: 3, w: 2000, h: 1125, spp: 220, max: 210, exp: 1, def: { ...HALL, CZ: "9.4", CF: ".50", SHY: ".34" } },
  "reception-tall": { scene: 3, w: 1080, h: 1920, spp: 220, max: 210, def: { REC: 1, NIGHT: 1, NOSUN: 1, FARZ: 45, NL: 5, CZ: "9.4", CF: ".66", SHY: ".34" } },
  "reception-wide": { scene: 3, w: 2000, h: 1125, spp: 220, max: 210, def: { REC: 1, NIGHT: 1, NOSUN: 1, FARZ: 45, NL: 5, CZ: "9.4", CF: ".50", SHY: ".34" } },
  "court-tall": { scene: 4, w: 1080, h: 1920, spp: 110, max: 200, def: { CZ: "13.", CY: "2.0", CF: ".55", SHY: ".34", WINK: ".5" } },
  "court-wide": { scene: 4, w: 2000, h: 1125, spp: 110, max: 200, def: { CZ: "13.", CY: "2.0", CF: ".40", SHY: ".34", WINK: ".5" } },
  "mandap-tall": { scene: 4, w: 1080, h: 1920, spp: 200, max: 240, def: { MANDAP: 1, FZ: ".9", ...DUSK, NL: 11, CZ: "13.", CY: "2.1", CF: ".52", SHY: ".30" } },
  "mandap-wide": { scene: 4, w: 2000, h: 1125, spp: 200, max: 240, def: { MANDAP: 1, FZ: ".9", ...DUSK, NL: 11, CZ: "12.", CY: "2.1", CF: ".36", SHY: ".28" } },
  "lake-tall": { scene: 5, w: 1080, h: 1600, spp: 100, max: 200, def: { ...DUSK, SUNC: "vec3(.9,.5,.5)", BUMP: 1, NL: 5, FARZ: 120, CF: ".30", SHY: ".34", WINK: "2.2" } },
  "lake-wide": { scene: 5, w: 2200, h: 1100, spp: 100, max: 200, def: { ...DUSK, SUNC: "vec3(.9,.5,.5)", BUMP: 1, NL: 5, FARZ: 120, CF: ".25", SHY: ".40", WINK: "2.2" } },
  slab: { scene: 6, w: 1200, h: 920, spp: 60, max: 90, def: { ...AL, VK: 2.6666667, VO: ".62" } },
  jharokha: { scene: 7, w: 800, h: 1160, spp: 60, max: 90, def: { ...AL, EL: 0, CY: "1.0", CZ: "10.", CF: ".222", SHY: ".22" } },
  chandelier: { scene: 7, w: 760, h: 900, spp: 70, max: 90, def: { ...AL, EL: 1, CY: "-.6", CZ: "9.", CF: ".158", SHY: ".75" } },
  lantern: { scene: 7, w: 260, h: 700, spp: 120, max: 60, def: { ...AL, EL: 2, CY: "-1.9", CZ: "9.", CF: ".149", SHY: ".45" } },
  "frame-tall": { scene: 7, w: 800, h: 1040, spp: 50, max: 60, def: { ...AL, EL: 3, FA: "2.", FB: "2.6", FK: ".8" } },
  "frame-wide": { scene: 7, w: 1040, h: 780, spp: 50, max: 60, def: { ...AL, EL: 3, FA: "2.6", FB: "1.95", FK: ".5" } },
  "frame-square": { scene: 7, w: 880, h: 880, spp: 50, max: 60, def: { ...AL, EL: 3, FA: "2.2", FB: "2.2", FK: ".62" } },
  map: { scene: 8, w: 1500, h: 1360, spp: 70, max: 200, def: { ALPHA: 1, FARZ: 60, CF: "6.9", SHY: ".9", SUN: "vec3(-.62,.62,.45)", WINK: ".9" } },
};
