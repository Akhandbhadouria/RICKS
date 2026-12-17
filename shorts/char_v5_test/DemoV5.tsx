// ISOLATED TEST PIPELINE · 30-SECOND CHARACTER v5 SHOWCASE (900 frames @ 30fps, 1080x1920)
// Flat 2D Pill Body + Stick Hands & Legs inside a 3D Stylized Prison Yard World
import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildToonV5, disposeToonV5, SCRIPT_CAST_V5, type V5Style, type V5Pose } from "./build_v5";
import { actingKit } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import {
  T_NEUTRAL, T_HAPPY, T_SURPRISED, T_CONFUSED, T_ANGRY, T_SERIOUS,
} from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";

export const WIDTH = 1080, HEIGHT = 1920, FPS = 30, FRAMES = 900;
const D_SCALE = 0.62;

const { stance, walker } = actingKit({
  places: { stage: [0, 0, 0] as const },
  dScale: D_SCALE,
  camAt: () => ({ pos: [0, 1.15, 3.6] as [number, number, number], target: [0, 0.92, 0] as [number, number, number], fov: 44, roll: 0 }),
});

const T_DEADPAN: Face = { eyes: "ref", lid: 0.44, look: [0.1, 0], mouth: T_NEUTRAL.mouth, brows: { ang: -0.04, height: 0 } };
const T_SMIRK: Face = { eyes: "ref", lid: 0.42, look: [0.18, 0], mouth: "smirk", brows: { ang: -0.1, height: 0.005 } };
const T_SLEEP: Face = { eyes: "line", mouth: "dopen", brows: { ang: 0.08, height: 0.006 } };

const CAST_ORDER = [SCRIPT_CAST_V5.prisoner, SCRIPT_CAST_V5.warden, SCRIPT_CAST_V5.guard, SCRIPT_CAST_V5.tech];

const EXPR_LIST: { name: string; caption: string; face: Face; brow?: number; who: typeof SCRIPT_CAST_V5.prisoner; intense?: boolean; sweat?: boolean }[] = [
  { name: "PRISONER · SLEEPING", caption: "sleeping peacefully", face: T_SLEEP, who: SCRIPT_CAST_V5.prisoner },
  { name: "PRISONER · DEADPAN", caption: "every night", face: T_DEADPAN, who: SCRIPT_CAST_V5.prisoner },
  { name: "WARDEN · SERIOUS", caption: "watched him", face: T_SERIOUS, who: SCRIPT_CAST_V5.warden },
  { name: "WARDEN · SHOCKED!", caption: "empty cell?!", face: T_SURPRISED, who: SCRIPT_CAST_V5.warden, intense: true, sweat: true },
  { name: "GUARD · CONFUSED", caption: "no tunnels", face: T_CONFUSED, brow: 0.85, who: SCRIPT_CAST_V5.guard },
  { name: "GUARD · DEADPAN", caption: "broken locks", face: T_DEADPAN, who: SCRIPT_CAST_V5.guard },
  { name: "TECH · SLY GRIN", caption: "the technician", face: T_HAPPY, who: SCRIPT_CAST_V5.tech },
  { name: "TECH · CAUGHT!", caption: "real criminal", face: T_SURPRISED, who: SCRIPT_CAST_V5.tech, intense: true, sweat: true },
];

export function segmentInfoV5(F: number): { section: string; sub: string; caption: string; night: number } {
  if (F < 240) {
    const idx = Math.min(3, Math.floor(F / 60));
    const caps = ["the prisoner", "the warden", "the guard", "the tech"];
    return { section: "01 · FLAT 2D PILL CAST", sub: CAST_ORDER[idx].label, caption: caps[idx], night: 0 };
  }
  if (F < 480) {
    const idx = Math.min(EXPR_LIST.length - 1, Math.floor((F - 240) / 30));
    return { section: "02 · 2D EXPRESSIONS & MUSTACHES", sub: EXPR_LIST[idx].name, caption: EXPR_LIST[idx].caption, night: 0 };
  }
  if (F < 720) {
    const sub = F < 560 ? "WARDEN RUSHING TO CELL" : F < 640 ? "GUARD INVESTIGATING" : "TECH CAUGHT RED-HANDED";
    const cap = F < 560 ? "he rushed in" : F < 640 ? "nothing here" : "caught him!";
    return { section: "03 · STICK LIMB ACTION", sub, caption: cap, night: ramp(F, 640, 680) * 0.85 };
  }
  return { section: "04 · FULL 4-CHARACTER LINEUP", sub: "PRISONER · WARDEN · GUARD · TECH", caption: "who escaped?", night: 0.85 };
}

