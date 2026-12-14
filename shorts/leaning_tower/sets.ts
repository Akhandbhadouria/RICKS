// leaning_tower · THE SETS: the tower on its lawn, the town square in front, the lead pile, the freeze pipes, the cables,
// the drill rigs on the HIGH (north, −x) side and the CUTAWAY under it (kit/land.ts `cutaway`). One connected world, all
// visible at once. Every moving part is a pure function of the frame, driven by the story clock in layout.ts.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedStone, paintedMetal } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand, treeBelt } from "../../kit/land";
import { PLACES, LAND, MAINLAND, TOWER, CUT, RIGS, tiltAt, leadK, freezeK, cableK, rigK, cutK, holeK, closedK, frostK, augerK } from "./layout";

const M = (c: string) => worldMat(c);
const place = (g: THREE.Object3D, p: readonly number[]) => { g.position.set(p[0], p[1], p[2]); return g; };
const marble = () => paintedStone({ base: "#ece6d8", metres: 2.4, cracks: 6, seed: 11 });

/** the tower: a marble drum of 8 storeys — a tall ground storey with blind arches, six open galleries (a ring of columns
 *  around a core), the smaller bell chamber on top. Built upright around its own axis; the caller tilts the pivot group. */
const buildTower = () => {
  const g = new THREE.Group(), B = new Builder(), mb = marble(), band = M("#c9c2b2"), dark = M("#3a3430"), { r, h, storeys } = TOWER;
  const sh = h / (storeys + 0.6), core = r * 0.8;
  // ground storey: solid drum with blind arches (dark recesses) and the door on +z
  B.cyl(r, sh * 1.25, mb, 0, sh * 0.625, 0, [0, 0, 0], 40);
  for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2; B.box(0.9, sh * 0.75, 0.12, M("#d8d0c0"), Math.sin(a) * (r + 0.02), sh * 0.6, Math.cos(a) * (r + 0.02), 0.02, [0, a, 0]); }
  B.box(1.5, 2.6, 0.2, dark, 0, 1.3, r + 0.04);
  // galleries
  for (let k = 0; k < storeys - 1; k++) { const y0 = sh * 1.25 + k * sh;
    B.cyl(r + 0.35, 0.35, band, 0, y0 + 0.17, 0, [0, 0, 0], 40);          // the floor ledge
    B.cyl(core, sh, mb, 0, y0 + sh / 2, 0, [0, 0, 0], 32);                 // the core wall
    for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; B.cyl(0.16, sh - 0.6, mb, Math.sin(a) * (r - 0.1), y0 + sh / 2, Math.cos(a) * (r - 0.1), [0, 0, 0], 8); }
    for (let i = 0; i < 30; i++) { const a = ((i + 0.5) / 30) * Math.PI * 2; B.ball(0.42, M("#3c3632"), Math.sin(a) * (core + 0.03), y0 + sh * 0.55, Math.cos(a) * (core + 0.03), [0.9, 1.5, 0.25]); } }
  // the top ledge and bell chamber
  const yt = sh * 1.25 + (storeys - 1) * sh;
  B.cyl(r + 0.35, 0.4, band, 0, yt + 0.2, 0, [0, 0, 0], 40);
  B.cyl(r * 0.62, sh * 0.85, mb, 0, yt + sh * 0.42, 0, [0, 0, 0], 32);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; B.ball(0.5, dark, Math.sin(a) * r * 0.62, yt + sh * 0.45, Math.cos(a) * r * 0.62, [0.8, 1.6, 0.3]); }
  B.cyl(r * 0.66, 0.3, band, 0, yt + sh * 0.85, 0, [0, 0, 0], 32);
  g.add(B.done());
  // the foundation: a ring below the lawn (only the cutaway shows it); its front face is the section's cut, flush with CUT.z[0]
  const F = new Builder(); F.box(2 * r + 1.4, 3, r + 0.7, paintedStone({ base: "#a39a8a", metres: 2, cracks: 8, seed: 12 }), 0, -1.5, -(r + 0.7) / 2 + 0.02, 0.05); g.add(F.done());
  inkOutline(g, { width: 0.04, min: 2, max: 6 });
  return g;
};

