// rickenbacker · SETS E-H: Adelaide's front room on Hickam's shore road (93-96, 126), the atoll the second raft reaches (107-111),
// the patrol plane and the rescue floatplane with the patrol boat in the night (112-118), the gull on the hospital sill (125),
// and the flag in front of the hangar where Eddie hands MacArthur the message (130).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { halo } from "../../kit/set_dressing";
import { realVehicle } from "../../kit/real/vehicles";
import { WALLS, TRIM, satin, wall, paint } from "../../kit/town/palette";
import { palm } from "./sets_field";
import { FIELD_H, HOME, ISLE, PT, MAC_SPOT, HOSP, MEM_H, EVE, rescueAt, patrolAt } from "./layout";

const M = (c: string) => worldMat(c);

export const mountEnd = (root: THREE.Group) => {
  // ---- set E: a pastel cottage; its front room is open toward the road (+z); desk, phone, newspaper, wall calendar, clock, lamp
  { const B = new Builder(), Y = FIELD_H, { x, z, w, d, h } = HOME, outer = paint(wall(WALLS.mint, 12, 2)), inner = paint(wall("#f6ead6", 13, 1));
    B.box(w + 2, h + 0.4, 6, outer, x, Y + (h + 0.4) / 2, z - d / 2 - 3.1, 0.05);                 // the cottage behind the room (back wall at z - d/2)
    B.box(w + 2.6, 0.4, d + 6.6, M(ROOFC), x, Y + h + 0.6, z - 2.9, 0.05);                         // one roof over both, above the room's ceiling
    B.box(0.25, h, d, inner, x - w / 2, Y + h / 2, z); B.box(0.25, h, d, inner, x + w / 2, Y + h / 2, z); B.box(w, h, 0.25, inner, x, Y + h / 2, z - d / 2);
    B.box(w, 0.25, d, inner, x, Y + h, z); B.box(w, 0.06, d, M("#b98a5e"), x, Y + 0.03, z);
    B.box(1.4, 1.0, 0.3, M("#bfe3f2"), x - 1.4, Y + 1.7, z - d / 2 + 0.05); B.box(1.6, 0.1, 0.4, M(TRIM.white), x - 1.4, Y + 1.15, z - d / 2 + 0.06);
    // desk + chair, a phone (black, with its handset), a newspaper with the headline, a wall calendar and a clock
    B.box(1.6, 0.08, 0.8, M("#8a5a36"), x + 1.0, Y + 0.78, z - 1.5); for (const sx of [-0.7, 0.7]) for (const sz of [-0.32, 0.32]) B.box(0.07, 0.78, 0.07, M("#7a4e2e"), x + 1.0 + sx, Y + 0.39, z - 1.5 + sz);
    B.box(0.5, 0.06, 0.5, M("#8a5a36"), x + 1.0, Y + 0.48, z - 0.7); B.box(0.5, 0.6, 0.06, M("#8a5a36"), x + 1.0, Y + 0.78, z - 0.45);
    B.box(0.2, 0.1, 0.22, M("#1e1e22"), x + 1.5, Y + 0.87, z - 1.7, 0.03); B.box(0.24, 0.05, 0.06, M("#1e1e22"), x + 1.5, Y + 0.95, z - 1.7, 0.02);
    B.box(0.6, 0.01, 0.42, M("#efeadc"), x + 0.7, Y + 0.825, z - 1.45);
    B.box(0.7, 0.9, 0.04, M("#ffffff"), x + 2.2, Y + 1.7, z - d / 2 + 0.15); B.cyl(0.28, 0.05, M("#ffffff"), x + 0.5, Y + 2.3, z - d / 2 + 0.16, [Math.PI / 2, 0, 0], 24);
    const g = B.done(); inkOutline(g, { width: 0.02, min: 1.2, max: 4 }); root.add(g);
    const head = sign("RICKENBACKER LOST", 0.56, 0.12); head.rotation.x = -Math.PI / 2; head.position.set(x + 0.7, Y + 0.832, z - 1.55); root.add(head);
    const cal = sign("OCT  NOV", 0.6, 0.18); cal.position.set(x + 2.2, Y + 2.0, z - d / 2 + 0.18); root.add(cal);
    // the calendar's crossed-off days: red strokes on a grid
    const CB = new Builder(); for (let i = 0; i < 16; i++) CB.box(0.06, 0.01, 0.005, M("#c0392b"), x + 1.98 + (i % 5) * 0.11, Y + 1.85 - Math.floor(i / 5) * 0.12, z - d / 2 + 0.18, 0, [0, 0, 0.7]); root.add(CB.done());
    const hands = new THREE.Group(); hands.position.set(x + 0.5, Y + 2.3, z - d / 2 + 0.2); const hh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.15, 0.01), M("#222")); hh.position.y = 0.07; hands.add(hh); root.add(hands);
    const lamp = halo("#ffe2b0", 1.6); lamp.position.set(x - 0.2, Y + h - 0.5, z - 1); root.add(lamp); const ll = new THREE.PointLight("#ffe2b0", 5, 8, 2); ll.position.set(x - 0.2, Y + h - 0.6, z - 1); root.add(ll); }
  // ---- set F: the atoll: a sand disc with a soft dune, palms, a thatched hut, a canoe pulled up on the sand
  { const sand = new THREE.Mesh(new THREE.CylinderGeometry(ISLE.r, ISLE.r + 6, 1.6, 48), new THREE.MeshStandardMaterial({ color: "#ecd9a8", roughness: 1 }));
    sand.position.set(ISLE.x, -0.45, ISLE.z); sand.receiveShadow = true; sand.userData.noInk = true; root.add(sand);
    const dune = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: "#7fae5a", roughness: 1 })); dune.scale.set(ISLE.r * 0.7, 1.6, ISLE.r * 0.6); dune.position.set(ISLE.x - 3, 0.0, ISLE.z + 2); dune.userData.noInk = true; root.add(dune);
    for (let i = 0; i < 16; i++) { const a = i * 2.39, r = 6 + (i % 5) * 3.5, p = palm(8 + (i % 4) * 2, 0.15 + (i % 3) * 0.08, a + 1, 700 + i); p.position.set(ISLE.x - 4 + Math.cos(a) * r, 0.6, ISLE.z + 4 + Math.sin(a) * r * 0.8); root.add(p); }
    const B = new Builder(), wood = M("#8a6a44"), thatch = M("#c9a35a");
    B.box(4.2, 2.0, 3.4, wood, ISLE.x - 8, 1.6, ISLE.z + 8, 0.05); B.box(1.0, 1.6, 0.1, M("#3a2a1c"), ISLE.x - 8, 1.4, ISLE.z + 6.25);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.2, 4), thatch); roof.rotation.y = Math.PI / 4; roof.position.set(ISLE.x - 8, 3.7, ISLE.z + 8); roof.castShadow = true; root.add(roof);
    B.box(4.5, 0.35, 0.6, M("#6a4a2e"), ISLE.x + 10, 0.55, ISLE.z + 6, 0.15, [0, 0.4, 0]);
    const g = B.done(); inkOutline(g, { width: 0.03 }); inkOutline(roof, { width: 0.03 }); root.add(g); }
  // ---- set G: two Navy floatplanes (the patrol, the rescue) and the patrol boat with its searchlight
  const kfA = realVehicle("kingfisher"), kfB = realVehicle("kingfisher"), pt = realVehicle("ptboat"); root.add(kfA, kfB, pt);
  pt.position.set(PT[0], -0.2, PT[2]); pt.rotation.y = -Math.PI / 2;
  const beam = new THREE.Mesh(new THREE.ConeGeometry(4, 40, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff3c8", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(PT[0] - 20, 5.6, PT[2] + 2); beam.rotation.set(0, 0, Math.PI / 2 + 0.08); beam.userData.noInk = true; root.add(beam);
  const ptLamp = halo("#fff0c0", 3); ptLamp.position.set(PT[0] - 0.2, 5.75, PT[2]); root.add(ptLamp); const ptl = new THREE.PointLight("#fff0c0", 0, 60, 1.5); ptl.position.set(PT[0] - 3, 5.5, PT[2]); root.add(ptl);
  const discMat = new THREE.MeshBasicMaterial({ color: "#d8dde2", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const disc = (pl: THREE.Group) => { const d = new THREE.Mesh(new THREE.CircleGeometry(1.3, 28), discMat); d.position.set(0, 2.25, 10.55); d.userData.noInk = true; pl.add(d); return d; };
  const dA = disc(kfA), dB = disc(kfB);
  // ---- set H: a gull on the hospital's back window sill (the callback, 125); a flag pole by the hangar for MacArthur (130)
  const gull = new THREE.Group(); { const w = new THREE.MeshStandardMaterial({ color: "#f6f4ee" }), b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), w); b.scale.set(1, 0.85, 1.6); gull.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), w); hd.position.set(0, 0.07, 0.11); gull.add(hd); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 6), new THREE.MeshStandardMaterial({ color: "#e8b33a" })); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.065, 0.17); gull.add(bk);
    inkOutline(gull, { width: 0.006 }); gull.position.set(HOSP.x + 0.6, MEM_H + 1.2, HOSP.z - HOSP.d / 2 + 0.22); gull.rotation.y = Math.PI * 0.85; root.add(gull); }
  { const B = new Builder(); B.cyl(0.08, 9, M("#d8dce0"), MAC_SPOT[0] - 4, FIELD_H + 4.5, MAC_SPOT[2] - 3, [0, 0, 0], 10); root.add(B.done());
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3, 8, 1), new THREE.MeshStandardMaterial({ color: "#f2efe6", side: THREE.DoubleSide, map: flagTex() })); flag.position.set(MAC_SPOT[0] - 2.85, FIELD_H + 8.3, MAC_SPOT[2] - 3); root.add(flag); }

  const pose = (g: THREE.Object3D, q: { pos: number[]; yaw: number; pitch: number; roll: number; on: boolean }) => { g.visible = q.on; g.position.set(q.pos[0], q.pos[1], q.pos[2]); g.rotation.set(0, 0, 0); g.rotateY(q.yaw); g.rotateX(-q.pitch); g.rotateZ(q.roll); };
  return { update: (F: number) => {
    const p = patrolAt(F); pose(kfA, p); dA.rotation.z = F * 0.9;
    const r = rescueAt(F); pose(kfB, r); dB.visible = F < EVE.lands + 20 || (F > EVE.drives - 10 && F < EVE.boat + 10); dB.rotation.z = F * 0.9;
    const night = F > EVE.lands - 60 && F < EVE.samoa; ptLamp.visible = beam.visible = night; ptl.intensity = night ? 40 : 0;
    gull.visible = F > EVE.seagull - 30 && F < EVE.wife; gull.rotation.z = 0.06 * Math.sin(F * 0.3);
  } };
};
const ROOFC = "#e07a5a";
const flagTex = () => { const c = document.createElement("canvas"); c.width = 220; c.height = 130; const g = c.getContext("2d")!;
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f2efe6" : "#b22234"; g.fillRect(0, i * 10, 220, 10); } g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 92, 70);
  g.fillStyle = "#f2efe6"; for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) g.fillRect(6 + k * 14 + (r % 2) * 7, 6 + r * 13, 3, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
void TRIM; void satin;
