// killer_reindeer · THE CAST: data only. Every character is a 3D toon (kit/character/toon, the approved style after
// docs/toon_reference.webp): pick outfit, hair, hair colour, skin tone, shoes and gear; faces from kit/character/toon/faces.ts.
import { SKINS, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD };
/** emotion-sound voices (scripts/emotion_cues.ts): "A" male (default), "F" female, null = makes no sound */
export const VOICES: Record<string, "A" | "F" | null> = { tom: "A" };
export type ToonMember = { style: ToonStyle; face: Face };
export const BAKER: ToonMember = { style: { skin: SKINS.peach, hair: "swoop", outfit: "jacket", seed: 5 }, face: T_NEUTRAL };
