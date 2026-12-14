// leaning_tower · LAYOUT: the clock (timing.ts), the places on one world map, the STORY CLOCK (every moving part of the
// world as a function of the frame, anchored on the words that name it), the story beats and secrets (kit/film/story.ts)
// and the camera keys (one key per thing the narration names, on that word). Everything else reads these numbers.
import { WORDS, SENT, TOTAL } from "./timing";
import { shot, tidy, filmCamera, clock } from "../../kit/film/direct";
import { storyBeats, type Secret, type Withheld } from "../../kit/film/story";
import type { CamKey } from "../../kit/camera_path";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.6;
export type V3 = [number, number, number];
/** the land stands 9 m above the sea so the 7 m cutaway pit never reaches the sea plane (it would show water) */
export const LAND = 9;
export const MAINLAND = { x: [-140, 160] as [number, number], z: [-260, 60] as [number, number] };
/** the tower stands at the back of the square; north (its HIGH side) is −x, south (the low side it leans to) is +x */
export const PLACES = { tower: [0, LAND, -20], square: [10, LAND, 0] } as const;
export type Place = keyof typeof PLACES;
export const TOWER = { r: 6, h: 42, storeys: 8 };
/** the cutaway (tower-local metres): from the north edge of the foundation to past the south one, from the tower's centre
 *  line to the front; the back wall of the hole is the section through the tower */
export const CUT = { x: [-(TOWER.r + 2), TOWER.r + 3] as [number, number], z: [0, TOWER.r + 6] as [number, number], depth: 7 };
/** the drill rigs on the north lawn (tower-local x, z); rig 0 stands on the section plane so its auger shows in the cutaway */
export const RIGS = { at: [[-(TOWER.r + 4), 0.45], [-(TOWER.r + 4.3), -3.5], [-(TOWER.r + 4.3), -7]] as [number, number][], slant: 0.635, len: 7.6 };
export const { wordOf, wordF } = clock(WORDS);
const w = wordOf;

// ── THE STORY CLOCK ─────────────────────────────────────────────────────────────────────────────────────────────────
const ramp = (F: number, a: number, b: number) => Math.min(1, Math.max(0, (F - a) / (b - a)));
const ease = (k: number) => k * k * (3 - 2 * k);
/** THE BIG EXAGGERATION (marked): the real changes are fractions of a degree; they are drawn VIS times larger so they read */
export const VIS = 4;
/** the real story of the lean, degrees toward the south (+x) */
const realTilt = (F: number) => 5.5 + 0.012 * ease(ramp(F, w(1, "further"), SENT[2]))
  - 0.05 * ease(ramp(F, w(4, "seesaw") - 8, w(4, "seesaw") + 22))
  + 0.07 * ease(ramp(F, w(7, "tips") - 3, w(7, "tips") + 12))
  - 0.5 * ease(ramp(F, w(14, "sinks") - 6, w(15, "straighter") + 6));
/** what is drawn: the exaggerated lean plus the shudders (the nudge, the lurch) */
export const tiltAt = (F: number) => { const nud = w(2, "nudge"), tip = w(7, "tips");
  const shudder = 0.35 * Math.exp(-Math.max(0, F - nud) / 9) * Math.sin(Math.max(0, F - nud) * 0.9) * (F >= nud ? 1 : 0)
    + 0.5 * Math.exp(-Math.max(0, F - tip - 10) / 8) * Math.sin(Math.max(0, F - tip - 10) * 0.8) * (F >= tip + 10 ? 1 : 0);
  return 5.5 + VIS * (realTilt(F) - 5.5) + shudder; };
