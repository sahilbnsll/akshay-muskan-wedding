import type { Look, Who } from "../looks";
import type { ActName } from "./moves";
/**
 * Who does what, and where. The outfit decides first (a haldi looks nothing like a reception), then the part of the page
 * (`role`): the gate, the letter, the farewell and so on each have movements of their own. Names are in gestures.ts,
 * manners.ts and dances.ts.
 */
export type Role = "gate" | "unpainted" | "together" | "invitation" | "welcome" | "arrival" | "beginning" | "stories" | "connection" | "forever" | "resort" | "venue" | "guest" | "gallery" | "letter" | "sent" | "wall" | "farewell" | "stage" | "hisCone" | "herCone";
/** What one of them does, and what the other does with it. */
export type Duet = readonly [him: ActName, her: ActName];
export type Part = { /** Ways of simply standing there. */ rest: ActName[]; /** Little things they do by themselves. */ own: ActName[]; /** When their thoughts are with the other one. */ near: ActName[]; greet: ActName[]; wave: ActName[]; welcome: ActName[]; /** Alone: what the scene is about, and a celebration. */ act: ActName[]; party: ActName[]; talk: ActName[] };
type Pairs = { act?: Duet[]; party?: Duet[] };
type Scene = Partial<Record<Who, Partial<Part>>> & { duets?: Pairs };

