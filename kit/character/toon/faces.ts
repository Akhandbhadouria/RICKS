// KIT · THE TOON EXPRESSIONS: the reference board's nine (docs/toon_reference.webp, "Head & Expressions"), written with the kit's's Face
// fields so faceChange() blends them and the kit's own expression set renders too. fx/brow are toon pose extras.
import type { Face } from "../skeleton";
const B = (ang: number, height = 0) => ({ ang, height });
export type ToonExpr = { face: Face; fx?: "pop" | "question"; brow?: number };
export const T_NEUTRAL: Face = { eyes: "ref", lid: 0.36, look: [0.15, 0], mouth: "dsmile", mouthTilt: 0.18, mouthScale: 0.9, brows: B(-0.1) };
export const T_HAPPY: Face = { eyes: "ref", lid: 0.08, mouth: "dsmile", mouthOpen: 1.0, brows: B(0.12, 0.012) };
export const T_EXCITED: Face = { eyes: "ref", lid: 0, mouth: "dsmile", mouthOpen: 1.55, mouthScale: 1.2, brows: B(0.2, 0.03) };
export const T_THINKING: Face = { eyes: "ref", lid: 0.32, look: [0.8, -0.9], mouth: "dfrown", mouthScale: 0.55, mouthX: 0.03, brows: B(-0.05) };
export const T_SURPRISED: Face = { eyes: "O", lid: 0, pupil: 0.6, mouth: "dopen", mouthOpen: 0.7, brows: B(0.18, 0.045) };
export const T_ANGRY: Face = { eyes: "ref", lid: 0.46, mouth: "dfrown", mouthScale: 0.85, brows: B(-0.5, -0.01) };
export const T_CONFUSED: Face = { eyes: "ref", lid: 0.22, look: [-0.4, -0.3], mouth: "wavy", mouthScale: 0.7, brows: B(0.05) };
export const T_LAUGHING: Face = { eyes: "arc", mouth: "laugh", mouthScale: 1.15, brows: B(0.2, 0.025) };
export const T_SERIOUS: Face = { eyes: "ref", lid: 0.52, mouth: "line", mouthScale: 0.8, brows: B(-0.22, -0.012) };
export const T_SAD: Face = { eyes: "ref", lid: 0.3, look: [-0.2, 0.8], mouth: "dfrown", mouthScale: 0.8, brows: B(0.38, 0.015) };
export const T_LOOK_UP: Face = { eyes: "ref", lid: 0, look: [0.1, -1], mouth: "dopen", mouthOpen: 0.5, brows: B(0.15, 0.03) };
export const EXPRS: Record<string, ToonExpr> = {
  Neutral: { face: T_NEUTRAL }, Happy: { face: T_HAPPY }, Excited: { face: T_EXCITED, fx: "pop" }, Thinking: { face: T_THINKING, brow: 0.7 },
  Surprised: { face: T_SURPRISED, fx: "pop" }, Angry: { face: T_ANGRY }, Confused: { face: T_CONFUSED, fx: "question", brow: 0.9 }, Laughing: { face: T_LAUGHING, fx: "pop" }, Serious: { face: T_SERIOUS },
};
