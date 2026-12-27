import type { Look, Who } from "../looks";
import type { ActName } from "./moves";
/**
 * Who does what, and where. The outfit decides first (a haldi looks nothing like a reception), then the part of the page
 * (`role`): the gate, the letter, the farewell and so on each have movements of their own. Names are in gestures.ts,
 * manners.ts and dances.ts.
 */
export type Role = "gate" | "unpainted" | "together" | "invitation" | "welcome" | "arrival" | "beginning" | "stories" | "connection" | "forever" | "resort" | "venue" | "guest" | "gallery" | "letter" | "sent" | "wall" | "farewell";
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
    duets: { act: [["hands", "herHands"], ["admire", "show"], ["laugh", "dry"]], party: [["taali", "herTaali"], ["shimmy", "mudra"]] },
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
/** The families. Everybody has their own way of standing about at a wedding. */
Object.assign(LOOKS, {
  // the parents: folded hands, a blessing, a hand on the heart, and when the dhol gets too good, one round of bhangra
  pawan: { groom: { rest: ["restClasp", "restL", "restR"], own: ["heart", "stole", "lookUp", "laugh"], near: ["admire", "whisper"], greet: ["namaste"], wave: ["all"], welcome: ["open"], act: ["pranam", "heart"], party: ["taali", "bhangra", "clap"], talk: ["say", "open", "heart"] } },
  nirmal: { bride: { rest: ["herRestHands", "restL", "restR"], own: ["bashful", "tuck", "herLookUp", "bangles"], near: ["giggle", "herWhisper"], greet: ["herNamaste"], wave: ["herAll"], act: ["herPranam", "herClap"], party: ["herTaali", "herClap", "mudra"], talk: ["herSay", "herPresent"] } },
  anil: { groom: { rest: ["restPocket", "restClasp", "restR"], own: ["cuff", "think", "lookUp", "heart"], near: ["whisper", "laugh"], greet: ["namaste"], wave: ["all"], welcome: ["welcome"], act: ["namaste", "heart"], party: ["clap", "jhoom", "taali"], talk: ["say", "think", "welcome"] } },
  ashu: { bride: { rest: ["restL", "herRestHands", "herRestArm"], own: ["jhumka", "tuck", "sway", "herLookUp"], near: ["herWhisper", "giggle"], greet: ["herNamaste"], wave: ["herAll"], act: ["herClap", "heartHands"], party: ["herTaali", "ghoomar", "herClap"], talk: ["herSay", "herWelcome"] } },
  // the married sisters and their husbands
  avdesh: { groom: { rest: ["restHip", "restL", "restClasp"], own: ["stole", "groove", "laugh", "admire"], near: ["admire", "dazzled", "wave"], greet: ["heart", "namaste"], wave: ["wave"], act: ["clap", "admire"], party: ["bhangra", "clap", "dhol"], talk: ["say", "open"] } },
  komal: { bride: { rest: ["herRestRock"], own: ["herAdore", "herPlay", "herBounce", "herAdore"], near: ["herShowBoth", "herAdore"], greet: ["herWaveBoth"], wave: ["herWaveBoth"], welcome: ["herWaveBoth"], act: ["herBounce", "herPlay"], party: ["herDanceBoth", "herBounce", "herWaveBoth"], talk: ["herShowBoth", "herPlay"] } },
  saurabh: { groom: { rest: ["restPocket", "restL", "restHip"], own: ["cuff", "model", "groove", "laugh"], near: ["beckon", "whisper", "admire"], greet: ["heart", "open"], wave: ["wave", "punjabi"], act: ["spin", "clap"], party: ["punjabi", "luddi", "shimmy"], talk: ["say", "present"] } },
  apoorva: { bride: { rest: ["herRestHip", "restR", "herRestArm"], own: ["twirl", "jhumka", "herGroove", "herModel"], near: ["giggle", "hold", "peek"], greet: ["herWave", "herNamaste"], wave: ["herWave", "herKiss"], act: ["twirl", "chutki"], party: ["thumka", "herShimmy", "twirl"], talk: ["herSay", "peek"] } },
  // the brothers: one of them is already dancing
  sahil: { groom: { rest: ["restHip", "restR", "restPocket"], own: ["groove", "spin", "shimmy", "yes", "laugh"], near: ["groove"], greet: ["wave", "punjabi"], wave: ["wave", "kiss"], act: ["yes", "heels"], party: ["nagin", "punjabi", "heels", "bhangra", "jhoom"], talk: ["open", "say"] } },
  vishal: { groom: { rest: ["restL", "restPocket", "restR"], own: ["cuff", "groove", "laugh", "lookUp"], near: ["admire", "beckon", "whisper"], greet: ["wave", "namaste"], wave: ["wave"], act: ["cheer", "clap"], party: ["bhangra", "dhol", "spin"], talk: ["say", "open"] } },
  prachi: { bride: { rest: ["restR", "herRestArm", "herRestHands"], own: ["sway", "tuck", "jhumka", "heartHands"], near: ["bashful", "hold", "giggle"], greet: ["herNamaste", "herWave"], wave: ["herWave"], act: ["heartHands", "herClap"], party: ["ghoomar", "chutki", "swish"], talk: ["herSay", "herWelcome"] } },
} satisfies Partial<Record<Look, Scene>>);
/** What they dance as a pair. */
const KIN_DUETS: Partial<Record<Look, Required<Pairs>>> = {
  pawan: { act: [["pranam", "herPranam"]], party: [["taali", "herTaali"], ["clap", "herClap"], ["bhangra", "mudra"]] }, anil: { act: [["heart", "heartHands"]], party: [["clap", "herClap"], ["jhoom", "ghoomar"], ["taali", "herTaali"]] },
  avdesh: { act: [["admire", "herPlay"]], party: [["clap", "herBounce"], ["bhangra", "herDanceBoth"], ["dhol", "herBounce"]] }, saurabh: { act: [["spin", "twirl"]], party: [["punjabi", "thumka"], ["shimmy", "herShimmy"], ["luddi", "twirl"]] }, vishal: { act: [["cheer", "heartHands"]], party: [["bhangra", "chutki"], ["dhol", "ghoomar"], ["spin", "swish"]] },
};
for (const [him, her] of [["pawan", "nirmal"], ["anil", "ashu"], ["avdesh", "komal"], ["saurabh", "apoorva"], ["vishal", "prachi"]] as const) for (const l of [him, her]) LOOKS[l]!.duets = KIN_DUETS[him];

