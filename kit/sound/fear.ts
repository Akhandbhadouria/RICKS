// KIT · FEAR SOUND SPEC: what a survival short's danger sounds like, on the animation's own frames. A short exports
// `FEAR: FearSpec` from shorts/<name>/fear.ts; `npx tsx scripts/export_fear.ts <name>` writes shorts/<name>/fear.json (with the
// narration's word spans), and `.venv312/bin/python -I audio/fear_mix.py <name> [--lang hi]` lays it over the base mix
// (narration + earshot effects + emotion vocals) → out/<name>/<name>_final[_<lang>].wav (−14 LUFS).
//
// THE RULES (approved 2026-12-17, croc_swamp): the hero's vocals are BACKGROUND — slowed/pitched ~8 % down, softened, ducked
// 16 dB under every narrator word (they only come up in the gaps); the creature has its own voice (hiss, growl/bellow, jaw
// snap: synthesized, no library has them); the score is very low (≈ −19 dB) except a stab on every attack.
//
// Vocal clips (public/vox/fear, the croc_swamp hero, male): scream, gasp, yell, pant. Kit vox clips work too: "A_grunt_0" etc.

export type FearVocal = { clip: "scream" | "gasp" | "yell" | "pant" | string; f: number; db?: number; /** keep only the first `cut` seconds */ cut?: number };
export type FearCreature = { kind: "hiss" | "bellow" | "snap" | "groan" | "crowd"; f: number; dur?: number; db?: number; pan?: number };
export type FearScore = {
  /** "dark": low saw drone + pulses (animals, swamps, chases); "gothic": organ (castles, legends) */ style: "dark" | "gothic";
  /** drone level keys [frame, 0..1.2] (0 = silent); the pitch rises a semitone wherever `rise` says */ drone: [number, number][];
  /** frames over which the drone climbs a semitone (the approach) */ rise?: [number, number];
  /** a high tremolo over a stare: [f0, f1] */ tremolo?: [number, number];
  /** pulsing ostinato through a fight: f0, f1, beats per minute */ pulses?: { f0: number; f1: number; bpm: number }[];
  /** a rising swell (to a drop, a leap): f0, f1 */ swell?: [number, number];
  /** a stab on every attack: [frame, gain 0..1] */ stabs: [number, number][];
  /** a warm major chord at the escape (sunrise, safety) from this frame */ resolve?: number;
};
/** music heard IN the world (2026-12-17, zombie_dhaba): "dj" = a desi dance groove, "ring" = a cheesy phone ringtone; f0-f1 frames,
 *  db level (default −12), duck dB under narrator words (default 7), gain keys [frame, 0..1] (distance, a door closing) */
export type FearMusic = { kind: "dj" | "ring"; f0: number; f1: number; bpm?: number; db?: number; duck?: number; gain?: [number, number][] };
export type FearSpec = {
  music?: FearMusic[];
  vocals: FearVocal[]; creature: FearCreature[]; score: FearScore;
  /** dB under the narrator while a word is spoken (default 16); playback slow-down (default 0.92 = 8 % slower and lower) */ duck?: { db?: number; slow?: number };
  /** overall levels in dB: score (default −19), vocals (default −5) */ level?: { score?: number; vocals?: number };
};
