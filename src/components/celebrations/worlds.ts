import type { EventId } from "@/config/weddingEvents";

/** The flowers a ceremony is dressed with. Each one is drawn in Flora.tsx. */
export type Bloom = "marigold" | "gold" | "ivory" | "rose" | "blush" | "jasmine" | "pom-pink" | "pom-teal" | "pom-violet" | "pom-sun" | "pearl" | "leaf";
/** What drifts through the air. Drawn in Atmosphere.tsx. */
export type Air = "petals" | "bunting" | "marigold" | "garden" | "embers" | "sparkle";

export type World = {
  /** The cut-paper arch the guest looks through: lit side, dark side, the sheet behind it. */
  paper: [string, string, string];
  /** Foils on each half of the arch, so no two doorways are alike. */
  foils: number;
  /** Flowers along the edge of the arch and on the strings that hang from it. */
  edge: Bloom[]; strings: Bloom[]; tip: "bell" | "leaf" | "tassel" | "drop";
  /** Beads around the doorway into this room, and the light that spills from it. */
  beads: [string, string]; spill: string;
  /** The silk that sweeps past while they change: main colour, fold, shine, border. */
  silk: [string, string, string, string]; motif: "gota" | "bandhani" | "blossom" | "leaves" | "brocade" | "sequin";
  /** Three threads of the colours of the day, shown beside the words on the invitation panel. */
  threads: string[];
  air: Air;
};

/** Each ceremony is its own world. Colours of the words and buttons stay in weddingEvents.ts. */
export const WORLDS: Record<EventId, World> = {
  lagun: { paper: ["#b0402a", "#6b1d15", "#f0b069"], foils: 4, edge: ["marigold", "leaf"], strings: ["marigold", "gold", "marigold", "rose"], tip: "leaf", beads: ["#ffb02e", "#f27a1a"], spill: "#ffdda6", silk: ["#d9532f", "#a5311c", "#f7a06a", "#f3cf7c"], motif: "gota", threads: ["#fff4dc", "#e8694a", "#cf9a35"], air: "petals" },
  bhaat: { paper: ["#a01850", "#560d2c", "#12817d"], foils: 5, edge: ["pom-teal", "pom-sun", "pom-pink", "pom-violet"], strings: ["pom-pink", "pom-sun", "pom-teal", "pom-violet"], tip: "tassel", beads: ["#ffc52e", "#ff4f8b"], spill: "#ffd0a0", silk: ["#c81f62", "#8d0f42", "#f56b9b", "#ffd15c"], motif: "bandhani", threads: ["#d42a6b", "#12817d", "#f2a71b", "#6d3fa0"], air: "bunting" },
  haldi: { paper: ["#d98a10", "#8a4d05", "#ffe17a"], foils: 4, edge: ["marigold", "gold", "gold"], strings: ["gold", "marigold", "ivory", "marigold"], tip: "leaf", beads: ["#ffd12e", "#ff9d1c"], spill: "#fff0a8", silk: ["#f5b51e", "#cf8208", "#ffe27e", "#fff3cf"], motif: "blossom", threads: ["#ffd84a", "#f0a010", "#fff1b8"], air: "marigold" },
  mehendi: { paper: ["#1d6a53", "#0d3529", "#b9cc9a"], foils: 5, edge: ["leaf", "jasmine", "leaf"], strings: ["jasmine", "jasmine", "leaf", "blush"], tip: "leaf", beads: ["#fff6df", "#8fbf7a"], spill: "#eef6c4", silk: ["#1f7a5c", "#0f4c39", "#7cc29c", "#f3dc9a"], motif: "leaves", threads: ["#bfe0c0", "#4f9b6d", "#14503f"], air: "garden" },
  phera: { paper: ["#8f1d2d", "#3d0813", "#e08a1c"], foils: 4, edge: ["marigold", "rose", "marigold"], strings: ["rose", "marigold", "ivory", "marigold"], tip: "bell", beads: ["#ffb13a", "#c8203a"], spill: "#ffc070", silk: ["#a01a2e", "#5f0c1a", "#d9604f", "#f3c964"], motif: "brocade", threads: ["#8f1424", "#fff4dc", "#cf9a35"], air: "embers" },
  reception: { paper: ["#4a2558", "#1c0d28", "#d9b06a"], foils: 5, edge: ["pearl"], strings: ["pearl"], tip: "drop", beads: ["#fff0c4", "#e3b45c"], spill: "#ffe6b0", silk: ["#3b2a6b", "#1f1642", "#9a83cf", "#f6dfa2"], motif: "sequin", threads: ["#2b2f63", "#e9cf9c", "#d58f86"], air: "sparkle" },
};
