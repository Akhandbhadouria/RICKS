// THE CAST SHEET for bean characters: show it for cast approval before any story frame.
//   (a cast of more than four goes on: pages 2 and 3 show characters 5-8, and so on)
//   page 0: every character from the front, three-quarter, side, back and three-quarter back · page 1: every character in all nine moods
import React, { useEffect, useMemo } from "react";
import { AbsoluteFill } from "remotion"; import { ThreeCanvas } from "@remotion/three"; import { useFrame, useThree } from "@react-three/fiber"; import * as THREE from "three";
import { MOODS } from "./material"; import { BeanStage, type BeanCue } from "./stage"; import { B_NEUTRAL, perform, type BeanStyle } from "./style"; import { Performer } from "./moves";
export type BeanMember = { style: BeanStyle; /** clothes, hair and skin in words */ note?: string };
const TURNS = [0, 0.75, Math.PI / 2, Math.PI, -2.4], SHOWN = 4;
const Inner: React.FC<{ page: number; cast: BeanMember[]; w: number; h: number }> = ({ page, cast, w, h }) => {
  const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera, S = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; /* the films' tone curve: the main character's skin is made for it */ scene.background = new THREE.Color("#7f8ba6"); const sun = new THREE.DirectionalLight("#fff3e2", 2.4); sun.position.set(5, 8, 6); scene.add(sun, new THREE.HemisphereLight("#eef2ff", "#8a8070", 1.1));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshBasicMaterial({ color: "#8f9ab2" })); floor.rotation.x = -Math.PI / 2; scene.add(floor); return { sun, floor, beans: new BeanStage(scene, gl) }; }, [scene, gl]);
  useEffect(() => () => S.beans.dispose(), [S]);
  useFrame(() => {   // priority 1: this draws instead of the default render
    const cols = page ? MOODS.length : TURNS.length * Math.min(2, cast.length), rows = page ? Math.min(SHOWN, cast.length) : Math.ceil(Math.min(SHOWN, cast.length) / 2), cw = w / cols, ch = h / rows; gl.autoClear = false; gl.setScissorTest(true);
    // one cell at a time: every figure gets the same lens, so sizes compare
    for (let i = 0; i < cols * rows; i++) { const c = i % cols, r = Math.floor(i / cols), k = page ? r : r * 2 + Math.floor(c / TURNS.length), m = cast[k]; gl.setViewport(c * cw, h - (r + 1) * ch, cw, ch); gl.setScissor(c * cw, h - (r + 1) * ch, cw, ch);
      const turn = page ? 0.12 : TURNS[c % TURNS.length], face = page ? { ...B_NEUTRAL, mood: MOODS[c], mouthOpen: 0.7 } : B_NEUTRAL, cue: BeanCue[] = m ? [{ id: "m" + k, style: m.style, pose: perform(new Performer([0, 0], turn), 12, face) }] : [];
      cam.fov = page ? 14 : 20; cam.aspect = cw / ch; const tall = page ? 1.75 : 4.1, wide = page ? 1.5 : 1.75, y = page ? 2.85 * (m?.style.bean.size ?? 1) : 1.72, d = Math.max(tall, wide / cam.aspect) / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, y + (page ? 0.1 : 0.35), d); cam.lookAt(0, y, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      S.beans.frame(cam, 1, cue, { dir: S.sun.position.clone(), aces: false }); gl.clear(); gl.render(scene, cam); }
    S.beans.group.clear(); gl.setScissorTest(false);
  }, 1);
  return null;
};
export const BeanCastSheet: React.FC<{ page?: number; cast: BeanMember[] }> = ({ page: sheet = 0, cast: all }) => { const first = Math.floor(sheet / 2) * SHOWN, page = sheet % 2, cast = all.slice(first); const w = 1920, h = 1080, shown = cast.slice(0, SHOWN), two = shown.length > 1; return (
  <AbsoluteFill style={{ backgroundColor: "#7f8ba6" }}>
    <ThreeCanvas width={w} height={h} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 20 }}><Inner page={page} cast={cast} w={w} h={h} /></ThreeCanvas>
    {shown.map((m, i) => <div key={i} style={{ position: "absolute", left: page ? 14 : (i % 2) * (two ? w / 2 : 0) + 14, top: page ? i * h / shown.length + 8 : Math.floor(i / 2) * h / Math.ceil(shown.length / 2) + 8, font: "700 21px Arial", color: "#fff", textShadow: "0 1px 3px #0009" }}>{`${first + i + 1}. ${m.style.bean.name || "?"}${m.note ? " · " + m.note : ""}`}</div>)}
  </AbsoluteFill>); };
