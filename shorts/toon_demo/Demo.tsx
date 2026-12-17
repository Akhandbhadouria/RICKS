// TOON DEMO · the 20 s character demo approved on 2026-12-13: the reference for how the default (toon) characters look and move.
import { pinLook } from "../../kit/character/toon/build_toon";   // finished with the first toon look
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { camAt, WIDTH, HEIGHT, D_SCALE, WORDS, MAINLAND } from "./layout";
export const SPEC: FilmSpec = { width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS, camAt, nightAt: () => 0, hours: ["afternoon", "night"], mountWorld: mountSets, castAt: pinLook("v1", castAt), quality: "v1", captionWords: 4,
  characters: "toon", sea: { foam: [{ a: [MAINLAND.x[0], MAINLAND.z[1] + 1.2], b: [MAINLAND.x[1], MAINLAND.z[1] + 1.2], r: 2.6 }] } };
export const ToonDemo: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
