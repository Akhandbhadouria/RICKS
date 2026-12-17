// ghost_army · THE CAST: data only. 3D toons (look v6), each with its own seed (head shape), skin, hair and costume.
import { SKINS, roleStyle, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS, T_THINKING, T_EXCITED, T_LAUGHING, T_CONFUSED } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS, T_THINKING, T_EXCITED, T_LAUGHING, T_CONFUSED };
export type ToonMember = { style: ToonStyle; face: Face };
const GI = (o: ToonStyle): ToonStyle => ({ outfit: "soldier", hat: "helmet", shoe: "boot", ...o });

/** "you": the young GI who builds the ghost army (helmet, olive field jacket, a US patch) */
export const HERO: ToonMember = { style: GI({ skin: SKINS.peach, hair: "swoop", hairColor: "#3a2a1e", seed: 5 }), face: T_NEUTRAL };
/** the other GIs (dozer, lifters) */
export const GI2: ToonMember = { style: GI({ skin: SKINS.brown, hair: "short", hairColor: "#1d1b22", seed: 13 }), face: T_NEUTRAL };
export const GI3: ToonMember = { style: GI({ skin: SKINS.tan, hair: "spiky", hairColor: "#2a2230", mustache: "pencil", seed: 21 }), face: T_NEUTRAL };
export const GI4: ToonMember = { style: GI({ skin: SKINS.light, hair: "curly", hairColor: "#7a4a2a", seed: 29, width: 1.1 }), face: T_NEUTRAL };
/** the radio operators (no helmets indoors), one with glasses */
export const OPER1: ToonMember = { style: GI({ hat: "none", skin: SKINS.light, hair: "short", hairColor: "#4a3020", seed: 33 }), face: T_SERIOUS };
export const OPER2: ToonMember = { style: GI({ hat: "none", skin: SKINS.deep, hair: "short", hairColor: "#121014", glasses: true, seed: 37 }), face: T_SERIOUS };
/** the café actors: soldiers off duty, bragging (bare heads, the patch of a unit that isn't there) */
export const ACTOR1: ToonMember = { style: GI({ hat: "none", skin: SKINS.peach, hair: "swoop", hairColor: "#c08a3a", seed: 41 }), face: T_HAPPY };
export const ACTOR2: ToonMember = { style: GI({ hat: "none", skin: SKINS.tan, hair: "receding", hairColor: "#2a2228", mustache: "thick", seed: 45 }), face: T_LAUGHING };
/** the spy in the café: a town suit and bowler, a notebook */
export const SPY: ToonMember = { style: roleStyle("tycoon", { skin: SKINS.light, mustache: "pencil", seed: 51 }), face: T_THINKING };
/** the enemy observer across the river (navy uniform, peaked cap) */
export const OBSERVER: ToonMember = { style: { outfit: "guard", hat: "officer", hatColor: "#4f5866", hair: "short", hairColor: "#3a2e24", mustache: "handlebar", skin: SKINS.light, seed: 57 }, face: T_SERIOUS };
/** the fake general: an actor with a peaked cap, a big moustache and a proud chest */
export const GENERAL: ToonMember = { style: GI({ hat: "officer", hatColor: "#5e6a3a", hair: "receding", hairColor: "#9a9aa2", mustache: "thick", width: 1.14, skin: SKINS.peach, seed: 61 }), face: T_SERIOUS };
/** the two farmers on bicycles */
export const FARMER1: ToonMember = { style: roleStyle("railway", { skin: SKINS.tan, seed: 67, mustache: "thick" }), face: T_NEUTRAL };
export const FARMER2: ToonMember = { style: { outfit: "dress", hair: "bun", hairColor: "#5a3a22", skin: SKINS.peach, seed: 71 }, face: T_NEUTRAL };
/** emotion-sound voices (scripts/emotion_cues.ts): "A" male, "F" female, null = silent */
export const VOICES: Record<string, "A" | "F" | null> = {
  hero: "A", driver: "A", trucker: "A", waver: "A", obs: "A", op1: "A", op2: "A", actor1: "A", actor2: "A", spy: "A", general: "A", farmer1: "A", farmer2: "F", lift0: "A", lift1: "A", lift2: "A", lift3: "A",
};
