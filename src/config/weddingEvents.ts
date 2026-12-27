/**
 * ─────────────────────────────────────────────────────────────
 *  THE SEVEN CELEBRATIONS. Every event card, scene, calendar link
 *  and timing on the site reads from this one file.
 *
 *  date: "YYYY-MM-DD", or null until it is confirmed.
 *  startTime / endTime: 24-hour "HH:MM" India time, or null.
 *  place: "resort" or "skyzza", described in wedding.ts under places, or null until it is known.
 *  tentative: true while the day and place are only likely. Guests are told so.
 *  Anything left null is shown to guests as "to be announced".
 * ─────────────────────────────────────────────────────────────
 */
import { wedding, type Place, type PlaceId } from "./wedding";

export const EVENT_IDS = ["lagan", "bhaat", "haldi", "mehendi", "phera", "baraat", "reception"] as const;
export type EventId = (typeof EVENT_IDS)[number];

export type WeddingEvent = {
  id: EventId;
  name: string;
  hindi: string;
  /** The place inside the illustrated palace. Decorative: not a room at the real venue. */
  setting: string;
  tagline: string;
  description: string;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  /** Where it is held: a key of `places` in wedding.ts, or null until it is known. */
  place: PlaceId | null;
  tentative?: boolean;
  /** The colours of the day, for guests who like to match. */
  wear: string;
  /** What each of them is wearing, used as the picture description. */
  outfits: { groom: string; bride: string };
  /** accent = buttons and highlights, deep = panel colour, glow = light behind the couple. */
  colors: { accent: string; deep: string; glow: string };
  background: { tall: string; wide: string };
  characters: { groom: string; bride: string; couple: string };
  /** Where their feet (or seat) rest, in % from the bottom of each background. */
  floor: { tall: number; wide: number };
  /** What a guest's tap does in this scene. */
  activity: { kind: "flowers" | "dhol" | "haldi" | "mehendi" | "phera" | "baraat" | "confetti"; label: string };
  /** Drifting particles behind the couple. */
  petals: "mixed" | "marigold" | "leaf" | "gold";
};

const assets = (id: EventId) => ({
  background: { tall: `/assets/backgrounds/palace/${id}-tall.webp`, wide: `/assets/backgrounds/palace/${id}-wide.webp` },
  characters: { groom: `/assets/characters/${id}/groom.webp`, bride: `/assets/characters/${id}/bride.webp`, couple: `/assets/characters/${id}/couple.webp` },
});

export const weddingEvents: WeddingEvent[] = [
  {
    id: "lagan", name: "Lagan", hindi: "लगन", setting: "The Welcome Court",
    tagline: "Where the celebrations begin",
    description: "Two families meet, blessings are given, and the wedding is officially under way.",
    date: null, startTime: null, endTime: null, place: "resort", wear: "Ivory, coral and gold",
    outfits: { groom: "an ivory kurta and a rust-red Nehru jacket worked in gold", bride: "a coral and gold lehenga, holding a ceremonial thali" },
    colors: { accent: "#b23a22", deep: "#5d1a14", glow: "#ffd9a3" }, ...assets("lagan"), floor: { tall: 13.5, wide: 8.5 },
    activity: { kind: "flowers", label: "Shower flowers" }, petals: "mixed",
  },
  {
    id: "bhaat", name: "Bhaat", hindi: "भात", setting: "The Family Court",
    tagline: "Gifts, songs and a very full house",
    description: "By tradition, the mother's side of the family arrives with gifts, songs and a great deal of love.",
    date: "2027-02-15", startTime: null, endTime: null, place: "skyzza", tentative: true, wear: "Every bright colour you own",
    outfits: { groom: "a peacock-blue kurta with gota work and a pink sash", bride: "a panelled Rajasthani lehenga in pink, teal, marigold and violet with a leheriya dupatta" },
    colors: { accent: "#0f5a5c", deep: "#4d0f24", glow: "#ffc98a" }, ...assets("bhaat"), floor: { tall: 13.5, wide: 8.5 },
    activity: { kind: "dhol", label: "Play the dhol" }, petals: "mixed",
  },
  {
    id: "haldi", name: "Haldi", hindi: "हल्दी", setting: "The Marigold Court",
    tagline: "Nobody leaves without a little yellow",
    description: "Turmeric, marigolds and mischief. Family and friends bless the couple, one golden handful at a time.",
    date: "2027-02-15", startTime: null, endTime: null, place: "skyzza", wear: "Yellow, and nothing you are too fond of",
    outfits: { groom: "a turmeric-yellow kurta with a marigold garland", bride: "a yellow lehenga with gota flowers and fresh-flower jewellery" },
    colors: { accent: "#a35a00", deep: "#5a2f04", glow: "#ffe08a" }, ...assets("haldi"), floor: { tall: 13.5, wide: 8.5 },
    activity: { kind: "haldi", label: "Splash the haldi" }, petals: "marigold",
  },
  {
    id: "mehendi", name: "Mehendi", hindi: "मेहंदी", setting: "The Garden Pavilion",
    tagline: "The deeper the colour, the deeper the love",
    description: "Henna, music, and stories that get longer every time they are told.",
    date: "2027-02-15", startTime: null, endTime: null, place: "skyzza", wear: "Greens, from mint to emerald",
    outfits: { groom: "a pistachio kurta and an emerald jacket worked in gold", bride: "an emerald lehenga with a rose border, with mehendi on her palms" },
    colors: { accent: "#14503f", deep: "#123c2f", glow: "#e9f0b8" }, ...assets("mehendi"), floor: { tall: 13.5, wide: 8.5 },
    activity: { kind: "mehendi", label: "Draw the mehendi" }, petals: "leaf",
  },
  {
    id: "phera", name: "Phere", hindi: "फेरे", setting: "The Marigold Mandap",
    tagline: "Seven pheras, seven vows",
    description: "Under the mandap, around the sacred fire, two people become one family.",
    date: "2027-02-16", startTime: null, endTime: null, place: "resort", wear: "Your finest: maroon, ivory and gold",
    outfits: { groom: "an ivory achkan worked in gold, with a maroon stole and a marigold garland", bride: "a maroon and gold bridal lehenga, her dupatta drawn over one shoulder, with a marigold garland" },
    colors: { accent: "#9b1f2e", deep: "#4a0a17", glow: "#ffb15c" }, ...assets("phera"), floor: { tall: 13.5, wide: 8.5 },
    activity: { kind: "phera", label: "Walk a phera with them" }, petals: "marigold",
  },
  {
    id: "baraat", name: "Baraat", hindi: "बारात", setting: "The Lantern Avenue",
    tagline: "Dhol, lights and nobody standing still",
    description: "Dhol, lanterns and dancing feet. Come and dance along with both our families and all our friends.",
    date: "2027-02-16", startTime: null, endTime: null, place: null, wear: "Something bright that you can dance in",
    outfits: { groom: "a wine-red sherwani embroidered in gold with an ivory and gold stole", bride: "a tangerine lehenga deepening to hot pink with mirror work" },
    colors: { accent: "#a03a10", deep: "#3a0d2e", glow: "#ffbf6a" }, ...assets("baraat"), floor: { tall: 13.5, wide: 8.5 },
    activity: { kind: "baraat", label: "Dance with the baraat" }, petals: "marigold",
  },
  {
    id: "reception", name: "Reception", hindi: "स्वागत समारोह", setting: "The Grand Ballroom",
    tagline: "The lamps are lit and the hall is yours",
    description: "Good food, warm wishes and a hall full of everyone we love.",
    date: "2027-02-16", startTime: null, endTime: null, place: "resort", wear: "Your most elegant, with a little sparkle",
    outfits: { groom: "a midnight-blue sherwani embroidered in antique gold", bride: "a champagne lehenga deepening to rose, with a rose blouse" },
    colors: { accent: "#8a5a12", deep: "#2b1530", glow: "#ffd68f" }, ...assets("reception"), floor: { tall: 13.5, wide: 8.5 },
    activity: { kind: "confetti", label: "Throw confetti" }, petals: "gold",
  },
];

