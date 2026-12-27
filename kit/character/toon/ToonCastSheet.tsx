// KIT · TOON CAST SHEET: check a cast against the reference board (docs/toon_reference.webp) before animating.
// page 0 = the lead's turnaround (front, 3/4, side, 3/4 back, back) + the rest of the cast in a row + the lead large;
// page 1 = the lead's nine expressions.
//   <Composition id="CastSheet" component={ToonCastSheet} defaultProps={{ page: 0, lead: HERO, cast: [...] }} width={1920} height={1080} durationInFrames={1} fps={30} />
import React, { useLayoutEffect } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { local, type Face, type V3 } from "../skeleton";
import { DEFAULT_LOOK, buildToon, disposeToon, type ToonStyle, type ToonPose } from "./build_toon";
import { EXPRS, T_NEUTRAL } from "./faces";

const stand = (x: number, z: number, turn: number, face: Face, extra: Partial<ToonPose> = {}): ToonPose => { const h: V3 = [x, 1.21, z];
  return { hips: h, turn, footR: { p: local([x, 0.034, z], turn, 0.2, 0, 0), heading: turn }, footL: { p: local([x, 0.034, z], turn, -0.2, 0, 0), heading: turn },
    handR: local(h, turn, 0.52, 0.12, 0.05), handL: local(h, turn, -0.52, 0.12, 0.05), face, ...extra }; };

export type SheetMember = { style: ToonStyle; face?: Face };
/** light: "studio" (the reference board's grey) or a test rig like the kit's hours (kit/film/lights.ts): "day" (warm sun from
 *  behind-left, sky fill), "night" (moonlight blue), "lamp" (night + a warm lamp beside the cast); these add a ground with shadows */