/** The parts of the page beside the ceremonies. */
const ROLES: Partial<Record<Role, Scene>> = {
  // they wait for somebody, and it is you
  gate: { groom: { rest: ["restClasp", "restL", "restR"], own: ["lookUp", "stole", "groove", "all"], near: ["admire", "wave", "whisper"] }, bride: { rest: ["restL", "restR", "herRestArm"], own: ["jhumka", "herLookUp", "tuck", "herWave"], near: ["bashful", "giggle"] } },
  // the Mehendi before anybody has drawn it: nothing to show yet
  unpainted: { bride: { own: ["sway", "jhumka", "tuck", "herLookUp"], near: ["bashful", "giggle", "herWhisper"], talk: ["herSay", "herWelcome"] } },
  // both families on the steps: everybody does the same thing in their own time, with their elbows in
  together: { groom: { greet: ["namaste"], welcome: ["heart", "all"], wave: ["near"], act: ["clap"], party: ["clap", "groove", "taali"] }, bride: { greet: ["herNamaste"], welcome: ["heartHands", "herAll"], wave: ["herNear"], act: ["herClap"], party: ["herClap", "herGroove", "herTaali"] }, duets: { act: [["clap", "herClap"]], party: [["clap", "herClap"], ["groove", "herGroove"], ["taali", "herTaali"]] } },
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
  herAdore: { groom: ["admire"] }, herPlay: { groom: ["laugh", "admire"] }, herBounce: { groom: ["laugh", "clap"] }, herWaveBoth: { groom: ["wave"] }, herShowBoth: { groom: ["dazzled", "admire"] },
  laugh: { bride: ["giggle", "carryLaugh"] }, spin: { bride: ["herClap", "giggle"] }, model: { bride: ["herClap", "giggle"] }, stole: { bride: ["giggle"] }, heart: { bride: ["bashful"] }, kiss: { bride: ["giggle", "peek"] }, whisper: { bride: ["giggle", "peek", "carryLaugh"] }, beckon: { bride: ["hold", "bashful"] }, dazzled: { bride: ["bashful"] },
  dodge: { bride: ["carryLaugh"] }, flick: { bride: ["carryLaugh", "giggle"] }, smear: { bride: ["carryLaugh"] }, wave: { bride: ["herWave"] }, pranam: { bride: ["herPranam", "carryBow"] }, lookUp: { bride: ["herLookUp"] }, shimmy: { bride: ["herShimmy", "giggle"] }, groove: { bride: ["herGroove"] },
};
