// TOON DEMO · 20 s character demo: one continuous camera over one small world (the benchmark way), four parts:
//   A 0-130 the hero (scratch head, full turnaround) · B 130-270 nine expressions in close-up
//   C 270-420 six outfits/hairstyles in a line-up (camera tracks along) · D 420-600 run, push a rock, celebrate, aerial pull-back
import { shot, follow, tidy, filmCamera } from "../../kit/film/direct";
import { ramp } from "../../kit/character/motion";
import type { CamKey } from "../../kit/camera_path";
import type { Word } from "../../kit/film/Captions";

export const FPS = 30, FRAMES = 600, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
export const LAND = 1.6;
export const MAINLAND = { x: [-90, 120] as [number, number], z: [-200, 40] as [number, number] };
/** world metres */
export const HERO_AT: V3 = [0, LAND, 0];
export const LINEUP = Array.from({ length: 6 }, (_, i) => [6 + i * 2.1, LAND, -1.2 - 0.35 * Math.abs(i - 2.5)] as V3);
export const ROCK = { from: [-5.6, LAND, -2.2] as V3, to: [-7.0, LAND, -2.7] as V3, r: 0.85 };
export const PART = { a: 0, b: 132, c: 272, d: 425, end: FRAMES };
export const EXPR_F0 = 138, EXPR_STEP = 15;
/** the run: from the hero's mark to the rock (eased start, constant middle) */
export const RUN = { f0: 432, f1: 488, from: [0, LAND, 0.2] as V3, to: [ROCK.from[0] + 1.25, LAND, ROCK.from[2] + 0.55] as V3 };
export const runAt = (F: number): V3 => { const k = ramp(F, RUN.f0, RUN.f1); return [RUN.from[0] + (RUN.to[0] - RUN.from[0]) * k, LAND, RUN.from[2] + (RUN.to[2] - RUN.from[2]) * k]; };
export const PUSH = { f0: 492, f1: 548 };
export const rockAt = (F: number): V3 => { const k = ramp(F, PUSH.f0 + 10, PUSH.f1); return [ROCK.from[0] + (ROCK.to[0] - ROCK.from[0]) * k, LAND, ROCK.from[2] + (ROCK.to[2] - ROCK.from[2]) * k]; };

const head = (p: V3): V3 => [p[0], p[1] + 1.37, p[2]], body = (p: V3): V3 => [p[0], p[1] + 0.75, p[2]];
const L0 = LINEUP[0], L5 = LINEUP[5];
export const CAM_KEYS: CamKey[] = tidy([
  // A: close on the face, pull back to the full body as he turns around
  shot.closeUp(0, head(HERO_AT), { yaw: 0.3, dist: 2.7, h: -0.05, fov: 46, lookUp: -0.25 }),
  shot.closeUp(48, head(HERO_AT), { yaw: 0.42, dist: 3.2, h: 0.0, fov: 46, lookUp: -0.3 }),
  shot.medium(100, body(HERO_AT), { yaw: 0.55, dist: 4.4, h: 0.35, fov: 50 }),
  // B: back in on the face for the expressions, a slow drift across it
  shot.closeUp(PART.b + 8, head(HERO_AT), { yaw: 0.18, dist: 2.6, h: -0.05, fov: 44, lookUp: -0.3 }),
  shot.closeUp(205, head(HERO_AT), { yaw: -0.05, dist: 2.5, h: -0.05, fov: 44, lookUp: -0.3 }),
  shot.closeUp(262, head(HERO_AT), { yaw: -0.22, dist: 2.8, fov: 46, lookUp: -0.3 }),
  // C: rise and track along the line-up
  shot.at(PART.c + 30, [L0[0] + 0.6, LAND + 1.8, 5.6], [L0[0] + 1.4, LAND + 0.8, -1.4], 52),
  shot.at(350, [(L0[0] + L5[0]) / 2, LAND + 1.7, 5.4], [(L0[0] + L5[0]) / 2, LAND + 0.8, -1.6], 54),
  shot.at(PART.d - 15, [L5[0] - 0.4, LAND + 1.6, 5.2], [L5[0] - 1.2, LAND + 0.8, -1.4], 52),
  // D: swing back to the hero as he starts to run, follow him to the rock, the push, the cheer, the aerial
  shot.at(RUN.f0 + 2, [-1.2, LAND + 1.5, 4.6], body(RUN.from), 52),
  ...follow(RUN.f0 + 22, RUN.f1, (f) => body(runAt(f)), [-2.6, 0.8, 3.4], 52, 16),
  shot.at(PUSH.f0 + 22, [ROCK.from[0] - 0.2, LAND + 1.2, ROCK.from[2] + 4.4], [ROCK.from[0] + 0.7, LAND + 0.8, ROCK.from[2] + 0.4], 52),
  shot.at(PUSH.f1 + 14, [ROCK.to[0] + 2.6, LAND + 1.4, ROCK.to[2] + 5.0], body([ROCK.to[0] + 1.25, LAND, ROCK.to[2] + 0.55]), 52),
  // the end: rise behind the rock and look down the row, so the hero, the rock and all six line up in one frame
  shot.at(FRAMES - 1, [ROCK.to[0] - 8, LAND + 5, 0.5], [-1, LAND + 0.6, -1.8], 50),
]);
export const SWEEPS: { f0: number; f1: number }[] = [];
export const camAt = filmCamera(CAM_KEYS, FPS);

/** captions in the benchmark style (no narration in a demo: a title per part) */
const say = (text: string, f0: number, f1: number, s: number): Word[] => { const ws = text.split(" "), d = (f1 - f0) / ws.length; return ws.map((t, i) => ({ t, s, f0: Math.round(f0 + i * d), f1: Math.round(f0 + (i + 1) * d) })); };
export const WORDS: Word[] = [...say("Meet the new cast.", 12, 70, 0), ...say("Nine big expressions.", PART.b + 10, PART.b + 60, 1), ...say("Six outfits, one style.", PART.c + 20, PART.c + 80, 2), ...say("Run, push, celebrate!", PART.d + 10, PART.d + 75, 3)];