const HIM: Part = {
  rest: ["restL", "restR", "restClasp", "restPocket", "restHip"], own: ["stole", "lookUp", "laugh", "shy", "cuff", "groove", "hairRun", "mooch"], near: ["admire", "whisper", "shy", "beckon", "holding", "closer"], greet: ["namaste", "all", "naman"], wave: ["wave"], welcome: ["welcome", "present"],
  act: ["toss", "clap"], party: ["bhangra", "luddi", "garba", "cheer", "punjabi"], talk: ["say", "present", "open", "say", "think", "welcome"],
};
const HER: Part = {
  rest: ["restL", "restR", "herRestHands", "herRestArm", "herRestHip"], own: ["tuck", "sway", "jhumka", "herLookUp", "giggle", "herGroove"], near: ["bashful", "hold", "herWhisper", "giggle", "herHolding", "herCloser"], greet: ["herNamaste", "herAll", "herNaman"], wave: ["herWave"], welcome: ["herWelcome", "herPresent"],
  act: ["herClap", "twirl"], party: ["thumka", "swirl", "twirl", "herGarba", "chutki", "hop"], talk: ["herSay", "herPresent", "peek", "herSay", "herWelcome"],
};
const DUETS: Required<Pairs> = { act: [["toss", "herToss"], ["clap", "twirl"]], party: [["bhangra", "thumka"], ["twirlHer", "herUnder"], ["taali", "herTaali"], ["bump", "herBump"], ["spin", "twirl"], ["garba", "herGarba"], ["cheer", "hop"]] };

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
    duets: { act: [["dhol", "ghoomar"]], party: [["dhol", "ghoomar"], ["garba", "herGarba"], ["taali", "herTaali"], ["luddi", "swirl"], ["bump", "herBump"], ["heels", "swish"]] },
  },
  // mischief: whoever has the bowl wins
  haldi: {
    groom: { own: ["laugh", "smear", "flick", "groove", "shrug"], near: ["flick", "dodge", "admire", "shrug"], greet: ["wave", "open"], act: ["dodge", "smear"], party: ["bhangra", "toss", "heels"] },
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
    duets: { act: [["hands", "herHands"], ["admire", "show"], ["laugh", "dry"]], party: [["taali", "herTaali"], ["twirlHer", "herUnder"], ["shimmy", "mudra"], ["garba", "herGarba"]] },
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
    duets: { act: [["offerFire", "offerFire"]], party: [["toss", "herToss"], ["holding", "herHolding"], ["closer", "herCloser"], ["cheer", "hop"]] },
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
    duets: { act: [["nagin", "chutki"]], party: [["nagin", "chutki"], ["bump", "herBump"], ["shimmy", "herShimmy"], ["punjabi", "swirl"], ["garba", "herGarba"], ["punjabi", "jhatka"], ["jhoom", "swish"], ["dhol", "ghoomar"]] },
  },
  // evening elegance: the outfit is shown, a hand is asked for, they dance as one
  reception: {
    groom: { rest: ["restPocket", "restClasp", "restL"], own: ["cuff", "model", "stole", "lookUp"], near: ["beckon", "admire", "waltz", "dazzled"], greet: ["heart", "all"], wave: ["kiss", "wave"], act: ["waltz", "spin"], party: ["waltz", "luddi", "cheer"] },
    bride: { rest: ["herRestHip", "herRestArm", "restR"], own: ["herModel", "jhumka", "herLookUp", "twirl"], near: ["hold", "bashful", "herWaltz"], greet: ["herWelcome", "herAll"], wave: ["herKiss", "herWave"], act: ["herWaltz", "twirl"], party: ["herWaltz", "mudra", "hop"] },
    duets: { act: [["twirlHer", "herUnder"], ["embrace", "herEmbrace"]], party: [["twirlHer", "herUnder"], ["embrace", "herEmbrace"], ["waltz", "herWaltz"], ["kneel", "overjoyed"], ["dazzled", "chunri"], ["luddi", "swirl"], ["cheer", "hop"]] },
  },
};
/** The families. Everybody has their own way of standing about at a wedding. */
Object.assign(LOOKS, {
  // the parents: folded hands, a blessing, a hand on the heart, and when the dhol gets too good, one round of bhangra
  pawan: { groom: { rest: ["restClasp", "restL", "restR"], own: ["heart", "stole", "lookUp", "laugh", "mooch", "aashirwad"], near: ["admire", "whisper", "holding", "closer"], greet: ["namaste", "naman"], wave: ["all"], welcome: ["open", "aashirwad"], act: ["pranam", "heart", "aashirwad"], party: ["taali", "bhangra", "clap", "applaud", "garba"], talk: ["say", "open", "heart"] } },
  nirmal: { bride: { rest: ["herRestHands", "restL", "restR"], own: ["bashful", "tuck", "herLookUp", "bangles", "nazar", "herAashirwad"], near: ["giggle", "herWhisper", "herHolding", "herCloser"], greet: ["herNamaste", "herNaman"], wave: ["herAll"], act: ["herPranam", "herClap", "nazar"], party: ["herTaali", "herClap", "mudra", "herApplaud", "herGarba"], talk: ["herSay", "herPresent"] } },
  anil: { groom: { rest: ["restPocket", "restClasp", "restR"], own: ["cuff", "think", "lookUp", "heart", "mooch", "aashirwad"], near: ["whisper", "laugh", "holding", "closer"], greet: ["namaste", "naman", "aadaab"], wave: ["all"], welcome: ["welcome", "aashirwad"], act: ["namaste", "heart", "aashirwad"], party: ["clap", "jhoom", "taali", "applaud", "garba"], talk: ["say", "think", "welcome"] } },
  ashu: { bride: { rest: ["restL", "herRestHands", "herRestArm"], own: ["jhumka", "tuck", "sway", "herLookUp", "nazar", "herAashirwad"], near: ["herWhisper", "giggle", "herHolding", "herCloser"], greet: ["herNamaste", "herNaman"], wave: ["herAll"], act: ["herClap", "heartHands", "nazar"], party: ["herTaali", "ghoomar", "herClap", "herApplaud", "herGarba"], talk: ["herSay", "herWelcome"] } },
  // the married sisters and their husbands
  avdesh: { groom: { rest: ["restHip", "restL", "restClasp"], own: ["stole", "groove", "laugh", "admire", "mooch", "applaud"], near: ["admire", "dazzled", "wave", "closer"], greet: ["heart", "namaste"], wave: ["wave"], act: ["clap", "admire"], party: ["bhangra", "clap", "dhol", "garba", "applaud"], talk: ["say", "open"] } },
  komal: { bride: { rest: ["herRestRock"], own: ["herAdore", "herPlay", "herBounce", "herAdore"], near: ["herShowBoth", "herAdore"], greet: ["herWaveBoth"], wave: ["herWaveBoth"], welcome: ["herWaveBoth"], act: ["herBounce", "herPlay"], party: ["herDanceBoth", "herBounce", "herWaveBoth"], talk: ["herShowBoth", "herPlay"] } },
  saurabh: { groom: { rest: ["restPocket", "restL", "restHip"], own: ["cuff", "model", "groove", "laugh", "hairRun", "you"], near: ["beckon", "whisper", "admire", "holding", "closer"], greet: ["heart", "open", "aadaab"], wave: ["wave", "punjabi"], act: ["spin", "clap", "twirlHer"], party: ["punjabi", "luddi", "shimmy", "garba", "applaud"], talk: ["say", "present"] } },
  apoorva: { bride: { rest: ["herRestHip", "restR", "herRestArm"], own: ["twirl", "jhumka", "herGroove", "herModel", "swirl", "chunri"], near: ["giggle", "hold", "peek", "herHolding", "herCloser"], greet: ["herWave", "herNamaste", "herAadaab"], wave: ["herWave", "herKiss"], act: ["twirl", "chutki", "herUnder"], party: ["thumka", "herShimmy", "twirl", "swirl", "herGarba", "chunri"], talk: ["herSay", "peek"] } },
  // the brothers: one of them is already dancing
  sahil: { groom: { rest: ["restHip", "restR", "restPocket"], own: ["groove", "spin", "shimmy", "yes", "laugh", "hairRun", "you", "shrug"], near: ["groove"], greet: ["wave", "punjabi", "you"], wave: ["wave", "kiss", "bye"], act: ["yes", "heels", "you"], party: ["nagin", "punjabi", "heels", "bhangra", "jhoom", "garba", "applaud", "dhol"], talk: ["open", "say"] } },
  vishal: { groom: { rest: ["restL", "restPocket", "restR"], own: ["cuff", "groove", "laugh", "lookUp", "hairRun", "mooch", "shrug"], near: ["admire", "beckon", "whisper", "holding", "closer"], greet: ["wave", "namaste"], wave: ["wave", "bye"], act: ["cheer", "clap", "you"], party: ["bhangra", "dhol", "spin", "garba", "applaud"], talk: ["say", "open"] } },
  prachi: { bride: { rest: ["restR", "herRestArm", "herRestHands"], own: ["sway", "tuck", "jhumka", "heartHands", "chunri", "swirl"], near: ["bashful", "hold", "giggle", "herHolding", "herCloser"], greet: ["herNamaste", "herWave"], wave: ["herWave", "herBye"], act: ["heartHands", "herClap"], party: ["ghoomar", "chutki", "swish", "swirl", "herGarba", "chunri"], talk: ["herSay", "herWelcome"] } },
} satisfies Partial<Record<Look, Scene>>);
/** What they dance as a pair. */
const KIN_DUETS: Partial<Record<Look, Required<Pairs>>> = {
  pawan: { act: [["naman", "herNaman"], ["pranam", "herPranam"]], party: [["taali", "herTaali"], ["twirlHer", "herUnder"], ["clap", "herClap"], ["garba", "herGarba"], ["bhangra", "mudra"]] }, anil: { act: [["naman", "herNaman"], ["heart", "heartHands"]], party: [["clap", "herClap"], ["twirlHer", "herUnder"], ["jhoom", "ghoomar"], ["garba", "herGarba"], ["taali", "herTaali"]] },
  avdesh: { act: [["admire", "herPlay"]], party: [["clap", "herBounce"], ["bhangra", "herDanceBoth"], ["dhol", "herBounce"]] }, saurabh: { act: [["spin", "twirl"]], party: [["twirlHer", "herUnder"], ["punjabi", "thumka"], ["bump", "herBump"], ["shimmy", "herShimmy"], ["embrace", "herEmbrace"], ["luddi", "swirl"]] }, vishal: { act: [["cheer", "heartHands"]], party: [["bhangra", "chutki"], ["twirlHer", "herUnder"], ["dhol", "ghoomar"], ["bump", "herBump"], ["garba", "herGarba"], ["spin", "swish"]] },
};
for (const [him, her] of [["pawan", "nirmal"], ["anil", "ashu"], ["avdesh", "komal"], ["saurabh", "apoorva"], ["vishal", "prachi"]] as const) for (const l of [him, her]) LOOKS[l]!.duets = KIN_DUETS[him];

