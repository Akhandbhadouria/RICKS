// Alcatraz short · THE CAST: data only. Invented designs; every head and face follows the reference design
// (docs/face_reference.png, kit/character/head_ref.ts): squared-round head, big tall eyes with large pupils, arched brows, half-disc mouth.
// Expressions are big and simple so they read in wide shots: the pupils, lids, brows and mouth all change together.
import type { Face } from "../../kit/character/skeleton";

import { REF_BASE, NEUTRAL, SMUG, GRIN, EFFORT, SHOCK, SAD, ANGRY, SCHEMING, LOOK_UP, STERN, BORED, type CastMember } from "../../kit/character/expressions";
export { NEUTRAL, SMUG, GRIN, EFFORT, SHOCK, SAD, ANGRY, SCHEMING, LOOK_UP, type CastMember };
const BASE = REF_BASE;
const CONVICT = [{ t: "stripes" as const, a: "#2b2a36", b: "#F4F0E6" }];
const B = (ang: number, height = 0) => ({ ang, height });

export const PRISONER: CastMember = { style: { ...BASE, width: 1.04, clothes: CONVICT, hat: null, hairs: 3, seed: 7 }, face: NEUTRAL };

const NAVY = "#24366e", GOLD = "#F2B92E", BELT = "#5a3a22";
export const GUARD: CastMember = {
  style: { ...BASE, width: 1.12, hat: null, hair: { color: "#2f2420", theta: 0.62 }, mark: { t: "mustache" }, seed: 3,
    clothes: [{ t: "plain", color: NAVY }, { t: "buttons", ang: 0, s0: 0.5, s1: 0.98, n: 4, r: 0.04, color: GOLD }, { t: "band", s0: 0.26, s1: 0.38, color: BELT }] },
  face: { eyes: "ref", lid: 0.3, look: [0, 0.4], mouth: "dfrown", mouthScale: 0.8, brows: B(-0.22) },
};
export const GUARD_SCARED: Face = SHOCK;
export const GUARD_STERN: Face = STERN;
export const GUARD_COUNT: Face = BORED;

const HAIRS = ["#3b2a26", "#c4572a", "#e0b84a", "#1e1e24", "#7a5236"];
const CROWD_FACES: Face[] = [ANGRY, GRIN, SCHEMING, { ...ANGRY, look: [0.6, 0.2] }, { ...NEUTRAL, look: [-0.7, 0.6] }];
/** extra convicts: same stripes, different hair and faces */
export const CROWD: CastMember[] = HAIRS.map((h, i) => ({
  style: { ...BASE, width: 0.98 + 0.06 * (i % 3), clothes: CONVICT, hat: null, hair: { color: h, theta: 0.58 + 0.08 * (i % 3), spikes: i % 2 ? 5 : undefined }, seed: 11 + i },
  face: CROWD_FACES[i],
}));
