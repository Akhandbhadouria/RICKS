// beach_hideout · THE CAST: data only. The same three people as tent_hideout (same outfits, hair and seeds, so the sequel's
// viewers know them), drawn in the kit's default toon look (v6).
//   HERO ("you"): orange pinstripe shirt, spiky hair; GF: pink sundress, long brown hair, a white bow; FRIEND (her best friend): purple dress,
//   black pigtails, a yellow bow, a bit shorter. Both girls have lashes and blush (user note 2026-12-16: "they must look like girls").
import type { ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LAUGHING } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LAUGHING };
export const HERO: ToonStyle = { outfit: "pinshirt", hair: "spiky", hairColor: "#2a2420", seed: 81 };
export const GF: ToonStyle = { outfit: "dress", dressColor: "#f06a8c", skirt: "#f06a8c", hair: "long", hairColor: "#6a3a22", lashes: true, hairBow: "#ffffff", seed: 82 };
export const FRIEND: ToonStyle = { outfit: "dress", dressColor: "#9370CC", skirt: "#9370CC", hair: "pigtails", hairColor: "#1f1a18", lashes: true, hairBow: "#f2c230", seed: 83, build: { tall: 0.94 } };
/** annoyed (the couple when she shows up), oblivious (her, filming herself), smug (him, when he has the plan) */
export const ANNOYED: Face = { ...T_SERIOUS, lid: 0.55, mouth: "dfrown", mouthScale: 0.7 };
export const OBLIVIOUS: Face = { ...T_HAPPY, lid: 0.92, mouthOpen: 0.35 };
export const SMUG: Face = { ...T_HAPPY, lid: 0.7, mouthScale: 0.85 };
/** emotion-sound voices (scripts/emotion_cues.ts): "A" male, "F" female, null = silent */
export const VOICES: Record<string, "A" | "F" | null> = { hero: "A", gf: "F", friend: "F" };
