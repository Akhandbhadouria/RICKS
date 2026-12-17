// croc_swamp · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) are against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 must land with a sound. Find sounds: `earshot sounds --search WORDS`.
//   npx tsx scripts/export_cues.ts croc_swamp && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/croc_swamp/sfx_cues.json --voice public/croc_swamp/voice_en.wav --out out/croc_swamp/croc_swamp_mix.wav
//   emotion vocals (kit/sound): npx tsx scripts/emotion_cues.ts croc_swamp, then add --vox shorts/croc_swamp/vox_cues.json to the line above
import { FRAMES, FPS, CAM_KEYS, wordOf as W, SENT, LAUGH } from "./layout";
import { AB, ATT0 } from "./attack";

/** rate: playback speed ratio (1.2 = higher and faster) · pitch: a NOTE in Hz (e.g. 440), not a ratio */
export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
/** a whoosh sized to the camera move that starts at f */
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });

// beds per time of day (cross-faded), then every action on the frame the animation does it
const bed = (sound: string, f0: number, f1: number, db: number, note: string): Cue => ({ f: f0, sound, dur: s(f1 - f0), db, fade_in: 0.8, fade_out: 1.2, note });
const DAY1 = W(2, "but"), NIGHT1 = W(2, "midnight") - 20, DAY2 = W(3, "higher"), NIGHT2 = W(12, "night") - 10, DAWN = W(15, "carry");
export const SFX: Cue[] = [
  { f: 0, sound: "water/plop", db: -15, note: "frame 0 lands with a sound: the croc's eyes slip up in the channel" },
  bed("forest/morning", 0, DAY1 + 20, -27, "swamp by day"),
  bed("jungle/night", NIGHT1, DAY2 + 15, -25, "the first night: insects and frogs"),
  bed("forest/morning", DAY2 - 10, NIGHT2 + 20, -28, "the second day"),
  bed("jungle/night", NIGHT2, DAWN + 20, -24, "the second night"),
  bed("forest/morning", DAWN - 10, FRAMES, -29, "dawn"),
  bed("waves/sand", 0, FRAMES, -33, "water lapping the roots, all through"),
  { f: W(0, "crocodiles") + 2, sound: "sting/soft", db: -18, note: "the eyes in the water" },
  { f: W(1, "tide") + 4, sound: "rise/air", dur: 3, db: -21, note: "the tide climbing" },
  { f: W(2, "build") + 8, sound: "hammer/nail", db: -16, note: "lashing the platform" },
  { f: W(2, "build") + 40, sound: "hammer/nail", db: -18, seed: 2 },
  { f: W(2, "feet") - 2, sound: "splash/small", db: -15, note: "water at his feet" },
  whoosh(W(3, "higher") - 14, -20),
  { f: W(3, "mosquitoes") - 6, sound: "mosquito/buzz", dur: 2.6, db: -14, fade_out: 0.6, note: "the cloud" },
  { f: W(3, "mosquitoes") + 18, sound: "slapstick/crack", db: -17, note: "a swat" },
  { f: W(4, "light") + 6, sound: "match/strike", db: -15, note: "lighting the fire" },
  { f: W(4, "fire"), sound: "fire/whoosh", db: -16 },
  { f: W(4, "fire") + 10, sound: "fire/camp", dur: s(AB.shove + 8 - W(4, "fire") - 10), db: -27, fade_in: 0.6, fade_out: 0.3, note: "the fire crackles until it is shoved off" },
  { f: W(5, "crocodile") - 4, sound: "sting/reveal", db: -17, note: "the croc below" },
  { f: W(6, "lash") + 6, sound: "zip_tie/pull", db: -18, note: "lashing the logs" },
  { f: W(6, "push"), sound: "splash/small", db: -16, seed: 3 },
  { f: W(7, "bumps") - 1, sound: "hurt/thud", db: -11, note: "the bump from below" },
  { f: W(7, "bumps") + 2, sound: "splash/big", db: -14 },
  { f: W(7, "scramble"), sound: "step/leaves", events: 4, dur: 0.7, db: -18, note: "scrambling up the roots" },
  { f: LAUGH()[0], sound: "chirp/robin", db: -14, rate: 0.8, note: "the kookaburra's cackle (no voice-like sounds)" },
  { f: LAUGH()[0] + 14, sound: "chirp/robin", db: -15, rate: 0.75, seed: 2 },
  { f: W(9, "cage") + 4, sound: "hammer/nail", db: -17, seed: 3, note: "the cage poles" },
  { f: W(9, "heavy") - 4, sound: "swing/creak", db: -17, note: "straining at the paddle" },
  whoosh(W(10, "maze") - 26, -19),
  whoosh(W(11, "How") - 16, -20),
  // the night attack (attack.ts beats): heartbeat under the approach, the burst, the fall, the deck cracking, the scramble,
  // the slab's sizzle, the splash back. The croc's own voice (hiss, bellow, jaw snaps) and the hero's are added by make_audio.py
  { f: ATT0 + 6, sound: "heart/beat", dur: s(AB.burst - ATT0 - 6), db: -16, fade_in: 0.4, note: "his heartbeat under the approach" },
  { f: AB.burst - 6, sound: "whoosh/fast", db: -16 },
  { f: AB.burst - 1, sound: "splash/big", db: -9, note: "the burst" },
  { f: AB.fall + 6, sound: "hurt/thud", db: -12, note: "he hits the deck" },
  { f: AB.onDeck - 2, sound: "slapstick/crack", db: -11, note: "the deck cracks under it" },
  { f: AB.onDeck + 2, sound: "step/floorboard", events: 6, dur: 1.0, db: -16, note: "his scramble back" },
  { f: AB.snaps[2], sound: "slapstick/crack", db: -12, seed: 2 },
  { f: AB.shove, sound: "pan/sizzle", dur: 1.4, db: -11, note: "the slab in its jaws" },
  { f: AB.shove, sound: "fire/whoosh", db: -14 },
  { f: AB.splashBack, sound: "splash/big", db: -10, seed: 2, note: "it slides back in" },
  { f: AB.calm + 15, sound: "bubble/rise", db: -21 },
  { f: W(14, "Well") - 4, sound: "sting/soft", db: -18, seed: 2 },
  whoosh(W(15, "drains") - 24, -19),
  { f: W(15, "turns") - 2, sound: "stream/river", dur: s(FRAMES - W(15, "turns")), db: -22, fade_in: 1.5, fade_out: 1.5, note: "the ebb runs out" },
  { f: W(16, "climb") + 4, sound: "step/floorboard", events: 3, dur: 0.6, db: -18 },
  { f: W(16, "stop") + 6, sound: "thump/soft", db: -16, note: "the paddle laid down" },
  { f: W(17, "faster"), sound: "whoosh/fast", db: -19 },
  { f: W(18, "crocodile") - 2, sound: "land/dirt", db: -18, note: "the croc on the mud" },
  { f: W(19, "sunrise"), sound: "success/rise", db: -17 },
  whoosh(FRAMES - 75, -21, "the aerial pull-back"),
];
void SENT;
