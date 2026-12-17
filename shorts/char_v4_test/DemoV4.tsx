// ISOLATED TEST PIPELINE · 30-SECOND SCRIPT-MATCHED CHARACTER v4.1 SHOWCASE (900 frames @ 30fps, 1080x1920)
// Showcases all 4 script characters: Bald Prisoner, Mustached Warden, Capped Guard, Glasses+Pencil-Mustache Tech
import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildToonV4, disposeToonV4, SCRIPT_CAST, type V4Style, type V4Pose } from "./build_v4";
import { actingKit } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import {
  T_NEUTRAL, T_HAPPY, T_SURPRISED, T_CONFUSED, T_ANGRY, T_THINKING, T_SERIOUS,
} from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";

export const WIDTH = 1080, HEIGHT = 1920, FPS = 30, FRAMES = 900; // 30.0 seconds exact
const D_SCALE = 0.62;

const { stance, walker } = actingKit({
  places: { stage: [0, 0, 0] as const },
  dScale: D_SCALE,
  camAt: () => ({ pos: [0, 1.15, 3.6] as [number, number, number], target: [0, 0.92, 0] as [number, number, number], fov: 44, roll: 0 }),
});

const T_SMIRK: Face = { eyes: "ref", lid: 0.36, look: [0.2, 0], mouth: "smirk", mouthScale: 1.0, brows: { ang: -0.1, height: 0 } };
const T_SLEEP: Face = { eyes: "line", mouth: "dsmile", mouthScale: 0.72, brows: { ang: 0.1, height: 0.006 } };

const CAST_ORDER = [SCRIPT_CAST.prisoner, SCRIPT_CAST.warden, SCRIPT_CAST.guard, SCRIPT_CAST.tech];

const EXPR_LIST: { name: string; face: Face; brow?: number; who: typeof SCRIPT_CAST.prisoner }[] = [
  { name: "PRISONER · SLEEPING", face: T_SLEEP, who: SCRIPT_CAST.prisoner },
  { name: "PRISONER · CALM SMIRK", face: T_SMIRK, who: SCRIPT_CAST.prisoner },
  { name: "WARDEN · SERIOUS", face: T_SERIOUS, who: SCRIPT_CAST.warden },
  { name: "WARDEN · SHOCKED", face: T_SURPRISED, who: SCRIPT_CAST.warden },
  { name: "GUARD · CONFUSED", face: T_CONFUSED, brow: 0.85, who: SCRIPT_CAST.guard },
  { name: "GUARD · THINKING", face: T_THINKING, brow: 0.6, who: SCRIPT_CAST.guard },
  { name: "TECH · SLY GRIN", face: T_HAPPY, who: SCRIPT_CAST.tech },
  { name: "TECH · CAUGHT!", face: T_SURPRISED, who: SCRIPT_CAST.tech },
];

function segmentInfo(F: number): { section: string; sub: string; night: number } {
  if (F < 240) {
    const idx = Math.min(3, Math.floor(F / 60));
    return { section: "01 · SCRIPT CAST TURNAROUND", sub: CAST_ORDER[idx].label, night: 0 };
  }
  if (F < 480) {
    const idx = Math.min(EXPR_LIST.length - 1, Math.floor((F - 240) / 30));
    return { section: "02 · HAIR, MUSTACHES & FACES", sub: EXPR_LIST[idx].name, night: 0 };
  }
  if (F < 720) {
    const sub = F < 560 ? "WARDEN RUSHING TO CELL" : F < 640 ? "GUARD SEARCHING" : "TECH CAUGHT RED-HANDED";
    return { section: "03 · SCRIPT ACTION TEST", sub, night: ramp(F, 640, 680) * 0.85 };
  }
  return { section: "04 · FULL CAST NIGHT LINEUP", sub: "PRISONER · WARDEN · GUARD · TECH", night: 0.9 };
}

type ActorEntry = { pose: V4Pose; style: V4Style };

