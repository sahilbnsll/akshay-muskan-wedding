import type { Act } from "./kit";
import { DANCES } from "./dances";
import { GESTURES } from "./gestures";
import { MANNERS } from "./manners";
import { CRADLE } from "./cradle";
import { MOMENTS } from "./moments";
/** Every movement there is. Who does which of them, and where, is in cast.ts. */
import { MEHENDI } from "./mehendi";
export const ACTS = { ...GESTURES, ...MANNERS, ...DANCES, ...CRADLE, ...MOMENTS, ...MEHENDI } satisfies Record<string, Act>;
export type ActName = keyof typeof ACTS;
export * from "./kit";
