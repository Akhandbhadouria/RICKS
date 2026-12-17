// croc_attack_test · THE 20 s ATTACK EXPERIMENT as a film: the kit's frame loop with this test's world, camera and hero.
import React from "react";
import * as THREE from "three";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import type { SeaColors, Wave } from "../../kit/sea";
import { mountAttack } from "./sets";
import { heroPose, camAt20, W } from "./attack";
import { HERO } from "./cast";
import { WIDTH, HEIGHT, D_SCALE } from "./layout";
const CALM: Wave[] = [{ ang: 0.3, len: 11, amp: 0.035 }, { ang: 1.9, len: 6, amp: 0.022 }, { ang: -1.0, len: 16, amp: 0.03 }, { ang: 2.6, len: 3.4, amp: 0.01 }];
const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const murky = (c: SeaColors): SeaColors => ({ ...c, near: mix(c.near, "#14282a", 0.9), far: mix(c.far, "#203a3a", 0.9), crest: mix(c.crest, "#2e504a", 0.9), sky: mix(c.sky, "#243c40", 0.8), horizon: mix(c.horizon, "#3c5654", 0.7), stroke: c.stroke * 0.3 });
export const ATTACK_SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: [], audio: "croc_attack_test/mix20.wav",
  camAt: camAt20, nightAt: () => 1, hours: ["afternoon", "night"], mountWorld: mountAttack,
  castAt: (F) => { const h = heroPose(F); return { actors: [{ id: "you", pose: h.pose, style: { ...HERO.style, sweat: true }, ground: h.ground }], props: [] }; },
  sea: { foam: [], level: () => W, waves: CALM, recolor: murky },
};
export const CrocAttack20: React.FC<ShortProps> = (p) => <Short spec={ATTACK_SPEC} {...p} captions={false} />;

/** the croc on its own in daylight, the camera circling it (frames 10000+): to judge the animal */
const ORB = (F: number) => { const a = (F - 10000) * 0.35, c: [number, number, number] = [1.9, 5.45, 1.9], r = 3.2; return { pos: [c[0] + Math.sin(a) * r, c[1] + 1.1, c[2] + Math.cos(a) * r] as [number, number, number], target: c, fov: 46 }; };
export const MODEL_SPEC: FilmSpec = { ...ATTACK_SPEC, audio: undefined, nightAt: () => 0.05, camAt: (F) => (F >= 10000 ? ORB(F) : camAt20(F)), castAt: () => ({ actors: [], props: [] }) };
export const CrocModel: React.FC<ShortProps> = (p) => <Short spec={MODEL_SPEC} {...p} captions={false} />;
