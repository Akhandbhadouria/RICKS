// beach_hideout · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
/** the emotion vocals (npx tsx scripts/emotion_cues.ts beach_hideout): the body moves with its own laugh / gasp / sigh / grunt */
import VOX from "./vox_cues.json";
import * as THREE from "three";
import { makeProp } from "../../kit/film/props";
import { worldMat } from "../../kit/light";
import { camAt, nightAt, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

/** this short's hand props: the selfie stick (with or without its phone), the paddle, the bucket; tools point along +z toward b */
const beachProp = (kind: string): THREE.Group => {
  const g = new THREE.Group(), dark = worldMat("#24272e", { shine: 0.5 }), add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => {
    const me = new THREE.Mesh(geo, m); me.position.set(...p); me.rotation.set(...r); me.castShadow = true; g.add(me); return me; };
  switch (kind) {
    case "selfie": case "selfie_bare":
      add(new THREE.CylinderGeometry(0.012, 0.016, 0.95, 8), dark, [0, 0, 0.47], [Math.PI / 2, 0, 0]);
      if (kind === "selfie") { add(new THREE.BoxGeometry(0.09, 0.17, 0.014), dark, [0, 0, 0.96]); add(new THREE.BoxGeometry(0.075, 0.15, 0.004), new THREE.MeshBasicMaterial({ color: "#8fd0ff" }), [0, 0, 0.952]); }
      else add(new THREE.BoxGeometry(0.11, 0.05, 0.03), dark, [0, 0, 0.95]);
      return g;
    case "paddle": add(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8), worldMat("#c8a06a"), [0, 0, 0.5], [Math.PI / 2, 0, 0]); add(new THREE.BoxGeometry(0.2, 0.03, 0.45), worldMat("#e8574a"), [0, 0, 1.35]); return g;
    case "bucket": add(new THREE.CylinderGeometry(0.15, 0.11, 0.24, 16, 1, true), worldMat("#f2c230"), [0, -0.12, 0.1]); add(new THREE.CircleGeometry(0.11, 16), worldMat("#f2c230"), [0, -0.24, 0.1], [-Math.PI / 2, 0, 0]); return g;
  }
  return makeProp(kind);
};

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  /** set after the sound step: copy out/<short>/<short>_mix.wav to public/<short>/mix_en.wav */ audio: "beach_hideout/mix_en.wav",
  /** golden afternoon ("sunny") → sunset ("dawn": a low sun over the sea, pink horizon) */
  camAt, nightAt, hours: ["sunny", "dawn"], makeProp: beachProp, mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[]),
  sea: { foam: [{ a: [-120, 19.6], b: [160, 19.6], r: 1.8 }] },
};
export const BeachHideout: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
