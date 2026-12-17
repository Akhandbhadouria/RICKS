// azure_outage · THE CAST: data only. 3D toons (kit/character/toon, the kit's default look). Invented people, no real company's uniforms.
import { SKINS, roleStyle, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_SERIOUS, T_ANGRY, T_LAUGHING, T_CONFUSED, T_EXCITED, T_LOOK_UP, T_SAD } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_SERIOUS, T_ANGRY, T_LAUGHING, T_CONFUSED, T_EXCITED, T_LOOK_UP, T_SAD };
export type ToonMember = { style: ToonStyle; face: Face };
/** YOU: the engineer on the cloud team — the board look (jacket, swoop) */
export const YOU: ToonMember = { style: { outfit: "jacket", hair: "swoop", skin: SKINS.peach, hairColor: "#3a2a1e", seed: 5 }, face: T_SERIOUS };
/** your coworker in the office: white shirt and tie, sure it's the power */
export const COWORKER: ToonMember = { style: roleStyle("clerk", { skin: SKINS.brown, hair: "short", hairColor: "#1d1b22", seed: 12 }), face: T_CONFUSED };
/** the customers at your first computer (they wait there the whole film) */
export const CUSTOMERS: ToonMember[] = [
  { style: roleStyle("neighbour", { skin: SKINS.tan, seed: 21 }), face: T_HAPPY },
  { style: roleStyle("shopkeeper", { skin: SKINS.light, seed: 22 }), face: T_NEUTRAL },
  { style: roleStyle("tourist", { skin: SKINS.deep, hairColor: "#1d1b22", seed: 23 }), face: T_EXCITED },
  { style: roleStyle("scientist", { skin: SKINS.peach, hairColor: "#8a5a3a", seed: 24 }), face: T_NEUTRAL },
  { style: { outfit: "sweater", hair: "ponytail", hairColor: "#c98a3a", skin: SKINS.light, seed: 25 }, face: T_HAPPY },
];
/** the check-in agent and the passengers in the queue */
export const AGENT: ToonMember = { style: roleStyle("clerk", { skin: SKINS.tan, hair: "bun", hairColor: "#2a2830", seed: 31 }), face: T_NEUTRAL };
export const PASSENGERS: ToonMember[] = [
  { style: roleStyle("tourist", { skin: SKINS.peach, seed: 41 }), face: T_NEUTRAL },
  { style: roleStyle("explorer", { skin: SKINS.brown, seed: 42 }), face: T_NEUTRAL },
  { style: { outfit: "dress", hair: "bob", hairColor: "#5a3a26", skin: SKINS.light, seed: 43 }, face: T_NEUTRAL },
  { style: roleStyle("neighbour", { skin: SKINS.deep, hair: "short", seed: 44 }), face: T_NEUTRAL },
];
