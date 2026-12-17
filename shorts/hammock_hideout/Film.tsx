// hammock_hideout · THE FILM: the kit's frame loop (kit/film/Short.tsx) fed with this short's camera, world, cast and sound.
import React from "react";
import { Short, type FilmSpec, type ShortProps } from "../../kit/film/Short";
import { mountSets } from "./sets";
import { castAt } from "./acting";
import { withVox } from "../../kit/sound/vox_sync";
import type { Cue } from "../../kit/sound/emotion_sfx";
/** the emotion vocals (npx tsx scripts/emotion_cues.ts hammock_hideout); body 2: the whole body acts the sound (laugh rocks, anger flushes) */
import VOX from "./vox_cues.json";
import * as THREE from "three";
import { makeProp } from "../../kit/film/props";
import { worldMat } from "../../kit/light";
import { camAt, nightAt, WIDTH, HEIGHT, D_SCALE, WORDS } from "./layout";

/** this short's hand props: dad's flashlight and its beam, his glass of lemonade, the boy's hammer (tools point along +z toward b) */
const yardProp = (kind: string): THREE.Group => {
  const g = new THREE.Group(), add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => {
    const me = new THREE.Mesh(geo, m); me.position.set(...p); me.rotation.set(...r); me.castShadow = true; g.add(me); return me; };
  switch (kind) {
    case "flashlight":
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 12), worldMat("#d9574a", { shine: 0.5 }), [0, 0, 0.06], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.05, 0.034, 0.08, 14), worldMat("#2c3138", { shine: 0.6 }), [0, 0, 0.19], [Math.PI / 2, 0, 0]);
      add(new THREE.CircleGeometry(0.045, 14), new THREE.MeshBasicMaterial({ color: "#fff6c8", toneMapped: false }), [0, 0, 0.232]);
      return g;
    case "beam": {
      const m = new THREE.MeshBasicMaterial({ color: "#fff3c0", transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.9, 9, 24, 1, true), m); c.geometry.translate(0, -4.5, 0); c.geometry.rotateX(-Math.PI / 2); c.position.z = 0.24; c.userData.noInk = true; g.add(c); return g; }
    case "lemonade":
      add(new THREE.CylinderGeometry(0.045, 0.038, 0.13, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#e9f6ff", roughness: 0.05, transparent: true, opacity: 0.45, side: THREE.DoubleSide }), [0, 0.06, 0]);
      add(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 16), new THREE.MeshStandardMaterial({ color: "#ffe14d", roughness: 0.3, transparent: true, opacity: 0.9 }), [0, 0.045, 0]);
      add(new THREE.TorusGeometry(0.035, 0.012, 6, 14, Math.PI), worldMat("#9bd24a"), [0.035, 0.125, 0], [0, 0, -0.5]);
      add(new THREE.CylinderGeometry(0.005, 0.005, 0.17, 6), worldMat("#f06a8c"), [-0.015, 0.14, 0], [0, 0, 0.25]);
      return g;
    case "hammer":
      add(new THREE.CylinderGeometry(0.016, 0.018, 0.32, 8), worldMat("#c8a06a"), [0, 0, 0.12], [Math.PI / 2, 0, 0]);
      add(new THREE.BoxGeometry(0.06, 0.06, 0.16), worldMat("#5b6470", { shine: 0.6 }), [0, 0, 0.28], [0, Math.PI / 2, 0]);
      return g;
  }
  return makeProp(kind);
};

export const SPEC: FilmSpec = {
  width: WIDTH, height: HEIGHT, dScale: D_SCALE, words: WORDS,
  audio: "hammock_hideout/mix_en.wav",
  /** dusk ("dawn": a low warm sun) → bright blue night */
  camAt, nightAt, hours: ["dawn", "night"], makeProp: yardProp, mountWorld: mountSets, castAt: withVox(castAt, VOX as Cue[], { body: 2 }),
};
export const HammockHideout: React.FC<ShortProps> = (p) => <Short spec={SPEC} {...p} />;
