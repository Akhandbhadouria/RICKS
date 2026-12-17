// hammock_hideout · SOUND EFFECTS (earshot, audio/sfx_earshot.py): every cue is computed from the SAME frame numbers as the animation
// and the camera, so a sound can never drift off its action. Levels (db) against the voice: hits -8..-12, actions -13..-17,
// steps -17..-20, whooshes -18..-22, beds -24..-30. Frame 0 lands with a sound.
//   npx tsx scripts/export_cues.ts hammock_hideout && npx tsx scripts/emotion_cues.ts hammock_hideout
//   .venv312/bin/python -I audio/sfx_earshot.py --cues shorts/hammock_hideout/sfx_cues.json --voice public/hammock_hideout/voice_en.wav --out out/hammock_hideout/hammock_hideout_mix.wav --vox shorts/hammock_hideout/vox_cues.json
import { wordOf as w, SENT, FRAMES, FPS, CAM_KEYS, DAD_CROSS, HOPS, TO_TREE } from "./layout";

export type Cue = { f: number; sound: string; db?: number; dur?: number; events?: number; seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string };
const s = (f: number) => f / FPS;
const moveDur = (f: number) => { const i = CAM_KEYS.findIndex((k) => k.f >= f); const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a; return Math.max(0.5, s(b.f - a.f)); };
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({ f, sound: "whoosh/soft", dur: Math.min(2.5, moveDur(f + 2) * 0.9), db, note });
const PUSH = [w(15, "push"), w(15, "another"), w(15, "another", 1)];

export const SFX: Cue[] = [
  { f: 0, sound: "night/crickets", dur: s(FRAMES), db: -27, fade_in: 0.1, fade_out: 2, note: "the backyard at night, all film (frame 0 lands on it)" },
  { f: 0, sound: "pop/soft", db: -16, note: "frame 0" },
  whoosh(w(0, "dad") - 12, -20, "to dad on the porch"),
  { f: w(0, "porch") - 4, sound: "swing/creak", dur: 1.4, rate: 1.2, db: -19, note: "dad's rocking chair" },
  { f: w(1, "watched"), sound: "pop/soft", db: -18, note: "the stare" },
  whoosh(w(1, "watched") - 10, -21, "in to dad"),
  { f: w(1, "flashlight") - 2, sound: "switch/small", db: -14, note: "the flashlight clicks on them" },
  { f: w(1, "lemonade") + 2, sound: "ice/cubes", db: -15, note: "ice in his lemonade" },
  { f: w(1, "lemonade") + 14, sound: "straw/bubbles", dur: 1.0, db: -18, note: "the sip" },
  { f: SENT[2] + 8, sound: "step/lawn", events: 11, dur: 3.8, db: -19, note: "tiptoeing round the garage" },
  { f: w(2, "hammock") + 6, sound: "swing/creak", dur: 1.6, db: -19, note: "they sit in the hammock" },
  { f: w(3, "flips"), sound: "switch/industrial", dur: 1.2, db: -11, note: "the floodlight switch" },
  { f: w(3, "floodlight") + 1, sound: "sting/reveal", db: -15, note: "the yard goes white" },
  whoosh(w(3, "noon") + 2, -20, "to the oak"),
  { f: SENT[4] + 2, sound: "hammer/nail", events: 3, dur: 2.6, db: -13, note: "hammering the platform" },
  { f: w(5, "drags"), sound: "metal/drop", rate: 0.8, db: -15, note: "the ladder dragged up" },
  { f: w(5, "ladder") + 4, sound: "hit/wood", db: -13, note: "the ladder hits the platform" },
  { f: w(5, "climbs"), sound: "step/floorboard", events: 4, dur: 1.2, db: -17, note: "up the rungs" },
  { f: w(5, "after"), sound: "pop/pluck", db: -14, note: "his head pops over the edge" },
  { f: w(6, "string") - 4, sound: "whoosh/rope", db: -14, note: "the rope thrown across" },
  { f: w(6, "bridge"), sound: "door/creak", dur: 1.8, rate: 1.3, db: -19, note: "the bridge's ropes pull tight" },
  { f: w(6, "garage") - 20, sound: "step/floorboard", events: 6, dur: 1.6, db: -18, note: "running across the planks" },
  { f: DAD_CROSS.f0, sound: "step/floorboard", events: 8, dur: s(DAD_CROSS.f1 - DAD_CROSS.f0), db: -16, note: "dad's slow steps across" },
  { f: DAD_CROSS.f0 + 6, sound: "door/creak", dur: 2.2, rate: 0.9, db: -18, note: "the bridge creaks under him" },
  { f: w(7, "lemonade") + 4, sound: "ice/cubes", db: -16, note: "not a drop spilled" },
  { f: w(8, "knots") - 2, sound: "pop/soft", db: -15, note: "the thumbs-up" },
  whoosh(w(9, "tire") - 14, -21, "to the roof's edge"),
  { f: w(10, "him") - 4, sound: "shine/glint", db: -18, note: "the idea" },
  whoosh(w(10, "him") + 8, -20, "down to the hammock"),
  { f: SENT[11] - 10, sound: "swing/creak", dur: s(SENT[13] - SENT[11] + 10), db: -20, fade_in: 0.5, note: "the empty hammock rocking" },
  whoosh(w(11, "rocking") - 8, -21, "to the hammock"),
  { f: w(11, "asleep"), sound: "shine/sweep", db: -20, note: "asleep" },
  { f: w(11, "deeper"), sound: "pop/soft", db: -19 },
  { f: w(12, "swing"), sound: "whoosh/soft", dur: 1.2, db: -22, note: "one slow swing" },
  { f: w(12, "four"), sound: "pop/pluck", db: -18, note: "four seconds" },
  { f: w(12, "cradle"), sound: "sting/soft", db: -19 },
  { f: HOPS.hero + 15, sound: "land/soft", db: -14, note: "the boy lands" },
  { f: HOPS.gf + 15, sound: "land/soft", db: -15, note: "she lands" },
  { f: HOPS.dad + 15, sound: "land/heavy", db: -12, note: "dad lands" },
  { f: HOPS.dad + 18, sound: "ice/cubes", db: -15, note: "...lemonade still in hand" },
  { f: w(14, "lies"), sound: "swing/creak", dur: 1.5, rate: 0.85, db: -16, note: "he settles into the hammock" },
  { f: w(14, "knots"), sound: "whoosh/rope", rate: 1.4, db: -19, note: "tugging the knots" },
  ...PUSH.map((f, i): Cue => ({ f, sound: "swing/creak", dur: 1.8, db: -17 + i, note: `push ${i + 1}` })),
  { f: w(16, "snoring") - 6, sound: "snore/person", dur: s(SENT[17] - w(16, "snoring") + 30), db: -15, fade_out: 1, note: "dad snoring" },
  { f: w(16, "lemonade"), sound: "ice/cubes", db: -18 },
  whoosh(SENT[17] - 8, -20, "up to the roof"),
  { f: w(17, "stars"), sound: "sting/reveal", db: -16 },
  whoosh(FRAMES - 70, -21, "the aerial pull-back"),
  { f: TO_TREE - 30, sound: "jump/soft", db: -19, note: "out of the hammock" },
];
