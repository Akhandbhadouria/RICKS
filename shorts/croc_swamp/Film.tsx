// croc_swamp · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
// The water is the kit's sea, calmed, tinted swamp-green, raised and lowered by the tide (SeaSpec.level) and set flowing to
// the sea once the tide turns (SeaSpec.drift from the ebb).
import React from "react";
import * as THREE from "three";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import type { SeaColors, Wave } from "../../kit/sea";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
import VOX from "./vox_cues.json";
import { camAt, nightAt, tideAt, ebbAt, WIDTH, HEIGHT, D_SCALE, WORDS, FRAMES } from "./layout";

/** swamp water: long low swells and a fine chop (no ocean rollers) */
const CALM: Wave[] = [{ ang: 0.3, len: 11, amp: 0.035 }, { ang: 1.9, len: 6, amp: 0.022 }, { ang: -1.0, len: 16, amp: 0.03 }, { ang: 2.6, len: 3.4, amp: 0.01 }];
const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
/** tea-green mangrove water by day; the night keeps most of its own blue */
const murky = (c: SeaColors, night: number): SeaColors => {
  const near = mix("#4a6646", "#1c3436", night), far = mix("#6b8a62", "#2c4a4a", night), crest = mix("#88a678", "#3c605a", night);
  return { ...c, near: mix(c.near, near, 0.92), far: mix(c.far, far, 0.92), crest: mix(c.crest, crest, 0.92), foam: mix(c.foam, "#dfe3cf", 0.8), sky: mix(c.sky, mix("#7f9c86", "#2e4a4a", night), 0.75), horizon: mix(c.horizon, mix("#b9c9b0", "#4c6660", night), 0.7), stroke: c.stroke * 0.3, sunGlint: c.sunGlint * 0.6 }; };
/** the ebb: the water's displacement toward the sea (+z), the integral of the current (2.6 m/s at full ebb) */
const DRIFT: number[] = [0];
for (let f = 1; f <= FRAMES + 2; f++) DRIFT.push(DRIFT[f - 1] + (2.6 * ebbAt(f)) / 30);
const driftAt = (t: number): [number, number] => { const f = Math.max(0, Math.min(DRIFT.length - 1, Math.round((t - 3) * 30))); return [0.15 * DRIFT[f], DRIFT[f]]; };

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** the voice + effects mix (out/croc_swamp/croc_swamp_mix.wav) */ audio: "croc_swamp/mix_en.wav",
  camAt, nightAt, hours: ["afternoon", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[], { body: 2 }),
  sea: { foam: [], level: tideAt, waves: CALM, recolor: murky, drift: driftAt },
  /** subtitles at the very bottom of the screen (the user asked, 2026-12-17) */ captionBottom: 150,
};
export const CrocSwamp: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
