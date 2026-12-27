/**
 * ─────────────────────────────────────────────────────────────
 *  EVERYTHING YOU MAY WANT TO EDIT LIVES HERE,
 *  except the seven ceremonies, which are in weddingEvents.ts.
 *  Anything set to null is not known yet. Guests never see a gap:
 *  that line is left out, or says "to be announced".
 * ─────────────────────────────────────────────────────────────
 */
export type GalleryCategory = "Couple" | "Engagement" | "Pre-wedding" | "Special Moments" | "Wedding Celebrations";
export type GalleryItem = {
  category: GalleryCategory;
  /** e.g. "/assets/gallery/engagement-1.jpg". null shows a labelled placeholder. */
  src: string | null;
  alt: string;
  /** Shape of the palace frame. */
  shape: "tall" | "wide" | "square";
};

export type PlaceId = "resort" | "skyzza";
/** mapsQuery: what Google Maps should look for, or null until there is an exact address. Directions appear once it is set. */
export type Place = { name: string; short: string; full: string; mapsQuery: string | null };

export type FamilyGroup = { scene: string; people: { name: string; relation: string; look?: string; body?: "groom" | "bride" }[] };
export type FamilySide = { title: string; hindi: string; groups: FamilyGroup[] };

/** The address link previews use: the one you set, else the one Vercel gives the site, else this computer. The placeholder of .env.example does not count. */
const siteUrl = () => { const own = process.env.NEXT_PUBLIC_SITE_URL, host = process.env.VERCEL_PROJECT_PRODUCTION_URL; return own && !own.includes("your-domain") ? own : host ? `https://${host}` : "http://localhost:3000"; };

