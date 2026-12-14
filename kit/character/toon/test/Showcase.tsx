// KIT · TOON LOOK v2 SHOWCASE (preview only, nothing in the pipeline uses it): 30 s, three 10 s acts in three lights,
// the varied v2 cast acting out the approved toon demo's moves (shorts/toon_demo, frames remapped; no animation changed):
//   DAY       0-300  the hero turns around, then runs, pushes the rock, cheers (afternoon sun)
//   MOON    300-600  nine expressions in close-up, then the line-up (night: blue moonlight)
//   INDOOR  600-900  the turnaround and the line-up again inside a warm room: a fireplace, two lamps, a moonlit window
import React from "react";
import * as THREE from "three";
import { Short, type ShortProps, type FilmSpec } from "../../../film/Short";
import type { Word } from "../../../film/Captions";
import { ANIM_SPEC } from "./AnimTest";
import { pinLook } from "../build_toon";
import { LAND } from "../../../../shorts/toon_demo/layout";

export const SHOW_FRAMES = 900;
/** output frame → [demo frame, act] (0 day, 1 moon, 2 indoor) */
const SEGS: [number, number, number, number][] = [   // out0, out1, demo0, act
  [0, 132, 0, 0], [132, 300, 425, 0],
  [300, 440, 132, 1], [440, 593, 272, 1], [593, 600, 424, 1],
  [600, 732, 0, 2], [732, 885, 272, 2], [885, 900, 424, 2],
];
export const showAt = (F: number): { f: number; act: number } => {
  for (const [a, b, d, act] of SEGS) if (F >= a && F < b) return { f: d + (a === 593 || a === 885 ? 0 : F - a), act };
  return { f: 424, act: 2 };
};

/** the warm room around the hero's mark and the line-up (world metres; the land is hidden while it shows) */
function buildRoom() {
  const g = new THREE.Group(), Y = LAND, X0 = -4.5, X1 = 19.5, Z0 = -3.2, Z1 = 9, H = 4.6;
  const M = (c: string, rough = 0.9, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0, envMapIntensity: 0.15, ...extra });
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
  // wooden floor boards (a canvas texture) and a rug under each group
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; const c = cv.getContext("2d")!;
  for (let i = 0; i < 8; i++) { c.fillStyle = ["#7b4a2b", "#84512f", "#744427", "#8a5733"][i % 4]; c.fillRect(0, i * 64, 512, 64); c.fillStyle = "#4a2a17"; c.fillRect(0, i * 64, 512, 3);
    const off = (i * 197) % 512; c.fillRect(off, i * 64, 3, 64); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set((X1 - X0) / 3, (Z1 - Z0) / 3); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), M("#ffffff", 0.85, { map: tex })); floor.rotation.x = -Math.PI / 2; floor.position.set((X0 + X1) / 2, Y + 0.004, (Z0 + Z1) / 2); floor.receiveShadow = true; g.add(floor);
  const rug = (x: number, z: number, w: number, d: number, col: string) => { const r = new THREE.Mesh(new THREE.CircleGeometry(1, 48), M(col, 1)); r.rotation.x = -Math.PI / 2; r.scale.set(w, d, 1); r.position.set(x, Y + 0.012, z); r.receiveShadow = true; g.add(r); };
  rug(0, 0.4, 2.4, 1.8, "#8e2f2a"); rug(11.2, -0.9, 7.4, 1.6, "#2f5a6e");
  // walls: plaster above, wood panels below, a ceiling with beams
  const plaster = M("#d9b98c"), panel = M("#6b3f24", 0.8), trim = M("#4a2a17", 0.8);
  box(X1 - X0, H, 0.2, plaster, (X0 + X1) / 2, Y + H / 2, Z0 - 0.1);
  box(0.2, H, Z1 - Z0, plaster, X0 - 0.1, Y + H / 2, (Z0 + Z1) / 2); box(0.2, H, Z1 - Z0, plaster, X1 + 0.1, Y + H / 2, (Z0 + Z1) / 2);
  box(X1 - X0, 1.0, 0.06, panel, (X0 + X1) / 2, Y + 0.5, Z0 + 0.03); box(X1 - X0, 0.08, 0.1, trim, (X0 + X1) / 2, Y + 1.02, Z0 + 0.05);
  box(0.06, 1.0, Z1 - Z0, panel, X0 + 0.03, Y + 0.5, (Z0 + Z1) / 2); box(0.06, 1.0, Z1 - Z0, panel, X1 - 0.03, Y + 0.5, (Z0 + Z1) / 2);
  box(X1 - X0 + 0.4, 0.2, Z1 - Z0, plaster, (X0 + X1) / 2, Y + H + 0.1, (Z0 + Z1) / 2);
  for (let x = X0 + 2; x < X1; x += 3.2) box(0.25, 0.3, Z1 - Z0, trim, x, Y + H - 0.15, (Z0 + Z1) / 2);
  // the fireplace (between the hero and the line-up) with a glowing fire
  const FX = 3.4, stone = M("#8d8278", 0.95);
  box(2.4, 1.7, 0.6, stone, FX, Y + 0.85, Z0 + 0.3); box(2.8, 0.18, 0.75, trim, FX, Y + 1.75, Z0 + 0.36); box(1.9, 2.9, 0.45, stone, FX, Y + 3.2, Z0 + 0.2);
  box(1.4, 1.0, 0.1, M("#1a0f0a", 1), FX, Y + 0.6, Z0 + 0.58);
  const fire = new THREE.Group(); fire.position.set(FX, Y + 0.12, Z0 + 0.5); g.add(fire);
  const flames = [0, 1, 2, 3, 4].map((i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16 - 0.015 * (i % 2), 0.6, 12), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ffb23a" : "#ff6a1a", transparent: true, opacity: 0.92 }));
    f.position.set(-0.4 + i * 0.2, 0.3, 0); fire.add(f); return f; });
  const logs = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 10), M("#3b2213")); logs.rotation.z = Math.PI / 2; logs.position.set(FX, Y + 0.1, Z0 + 0.48); g.add(logs);
  const fireL = new THREE.PointLight("#ff7a2a", 30, 14, 1.3); fireL.position.set(FX, Y + 0.7, Z0 + 1.2); fireL.castShadow = true; fireL.shadow.mapSize.set(1024, 1024); g.add(fireL);
  // a moonlit window, picture frames, a bookshelf
  box(2.2, 1.7, 0.08, trim, 9.5, Y + 2.5, Z0 + 0.04); box(1.9, 1.4, 0.06, M("#1d3a6b", 1, { emissive: "#2a4f8f", emissiveIntensity: 0.9 }), 9.5, Y + 2.5, Z0 + 0.08);
  box(0.06, 1.4, 0.08, trim, 9.5, Y + 2.5, Z0 + 0.12); box(1.9, 0.06, 0.08, trim, 9.5, Y + 2.5, Z0 + 0.12);
  const moonL = new THREE.SpotLight("#8fb0ff", 18, 16, 0.55, 0.6, 1.2); moonL.position.set(9.5, Y + 3.0, Z0 + 0.3); moonL.target.position.set(10.5, Y, 2); g.add(moonL, moonL.target);
  [[-1.6, "#3d6b4f"], [14.6, "#7a3d52"]].forEach(([x, col]) => { box(1.1, 0.85, 0.06, trim, x as number, Y + 2.6, Z0 + 0.04); box(0.9, 0.65, 0.04, M(col as string, 0.9), x as number, Y + 2.6, Z0 + 0.08); });
  box(1.6, 2.4, 0.4, panel, 17.6, Y + 1.2, Z0 + 0.22);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) box(0.16, 0.42, 0.26, M(["#a33a2a", "#2d5c8a", "#c79a2e", "#3f7a4a"][(r + i) % 4]), 17.05 + i * 0.22, Y + 0.32 + r * 0.56, Z0 + 0.25);
  // two warm lamps: one by the hero's mark, one over the line-up
  const lamp = (x: number, z: number, h: number, power: number) => {
    box(0.05, h, 0.05, trim, x, Y + h / 2, z); const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.32, 20, 1, true), M("#f2d39b", 0.9, { emissive: "#ffcf7a", emissiveIntensity: 0.8, side: THREE.DoubleSide }));
    shade.position.set(x, Y + h + 0.1, z); g.add(shade);
    const l = new THREE.PointLight("#ffc27a", power, 12, 1.4); l.position.set(x, Y + h + 0.05, z + 0.2); g.add(l); };
  lamp(-2.3, 1.2, 1.55, 16); lamp(7.0, 0.6, 1.9, 18); lamp(15.8, 0.6, 1.9, 16);
  return { g, update: (F: number) => {
    const t = F / 30, k = 1 + 0.18 * Math.sin(t * 13.1) + 0.12 * Math.sin(t * 7.3 + 1) + 0.08 * Math.sin(t * 23.7);
    fireL.intensity = 30 * k; flames.forEach((f, i) => { f.scale.set(1, 0.8 + 0.35 * Math.abs(Math.sin(t * (6 + i) + i)), 1); });
  } };
}

