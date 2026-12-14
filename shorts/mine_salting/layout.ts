// Mine Salting ("The Needle That Sold Worthless Dirt") · LAYOUT
// Plain numbers and pure functions (no three.js, no browser) shared by the scene and checkers.
import { TOTAL, SENT } from "./timing";

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

export type PlaceId = "shack" | "wagon" | "cutaway" | "lab";
export type Hour = "afternoon" | "night" | "dawn";

export const CUTS = [98, 353, 954, 1118, 1251];

export const BENCH = { x: 0, z: -0.45, w: 1.85, h: 0.85, d: 0.85 };
export const BAG_AT: [number, number, number] = [0, BENCH.h, BENCH.z];
export const BAG_R = 0.24;
export const BAG_H = 0.52;

export const SCALE_AT: [number, number, number] = [0, BENCH.h, BENCH.z];

export function placeAt(F: number): PlaceId {
  if (F < 740) return "shack";
  if (F < 893) return "wagon";
  if (F < 1375) return "cutaway";
  return "lab";
}

export function hourAt(F: number): Hour {
  if (F < 353) return "afternoon";
  if (F < 740) return "night";
  if (F < 893) return "dawn";
  return "afternoon";
}

export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] =>
  [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const seg = (F: number, f0: number, f1: number) => Math.min(1, Math.max(0, (F - f0) / Math.max(1, f1 - f0)));

export const sceneCam = (F: number): Shot => {
  // 0: Hook (f0..98) - push from medium-close into the needle + locked ore bag
  if (F < 98) {
    const t = seg(F, 0, 97);
    return {
      pos: lerp3([0.85, 1.32, 1.15], [0.42, 1.18, 0.35], t),
      target: lerp3([-0.05, 1.08, -0.42], [0.0, 1.12, -0.45], t),
      fov: lerp(87.7, 76, t),
      roll: lerp(-1.5, 2.0, t),
    };
  }
  // 1-4: Inspector stamps, laughs, boasts, locks door (f98..353)
  if (F < 353) {
    const t = seg(F, 98, 352);
    return {
      pos: lerp3([-1.15, 0.88, 1.35], [-0.45, 1.24, 0.92], t),
      target: lerp3([0.15, 1.05, -0.35], [0.35, 1.32, -0.3], t),
      fov: lerp(87.7, 78, t),
      roll: 1.5 * Math.sin(t * Math.PI),
    };
  }
  // 5: Midnight creep (f353..550)
  if (F < 550) {
    const t = seg(F, 353, 549);
    return {
      pos: lerp3([1.45, 1.25, 1.45], [0.55, 1.18, 0.72], t),
      target: lerp3([-0.4, 1.05, -0.2], [0.0, 1.05, -0.45], t),
      fov: lerp(88, 84, t),
      roll: lerp(1.0, -1.5, t),
    };
  }
  // 6-8: Macro needle piercing canvas & dry untouched bag (f550..740)
  if (F < 740) {
    const t = seg(F, 550, 739);
    return {
      pos: lerp3([0.36, 1.16, 0.25], [0.58, 1.26, 0.55], t),
      target: lerp3([0.0, 1.12, -0.45], [-0.05, 1.05, -0.45], t),
      fov: lerp(100, 80, t),
      roll: lerp(-2.0, 1.5, t),
    };
  }
  // 9-10: Dawn wagon yard (f740..893)
  if (F < 893) {
    const t = seg(F, 740, 892);
    return {
      pos: lerp3([2.4, 1.45, 2.6], [1.1, 1.35, 1.55], t),
      target: lerp3([0.0, 1.1, 0.0], [0.1, 1.18, -0.2], t),
      fov: lerp(90, 83, t),
      roll: 1.2 * Math.sin(t * Math.PI),
    };
  }
  // 11: Question — tight on clear glass vial (f893..954)
  if (F < 954) {
    const t = seg(F, 893, 953);
    return {
      pos: lerp3([0.55, 1.25, 0.95], [0.22, 1.15, 0.42], t),
      target: [0, 1.05, -0.45],
      fov: lerp(82, 74, t),
      roll: lerp(0.5, -1.5, t),
    };
  }
  // 12: Mechanism 1 — Acid beaker top-down cutaway (f954..1118)
  if (F < 1118) {
    const t = seg(F, 954, 1117);
    return {
      pos: lerp3([-0.25, 2.05, 0.45], [0.15, 1.68, 0.25], t),
      target: [0, 0.98, -0.45],
      fov: lerp(95, 88, t),
      roll: lerp(-1.0, 1.5, t),
    };
  }
  // 13: Mechanism 2 — Gravel pores macro X-ray (f1118..1251)
  if (F < 1251) {
    const t = seg(F, 1118, 1250);
    return {
      pos: lerp3([0.45, 1.35, 0.55], [0.18, 1.18, 0.22], t),
      target: [0, 0.96, -0.45],
      fov: lerp(102, 92, t),
      roll: lerp(1.5, -1.0, t),
    };
  }
  // 14: Mechanism 3 — Assay furnace roasting gold (f1251..1375)
  if (F < 1375) {
    const t = seg(F, 1251, 1374);
    return {
      pos: lerp3([-0.65, 1.28, 1.25], [-0.15, 1.15, 0.52], t),
      target: [0, 1.05, -0.45],
      fov: lerp(90, 84, t),
      roll: lerp(-1.0, 2.0, t),
    };
  }
  // 15-16: Assay Lab — Tension -> Climax & Mountain of Cash (f1375..1660)
  if (F < 1660) {
    const t = seg(F, 1375, 1659);
    const shake = F >= 1495 && F < 1560 ? Math.sin(F * 1.9) * 0.04 * (1 - (F - 1495) / 65) : 0;
    return {
      pos: [lerp(-0.95, 0.95, t) + shake, lerp(1.22, 1.48, t) + shake * 0.5, lerp(1.35, 1.75, t)],
      target: lerp3([0.0, 1.08, -0.45], [0.25, 1.22, -0.35], t),
      fov: F < 1495 ? lerp(80, 76, seg(F, 1375, 1495)) : lerp(102, 88, seg(F, 1495, 1659)),
      roll: F < 1495 ? 0.5 * Math.sin(t * Math.PI) : 3.5 * Math.sin(seg(F, 1495, 1659) * Math.PI),
    };
  }
  // 17: Ending + Loop back into f0 framing (f1660..1723)
  const t = seg(F, 1660, FRAMES - 1);
  return {
    pos: lerp3([1.25, 1.42, 1.55], [0.85, 1.32, 1.15], t),
    target: lerp3([0.05, 1.05, -0.35], [-0.05, 1.08, -0.42], t),
    fov: lerp(90, 87.7, t),
    roll: lerp(0.5, -1.5, t),
  };
};

export { SENT };
