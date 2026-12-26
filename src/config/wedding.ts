/**
 * ─────────────────────────────────────────────────────────────
 *  EVERYTHING YOU MAY WANT TO EDIT LIVES IN THIS FILE.
 *  Text inside [square brackets] is a placeholder: it is shown on
 *  the site with a dashed underline until you replace it.
 * ─────────────────────────────────────────────────────────────
 */

export type WeddingEvent = {
  id: string;
  name: string;
  illustration: "mandap" | "reception";
  description: string;
  /** YYYY-MM-DD */
  date: string;
  /** 24h "HH:MM" (India time). Leave null until it is confirmed. */
  startTime: string | null;
  endTime: string | null;
};

export type GalleryItem = {
  category: string;
  /** e.g. "/assets/gallery/engagement-1.jpg". null shows a labelled placeholder. */
  src: string | null;
  alt: string;
  /** Shape of the frame in the grid. */
  shape: "tall" | "wide" | "square";
};

type BrideDress = "terracotta" | "maroon" | "rani" | "ivory";
/**
 * The bride's dress, everywhere on the site and in the link preview.
 * Compare them side by side in docs/dress-options.jpg
 */
const brideDress: BrideDress = "maroon";

export const wedding = {
  couple: {
    groom: { name: "Akshay", hindi: "अक्षय", image: "/assets/characters/groom.webp" },
    bride: { name: "Muskan", hindi: "मुस्कान", image: `/assets/characters/bride-${brideDress}.webp` },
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
    mapsQuery: "Krishna Resort, Bari, Dholpur, Rajasthan, India",
    note: "[Add a landmark or full address]",
  },

  events: [
    {
      id: "phere",
      name: "Phere",
      illustration: "mandap",
      description: "Seven circles around the sacred fire, and a promise with every one.",
      date: "2027-02-16",
      startTime: null,
      endTime: null,
    },
    {
      id: "reception",
      name: "Reception",
      illustration: "reception",
      description: "Good food, warm wishes and an evening with everyone we love.",
      date: "2027-02-16",
      startTime: null,
      endTime: null,
    },
  ] satisfies WeddingEvent[] as WeddingEvent[],
  timePlaceholder: "[Add event timing]",

  hero: { line1: "Two Hearts.", line2: "One Beautiful Beginning." },

  /** Exactly four chapters: the characters move closer with each one. */
  story: [
    { title: "A Beautiful Beginning", text: "[Write two or three lines about how it all began.]" },
    { title: "Two Different Stories", text: "[Share a little about who you each were before you met.]" },
    { title: "One Special Connection", text: "[Describe the moment you both knew.]" },
    { title: "Forever Starts Here", text: "[Add a line about the life you are about to begin together.]" },
  ],

  celebration: {
    title: "Come, let the flowers fall",
    text: "In every Indian wedding, guests bless the couple with petals. Tap anywhere and send us yours.",
    button: "Shower petals",
  },

  gallery: [
    { category: "Couple photo", src: null, alt: "Akshay and Muskan together", shape: "tall" },
    { category: "Engagement", src: null, alt: "Akshay and Muskan at their engagement", shape: "wide" },
    { category: "Couple photo", src: null, alt: "A candid moment of Akshay and Muskan", shape: "tall" },
    { category: "Pre-wedding", src: null, alt: "Pre-wedding portrait of Akshay and Muskan", shape: "square" },
    { category: "Engagement", src: null, alt: "The ring exchange", shape: "square" },
    { category: "Pre-wedding", src: null, alt: "Pre-wedding shoot of Akshay and Muskan", shape: "wide" },
    { category: "Wedding moment", src: null, alt: "A moment from the wedding celebrations", shape: "square" },
    { category: "Wedding moment", src: null, alt: "Family and friends at the wedding celebrations", shape: "square" },
  ] satisfies GalleryItem[] as GalleryItem[],

  travel: [
    { id: "train", title: "By train", text: "[Add the nearest station and pickup details]" },
    { id: "road", title: "By road", text: "[Add driving directions and parking details]" },
    { id: "air", title: "By air", text: "[Add the nearest airport and transfer details]" },
    { id: "stay", title: "Where to stay", text: "[Add accommodation details for guests]" },
  ],

  contact: {
    /** Shown in the RSVP section. null hides the line. */
    name: "[Add contact name]",
    phone: null as string | null, // e.g. "+91 98765 43210"
    /** Digits only with country code, e.g. "919876543210". Enables an "RSVP on WhatsApp" fallback. */
    whatsapp: null as string | null,
  },

  rsvp: {
    heading: "We Would Love to Celebrate With You!",
    text: "Let us know if you can make it, so we can save you a seat and a sweet.",
    maxGuests: 10,
    /** Where submissions go is set in .env.local. See docs/RSVP_SETUP.md. */
    endpoint: "/api/rsvp",
  },

  finale: {
    title: "Your Presence Will Make Our Celebration Even More Special.",
    signoff: "With Love,",
  },

  music: {
    src: "/assets/audio/placeholder-music.wav",
    volume: 0.35,
    /** true = begin when a guest taps "Open Our Invitation" (browsers allow it, as it is a tap). */
    playOnOpen: false,
  },

  /**
   * Real video clips. Leave null to use the built-in animated scenes.
   * Prompts for generating each clip are in VIDEO_ASSETS.md.
   */
  videos: {
    entrance: null as string | null, // "/assets/videos/entrance.webm"
    glance: null as string | null,
    reveal: null as string | null,
    celebration: null as string | null,
    farewell: null as string | null,
  },

  share: {
    /** Set NEXT_PUBLIC_SITE_URL when you deploy so link previews work. */
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    title: "Akshay & Muskan | 16 February 2027",
    description: "You are invited to the wedding celebration of Akshay & Muskan at Krishna Resort, Bari, Dholpur, Rajasthan.",
    image: `/assets/backgrounds/share-${brideDress}.jpg`,
  },
};

export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());
