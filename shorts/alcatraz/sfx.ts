// Alcatraz short · SOUND EFFECTS: what is heard and when, computed from the SAME frame numbers as the animation (sets.ts,
// acting.ts, the camera keys), so a sound can never drift off its action. Rendered with earshot by audio/sfx_earshot.py:
//   npx tsx scripts/export_cues.ts alcatraz && .venv312/bin/python audio/sfx_earshot.py --cues shorts/alcatraz/sfx_cues.json --voice public/alcatraz/voice_en.wav --out out/alcatraz/alcatraz_mix.wav
// Levels (db) are against the voice: hits -8..-12, actions -13..-17, steps -17..-20, whooshes -18..-22, beds -24..-30.
import { wordOf, SENT, FRAMES, CAM_KEYS, SWIM, FPS } from "./layout";

export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number;
  fade_in?: number; fade_out?: number; max?: number; energy?: number; size?: number; note?: string };
const s = (f: number) => f / FPS;
/** the camera's travel from key a to key b, for whooshes sized to the move */
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, kind = "whoosh/soft", db = -20, note = "camera move"): Cue => ({ f, sound: kind, dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });

const kick = wordOf(1, "kicks"), fall = kick + 4 + 14;                         // sets.ts: hinge ramp(kick+4, kick+18), quadratic: lands at the end
const cut = wordOf(4, "bars") + 2, steelOn = wordOf(5, "so") - 3, dig = wordOf(6, "digs");
const blockF0 = SENT[7] - 3, throughF0 = SENT[8] - 3, rushF0 = SENT[10] - 3, galleryF0 = SENT[11] - 3, gasF0 = SENT[14] - 3, wallF0 = SENT[15] - 3;
const raise = wordOf(13, "knife");

