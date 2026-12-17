// rickenbacker · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. Find sounds: `earshot sounds --search WORDS`.
//   npx tsx scripts/export_cues.ts rickenbacker && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/rickenbacker/sfx_cues.json --voice public/rickenbacker/voice_en.wav --out out/rickenbacker/rickenbacker_mix.wav
//   emotion vocals (kit/sound): npx tsx scripts/emotion_cues.ts rickenbacker, then add --vox shorts/rickenbacker/vox_cues.json to the line above
import { wordOf, FRAMES, FPS, CAM_KEYS, SENT, EV, EVB, EVD, EVE, FLARES, ENEMY_HIT } from "./layout";

/** rate: playback speed ratio (1.2 = higher and faster) · pitch: a NOTE in Hz (e.g. 440), not a ratio */
export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
/** a whoosh sized to the camera move that starts at f */
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });

const S = (a: number, b: number) => ({ f: a, dur: s(b - a) });
/** THE CUE SHEET: every effect on the frame its action happens (the same numbers the sets and the acting use) */
const RAW: Cue[] = [
  { f: 0, sound: "splash/small", db: -14, note: "frame 0: the rafts slap the water" },
  // ambience beds per place (cross-fading), very low under the voice
  { ...S(0, SENT[2]), sound: "waves/rocks", db: -27, fade_in: 0.2, fade_out: 1, note: "open sea (hook)" },
  { ...S(SENT[2] - 10, EVD.swapped), sound: "crowd/cheer", db: -26, fade_in: 0.6, fade_out: 0.8, note: "the grandstand" },
  { ...S(SENT[2] + 20, EVD.swapped), sound: "motorboat/run", db: -22, rate: 1.5, fade_in: 0.3, fade_out: 0.6, note: "race engines" },
  { ...S(EVD.swapped - 20, SENT[8]), sound: "wind/open", db: -26, fade_in: 0.5, fade_out: 0.6, note: "the sky over the strip" },
  { ...S(EVD.swapped - 20, SENT[8] - 20), sound: "space_hum/ship", db: -24, rate: 1.4, fade_in: 0.5, fade_out: 0.6, note: "biplane engines drone" },
  { ...S(SENT[8], SENT[9]), sound: "fire/large", db: -22, fade_in: 0.6, fade_out: 0.5, note: "the burning wreck" },
  { ...S(SENT[8], SENT[9]), sound: "jungle/night", db: -28, fade_in: 0.6, fade_out: 0.5 },
  { ...S(SENT[9] - 10, SENT[12] - 10), sound: "room_tone/quiet", db: -30, fade_in: 0.3, fade_out: 0.4, note: "hospital room" },
  { ...S(SENT[9] - 4, EVD.hit), sound: "crackle/vinyl", db: -24, note: "the radio" },
  { ...S(SENT[12] - 10, EVB.rollB), sound: "wind/open", db: -26, fade_in: 0.5, fade_out: 0.5, note: "Hickam" },
  { ...S(SENT[12] - 10, EVB.rollB), sound: "forest/morning", db: -30, fade_in: 0.5, fade_out: 0.5 },
  { ...S(EVB.rollA - 20, EVB.stopA + 20), sound: "space_hum/ship", db: -19, rate: 1.2, fade_in: 0.4, fade_out: 0.6, note: "the first bomber's engines" },
  { ...S(EVB.boardB, EVB.going), sound: "space_hum/ship", db: -18, rate: 1.1, fade_in: 0.8, fade_out: 0.4, note: "the second bomber's engines, then they die" },
  { ...S(EVB.going, SENT[93]), sound: "waves/rocks", db: -25, fade_in: 1.0, fade_out: 1.0, note: "the sea, from the ditching to the home front" },
  { ...S(SENT[93] + 30, SENT[97] - 10), sound: "room_tone/quiet", db: -29, fade_in: 0.4, fade_out: 0.4, note: "Adelaide's room" },
  { ...S(SENT[97] - 20, EVE.samoa), sound: "waves/rocks", db: -25, fade_in: 1.0, fade_out: 0.8 },
  { ...S(SENT[41], EV.night1[1]), sound: "wind/mountain", db: -26, fade_in: 1, fade_out: 1, note: "the freezing night" },
  { ...S(EV.storm[0], EV.storm[1]), sound: "rain/street", db: -18, fade_in: 0.8, fade_out: 1.2, note: "the storm" },
  { ...S(EV.storm[0], EV.storm[1]), sound: "wind/gale", db: -24, fade_in: 1, fade_out: 1 },
  { ...S(EVE.sand - 60, EVE.missionary + 30), sound: "waves/sand", db: -22, fade_in: 0.6, fade_out: 0.6, note: "the beach" },
  { ...S(SENT[115], EVE.samoa), sound: "night/crickets", db: -32, fade_in: 1, fade_out: 0.5 },
  { ...S(EVE.samoa - 10, EVE.plane - 20), sound: "room_tone/quiet", db: -29, fade_in: 0.4, fade_out: 0.5, note: "the Navy hospital" },
  { ...S(EVE.plane - 20, FRAMES), sound: "wind/open", db: -27, fade_in: 0.8, fade_out: 1.5, note: "the apron" },
  { ...S(EVE.plane - 20, FRAMES), sound: "bed/warm", db: -30, fade_in: 1.5, fade_out: 2, note: "a soft music bed under the ending" },
  // 1-11 the memories
  { f: EVD.driver - 6, sound: "tyres/screech", db: -16, note: "the car into the bend" },
  { f: EVD.fast, sound: "crowd/cheer", db: -18 },
  { f: EVD.swapped, sound: "pass/jet", db: -18, note: "the biplane takes off" },
  ...ENEMY_HIT.map((h, i) => ({ f: h - 10, sound: "gunshot/rifle", db: -17, seed: i, events: 3, dur: 0.5, note: "his guns" })),
  ...ENEMY_HIT.map((h, i) => ({ f: h, sound: "boom/wide", db: -18, seed: i, note: "the hit" })),
  { f: EVD.aces - 20, sound: "whoosh/deep", db: -17, note: "the loop" },
  { f: EVD.dying - 10, sound: "pass/jet", db: -15, note: "the low pass" },
  { f: EVD.crashed, sound: "fire/whoosh", db: -16, note: "the wreck flares" },
  { f: EVD.dying2 - 2, sound: "sting/reveal", db: -15, note: "'dying'" },
  { f: EVD.threw, sound: "whoosh/fast", db: -14 },
  { f: EVD.hit, sound: "glass/break", db: -10, note: "the jug smashes the radio" },
  { f: EVD.hit + 2, sound: "splash/small", db: -14 },
  { f: EVD.well, sound: "success/rise", db: -17, note: "'Then he got well.'" },
  // 12-23 Hickam and the flight
  { f: EVB.msg, sound: "paper/page", db: -18, note: "the envelope" },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: EVB.climbs + 10 + i * 14, sound: "step/stone", db: -22, seed: i })),
  { f: EVB.octant, sound: "shine/blade", db: -17, note: "the brass octant glints" },
  { f: EVB.breaks, sound: "tyres/screech", db: -11, note: "the brake locks" },
  { f: EVB.breaks + 12, sound: "hit/metal", db: -16 },
  { f: EVB.jolt, sound: "hurt/thud", db: -16, note: "the jolt" },
  { f: EVB.rollB + 40, sound: "pass/jet", db: -14, note: "take-off" },
  { f: EVB.going - 10, sound: "riser/dark", db: -16, note: "going in" },
  { f: EVB.slams, sound: "splash/big", db: -8, note: "the ditching" },
  { f: EVB.slams, sound: "boom/deep", db: -12 },
  { f: EVB.sinkFrom, sound: "bubble/rise", db: -18 },
  { f: wordOf(28, "under"), sound: "downlifter/sub_sink", db: -15, note: "the tail goes under" },
  // 24-92 the rafts
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ f: EV.aboard + i * 9 + 18, sound: "splash/small", db: -20, seed: i, note: "climbing aboard" })),
  { f: wordOf(35, "slices"), sound: "saw/wood", db: -24, rate: 2, dur: 0.6, note: "the knife" },
  { f: EV.tie, sound: "chain/rattle", db: -24, rate: 0.6, note: "the rope pulls tight" },
  { f: EV.bump1, sound: "hit/drop", db: -12, note: "the shark bumps" }, { f: EV.bump2, sound: "hit/drop", db: -11 },
  { f: EV.plane[0], sound: "pass/jet", db: -28, rate: 0.7, note: "a far engine" },
  ...FLARES.map((f, i) => ({ f, sound: "shot/pistol", db: i < 2 ? -13 : -19, seed: i, note: "a flare" })),
  { f: wordOf(52, "empty"), sound: "gun/reload", db: -16, note: "click: empty" },
  { f: EV.red, sound: "punch/body", db: -20, note: "the anger lands" },
  { f: EV.bible, sound: "paper/page", db: -20 },
  { f: EV.gullLand - 30, sound: "wings/flap", db: -16, note: "the gull" }, { f: EV.gullLand, sound: "thump/soft", db: -16 },
  { f: EV.grab, sound: "whoosh/fast", db: -13 }, { f: EV.grab + 2, sound: "wings/flap", db: -14 },
  { f: EV.fish1, sound: "splash/small", db: -14 }, { f: EV.fish2, sound: "splash/small", db: -14, seed: 2 },
  { f: EV.rain - 10, sound: "thunder/crack", db: -12, note: "the sky opens" },
  { f: EV.flip, sound: "splash/big", db: -10, note: "the raft flips" },
  { f: EV.kit, sound: "bubble/rise", db: -16 },
  { f: EV.lower + 30, sound: "water/plop", db: -18, note: "Kaczmarczyk to the sea" },
  { f: EV.loose, sound: "saw/wood", db: -22, rate: 1.6, dur: 0.5, note: "the rope cut" },
  // 93-96 home
  { f: EVE.paper - 10, sound: "paper/page", db: -16 }, { f: EVE.time - 6, sound: "tock/wood", db: -20, events: 4, dur: 1.2, note: "the clock" },
  { f: EVE.convinces - 30, sound: "phone/ring", db: -20, rate: 0.8 },
  // 107-118 island and rescue
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: EVE.paddle + i * 24, sound: "splash/small", db: -22, seed: i + 5, note: "paddle" })),
  { f: EVE.sand, sound: "land/dirt", db: -16, note: "the raft grounds" },
  { f: EVE.patrol - 20, sound: "pass/jet", db: -16, note: "the patrol plane" },
  { f: EVE.lands - 60, sound: "space_hum/ship", db: -18, rate: 1.3, dur: 3, fade_out: 0.5, note: "the floatplane comes in" },
  { f: EVE.lands, sound: "splash/big", db: -12, note: "touchdown" },
  { ...S(EVE.drives - 10, EVE.boat + 10), sound: "motorboat/run", db: -16, rate: 0.8, fade_in: 0.4, fade_out: 0.8, note: "taxiing like a speedboat" },
  { f: EVE.boat - 10, sound: "ship_horn/blast", db: -20, note: "the patrol boat" },
  // 119-133 the end
  { f: EVE.seagull - 4, sound: "chirp/robin", db: -24, rate: 0.7, note: "the gull on the sill" },
  { f: wordOf(127, "angry"), sound: "punch/body", db: -22 },
  { f: EVE.seven, sound: "sting/soft", db: -16 },
  { f: EVE.hand, sound: "paper/page", db: -16, note: "the envelope changes hands" },
  { f: EVE.book, sound: "page/turn", db: -17 },
  { f: EVE.subscribe, sound: "success/rise", db: -19 },
  // whooshes sized to the big camera flights
  ...[SENT[2], EVD.medal + 20, EVD.atlanta + 10, EVD.well + 18, wordOf(14, "Island"), EVB.rollB + 10, wordOf(29, "alone"), wordOf(32, "Earth"), wordOf(67, "land"), SENT[93] + 10, EVE.convinces + 40, EVE.boat + 10, EVE.stubborn + 6, EVE.searching + 6, EVE.message + 30].map((f) => whoosh(f, -21)),
];
/** earshot makes at most 120 s in one sound: long beds become 100 s pieces that overlap by 1.5 s (each fades in and out) */
export const SFX: Cue[] = RAW.flatMap((c) => { if (!c.dur || c.dur <= 110) return [c]; const out: Cue[] = [], n = Math.ceil(c.dur / 100);
  for (let i = 0; i < n; i++) { const a = i * 100, len = Math.min(101.5, c.dur - a); out.push({ ...c, f: c.f + Math.round(a * FPS), dur: len, seed: (c.seed ?? 0) + i, fade_in: i ? 1.5 : c.fade_in, fade_out: i < n - 1 ? 1.5 : c.fade_out }); }
  return out; });
void wordOf;
