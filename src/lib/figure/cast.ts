import type { Look, Who } from "../looks";
import type { ActName } from "./moves";
/**
 * Who does what, and where. The outfit decides first (a haldi looks nothing like a reception), then the part of the page
 * (`role`): the gate, the letter, the farewell and so on each have movements of their own. Names are in gestures.ts,
 * manners.ts and dances.ts.
 */
export type Role = "gate" | "invitation" | "welcome" | "arrival" | "beginning" | "stories" | "connection" | "forever" | "resort" | "venue" | "guest" | "gallery" | "letter" | "sent" | "wall" | "farewell";
/** What one of them does, and what the other does with it. */
export type Duet = readonly [him: ActName, her: ActName];
export type Part = { /** Ways of simply standing there. */ rest: ActName[]; /** Little things they do by themselves. */ own: ActName[]; /** When their thoughts are with the other one. */ near: ActName[]; greet: ActName[]; wave: ActName[]; welcome: ActName[]; /** Alone: what the scene is about, and a celebration. */ act: ActName[]; party: ActName[]; talk: ActName[] };
type Pairs = { act?: Duet[]; party?: Duet[] };
type Scene = Partial<Record<Who, Partial<Part>>> & { duets?: Pairs };

const HIM: Part = {
  rest: ["restL", "restR", "restClasp", "restPocket", "restHip"], own: ["stole", "lookUp", "laugh", "shy", "cuff", "groove"], near: ["admire", "whisper", "shy", "beckon"], greet: ["namaste", "all"], wave: ["wave"], welcome: ["welcome", "present"],
  act: ["toss", "clap"], party: ["bhangra", "luddi", "cheer", "punjabi"], talk: ["say", "present", "open", "say", "think", "welcome"],
};
const HER: Part = {
  rest: ["restL", "restR", "herRestHands", "herRestArm", "herRestHip"], own: ["tuck", "sway", "jhumka", "herLookUp", "giggle", "herGroove"], near: ["bashful", "hold", "herWhisper", "giggle"], greet: ["herNamaste", "herAll"], wave: ["herWave"], welcome: ["herWelcome", "herPresent"],
  act: ["herClap", "twirl"], party: ["thumka", "twirl", "chutki", "hop"], talk: ["herSay", "herPresent", "peek", "herSay", "herWelcome"],
};
const DUETS: Required<Pairs> = { act: [["toss", "herToss"], ["clap", "twirl"]], party: [["bhangra", "thumka"], ["taali", "herTaali"], ["spin", "twirl"], ["cheer", "hop"]] };

