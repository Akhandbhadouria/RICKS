// rickenbacker · THE CAST: data only. 3D toons (look v6), each with its own seed (head shape), skin, hair and costume.
// 1942: Eddie is a 52-year-old civilian in a dark business suit; the crew wear Army Air Forces olive; Adelaide at home in a dress.
import { SKINS, roleStyle, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS, T_THINKING, T_CONFUSED } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS, T_THINKING, T_CONFUSED };
export type ToonMember = { style: ToonStyle; face: Face };
/** an airman of 1942: olive service shirt, no helmet (they ditched at sea) */
const AIR = (o: ToonStyle): ToonStyle => ({ outfit: "soldier", hat: "none", shoe: "boot", ...o });

/** Eddie Rickenbacker, 52: the lead. Dark suit and tie (no watch chain, no flower), greying receding hair, a broad build */
export const EDDIE: ToonMember = { style: roleStyle("tycoon", { hat: "none", hair: "short", hairColor: "#8a8790", skin: SKINS.peach, width: 1.06, seed: 5,
  costume: { buttons: "#2b2b33", nButtons: 3, buttonFrom: 0.36, buttonTo: 0.56, lapels: "#22222a", tie: "#9a2a2e", collar: "#f4f2ea", stitch: true } }), face: T_SERIOUS };
/** young Eddie (1916-1918): dark hair, a leather jacket, driving / flying goggles */
export const EDDIE_YOUNG: ToonMember = { style: { skin: SKINS.peach, hair: "swoop", hairColor: "#3a2a20", outfit: "jacket", gear: ["goggles"], seed: 5 }, face: T_HAPPY };
/** Col. Hans Adamson: older, heavy, an officer's cap */
export const ADAMSON: ToonMember = { style: AIR({ hat: "officer", hatColor: "#5e6a3a", hair: "short", hairColor: "#a8a6ae", skin: SKINS.light, width: 1.16, seed: 11 }), face: T_NEUTRAL };
/** Capt. Bill Cherry, the pilot */
export const CHERRY: ToonMember = { style: AIR({ hair: "swoop", hairColor: "#4a3020", skin: SKINS.tan, mustache: "pencil", seed: 13 }), face: T_SERIOUS };
/** Lt. Jim Whittaker, co-pilot */
export const WHITTAKER: ToonMember = { style: AIR({ hair: "short", hairColor: "#2a2228", skin: SKINS.light, seed: 21 }), face: T_NEUTRAL };
/** Lt. John De Angelis, navigator (the octant) */
export const DEANGELIS: ToonMember = { style: AIR({ hair: "curly", hairColor: "#1d1b22", skin: SKINS.tan, glasses: true, seed: 29 }), face: T_THINKING };
/** Sgt. Jim Reynolds, radioman: thin */
export const REYNOLDS: ToonMember = { style: AIR({ hair: "spiky", hairColor: "#8a4a2a", skin: SKINS.light, width: 0.92, seed: 33 }), face: T_NEUTRAL };
/** Pvt. Johnny Bartek, the young crew chief with the Bible */
export const BARTEK: ToonMember = { style: AIR({ hair: "swoop", hairColor: "#c89a4a", skin: SKINS.peach, seed: 37 }), face: T_NEUTRAL };
/** Sgt. Alex Kaczmarczyk: young, he swallowed seawater */
export const KACZ: ToonMember = { style: AIR({ hair: "short", hairColor: "#6a4a32", skin: SKINS.light, width: 0.95, seed: 41 }), face: T_SAD };
/** the staff officer on the airfield who hands Eddie the sealed message (line 13) */
export const OFFICER: ToonMember = { style: AIR({ hat: "officer", hatColor: "#5e6a3a", hair: "short", hairColor: "#3a2e24", mustache: "thick", skin: SKINS.peach, width: 1.05, seed: 61 }), face: T_SERIOUS };
/** Adelaide Rickenbacker, at home */
export const ADELAIDE: ToonMember = { style: { outfit: "dress", dressColor: "#2f6fb0", skirt: "#2f6fb0", hair: "long", hairColor: "#3a2a24", skin: SKINS.peach, lashes: true, seed: 71 }, face: T_SERIOUS };
/** Eddie in the Navy hospital: the same man, thinner (lines 119-129) */
export const EDDIE_THIN: ToonMember = { style: { ...EDDIE.style, width: 0.86 }, face: T_SAD };
/** the villagers who find the second raft, and the missionary they take the men to (111) */
const ISL = (o: ToonStyle): ToonStyle => ({ outfit: "shirt", shoe: "sneaker", costume: { collar: "#ffffff", tie: null, chestPocket: null, buttons: "#e9e3d3", nButtons: 4, buttonFrom: 0.3, buttonTo: 0.7 }, ...o });
export const VILLAGER1: ToonMember = { style: ISL({ skin: SKINS.brown, hair: "curly", hairColor: "#1d1b22", seed: 81 }), face: T_SURPRISED };
export const VILLAGER2: ToonMember = { style: ISL({ skin: SKINS.deep, hair: "short", hairColor: "#121014", seed: 83 }), face: T_NEUTRAL };
export const VILLAGER3: ToonMember = { style: { outfit: "dress", dressColor: "#e0763a", skirt: "#e0763a", hair: "long", hairColor: "#121014", skin: SKINS.brown, lashes: true, seed: 85 }, face: T_HAPPY };
export const MISSIONARY: ToonMember = { style: { outfit: "shirt", hair: "receding", hairColor: "#a8a6ae", glasses: true, skin: SKINS.light, costume: { collar: "#ffffff", tie: "#2a2a2a", buttons: "#dddddd", nButtons: 4, buttonFrom: 0.3, buttonTo: 0.7 }, seed: 87 }, face: T_SERIOUS };
/** General MacArthur: khaki, a peaked cap, dark glasses */
export const MACARTHUR: ToonMember = { style: AIR({ hat: "officer", hatColor: "#b9a77a", glasses: true, hair: "short", hairColor: "#3a3036", skin: SKINS.peach, width: 1.02, seed: 91 }), face: T_SERIOUS };

/** who rides in which raft at the start (the common account: Eddie, Adamson, Bartek · Cherry, Whittaker, Reynolds · the small raft:
 *  De Angelis and Kaczmarczyk); after day 13 Cherry takes the small raft alone and De Angelis joins Whittaker and Reynolds */
export const CREW = { eddie: [EDDIE, ADAMSON, BARTEK], cherry: [CHERRY, WHITTAKER, REYNOLDS], small: [DEANGELIS, KACZ] } as const;
export const IDS = { eddie: ["eddie", "adamson", "bartek"], cherry: ["cherry", "whittaker", "reynolds"], small: ["deangelis", "kacz"] } as const;
/** emotion-sound voices (scripts/emotion_cues.ts): "A" male (default), "F" female, null = makes no sound */
export const VOICES: Record<string, "A" | "F" | null> = { eddie: "A", adamson: "A", cherry: "A", whittaker: "A", deangelis: "A", reynolds: "A", bartek: "A", kacz: "A", officer: "A", eddie_young: "A", eddie_bed: "A", eddie_thin: "A", adelaide: "F", villager1: "A", villager2: "A", villager3: "F", missionary: "A", macarthur: "A", eddie_mac: "A" };
void T_SURPRISED; void T_HAPPY; void T_LOOK_UP; void T_CONFUSED;
