// tent_hideout · THE CAST: data only. 3D toons, look v2 (the default): white faces, every character its own build from its seed.
//   HERO ("you"): orange pinstripe shirt, spiky hair; GF: red hoodie, ponytail; FRIEND (her best friend): purple dress, bun, a bit shorter.
import type { ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LAUGHING } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LAUGHING };
export const HERO: ToonStyle = { outfit: "pinshirt", hair: "spiky", hairColor: "#2a2420", seed: 81 };
export const GF: ToonStyle = { outfit: "hoodie", hair: "ponytail", hairColor: "#5a2f1c", seed: 82 };
export const FRIEND: ToonStyle = { outfit: "dress", hair: "bun", hairColor: "#1f1a18", seed: 83, build: { tall: 0.94 } };
/** annoyed (the couple when she pokes in), oblivious (her, humming with her eyes shut), sweaty (the stuffy cabin) */
export const ANNOYED: Face = { ...T_SERIOUS, lid: 0.55, mouth: "dfrown", mouthScale: 0.7 };
export const OBLIVIOUS: Face = { ...T_HAPPY, lid: 0.92, mouthOpen: 0.35 };
export const SWEATY: Face = { ...T_SAD, lid: 0.45, mouth: "dopen", mouthOpen: 0.45 };
export const YELL: Face = { ...T_ANGRY, mouth: "dopen", mouthOpen: 1.4, mouthScale: 1.2 };
