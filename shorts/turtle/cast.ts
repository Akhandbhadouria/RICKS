// turtle · THE CAST: data only. 3D toons (look v6), each with its own seed (head shape), skin, hair and costume.
import { SKINS, roleStyle, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS, T_THINKING, T_EXCITED, T_LAUGHING, T_CONFUSED } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS, T_THINKING, T_EXCITED, T_LAUGHING, T_CONFUSED };
export type ToonMember = { style: ToonStyle; face: Face };

/** "you" (and Sergeant Ezra Lee in 1776): a colonist in a brown coat and a tricorn */
export const PILOT: ToonMember = { style: { outfit: "historical", gear: [], hat: "tricorn", hatColor: "#2a2730", hair: "short", hairColor: "#4a3020", skin: SKINS.peach, shoe: "boot", seed: 5 }, face: T_SERIOUS };
/** his friend on the pier (the inventor): a broad coat, a tricorn, spectacles */
export const FRIEND: ToonMember = { style: roleStyle("mayor", { gear: [], hat: "tricorn", hatColor: "#3a2e28", glasses: true, skin: SKINS.light, hairColor: "#c9c4bb", seed: 17 }), face: T_THINKING };
/** British sailors on the warship's deck (red caps) and their officer (navy coat, tricorn) */
export const SAILOR1: ToonMember = { style: { outfit: "pinshirt", hat: "beanie", hatColor: "#c0392b", hair: "short", hairColor: "#6a4a2a", skin: SKINS.light, seed: 23 }, face: T_LAUGHING };
export const SAILOR2: ToonMember = { style: { outfit: "shirt", hat: "beanie", hatColor: "#c0392b", hair: "curly", hairColor: "#2a2230", mustache: "thick", skin: SKINS.tan, seed: 29, width: 1.1 }, face: T_LAUGHING };
export const OFFICER: ToonMember = { style: { outfit: "guard", hat: "tricorn", hatColor: "#1e2433", hair: "short", hairColor: "#d8d2c8", mustache: "handlebar", skin: SKINS.peach, seed: 37 }, face: T_LAUGHING };
/** emotion-sound voices (scripts/emotion_cues.ts): "A" male, "F" female, null = silent */
export const VOICES: Record<string, "A" | "F" | null> = { pilot: "A", friend: "A", sailor1: "A", sailor2: "A", officer: "A" };
