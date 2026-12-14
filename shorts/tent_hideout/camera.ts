// tent_hideout · THE CAMERA: one continuous path (no cuts), one key per thing the narration names, on that word's frame.
// The camp (hook, pit, cabin; the camera dives in through the trap door and back out), the hollow tree (it rises along the
// trunk), the zip line (follow keys from the riders' own function), the room behind the waterfall, the aerial pull-back at sunrise.
import { shot, follow, tidy, filmCamera } from "../../kit/film/direct";
import type { CamKey } from "../../kit/camera_path";
import { P, wordOf as w, FRAMES, MARK, HATCH, PIPE, LANTERN, PIT, CUT_TREES, TREE, MOUTH, ZIP_A, ZIP_B, onLine, zipK, T, DRONE_HIT, DRONE_POOL, POOL, PLACES, moundTop, WALK1, WALK3, walkK, FRIEND_POOL, type V3 } from "./layout";

const c = (v: V3, dy = 0): V3 => P("camp", v[0], v[1] + dy, v[2]);
const head = (v: V3) => c(v, 1.3), body = (v: V3) => c(v, 0.8), sitHead = (v: V3) => c(v, 0.78);
const mid = (a: V3, b: V3, k = 0.5): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const pit = c([0, -1.6, 0]), hatch = c([HATCH.x, moundTop, HATCH.z]), tree = P("tree", 0, 0, 0), door = c(MARK.doorOut, 0.9);
const mouth = P("cliff", 0, MOUTH.y0 + 1.2, -0.8), room = (x: number, y: number, z: number) => P("cliff", x, MOUTH.y0 + y, z);
const rider = (f: number): V3 => { const h = onLine(zipK(f)); return [h[0], h[1] - 1.0, h[2]]; };
const toCliff = Math.atan2(PLACES.cliff[0] - PLACES.tree[0], PLACES.cliff[2] - PLACES.tree[2]);

