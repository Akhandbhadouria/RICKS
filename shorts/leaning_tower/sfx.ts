// leaning_tower · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue comes from the SAME frame numbers as the animation
// and the camera (layout.ts story clock), so a sound can never drift off its action. Levels against the voice: hits -8..-12,
// actions -13..-17, steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 lands with a sound. The story's turns get the
// strongest accents: the shudder (stakes), the lurch (head fake), the rigs rising (re-hook), the ground opening (reveal).
//   npx tsx scripts/export_cues.ts leaning_tower && .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/leaning_tower/sfx_cues.json --voice public/leaning_tower/voice_en.wav --out out/leaning_tower/leaning_tower_mix.wav
import { wordOf as w, FRAMES, FPS, CAM_KEYS, SENT, WALK } from "./layout";
import { STEP_F } from "../../kit/character/motion";

export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });
const dg = w(0, "digging"), ho = w(0, "hole");

export const SFX: Cue[] = [
  // beds
  { f: 0, sound: "wind/trees", dur: s(FRAMES), db: -29, fade_in: 0.2, fade_out: 1.5, note: "the square's air" },
  { f: 0, sound: "cafe/busy", dur: s(SENT[3]), db: -31, fade_in: 0.2, fade_out: 1.2, note: "the town around the square (murmur, no words)" },
  { f: w(6, "night") - 6, sound: "night/crickets", dur: s(w(7, "days") - w(6, "night") + 20), db: -27, fade_in: 0.5, fade_out: 0.8 },
  { f: w(16, "tourists") - 20, sound: "cafe/busy", dur: s(FRAMES - w(16, "tourists") + 20), db: -30, fade_in: 0.8, fade_out: 0.3, note: "the tourists are back" },
  // 0 hook: frame 0 lands on the shovel going in
  { f: 0, sound: "land/dirt", db: -12, note: "frame 0 lands with a sound" },
  { f: dg + 1, sound: "land/dirt", db: -11, seed: 2, note: "the shovel drives in on 'digging'" },
  { f: ho + 14, sound: "land/dirt", db: -12, seed: 3, note: "second strike" },
  { f: w(0, "tower") - 2, sound: "door/creak", db: -18, rate: 0.6, note: "the tower groans as the camera looks up" },
  whoosh(w(0, "under") - 6, -21), whoosh(w(1, "see") - 4, -20, "pull back to the side view"),
  // 2 stakes: the shudder, the crowd below
  whoosh(w(1, "year") + 4, -19, "the dive to the top"),
  { f: w(2, "nudge"), sound: "rumble/quake", dur: 1.4, db: -14, fade_out: 0.6, note: "the shudder (stakes)" },
  { f: w(2, "nudge") + 2, sound: "break/rock", db: -17, note: "grit falls" },
  { f: w(2, "nudge") + 30, sound: "camera/shutter", db: -22, note: "a tourist's photo before the fear" },
  whoosh(w(2, "stone") - 2, -19, "the drop to the square"),
  // 3 the fence and the CLOSED sign; the plans
  { f: w(3, "locks") - 1, sound: "lock/latch", db: -13 }, { f: w(3, "locks") + 2, sound: "gate/metal", db: -15 },
  { f: w(3, "hands") + 2, sound: "pop/soft", db: -20, note: "the plans change hands" },
  whoosh(w(3, "engineer") + 14, -20, "flight to the north lawn"),
  // 4 the lead, row by row; the seesaw ease
  ...Array.from({ length: 7 }, (_, i) => ({ f: Math.round(w(4, "piles") - 2 + ((w(4, "high") + 4 - (w(4, "piles") - 2)) * (i + 0.6)) / 7), sound: "metal/drop", db: -16 - (i % 2), seed: i, note: "an ingot row lands" })),
  { f: w(4, "seesaw"), sound: "door/creak", db: -17, rate: 0.5, note: "the tower eases back" },
  // 5 mock
  { f: w(5, "ugly") - 2, sound: "tock/wood", db: -19, note: "the sneer accent" },
  // 6 night, the freeze, the cables
  { f: w(6, "freeze") - 4, sound: "bottle/open", db: -15, rate: 0.6, note: "nitrogen hiss" },
  { f: w(6, "freeze") + 6, sound: "fall/air", db: -18, note: "frost spreads" },
  { f: w(6, "cables") - 8, sound: "keys/jingle", db: -18, rate: 0.7, note: "cables run up" },
  { f: w(6, "cables") + 4, sound: "hit/metal", db: -17 },
  // 7 THE HEAD FAKE: the lurch
  { f: w(7, "tips") - 30, sound: "rise/air", db: -18, note: "tension before the lurch" },
  { f: w(7, "tips") + 8, sound: "rumble/quake", dur: 2, db: -11, fade_out: 0.8, note: "the lurch" },
  { f: w(7, "tips") + 10, sound: "door/creak", db: -14, rate: 0.45 },
  { f: w(7, "tips") + 12, sound: "break/rock", db: -15, seed: 4 },
  // 8-10 the drill, the walk, the rigs rising (re-hook)
  { f: w(8, "drill") - 2, sound: "drill/electric", dur: 0.8, db: -16, fade_out: 0.3, note: "a test squeeze of the drill" },
  { f: w(9, "falling") + 6, sound: "tock/wood", db: -20 },
  ...Array.from({ length: WALK.steps }, (_, i) => ({ f: Math.round(WALK.f0 + STEP_F * (i + 0.7)), sound: "step/stone", seed: i, db: -20, note: "his steps past the low side" })),
  whoosh(w(10, "past") + 4, -17, "the whip to the north lawn (head fake turns)"),
  { f: w(10, "drills"), sound: "sting/reveal", db: -14, note: "the rigs rise" },
  { f: w(10, "drills") + 4, sound: "drill/electric", dur: 3.5, db: -19, fade_in: 0.2, fade_out: 0.5 },
  // 11 the question
  { f: w(11, "fine") + 2, sound: "pop/soft", db: -19, note: "the '?' above the mayor" },
  // 12 THE REVEAL: the ground peels open
  { f: w(12, "see") - 2, sound: "break/rock", db: -12, seed: 5, note: "the lawn opens" },
  { f: w(12, "see") + 6, sound: "downlifter/sub_sink", db: -15, note: "dropping into the section" },
  { f: w(12, "squashed"), sound: "thump/soft", db: -14 },
  { f: w(13, "drills"), sound: "drill/electric", dur: 4, db: -18, fade_in: 0.3, fade_out: 0.6, note: "the augers turn underground" },
  ...[0, 1, 2].map((i) => ({ f: w(13, "bucket") + i * 18, sound: "land/dirt", db: -19, seed: 6 + i, note: "clay comes up" })),
  { f: w(14, "caves") + 2, sound: "thump/soft", db: -13, note: "a hole closes" },
  { f: w(14, "sinks"), sound: "door/creak", db: -15, rate: 0.5, note: "the tower settles back" },
  whoosh(w(14, "sinks") + 4, -20, "pull back to the side view"),
  { f: w(15, "straighter"), sound: "success/rise", db: -16 },
  // 16 payoff
  { f: w(16, "stops") - 1, sound: "switch/industrial", db: -14, note: "he stops the rig" },
  whoosh(w(16, "stops") + 20, -21, "to the square"),
  { f: w(16, "holding") + 2, sound: "camera/shutter", db: -14, note: "the photo of the pose" },
  { f: w(16, "up") + 2, sound: "shutter/dslr", db: -16 },
];
