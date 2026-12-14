import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { mountWorld } from "./world";
import { POSES } from "./acting";
import { sceneCam, WIDTH, HEIGHT, type Hour } from "./layout";
import { WORDS } from "./timing";

export type MineSaltingProps = {
  hour?: Hour;
  skeleton?: boolean;
  captions?: boolean;
};

const Inner: React.FC<{ hour?: Hour; skeleton: boolean }> = ({ hour, skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);

  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => {
    (async () => {
      try {
        await W.load();
      } catch (e) {
        console.error(e);
      }
      advance(performance.now());
      requestAnimationFrame(() => {
        advance(performance.now());
        continueRender(handle);
      });
    })();
  }, [W, handle, advance]);

  const s = sceneCam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = s.fov;
  cam.near = 0.05;
  cam.far = 2500;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  const e = W.update(F, cam, hour);
  const camD = W.chars.worldToLocal(cam.position.clone());
  const qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: [keyD.x, keyD.y, keyD.z],
    shadow: e.character.shadow,
    shadowStrength: e.character.shadowStrength,
    shadowLength: e.character.shadowLength,
  };

  useLayoutEffect(() => {
    const gs: THREE.Object3D[] = [];
    for (const c of POSES) {
      if (!c.visible(F)) continue;
      const g = buildCharacter(c.pose(F), c.style, env);
      if (skeleton) addSkeletonOverlay(g);
      W.chars.add(g);
      gs.push(g);
    }
    W.siteLight(W.chars, e, F);
    invalidate();
    return () => {
      gs.forEach((g) => {
        W.chars.remove(g);
        disposeCharacter(g);
      });
    };
  });

  return null;
};

const Captions: React.FC = () => {
  const F = useCurrentFrame();
  const cur = WORDS.find((w) => F >= w.f0 && F <= w.f1);
  if (!cur) return null;
  const sent = WORDS.filter((w) => w.s === cur.s);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 520, pointerEvents: "none" }}>
      <div style={{ maxWidth: 900, textAlign: "center", fontFamily: "Montserrat, Arial Black, Arial, sans-serif", fontSize: 78, lineHeight: 1.15, fontWeight: 900 }}>
        {sent.map((w, i) => {
          const on = F >= w.f0 && F <= w.f1;
          const shown = F >= w.f0;
          if (!shown) return null;
          return (
            <span
              key={i}
              style={{
                color: on ? "#ffd23a" : "#ffffff",
                WebkitTextStroke: "10px #1a1010",
                paintOrder: "stroke",
                marginRight: 20,
                display: "inline-block",
                transform: `scale(${on ? 1.06 : 1})`,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const MineSalting: React.FC<MineSaltingProps> = ({ hour, skeleton, captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 87.7, near: 0.05, far: 2500 }}
    >
      <Inner hour={hour} skeleton={skeleton ?? skeletonDebugDefault()} />
    </ThreeCanvas>
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.25) 100%)",
        pointerEvents: "none",
      }}
    />
    {captions && <Captions />}
  </AbsoluteFill>
);
