// raising_chicago · THE CAST: data only. Every character is a 3D toon (kit/character/toon, the kit's default look), dressed for 1850s Chicago.
import { SKINS, roleStyle, type ToonStyle } from "../../kit/character/toon/build_toon";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_SERIOUS, T_ANGRY, T_LAUGHING, T_CONFUSED, T_EXCITED, T_LOOK_UP, T_SAD } from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";
export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_SERIOUS, T_ANGRY, T_LAUGHING, T_CONFUSED, T_EXCITED, T_LOOK_UP, T_SAD };
export type ToonMember = { style: ToonStyle; face: Face };
/** YOU: the hotel's owner — brown frock coat, bowler */
export const OWNER: ToonMember = { style: roleStyle("mayor", { skin: SKINS.peach, hat: "bowler", hairColor: "#3a2a1e", seed: 5 }), face: T_SERIOUS };
/** the rival across the street: pinstriped tycoon, top hat */
export const RIVAL_M: ToonMember = { style: roleStyle("tycoon", { skin: SKINS.tan, hat: "top", hairColor: "#8a8a92", seed: 9 }), face: T_LAUGHING };
/** your guests: a gentleman (splashed on the planks) and a lady (down the ladder, then coffee on the balcony) */
export const GENT: ToonMember = { style: { outfit: "pinshirt", hair: "short", hairColor: "#4a3626", hat: "bowler", skin: SKINS.peach, seed: 14 }, face: T_NEUTRAL };
export const LADY: ToonMember = { style: { outfit: "dress", hair: "bun", hairColor: "#5a3a26", skin: SKINS.peach, seed: 21 }, face: T_NEUTRAL };
/** the wagon man */
export const CARTER: ToonMember = { style: roleStyle("miner", { hat: "flatcap", skin: SKINS.tan, seed: 31 }), face: T_ANGRY };
/** the screw crews: shirtsleeves, flat caps and rail caps, mixed skins */
const crewSkins = [SKINS.peach, SKINS.tan, SKINS.brown, SKINS.peach, SKINS.deep];
export const crew = (i: number): ToonMember => ({
  style: roleStyle(i % 3 === 0 ? "railway" : "clerk", { hat: i % 2 ? "flatcap" : "railcap", skin: crewSkins[i % crewSkins.length], hairColor: ["#2a2420", "#5a3a22", "#1d1b22"][i % 3], seed: 40 + i }),
  face: T_SERIOUS,
});
