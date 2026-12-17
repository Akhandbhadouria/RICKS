// beach_hideout · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. Find sounds: `earshot sounds --search WORDS`.
//   npx tsx scripts/export_cues.ts beach_hideout && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/beach_hideout/sfx_cues.json --voice public/beach_hideout/voice_en.wav --out out/beach_hideout/beach_hideout_mix.wav
//   emotion vocals (kit/sound): npx tsx scripts/emotion_cues.ts beach_hideout, then add --vox shorts/beach_hideout/vox_cues.json to the line above
import { wordOf, SENT, FRAMES, FPS, CAM_KEYS, GULL, VAULT } from "./layout";

/** rate: playback speed ratio (1.2 = higher and faster) · pitch: a NOTE in Hz (e.g. 440), not a ratio */
export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
/** a whoosh sized to the camera move that starts at f */
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });

export const SFX: Cue[] = [
  { f: 0, sound: "waves/sand", dur: s(FRAMES), db: -26, fade_in: 0.1, fade_out: 2, note: "the surf, all film (frame 0 lands on it)" },
  { f: 0, sound: "pop/soft", db: -16, note: "frame 0" },
  { f: wordOf(0, "comes") - 2, sound: "pop/pluck", db: -14, note: "she pops in with her selfie stick" },
  { f: wordOf(1, "drone"), sound: "splash/small", db: -18, note: "the drone in the waterfall (memory)" },
  { f: wordOf(1, "selfie"), sound: "camera/shutter", db: -16 },
  { f: wordOf(2, "sunset"), sound: "shine/sweep", db: -20 },
  whoosh(SENT[3] - 10, -20),
  { f: wordOf(3, "build"), sound: "thump/soft", events: 6, dur: 2.2, db: -14, note: "patting sand walls" },
  { f: wordOf(3, "heads"), sound: "sting/soft", db: -18 },
  { f: wordOf(4, "through") - 1, sound: "break/rock", rate: 0.8, db: -12, note: "the wall bursts" },
  { f: wordOf(4, "sits"), sound: "thump/soft", db: -14 },
  { f: wordOf(5, "dig"), sound: "thump/soft", events: 3, dur: 1.4, db: -15 },
  { f: wordOf(5, "seawater") - 4, sound: "water/pour", dur: 1.6, db: -14 },
  { f: VAULT.f0, sound: "whoosh/soft", dur: 0.9, db: -15, note: "the pole vault" },
  { f: VAULT.f1 - 2, sound: "thump/soft", db: -12, note: "she lands" },
  whoosh(SENT[7] - 30, -19, "flight to the dune"),
  { f: wordOf(7, "tunnel"), sound: "thump/soft", events: 4, dur: 1.6, db: -15 },
  { f: wordOf(7, "cave"), sound: "match/strike", db: -18, note: "the lantern" },
  { f: wordOf(8, "sits"), sound: "thump/soft", db: -15 },
  { f: wordOf(8, "caves") - 2, sound: "break/rock", rate: 0.7, db: -10, note: "the roof caves in" },
  { f: wordOf(9, "date"), sound: "camera/shutter", db: -17 },
  { f: wordOf(10, "lose"), sound: "sting/soft", db: -19 },
  whoosh(wordOf(10, "good"), -19, "flight to the waterline"),
  { f: wordOf(11, "lash"), sound: "hit/wood", events: 3, dur: 1.0, db: -14, note: "logs knock together" },
  { f: wordOf(11, "paddle"), sound: "splash/small", events: 4, dur: 2.4, db: -17, note: "paddle strokes" },
  { f: wordOf(11, "waves"), sound: "splash/plunge", db: -16 },
  { f: wordOf(12, "flamingo") - 2, sound: "cork/pop", db: -13, note: "the inflatable" },
  { f: wordOf(12, "filming"), sound: "camera/shutter", db: -18 },
  { f: wordOf(13, "tide"), sound: "shine/glint", db: -18 },
  whoosh(SENT[14] - 10, -19, "up over the beach"),
  { f: wordOf(14, "swallows"), sound: "waves/rocks", dur: 2.6, db: -18, fade_in: 0.4, fade_out: 0.8 },
  { f: wordOf(14, "spot"), sound: "shine/glint", db: -18, note: "the spot it can't reach" },
  { f: wordOf(15, "paddle"), sound: "splash/small", events: 3, dur: 1.6, db: -17, note: "paddle strokes to the tower" },
  { f: wordOf(15, "sandbar"), sound: "thump/soft", db: -15, note: "the raft grounds" },
  { f: wordOf(15, "pull"), sound: "door/creak", rate: 1.2, db: -17, note: "the ladder swings up" },
  { f: wordOf(15, "up") + 10, sound: "hit/wood", db: -14 },
  { f: wordOf(16, "tide"), sound: "waves/sand", dur: 3.5, db: -16, fade_in: 0.5, fade_out: 1 },
  { f: wordOf(16, "water"), sound: "splash/big", db: -14 },
  whoosh(SENT[17] - 12, -19, "to the shore"),
  { f: GULL.f0, sound: "chirp/robin", rate: 0.6, dur: 1.2, db: -16 },
  { f: GULL.hit, sound: "pop/pluck", db: -12, note: "the phone snatched" },
  { f: GULL.hit + 12, sound: "chirp/robin", rate: 0.65, dur: 1.2, db: -15 },
  whoosh(SENT[18] - 12, -20, "to the tower"),
  { f: wordOf(18, "sun"), sound: "sting/reveal", db: -16 },
  whoosh(FRAMES - 60, -21, "the aerial pull-back"),
];