/** Each ceremony. "-sit" is the same one, seated beside its details. */
const LOOKS: Partial<Record<Look, Scene>> = {
  // calm and respectful: blessings, the aarti plate, a room full of elders
  lagan: {
    groom: { own: ["pranam", "heart", "stole", "lookUp"], near: ["admire", "shy"], greet: ["all"], act: ["namaste", "pranam"], talk: ["say", "present", "heart", "say"] },
    bride: { rest: ["restL", "restR"], own: ["aarti", "carryBow", "carryRound"], near: ["bashful"], greet: ["offer"], wave: ["carryBow"], welcome: ["offer"], act: ["aarti", "carryRound"], party: ["carry", "aarti", "carryRound"], talk: ["offer", "aarti"] },
    duets: { act: [["toss", "aarti"], ["pranam", "carryBow"]], party: [["taali", "carry"], ["admire", "carryRound"], ["clap", "aarti"]] },
  },
  // the family arrives: feet are touched, then everybody dances to the dhol
  bhaat: {
    groom: { own: ["pranam", "open", "groove", "laugh"], greet: ["pranam", "all"], welcome: ["open"], act: ["dhol", "bhangra"], party: ["dhol", "luddi", "heels"] },
    bride: { own: ["herPranam", "sway", "bangles", "herGroove"], greet: ["herPranam", "herAll"], act: ["herTaali", "ghoomar"], party: ["herTaali", "ghoomar", "chutki"] },
    duets: { act: [["dhol", "ghoomar"]], party: [["dhol", "ghoomar"], ["taali", "herTaali"], ["luddi", "chutki"], ["heels", "swish"]] },
  },
  // mischief: whoever has the bowl wins
  haldi: {
    groom: { own: ["laugh", "smear", "flick", "groove"], near: ["flick", "dodge", "admire"], greet: ["wave", "open"], act: ["dodge", "smear"], party: ["bhangra", "toss", "heels"] },
    bride: { rest: ["restL", "restR"], own: ["dab", "carryLaugh", "sway"], near: ["dab", "carryLaugh"], greet: ["offer"], wave: ["carryBow"], welcome: ["offer"], act: ["dab", "carryLaugh"], party: ["carry", "twirl", "dab"], talk: ["offer", "carryLaugh", "sway"] },
    duets: { act: [["dodge", "dab"], ["smear", "carryLaugh"]], party: [["heels", "carry"], ["dodge", "dab"], ["flick", "carryLaugh"]] },
  },
  "haldi-sit": {
    groom: { rest: ["rest"], own: ["laugh", "smear", "wave"], near: ["flick", "admire", "dodge"], greet: ["wave"], act: ["dodge", "smear"], party: ["clap", "toss"], talk: ["say", "laugh"] },
    bride: { rest: ["rest"], own: ["dab", "carryLaugh", "sway"], near: ["dab", "bashful"], greet: ["offer"], wave: ["offer"], welcome: ["offer"], act: ["dab", "carryLaugh"], party: ["carryLaugh", "dab"], talk: ["offer", "sway"] },
    duets: { act: [["dodge", "dab"], ["smear", "carryLaugh"]], party: [["clap", "carryLaugh"], ["dodge", "dab"]] },
  },
  // patience: palms to show, to blow on and to shake dry
  mehendi: {
    groom: { own: ["heart", "groove", "lookUp", "laugh"], near: ["admire", "whisper"], act: ["admire", "dazzled"], party: ["taali", "luddi", "shimmy"] },
    bride: { own: ["palms", "blow", "dry", "sway"], near: ["show", "bashful"], act: ["palms", "show"], party: ["mudra", "swish", "herTaali"], talk: ["palms", "herSay", "blow", "show"] },
    duets: { act: [["admire", "palms"], ["dazzled", "show"], ["laugh", "dry"]], party: [["taali", "herTaali"], ["shimmy", "mudra"]] },
  },
  "mehendi-sit": {
    groom: { rest: ["rest"], own: ["heart", "laugh", "lookUp"], near: ["admire", "whisper"], act: ["admire", "whisper"], party: ["clap", "laugh"], talk: ["say", "think"] },
    bride: { rest: ["rest"], own: ["palms", "blow", "dry"], near: ["show", "giggle"], act: ["palms", "show"], party: ["herClap", "dry"], talk: ["palms", "herSay", "blow"] },
    duets: { act: [["admire", "palms"], ["whisper", "giggle"], ["laugh", "dry"]], party: [["clap", "herClap"], ["laugh", "dry"]] },
  },
  // solemn until the seventh round, then petals
  phera: {
    groom: { rest: ["restL", "restR", "restClasp"], own: ["heart", "bless", "lookUp"], near: ["admire", "whisper"], act: ["offerFire"], party: ["toss", "cheer"] },
    bride: { rest: ["restL", "restR", "herRestHands"], own: ["hold", "tuck", "bashful"], near: ["hold", "bashful"], act: ["offerFire"], party: ["herToss", "hop"] },
    duets: { act: [["offerFire", "offerFire"]], party: [["toss", "herToss"], ["admire", "hold"], ["cheer", "hop"]] },
  },
  "phera-sit": {
    groom: { rest: ["rest"], own: ["offerFire", "bless", "admire"], near: ["admire"], greet: ["bless"], wave: ["namaste"], welcome: ["bless"], act: ["offerFire"], party: ["clap", "bless"] },
    bride: { rest: ["rest"], own: ["offerFire", "bless", "hold"], near: ["hold"], greet: ["bless"], wave: ["herNamaste"], welcome: ["bless"], act: ["offerFire"], party: ["herClap", "bless"] },
    duets: { act: [["offerFire", "offerFire"]], party: [["clap", "herClap"], ["bless", "bless"]] },
  },
  // the street belongs to them, and nobody stands still
  baraat: {
    groom: { rest: ["restHip", "restR", "restL"], own: ["groove", "spin", "shimmy", "puff"], near: ["beckon", "shimmy"], greet: ["open", "punjabi"], wave: ["punjabi"], welcome: ["open"], act: ["nagin", "dhol", "jhoom"], party: ["nagin", "punjabi", "dhol", "jhoom", "bhangra"], talk: ["open", "groove"] },
    bride: { rest: ["herRestHip", "restR", "restL"], own: ["herGroove", "chutki", "bangles", "herPuff"], near: ["pull", "giggle", "herShimmy"], greet: ["herWave", "chutki"], act: ["jhatka", "chutki"], party: ["jhatka", "ghoomar", "herShimmy", "swish", "thumka"], talk: ["herSay", "herBeckon"] },
    duets: { act: [["nagin", "chutki"]], party: [["nagin", "chutki"], ["shimmy", "herShimmy"], ["punjabi", "jhatka"], ["jhoom", "swish"], ["dhol", "ghoomar"]] },
  },
  // evening elegance: the outfit is shown, a hand is asked for, they dance as one
  reception: {
    groom: { rest: ["restPocket", "restClasp", "restL"], own: ["cuff", "model", "stole", "lookUp"], near: ["beckon", "admire", "waltz", "dazzled"], greet: ["heart", "all"], wave: ["kiss", "wave"], act: ["waltz", "spin"], party: ["waltz", "luddi", "cheer"] },
    bride: { rest: ["herRestHip", "herRestArm", "restR"], own: ["herModel", "jhumka", "herLookUp", "twirl"], near: ["hold", "bashful", "herWaltz"], greet: ["herWelcome", "herAll"], wave: ["herKiss", "herWave"], act: ["herWaltz", "twirl"], party: ["herWaltz", "mudra", "hop"] },
    duets: { act: [["waltz", "herWaltz"]], party: [["waltz", "herWaltz"], ["dazzled", "twirl"], ["luddi", "mudra"], ["beckon", "peek"], ["cheer", "hop"]] },
  },
};
/** The parts of the page beside the ceremonies. */
const ROLES: Partial<Record<Role, Scene>> = {
  // they wait for somebody, and it is you
  gate: { groom: { rest: ["restClasp", "restL", "restR"], own: ["lookUp", "stole", "groove", "all"], near: ["admire", "wave", "whisper"] }, bride: { rest: ["restL", "restR", "herRestArm"], own: ["jhumka", "herLookUp", "tuck", "herWave"], near: ["bashful", "giggle"] } },
  invitation: { groom: { own: ["heart", "stole", "present", "shy"], greet: ["all"], near: ["admire", "whisper"] }, bride: { own: ["tuck", "herPresent", "jhumka", "sway"], greet: ["herAll"], near: ["hold", "giggle"] } },
  arrival: { groom: { own: ["lookUp", "present", "all", "laugh"], near: ["admire", "whisper", "beckon"], welcome: ["present", "open"], greet: ["all"] }, bride: { own: ["herLookUp", "sway", "herPresent", "herModel"], near: ["bashful", "hold", "herWhisper"], welcome: ["herPresent"], greet: ["herAll"] } },
  welcome: { groom: { own: ["open", "kiss", "stole", "laugh"], greet: ["namaste"], near: ["beckon", "admire"] }, bride: { own: ["twirl", "herKiss", "jhumka", "sway"], greet: ["herNamaste"], near: ["hold", "bashful"] } },
  // our story, chapter by chapter: strangers first, then a wave, then a look, then a hand
  beginning: { groom: { own: ["think", "cuff"], near: ["shy"] }, bride: { own: ["tuck", "sway"], near: ["bashful"] } },
  stories: { groom: { own: ["wave", "groove", "cuff"], wave: ["wave"], near: ["shy", "laugh"] }, bride: { own: ["carryLaugh", "carryBow"], wave: ["carryBow"], near: ["bashful"] } },
  connection: { groom: { own: ["dazzled", "beckon", "shy"], near: ["admire", "beckon", "dazzled"] }, bride: { own: ["jhumka", "peek", "twirl"], near: ["bashful", "hold", "giggle"] } },
  forever: { groom: { own: ["beckon", "whisper", "heart"], greet: ["beckon"], near: ["admire", "waltz"] }, bride: { own: ["hold", "heartHands", "peek"], greet: ["peek"], near: ["hold", "herWaltz"] } },
  resort: { groom: { own: ["present", "lookUp", "open"], near: ["beckon", "whisper"] }, bride: { own: ["carryBow", "sway"], near: ["bashful"] } },
  // stepping in to say something useful
  venue: { groom: { own: ["present", "lookUp"], talk: ["present", "say", "open", "present", "say"] } },
  guest: { bride: { own: ["carryLaugh", "carryBow"], talk: ["offer", "carryLaugh", "carryBow", "carry"] } },
  gallery: { bride: { own: ["herPresent", "herLookUp"], welcome: ["herPresent", "heartHands"], talk: ["herPresent", "herSay", "peek", "herPresent"] } },
  letter: { groom: { own: ["ask", "heart", "think"], welcome: ["ask", "present"], near: ["whisper", "admire"] }, bride: { own: ["herAsk", "tuck", "heartHands"], welcome: ["herAsk", "herPresent"], near: ["herWhisper", "hold"] } },
  sent: { groom: { party: ["yes", "kiss", "luddi"] }, bride: { party: ["hop", "heartHands", "twirl"] }, duets: { party: [["yes", "hop"], ["heart", "heartHands"], ["kiss", "herKiss"], ["spin", "twirl"]] } },
  wall: { groom: { own: ["present", "heart"], talk: ["present", "heart", "say", "lookUp"] } },
  farewell: { groom: { rest: ["restClasp", "restL"], own: ["kiss", "heart", "whisper", "wave"], greet: ["all"], wave: ["wave", "kiss"], near: ["whisper", "admire", "waltz"] }, bride: { rest: ["restR", "herRestHands"], own: ["herKiss", "heartHands", "herWave", "sway"], greet: ["herAll"], wave: ["herWave", "herKiss"], near: ["hold", "herWaltz", "giggle"] } },
};
const known = new Map<string, Part>();
export function partOf(look: Look, who: Who, role?: Role): Part { const key = `${look}|${who}|${role}`; let p = known.get(key); if (!p) known.set(key, (p = { ...(who === "groom" ? HIM : HER), ...LOOKS[look]?.[who], ...(role && ROLES[role]?.[who]) })); return p; }
export const duetsOf = (look: Look, role: Role | undefined, kind: "act" | "party"): readonly Duet[] => (role && ROLES[role]?.duets?.[kind]) ?? LOOKS[look]?.duets?.[kind] ?? DUETS[kind];

