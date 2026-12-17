// tent_hideout · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import { pinLook } from "../../kit/character/toon/build_toon";   // finished with toon look v2 (2026-12-14)
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { nightAt, MAINLAND, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";
import { camAt } from "./camera";

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** set after the sound step: copy out/<short>/<short>_mix.wav to public/<short>/mix_en.wav */ audio: "tent_hideout/mix_en.wav",
  camAt, nightAt, hours: ["afternoon", "dawn"], mountWorld: mountSets, castAt: pinLook("v2", castAt), quality: "v1", captionWords: 4,
  sea: { foam: [{ a: [MAINLAND.x[0], MAINLAND.z[1] + 1.2], b: [MAINLAND.x[1], MAINLAND.z[1] + 1.2], r: 2.6 }] },
};
export const TentHideout: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
