// Standalone character regression reel. No film or scene settings are imported.
import React, { useLayoutEffect } from "react";
import { Color, HemisphereLight } from "three";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { actingKit } from "../../../film/acting";
import { faceChange, ramp } from "../../motion";
import { buildToon, disposeToon } from "../build_toon";
import { T_HAPPY, T_NEUTRAL, T_SURPRISED, T_SAD, T_ANGRY } from "../faces";


const { stance, walker } = actingKit({ motion: "ric", places: {}, dScale: 0.6, camAt: () => ({ pos: [0, 0, 0] }) });
function Actors({ f }: { f: number }) {
  const { scene, invalidate } = useThree();
  useLayoutEffect(() => {
    const faces = [T_NEUTRAL, T_SURPRISED, T_SAD, T_ANGRY, T_HAPPY];
    const i = Math.min(3, Math.floor(f / 16));
    const face = faceChange(faces[i], faces[i + 1], ramp(f, i * 16 + 4, i * 16 + 14));
    const actors = [
      buildToon(stance({ f, face, p: [-3.5, 0, 0], turn: 0.28 }), { hair: "swoop", outfit: "jacket" }),
      buildToon(walker(f, [1.75, 0, -1], [-1.75, 0, 0.5], 0, 6, T_HAPPY, 0, 0.48, false, ramp(f, 56, 70)),
        { hair: "bob", outfit: "hoodie", skin: "#ad6849", lashes: true }),
      buildToon(stance({ f, face: T_NEUTRAL, p: [3.5, 0, 0], turn: Math.min(f, 64) * Math.PI / 32, seed: 4 }),
        { outfit: "sheriff", mustache: "thick", glasses: true }),
    ];
    scene.background = new Color("#b6cbd3");
    actors.forEach(actor => { actor.position.y = -1.72; });
    const fill = new HemisphereLight(0xffffff, 0xc8b39a, 2);
    scene.add(fill, ...actors);
    invalidate();
    return () => { scene.remove(fill, ...actors); actors.forEach(disposeToon); };
  }, [scene, invalidate, f]);
  return null;
}
function Preview() {
  const f = useCurrentFrame();
  return <ThreeCanvas width={1080} height={480} camera={{ position: [0, 1.7, 10], fov: 26 }}>
    <Actors f={f} />
  </ThreeCanvas>;
}
registerRoot(() => <Composition id="RicPreview" component={Preview} width={1080} height={480} fps={30} durationInFrames={75} />);