/** What one of them does when the other has just done something. Often it is only a look. */
export const REACT: Partial<Record<ActName, Partial<Record<Who, ActName[]>>>> = {
  twirl: { groom: ["dazzled", "clap"] }, herModel: { groom: ["dazzled", "admire"] }, jhumka: { groom: ["admire"] }, tuck: { groom: ["shy", "admire"] }, giggle: { groom: ["laugh", "shy"] }, palms: { groom: ["admire"] }, show: { groom: ["dazzled", "admire"] }, dry: { groom: ["laugh"] }, blow: { groom: ["admire"] },
  herWave: { groom: ["wave"] }, herKiss: { groom: ["shy", "heart"] }, heartHands: { groom: ["heart"] }, herWhisper: { groom: ["laugh", "shy"] }, dab: { groom: ["dodge"] }, carryRound: { groom: ["clap", "admire"] }, aarti: { groom: ["namaste"] }, pull: { groom: ["spin", "laugh"] }, herPranam: { groom: ["pranam"] }, bangles: { groom: ["groove"] }, herLookUp: { groom: ["lookUp"] },
  laugh: { bride: ["giggle", "carryLaugh"] }, spin: { bride: ["herClap", "giggle"] }, model: { bride: ["herClap", "giggle"] }, stole: { bride: ["giggle"] }, heart: { bride: ["bashful"] }, kiss: { bride: ["giggle", "peek"] }, whisper: { bride: ["giggle", "peek", "carryLaugh"] }, beckon: { bride: ["hold", "bashful"] }, dazzled: { bride: ["bashful"] },
  dodge: { bride: ["carryLaugh"] }, flick: { bride: ["carryLaugh", "giggle"] }, smear: { bride: ["carryLaugh"] }, wave: { bride: ["herWave"] }, pranam: { bride: ["herPranam", "carryBow"] }, lookUp: { bride: ["herLookUp"] }, shimmy: { bride: ["herShimmy", "giggle"] }, groove: { bride: ["herGroove"] },
};
