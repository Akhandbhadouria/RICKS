// heater_trap · CAST SHEET: the complete cast, for approval before any story frame.  node scripts/cast_sheet.mjs heater_trap  -> out/heater_trap/cast_*.jpg
//   page 0/2 = everybody turned round · 1/3 = the nine moods · 9 = all of them side by side in one light, to see that they belong together
import React, { useEffect, useMemo } from "react"; import { AbsoluteFill } from "remotion"; import { ThreeCanvas } from "@remotion/three"; import { useFrame, useThree } from "@react-three/fiber"; import * as THREE from "three";
import { BeanCastSheet } from "../../kit/character/bean/BeanCastSheet"; import { BeanStage } from "../../kit/character/bean/stage"; import { perform } from "../../kit/character/bean/style"; import { Performer } from "../../kit/character/bean/moves";
import { CAST, B_SMILE, B_NEUTRAL, B_LAUGH } from "./cast";
const GAP = 1.55, FACES = [B_SMILE, B_LAUGH, B_SMILE, B_NEUTRAL, B_SMILE, B_LAUGH];
const Row: React.FC<{start:number}> = ({start}) => {
  const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera, S = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; scene.background = new THREE.Color("#7f8ba6"); const sun = new THREE.DirectionalLight("#fff3e2", 2.4); sun.position.set(5, 8, 6); scene.add(sun, new THREE.HemisphereLight("#eef2ff", "#8a8070", 1.1));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshBasicMaterial({ color: "#8f9ab2" })); floor.rotation.x = -Math.PI / 2; scene.add(floor); return { sun, beans: new BeanStage(scene, gl) }; }, [scene, gl]);
  useEffect(() => () => S.beans.dispose(), [S]);
  useFrame(() => { cam.fov = 18; cam.aspect = 1920 / 1080; cam.position.set(0, 2.1, 17); cam.lookAt(0, 1.7, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    S.beans.frame(cam, 1, CAST.slice(start,start+4).map((m, i) => { const x = (i - 3 / 2) * GAP; return { id: "r" + i, style: m.style, pose: perform(new Performer([x, 0], -x * 0.05), 12, FACES[i] ?? B_NEUTRAL) }; }), { dir: S.sun.position.clone(), aces: false }); gl.render(scene, cam); }, 1);
  return null; };
const LineUp: React.FC<{start:number}> = ({start}) => <AbsoluteFill style={{ backgroundColor: "#7f8ba6" }}><ThreeCanvas width={1920} height={1080} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 18 }}><Row start={start} /></ThreeCanvas>
  {CAST.slice(start,start+4).map((m, i) => <div key={i} style={{ position: "absolute", top: 985, width: 280, left: 960 + (i - 3 / 2) * GAP * 200.5 - 140, textAlign: "center", font: "700 26px Arial", color: "#fff", textShadow: "0 1px 3px #0009" }}>{start+i + 1}. {m.style.bean.name}</div>)}</AbsoluteFill>;
export const CastSheet: React.FC<{ page?: number }> = ({ page = 0 }) => page >= 9 ? <LineUp start={(page-9)*4} /> : <BeanCastSheet page={page} cast={CAST} />;
