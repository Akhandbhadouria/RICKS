// croc_attack_test · THE CAST: data only. One hero ("you"): a stranded explorer, 3D toon look v6.
import { SKINS, roleStyle, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD };
/** emotion-sound voices (scripts/emotion_cues.ts): "A" male */
export const VOICES: Record<string, "A" | "F" | null> = { you: "A" };
export type ToonMember = { style: ToonStyle; face: Face };
export const HERO: ToonMember = { style: roleStyle("explorer", { skin: SKINS.peach, hairColor: "#3a2a1e", seed: 23 }), face: T_NEUTRAL };
