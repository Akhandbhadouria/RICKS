// TOON DEMO · the demo cast: the board's hero and its six costume variations, plus other hairstyles and skin tones.
import type { Face } from "../../kit/character/skeleton";
import { SKINS, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_HAPPY, T_SERIOUS, T_THINKING, T_EXCITED } from "../../kit/character/toon/faces";
export const HERO: ToonStyle = { skin: SKINS.peach, hair: "swoop", outfit: "jacket", seed: 1 };
export const OUTFITS6: { name: string; style: ToonStyle; face?: Face }[] = [
  { name: "Casual", style: { ...HERO, outfit: "hoodie" }, face: T_HAPPY },
  { name: "Explorer", style: { ...HERO, outfit: "explorer", skin: SKINS.tan, hair: "short" }, face: T_EXCITED },
  { name: "Engineer", style: { ...HERO, outfit: "engineer", skin: SKINS.brown, hair: "short" }, face: T_NEUTRAL },
  { name: "Scientist", style: { ...HERO, outfit: "scientist", skin: SKINS.light, hair: "bob", hairColor: "#5a3a26" }, face: T_THINKING },
  { name: "Historical", style: { ...HERO, outfit: "historical", hair: "ponytail", hairColor: "#3a2418" }, face: T_SERIOUS },
  { name: "Futuristic", style: { ...HERO, outfit: "futuristic", skin: SKINS.deep, hair: "spiky", hairColor: "#18181c" }, face: T_NEUTRAL },
];
