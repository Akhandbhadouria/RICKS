// KIT · THE EXPRESSION SET of the reference face (docs/face_reference.png, head_ref.ts) and the base style every character
// starts from. Big, simple faces that read in wide shots: pupils, lids, brows and mouth change together.
// Use: const HERO = { style: { ...REF_BASE, clothes: [...], hairs: 3, seed: 7 }, face: NEUTRAL };  faceChange(NEUTRAL, SHOCK, k)
import type { Style3 } from "./build";
import type { Face } from "./skeleton";

export interface CastMember { style: Style3; face: Face }
export const REF_SKIN = "#F5EFE2";
/** the benchmark body: reference head, warm off-white skin with a cool shade, default stripes/bandana colours */
export const REF_BASE = { stripeA: "#26262e", stripeB: "#F4F0E6", bandana: "#E13525", dots: "#FBEDE6", skin: REF_SKIN, skinShade: [0.84, 0.8, 0.95] as [number, number, number], head: "ref" as const };

const B = (ang: number, height = 0) => ({ ang, height });
/** the reference itself: a sly, pleased look to the side */
export const NEUTRAL: Face = { eyes: "ref", look: [0.8, 0.7], mouth: "dsmile", brows: B(0) };
export const SMUG: Face = { eyes: "ref", lid: 0.42, look: [0.9, 0.2], mouth: "dsmile", mouthScale: 0.85, mouthTilt: 0.16, brows: B(-0.16, 0.01) };
export const GRIN: Face = { eyes: "ref", look: [0, 0.3], mouth: "dsmile", mouthOpen: 1.45, mouthScale: 1.15, brows: B(0.1, 0.05) };
export const EFFORT: Face = { eyes: "chevron", mouth: "teeth", mouthScale: 1.1, brows: B(-0.3, -0.02) };
export const SHOCK: Face = { eyes: "ref", pupil: 0.55, look: [0, 0], mouth: "dopen", mouthOpen: 1.1, brows: B(0.18, 0.08) };
export const SAD: Face = { eyes: "ref", lid: 0.28, look: [-0.3, 0.9], mouth: "dfrown", brows: B(0.36, 0.03) };
export const ANGRY: Face = { eyes: "ref", lid: 0.35, look: [0, 0.4], pupil: 0.85, mouth: "dfrown", mouthScale: 1.15, brows: B(-0.42, -0.03) };
export const SCHEMING: Face = { eyes: "ref", lid: 0.5, look: [-0.9, 0.3], mouth: "dsmile", mouthScale: 0.7, mouthTilt: -0.2, brows: B(-0.25) };
export const LOOK_UP: Face = { eyes: "ref", look: [0.2, -1], mouth: "dopen", mouthOpen: 0.6, brows: B(0.15, 0.06) };
export const STERN: Face = { eyes: "ref", lid: 0.4, look: [0.6, 0.3], mouth: "dfrown", mouthScale: 0.7, brows: B(-0.3, -0.01) };
export const BORED: Face = { eyes: "ref", lid: 0.45, look: [0.2, 1], mouth: "dfrown", mouthScale: 0.6, brows: B(-0.18) };
/** all of them, for the cast sheet */
export const EXPRESSIONS: Record<string, Face> = { NEUTRAL, SMUG, GRIN, EFFORT, SHOCK, SAD, ANGRY, SCHEMING, LOOK_UP, STERN, BORED };
/** look at a direction on screen: x right, y down, each -1..1 */
export const looking = (f: Face, x: number, y: number): Face => ({ ...f, look: [x, y] });
