// bee_wall · CAST SHEET: the complete cast, for approval before any story frame.  node scripts/cast_sheet.mjs bee_wall  -> out/bee_wall/cast_*.jpg
//   page 0/2 = everybody turned round · 1/3 = the nine moods · 4 = the bees · 9 = all of them side by side in one light, to see that they belong together
import React, { useEffect, useMemo } from "react"; import { AbsoluteFill } from "remotion"; import { ThreeCanvas } from "@remotion/three"; import { useFrame, useThree } from "@react-three/fiber"; import * as THREE from "three";
import { BeanCastSheet } from "../../kit/character/bean/BeanCastSheet"; import { BeanStage } from "../../kit/character/bean/stage"; import { perform } from "../../kit/character/bean/style"; import { Performer } from "../../kit/character/bean/moves";
import { Bee } from "./bee";
import { CAST, B_SMILE, B_NEUTRAL, B_LAUGH } from "./cast";
const GAP = 1.55, FACES = [B_SMILE, B_LAUGH, B_SMILE, B_NEUTRAL, B_SMILE, B_LAUGH];
const Row: React.FC = () => {
  const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera, S = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; scene.background = new THREE.Color("#7f8ba6"); const sun = new THREE.DirectionalLight("#fff3e2", 2.4); sun.position.set(5, 8, 6); scene.add(sun, new THREE.HemisphereLight("#eef2ff", "#8a8070", 1.1));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshBasicMaterial({ color: "#8f9ab2" })); floor.rotation.x = -Math.PI / 2; scene.add(floor); return { sun, beans: new BeanStage(scene, gl) }; }, [scene, gl]);
  useEffect(() => () => S.beans.dispose(), [S]);
  useFrame(() => { cam.fov = 18; cam.aspect = 1920 / 1080; cam.position.set(0, 2.1, 17); cam.lookAt(0, 1.7, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    S.beans.frame(cam, 1, CAST.map((m, i) => { const x = (i - (CAST.length - 1) / 2) * GAP; return { id: "r" + i, style: m.style, pose: perform(new Performer([x, 0], -x * 0.05), 12, FACES[i] ?? B_NEUTRAL) }; }), { dir: S.sun.position.clone(), aces: false }); gl.render(scene, cam); }, 1);
  return null; };
const LineUp: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#7f8ba6" }}><ThreeCanvas width={1920} height={1080} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 18 }}><Row /></ThreeCanvas>
  {CAST.map((m, i) => <div key={i} style={{ position: "absolute", top: 985, width: 280, left: 960 + (i - (CAST.length - 1) / 2) * GAP * 200.5 - 140, textAlign: "center", font: "700 26px Arial", color: "#fff", textShadow: "0 1px 3px #0009" }}>{i + 1}. {m.style.bean.name}</div>)}</AbsoluteFill>;
// page 4: the two bees, the same models as in the film
const VIEWS: { queen: boolean; x: number; y: number; ry: number; rx: number; fly: number; s: number }[] = [
  { queen: false, x: -2.85, y: 0.95, ry: 0.75, rx: 0.22, fly: 0, s: 1.7 }, { queen: false, x: -0.95, y: 1.05, ry: 0, rx: 1.25, fly: 0, s: 1.75 }, { queen: false, x: 1.0, y: 1.0, ry: 0.22, rx: 0.05, fly: 0, s: 1.75 }, { queen: false, x: 2.9, y: 0.95, ry: -0.9, rx: 0.3, fly: 1, s: 1.5 },
  { queen: true, x: -2.05, y: -1.1, ry: 1.2, rx: 0.2, fly: 0, s: 1.6 }, { queen: true, x: 0.35, y: -1.3, ry: 0, rx: 1.25, fly: 0, s: 1.4 }, { queen: true, x: 2.75, y: -1.1, ry: 0.7, rx: 0.25, fly: 0, s: 1.6 }];
const Bees: React.FC = () => {
  const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera, S = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; scene.background = new THREE.Color("#7f8ba6"); const sun = new THREE.DirectionalLight("#fff3e2", 3.4); sun.position.set(4, 7, 7); const rim = new THREE.DirectionalLight("#cfe0ff", 1.8); rim.position.set(-6, 3, -4); scene.add(sun, rim, new THREE.HemisphereLight("#eef2ff", "#8a8070", 1.7));
    return VIEWS.map((v) => { const b = new Bee({ queen: v.queen, size: v.s }); b.group.position.set(v.x, v.y, 0); b.group.rotation.set(v.rx, v.ry, 0); b.update(3, { fly: v.fly }); scene.add(b.group); return b; }); }, [scene, gl]);
  void S; useFrame(() => { cam.fov = 18; cam.aspect = 1920 / 1080; cam.position.set(0, 0, 14); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); gl.render(scene, cam); }, 1); return null; };
const BeePage: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#7f8ba6" }}><ThreeCanvas width={1920} height={1080} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 18 }}><Bees /></ThreeCanvas>
  {[["3. worker bee (80,000 of them)", 24], ["4. the queen", 556]].map(([t, y]) => <div key={t} style={{ position: "absolute", top: y as number, left: 40, font: "700 34px Arial", color: "#fff", textShadow: "0 1px 3px #0009" }}>{t}</div>)}</AbsoluteFill>;
export const CastSheet: React.FC<{ page?: number }> = ({ page = 0 }) => page === 9 ? <LineUp /> : page === 4 ? <BeePage /> : <BeanCastSheet page={page} cast={CAST} />;
