import type { EventId } from "@/config/weddingEvents";

/** The flowers a ceremony is dressed with (src/lib/garland.ts). */
export type { Bloom } from "@/lib/garland";
import type { Bloom } from "@/lib/garland";
/** What drifts through the air. Drawn by src/lib/petals.ts. */
import type { Air } from "@/lib/petals";

export type World = {
  /** The cut-paper arch the guest looks through: lit side, dark side, the sheet behind it. */
  paper: [string, string, string];
  /** Foils on each half of the arch, so no two doorways are alike. */
  foils: number;
  /** Flowers along the edge of the arch and on the strings that hang from it. The paintings are already full of marigolds, so these are the other flowers. */
  edge: Bloom[]; strings: Bloom[]; /** The flowers on the frame of its board. */ wreath: Bloom[]; tip: "bell" | "leaf" | "tassel" | "drop";
  /** The light that spills from the doorway into this room. */
  spill: string;
  /** Lamps only: the marble doorway that stands here is dimmed to match. */
  night?: boolean;
  /** The silk that sweeps past while they change: main colour, fold, shine, border. */
  silk: [string, string, string, string]; motif: "gota" | "bandhani" | "blossom" | "leaves" | "brocade" | "sequin";
  /** Three threads of the colours of the day, shown beside the words on the invitation panel. */
  threads: string[];
  air: Air;
};

/** Each ceremony is its own world. Colours of the words and buttons stay in weddingEvents.ts. */
export const WORLDS: Record<EventId, World> = {
  lagan: { paper: ["#b0402a", "#6b1d15", "#f0b069"], foils: 4, edge: ["coral", "leaf", "ivory", "leaf"], strings: ["ivory", "coral", "ivory", "ivory"], wreath: ["coral", "ivory", "blush", "coral", "jasmine"], tip: "leaf", spill: "#ffdda6", silk: ["#d9532f", "#a5311c", "#f7a06a", "#f3cf7c"], motif: "gota", threads: ["#fff4dc", "#e8694a", "#cf9a35"], air: "petals" },
  bhaat: { paper: ["#a01850", "#560d2c", "#12817d"], foils: 5, edge: ["pom-teal", "pom-sun", "pom-pink", "pom-violet"], strings: ["pom-pink", "pom-sun", "pom-teal", "pom-violet"], wreath: ["pom-pink", "pom-sun", "pom-teal", "marigold", "pom-violet"], tip: "tassel", spill: "#ffd0a0", silk: ["#c81f62", "#8d0f42", "#f56b9b", "#ffd15c"], motif: "bandhani", threads: ["#d42a6b", "#12817d", "#f2a71b", "#6d3fa0"], air: "bunting" },
  haldi: { paper: ["#d98a10", "#8a4d05", "#ffe17a"], foils: 4, edge: ["ivory", "leaf", "gold", "leaf"], strings: ["ivory", "ivory", "gold", "ivory"], wreath: ["gold", "ivory", "marigold", "gold", "jasmine"], tip: "leaf", spill: "#fff0a8", silk: ["#f5b51e", "#cf8208", "#ffe27e", "#fff3cf"], motif: "blossom", threads: ["#ffd84a", "#f0a010", "#fff1b8"], air: "marigold" },
  mehendi: { paper: ["#1d6a53", "#0d3529", "#b9cc9a"], foils: 5, edge: ["leaf", "jasmine", "leaf"], strings: ["jasmine", "jasmine", "leaf", "blush"], wreath: ["blush", "jasmine", "ivory", "blush", "jasmine"], tip: "leaf", spill: "#eef6c4", silk: ["#1f7a5c", "#0f4c39", "#7cc29c", "#f3dc9a"], motif: "leaves", threads: ["#bfe0c0", "#4f9b6d", "#14503f"], air: "garden" },
  phera: { paper: ["#8f1d2d", "#3d0813", "#e08a1c"], foils: 4, edge: ["rose", "ivory", "rose"], strings: ["rose", "rose", "ivory", "rose"], wreath: ["rose", "blush", "rose", "ivory", "marigold"], tip: "bell", spill: "#ffc070", silk: ["#a01a2e", "#5f0c1a", "#d9604f", "#f3c964"], motif: "brocade", threads: ["#8f1424", "#fff4dc", "#cf9a35"], night: true, air: "embers" },
  baraat: { paper: ["#7a1f4e", "#350a26", "#f0932b"], foils: 5, edge: ["pom-sun", "rose", "pom-pink", "rose"], strings: ["pom-sun", "pom-pink", "pom-sun", "rose"], wreath: ["marigold", "rose", "gold", "pom-pink", "coral"], tip: "tassel", spill: "#ffcf7a", silk: ["#e2571a", "#a3210f", "#ffb066", "#ffe09a"], motif: "gota", threads: ["#f0821e", "#d1126a", "#6d1236"], night: true, air: "marigold" },
  reception: { paper: ["#4a2558", "#1c0d28", "#d9b06a"], foils: 5, edge: ["pearl"], strings: ["pearl"], wreath: ["blush", "ivory", "blush", "jasmine", "ivory"], tip: "drop", spill: "#ffe6b0", silk: ["#3b2a6b", "#1f1642", "#9a83cf", "#f6dfa2"], motif: "sequin", threads: ["#2b2f63", "#e9cf9c", "#d58f86"], night: true, air: "sparkle" },
};
