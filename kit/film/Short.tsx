// KIT · THE FILM (the benchmark's frame loop), shared by every short. A short only supplies a FilmSpec:
//   camAt (one continuous camera, kit/camera_path.ts), nightAt (day → night blend), mountWorld (its sets on one map),
//   castAt (actors and props per frame; new shorts set `characters: "bean"`, earlier ones are toon or `"card"`), words (captions) and the audio file. Every frame:
//   camera → light blend + fog/shadow/near plane that follow the camera's height → sea → sets → characters → props.
//   export const MyShort = (p: ShortProps) => <Short spec={SPEC} {...p} />;
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { PostChain } from "./postfx";
import { QUALITY, DEFAULT_QUALITY, type Quality } from "./quality";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../character/build";
import { applySiteLight } from "../character/paint";
import { buildToon, disposeToon, DEFAULT_LOOK, type ToonStyle, type ToonPose } from "../character/toon/build_toon";
import type { Style3 } from "../character/build";
import { BeanStage } from "../character/bean/stage";
import { beanFromToon, isBean, type BeanPose3 } from "../character/bean/style";
import { Sea, type Wave, type SeaColors } from "../sea";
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
  /** the water level (m) at frame F: a tide (default 0, the kit's sea level; croc_swamp) */ level?: (F: number) => number;
  /** smaller or calmer waves (e.g. a swamp, a lake); default the kit's ocean WAVES */ waves?: Wave[];
  /** recolour the water per frame (muddy swamp, green lake): gets the hour's sea colours and the night blend */ recolor?: (c: SeaColors, night: number) => SeaColors;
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
  /** which characters: "bean" (every new short since 2026-12-26: kit/character/bean; a toon style in the cast is redrawn as a bean),
   *  "toon" (shorts made before that; stays the default so they re-render unchanged) or "card" (flat cards; the Alcatraz short).
   *  An actor whose style is a BeanStyle is a bean in any film */
  characters?: "bean" | "toon" | "card";
  /** picture quality (kit/film/quality.ts): "cinema" = new-short preset, "vq1" = legacy post chain, "v1" = the look before.
   *  Finished shorts pin "v1" so they re-render unchanged. */
  quality?: Quality;
  /** words per caption: 1 = one word at a time (the default since 2026-12-15); finished shorts pin 4 (the older chunks) */
  captionWords?: number;
  /** caption distance from the bottom edge in px of a 1920-high frame (default 560 ≈ 70 % height; croc_swamp: 150, the very bottom) */
  captionBottom?: number;
};
export type ShortProps = { captions?: boolean; audio?: boolean };