type ActorEntry = { pose: V5Pose; style: V5Style };

export function stateAtV5(F: number): { actors: ActorEntry[]; camPos: [number, number, number]; camLook: [number, number, number] } {
  // 0-8s (f0-240): 60f per character with smooth 2.5D showcase sway (±38° so flat 2D look shines!)
  if (F < 240) {
    const idx = Math.min(3, Math.floor(F / 60));
    const lt = F % 60;
    const a = Math.sin((lt / 60) * Math.PI * 2) * 0.58;
    const face = idx === 1 ? T_SERIOUS : idx === 2 ? T_CONFUSED : idx === 3 ? T_SMIRK : T_DEADPAN;
    const pose: V5Pose = stance({ p: [0, 0, 0], turn: a, f: F, face, handR: [0.42, 0.42, 0.16], handL: [-0.42, 0.42, 0.16] });
    return { actors: [{ pose, style: CAST_ORDER[idx].style }], camPos: [0, 1.12, 3.65], camLook: [0, 0.90, 0] };
  }

  // 8-16s (f240-480): Close-up 2D vector faces, half-lidded eyes, mustaches, glasses, sweat drops
  if (F < 480) {
    const t = F - 240;
    const idx = Math.min(EXPR_LIST.length - 1, Math.floor(t / 30));
    const cur = EXPR_LIST[idx];
    const pose: V5Pose = {
      ...stance({ p: [0, 0, 0], turn: 0.16 * Math.sin(t * 0.08), f: F, face: cur.face, handR: [0.36, 0.36, 0.15], handL: [-0.36, 0.36, 0.15] }),
      brow: cur.brow,
    };
    const style: V5Style = { ...cur.who.style, intenseEyes: cur.intense, sweat: cur.sweat };
    return { actors: [{ pose, style }], camPos: [0.08, 1.32, 2.05], camLook: [0, 1.18, 0] };
  }

  // 16-24s (f480-720): Stick-limb action beats (rushing walk, pointing, caught hands-up!)
  if (F < 720) {
    if (F < 560) {
      const wPose = walker(F, [-1.35, 0, 0], [1.35, 0, 0], 480, 7, T_ANGRY);
      return { actors: [{ pose: wPose, style: SCRIPT_CAST_V5.warden.style }], camPos: [0, 1.22, 4.1], camLook: [wPose.hips[0] * D_SCALE * 0.45, 0.92, 0] };
    }
    if (F < 640) {
      const k = ramp(F, 560, 574);
      const pose: V5Pose = {
        ...stance({ p: [0, 0, 0], turn: 0.22, f: F, face: T_CONFUSED, handR: [0.58 * k + 0.32 * (1 - k), 0.78 * k + 0.35 * (1 - k), 0.38 * k + 0.15 * (1 - k)], handL: [-0.38, 0.36, 0.12] }),
        gripR: "point",
      };
      return { actors: [{ pose, style: SCRIPT_CAST_V5.guard.style }], camPos: [0.28, 1.15, 3.45], camLook: [0.04, 0.94, 0] };
    }
    const k = ramp(F, 640, 654);
    const pose: V5Pose = {
      ...stance({
        p: [0, 0, 0], turn: 0.05, f: F, face: faceChange(T_HAPPY, T_SURPRISED, k),
        handR: [0.46, 0.35 + 0.82 * k, 0.18], handL: [-0.46, 0.35 + 0.82 * k, 0.18],
      }),
      gripR: "open", gripL: "open",
    };
    const caughtStyle: V5Style = { ...SCRIPT_CAST_V5.tech.style, intenseEyes: k > 0.5, sweat: k > 0.5 };
    return { actors: [{ pose, style: caughtStyle }], camPos: [-0.12, 1.18, 3.55], camLook: [0, 0.95, 0] };
  }

  // 24-30s (f720-900): ALL 4 characters fitting cleanly side-by-side inside the 9:16 portrait frame!
  const k = (F - 720) / 180;
  const xs = [-1.08, -0.36, 0.36, 1.08];
  const faces = [T_DEADPAN, T_SERIOUS, T_CONFUSED, T_SMIRK];
  const actors: ActorEntry[] = CAST_ORDER.map((c, i) => ({
    style: c.style,
    pose: stance({ p: [xs[i] / D_SCALE, 0, 0], turn: 0.14 * Math.sin(F * 0.04 + i), f: F, face: faces[i], handR: [0.34, 0.38, 0.14], handL: [-0.34, 0.38, 0.14] }),
  }));
  return { actors, camPos: [Math.sin(k * 0.7) * 0.35, 1.28, 6.2 - k * 0.55], camLook: [0, 0.92, 0] };
}

