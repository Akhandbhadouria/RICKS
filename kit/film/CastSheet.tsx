// KIT · CAST SHEET: every character and expression of a short on one 1600×1200 still, to check the design against the
// reference face (docs/face_reference.png) before animating: eyes ~0.28 of head width, D mouths, heavy rings and brows.
//   <Composition id="CastSheet" component={CastSheet} defaultProps={{ rows: [{ who: HERO, face: SHOCK }, ...] }} durationInFrames={1} width={1600} height={1200} fps={30} />
//   npx remotion still shorts/<short>/index.ts CastSheet out/cast.png --gl=angle
import React, { useLayoutEffect } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../character/build";
import { local, type Face, type Pose3, type V3 } from "../character/skeleton";
import type { CastMember } from "../character/expressions";

export type SheetRow = { who: CastMember; face?: Face; turn?: number };
const pose = (x: number, z: number, turn: number, face: Face): Pose3 => { const h: V3 = [x, 1.21, z];
  return { hips: h, turn, footR: { p: local([x, 0.034, z], turn, 0.3, 0, 0), heading: turn }, footL: { p: local([x, 0.034, z], turn, -0.3, 0, 0), heading: turn },
    handR: local(h, turn, 0.5, 0.3, 0.1), handL: local(h, turn, -0.5, 0.3, 0.1), face }; };

const Inner: React.FC<{ rows: SheetRow[] }> = ({ rows }) => {
  const { camera, scene, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  cam.position.set(0, 2.4, 13); cam.lookAt(0, 2.0, 0); cam.fov = 40; cam.updateProjectionMatrix();
  useLayoutEffect(() => {
    scene.background = new THREE.Color("#cfe3f2");
    const L = [new THREE.HemisphereLight("#e8f0ff", "#c9b89a", 1.6), new THREE.DirectionalLight("#fff0dc", 2.2)]; L[1].position.set(5, 8, 6); L.forEach((l) => scene.add(l));
    const gs = rows.slice(0, 15).map((r, i) => { const col = i % 5, row = Math.floor(i / 5), x = (col - 2) * 2.4, y = (1 - row) * 3.4;
      const env: Env = { cam: [cam.position.x - x, cam.position.y - (y - 1.2), cam.position.z], light: [0.4, 0.8, 0.5], shadowStrength: 0 };
      const g = buildCharacter(pose(0, 0, r.turn ?? 0, r.face ?? r.who.face), r.who.style, env); g.position.set(x, y - 1.2, 0); scene.add(g); return g; });
    invalidate();
    return () => { gs.forEach((g) => { scene.remove(g); disposeCharacter(g); }); L.forEach((l) => scene.remove(l)); };
  });
  return null;
};
export const CastSheet: React.FC<{ rows: SheetRow[] }> = ({ rows }) => (
  <AbsoluteFill><ThreeCanvas width={1600} height={1200} camera={{ fov: 40 }}><Inner rows={rows} /></ThreeCanvas></AbsoluteFill>
);
