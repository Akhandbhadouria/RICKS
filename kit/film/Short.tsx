// KIT · THE FILM (the benchmark's frame loop), shared by every short. A short only supplies a FilmSpec:
//   camAt (one continuous camera, kit/camera_path.ts), nightAt (day → night blend), mountWorld (its sets on one map),
//   castAt (actors and props per frame; toon characters by default, `characters: "card"` for the flat cards), words (captions) and the audio file. Every frame:
//   camera → light blend + fog/shadow/near plane that follow the camera's height → sea → sets → characters → props.
//   export const MyShort = (p: ShortProps) => <Short spec={SPEC} {...p} />;
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../character/build";
import { applySiteLight } from "../character/paint";
import { buildToon, disposeToon, type ToonStyle, type ToonPose } from "../character/toon/build_toon";
import type { Style3 } from "../character/build";
import { Sea } from "../sea";
import { INK } from "../ink";
import { texBase, texturesReady } from "../materials";
import { mountLights, skyUrls, type Hour } from "./lights";
import { PropPool, makeProp } from "./props";
import { Captions, type Word } from "./Captions";
import type { Actor, Prop } from "./acting";

export type CamFrame = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll?: number };
export type WorldHandle = { update: (F: number, night: number, cam: THREE.Camera) => void };
export type SeaSpec = {
  /** foam capsules (world x/z): shores, rocks, hulls */ foam?: { a: [number, number]; b: [number, number]; r: number }[];
  /** flowing water: displacement at time t (s), or null */ drift?: ((t: number) => [number, number]) | null;
};
export type FilmSpec = {
  width: number; height: number; dScale: number; words: Word[];
  /** audio in public/ (the voice + earshot mix) */ audio?: string;
  camAt: (F: number) => CamFrame;
  /** 0 = first hour, 1 = second hour (blended); default afternoon → night */ nightAt?: (F: number) => number; hours?: [Hour, Hour];
  mountWorld: (root: THREE.Group) => WorldHandle;
  castAt: (F: number) => { actors: Actor[]; props: Prop[] };
  /** the sea around the camera (radius 3 km); false for an inland film */ sea?: SeaSpec | false;
  makeProp?: (kind: string) => THREE.Group;
  /** camera height (m) where the look goes from "on the ground" to "high over the land" */ heights?: [number, number];
  background?: string;
  /** which characters: "toon" (the default: 3D toon after docs/toon_reference.webp) or "card" (flat cards; the Alcatraz short) */
  characters?: "toon" | "card";
};
export type ShortProps = { captions?: boolean; audio?: boolean };

const Scene: React.FC<{ spec: FilmSpec }> = ({ spec }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => {
    texBase(staticFile("tex/")); gl.toneMapping = THREE.NeutralToneMapping; gl.localClippingEnabled = true; gl.toneMappingExposure = 1.0;
    const root = new THREE.Group(), L = mountLights(scene, gl), sea = spec.sea === false ? null : new Sea(root), world = spec.mountWorld(root);
    const chars = new THREE.Group(); chars.scale.setScalar(spec.dScale); root.add(chars); scene.add(root);
    return { root, L, sea, world, chars, props: new PropPool(root, spec.makeProp ?? makeProp), load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); } };
  }, [scene, gl, spec]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);

  // 1) the camera: one path, no cuts
  const c = spec.camAt(F), [h0, h1] = spec.heights ?? [4, 40], up = new THREE.Vector3(0, 1, 0), fwd = new THREE.Vector3(...c.target).sub(new THREE.Vector3(...c.pos)).normalize();
  const hi = THREE.MathUtils.smoothstep(c.pos[1], h0, h1);
  cam.position.set(...c.pos); cam.up.copy(up.applyAxisAngle(fwd, THREE.MathUtils.degToRad(c.roll ?? 0))); cam.lookAt(...c.target); cam.fov = c.fov; cam.near = 0.05 + 0.25 * hi; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // 2) light blend; fog and shadow reach follow the camera's height (no jumps)
  const [hA, hB] = spec.hours ?? ["afternoon", "night"], night = spec.nightAt ? spec.nightAt(F) : 0, e = W.L.blend(hA, hB, night);
  W.L.light.fit(cam, 30 + 230 * hi, 14 + 76 * hi); scene.userData.camera = cam;
  { const fg = scene.fog as THREE.Fog; fg.near = THREE.MathUtils.lerp(fg.near, 300 + 100 * night, hi); fg.far = THREE.MathUtils.lerp(fg.far, 3000 + 200 * night, hi); }
  W.world.update(F, night, cam);
  const t = 3 + F / 30;
  if (W.sea && spec.sea) { W.sea.drift = spec.sea.drift ?? null; W.sea.foam = spec.sea.foam ?? []; W.sea.update(t, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol }); }
  INK.color.set("#24120a").lerp(new THREE.Color("#070b1e"), night);

  // 3) characters and props; a floating actor (a swimmer) rides the waves: the group follows the sea height under it
  const { actors, props } = spec.castAt(F);
  { const fl = W.sea ? actors.find((a) => a.float) : undefined; W.chars.position.y = fl && W.sea ? W.sea.height(fl.pose.hips[0] * spec.dScale, fl.pose.hips[2] * spec.dScale, t) : 0; W.chars.updateMatrixWorld(true); }
  const camD = W.chars.worldToLocal(cam.position.clone());
  const toon = (spec.characters ?? "toon") === "toon";
  useLayoutEffect(() => {
    const gs = actors.map((a) => {
      if (toon) return buildToon(a.pose as ToonPose, a.style as ToonStyle);
      const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.character.key.dir, ground: a.ground, shadow: e.character.shadow, shadowStrength: a.shadow ?? e.character.shadowStrength, shadowLength: e.character.shadowLength };
      return buildCharacter(a.pose, a.style as Style3, env); });
    gs.forEach((g) => W.chars.add(g));
    if (!toon) applySiteLight(W.chars, { color: e.character.color, ambient: e.character.ambient });
    W.props.place(props, cam);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); toon ? disposeToon(g) : disposeCharacter(g); });
  });
  return null;
};

export const Short: React.FC<ShortProps & { spec: FilmSpec }> = ({ spec, captions = true, audio = true }) => (
  <AbsoluteFill style={{ backgroundColor: spec.background ?? "#cfe3f2" }}>
    <ThreeCanvas width={spec.width} height={spec.height} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 4000 }}>
      <Scene spec={spec} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(30,20,20,0.3) 100%)", pointerEvents: "none" }} />
    {captions && <Captions words={spec.words} />}
    {audio && spec.audio && <Audio src={staticFile(spec.audio)} />}
  </AbsoluteFill>
);
