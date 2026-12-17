// helicopter · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
/** the emotion vocals (npx tsx scripts/emotion_cues.ts helicopter): the body moves with its own laugh / gasp / sigh / grunt */
import VOX from "./vox_cues.json";
import { camAt, nightAt, MAINLAND, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** set after the sound step: copy out/<short>/<short>_mix.wav to public/<short>/mix_en.wav */ audio: "helicopter/mix_en.wav",
  /** "sunny": front sun on the facades, soft shadows, sky reflections (kit/film/lights.ts); pair with the pastel town (kit/town) */
  camAt, nightAt, hours: ["sunny", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[]), captionWords: 4,
  sea: { foam: [{ a: [MAINLAND.x[0], MAINLAND.z[1] + 1.2], b: [MAINLAND.x[1], MAINLAND.z[1] + 1.2], r: 2.6 }] },
};
export const Helicopter: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