/** the fence: up on "locks", down before the cutaway opens (it would stand over the pit and block the section) */
export const closedK = (F: number) => ease(ramp(F, w(3, "locks") - 2, w(3, "locks") + 8)) - ease(ramp(F, w(11, "fine") - 10, w(11, "fine") + 4));
export const leadK = (F: number) => ramp(F, w(4, "piles") - 2, w(4, "high") + 4) * (1 - ramp(F, w(15, "mud"), w(15, "later") + 20));
export const freezeK = (F: number) => ramp(F, w(6, "freeze") - 8, w(6, "freeze") + 6) * (1 - ramp(F, w(10, "walks"), w(10, "walks") + 20));
export const frostK = (F: number) => ease(ramp(F, w(6, "freeze"), w(6, "instead") + 10));
export const holeK = (F: number) => ramp(F, w(8, "grabs"), w(8, "grabs") + 30);
/** how far the augers reach: a stub above the clay until "his slanted DRILLS", then pushed in on the word (the reveal is on the word) */
export const augerK = (F: number) => 0.18 + 0.82 * ease(ramp(F, w(13, "drills") - 3, w(13, "drills") + 24));
/** the cables run up on "cables"; after the lurch the failed rig is cleared away (its anchor blocks would stand in the north-lawn shots) */
export const cableK = (F: number) => ease(ramp(F, w(6, "cables") - 10, w(6, "cables") + 10)) * (1 - ramp(F, w(8, "grabs") - 12, w(8, "grabs")));
export const rigK = (F: number, i: number) => ease(ramp(F, w(10, "drills") + i * 5, w(10, "drills") + 14 + i * 5));
export const cutK = (F: number) => ease(ramp(F, w(12, "see"), w(12, "see") + 30)) - ease(ramp(F, w(15, "later") + 10, w(15, "straighter")));
export const mudK = (F: number) => ease(ramp(F, w(13, "pull"), w(15, "later") + 10));
/** night falls on "night" and the day is back on "days" */
export const nightAt = (F: number) => ease(ramp(F, w(6, "night") - 6, w(6, "night") + 18)) - ease(ramp(F, w(7, "days") - 6, w(7, "days") + 16));

// ── MARKS (world metres) ───────────────────────────────────────────────────────────────────────────────────────────────
const T = PLACES.tower, P = (x: number, z: number, y = 0): V3 => [T[0] + x, LAND + y, T[2] + z];
export const MARK = {
  hook: P(3.5, 7.6),           // the engineer digs at the tower's foot (front lawn)
  meet: P(4.4, 11.6), mayorMeet: P(2.5, 11.9),   // just outside the new fence, by the CLOSED sign
  lead: P(-13, 7.5), mayorLead: P(-15, 10.2),
  freeze: P(-14, 5),
  low: P(12, 5.5), mayorLow: P(13.8, 7.6),
  rig: P(-12.4, 1.6), mayorNorth: P(-15.5, 8), touristNorth: P(-17, 9.2),
  square: [PLACES.square[0], LAND, PLACES.square[2]] as V3,
  pose: P(9, 19.2),
};
/** the walk on the low side: from MARK.low toward the front corner (out of frame before "drills") */
export const WALK = { f0: w(10, "walks") - 4, steps: 9, from: MARK.low, to: P(5, 11.5) };
const head = (m: V3, up = 1.3): V3 => [m[0], m[1] + up, m[2]];

