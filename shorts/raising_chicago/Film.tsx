// raising_chicago · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import { pinLook } from "../../kit/character/toon/build_toon";   // finished with toon look v5 and quality v1 (pinned 2026-12-15)
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { camAt, nightAt, MAINLAND, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** set after the sound step: copy out/<short>/<short>_mix.wav to public/<short>/mix_en.wav */ audio: "raising_chicago/mix_en.wav",
  camAt, nightAt, hours: ["afternoon", "night"], mountWorld: mountSets, castAt: pinLook("v5", castAt), quality: "v1", captionWords: 4,
  sea: { foam: [{ a: [MAINLAND.x[0], MAINLAND.z[1] + 1.2], b: [MAINLAND.x[1], MAINLAND.z[1] + 1.2], r: 2.6 }] },
};
export const RaisingChicago: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