export const CAM_KEYS: CamKey[] = tidy([
  // 0 · the hook: her grin in their tent's door on frame 0; pull back to the tent; the pit behind the rock; the drop; branches
  shot.closeUp(0, c(MARK.friendHook, 1.1), { yaw: 2.05, dist: 2.3, h: 0.15 }),
  shot.medium(w(0, "tent"), body([3.6, 0, 4.4]), { yaw: 0.75, dist: 5.0, h: 0.8 }),
  shot.medium(w(0, "dig"), c([0.6, 0.4, 2.0]), { yaw: 0.45, dist: 5.4, h: 1.8 }),
  shot.crane(w(0, "hole"), c([0, -0.8, 0.2]), { yaw: 0.35, dist: 5.5, h: 6.2 }),
  shot.at(w(0, "rock,"), c([-8.6, 5.2, 5.4]), c([-1.2, -0.8, 0.2]), 54),
  shot.medium(w(0, "tent", 1) ?? w(0, "inside,"), c([0.2, -1.0, 0.4]), { yaw: 0.55, dist: 6.4, h: 4.2 }),
  shot.crane(w(0, "branches,"), c([0, 0, 0]), { yaw: 0.4, dist: 6.0, h: 5.4 }),
  shot.at(w(0, "hideout."), c([-9.8, 4.4, 5.2]), c([-1.2, -0.2, 0.2]), 52),
  // 1 · she walks over the branches and falls in on top of them (follow her walk; look down into the pit)
  ...follow(WALK1.f0 + 6, w(1, "falls") - 12, (f) => body(mid(MARK.friendWalk[0], MARK.friendWalk[1], walkK(f, WALK1))), [-1.2, 1.6, 5.2], 52, 22),
  shot.medium(T.fall, c([-0.8, 0.2, 0.4]), { yaw: 0.25, dist: 5.6, h: 2.4 }),
  shot.at(w(1, "top"), c([2.0, 4.4, 3.6]), c([0.2, -2.3, 0.3]), 56),
  // 2 · he cuts down trees, logs across the hole, dirt and moss, the cabin, the trap door (he pops out of it)
  shot.medium(w(2, "cut"), c([-5.4, 1.0, -4.0]), { yaw: 0.75, dist: 5.2, h: 0.8 }),
  shot.wide(w(2, "trees,") + 8, c([-4.6, 1.4, -5.2]), { yaw: 0.6, dist: 8.5, h: 2.2 }),
  shot.medium(w(2, "logs"), c([1.4, 0.3, 0]), { yaw: 0.95, dist: 7.0, h: 3.0 }),
  shot.crane(w(2, "hole,"), c([0.4, 0, 0]), { yaw: 0.7, dist: 6.0, h: 6.8 }),
  shot.medium(w(2, "moss"), c([0, 0.4, 0]), { yaw: 0.45, dist: 6.6, h: 2.6 }),
  shot.wide(w(2, "cabin"), c([0, 0.3, 0]), { yaw: 0.3, dist: 8.8, h: 3.2 }),
  shot.closeUp(w(2, "trap"), c([HATCH.x, moundTop + 0.6, HATCH.z]), { yaw: 0.5, dist: 3.4, h: 0.9 }),
  // 3 · she walks right over them (follow), no idea (her face)
  ...follow(w(3, "she"), w(3, "no") - 8, (f) => c(mid(MARK.overMound[0], MARK.overMound[1], walkK(f, WALK3)), moundTop + 0.8), [-0.8, 1.2, 4.6], 52, 22),
  shot.closeUp(w(3, "no"), c(MARK.overMound[1], moundTop + 1.3), { yaw: 0.25, dist: 2.6 }),
  // 4 · down through the trap door into the dark; her face, sweating
  shot.at(w(4, "But") + 8, c([HATCH.x + 0.3, moundTop + 2.4, HATCH.z + 2.4]), hatch, 56),
  shot.at(w(4, "dark"), c([HATCH.x, moundTop + 1.4, HATCH.z + 0.2]), c([HATCH.x - 0.6, -2.4, HATCH.z - 1.0]), 60),
  shot.at(w(4, "down"), c([1.55, -1.15, 1.45]), c([-0.5, -2.1, -0.6]), 62),
  shot.closeUp(w(4, "girlfriend"), sitHead(MARK.gfIn), { yaw: 0.75, dist: 1.6, h: 0.15, fov: 52 }),
  // 5 · the pipe pushed up through the roof; the lantern; back up and out through the trap door
  shot.at(w(5, "push"), c([-0.2, -1.15, 1.6]), c([PIPE.x - 0.3, -1.6, PIPE.z + 0.3]), 58),
  shot.at(w(5, "lantern"), c([-0.35, -1.45, 1.85]), c([LANTERN[0] + 0.2, LANTERN[1] - 0.35, LANTERN[2]]), 54),
  shot.at(T.hatchCam[1] - 14, c([HATCH.x - 0.1, -1.1, HATCH.z]), c([HATCH.x - 0.6, 1.5, HATCH.z - 1.2]), 60),
  // 6 · she trips over the pipe and yells down it
  shot.medium(w(6, "trips"), c([PIPE.x, moundTop + 0.6, PIPE.z]), { yaw: 0.85, dist: 5.0, h: 1.4 }),
  shot.closeUp(w(6, "yells,"), c([PIPE.x, moundTop + 1.15, PIPE.z + 0.5]), { yaw: Math.PI - 0.55, dist: 2.7, h: 0.2 }),
  shot.medium(w(6, "down"), c([PIPE.x, moundTop + 0.6, PIPE.z + 0.3]), { yaw: Math.PI - 0.9, dist: 4.4, h: 1.6 }),
  // 7 · the entrance moves to the hollow tree; the pipe hides in the trunk; the secret door
  shot.medium(w(7, "entrance"), hatch, { yaw: 0.45, dist: 5.2, h: 2.2 }),
  shot.wide(w(7, "tree"), [tree[0], tree[1] + 4.2, tree[2]], { yaw: TREE.door + 0.3, dist: 14, h: 1.0 }),
  shot.wide(w(7, "pipe"), mid(c([PIPE.x, moundTop, PIPE.z]), tree, 0.45), { yaw: 0.5, dist: 13, h: 4.0 }),
  shot.medium(w(7, "trunk,"), [tree[0], tree[1] + 2.2, tree[2]], { yaw: TREE.door + 0.2, dist: 7.0, h: 0.8 }),
  shot.medium(w(7, "door."), door, { yaw: TREE.door + 0.15, dist: 4.4, h: 0.4 }),
  // 8 · she spots them sneaking in (over her shoulder from the rock, then their backs going in)
  shot.overShoulder(w(8, "spots"), c(MARK.spy, 1.35), door, { side: 0.6, back: 1.4, h: 0.3, fov: 50 }),
  shot.medium(w(8, "tree.") + 4, door, { yaw: TREE.door + 0.45, dist: 4.6, h: 0.5 }),
  // 9 · up the trunk to the platform, the line strung to the cliff, the zip, the room behind the waterfall
  shot.medium(w(9, "climb"), [tree[0], tree[1] + 4.0, tree[2]], { yaw: TREE.door + 0.2, dist: 6.5, h: 0.6 }),
  shot.medium(w(9, "trunk,"), [tree[0], tree[1] + 7.5, tree[2]], { yaw: TREE.door + 0.2, dist: 6.5, h: 0.8 }),
  shot.medium(w(9, "top"), [tree[0], tree[1] + TREE.platY + 1.0, tree[2]], { yaw: toCliff - 0.75, dist: 6.5, h: 0.9 }),
  shot.at(w(9, "cliff,"), [ZIP_A[0] + Math.cos(toCliff) * 9, ZIP_A[1] + 1.5, ZIP_A[2] - Math.sin(toCliff) * 9], mid(ZIP_A, ZIP_B, 0.6), 58),
  ...follow(w(9, "zip", 1) ?? T.zip[0] + 4, T.zip[1] - 18, rider, [-3.5, 1.6, 4.5], 54, 18),
  shot.at(w(9, "waterfall."), P("cliff", 8.5, MOUTH.y0 + 2.4, 11), mouth, 54),
  // 10 · he reels the rope in (beside the curtain); she can't follow (on the platform)
  shot.medium(w(10, "rope"), room(1.0, 1.0, -0.6), { yaw: 0.3, dist: 5.2, h: 0.5 }),
  shot.at(w(10, "follow."), P("cliff", FRIEND_POOL[0] + 3.6, 2.4, FRIEND_POOL[2] + 5.2), P("cliff", FRIEND_POOL[0] - 0.6, 1.6, FRIEND_POOL[2] - 1.2), 54),
  // 11 · inside the room behind them, the sunrise through the water; the drone comes in; out front for the crash
  shot.at(w(11, "sit"), room(0.2, 2.55, -5.0), room(0, 0.35, 2.6), 62),
  shot.at(w(11, "sunrise,"), room(0.1, 2.45, -4.95), room(0, 0.6, 3.2), 62),
  shot.at(w(11, "her") - 5, room(2.25, 2.15, -3.2), room(-0.4, 0.85, -1.9), 62),
  shot.at(w(11, "drone"), room(2.0, 1.15, 0.5), room(-0.4, 1.05, -2.5), 56),
  shot.at(w(11, "crashes") - 4, P("cliff", 3.2, MOUTH.y0 + 2.4, 5.4), DRONE_HIT, 54),
  shot.at(w(11, "waterfall."), P("cliff", 8.0, 4.0, 13.0), mid(DRONE_HIT, DRONE_POOL, 0.8), 54),
  // 12 · the two of them in peace (from the side of the curtain), then the aerial over the cliff, the pool and the sea at sunrise
  shot.at(w(12, "watch"), room(0.5, 1.3, 0.75), room(0, 0.95, -2.5), 52),
  shot.at(FRAMES - 1, room(0.15, 1.5, 1.0), room(0, 0.95, -2.6), 56),
]);
/** fast flights the checker allows: camp → tree platform → cliff, room → platform → room */
export const SWEEPS: { f0: number; f1: number }[] = [];
export const camAt = filmCamera(CAM_KEYS);
export { PIT, CUT_TREES };
