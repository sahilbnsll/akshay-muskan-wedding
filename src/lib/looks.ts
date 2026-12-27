import raw from "@/config/characterRigs.json";
import { wedding } from "@/config/wedding";
import type { EventId } from "@/config/weddingEvents";

export type Who = "bride" | "groom";
/** An outfit: one for each ceremony, the wedding couture ("couture"), and the artwork as it was supplied ("original"). */
export type Look = "original" | "couture" | EventId | "haldi-sit" | "mehendi-sit" | "phera-sit" | KinLook;
/** The relatives. Each has an outfit of their own, named after them, and it also says whose head belongs on it. */
export type Kin = "pawan" | "nirmal" | "avdesh" | "komal" | "sahil" | "anil" | "ashu" | "saurabh" | "apoorva" | "vishal" | "prachi";
export type KinLook = Exclude<Kin, "komal"> | "komal-sit";
const KIN = new Set<string>(["pawan", "nirmal", "avdesh", "komal", "sahil", "anil", "ashu", "saurabh", "apoorva", "vishal", "prachi"]);
/** Whose head it is: a relative's, or one of the couple's. */
export const headOf = (look: Look, who: Who): string => { const n = look.replace("-sit", ""); return KIN.has(n) ? n : who; };
/** The little one on her lap. */
export const childOf = (look: Look) => (look === "komal-sit" ? "avyukt" : null);
/** The still picture of an outfit. x and y are the lower left corner measured from between the feet, in units of 100 pixels. */
export type Rig = { x: number; y: number; w: number; h: number; seated?: boolean };
type Data = { heads: Record<Who, { w: number; h: number; x: number; y: number }>; looks: Partial<Record<Look, Partial<Record<Who, Rig>>>> };
const data = raw as unknown as Data;

const ORIGINAL: Record<Who, Rig> = { bride: { x: -1.84, y: 0, w: 360, h: 916 }, groom: { x: -1.63, y: 0, w: 338, h: 995 } };
export const HEADS = data.heads;
/** The groom's height in the original artwork: everyone is scaled against it. */
export const UNIT = 995;
export const rigOf = (look: Look, who: Who): Rig => (look === "original" ? undefined : data.looks[look]?.[who]) ?? ORIGINAL[who];
export const imageOf = (look: Look, who: Who) => (look === "original" || !data.looks[look] ? wedding.couple[who].image : headOf(look, who) !== who ? `/assets/characters/family/${look}.webp` : `/assets/characters/${look}/${who}.webp`);
/** Room around the still for raised arms and swinging skirts, in the same pixels. */
export const PAD = { side: 150, top: 110, foot: 44 };
