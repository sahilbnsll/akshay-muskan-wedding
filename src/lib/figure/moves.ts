import type { Act } from "./kit";
import { DANCES } from "./dances";
import { GESTURES } from "./gestures";
import { MANNERS } from "./manners";
import { CRADLE } from "./cradle";
/** Every movement there is. Who does which of them, and where, is in cast.ts. */
export const ACTS = { ...GESTURES, ...MANNERS, ...DANCES, ...CRADLE } satisfies Record<string, Act>;
export type ActName = keyof typeof ACTS;
export * from "./kit";
