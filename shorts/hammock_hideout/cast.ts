// hammock_hideout · THE CAST: data only. The same couple as beach_hideout (the boy; his girlfriend in her pink dress with long hair),
// plus HER DAD: a big man in a teal sweater, receding grey hair and a thick moustache, a flashlight and a glass of lemonade.
import type { ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LAUGHING } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LAUGHING };
export const HERO: ToonStyle = { outfit: "pinshirt", hair: "spiky", hairColor: "#2a2420", seed: 81 };
export const GF: ToonStyle = { outfit: "dress", dressColor: "#f06a8c", skirt: "#f06a8c", hair: "long", hairColor: "#6a3a22", lashes: true, hairBow: "#ffffff", seed: 82 };
export const DAD: ToonStyle = { outfit: "sweater", hair: "receding", hairColor: "#9a948e", mustache: "thick", seed: 91, build: { tall: 1.08 } };
/** dad's stare (narrowed eyes, flat mouth), the couple annoyed, the boy's smug plan, dad asleep */
export const STARE: Face = { ...T_SERIOUS, lid: 0.62, mouth: "line", mouthScale: 0.8 };
export const ANNOYED: Face = { ...T_SERIOUS, lid: 0.55, mouth: "dfrown", mouthScale: 0.7 };
export const SMUG: Face = { ...T_HAPPY, lid: 0.7, mouthScale: 0.85 };
export const ASLEEP: Face = { ...T_NEUTRAL, eyes: "line", mouth: "dopen", mouthOpen: 0.45, mouthScale: 0.7 };
/** emotion-sound voices (scripts/emotion_cues.ts): "A" male, "F" female */
export const VOICES: Record<string, "A" | "F" | null> = { hero: "A", gf: "F", dad: "A" };
