// Mine Salting · THE CAST: data only (Style3 + resting Face + expressions).
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF3E3";
const SHIRT = "#F8EEDF";
const BASE = {
  stripeA: "#264b5c",
  stripeB: "#F9F0E7",
  bandana: "#b82c2c",
  dots: "#FBEDE6",
  skin: SKIN,
  skinShade: [0.82, 0.78, 0.94] as [number, number, number],
};

export interface CastMember {
  id: string;
  style: Style3;
  face: Face;
}

export const SWINDLER: CastMember = {
  id: "swindler",
  style: {
    ...BASE,
    width: 1.0,
    clothes: [
      { t: "plain", color: "#264b5c" },
      { t: "open", s0: 0.45, s1: 1.25, a0: 0.1, a1: 0.28, inner: SHIRT },
      { t: "buttons", ang: 0.46, s0: 0.62, s1: 0.94, n: 3, r: 0.035, color: "#ffd23a" },
      { t: "band", s0: 0.28, s1: 0.45, color: "#b82c2c" },
    ],
    hair: { color: "#241d1a", theta: 0.95, spikes: 7, amp: 0.08 },
    mark: { t: "mustache" },
  },
  face: { eyes: "moon", lid: 0.25, mouth: "smile", mouthTilt: 0.1, brows: { ang: -0.1, height: 0.01 }, eyesY: 0.03 },
};

export const INSPECTOR: CastMember = {
  id: "inspector",
  style: {
    ...BASE,
    width: 1.12,
    clothes: [
      { t: "plain", color: "#c28e4a" },
      { t: "band", s0: 0.28, s1: 0.46, color: "#22344d" },
      { t: "buttons", ang: 0.0, s0: 0.56, s1: 1.0, n: 3, r: 0.04, color: "#ffd23a" },
    ],
    hat: { t: "straw", color: "#d8b46e", band: "#22344d" },
    hair: { color: "#3d2d24", theta: 0.7 },
  },
  face: { eyes: "O", mouth: "teeth", mouthTilt: -0.08, brows: { ang: -0.16, height: 0 }, eyesY: 0.03 },
};

export const ASSAYER: CastMember = {
  id: "assayer",
  style: {
    ...BASE,
    width: 0.96,
    clothes: [
      { t: "plain", color: "#3b4d63" },
      { t: "panel", s0: 0.18, s1: 1.15, a: 0.62, color: "#f4f1ea" },
    ],
    hair: { color: "#5e4c42", theta: 0.85, spikes: 5, amp: 0.05 },
  },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.04, height: 0.02 }, eyesY: 0.03 },
};

export const BUYER: CastMember = {
  id: "buyer",
  style: {
    ...BASE,
    width: 1.16,
    clothes: [
      { t: "plain", color: "#7d2336" },
      { t: "open", s0: 0.46, s1: 1.26, a0: 0.12, a1: 0.3, inner: "#f5ebd6" },
      { t: "band", s0: 0.28, s1: 0.46, color: "#d4a238" },
      { t: "buttons", ang: 0.48, s0: 0.62, s1: 0.96, n: 3, r: 0.04, color: "#ffd23a" },
    ],
    hat: { t: "straw", color: "#2e2826", band: "#d4a238" },
    hair: { color: "#2e2624", theta: 0.7 },
  },
  face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.5, brows: { ang: 0.12, height: 0.04 }, eyesY: 0.03 },
};

export const FACE_LAUGH: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.14, height: 0.05 }, eyesY: 0.03 };
export const FACE_SMUG: Face = { eyes: "moon", lid: 0.35, mouth: "smile", mouthTilt: 0.14, brows: { ang: -0.1, height: 0.02 }, eyesY: 0.03 };
export const FACE_SHOCK: Face = { eyes: "O", mouth: "o", mouthOpen: 0.95, brows: { ang: 0.18, height: 0.08 }, eyesY: 0.03 };
export const FACE_NERVOUS: Face = { eyes: "O", mouth: "smile", brows: { ang: 0.16, height: 0.05 }, eyesY: 0.03 };