// ── THE STORY BEATS (retention structure, references/storytelling.md) ─────────────────────────────────────────────────
export const STORY = storyBeats(wordOf, [
  { kind: "hook", s: 0, word: "He", note: "absurd act: digging a hole under a falling tower", visual: "shovel strikes on 'digging', the tower looms on 'tower'" },
  { kind: "context", s: 1, word: "see", note: "the rule: it leans more every year", visual: "fly back to the side view; the lean creeps" },
  { kind: "stakes", s: 2, word: "nudge", note: "thousands of tons over a crowded square", visual: "the tower shudders; tourists look up" },
  { kind: "stakes", s: 3, word: "engineer", note: "a hero we root for, a closed tower (urgency)", visual: "fence pops on 'locks'; plans handed over" },
  { kind: "attempt", s: 4, word: "piles", note: "the obvious fix: weight on the high side", visual: "ingots stack row by row" },
  { kind: "mock", s: 5, word: "ugly", note: "the town hates it", visual: "mayor sneers at the pile" },
  { kind: "rehook", s: 6, word: "freeze", note: "a cleaner fix is coming (expected: secured)", visual: "night, frost spreads, cables run up" },
  { kind: "headfake", s: 7, word: "tips", note: "the fix backfires: it lurches", visual: "the tower lurches toward the lens, dust, crowd gasps" },
  { kind: "rehook", s: 8, word: "drill", note: "new plan: dig under it?!", visual: "engineer grabs the drill, calm" },
  { kind: "mock", s: 9, word: "falling", note: "the doubter says the viewer's fear", visual: "mayor's jaw drops" },
  { kind: "headfake", s: 10, word: "past", note: "expected: prop the low side; he walks past it", visual: "follow him on the low side" },
  { kind: "rehook", s: 10, word: "drills", note: "he drills the HIGH side", visual: "whip to the north lawn as the rigs rise" },
  { kind: "question", s: 11, word: "fine", note: "the viewer's question aloud", visual: "puzzled faces, '?'" },
  { kind: "reveal", s: 12, word: "see", note: "the ground peels open: the answer is underground", visual: "cutaway opens; the camera drops to the section" },
  { kind: "mechanism", s: 13, word: "drills", note: "slanted augers pull clay from under the north edge", visual: "lumps ride up the auger" },
  { kind: "mechanism", s: 14, word: "sinks", note: "the holes close, the high side settles", visual: "pull back to the side view: it straightens" },
  { kind: "rehook", s: 15, word: "straighter", note: "it worked: then why is it still leaning?", visual: "the side view again, straighter" },
  { kind: "payoff", s: 16, word: "stops", note: "he stops on purpose; tourists hold it up again", visual: "tourist pose with the leaning tower behind (the hook's framing)" },
]);
/** the answer the camera must not give away: the slanted augers under the north edge (buried until the cutaway opens) */
export const SECRETS: Secret[] = [
  { name: "augers under the high side", at: P(-7.5, 0.5, -3.2), radius: 1.6, from: wordOf(13, "drills"), visibleFrom: wordOf(13, "drills") - 3 },   // the tip is built by the push (augerK)
  { name: "the drill rigs on the high side", at: P(RIGS.at[0][0], RIGS.at[0][1], 1.6), radius: 1.7, from: wordOf(10, "drills"), visibleFrom: wordOf(10, "drills") },
];
/** the answers the animation must not give away early */
export const WITHHELD: Withheld[] = [
  { name: "the tower straightening", shown: (F) => realTilt(F) < 5.5 - 0.06, from: wordOf(14, "sinks") - 6 },
  { name: "the cutaway", shown: (F) => cutK(F) > 0.01, from: wordOf(12, "see") },
];

// ── THE CAMERA: one key per named thing, on its word (kit/film/direct.ts rules) ──────────────────────────────────────────
const side = (f: number, back = 0): CamKey => shot.at(f, [2, LAND + 20, T[2] + 76 + back], [2, LAND + 20, T[2]], 50);
const lead = P(-(TOWER.r + 1.8), 0, 0);
/** a view of the cutaway's section: from outside the pit, high enough that its front edge never hides the bottom, the whole
 *  section (tower foot, foundation, clay, augers) in frame; x pans along it, d (≥ 20) sets how much of the width shows */
const sect = (f: number, x: number, d: number, h: number, ty = -3.2): CamKey =>
  // just past the pit's front edge (T + CUT.z[1]), low: the ray to the section's floor clears the edge, so the clay, the
  // foundation and the augers fill the frame with the tower's foot on top. d (8-15) moves it 0-1.4 m nearer or back, h tilts.
  shot.at(f, [T[0] + x, LAND + 4.2 + h * 0.2, T[2] + CUT.z[1] + 1.5 + (d - 8) * 0.2], [T[0] + x * 0.85, LAND + ty * 0.35 + 0.4, T[2]], 58);   // aimed at the clay band: foundation on top, little floor