/** lead ingots: a stack of `n` rows on a concrete ring segment hugging the north side (−x); row i shows when leadK ≥ i/n */
const buildLead = () => {
  const g = new THREE.Group(), conc = M("#b9b3a6"), lead = paintedMetal("#5d6066", { rough: 0.55, metal: 0.4 }), { r } = TOWER, rows: THREE.Group[] = [];
  const base = new Builder(); base.box(3.2, 0.7, 9, conc, -(r + 1.8), 0.35, 0, 0.05); g.add(base.done());
  for (let row = 0; row < 7; row++) { const RB = new Builder();
    for (let i = 0; i < 8; i++) RB.box(1.2, 0.36, 0.95, lead, -(r + 1.8) + ((row % 2) * 0.3 - 0.6) + (i % 2) * 1.25, 0.88 + row * 0.38, -3.6 + Math.floor(i / 2) * 1.05 + (row % 2) * 0.2, 0.03);
    const rg = RB.done(); rows.push(rg); g.add(rg); }
  const s = sign("600 TONS OF LEAD", 3.4, 0.7); s.position.set(-(r + 1.8), 0.4, 4.6); g.add(s);
  inkOutline(g, { width: 0.025, min: 1.5, max: 5 });
  return { g, rows };
};

/** the freeze: pipes driven into the lawn on the north side with frost spreading round them */
const buildFreeze = () => {
  const g = new THREE.Group(), B = new Builder(), steel = paintedMetal("#9aa3ad"), { r } = TOWER;
  for (let i = 0; i < 6; i++) { const z = -5 + i * 2, x = -(r + 4.2) - (i % 2) * 0.8; B.cyl(0.12, 1.6, steel, x, 0.8, z, [0, 0, 0], 10); B.cyl(0.2, 0.25, M("#3b5f8a"), x, 1.6, z, [0, 0, 0], 10); }
  B.cyl(0.18, 11, steel, -(r + 4.6), 1.55, 0, [Math.PI / 2, 0, 0], 10);
  const tank = new Builder(); tank.cyl(0.9, 2.6, M("#e8eef4"), -(r + 7.5), 1.3, 3, [0, 0, 0], 20); tank.ball(0.9, M("#e8eef4"), -(r + 7.5), 2.6, 3);
  g.add(B.done(), tank.done());
  const n2 = sign("LIQUID NITROGEN", 2.2, 0.5, "#dfe9f4", "#1d3550"); n2.position.set(-(r + 7.5), 1.5, 3.92); g.add(n2);
  const frost = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: "#f4f8fc", roughness: 0.4, transparent: true, opacity: 0.92, polygonOffset: true, polygonOffsetFactor: -4 }));
  frost.rotation.x = -Math.PI / 2; frost.position.set(-(r + 3), 0.012, 0); frost.userData.noInk = true; frost.receiveShadow = true; g.add(frost);
  inkOutline(g, { width: 0.025, min: 1.5, max: 5 });
  return { g, frost };
};

/** steel cables from the second gallery to anchor frames on the north lawn (they ride with the tilt at the top end) */
const buildCables = () => {
  const g = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: "#4a4f57", roughness: 0.4, metalness: 0.6 }), frames = new Builder(), { r } = TOWER;
  const anchors: THREE.Vector3[] = [-6, 0, 6].map((z) => new THREE.Vector3(-(r + 16), 0.9, z));
  for (const a of anchors) { frames.box(1.6, 1.8, 1.6, paintedMetal("#c4762e"), a.x, 0.9, a.z, 0.05); }
  g.add(frames.done()); inkOutline(g, { width: 0.025, min: 1.5, max: 5 });
  const lines = anchors.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), steel); m.userData.noInk = true; m.castShadow = true; g.add(m); return m; });
  return { g, anchors, lines };
};

/** drill rigs on the north side: a frame, a motor and a long auger slanted down under the foundation's north edge */
const buildRig = () => {
  const g = new THREE.Group(), B = new Builder(), frame = paintedMetal("#e0a422"), steel = paintedMetal("#8d949c");
  B.box(0.25, 3.2, 0.25, frame, -0.8, 1.6, 0); B.box(0.25, 3.2, 0.25, frame, 0.8, 1.6, 0); B.box(1.9, 0.25, 0.4, frame, 0, 3.1, 0);
  B.box(0.9, 0.7, 0.7, M("#2f5f8c"), 0, 2.4, 0); B.box(1.8, 0.2, 1.6, M("#4a4a4a"), 0, 0.1, 0);
  g.add(B.done());
  // the auger: a tube starting at the motor, slanted toward +x (under the tower) and down
  const auger = new THREE.Group(), A = new Builder(); A.cyl(0.3, RIGS.len, steel, 0, -RIGS.len / 2, 0, [0, 0, 0], 10); auger.add(A.done());
  auger.position.set(0, 2.1, 0); auger.rotation.z = RIGS.slant; g.add(auger);
  inkOutline(g, { width: 0.025, min: 1.5, max: 5 });
  return { g, auger };
};

/** what the cutaway shows: the section wall with its soil layers (sand, the soft clay, deeper clay), the side walls, the floor,
 *  and the clay being pulled out of the holes under the north edge */
