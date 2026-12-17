// rickenbacker · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
/** the emotion vocals (npx tsx scripts/emotion_cues.ts rickenbacker): the body moves with its own laugh / gasp / sigh / grunt */
import VOX from "./vox_cues.json";
import { camAt, nightAt, WIDTH, HEIGHT, D_SCALE, WORDS, RAFTS, PLACES, FIELD_LAND } from "./layout";

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** the voice alone until the sound step: then out/<short>/<short>_mix.wav → public/<short>/mix_en.wav */ audio: "rickenbacker/mix_en.wav",
  /** open sea: the benchmark's afternoon sea light (turquoise water, warm sun) blended to the bright blue night */
  camAt, nightAt, hours: ["afternoon", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[]),
  /** a foam ring round each raft (capsule along its length) */
  sea: { foam: RAFTS.map((r) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw), x = PLACES.rafts[0] + r.x, z = PLACES.rafts[2] + r.z;
    return { a: [x - c * r.a * 0.6, z + s * r.a * 0.6] as [number, number], b: [x + c * r.a * 0.6, z - s * r.a * 0.6] as [number, number], r: r.b * 0.75 + r.r }; })
    .concat([{ a: [FIELD_LAND.x[0], FIELD_LAND.z[1] + 1.2], b: [FIELD_LAND.x[1], FIELD_LAND.z[1] + 1.2], r: 2.6 }]) },
  heights: [3, 40],
};
export const Rickenbacker: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