export const CAM_KEYS: CamKey[] = tidy([
  // 0 HOOK: the engineer's face on frame 0; up the tower on "tower"; the shovel on "digging"; crane up on "under"
  shot.closeUp(0, head(MARK.hook), { yaw: 0.25 }),
  shot.at(w(0, "tower"), [MARK.hook[0] + 1.2, LAND + 0.5, MARK.hook[2] + 4.2], [MARK.hook[0] - 1.5, LAND + 9, MARK.hook[2] - 6], 60),
  shot.medium(w(0, "digging"), head(MARK.hook, 0.7), { yaw: 0.45, dist: 3.4 }),
  shot.at(w(0, "under"), [MARK.hook[0] + 6, LAND + 8, MARK.hook[2] + 9], [MARK.hook[0] - 1, LAND + 2, MARK.hook[2] - 4], 56),
  // 1 "You see," → fly back to the side view of the whole tower (the lean reads left→right)
  shot.at(w(1, "see"), [MARK.hook[0] + 8, LAND + 12, MARK.hook[2] + 15], [MARK.hook[0] - 1, LAND + 6, MARK.hook[2] - 6], 56),   // the crane keeps rising
  side(w(1, "year") - 4), side(w(1, "year") + 8, -4),
  // 2 STAKES: from beside the top down the lean onto the square, then low among the tourists on "square"
  shot.at(w(2, "nudge"), [T[0] + 13, LAND + 44, T[2] + 4], [T[0] + 7, LAND + 30, T[2]], 58),
  shot.at(w(2, "stone"), [T[0] + 12, LAND + 30, T[2] + 22], [PLACES.square[0], LAND + 1, PLACES.square[2]], 58),
  shot.at(w(2, "square"), [PLACES.square[0] + 3, LAND + 1.6, PLACES.square[2] + 9], [T[0] + 4, LAND + 14, T[2]], 62),
  // 3 the fence and the CLOSED sign on "locks"; the mayor hands the job to the engineer
  shot.at(w(3, "locks"), [T[0] + 3, LAND + 3.2, T[2] + 21], [T[0], LAND + 1.5, T[2] + TOWER.r + 3], 54),
  // a two-shot from the square side: both of them, the CLOSED sign behind
  shot.at(w(3, "engineer"), [(MARK.meet[0] + MARK.mayorMeet[0]) / 2 + 1.2, LAND + 1.8, MARK.meet[2] + 5.6], [(MARK.meet[0] + MARK.mayorMeet[0]) / 2, LAND + 1.3, MARK.meet[2]], 54),
  // 4 ATTEMPT: the north lawn, the ingots stacking; rise to see the lean ease back on "seesaw"
  shot.at(w(4, "piles"), [lead[0] - 6, LAND + 4, lead[2] + 15], [lead[0] - 1, LAND + 1.6, lead[2] + 2], 54),
  shot.at(w(4, "lead"), [lead[0] - 8, LAND + 4.5, lead[2] + 12], [lead[0], LAND + 1.6, lead[2]], 54),
  shot.at(w(4, "seesaw"), [T[0] - 30, LAND + 16, T[2] + 40], [T[0] + 1, LAND + 16, T[2]], 52),
  // 5 MOCK: the mayor sneers at the pile
  shot.at(w(5, "town"), [(lead[0] + MARK.mayorLead[0]) / 2 - 3, LAND + 2.6, lead[2] + 9], [(lead[0] + MARK.mayorLead[0]) / 2, LAND + 1.2, lead[2]], 54),   // the pile and the mayor
  shot.closeUp(w(5, "ugly"), head(MARK.mayorLead), { yaw: 0.6 }),
  // 6 night: crane over the frost on "freeze", wide on "cables"
  shot.crane(w(6, "freeze"), P(-(TOWER.r + 3.5), 0, 0), { yaw: -0.5, dist: 9, h: 9 }),
  shot.at(w(6, "cables"), [T[0] - 36, LAND + 9, T[2] + 22], [T[0] - 9, LAND + 7, T[2]], 56),
  // 7 HEAD FAKE: low on the south side as it lurches toward the lens; the crowd gasps
  shot.at(w(7, "tips"), [T[0] + 22, LAND + 1.4, T[2] + 12], [T[0] + 5, LAND + 20, T[2]], 62),
  shot.at(w(7, "year"), [PLACES.square[0] + 2, LAND + 2.2, PLACES.square[2] + 7], [PLACES.square[0] - 1, LAND + 1.4, PLACES.square[2] - 2], 54),
  // 8 RE-HOOK: the engineer grabs the drill (on the low side); push in on "dig"
  shot.medium(w(8, "drill"), head(MARK.low, 0.6), { yaw: 0.5, dist: 3.8 }),
  shot.closeUp(w(8, "dig"), head(MARK.low), { yaw: 0.4 }),
  // 9 MOCK: the mayor
  shot.closeUp(w(9, "falling"), head(MARK.mayorLow), { yaw: 0.2 }),
  // 10 HEAD FAKE 2: follow him past the low side… then whip to the north lawn as the rigs rise on "drills"
  shot.medium(w(10, "walks"), head(MARK.low, 0.6), { yaw: 0.9, dist: 5 }),
  shot.at(w(10, "past"), [T[0] + 14, LAND + 2.4, T[2] + 16], [T[0] + 8, LAND + 1.2, T[2] + 8], 56),
  shot.at(w(10, "drills"), [T[0] - 22, LAND + 4, T[2] + 13], [T[0] - 11, LAND + 1.6, T[2] - 1], 56),
  shot.at(w(10, "high"), [T[0] - 21, LAND + 3.4, T[2] + 10], [T[0] - 11, LAND + 1.6, T[2] - 1], 54),
  // 11 QUESTION: the puzzled mayor
  shot.closeUp(w(11, "why"), head(MARK.mayorNorth), { yaw: 0.5 }), shot.closeUp(w(11, "fine"), head(MARK.mayorNorth), { yaw: 0.42 }),
  // 12 REVEAL: the ground peels open; drop to the section; the squashed clay under the low side
  shot.at(w(12, "see"), [T[0] + 1, LAND + 5, T[2] + 22], [T[0], LAND - 1, T[2]], 56),
  sect(w(12, "clay"), 0, 15, 0.5),
  sect(w(12, "squashed"), 4, 11, -1.2, -4),
  // 13 MECHANISM: the north half, the augers and the clay riding up
  sect(w(13, "drills"), -5, 11, -0.8, -3.4),
  sect(w(13, "bucket"), -6.5, 8.5, -1.2, -3),
  // 14 the holes close; pull back to the side view as it straightens
  sect(w(14, "caves"), -5.5, 8, -2, -4),
  shot.at(w(14, "sinks"), [T[0] - 2, LAND + 8, T[2] + 34], [T[0], LAND + 10, T[2]], 54),   // pulling back as it straightens
  side(w(14, "trimming"), 10), side(w(15, "straighter"), 0),
  // 15 crane up for "centuries"
  side(w(15, "centuries"), -12),   // a slow push in on the whole tower, safe
  // 16 PAYOFF: he stops the rig; the tourists are back; the pose with the leaning tower behind; rise on "up"
  // a wide-ish two-shot on "stops": him at the rig, the straightened (still leaning) tower behind; a short flight from the side view
  shot.at(w(16, "stops"), [MARK.rig[0] + 5, LAND + 4.5, MARK.rig[2] + 17], [MARK.rig[0] + 2, LAND + 3, MARK.rig[2]], 54),
  shot.medium(w(16, "purpose"), head(MARK.rig, 0.6), { yaw: 0.7, dist: 4.4 }),
  shot.at(w(16, "tourists"), [MARK.pose[0] + 5, LAND + 3, MARK.pose[2] + 12], [MARK.pose[0] - 2, LAND + 3, MARK.pose[2] - 6], 56),
  // the payoff framing: the tourist big in the lower half, the leaning tower filling the top, her hands "on" it (the hook's
  // composition: a character to camera with the tower behind); a slow push in to the last word, no pull-back
  shot.at(w(16, "holding"), [MARK.pose[0] + 0.9, LAND + 0.8, MARK.pose[2] + 3.9], [MARK.pose[0] - 1.1, LAND + 7.2, MARK.pose[2] - 10], 60),
  shot.at(FRAMES - 1, [MARK.pose[0] + 0.7, LAND + 0.85, MARK.pose[2] + 3.4], [MARK.pose[0] - 1.1, LAND + 7.6, MARK.pose[2] - 10], 58),
]);
/** fast moves the checker allows: the whip to the north lawn (sentence 10) and the dive to the tower's top (2) */
export const SWEEPS: { f0: number; f1: number }[] = [
  { f0: w(10, "past"), f1: w(10, "drills") },
  { f0: w(1, "year"), f1: w(2, "nudge") },
  { f0: w(2, "stone"), f1: w(2, "square") },
];
export const camAt = filmCamera(CAM_KEYS, FPS);
export const walkAt = (F: number): V3 => { const k = Math.min(1, Math.max(0, (F - WALK.f0) / (WALK.steps * 10.6))), a = WALK.from, b = WALK.to;
  return [a[0] + (b[0] - a[0]) * k, LAND, a[2] + (b[2] - a[2]) * k]; };

