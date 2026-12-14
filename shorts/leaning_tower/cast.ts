// leaning_tower · THE CAST: data only. Invented 3D toons (kit/character/toon, the approved style).
//   ENGINEER: the hero we root for — the board look (jacket, swoop hair) plus a hard hat and glasses: calm, quiet, sure.
//   MAYOR: the doubter by role — coat, bald-ish short hair, stern; says the one mocking line.
//   TOURISTS: the chorus under the tower (stakes), and the payoff pose.
import { SKINS, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LAUGHING, T_THINKING } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LAUGHING, T_THINKING };
export type ToonMember = { style: ToonStyle; face: Face };
/** the hero's calm, slightly smug face */
export const SURE: Face = { ...T_NEUTRAL, lid: 0.42, mouth: "dsmile", mouthTilt: 0.3 };
export const ENGINEER: ToonMember = { style: { skin: SKINS.peach, hair: "swoop", outfit: "jacket", gear: ["hardhat", "glasses"], seed: 5 }, face: SURE };
export const MAYOR: ToonMember = { style: { skin: SKINS.light, hair: "short", hairColor: "#6d6660", outfit: "historical", gear: ["coat"], width: 1.15, seed: 9 }, face: T_SERIOUS };
export const TOURISTS: ToonMember[] = [
  { style: { skin: SKINS.tan, hair: "ponytail", hairColor: "#c4572a", outfit: "hoodie", gear: ["backpack"], seed: 21 }, face: T_HAPPY },
  { style: { skin: SKINS.brown, hair: "curly", hairColor: "#1e1e24", outfit: "explorer", seed: 22 }, face: T_NEUTRAL },
  { style: { skin: SKINS.light, hair: "bob", hairColor: "#e0b84a", outfit: "scientist", gear: ["glasses"], seed: 23 }, face: T_NEUTRAL },
];
