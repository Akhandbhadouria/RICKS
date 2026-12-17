// dracula_castle · THE CAST: data only. The hero is the same person as in croc_swamp (face, hair, skin, seed 23), dressed for
// the story: an 1890s traveller (brown double-breasted travelling coat with brass buttons, a cape for the cold, boots, a bowler,
// a red scarf). The Count is designed from the 1897 novel (public domain), NOT from any film: a tall pale old man dressed in
// black, after the USER'S OWN REFERENCE (2026-12-17): slicked black hair with a widow's peak, grey pointed ears, yellow eyes,
// fangs with a drip, a black cape lined red with a tall collar, a white cravat with a red brooch, a black coat trimmed gold,
// a burgundy waistcoat (kit/character/toon/look5.ts: hair "widow", outfit "vampire", vampire: true).
import { SKINS, roleStyle, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS };
export const VOICES: Record<string, "A" | "F" | null> = { you: "A", count: null };
export type ToonMember = { style: ToonStyle; face: Face };
export const HERO: ToonMember = { style: { ...roleStyle("explorer", { skin: SKINS.peach, hairColor: "#3a2a1e", seed: 23 }), outfit: "historical", hat: "bowler", hatColor: "#4a3526",
  costume: { scarf: "#9a2a26", buttons: "#E2B64A", buttonRows: 2, nButtons: 5, buttonFrom: 0.36, buttonTo: 0.8, stitch: true } }, face: T_NEUTRAL };
export const COUNT: ToonMember = { style: { outfit: "vampire", hat: "none", hair: "widow", hairColor: "#16131a", skin: "#EAE4DC", intenseEyes: true, vampire: true, seed: 61 }, face: T_SERIOUS };
