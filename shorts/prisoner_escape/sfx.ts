// prisoner_escape · SOUND EFFECTS (earshot, audio/sfx_earshot.py): frame-accurate cues derived from the animation & camera clock.
import { wordOf, FRAMES, FPS, CAM_KEYS, GUARD_PATROL, WARDEN_RUSH, WARDEN_BACK } from "./layout";
import { STEP_F } from "../../kit/character/motion";

export type Cue = {
  f: number; sound: string; db?: number; dur?: number; events?: number;
  seed?: number; rate?: number; pitch?: number; pan?: number; fade_in?: number; fade_out?: number; note?: string;
};
const s = (f: number) => f / FPS;
const moveDur = (f: number) => {
  const i = CAM_KEYS.findIndex((k) => k.f >= f);
  const a = CAM_KEYS[Math.max(0, i - 1)], b = CAM_KEYS[i] ?? a;
  return Math.max(0.5, s(b.f - a.f));
};
const whoosh = (f: number, db = -20, note = "camera move"): Cue => ({
  f, sound: "whoosh/soft", dur: Math.min(2.2, moveDur(f + 2) * 0.85), db, note,
});

export const SFX: Cue[] = [
  // Frame 0 lands on a crisp metallic prison cell impact + subtle night ambience bed
  { f: 0, sound: "hit/metal", db: -12, note: "frame 0 hook impact" },
  { f: 0, sound: "wind/trees", dur: s(FRAMES), db: -29, fade_in: 0.4, fade_out: 2.0, note: "prison night exterior bed" },

  // Guard patrol footsteps during hook
  ...Array.from({ length: Math.min(GUARD_PATROL.steps, 6) }, (_, i) => ({
    f: Math.round(GUARD_PATROL.f0 + STEP_F * (i + 0.6)),
    sound: "step/stone", seed: i, db: -19, note: "guard patrol step",
  })),

  // Morning transition & camera glide to Security Control Room
  whoosh(wordOf(2, "night") - 12, -19, "glide to control room"),
  { f: wordOf(2, "empty") - 2, sound: "impact/swell", db: -14, note: "empty cell monitor shock" },

  // Guard searching cell (walls, floor, locks)
  whoosh(wordOf(3, "guards") - 12, -20, "glide back to cell"),
  { f: wordOf(3, "walls"), sound: "hit/wood", db: -17, note: "knocking on wall" },
  { f: wordOf(4, "locks"), sound: "hit/metal", db: -15, note: "checking iron lock" },

  // Warden arrives at midnight
  whoosh(wordOf(6, "warden") - 10, -20, "glide to warden"),
  { f: wordOf(7, "midnight"), sound: "impact/swell", db: -15, note: "midnight tension" },
  whoosh(wordOf(8, "empty") - 14, -19, "glide to monitor"),
  { f: wordOf(8, "monitor"), sound: "sting/reveal", db: -15, note: "empty cell again" },

  // Warden rushes inside Cell 04
  ...Array.from({ length: WARDEN_RUSH.steps }, (_, i) => ({
    f: Math.round(WARDEN_RUSH.f0 + STEP_F * (i + 0.5)),
    sound: "step/stone", seed: 20 + i, db: -16, note: "warden rushing steps",
  })),
  { f: wordOf(9, "inside") - 2, sound: "door/creak", db: -14, note: "cell gate open" },

  // Warden walks back & inspects repeating footage
  ...Array.from({ length: Math.min(WARDEN_BACK.steps, 6) }, (_, i) => ({
    f: Math.round(WARDEN_BACK.f0 + STEP_F * (i + 0.5)),
    sound: "step/stone", seed: 40 + i, db: -18, note: "warden back to console",
  })),
  { f: wordOf(11, "repeating") - 3, sound: "impact/swell", db: -13, note: "looping footage realization" },

  // Plot twist reveal: manipulating footage -> security technician!
  { f: wordOf(13, "manipulating") - 2, sound: "sting/reveal", db: -13, note: "footage override reveal" },
  whoosh(wordOf(14, "technician") - 14, -19, "pan to technician"),
  { f: wordOf(14, "technician") - 2, sound: "hit/metal", db: -11, note: "technician caught reveal" },

  // Payoff: prisoner innocent -> real criminal -> aerial pull-back
  whoosh(wordOf(15, "prisoner") - 12, -20, "glide to innocent prisoner"),
  whoosh(wordOf(16, "man") - 12, -19, "glide back to technician"),
  { f: wordOf(16, "criminal") - 2, sound: "sting/reveal", db: -12, note: "final twist sting" },
  whoosh(FRAMES - 70, -21, "final aerial pull-back"),
];
