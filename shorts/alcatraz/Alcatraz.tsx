// Alcatraz short · THE FILM: one continuous camera over one world, directed by the narration (the kit's benchmark short).
// The frame loop is the kit's (kit/film/Short.tsx); this file only says what this short is made of.
//   npx remotion studio shorts/alcatraz/index.ts
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { camAt, nightAt, MAINLAND, WIDTH, HEIGHT, D_SCALE, WORDS, PLACES, wordOf } from "./layout";

export type AlcatrazProps = ShortProps;
const I = PLACES.island, t0Swim = (wordOf(19, "it") - 3) / 30 + 3;

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS, audio: "alcatraz/mix_en.wav",
  camAt: (F) => camAt(F) as ReturnType<FilmSpec["camAt"]>, nightAt, hours: ["afternoon", "night"],
  mountWorld: (root) => mountSets(root), castAt, characters: "card", quality: "v1", captionWords: 4,  // the benchmark keeps its flat card cast and the v1 picture
  sea: {
    // the current drags the swimmer out: the water flows +x from the moment he jumps in
    drift: (tt) => { const k = Math.max(0, tt - t0Swim); return [1.6 * k, -0.3 * k]; },
    foam: [{ a: [I[0] - 60, I[2] - 10], b: [I[0] + 60, I[2] + 10], r: 48 }, { a: [MAINLAND.x[0], MAINLAND.z[1] + 1.2], b: [MAINLAND.x[1], MAINLAND.z[1] + 1.2], r: 2.6 }],
  },
};
export const Alcatraz: React.FC<AlcatrazProps> = (p) => <Short spec={SPEC} {...p} />;
