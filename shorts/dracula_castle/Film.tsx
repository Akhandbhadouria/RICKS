// dracula_castle · THE FILM: the kit's frame loop with this short's camera, world, cast and sound. The water is the kit's sea at
// y 0, calmed, tinted like a cold mountain river and set flowing downstream (+x, ~3 m/s); foam along both banks.
import React from "react";
import * as THREE from "three";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import type { SeaColors, Wave } from "../../kit/sea";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
import VOX from "./vox_cues.json";
import { camAt, nightAt, RIVER, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

const RAPIDS: Wave[] = [{ ang: 0.1, len: 5, amp: 0.06 }, { ang: -0.4, len: 3, amp: 0.04 }, { ang: 0.6, len: 8, amp: 0.05 }, { ang: 2.8, len: 2.2, amp: 0.02 }];
const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const river = (c: SeaColors, night: number): SeaColors => ({ ...c, near: mix(c.near, mix("#3c5a60", "#18282e", night), 0.85), far: mix(c.far, mix("#577a7c", "#22383e", night), 0.85),
  crest: mix(c.crest, mix("#9cb8b2", "#3e5a5c", night), 0.8), sky: mix(c.sky, mix("#8aa6b4", "#24384a", night), 0.6), stroke: c.stroke * 1.4 });
export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** narration + effects + background vocals + score (make_audio.py) */ audio: "dracula_castle/mix_en.wav",
  camAt, nightAt, hours: ["afternoon", "night"], mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[], { body: 2 }),
  sea: { foam: [{ a: [-400, RIVER.z0 + 0.5], b: [400, RIVER.z0 + 0.5], r: 1.6 }, { a: [-400, RIVER.z1 - 0.5], b: [400, RIVER.z1 - 0.5], r: 1.6 }], waves: RAPIDS, recolor: river, drift: (t) => [3 * t, 0] },
  /** subtitles at the very bottom (the user's preference, 2026-12-17) */ captionBottom: 150,
};
export const DraculaCastle: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