/** The parts of the page beside the ceremonies. */
const ROLES: Partial<Record<Role, Scene>> = {
  // behind the couple in a ceremony: they clap along and leave the floor to the two of them
  stage: { groom: { own: ["applaud", "laugh", "groove"], near: ["laugh"], greet: ["namaste"], party: ["applaud", "clap", "groove"] }, bride: { own: ["herApplaud", "herGroove", "giggle"], near: ["giggle"], greet: ["herNamaste"], party: ["herApplaud", "herClap", "herGroove"] }, duets: { act: [["applaud", "herApplaud"]], party: [["applaud", "herApplaud"], ["clap", "herClap"], ["groove", "herGroove"]] } },
  // they wait for somebody, and it is you
  gate: { groom: { rest: ["restClasp", "restL", "restR"], own: ["lookUp", "stole", "groove", "all"], near: ["admire", "wave", "whisper"] }, bride: { rest: ["restL", "restR", "herRestArm"], own: ["jhumka", "herLookUp", "tuck", "herWave"], near: ["bashful", "giggle"] } },
  // the Mehendi before anybody has drawn it: nothing to show yet
  // one draws, the other holds still (figure/mehendi.ts)
  hisCone: { groom: { act: ["paintsHers"] }, bride: { act: ["herGivesHand"] }, duets: { act: [["paintsHers", "herGivesHand"]] } },
  herCone: { groom: { act: ["givesHand"] }, bride: { act: ["herPaints"] }, duets: { act: [["givesHand", "herPaints"]] } },
  unpainted: { bride: { own: ["sway", "jhumka", "tuck", "herLookUp"], near: ["bashful", "giggle", "herWhisper"], talk: ["herSay", "herWelcome"] } },
  // both families on the steps: everybody does the same thing in their own time, with their elbows in
  together: { groom: { greet: ["namaste"], welcome: ["heart", "all"], wave: ["near"], act: ["clap"], party: ["clap", "groove", "taali"] }, bride: { greet: ["herNamaste"], welcome: ["heartHands", "herAll"], wave: ["herNear"], act: ["herClap"], party: ["herClap", "herGroove", "herTaali"] }, duets: { act: [["clap", "herClap"]], party: [["clap", "herClap"], ["groove", "herGroove"], ["taali", "herTaali"]] } },
  invitation: { groom: { own: ["heart", "stole", "present", "shy"], greet: ["all"], near: ["admire", "whisper"] }, bride: { own: ["tuck", "herPresent", "jhumka", "sway"], greet: ["herAll"], near: ["hold", "giggle"] } },
  arrival: { groom: { own: ["lookUp", "present", "all", "laugh"], near: ["admire", "whisper", "beckon", "holding"], welcome: ["present", "open"], greet: ["all"] }, bride: { own: ["herLookUp", "sway", "herPresent", "herModel"], near: ["bashful", "hold", "herWhisper", "herHolding"], welcome: ["herPresent"], greet: ["herAll"] } },
  welcome: { groom: { own: ["open", "kiss", "stole", "laugh"], greet: ["namaste", "naman"], near: ["beckon", "admire", "holding"] }, bride: { own: ["twirl", "herKiss", "jhumka", "sway"], greet: ["herNamaste", "herNaman"], near: ["hold", "bashful", "herHolding"] } },
  // our story, chapter by chapter: strangers first, then a wave, then a look, then a hand
  beginning: { groom: { own: ["think", "cuff"], near: ["shy"] }, bride: { own: ["tuck", "sway"], near: ["bashful"] } },
  stories: { groom: { own: ["wave", "groove", "cuff"], wave: ["wave"], near: ["shy", "laugh"] }, bride: { own: ["carryLaugh", "carryBow"], wave: ["carryBow"], near: ["bashful"] } },
  connection: { groom: { own: ["dazzled", "beckon", "shy"], near: ["admire", "beckon", "dazzled"] }, bride: { own: ["jhumka", "peek", "twirl"], near: ["bashful", "hold", "giggle"] } },
  forever: { groom: { own: ["beckon", "whisper", "heart"], greet: ["beckon"], near: ["admire", "waltz", "holding", "closer"] }, bride: { own: ["hold", "heartHands", "peek"], greet: ["peek"], near: ["hold", "herWaltz", "herHolding", "herCloser"] } },
  resort: { groom: { own: ["present", "lookUp", "open"], near: ["beckon", "whisper"] }, bride: { own: ["carryBow", "sway"], near: ["bashful"] } },
  // stepping in to say something useful
  venue: { groom: { own: ["present", "lookUp"], talk: ["present", "say", "open", "present", "say"] } },
  guest: { bride: { own: ["carryLaugh", "carryBow"], talk: ["offer", "carryLaugh", "carryBow", "carry"] } },
  gallery: { bride: { own: ["herPresent", "herLookUp"], welcome: ["herPresent", "heartHands"], talk: ["herPresent", "herSay", "peek", "herPresent"] } },
  letter: { groom: { own: ["ask", "heart", "think"], welcome: ["ask", "present"], near: ["whisper", "admire"] }, bride: { own: ["herAsk", "tuck", "heartHands"], welcome: ["herAsk", "herPresent"], near: ["herWhisper", "hold"] } },
  sent: { groom: { party: ["yes", "kiss", "luddi"] }, bride: { party: ["hop", "heartHands", "twirl"] }, duets: { party: [["yes", "hop"], ["heart", "heartHands"], ["kiss", "herKiss"], ["spin", "twirl"]] } },
  wall: { groom: { own: ["present", "heart"], talk: ["present", "heart", "say", "lookUp"] } },
  farewell: { groom: { rest: ["restClasp", "restL"], own: ["kiss", "heart", "whisper", "wave"], greet: ["all"], wave: ["wave", "kiss", "bye"], near: ["whisper", "admire", "waltz", "holding", "closer"] }, bride: { rest: ["restR", "herRestHands"], own: ["herKiss", "heartHands", "herWave", "sway"], greet: ["herAll"], wave: ["herWave", "herKiss", "herBye"], near: ["hold", "herWaltz", "giggle", "herHolding", "herCloser"] } },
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