const buildSection = () => {
  const g = new THREE.Group(), [x0, x1] = CUT.x, z0 = CUT.z[0], D = CUT.depth, W = x1 - x0, c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const x = c.getContext("2d")!, band = (y0: number, y1: number, col: string) => { x.fillStyle = col; x.fillRect(0, (y0 / D) * 512, 1024, ((y1 - y0) / D) * 512); };
  band(0, 0.5, "#7a5a3a"); band(0.5, 2.6, "#c9a46a"); band(2.6, 5.4, "#8a9aa6"); band(5.4, D, "#6f7b84");
  x.globalAlpha = 0.18; for (let i = 0; i < 400; i++) { x.fillStyle = i % 2 ? "#ffffff" : "#000000"; x.beginPath(); x.arc((i * 397) % 1024, (i * 211) % 512, 2 + (i % 5), 0, 7); x.fill(); }
  x.globalAlpha = 1; x.strokeStyle = "#2e1a10"; x.lineWidth = 4; for (const d of [0.5, 2.6, 5.4]) { x.beginPath(); x.moveTo(0, (d / D) * 512); for (let i = 0; i <= 32; i++) x.lineTo(i * 32, (d / D) * 512 + Math.sin(i * 1.7) * 5); x.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const soil = new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), dirt = M("#8a6a48");
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(W, D), soil); wall.position.set((x0 + x1) / 2, -D / 2, z0 + 0.001); g.add(wall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, CUT.z[1] - z0), dirt); floor.rotation.x = -Math.PI / 2; floor.position.set((x0 + x1) / 2, -D + 0.001, (z0 + CUT.z[1]) / 2); g.add(floor);
  for (const sx of [x0, x1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(CUT.z[1] - z0, D), soil); s.rotation.y = sx === x0 ? Math.PI / 2 : -Math.PI / 2; s.position.set(sx, -D / 2, (z0 + CUT.z[1]) / 2); g.add(s); }
  g.children.forEach((m) => { m.userData.noInk = true; (m as THREE.Mesh).receiveShadow = true; });
  // clay lumps riding up the auger (one per hole), shown while drilling
  const lumps: THREE.Mesh[] = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), M("#7d8d99")); m.scale.set(1.2, 0.8, 1); lumps.push(m); g.add(m); }
  return { g, lumps };
};