function stateAt(F: number): { actors: ActorEntry[]; camPos: [number, number, number]; camLook: [number, number, number] } {
  // 0-8s (f0-240): 60 frames each for all 4 script characters rotating smoothly
  if (F < 240) {
    const idx = Math.min(3, Math.floor(F / 60));
    const lt = F % 60;
    const a = -0.55 + (lt / 60) * Math.PI * 2;
    const face = idx === 1 ? T_SERIOUS : idx === 2 ? T_CONFUSED : T_SMIRK;
    const pose: V4Pose = stance({ p: [0, 0, 0], turn: a, f: F, face, handR: [0.34, 0.36, 0.14], handL: [-0.34, 0.36, 0.14] });
    return { actors: [{ pose, style: CAST_ORDER[idx].style }], camPos: [0, 1.15, 3.55], camLook: [0, 0.92, 0] };
  }

  // 8-16s (f240-480): Close-up expressions showing bald head, thick/handlebar/pencil mustaches, glasses, cap
  if (F < 480) {
    const t = F - 240;
    const idx = Math.min(EXPR_LIST.length - 1, Math.floor(t / 30));
    const cur = EXPR_LIST[idx];
    const pose: V4Pose = {
      ...stance({ p: [0, 0, 0], turn: 0.2 * Math.sin(t * 0.05), f: F, face: cur.face, handR: [0.28, 0.32, 0.15], handL: [-0.28, 0.32, 0.15] }),
      brow: cur.brow,
    };
    return { actors: [{ pose, style: cur.who.style }], camPos: [0.12, 1.38, 1.92], camLook: [0, 1.24, 0] };
  }

  // 16-24s (f480-720): Script Action Beats
  if (F < 720) {
    if (F < 560) {
      const wPose = walker(F, [-1.4, 0, 0], [1.4, 0, 0], 480, 7, T_ANGRY);
      return { actors: [{ pose: wPose, style: SCRIPT_CAST.warden.style }], camPos: [0, 1.25, 4.0], camLook: [wPose.hips[0] * D_SCALE * 0.45, 0.92, 0] };
    }
    if (F < 640) {
      const k = ramp(F, 560, 574);
      const pose: V4Pose = {
        ...stance({ p: [0, 0, 0], turn: 0.25, f: F, face: T_CONFUSED, handR: [0.52 * k + 0.25 * (1 - k), 0.72 * k + 0.3 * (1 - k), 0.42 * k + 0.15 * (1 - k)], handL: [-0.32, 0.32, 0.12] }),
        gripR: "point",
      };
      return { actors: [{ pose, style: SCRIPT_CAST.guard.style }], camPos: [0.35, 1.15, 3.35], camLook: [0.06, 0.95, 0] };
    }
    const k = ramp(F, 640, 654);
    const pose: V4Pose = {
      ...stance({
        p: [0, 0, 0], turn: 0.05, f: F, face: faceChange(T_HAPPY, T_SURPRISED, k),
        handR: [0.42, 0.35 + 0.75 * k, 0.2], handL: [-0.42, 0.35 + 0.75 * k, 0.2],
      }),
      gripR: "open", gripL: "open",
    };
    return { actors: [{ pose, style: SCRIPT_CAST.tech.style }], camPos: [-0.2, 1.18, 3.45], camLook: [0, 0.96, 0] };
  }

  // 24-30s (f720-900): Full 4-character night lineup with slow orbital push-in
  const k = (F - 720) / 180;
  const xs = [-1.65, -0.55, 0.55, 1.65];
  const faces = [T_NEUTRAL, T_SERIOUS, T_CONFUSED, T_SMIRK];
  const actors: ActorEntry[] = CAST_ORDER.map((c, i) => ({
    style: c.style,
    pose: stance({ p: [xs[i] / D_SCALE, 0, 0], turn: 0.12 * Math.sin(F * 0.03 + i), f: F, face: faces[i], handR: [0.3, 0.34, 0.14], handL: [-0.3, 0.34, 0.14] }),
  }));
  return { actors, camPos: [Math.sin(k * 0.6) * 0.8, 1.35, 5.8 - k * 0.9], camLook: [0, 0.95, 0] };
}