/** Stylized 3D Prison Brick Wall + Floor (creates the signature 2.5D contrast against the flat 2D characters!) */
export function build3DPrisonBackdrop(): { root: THREE.Group; amb: THREE.AmbientLight; key: THREE.DirectionalLight; lamp: THREE.PointLight; wallMat: THREE.MeshStandardMaterial } {
  const root = new THREE.Group();
  const amb = new THREE.AmbientLight("#e4edf8", 0.78);
  const key = new THREE.DirectionalLight("#fff2d6", 2.2);
  key.position.set(3.5, 6.5, 5.0); key.castShadow = true;
  const fill = new THREE.DirectionalLight("#7aa8e8", 0.75);
  fill.position.set(-4, 3, -2);
  const lamp = new THREE.PointLight("#ffd07a", 1.2, 14);
  lamp.position.set(0, 3.2, 1.6);

  // Stylized brick texture for 3D back wall
  const bc = document.createElement("canvas");
  bc.width = 512; bc.height = 512;
  const bg = bc.getContext("2d")!;
  bg.fillStyle = "#8a8e99"; bg.fillRect(0, 0, 512, 512);
  bg.strokeStyle = "#484c56"; bg.lineWidth = 4;
  for (let row = 0; row < 8; row++) {
    const y = row * 64;
    const off = (row % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const shade = 132 + ((row * 17 + col * 31) % 24);
      bg.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 8})`;
      bg.fillRect(col * 128 + off + 2, y + 2, 124, 60);
      bg.strokeRect(col * 128 + off, y, 128, 64);
    }
  }
  const brickTex = new THREE.CanvasTexture(bc);
  brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping;
  brickTex.repeat.set(3, 2);
  brickTex.colorSpace = THREE.SRGBColorSpace;

  const wallMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.92 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(10, 6.5, 0.4), wallMat);
  wall.position.set(0, 3.2, -2.2); wall.receiveShadow = true;

  // Barred prison cell window on the 3D wall
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.18), new THREE.MeshStandardMaterial({ color: "#2d323e", roughness: 0.8 }));
  winFrame.position.set(0, 2.35, -1.96);
  const winSky = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.92), new THREE.MeshBasicMaterial({ color: "#365682" }));
  winSky.position.set(0, 2.35, -1.86);
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.0, 8), new THREE.MeshStandardMaterial({ color: "#1d2028", metalness: 0.4, roughness: 0.5 }));
    bar.position.set(i * 0.25, 2.35, -1.83);
    root.add(bar);
  }

  // Stylized concrete floor with subtle tile seams
  const fc = document.createElement("canvas");
  fc.width = 512; fc.height = 512;
  const fg = fc.getContext("2d")!;
  fg.fillStyle = "#6c7585"; fg.fillRect(0, 0, 512, 512);
  fg.strokeStyle = "#4c5462"; fg.lineWidth = 4;
  for (let i = 0; i < 512; i += 128) {
    fg.beginPath(); fg.moveTo(i, 0); fg.lineTo(i, 512); fg.stroke();
    fg.beginPath(); fg.moveTo(0, i); fg.lineTo(512, i); fg.stroke();
  }
  const floorTex = new THREE.CanvasTexture(fc);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(4, 4);
  floorTex.colorSpace = THREE.SRGBColorSpace;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0; floor.receiveShadow = true;

  root.add(amb, key, fill, lamp, wall, winFrame, winSky, floor);
  return { root, amb, key, lamp, wallMat };
}

const Stage3DV5: React.FC<{ F: number }> = ({ F }) => {
  const { camera, scene } = useThree();
  const info = segmentInfoV5(F);
  const st = useMemo(() => stateAtV5(F), [F]);

  const rig = useMemo(() => {
    const bg = build3DPrisonBackdrop();
    const holder = new THREE.Group();
    bg.root.add(holder);
    return { ...bg, holder };
  }, []);

  useEffect(() => {
    scene.add(rig.root);
    return () => { scene.remove(rig.root); };
  }, [scene, rig]);

  useEffect(() => {
    const n = info.night;
    scene.background = new THREE.Color("#2b3b52").lerp(new THREE.Color("#0e1726"), n);
    rig.amb.intensity = 0.78 - 0.35 * n;
    rig.amb.color.set(n > 0.5 ? "#5a7ab8" : "#e4edf8");
    rig.key.intensity = 2.2 - 0.9 * n;
    rig.lamp.intensity = 1.2 + 5.5 * n;

    camera.position.set(...st.camPos);
    camera.lookAt(...st.camLook);
    (camera as THREE.PerspectiveCamera).fov = 44;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();

    const g = rig.holder;
    while (g.children.length) {
      const c = g.children[0];
      g.remove(c);
      disposeToonV5(c);
    }
    const lDir: [number, number, number] = n > 0.5 ? [0.78, 0.55, 0.35] : [0.82, 0.44, 0.36];
    for (const a of st.actors) {
      const ch = buildToonV5(a.pose, { ...a.style, lightDir: lDir, night: n });
      ch.scale.setScalar(D_SCALE);
      g.add(ch);
    }
  }, [camera, scene, rig, st, info.night]);

  return null;
};

export const DemoV5: React.FC = () => {
  const F = useCurrentFrame();
  const info = segmentInfoV5(F);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1b2636" }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} shadows camera={{ fov: 44, near: 0.1, far: 100 }}>
        <Stage3DV5 F={F} />
      </ThreeCanvas>

      <div style={{
        position: "absolute", top: 64, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center",
        fontFamily: "Arial Black, Impact, sans-serif", pointerEvents: "none",
      }}>
        <div style={{
          background: "rgba(18, 22, 32, 0.84)", border: "3px solid #f5c518", borderRadius: 16,
          padding: "12px 32px", color: "#ffffff", fontSize: 30, letterSpacing: 1.8,
        }}>
          CHARACTER v5 · FLAT 2D PILL + STICK LIMBS
        </div>
      </div>

      {/* Viral Shorts Bold White Stroked Caption (exact reference style!) */}
      <div style={{
        position: "absolute", bottom: 390, left: 0, right: 0, display: "flex", justifyContent: "center",
        fontFamily: "Arial Black, Impact, sans-serif", pointerEvents: "none",
      }}>
        <div style={{
          color: "#ffffff", fontSize: 66, fontWeight: 900,
          WebkitTextStroke: "5px #111111", paintOrder: "stroke fill",
          textShadow: "0 8px 16px rgba(0,0,0,0.65)",
        }}>
          {info.caption}
        </div>
      </div>

      <div style={{
        position: "absolute", bottom: 110, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center",
        fontFamily: "Arial Black, Impact, sans-serif", pointerEvents: "none", textAlign: "center", padding: "0 36px",
      }}>
        <div style={{
          color: "#f5c518", fontSize: 38, letterSpacing: 1.4,
          WebkitTextStroke: "3px #141018", textShadow: "0 6px 14px rgba(0,0,0,0.7)",
        }}>
          {info.section}
        </div>
        <div style={{
          color: "#ffffff", fontSize: 28, marginTop: 8, letterSpacing: 1,
          WebkitTextStroke: "2px #141018", textShadow: "0 4px 10px rgba(0,0,0,0.7)",
        }}>
          {info.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};