export const wedding = {
  couple: {
    groom: { name: "Akshay", hindi: "अक्षय", image: "/assets/characters/couture/groom.webp" },
    bride: { name: "Muskan", hindi: "मुस्कान", image: "/assets/characters/couture/bride.webp" },
  },

  /** The countdown runs to this moment. Add the real start time when you know it. */
  date: "2027-02-16T00:00:00+05:30",
  dateLabel: "16 February 2027",
  timeZone: "Asia/Kolkata",

  venue: {
    name: "Krishna Resort",
    city: "Bari",
    region: "Dholpur, Rajasthan",
    full: "Krishna Resort, Bari, Dholpur, Rajasthan, India",
    /** Used for the map and directions. Swap in an exact address or "lat,lng" if you have one. */
    mapsQuery: "Krishna Resort, Tulsivan Road Bypass, Bari, Rajasthan 328021",
    /** From the resort's own Instagram page. */
    address: "Tulsivan Road Bypass, Bari, Dholpur, Rajasthan 328021",
    /** A landmark for drivers, or null. */
    note: null as string | null,
  },

  /** The two places the ceremonies are held. Which ceremony is where is set in weddingEvents.ts. */
  places: {
    resort: { name: "Krishna Resort", short: "Krishna Resort, Bari", full: "Krishna Resort, Bari, Dholpur, Rajasthan", mapsQuery: "Krishna Resort, Tulsivan Road Bypass, Bari, Rajasthan 328021" },
    /** Add its address or "lat,lng" as mapsQuery and a directions button appears wherever Skyzza is mentioned. */
    skyzza: { name: "Skyzza", short: "Skyzza", full: "Skyzza", mapsQuery: null },
  } as Record<PlaceId, Place>,

  /** The blessing and the words on the invitation card, read when the palace doors open. */
  invitation: {
    shlok: "॥ श्री गणेशाय नमः ॥",
    mantra: ["वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।", "निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥"],
    blessing: "With the divine blessings of Lord Ganesha and the love and blessings of our families,",
    host: "Bansal & Singhal Families",
    request: "cordially invite you to celebrate the wedding of",
    button: "Enter the celebration",
  },
  gate: { overline: "You Are Invited", button: "Open the doors" },
  hero: { line1: "Two Hearts.", line2: "One Beautiful Beginning." },
  /** The walk through the courtyard at the top of the page. Each entry in a list is one line on screen. */
  arrival: {
    hint: "Scroll to walk in",
    note: { title: "Welcome, dear guest", text: "Take your time. The flowers were put out for you." },
    statement: ["With joy in our hearts", "and our families' blessings,", "we invite you."],
    end: ["Come in, we have", "been waiting for you."],
    ring: "Enter the celebration", cta: "Enter the celebration",
  },
  /** The flight to the venue. */
  resort: {
    kicker: "Where we marry", music: "Play music",
    lawn: ["Walk across", "the lawn with us."],
    porch: ["The lights", "are already on."],
    end: ["We will meet you", "at the door."],
    ring: "Come on in", cta: "Go in and see how to reach us",
  },

  welcome: {
    title: "The palace doors are open",
    text: "Walk through our story, dance through our celebrations, and stand beside us as we begin our life together.",
  },

  /** Four chapters. In each one the couple stands a little closer. Written to be true of any couple: make them your own. */
  story: [
    { title: "A Beautiful Beginning", text: "Every story has a first page. This is where ours opens." },
    { title: "Two Hearts, One Journey", text: "Two hearts, each with its own rhythm, slowly learning the same song." },
    { title: "The Beginning of Forever", text: "And then, without any fuss at all, it was forever." },
    { title: "Our Celebration", text: "Now the lamps are lit and the next chapter begins, with all of you in it." },
  ],

  /**
   * The families, as they stand under their arches. `look` names a figure's outfit in public/assets/characters/family; a child on
   * somebody's lap has none of their own. `scene` is the painted room behind them.
   */
  family: {
    text: "Two families, and very soon only one.",
    /** Not shown to guests who asked their device for less movement. */
    hint: "Tap an arch and they will dance for you.",
    /** All of them on the palace steps. */
    together: { title: "Welcome from all of us", hindi: "आपका हार्दिक स्वागत है", text: "Side by side, with folded hands and open arms." },
    sides: [
      { title: "Akshay’s Family", hindi: "वर पक्ष", groups: [
        { scene: "hall", people: [{ name: "Pawan Bansal", relation: "Akshay’s father", look: "pawan", body: "groom" }, { name: "Nirmal Bansal", relation: "Akshay’s mother", look: "nirmal", body: "bride" }] },
        { scene: "mehendi", people: [{ name: "Avdesh Goyal", relation: "Akshay’s jijaji", look: "avdesh", body: "groom" }, { name: "Avyukt Goyal", relation: "Akshay’s bhanja" }, { name: "Komal Goyal", relation: "Akshay’s sister", look: "komal", body: "bride" }] },
        { scene: "baraat", people: [{ name: "Sahil Bansal", relation: "Akshay’s brother", look: "sahil", body: "groom" }] },
      ] },
      { title: "Muskan’s Family", hindi: "वधू पक्ष", groups: [
        { scene: "lagan", people: [{ name: "Anil Singhal", relation: "Muskan’s father", look: "anil", body: "groom" }, { name: "Ashu Singhal", relation: "Muskan’s mother", look: "ashu", body: "bride" }] },
        { scene: "reception", people: [{ name: "Saurabh Bansal", relation: "Muskan’s jijaji", look: "saurabh", body: "groom" }, { name: "Apoorva Bansal", relation: "Muskan’s sister", look: "apoorva", body: "bride" }] },
        { scene: "haldi", people: [{ name: "Vishal Singhal", relation: "Muskan’s brother", look: "vishal", body: "groom" }, { name: "Prachi Singhal", relation: "Muskan’s bhabhi", look: "prachi", body: "bride" }] },
      ] },
    ] as FamilySide[],
  },

  gallery: [
    { category: "Couple", src: null, alt: "Akshay and Muskan together", shape: "tall" },
    { category: "Engagement", src: null, alt: "Akshay and Muskan at their engagement", shape: "wide" },
    { category: "Pre-wedding", src: null, alt: "Pre-wedding portrait of Akshay and Muskan", shape: "square" },
    { category: "Couple", src: null, alt: "A candid moment of Akshay and Muskan", shape: "square" },
    { category: "Special Moments", src: null, alt: "A special moment with family", shape: "tall" },
    { category: "Engagement", src: null, alt: "The ring exchange", shape: "square" },
    { category: "Pre-wedding", src: null, alt: "Pre-wedding shoot of Akshay and Muskan", shape: "wide" },
    { category: "Special Moments", src: null, alt: "A special moment with friends", shape: "square" },
    { category: "Wedding Celebrations", src: null, alt: "A moment from the wedding celebrations", shape: "tall" },
    { category: "Wedding Celebrations", src: null, alt: "Family and friends at the wedding celebrations", shape: "wide" },
  ] satisfies GalleryItem[] as GalleryItem[],

  /** Guest guide and venue page. */
  travel: [
    { id: "road", title: "By road", text: "Turn-by-turn directions to the resort gate, from wherever you are setting out.", link: "Drive there", mode: "driving" },
    { id: "train", title: "By train or bus", text: "See which trains and buses can bring you to Bari.", link: "See connections", mode: "transit" },
    { id: "stay", title: "Staying over", text: "Look for rooms close to the resort.", link: "Find a room nearby", mode: "stay" },
  ] as { id: string; title: string; text: string; link: string; mode: "driving" | "transit" | "stay" }[],
  /** Parking, pickup or room-block details for guests, or null. Each one that is set gets its own card. */
  parking: null as string | null,
  pickup: null as string | null,
  faq: [
    { q: "Is everything in the same place?", a: "No. Lagan, Phere and Reception are at Krishna Resort in Bari. Haldi and Mehendi are at Skyzza, and Bhaat will most likely be there too. The place for the Baraat will be announced here." },
    { q: "What time should I come?", a: "Timings are still being settled. They will appear beside each ceremony on this page as soon as they are fixed." },
    { q: "What should I wear?", a: "Come as festive as you like. If you enjoy matching, we will be in yellow for the Haldi, green for the Mehendi, and maroon and ivory for the Phere." },
    { q: "Where can I leave a wish for you?", a: "In the letter near the end of this page. It takes less than a minute, and your wish then hangs on the wishing wall for everyone to read." },
    { q: "What if a date or place is still missing?", a: "It will appear on this page once it is settled. Please open this link again before you travel." },
  ],

  contact: {
    name: null as string | null,
    phone: null as string | null, // e.g. "+91 98765 43210"
    /** Digits only with country code, e.g. "919876543210". Adds a "Write on WhatsApp" link. */
    whatsapp: null as string | null,
  },

  /** The letter guests write their wishes in, and the wall where all of them hang. */
  wishes: {
    heading: "Send us your wishes",
    text: "A blessing, a memory, a piece of advice or a terrible joke. We will read every single one.",
    note: "Your name and your wish will hang on the wishing wall, where every guest can read them.",
    thanks: "Your wish is safely with us, and it already hangs on the wishing wall.",
    /** Longest wish, in characters. */
    maxLength: 500,
    /** Where wishes are saved is set in .env.local. See docs/WISHES_SETUP.md. */
    endpoint: "/api/wishes",
    wall: {
      heading: "The Wishing Wall",
      text: "Every wish you send us hangs here, the newest first.",
      /** Wishes on one page of the wall. */
      perPage: 6, perPageOnPhones: 4,
      empty: { title: "The first pin is waiting", text: "No wishes yet. Yours could be the very first one on this wall.", guide: "Go on, be the first. We cannot wait to read it." },
      guide: "We read every one of these together. Some of them twice.",
    },
  },

  finale: { title: "Your presence will make our celebration even more special.", signoff: "With love," },

  music: {
    src: "/assets/audio/placeholder-music.wav",
    volume: 0.35,
    /** true = begin when a guest taps "Enter the Celebration" (browsers allow it, as it is a tap). */
    playOnOpen: false,
  },

  /**
   * Real video clips. Leave null to use the built-in animated scenes.
   * Prompts for generating each clip are in VIDEO_ASSETS.md.
   */
  videos: { entrance: null, glance: null, lagan: null, bhaat: null, haldi: null, mehendi: null, phera: null, baraat: null, reception: null, farewell: null } as Record<"entrance" | "glance" | "lagan" | "bhaat" | "haldi" | "mehendi" | "phera" | "baraat" | "reception" | "farewell", string | null>,

  share: {
    /** Set NEXT_PUBLIC_SITE_URL when you deploy so link previews work. */
    url: siteUrl(),
    title: "Akshay & Muskan | 16 February 2027",
    description: "You are invited to the wedding celebration of Akshay & Muskan. Phere and Reception on 16 February 2027 at Krishna Resort, Bari, Dholpur, Rajasthan.",
    image: "/assets/backgrounds/share-palace.jpg",
  },
};

/** The relative an outfit belongs to. */
export const kinOf = (look: string) => wedding.family.sides.flatMap((s) => s.groups).flatMap((g) => g.people).find((p) => p.look === look);

export const isPlaceholder = (s?: string | null) => !!s && /^\[.*\]$/.test(s.trim());

/** Every part of the journey, in the order guests walk through it. The links lead to places on the one long page. */
export const PAGES = [
  { href: "/#home", label: "Home", room: "The Palace Gate" },
  { href: "/#story", label: "Our Story", room: "The Lake Palace" },
  { href: "/#family", label: "Families", room: "Bansal and Singhal" },
  { href: "/#celebrations", label: "Celebrations", room: "Seven Ceremonies" },
  { href: "/#venue", label: "Venue", room: "Krishna Resort" },
  { href: "/#gallery", label: "Gallery", room: "The Picture Pavilion" },
  { href: "/#guide", label: "Guest Guide", room: "Plan Your Visit" },
  { href: "/#wishes", label: "Send Your Wishes", room: "The Wishing Wall" },
] as const;
