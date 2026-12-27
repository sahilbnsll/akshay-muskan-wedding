import { wedding } from "@/config/wedding";

/** The flowers a guest can pin a wish with, and the row each one has in decor/flowers.webp. */
export const FLOWERS = { marigold: { name: "Marigold", row: 0 }, sun: { name: "Yellow marigold", row: 1 }, rose: { name: "Red rose", row: 3 }, blush: { name: "Pink rose", row: 4 }, jasmine: { name: "Jasmine", row: 6 } } as const;
export type Flower = keyof typeof FLOWERS;
export type Wish = { id: string; name: string; text: string; flower: Flower; /** When it was sent (ISO), or "" */ at: string };
export type WishPage = { ok: true; wishes: Wish[]; page: number; pages: number; total: number };
export type WishErrors = Partial<Record<"name" | "text", string>>;
/** Tells the wall that a wish has really been saved. */
export const WISHED = "wish:saved";

export const isFlower = (f: unknown): f is Flower => typeof f === "string" && Object.hasOwn(FLOWERS, f);
/** Plain, tidy words: no control characters, no text that runs backwards, never more than one empty line. */
export const tidy = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/[ \u00a0]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
/** Web addresses, also short ones such as bit.ly/x. */
const LINK = /https?:|www\.|\b[\w-]+\.(com|net|org|info|xyz|ru|io|ly|me|app|shop|site|online|link|top|club|live)\b|\b[\w-]+\.[a-z]{2,}\/\S/i;

/** Shared by the letter and the server, so both always agree. */
export function validateWish(raw: Record<string, unknown>) {
  const name = tidy(raw.name).replace(/\n/g, " "), text = tidy(raw.text), errors: WishErrors = {}, max = wedding.wishes.maxLength;
  if (name.length < 2 || !/[\p{L}\p{N}]/u.test(name)) errors.name = "Please enter your name."; else if (name.length > 60) errors.name = "Please shorten your name a little."; else if (LINK.test(name)) errors.name = "Please leave out web links.";
  if (text.length < 2 || !/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(text)) errors.text = "Please write a few words."; else if (text.length > max) errors.text = `Please keep it under ${max} characters.`; else if (LINK.test(text)) errors.text = "Please leave out web links.";
  return { data: { name, text, flower: isFlower(raw.flower) ? raw.flower : "marigold" } as Pick<Wish, "name" | "text" | "flower">, errors };
}