export type SheetLight = "studio" | "day" | "night" | "lamp" | "indoor";
const Inner: React.FC<{ page: number; lead: ToonStyle; cast: SheetMember[]; light?: SheetLight }> = ({ page, lead, cast, light = "studio" }) => {
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  if (page === 2 || page === 4) { cam.position.set(0, -0.6, 12.5); cam.lookAt(0, -0.95, 0); cam.fov = 30; } else if (page === 3) { cam.position.set(0, 1.9, 12.5); cam.lookAt(0, 0.9, 0); cam.fov = 30; } else if (page === 0) { cam.position.set(0, 1.4, 17); cam.lookAt(0, 0.1, 0); cam.fov = 30; } else { cam.position.set(0, -0.1, 11.5); cam.lookAt(0, -0.1, 0); cam.fov = 30; }
  cam.updateProjectionMatrix();
  useLayoutEffect(() => {
    gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.enabled = light !== "studio"; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = env;
    const rig: Record<SheetLight, { bg: string; sky: string; gnd: string; hemi: number; sun: string; sunI: number; sunP: [number, number, number]; env: number; floor: string }> = {
      studio: { bg: "#7f8496", sky: "#eef2ff", gnd: "#8a8070", hemi: 1.1, sun: "#fff3e2", sunI: 2.4, sunP: [4, 8, 7], env: 0.55, floor: "" },
      day: { bg: "#8fbbe8", sky: "#cfe0ff", gnd: "#9a8a62", hemi: 1.25, sun: "#fff0d6", sunI: 3.4, sunP: [-6, 7, -5], env: 0.5, floor: "#7fae4f" },
      night: { bg: "#101a3c", sky: "#4a5f9e", gnd: "#141a2c", hemi: 0.75, sun: "#86a2ff", sunI: 1.15, sunP: [7, 6, -4], env: 0.12, floor: "#2c3a52" },
      lamp: { bg: "#0c1430", sky: "#3c4f8a", gnd: "#10141f", hemi: 0.55, sun: "#86a2ff", sunI: 0.8, sunP: [7, 6, -4], env: 0.08, floor: "#3a3530" },
      // a room at dusk: warm tungsten bounce, a cool window from the right, a fireplace low on the left
      indoor: { bg: "#3b2a22", sky: "#ffcf9a", gnd: "#3a2418", hemi: 0.5, sun: "#9ec4ff", sunI: 0.9, sunP: [7, 5, 4], env: 0.1, floor: "#6b4a30" } };
    const R = rig[light]; scene.background = new THREE.Color(R.bg); scene.environmentIntensity = R.env;
    const sun = new THREE.DirectionalLight(R.sun, R.sunI); sun.position.set(...R.sunP); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 6, bottom: -6 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
    const L: THREE.Object3D[] = [new THREE.HemisphereLight(R.sky, R.gnd, R.hemi), sun];
    if (light === "indoor") { const fire = new THREE.PointLight("#ff7a2a", 32, 12, 1.3); fire.position.set(-5.2, -1.6, 2.2); fire.castShadow = true; fire.shadow.bias = -0.002; fire.shadow.normalBias = 0.03; L.push(fire);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: "#ff9a40" })); glow.position.set(-6.6, -2.0, 1.0); L.push(glow); }
    if (light === "lamp") { const lamp = new THREE.PointLight("#ffb466", 26, 9, 1.4); lamp.position.set(-3.4, 0.2, 1.8); lamp.castShadow = true; lamp.shadow.bias = -0.002; lamp.shadow.normalBias = 0.03; L.push(lamp);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffd9a0" })); bulb.position.copy(lamp.position); L.push(bulb); }
    if (R.floor) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ color: R.floor, roughness: 0.95 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -2.25; fl.receiveShadow = true; L.push(fl); }
    L.forEach((l) => scene.add(l));
    const gs: THREE.Object3D[] = [];
    const put = (sty: ToonStyle, p: ToonPose, at: [number, number, number], s = 1) => { const g = buildToon(p, sty); g.position.set(...at); g.scale.setScalar(s); scene.add(g); gs.push(g); };
    if (page === 3) {   // page 3: three of the cast close (head, face, chin, hair, collar), for the face check
      cast.slice(0, 3).forEach((o, i) => put(o.style, stand(0, 0, 0.3 - i * 0.3, o.face ?? T_NEUTRAL), [-4.1 + i * 4.1, -2.25, 0], 1.9));
    } else if (page === 4) {   // page 4: turnaround, two characters, each front · three-quarter · side
      cast.slice(0, 2).forEach((o, k) => [0, 0.8, Math.PI / 2].forEach((turn, j) =>
        put(o.style, stand(0, 0, turn, o.face ?? T_NEUTRAL), [-5.3 + (k * 3 + j) * 2.12, -2.25, 0], 0.98)));
    } else if (page === 2) {   // page 2: the cast in one row, standing on the ground, large (for the lighting tests)
      cast.slice(0, 6).forEach((o, i) => put(o.style, stand(0, 0, 0.25 - i * 0.1, o.face ?? T_NEUTRAL), [-5.25 + i * 2.1, -2.25, 0], 0.98));
    } else if (page === 0) {
      [0, 0.75, 1.57, 2.4, Math.PI].forEach((t, i) => put(lead, stand(0, 0, t, T_NEUTRAL), [-7 + i * 1.6, 1.4, 0], 0.5));
      cast.slice(0, 6).forEach((o, i) => put(o.style, stand(0, 0, 0.15, o.face ?? T_NEUTRAL), [-4.4 + i * 1.75, -1.75, 0], 0.5));
      put(lead, stand(0, 0, 0.25, T_NEUTRAL, { handR: local([0, 1.21, 0], 0.25, 0.55, 1.95, -0.2), gripR: "fist" }), [6.6, -1.75, 0], 0.95);
    } else {
      const ric = (lead.look ?? DEFAULT_LOOK) === "ric";
      const tall = lead.look === "v3";   // v3 bodies are taller: the nine expressions in one row instead of a 3 x 3 grid
      Object.values(EXPRS).forEach((e, i) => { const c = i % 3, r = Math.floor(i / 3);
        put(lead, { ...stand(0, 0, 0, e.face), fx: e.fx ?? null, brow: e.brow }, tall ? [(i - 4) * 1.25, -1.7, 0] : [(c - 1) * 1.7, (1 - r) * 1.75 - (ric ? 1.2 : 1.6), 0], ric ? 0.47 : 0.5); });
    }
    invalidate();
    return () => { gs.forEach((g) => { scene.remove(g); disposeToon(g); }); L.forEach((l) => scene.remove(l)); pm.dispose(); };
  });
  return null;
};
export const ToonCastSheet: React.FC<{ page: number; lead: ToonStyle; cast: SheetMember[]; light?: SheetLight }> = ({ page, lead, cast, light }) => (
  <AbsoluteFill><ThreeCanvas width={1920} height={1080} camera={{ fov: 30 }} gl={{ antialias: true }} shadows><Inner page={page} lead={lead} cast={cast} light={light} /></ThreeCanvas></AbsoluteFill>
);
