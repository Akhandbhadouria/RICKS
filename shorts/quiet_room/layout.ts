// quiet_room · LAYOUT: the clock (timing.ts), the places on one world map, and the camera keys (one key per thing the narration
// names, on that word). Everything else in the short reads these numbers.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, follow, tidy, filmCamera, clock } from "../../kit/film/direct";
import { STEP_F } from "../../kit/character/motion";
import { track } from "../../kit/film/acts";
import type { CamKey } from "../../kit/camera_path";
import type { Beat, Secret, Withheld } from "../../kit/film/story";
import type { Opening } from "../../checkers/story_checks";
export { WORDS, SENT };

/** D_SCALE 0.56: a bean character is 3.35 heads tall ≈ 1.88 m, with the face 1.6 m above the floor */
export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.56;
export type V3 = [number, number, number];
/** height of the flat ground where people walk (m) */
export const LAND = 0;
/** the places: each set stands at its place (metres, world) */
export const PLACES = { lot: [0, LAND, 0], tower: [20, LAND, -14] } as const;
export type Place = keyof typeof PLACES;
export const BAKERY = { w: 4, d: 3.4, h: 3 };
export const TOWER = { r: 3.2, h: 18 };
export const { wordOf, wordF } = clock(WORDS);

/** the walk from the lot to the tower (shared by the acting AND the camera's follow keys) */
//  (the walker takes one step per STEP_F frames at an even pace, so walkAt is linear over steps × STEP_F)
const W0 = wordOf(2, "follow");
export const WALK = { f0: W0, steps: Math.round((wordOf(3, "there") - 6 - W0) / STEP_F), from: [PLACES.lot[0], LAND, PLACES.lot[2] + 1] as V3, to: [PLACES.tower[0] - 7, LAND, PLACES.tower[2] + 6] as V3, f1: 0 };
// no further than his legs can walk in that time (0.72 m a step): he stops in sight of the tower
{ const a = WALK.from, b = WALK.to, d = Math.hypot(b[0] - a[0], b[2] - a[2]), k = Math.min(1, WALK.steps * 0.72 / d); WALK.to = [a[0] + (b[0] - a[0]) * k, LAND, a[2] + (b[2] - a[2]) * k]; }
WALK.f1 = WALK.f0 + WALK.steps * STEP_F;
export const walkAt = (F: number): V3 => { const k = Math.min(1, Math.max(0, (F - WALK.f0) / (WALK.f1 - WALK.f0))), a = WALK.from, b = WALK.to;
  return [a[0] + (b[0] - a[0]) * k, LAND, a[2] + (b[2] - a[2]) * k]; };

/** the ladder up the tower and his climb: from below the frame to the roof while the storm is told */
export const LADDER = { x: PLACES.tower[0] + 1.7, z: PLACES.tower[2] + TOWER.r + 0.75 }, CLIMB = { f0: wordOf(4, "wind") - 20, f1: wordOf(5, "climb") + 6 };
export const climbAt = (F: number) => ({ x: LADDER.x, z: LADDER.z, y: LAND + TOWER.h + 0.4 - 13 * (1 - Math.min(1, Math.max(0, (F - CLIMB.f0) / (CLIMB.f1 - CLIMB.f0)))) });
/** the floor under a point (stairs, platforms and roofs belong here) */
export const floorAt = (_x: number, _z: number, _F?: number) => LAND;

const P = (p: Place, x: number, y: number, z: number): V3 => [PLACES[p][0] + x, PLACES[p][1] + y, PLACES[p][2] + z];
const FACE = 1.6, face = P("lot", 0, FACE, 1.4), lot = P("lot", 0, 1, 0), top = P("tower", 0, TOWER.h + BAKERY.h / 2, 0);

