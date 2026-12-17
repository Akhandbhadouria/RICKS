// ghost_army · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
/** the emotion vocals (npx tsx scripts/emotion_cues.ts ghost_army): the body moves with its own laugh / gasp / sigh / grunt */
import VOX from "./vox_cues.json";
import { camAt, nightAt, MAINLAND, RIVER, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  audio: "ghost_army/mix_en.wav",
  /** "sunny": front sun on the facades, soft shadows, sky reflections (kit/film/lights.ts); pair with the pastel town (kit/town) */
  camAt, nightAt, hours: ["sunny", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[]),
  sea: { foam: [{ a: [MAINLAND.x[0], RIVER.z0 + 1.2], b: [MAINLAND.x[1], RIVER.z0 + 1.2], r: 2.4 }, { a: [MAINLAND.x[0], RIVER.z1 - 1.2], b: [MAINLAND.x[1], RIVER.z1 - 1.2], r: 2.4 }] },
};
export const GhostArmy: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