export const DATE_PLACEHOLDER = "Date to be announced";
export const TIME_PLACEHOLDER = "Timing to be announced";
export const PLACE_PLACEHOLDER = "Place to be announced";
const SOMEWHERE: Place = { name: PLACE_PLACEHOLDER, short: PLACE_PLACEHOLDER, full: PLACE_PLACEHOLDER, mapsQuery: null };

export const eventById = (id: string) => weddingEvents.find((e) => e.id === id);
const clock = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
export const eventDate = (e: WeddingEvent) => (e.date ? new Date(e.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : DATE_PLACEHOLDER);
/** "15 February 2027", or "Most likely 15 February 2027" while it is not settled. */
export const eventDay = (e: WeddingEvent) => (e.date && e.tentative ? `Most likely ${eventDate(e)}` : eventDate(e));
export const placeOf = (e: WeddingEvent) => (e.place ? wedding.places[e.place] : SOMEWHERE);
export const eventPlace = (e: WeddingEvent) => placeOf(e).full + (e.tentative ? " (to be confirmed)" : "");
/** The ceremonies held at one place, in order: "Lagan, Phere and Reception". */
export const heldAt = (p: PlaceId) => listed(weddingEvents.filter((e) => e.place === p).map((e) => e.name));
export const listed = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
export const eventTime = (e: WeddingEvent) => (e.startTime ? clock(e.startTime) + (e.endTime ? ` to ${clock(e.endTime)}` : "") : TIME_PLACEHOLDER);

/**
 * The seven pheras, clockwise with the fire on their right. Most families let the bride lead the first four and the groom
 * the last three. If your Pandit ji says 3 + 4 (he leads three, then she leads four), write { who: "groom", rounds: 3 }
 * here and everything follows: who walks ahead, where they change places, and the words.
 */
export const firstLead = { who: "bride", rounds: 4 } as { who: "bride" | "groom"; rounds: number };
export const leaderOf = (round: number) => (round <= firstLead.rounds ? firstLead.who : firstLead.who === "bride" ? "groom" : "bride");
export type Vow = { name: string; theme: string; vow: string };
export const vows: Vow[] = [
  { name: "Anna", theme: "Nourishment", vow: "To always provide for each other and ensure the family never lacks food or basic necessities." },
  { name: "Bala", theme: "Strength", vow: "To support each other in building physical, mental, and spiritual strength through all ups and downs." },
  { name: "Dhan / Aishwarya", theme: "Prosperity", vow: "To earn wealth through honest means, manage finances together, and build a prosperous life." },
  { name: "Sukha / Kutumb", theme: "Family & Harmony", vow: "To love, respect, and care for each other's families, bringing peace and happiness to the home." },
  { name: "Praja / Santati", theme: "Progeny", vow: "To pray for and raise healthy, noble, and virtuous children." },
  { name: "Arogya / Ritu", theme: "Health & Longevity", vow: "To take care of each other's health and well-being across all seasons and stages of life." },
  { name: "Sakha / Maitri", theme: "Friendship", vow: "To remain lifelong best friends, loyal partners, and united in mind and soul forever." },
];