export const SFX: Cue[] = [
  // ---- the shed (afternoon, a breeze in the trees, a bird) ----
  { f: 0, sound: "lock/latch", db: -11, note: "frame 0 lands with a sound: the padlock" },
  { f: 0, sound: "wind/trees", dur: s(470), db: -27, fade_in: 0.3, fade_out: 2.5, note: "land ambience until we go inside the block" },
  { f: 40, sound: "chirp/robin", db: -24, pan: -0.4 }, { f: 190, sound: "chirp/robin", seed: 1, db: -25, pan: 0.5 },
  { f: wordOf(0, "lock"), sound: "lock/key", db: -14, note: "\"lock\"" },
  { f: kick - 8, sound: "whoosh/fast", dur: 0.4, db: -17, note: "the leg winds up and kicks" },
  { f: kick + 1, sound: "hit/wood", db: -10, note: "foot hits the wall" },
  { f: fall, sound: "slam/title", db: -7, note: "the wall slaps flat on the ground" },
  { f: fall, sound: "hit/wood", seed: 2, db: -12, rate: 0.8 },
  { f: fall + 5, sound: "tock/wood", db: -18, note: "the bounce" },
  // ---- the stone cell ----
  whoosh(132, "whoosh/soft", -21),
  { f: wordOf(2, "stone"), sound: "break/rock", db: -15, rate: 0.85, note: "\"stone\"" },
  { f: wordOf(2, "bars"), sound: "gate/metal", db: -13, max: 1.2, note: "\"iron bars\"" },
  { f: SENT[4] - 3 + 6, sound: "saw/wood", dur: s(cut - SENT[4] - 3), rate: 1.35, db: -15, note: "the smuggled blade on an iron bar (pitched up: metal)" },
  { f: cut + 10, sound: "hit/metal", db: -10, note: "the cut bar drops on the stone floor" },
  { f: cut + 14, sound: "chain/rattle", db: -19, max: 0.6 },
  { f: steelOn, sound: "gate/metal", seed: 1, db: -9, rate: 0.8, note: "the steel bars slam in" },
  { f: wordOf(5, "steel"), sound: "shine/blade", db: -16, note: "\"super hard steel\": a gleam" },
  { f: dig - 22, sound: "step/stone", events: 2, dur: 0.75, db: -19, note: "two steps to the back wall" },
  { f: dig + 2, sound: "land/dirt", events: 6, dur: s(48), db: -15, note: "scraping through the wall with a spoon" },
  { f: dig + 4, sound: "break/rock", seed: 1, db: -18, rate: 1.2 },
  // ---- the cell block ----
  whoosh(wordOf(7, "build") + 2, "whoosh/long", -19, "rise out of the cell and over to the hall"),
  { f: blockF0 + 10, sound: "room_tone/quiet", dur: s(throughF0 + 85 - blockF0), db: -30, fade_in: 1, fade_out: 1, note: "inside the hall" },
  { f: blockF0 + 2, sound: "step/stone", events: 10, dur: s(106), db: -20, seed: 1, note: "the guard's 10 steps (stepWalk: ~10.6 f a step)" },
  { f: wordOf(7, "hall"), sound: "door/close", db: -22, pan: 0.6, note: "a far door echoes in the huge hall" },
  { f: wordOf(7, "touches") , sound: "keys/jingle", db: -21, pan: -0.3, note: "the walking guard's keys" },
  { f: throughF0 + 3, sound: "break/rock", seed: 2, db: -12, note: "he bursts out of the wall" },
  { f: throughF0 + 6, sound: "pop/soft", db: -18 },
  { f: wordOf(8, "still") + 2, sound: "hurt/thud", db: -17, note: "the neighbour's shock" },
  // ---- the yard: the rush ----
  whoosh(rushF0 + 6, "whoosh/fast", -18, "whip out to the yard"),
  { f: rushF0 + 2, sound: "step/gravel", events: 14, dur: s(75), db: -15, note: "six runners" },
  { f: rushF0 + 20, sound: "crowd/cheer", dur: 2.6, db: -15, fade_out: 0.6, note: "the charge" },
  { f: rushF0 + 30, sound: "hurt/thud", seed: 1, db: -16, note: "the guard flinches" },
  // ---- the gun gallery ----
  whoosh(SENT[11] - 3 + 6, "whoosh/soft", -19, "back into the hall, up over the cells"),
  { f: galleryF0 + 10, sound: "step/metal", events: 6, dur: s(64), db: -18, note: "guard on the steel catwalk" },
  { f: wordOf(11, "cage"), sound: "gate/metal", seed: 2, db: -15, rate: 1.1, max: 1.0, note: "\"steel cage\"" },
  { f: wordOf(11, "rifles"), sound: "gun/reload", db: -11, note: "\"with rifles\"" },
  // ---- the mess hall ----
  whoosh(wordOf(12, "gun") + 8, "whoosh/soft", -20, "out and into the mess hall"),
  { f: SENT[13], sound: "cafe/busy", dur: s(gasF0 - SENT[13] + 140), db: -26, fade_in: 0.6, fade_out: 1.2, note: "dinner murmur" },
  { f: SENT[13] + 6, sound: "cutlery/plate", db: -18 },
  ...[0, 1, 2, 3, 4, 5].map((i): Cue => ({ f: raise - 4 + 2 * i, sound: "swing/blade", seed: i, db: -18 - i, pan: -0.5 + 0.2 * i, note: "knives come up one after another" })),
  { f: raise + 6, sound: "shine/blade", seed: 1, db: -15 },
  { f: wordOf(14, "gas"), sound: "riser/dark", dur: 1.6, db: -20, note: "\"tear gas\": a low threat" },
  { f: wordOf(14, "ceiling"), sound: "spray_can/spray", dur: 0.6, db: -22, pan: 0.3 },
  ...Array.from({ length: 6 }, (_, i): Cue => ({ f: gasF0 + 24 * i + 10, sound: "cutlery/plate", seed: i + 1, max: 0.35, rate: 1.25, db: -19, pan: 0.35, note: "a spoon counted" })),
  // ---- the wall ----
  whoosh(wordOf(15, "but") + 2, "whoosh/fast", -18, "whip out to the yard wall"),
  { f: wallF0 + 4, sound: "step/stone", events: 9, dur: s(95), db: -17, seed: 2, note: "running along the wall top" },
  { f: wordOf(15, "runs"), sound: "whoosh/pass", db: -17 },
  // ---- the bay ----
  { f: wordOf(16, "move"), sound: "wind/gale", dur: s(90), db: -18, fade_in: 0.5, fade_out: 1.2, note: "the flight over the bay" },
  { f: wordOf(16, "rock") - 10, sound: "waves/rocks", dur: s(FRAMES - wordOf(16, "rock")) + 0.5, db: -23, fade_in: 1.5, fade_out: 2, note: "sea bed to the end" },
  { f: wordOf(16, "freezing"), sound: "wind/mountain", dur: 2.2, db: -21, fade_out: 0.8, note: "\"freezing\"" },
  { f: wordOf(17, "boats"), sound: "ship_horn/blast", db: -21, max: 1.6, fade_out: 0.4, note: "\"boats\", far off" },
  // ---- the swimmer ----
  { f: SWIM.f0 + 4, sound: "splash/small", db: -14, note: "he hits the water" },
  { f: SWIM.f0 + 10, sound: "splash/small", events: 8, dur: s(SWIM.f1 - SWIM.f0 - 20), seed: 1, db: -17, note: "arm strokes (~20 f each)" },
  { f: wordOf(19, "dragged"), sound: "underwater/deep", dur: 1.8, db: -18, fade_out: 0.6, note: "dragged out" },
  { f: wordOf(19, "sea"), sound: "downlifter/sub_sink", db: -20 },
  // ---- night: detectors, searchlight, city ----
  whoosh(wordOf(19, "sea") + 4, "whoosh/long", -20, "rise over the island as night falls"),
  { f: wordOf(20, "metal"), sound: "countdown/beep", db: -19, note: "\"metal detectors\"" },
  { f: wordOf(20, "searchlight") - 2, sound: "switch/industrial", db: -13, note: "the searchlight comes on" },
  { f: wordOf(20, "searchlight"), sound: "space_hum/ship", dur: 3.2, db: -25, fade_in: 0.3, fade_out: 1, note: "its hum while it sweeps" },
  { f: wordOf(20, "city") - 6, sound: "city/distant", dur: 3.5, db: -25, fade_in: 0.6, fade_out: 1 },
  { f: wordOf(19, "dragged") + 40, sound: "night/crickets", dur: s(FRAMES - wordOf(19, "dragged") - 40), db: -29, fade_in: 2, fade_out: 1.5 },
  // ---- the payoff ----
  { f: wordOf(21, "congratulations"), sound: "success/rise", db: -16 },
  { f: wordOf(21, "alcatraz"), sound: "boom/deep", db: -10, note: "\"Alcatraz\": the title hit" },
];