export const CAM_KEYS: CamKey[] = tidy([
  // 0 hook: a close-up of the face on frame 0, pull back to the empty lot on "gone"
  shot.closeUp(0, face, { yaw: 0.3 }),
  shot.medium(wordOf(0, "bakery"), face, { yaw: 0.45, dist: 3.4 }),
  shot.wide(wordOf(0, "gone"), lot, { yaw: 0.5, dist: 9 }),
  // 1 the bare square of dirt, seen from above
  shot.crane(wordOf(1, "square"), lot, { yaw: 0.7, dist: 7, h: 9 }),
  // 2 the walk: follow keys from the same function that moves him, then rise over the field to the tower on "hill"
  ...follow(WALK.f0, WALK.f0 + 75, (f) => { const p = walkAt(f); return [p[0], p[1] + 1, p[2]]; }, [3, 3.5, 7], 54),
  (() => { const f = wordOf(2, "hill"), w = walkAt(f), t = P("tower", 0, 6, 0); // between him and the tower: both in frame
    return shot.aerial(f, [(w[0] + t[0]) / 2, (w[1] + t[1]) / 2, (w[2] + t[2]) / 2], { yaw: 0.8, dist: 34, h: 14 }); })(),
  // 3 the reveal: far behind him (he is in the foreground), the bakery on the roof in the same frame on "roof"
  shot.at(wordOf(3, "roof"), P("tower", -21, 4.5, 23), P("tower", -4, 8, 4), 56),
  shot.wide(wordOf(3, "air"), top, { yaw: 0.9, dist: 14, h: 1 }),
  // 4 the storm: a slow orbit round the top
  shot.wide(wordOf(4, "wind"), top, { yaw: 1.6, dist: 13, h: 3 }),
  shot.wide(wordOf(4, "kite"), top, { yaw: 1.2, dist: 12, h: 2 }),
  // 5 he climbs, the door, the warm bread; end on an aerial pull-back (the last word on the widest view)
  shot.medium(wordOf(5, "door"), P("tower", 0, TOWER.h + 1.4, BAKERY.d / 2 + 0.6), { yaw: 0.4, dist: 3.8 }),
  shot.closeUp(wordOf(5, "bread"), P("tower", 0, TOWER.h + 0.4 + FACE, BAKERY.d / 2 + 0.7), { yaw: 0.3 }),
  shot.aerial(FRAMES - 1, P("tower", 0, 8, 0), { yaw: 0.6, dist: 90, h: 40 }),
]);
/** fast flights the checker allows */
export const SWEEPS: { f0: number; f1: number }[] = [];
export const camAt = filmCamera(CAM_KEYS, FPS);
/** day all the way (0); return a 0..1 ramp to go to night */
export const nightAt = (_F: number) => 0;
/** the first light of the morning, 0..1 (warm horizon and sun), and how heavy the sky is, 0..1 (grey, fog, powder): kit/real/world.ts */
export const dawnAt = track([[0, 0.6], [SENT[2], 0, 90]]), stormAt = track([[0, 0], [SENT[4], 0.12, 20], [SENT[5], 0, 40]]);

/** THE STORY (references/storytelling.md): one beat per turn on the word where it lands, e.g.
 *    export const STORY = storyBeats(wordOf, [{ kind: "hook", s: 0, word: "gone", note: "…" }, …]);   (kit/film/story.ts)
 *  SECRETS: where the answer sits in the world (not framed before its word); WITHHELD: states the animation may not show early.
 *  The template's toy story declares none; every real short declares them and checks.ts must say ALL STORY CHECKS PASS. */
export const STORY: Beat[] = [];
export const SECRETS: Secret[] = [];
export const WITHHELD: Withheld[] = [];
/** THE FIRST SECONDS (references/storytelling.md §0): the danger is in the frame within 1 s, the first thing goes wrong by ~6 s (line 1 or 2), e.g.
 *    export const OPENING: Opening | null = { threat: { name: "the spider", at: (F) => spiderAt(F), radius: 0.3 }, trouble: wordOf(1, "climbs") };
 *  null fails checks.ts as soon as STORY is declared. */
export const OPENING: Opening | null = null;