const Stage3D: React.FC<{ F: number }> = ({ F }) => {
  const { camera, scene } = useThree();
  const info = segmentInfo(F);
  const st = useMemo(() => stateAt(F), [F]);

  const rig = useMemo(() => {
    const root = new THREE.Group();
    const amb = new THREE.AmbientLight("#dbe6f5", 0.65);
    const key = new THREE.DirectionalLight("#fff1d6", 2.4);
    key.position.set(3.5, 6, 4.5); key.castShadow = true;
    const fill = new THREE.DirectionalLight("#7ea8e8", 0.9);
    fill.position.set(-4, 3, -3);
    const lamp = new THREE.PointLight("#ffd07a", 1.2, 14);
    lamp.position.set(0, 3.0, 1.2);

    const floorMat = new THREE.MeshStandardMaterial({ color: "#445468", roughness: 0.95 });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(4.5, 48), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01; floor.receiveShadow = true;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 2.48, 48),
      new THREE.MeshBasicMaterial({ color: "#e8a43a", transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = -0.005;

    const holder = new THREE.Group();
    root.add(amb, key, fill, lamp, floor, ring, holder);
    return { root, amb, key, lamp, floorMat, holder };
  }, []);

  useEffect(() => {
    scene.add(rig.root);
    return () => { scene.remove(rig.root); };
  }, [scene, rig]);

  useEffect(() => {
    const n = info.night;
    scene.background = new THREE.Color("#263547").lerp(new THREE.Color("#0e1726"), n);
    rig.amb.intensity = 0.65 - 0.22 * n;
    rig.amb.color.set(n > 0.5 ? "#6384bc" : "#dbe6f5");
    rig.key.intensity = 2.4 - 0.7 * n;
    rig.key.color.set(n > 0.5 ? "#9cc2ff" : "#fff1d6");
    rig.lamp.intensity = 1.4 + 6.0 * n;
    rig.floorMat.color.set(n > 0.5 ? "#2d3544" : "#445468");

    camera.position.set(...st.camPos);
    camera.lookAt(...st.camLook);
    (camera as THREE.PerspectiveCamera).fov = 44;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();

    const g = rig.holder;
    while (g.children.length) {
      const c = g.children[0];
      g.remove(c);
      disposeToonV4(c);
    }
    for (const a of st.actors) {
      const ch = buildToonV4(a.pose, a.style);
      ch.scale.setScalar(D_SCALE);
      g.add(ch);
    }
  }, [camera, scene, rig, st, info.night]);

  return null;
};

export const DemoV4: React.FC = () => {
  const F = useCurrentFrame();
  const info = segmentInfo(F);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1b2636" }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} shadows camera={{ fov: 44, near: 0.1, far: 100 }}>
        <Stage3D F={F} />
      </ThreeCanvas>

      <div style={{
        position: "absolute", top: 64, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center",
        fontFamily: "Arial Black, Impact, sans-serif", pointerEvents: "none",
      }}>
        <div style={{
          background: "rgba(18, 22, 32, 0.82)", border: "3px solid #f5c518", borderRadius: 16,
          padding: "12px 32px", color: "#ffffff", fontSize: 32, letterSpacing: 2,
          textShadow: "0 3px 8px rgba(0,0,0,0.6)",
        }}>
          CHARACTER v4.1 · SCRIPT CAST TEST
        </div>
      </div>

      <div style={{
        position: "absolute", bottom: 120, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center",
        fontFamily: "Arial Black, Impact, sans-serif", pointerEvents: "none", textAlign: "center", padding: "0 36px",
      }}>
        <div style={{
          color: "#f5c518", fontSize: 40, letterSpacing: 1.5,
          WebkitTextStroke: "3px #141018", textShadow: "0 6px 14px rgba(0,0,0,0.7)",
        }}>
          {info.section}
        </div>
        <div style={{
          color: "#ffffff", fontSize: 30, marginTop: 8, letterSpacing: 1,
          WebkitTextStroke: "2px #141018", textShadow: "0 4px 10px rgba(0,0,0,0.7)",
        }}>
          {info.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};