const say = (text: string, f0: number, f1: number, s: number): Word[] => { const ws = text.split(" "), d = (f1 - f0) / ws.length;
  return ws.map((t, i) => ({ t, s, f0: Math.round(f0 + i * d), f1: Math.round(f0 + (i + 1) * d) })); };
const WORDS: Word[] = [...say("Daylight.", 14, 70, 0), ...say("Moonlight.", 312, 368, 1), ...say("Firelight.", 612, 668, 2)];

export const SHOW_SPEC: FilmSpec = {
  ...ANIM_SPEC, words: WORDS,
  camAt: (F) => ANIM_SPEC.camAt(showAt(F).f),
  nightAt: (F) => (showAt(F).act === 0 ? 0 : 1),
  castAt: pinLook("v2", (F: number) => ANIM_SPEC.castAt(showAt(F).f)),   // the approved v2 showcase
  mountWorld: (root) => {
    const before = new Set(root.children), w = ANIM_SPEC.mountWorld(root), land = root.children.filter((o) => !before.has(o));
    const room = buildRoom(); root.add(room.g);
    let scene: THREE.Object3D | null = null;
    return { update: (F, night, cam) => {
      const { f, act } = showAt(F), inside = act === 2;
      w.update(f, night, cam); land.forEach((o) => { o.visible = !inside; }); room.g.visible = inside; room.update(F);
      // inside: the moon only through the window; a dim warm fill from the room instead of the blue sky
      if (inside) { scene ??= (() => { let s: THREE.Object3D = root; while (s.parent) s = s.parent; return s; })();
        scene.traverse((o) => { if (o === room.g || o.parent === room.g) return;
          if ((o as THREE.DirectionalLight).isDirectionalLight) (o as THREE.DirectionalLight).intensity = 0.06;
          if ((o as THREE.HemisphereLight).isHemisphereLight) { const h = o as THREE.HemisphereLight; h.color.set("#ffc999"); h.groundColor.set("#6a3a22"); h.intensity = 0.28; } }); }
    } };
  },
};
export const Showcase: React.FC<ShortProps> = (p) => <Short spec={SHOW_SPEC} {...p} />;
