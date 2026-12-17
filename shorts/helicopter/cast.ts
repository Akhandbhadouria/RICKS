// helicopter · THE CAST: data only. One pilot ("you"), a 3D toon in the board look with flying goggles; the goat is a set piece.
import { SKINS, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_EXCITED, T_SAD, T_CONFUSED, T_SERIOUS, T_LAUGHING, T_LOOK_UP, T_THINKING } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_EXCITED, T_SAD, T_CONFUSED, T_SERIOUS, T_LAUGHING, T_LOOK_UP, T_THINKING };
/** emotion-sound voices (scripts/emotion_cues.ts): "A" male (default), "F" female, null = makes no sound */
export const VOICES: Record<string, "A" | "F" | null> = { pilot: "A" };
export type ToonMember = { style: ToonStyle; face: Face };
export const PILOT: ToonMember = { style: { skin: SKINS.peach, hair: "swoop", outfit: "jacket", gear: ["goggles"], seed: 7 }, face: T_NEUTRAL };