const Scene: React.FC<{ spec: FilmSpec }> = ({ spec }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate, size } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const Q = QUALITY[spec.quality ?? DEFAULT_QUALITY];
  const W = useMemo(() => {
    texBase(staticFile("tex/")); gl.toneMapping = Q.fx.toneMapping ?? THREE.NeutralToneMapping; gl.localClippingEnabled = true; gl.toneMappingExposure = Q.fx.exposure ?? 1.0;
    scene.userData.gl = gl; const root = new THREE.Group(), L = mountLights(scene, gl), sea = spec.sea === false ? null : new Sea(root, spec.sea?.waves), world = spec.mountWorld(root);
    const chars = new THREE.Group(); chars.userData.vqSkip = true; chars.scale.setScalar(spec.dScale); root.add(chars); scene.add(root);
    const beans = new BeanStage(scene, gl, root);
    return { root, L, sea, world, chars, beans, props: new PropPool(root, spec.makeProp ?? makeProp), load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); Q.world?.(scene); } };
  }, [scene, gl, spec]);
  // the post chain (vq1) takes over drawing; v1 draws plainly
  const post = useMemo(() => Q.post ? new PostChain(gl, scene, cam, size.width, size.height, Q.fx) : null, [gl, scene, cam, size.width, size.height, Q]);
  useFrame(() => { if (post) { const c2 = spec.camAt(F); const fd = new THREE.Vector3(...c2.target).distanceTo(new THREE.Vector3(...c2.pos)); post.render(Q.focus ? Q.focus(fd) : fd); } else gl.render(scene, cam); }, 1);
  const [, setLit] = useState(0);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    // the light was blended before the skies had arrived: a film with kit/env runs this frame once more with them, or the first frame of every render tab is lit differently
    if (scene.userData.settle) { setLit(1); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);

  // 1) the camera: one path, no cuts
  const c = spec.camAt(F), [h0, h1] = spec.heights ?? [4, 40], up = new THREE.Vector3(0, 1, 0), fwd = new THREE.Vector3(...c.target).sub(new THREE.Vector3(...c.pos)).normalize();
  const hi = THREE.MathUtils.smoothstep(c.pos[1], h0, h1);
  cam.position.set(...c.pos); cam.up.copy(up.applyAxisAngle(fwd, THREE.MathUtils.degToRad(c.roll ?? 0))); cam.lookAt(...c.target); cam.fov = c.fov; cam.near = 0.05 + 0.25 * hi; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // 2) light blend; fog and shadow reach follow the camera's height (no jumps)
  const [hA, hB] = spec.hours ?? ["afternoon", "night"], night = spec.nightAt ? spec.nightAt(F) : 0, e = W.L.blend(hA, hB, night);
  W.L.light.fit(cam, 30 + 230 * hi, 14 + 76 * hi); scene.userData.camera = cam;
  { const domes = [...((scene.userData.skyDomes as THREE.Object3D[]) ?? []), ...(W.L.sky ? [W.L.sky.dome] : [])]; for (const d of domes) d.position.copy(cam.position); }
  { const fg = scene.fog as THREE.Fog; fg.near = THREE.MathUtils.lerp(fg.near, 300 + 100 * night, hi); fg.far = THREE.MathUtils.lerp(fg.far, 3000 + 200 * night, hi); }
  W.world.update(F, night, cam);
  Q.perFrame?.(scene, night);
  const t = 3 + F / 30;
  if (W.sea && spec.sea) { W.sea.drift = spec.sea.drift ?? null; W.sea.foam = spec.sea.foam ?? []; W.sea.level = spec.sea.level ? spec.sea.level(F) : 0;
    W.sea.update(t, cam, { ...(spec.sea.recolor ? spec.sea.recolor(e.sea, night) : e.sea), sun: e.sun, sunCol: e.sunCol }); }
  INK.color.set("#24120a").lerp(new THREE.Color("#070b1e"), night);

  // 3) characters and props; a floating actor (a swimmer) rides the waves: the group follows the sea height under it
  const { actors, props } = spec.castAt(F);
  { const fl = W.sea ? actors.find((a) => a.float) : undefined; W.chars.position.y = fl && W.sea ? W.sea.height(fl.pose.hips[0] * spec.dScale, fl.pose.hips[2] * spec.dScale, t) : 0; W.chars.updateMatrixWorld(true); }
  const camD = W.chars.worldToLocal(cam.position.clone());
  const toon = (spec.characters ?? "toon") !== "card", asBean = (a: Actor) => isBean(a.style) ? a.style : spec.characters === "bean" ? beanFromToon(a.style as ToonStyle, a.id) : null;
  useEffect(() => () => W.beans.dispose(), [W]);
  useLayoutEffect(() => {
    const beans = actors.flatMap((a) => { const style = asBean(a); return style ? [{ id: a.id, style, pose: a.pose as BeanPose3, ground: a.ground, shadow: a.shadow }] : []; });
    if (beans.length) { const dawn = (h: Hour) => h === "dawn" ? 1 : h === "afternoon" ? 0.35 : 0, storm = (h: Hour) => h === "night" ? 0.94 : 0, m = (g: (h: Hour) => number) => g(hA) + (g(hB) - g(hA)) * night, back = new THREE.Vector3(); cam.getWorldDirection(back).negate();
      W.beans.frame(cam, spec.dScale, beans, { dir: e.sun.clone().normalize().addScaledVector(back, 0.9).normalize(), air: [m(dawn), m(storm)], aces: Q.post && Q.fx.toneMapping === THREE.ACESFilmicToneMapping, lift: W.chars.position.y }); }
    const gs = actors.filter((a) => !asBean(a)).map((a) => {
      if (toon) { const st = a.style as ToonStyle;
        // v6 and ric: the key light comes from the scene sun's side, biased toward the camera so faces stay lit
        if (["v6", "ric"].includes(st.look ?? DEFAULT_LOOK) && !st.lightDir) { const toCam = new THREE.Vector3(); cam.getWorldDirection(toCam).negate(); const k = e.sun.clone().normalize().addScaledVector(toCam, 0.9).normalize();
          return buildToon(a.pose as ToonPose, { night, ...st, lightDir: [k.x, k.y, k.z] }); }
        return buildToon(a.pose as ToonPose, { night, ...st }); }
      const env: Env = { cam: [camD.x, camD.y, camD.z], light: e.character.key.dir, ground: a.ground, shadow: e.character.shadow, shadowStrength: a.shadow ?? e.character.shadowStrength, shadowLength: e.character.shadowLength };
      return buildCharacter(a.pose, a.style as Style3, env); });
    gs.forEach((g) => W.chars.add(g));
    if (!toon) applySiteLight(W.chars, { color: e.character.color, ambient: e.character.ambient });
    W.props.place(props, cam);
    invalidate();
    return () => { W.beans.group.clear(); gs.forEach((g) => { W.chars.remove(g); toon ? disposeToon(g) : disposeCharacter(g); }); };
  });
  return null;
};

export const Short: React.FC<ShortProps & { spec: FilmSpec }> = ({ spec, captions = true, audio = true }) => (
  <AbsoluteFill style={{ backgroundColor: spec.background ?? "#cfe3f2" }}>
    <ThreeCanvas width={spec.width} height={spec.height} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 4000 }}>
      <Scene spec={spec} />
    </ThreeCanvas>
    {QUALITY[spec.quality ?? DEFAULT_QUALITY].cssVignette && <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(30,20,20,0.3) 100%)", pointerEvents: "none" }} />}
    {captions && <Captions words={spec.words} perChunk={spec.captionWords ?? 1} bottom={spec.captionBottom} />}
    {audio && spec.audio && <Audio src={staticFile(spec.audio)} />}
  </AbsoluteFill>
);