export const mountSets = (root: THREE.Group) => {
  const T = PLACES.tower, { r } = TOWER;
  const world = buildLand({ bounds: MAINLAND, height: LAND, shore: "+z", roads: [{ a: [-70, 26], b: [70, 26], w: 5 }, { a: [24, 26], b: [24, -10], w: 3.4 }],
    hills: [[-80, -200, 140, 40, 70, "#7fb65a"], [60, -230, 160, 52, 80, "#76ad57"], [170, -190, 110, 38, 60, "#80b75c"]],
    poles: { from: [-60, 34], to: [80, 34] },
    trees: [["linden", 3, 26, -16, 9], ["oak", 2, -30, -30, 10], ["poplar", 4, 34, -34, 13], ["birch", 1, -38, 6, 8.5], ["oak", 6, 40, 8, 9.5], ...treeBelt([-90, -70], [110, -70], 14)],
    bushes: [[1, 18, 12, 1.2], [2, -26, 14, 1.0, true], [3, 30, 18, 1.1]],
    clouds: [[-300, 260, -800, 520, 3], [200, 300, -1000, 640, 5], [560, 240, -760, 480, 8]],
    cutaway: { x: [T[0] + CUT.x[0], T[0] + CUT.x[1]], z: [T[2] + CUT.z[0], T[2] + CUT.z[1]], depth: CUT.depth } });
  root.add(world.g);
  // the lawn of the square: a paler oval round the tower, and the town's edge (a row of houses) behind the square
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: "#d9cfb4", roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  plaza.rotation.x = -Math.PI / 2; plaza.scale.set(12, 9, 1); plaza.position.set(T[0] + 10, LAND + 0.006, T[2] + 22); plaza.userData.noInk = true; plaza.receiveShadow = true; root.add(plaza);
  const houses = new Builder(), cols = ["#e8c48a", "#d98e5e", "#efe0bd", "#c9735a", "#e6b76a"];
  for (let i = 0; i < 7; i++) { const w = 6 + (i % 3), hh = 7 + ((i * 3) % 4), x = T[0] + 24 + i * 8.4, z = T[2] + 34;   // east of the side view's line of sight
    houses.box(w, hh, 6, paintedStone({ base: cols[i % 5], metres: 4, cracks: 2, seed: 20 + i }), x, LAND + hh / 2, z, 0.05);
    houses.box(w + 0.6, 0.5, 6.6, M("#a4502e"), x, LAND + hh + 0.25, z, 0.05);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) houses.box(1, 1.4, 0.1, M("#3c4a5a"), x - w / 4 + j * (w / 2), LAND + 2.4 + k * 3, z - 3.02); }
  const hg = houses.done(); inkOutline(hg, { width: 0.03, min: 1.5, max: 5 }); root.add(hg);
  // the tower on a pivot at its base centre: the lean (degrees toward +x, the low south side) comes from tiltAt(F)
  const pivot = place(new THREE.Group(), T), tower = buildTower(); pivot.add(tower); root.add(pivot);
  // the fence and the CLOSED sign (from the word "locks")
  const fence = new THREE.Group(), FB = new Builder(); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; FB.box(0.12, 1.1, 0.12, M("#d23a2e"), Math.sin(a) * (r + 3), 0.55, Math.cos(a) * (r + 3)); }
  for (let i = 0; i < 26; i++) { const a = ((i + 0.5) / 26) * Math.PI * 2; FB.box(((r + 3) * Math.PI * 2) / 26, 0.12, 0.08, M(i % 2 ? "#f4efe4" : "#d23a2e"), Math.sin(a) * (r + 3), 0.9, Math.cos(a) * (r + 3), 0.01, [0, a + Math.PI / 2, 0]); }
  fence.add(FB.done()); const closed = sign("CLOSED", 2.2, 0.7, "#d23a2e", "#ffffff"); closed.position.set(0, 1.2, r + 3.1); fence.add(closed); inkOutline(fence, { width: 0.02, min: 1.5, max: 5 });
  place(fence, T); root.add(fence);
  const lead = buildLead(); place(lead.g, T); root.add(lead.g);
  const fz = buildFreeze(); place(fz.g, T); root.add(fz.g);
  const cab = buildCables(); place(cab.g, T); root.add(cab.g);
  const rigs = RIGS.at.map(([x, z]) => { const rg = buildRig(); place(rg.g, [T[0] + x, LAND, T[2] + z]); root.add(rg.g); return rg; });
  const sec = buildSection(); place(sec.g, [T[0], LAND, T[2]]); root.add(sec.g);
  const top = new THREE.Vector3(), tmp = new THREE.Vector3();
  return { update: (F: number, night: number, cam: THREE.Camera) => {
    world.update(F, night, cam); world.cut(cutK(F)); sec.g.visible = cutK(F) > 0.001;
    pivot.rotation.z = -(tiltAt(F) * Math.PI) / 180;           // lean toward +x
    fence.visible = closedK(F) > 0; fence.scale.set(1, Math.max(0.001, closedK(F)), 1);
    lead.g.visible = leadK(F) > 0; lead.rows.forEach((rw, i) => { const k = Math.min(1, Math.max(0, leadK(F) * lead.rows.length - i)); rw.visible = k > 0; rw.position.y = (1 - k) * 2.5; });
    fz.g.visible = freezeK(F) > 0; fz.g.position.y = LAND - (1 - Math.min(1, freezeK(F) * 3)) * 1.7; const fr = 1 + 8 * frostK(F); fz.frost.scale.set(fr, fr * 0.8, 1);
    (fz.frost.material as THREE.MeshStandardMaterial).opacity = 0.92 * Math.min(1, frostK(F) * 4) * (1 - holeK(F));
    // cables: from each anchor to a ring on the second gallery (moves with the lean); drawn growing from the anchor
    cab.g.visible = cableK(F) > 0;
    cab.lines.forEach((ln, i) => { const z = [-3.2, 0, 3.2][i]; top.set(-r * 0.95, TOWER.h * 0.28, z).applyEuler(pivot.rotation).add(pivot.position).sub(cab.g.position);
      const a = cab.anchors[i], k = cableK(F), end = tmp.copy(a).lerp(top, k), len = a.distanceTo(end); ln.visible = len > 0.05;
      ln.position.copy(a).add(end).multiplyScalar(0.5); ln.scale.set(1, Math.max(0.01, len), 1); ln.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(a).normalize()); });
    // rigs: rise out of the ground on "drilling"; the auger turns and pushes in
    rigs.forEach((rg, i) => { const k = rigK(F, i); rg.g.visible = k > 0; rg.g.position.y = LAND - (1 - k) * 4; rg.auger.children[0].rotation.y = F * 0.5;   /* spin the TUBE on its own axis: a spin on the slanted group would swing it round a cone */ rg.auger.scale.y = augerK(F); });
    // clay lumps: ride up the front auger (the one on the section face) toward its rig while the cutaway is open
    const [rx, rz] = RIGS.at[0];
    sec.lumps.forEach((m, i) => { const ph = (F * 0.012 + i / 3) % 1, L = RIGS.len * (1 - ph) * 0.92;
      m.visible = cutK(F) > 0.5 && rigK(F, 0) >= 1 && augerK(F) > 0.98; m.position.set(rx + Math.sin(RIGS.slant) * L, rigs[0].g.position.y - LAND + 2.1 - Math.cos(RIGS.slant) * L, rz + 0.25); });
  } };
};
