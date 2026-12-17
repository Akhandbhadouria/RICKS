// turtle · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
/** the emotion vocals (npx tsx scripts/emotion_cues.ts turtle): the body moves with its own laugh / gasp / sigh / grunt */
import VOX from "./vox_cues.json";
import { camAt, nightAt, MAINLAND, FARBANK, PIER, SHIP_AT, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** set after the sound step: copy out/<short>/<short>_mix.wav to public/<short>/mix_en.wav */ audio: "turtle/mix_en.wav",
  camAt, nightAt, hours: ["sunny", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[]),
  sea: { foam: [{ a: [MAINLAND.x[0], MAINLAND.z[1] + 1.2], b: [MAINLAND.x[1], MAINLAND.z[1] + 1.2], r: 2.6 }, { a: [FARBANK.x[0], FARBANK.z[0] - 1.2], b: [FARBANK.x[1], FARBANK.z[0] - 1.2], r: 2.6 },
    { a: [-PIER.w / 2, 1], b: [-PIER.w / 2, PIER.z1], r: 0.5 }, { a: [PIER.w / 2, 1], b: [PIER.w / 2, PIER.z1], r: 0.5 },
    { a: [SHIP_AT[0] - 22, SHIP_AT[2]], b: [SHIP_AT[0] + 22, SHIP_AT[2]], r: 6.5 }] },
};
export const Turtle: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
