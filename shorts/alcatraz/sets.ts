// Alcatraz short · THE SETS: one connected world. The mainland is one grassy plateau above the bay with every set standing on it
// (shed → cell → cell block with its yard → mess hall), painted anime trees, bushes, poles and hills around them, painted clouds
// overhead, and the island across the water. All of it is visible all the time: the camera never cuts, it flies from set to set.
// Each set's open side faces the camera path. Every animated piece is a pure function of the frame in `update`.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedMetal, paintedStone } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { haloTex } from "../../kit/film/lights";
import { sign } from "../../kit/film/sign";
import { PLACES, SHED, CELL, BLOCK, YARD, DINING, ISLAND, CITY, LAND, MAINLAND, type Place, wordOf } from "./layout";
import { buildLand, treeBelt } from "../../kit/land";
import { ramp } from "../../kit/character/motion";

type T3 = [number, number, number];
const M = (c: string, shine = 0) => worldMat(c, { shine });
const noShadow = (g: THREE.Object3D) => { g.traverse((o) => { (o as THREE.Mesh).castShadow = false; }); return g; };

// =============== SHED: a plank shed on a grassy lot; the front wall can fall flat ===============
const buildShed = () => {
  const g = new THREE.Group(), B = new Builder(), { w, d, h, win } = SHED;
  const plank = paintedWood({ base: "#b98049", width: 0.17, vertical: true, metres: 1.7, grain: 1.2, nails: true, len: 0 });
  const grass = M("#86c35a"), dirt = M("#c9a46e");
  void grass; B.box(w + 1.4, 0.04, d + 1.2, dirt, 0, 0.012, 0.4, 0);
  B.box(w, h, 0.08, plank, 0, h / 2, -d / 2, 0.01); B.box(0.08, h, d, plank, -w / 2, h / 2, 0, 0.01); B.box(0.08, h, d, plank, w / 2, h / 2, 0, 0.01);
  // a picket fence in the back (the trees and the hills are the world's)
  const post = M("#e9dcc0"); for (let i = -6; i <= 6; i++) { B.box(0.1, 1.0, 0.1, post, i * 1.2, 0.5, -5); B.box(0.07, 0.1, 0.07, post, i * 1.2, 1.03, -5, 0, [0, Math.PI / 4, 0]); } B.box(14.4, 0.1, 0.05, post, 0, 0.8, -5, 0); B.box(14.4, 0.1, 0.05, post, 0, 0.45, -5, 0);
  const stat = B.done(); g.add(stat);
  const roof = new Builder(); roof.box(w + 0.5, 0.12, d + 0.5, paintedWood({ base: "#8a5a34", width: 0.2, metres: 1.6 }), 0, h + 0.1, 0, 0.02, [0.06, 0, 0]); g.add(noShadow(roof.done()));
  // the front wall: its own group, hinged at the bottom front edge
  const F = new Builder(), z = 0, y0 = win.y[0], y1 = win.y[1];
  F.box(w, y0, 0.08, plank, 0, y0 / 2, z, 0.01); F.box(w, h - y1, 0.08, plank, 0, (h + y1) / 2, z, 0.01);
  F.box(win.x[0] + w / 2, y1 - y0, 0.08, plank, (-w / 2 + win.x[0]) / 2, (y0 + y1) / 2, z, 0.01); F.box(w / 2 - win.x[1], y1 - y0, 0.08, plank, (w / 2 + win.x[1]) / 2, (y0 + y1) / 2, z, 0.01);
  const iron = paintedMetal("#3c4048"); for (const x of [-0.19, 0, 0.19]) F.cyl(0.018, y1 - y0, iron, x, (y0 + y1) / 2, z + 0.05);
  F.box(0.16, 0.2, 0.06, M("#e0b040", 0.6), 0.95, 1.0, z + 0.07, 0.01); F.box(0.3, 0.05, 0.04, iron, 0.95, 1.13, z + 0.06, 0);   // padlock on its hasp
  const front = F.done(); const hinge = new THREE.Group(); hinge.position.set(0, 0, d / 2); hinge.add(front); g.add(hinge);
  const s = sign("JAIL", 1.0, 0.36); s.position.set(0, 2.02, 0.06); hinge.add(s);
  inkOutline(g, { width: 0.02, min: 2, max: 6 });
  const kick = wordOf(1, "kicks") + 4;
  return { g, update: (F: number) => { const k = ramp(F, kick, kick + 14), bounce = F > kick + 14 ? 0.05 * Math.exp(-(F - kick - 14) / 5) * Math.abs(Math.sin((F - kick - 14) * 0.6)) : 0;
    hinge.rotation.x = (Math.PI / 2 - 0.04) * k * k - bounce; } };
};

// =============== CELL: a stone cell, barred door at the front (+z), barred window in the back wall, a hole dug low in the back wall ===============
const buildCell = () => {
  const g = new THREE.Group(), B = new Builder(), { half: H, h, t, win } = CELL;
  const stone = paintedStone({ base: "#a49c90", metres: 2.2, cracks: 10, seed: 5 }), floor = paintedStone({ base: "#8e877d", metres: 3, cracks: 6, seed: 9 });
  B.box(2 * H + 2.4, 0.2, 2 * H + 2.4, floor, 0, -0.088, 0.4, 0.02);   // a stone pad (the plateau around it is grass)
  B.box(t, h, 2 * H + t, stone, -H, h / 2, 0, 0.02); B.box(t, h, 2 * H + t, stone, H, h / 2, 0, 0.02);
  // back wall around the window
  const zb = -H; B.box(2 * H, win.y[0], t, stone, 0, win.y[0] / 2, zb, 0.02); B.box(2 * H, h - win.y[1], t, stone, 0, (h + win.y[1]) / 2, zb, 0.02);
  B.box(H + win.x[0], win.y[1] - win.y[0], t, stone, (-H + win.x[0]) / 2, (win.y[0] + win.y[1]) / 2, zb, 0.02); B.box(H - win.x[1], win.y[1] - win.y[0], t, stone, (H + win.x[1]) / 2, (win.y[0] + win.y[1]) / 2, zb, 0.02);
  // corridor walls outside, a bunk, a bucket
  const bunkM = paintedMetal("#6d7684"); B.box(0.8, 0.08, 1.9, M("#c8b48c"), -1.05, 0.55, -0.4, 0.02); B.box(0.8, 0.1, 1.9, bunkM, -1.05, 0.47, -0.4, 0.01); for (const z of [-1.25, 0.45]) B.box(0.06, 0.5, 0.06, bunkM, -0.7, 0.25, z, 0);
  B.box(0.75, 0.12, 0.35, M("#e9e2d2"), -1.05, 0.65, -1.15, 0.04);   // pillow
  B.cyl(0.16, 0.32, paintedMetal("#8c96a2"), 1.15, 0.16, 0.9, [0, 0, 0], 16, 0.19);
  // the door of bars at the front
  const barM = paintedMetal("#454b55"); for (let x = -H + 0.12; x < H - 0.05; x += 0.17) B.cyl(0.022, h - 0.05, barM, x, h / 2, H);
  for (const y of [0.15, 1.2, 2.3]) B.box(2 * H, 0.06, 0.05, barM, 0, y, H, 0.01);
  for (const x of [-H, H]) B.box(t + 0.08, 0.14, 2 * H + t + 0.08, M("#8f877a"), x, h + 0.07, 0, 0.02);   // capstones
  B.box(2 * H + t + 0.08, 0.14, t + 0.08, M("#8f877a"), 0, h + 0.07, -H, 0.02);
  g.add(B.done());
  // window bars: iron (one of them falls) and, later, thick steel
  const ironG = new THREE.Group(), barMesh = (r: number, m: THREE.Material, x: number) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, win.y[1] - win.y[0] + 0.1, 12), m); b.position.set(x, (win.y[0] + win.y[1]) / 2, zb); b.castShadow = true; return b; };
  const iron = paintedMetal("#4a4e58"), bars = CELL.bars.map((x) => barMesh(0.024, iron, x)); bars.forEach((b) => ironG.add(b)); g.add(ironG);
  const steelG = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: "#7fa6d8", roughness: 0.22, metalness: 0.7 });
  CELL.bars.forEach((x) => steelG.add(barMesh(0.05, steel, x))); for (const y of [win.y[0] + 0.18, win.y[1] - 0.18]) { const c = new THREE.Mesh(new THREE.BoxGeometry(win.x[1] - win.x[0], 0.07, 0.1), steel); c.position.set(0, y, zb); steelG.add(c); }
  g.add(steelG);
  // the hole: a dark ellipse on the inner face of the back wall, with rubble on the floor
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), new THREE.MeshBasicMaterial({ color: "#1d130e", toneMapped: false }));
  hole.position.set(CELL.hole[0], CELL.hole[1], zb + t / 2 + 0.04); hole.scale.set(1, 1.25, 1); g.add(hole);
  const rub = new Builder(), rm = M("#9a9184"); for (let i = 0; i < 9; i++) rub.box(0.08 + 0.05 * (i % 3), 0.06, 0.09, rm, CELL.hole[0] - 0.4 + 0.1 * i, 0.03, zb + 0.35 + 0.08 * ((i * 7) % 4), 0.01, [0, i, 0]);
  const rubble = rub.done(); g.add(rubble);
  const s = sign("CELL 14", 0.8, 0.3); s.position.set(0, 2.75, H + 0.05); g.add(s);
  inkOutline(g, { width: 0.016, min: 1.6, max: 5 });
  const cut = wordOf(4, "bars") + 2, steelOn = wordOf(5, "so") - 3, dig = wordOf(6, "digs");
  return { g, update: (F: number) => {
    const fall = ramp(F, cut, cut + 10); bars[1].position.y = (win.y[0] + win.y[1]) / 2 - fall * 1.2; bars[1].rotation.z = fall * 1.3; bars[1].position.z = zb + 0.25 * fall;
    ironG.visible = F < steelOn; steelG.visible = F >= steelOn;
    const k = ramp(F, dig, dig + 50); hole.visible = k > 0.01; hole.scale.set(Math.max(0.01, k), 1.25 * Math.max(0.01, k), 1); rubble.visible = k > 0.2; } };
};

// =============== CELL BLOCK: a huge hall; two rows of cells back to back in the middle; a gun gallery (steel cage) high on the long wall ===============
const buildBlock = () => {
  const g = new THREE.Group(), B = new Builder(), C = BLOCK, [hx, hz] = C.hall, W = C.cells * C.cw;
  const conc = paintedStone({ base: "#b9b2a4", metres: 4, cracks: 4, seed: 4 }), wall = M("#d9d0bc"), cellW = M("#efe6d2"), barM = paintedMetal("#3f4651"), green = M("#6f8f7a");
  B.box(2 * hx + 2, 0.2, 2 * hz + 2, conc, 0, -0.088, 0, 0);
  for (let tier = 0; tier < C.tiers; tier++) { const y0 = tier * C.tier;
    for (const row of [1, -1]) {
      for (let i = 0; i <= C.cells; i++) B.box(0.16, C.tier, C.depth, cellW, -W / 2 + i * C.cw, y0 + C.tier / 2, row * C.depth / 2, 0.01);
      for (let i = 0; i < C.cells; i++) { const x0 = -W / 2 + i * C.cw;
        for (let x = x0 + 0.16; x < x0 + C.cw - 0.08; x += 0.17) B.cyl(0.018, C.tier - 0.2, barM, x, y0 + C.tier / 2 - 0.05, row * C.depth);
        B.box(C.cw, 0.07, 0.05, barM, x0 + C.cw / 2, y0 + 1.3, row * C.depth, 0); B.box(C.cw, 0.25, 0.08, green, x0 + C.cw / 2, y0 + C.tier - 0.12, row * C.depth, 0); }
      // tier slab + the walkway out front with a rail
      B.box(W + 0.2, 0.2, C.depth, cellW, 0, y0 + C.tier, row * C.depth / 2, 0.01);
      if (tier > 0) { B.box(W + 0.2, 0.12, 1.1, M("#9aa39b"), 0, y0, row * (C.depth + 0.55), 0); B.box(W, 0.06, 0.06, barM, 0, y0 + 1.0, row * (C.depth + 1.08), 0);
        for (let x = -W / 2; x <= W / 2; x += 1) B.box(0.05, 1.0, 0.05, barM, x, y0 + 0.5, row * (C.depth + 1.08), 0); } }
    B.box(W, C.tier, 0.25, cellW, 0, y0 + C.tier / 2, 0, 0.01); }
  B.box(W + 0.4, 0.3, 2 * C.depth + 0.4, M("#c8bda6"), 0, C.tiers * C.tier + 0.15, 0, 0.02);
  // stairs at one end
  for (let s = 0; s < 12; s++) B.box(1.0, 0.12, 0.3, barM, W / 2 + 0.8, 0.22 * s + 0.1, 2.8 - 0.28 * s, 0);
  const cells = B.done(); g.add(cells);
  // hall walls (no shadow: the sun comes in like daylight through the high windows), roof beams (striped shadows), windows
  const H = new Builder();
  // three walls; the front (+z, toward the yard) is an open colonnade so the camera can fly in and out
  H.box(2 * hx, C.wallH, 0.5, wall, 0, C.wallH / 2, -hz, 0); H.box(0.5, C.wallH, 2 * hz, wall, -hx, C.wallH / 2, 0, 0); H.box(0.5, C.wallH, 2 * hz, wall, hx, C.wallH / 2, 0, 0);
  for (const x of [-hx + 0.3, -7, 0, hx - 0.3]) { H.box(0.7, C.wallH, 0.7, wall, x, C.wallH / 2, hz, 0.03); H.box(0.95, 0.4, 0.95, M("#c8bda6"), x, 0.2, hz, 0.02); }
  H.box(2 * hx, 0.6, 0.6, M("#c8bda6"), 0, C.wallH - 0.3, hz, 0.02);
  const glass = new THREE.MeshStandardMaterial({ color: "#cfe6f6", emissive: new THREE.Color("#bfe0f8"), emissiveIntensity: 0.55, roughness: 0.3 });
  for (let x = -hx + 2.5; x < hx - 1; x += 3.2) if (Math.abs(x) > 7) H.box(1.4, 3.6, 0.05, glass, x, 6.6, -hz + 0.27, 0);
  for (let z = -hz + 2.5; z < hz - 1; z += 3.2) for (const x of [-hx + 0.27, hx - 0.27]) H.box(0.05, 3.6, 1.4, glass, x, 6.6, z, 0);
  // the same windows seen from outside, with stone sills, so the hall reads as a building from the air
  const sill = M("#b8ad96"); for (let z = -hz + 2.5; z < hz - 1; z += 3.2) for (const x of [-hx - 0.27, hx + 0.27]) { H.box(0.05, 3.6, 1.4, glass, x, 6.6, z, 0); H.box(0.25, 0.15, 1.7, sill, x, 4.75, z, 0.01); }
  for (let x = -hx + 2.5; x < hx - 1; x += 3.2) { H.box(1.4, 3.6, 0.05, glass, x, 6.6, -hz - 0.27, 0); H.box(1.7, 0.15, 0.25, sill, x, 4.75, -hz - 0.27, 0.01); }
  H.box(2 * hx + 1.2, 0.5, 2 * hz + 1.2, M("#9b8e78"), 0, C.wallH + 0.5, 0, 0.03);   // roof slab over the beams
  g.add(noShadow(H.done()));
  const R = new Builder(); for (let x = -hx; x <= hx; x += 1.6) R.box(0.35, 0.5, 2 * hz, M("#8d8678"), x, C.wallH, 0, 0); g.add(R.done());
  // the gun gallery: a steel cage high on the back (−z) wall, its barred front facing the hall
  const G = new Builder(), gy = C.gallery.y, gz = C.gallery.z, [gx0, gx1] = C.gallery.x, cage = paintedMetal("#56606e", { rough: 0.35, metal: 0.4 }), fz = gz + 0.7, dz = fz + hz;
  G.box(gx1 - gx0, 0.18, dz + 0.2, cage, 0, gy - 0.09, (fz - hz) / 2, 0); G.box(gx1 - gx0, 0.15, dz + 0.2, cage, 0, gy + 2.6, (fz - hz) / 2, 0);
  for (let x = gx0; x <= gx1 + 0.01; x += 0.32) G.cyl(0.02, 2.6, cage, x, gy + 1.3, fz);
  for (const y of [gy + 0.05, gy + 1.0, gy + 2.0]) G.box(gx1 - gx0, 0.05, 0.05, cage, 0, y, fz, 0);
  for (let x = gx0; x <= gx1; x += 2) G.box(0.12, gy, 0.12, cage, x, gy / 2, fz, 0);   // posts down to the floor
  for (const x of [gx0, gx1]) G.box(0.05, 2.6, dz, cage, x, gy + 1.3, (fz - hz) / 2, 0);   // cage ends
  g.add(G.done());
  // the hole between two cells back to back (row −z, cell 6) and its rubble
  // the hole through the shared back wall, opening into the front (+z) cell at x 0..2, and its rubble
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: "#1d130e", toneMapped: false })); hole.position.set(1.0, 0.75, 0.135); hole.scale.set(1, 1.2, 1); g.add(hole);
  const rb = new Builder(); for (let i = 0; i < 10; i++) rb.box(0.1, 0.07, 0.1, M("#cfc6b2"), 0.6 + 0.09 * i, 0.035, 0.35 + 0.1 * ((i * 5) % 4), 0.01, [0, i, 0]); g.add(rb.done());
  const s1 = sign("BLOCK D", 2.4, 0.6, "#2d4a3a", "#f3ead2"); s1.position.set(0, 8.5, -hz + 0.3); g.add(s1);
  const s2 = sign("GUN GALLERY", 2.2, 0.45, "#e3c04a", "#2a1a12"); s2.position.set(0, gy + 2.95, fz + 0.02); g.add(s2);
  inkOutline(g, { width: 0.02, min: 1.4, max: 5 });
  return { g, update: (_F: number) => {} };
};

// =============== YARD: between the cell block's open front (z = −26) and a tall stone wall toward the sea (z = +9); a guard tower ===============
const buildYard = () => {
  const g = new THREE.Group(), B = new Builder(), Y = YARD, hw = Y.half, z0 = -26, conc = paintedStone({ base: "#c4bdae", metres: 5, cracks: 5, seed: 8 }), wallS = paintedStone({ base: "#b3a690", metres: 2.4, cracks: 12, seed: 6 });
  B.box(2 * hw, 0.2, Y.wallZ - z0, conc, 0, -0.088, (Y.wallZ + z0) / 2, 0);
  // the big wall (+z) with its coping; the side walls; short walls closing the gaps beside the cell block
  B.box(2 * hw + Y.wallT, Y.wallH, Y.wallT, wallS, 0, Y.wallH / 2, Y.wallZ, 0.03); B.box(2 * hw + Y.wallT + 0.2, 0.18, Y.wallT + 0.2, M("#9b8e78"), 0, Y.wallH + 0.09, Y.wallZ, 0.02);
  for (const x of [-hw, hw]) { B.box(Y.wallT, Y.wallH, Y.wallZ - z0, wallS, x, Y.wallH / 2, (Y.wallZ + z0) / 2, 0.03); B.box(Y.wallT + 0.2, 0.18, Y.wallZ - z0, M("#9b8e78"), x, Y.wallH + 0.09, (Y.wallZ + z0) / 2, 0.02); }
  for (const x of [-hw + 2.5, hw - 2.5]) B.box(5, Y.wallH, Y.wallT, wallS, x, Y.wallH / 2, z0, 0.03);
  for (let x = -hw + 2; x < hw; x += 4) B.box(0.5, Y.wallH + 0.1, 0.25, M("#a69a84"), x, Y.wallH / 2, Y.wallZ - Y.wallT / 2 - 0.1, 0.02);   // buttresses
  // the guard tower: four legs with braces, a cabin with windows all round, a railing, a hipped roof, a ladder
  const tw = M("#e8dfcc"), roof = M("#b8463a"), legM = paintedMetal("#6b6f76"), TX = 12, TZ = Y.wallZ - 2.2, TH = 8;
  for (const [dx, dz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) B.box(0.22, TH, 0.22, legM, TX + dx, TH / 2, TZ + dz, 0.02);
  for (let y = 1.6; y < TH; y += 2.2) { B.box(2.4, 0.1, 0.1, legM, TX, y, TZ - 1.2, 0); B.box(2.4, 0.1, 0.1, legM, TX, y, TZ + 1.2, 0); B.box(0.1, 0.1, 2.4, legM, TX - 1.2, y, TZ, 0); B.box(0.1, 0.1, 2.4, legM, TX + 1.2, y, TZ, 0); }
  B.box(3.6, 0.25, 3.6, tw, TX, TH + 0.12, TZ, 0.02);
  for (const [dx, dz, w, d] of [[0, -1.5, 3.0, 0.12], [0, 1.5, 3.0, 0.12], [-1.5, 0, 0.12, 3.0], [1.5, 0, 0.12, 3.0]] as [number, number, number, number][]) { B.box(w, 0.9, d, tw, TX + dx, TH + 0.7, TZ + dz, 0.01); B.box(w, 0.3, d, tw, TX + dx, TH + 2.35, TZ + dz, 0.01); }
  for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) B.box(0.14, 2.3, 0.14, tw, TX + dx, TH + 1.35, TZ + dz, 0.01);
  const glassT = new THREE.MeshStandardMaterial({ color: "#a9cfe6", roughness: 0.15, metalness: 0.2 }); for (const [dx, dz, w, d] of [[0, -1.5, 2.8, 0.04], [0, 1.5, 2.8, 0.04], [-1.5, 0, 0.04, 2.8], [1.5, 0, 0.04, 2.8]] as [number, number, number, number][]) B.box(w, 1.05, d, glassT, TX + dx, TH + 1.67, TZ + dz, 0);
  for (const dz of [-1.75, 1.75]) B.box(3.6, 0.06, 0.06, legM, TX, TH + 1.05, TZ + dz, 0); for (const dx of [-1.75, 1.75]) B.box(0.06, 0.06, 3.6, legM, TX + dx, TH + 1.05, TZ, 0);
  B.cyl(2.75, 1.3, roof, TX, TH + 3.15, TZ, [0, Math.PI / 4, 0], 4, 0.12);
  for (let y = 0.3; y < TH; y += 0.35) B.box(0.6, 0.05, 0.05, legM, TX - 1.55, y, TZ - 1.2 + 0.0, 0); for (const dx of [-1.85, -1.25]) B.box(0.05, TH, 0.05, legM, TX + dx, TH / 2, TZ - 1.2, 0);
  // benches, painted lines, lamp posts
  const bench = paintedWood({ base: "#a8743e", width: 0.14 }); for (const x of [-12, -6, 7]) { B.box(2.4, 0.08, 0.45, bench, x, 0.48, -18, 0.01); B.box(0.1, 0.46, 0.4, M("#585e66"), x - 1, 0.23, -18, 0); B.box(0.1, 0.46, 0.4, M("#585e66"), x + 1, 0.23, -18, 0); }
  const line = M("#f2ecdc"); B.box(0.12, 0.012, 22, line, -10, 0.018, -8, 0); B.box(0.12, 0.012, 22, line, 10, 0.018, -8, 0); B.box(20, 0.012, 0.12, line, 0, 0.018, -12, 0);
  for (const x of [-16, 16]) { B.cyl(0.08, 6, M("#4a4f58"), x, 3, -14); B.box(0.6, 0.25, 0.4, M("#4a4f58"), x, 6.1, -14, 0.02); }
  for (let x = -hw + 1; x <= hw - 1; x += 2) B.box(0.08, 0.7, 0.08, M("#4a4f58"), x, Y.wallH + 0.5, Y.wallZ - Y.wallT / 2 + 0.05, 0);   // barbed-wire posts
  g.add(B.done());
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2 * hw - 2, 6), M("#3a3e44")); wire.rotation.z = Math.PI / 2; wire.position.set(0, Y.wallH + 0.75, Y.wallZ - Y.wallT / 2 + 0.05); g.add(wire);
  const s = sign("YARD", 1.4, 0.5, "#2d4a3a", "#f3ead2"); s.position.set(-6, 2.6, Y.wallZ - Y.wallT / 2 - 0.03); s.rotation.y = Math.PI; g.add(s);
  inkOutline(g, { width: 0.02, min: 1.4, max: 5 });
  return { g, update: (_F: number) => {} };
};

// =============== DINING HALL: one long table, trays and cups; tear-gas canisters set in the ceiling ===============
const buildDining = () => {
  const g = new THREE.Group(), B = new Builder(), D = DINING, [hx, hz] = D.half, T = D.table;
  const tiles = paintedStone({ base: "#c9bfa8", metres: 3, cracks: 2, seed: 12 }), wall = M("#e7dcc2"), wood = paintedWood({ base: "#c08a50", width: 0.2, metres: 2 });
  B.box(2 * hx + 1, 0.2, 2 * hz + 1, tiles, 0, -0.088, 0, 0);
  B.box(T.len, 0.08, T.w, wood, 0, T.y - 0.04, 0, 0.02); for (const x of [-T.len / 2 + 0.3, -2, 2, T.len / 2 - 0.3]) for (const z of [-0.35, 0.35]) B.box(0.08, T.y - 0.08, 0.08, M("#5e646e"), x, (T.y - 0.08) / 2, z, 0);
  const tray = paintedMetal("#a6aeb8"), cup = M("#e9e4d8"), food = M("#d9a24a"), peas = M("#7cb64a");
  for (let x = -T.len / 2 + 0.8; x < T.len / 2 - 2; x += 1.1) { B.box(0.42, 0.03, 0.3, tray, x, T.y + 0.015, -0.2, 0.01); B.ball(0.07, food, x - 0.08, T.y + 0.04, -0.2, [1, 0.5, 1]); B.ball(0.05, peas, x + 0.1, T.y + 0.04, -0.17, [1, 0.5, 1]);
    B.cyl(0.045, 0.11, cup, x + 0.3, T.y + 0.055, 0.0); }
  // the counting tray at the far end: rows of spoons
  B.box(0.6, 0.03, 0.42, tray, 4.6, T.y + 0.015, 0.15, 0.01); const sp = paintedMetal("#cfd6de", { rough: 0.25, metal: 0.6 });
  for (let i = 0; i < 8; i++) { B.box(0.035, 0.012, 0.22, sp, 4.38 + 0.065 * i, T.y + 0.04, 0.18, 0); B.ball(0.03, sp, 4.38 + 0.065 * i, T.y + 0.04, 0.05, [1, 0.35, 1.3]); }
  g.add(B.done());
  // walls and ceiling (no shadow: daylight comes in), the canisters, lamps, a sign
  // three walls; the front (+z) is open between square pillars, under a deep lintel (the camera comes and goes that way)
  const H = new Builder(); H.box(2 * hx, D.h, 0.3, wall, 0, D.h / 2, -hz, 0); H.box(0.3, D.h, 2 * hz, wall, -hx, D.h / 2, 0, 0); H.box(0.3, D.h, 2 * hz, wall, hx, D.h / 2, 0, 0);
  for (const x of [-hx + 0.25, -1, hx - 0.25]) H.box(0.5, D.h, 0.5, wall, x, D.h / 2, hz, 0.02);
  H.box(2 * hx, 1.2, 0.32, M("#7aa38c"), 0, 0.6, -hz, 0);   // green dado
  const glass = new THREE.MeshStandardMaterial({ color: "#d6ecf8", emissive: new THREE.Color("#cfe8f8"), emissiveIntensity: 0.6 }); for (let x = -hx + 2; x < hx - 1; x += 3) H.box(1.2, 1.8, 0.05, glass, x, 2.6, -hz + 0.16, 0);
  H.box(2 * hx, 0.25, 2 * hz, M("#f0e8d6"), 0, D.h + 0.12, 0, 0);
  g.add(noShadow(H.done()));
  const Cn = new Builder(), can = paintedMetal("#7b8590", { rough: 0.3, metal: 0.5 }), red = M("#d8392b");
  for (let x = -6; x <= 6; x += 2) for (const z of [-2, 0, 2]) { Cn.cyl(0.14, 0.42, can, x, D.h - 0.21, z); Cn.cyl(0.145, 0.08, red, x, D.h - 0.25, z); Cn.cyl(0.05, 0.1, can, x, D.h - 0.47, z); Cn.cyl(0.22, 0.03, M("#4a525c"), x, D.h - 0.01, z); }
  g.add(noShadow(Cn.done()));
  const s = sign("MESS HALL", 2.4, 0.55, "#2d4a3a", "#f3ead2"); s.position.set(0, 3.9, -hz + 0.18); g.add(s);
  const s2 = sign("TEAR GAS", 1.0, 0.24, "#e3c04a", "#2a1a12"); s2.position.set(4, D.h - 0.55, -0.2); g.add(s2);
  inkOutline(g, { width: 0.018, min: 1.4, max: 5 });
  return { g, update: (_F: number) => {} };
};

// =============== THE ISLAND: a rock in the bay with the prison on top, a lighthouse with a sweeping searchlight; the city across the water ===============
const buildIsland = () => {
  const g = new THREE.Group(), B = new Builder(), I = ISLAND;
  const rock = paintedStone({ base: "#8f8374", metres: 14, cracks: 20, seed: 21 }), rock2 = paintedStone({ base: "#a39280", metres: 10, cracks: 14, seed: 22 }), grass = M("#7f9f58");
  B.ball(1, rock, 0, -6, 0, [I.r, I.top + 6, I.r * 0.62]); B.ball(1, rock2, -42, -4, 10, [36, 22, 30]); B.ball(1, rock2, 40, -4, -8, [34, 20, 28]); B.ball(1, rock, 18, -6, 26, [30, 16, 20]);
  B.box(110, 2, 46, grass, 0, I.top - 1.5, 0, 0.4);
  // the cellhouse with rows of windows, side buildings, water tower, a dock at the waterline
  const white = M("#efe6d4"), roofM = M("#8e8a82"), winM = new THREE.MeshStandardMaterial({ color: "#2c3444", emissive: new THREE.Color("#ffc46a"), emissiveIntensity: 0 });
  B.box(58, 12, 18, white, 4, I.top + 6, -2, 0.2); B.box(59, 0.8, 19, roofM, 4, I.top + 12.2, -2, 0.1);
  for (let x = -22; x <= 30; x += 2.6) for (const y of [I.top + 3, I.top + 7.5]) { B.box(1.1, 2.6, 0.2, winM, x, y, 7.05); B.box(1.1, 2.6, 0.2, winM, x, y, -11.05); }
  B.box(16, 8, 12, white, -28, I.top + 4, 8, 0.2); B.box(14, 6, 10, M("#e2d6be"), 34, I.top + 3, 12, 0.2);
  for (let x = -34; x <= -22; x += 2.4) B.box(1.0, 2, 0.2, winM, x, I.top + 4, 14.05);
  for (const [x, z] of [[40, -12], [44, -12], [40, -16], [44, -16]] as [number, number][]) B.box(0.4, 10, 0.4, M("#5a5f68"), x, I.top + 5, z, 0);
  B.cyl(4, 5, M("#c9533e"), 42, I.top + 12.5, -14, [0, 0, 0], 20);
  B.box(26, 1.2, 6, paintedWood({ base: "#8a6040", width: 0.3, metres: 3 }), 30, 1.2, 44, 0.1); for (let x = 18; x <= 42; x += 4) B.cyl(0.35, 4, M("#5c4330"), x, 0, 46.5);
  // lighthouse
  const LX = -30, LZ = 2; B.cyl(2.2, 24, M("#f4efe4"), LX, I.top + 12, LZ, [0, 0, 0], 20, 1.7); B.cyl(2.6, 0.8, M("#3c4048"), LX, I.top + 24.4, LZ, [0, 0, 0], 20);
  B.cyl(2.0, 0.8, M("#3c4048"), LX, I.top + 28.4, LZ, [0, 0, 0], 20, 0.3);
  const lampM = new THREE.MeshStandardMaterial({ color: "#fff4c8", emissive: new THREE.Color("#ffd86a"), emissiveIntensity: 0.4 }); B.cyl(1.6, 3.2, lampM, LX, I.top + 26.4, LZ, [0, 0, 0], 16);
  g.add(B.done());
  inkOutline(g, { width: 0.25, min: 1.2, max: 3.5 });
  // searchlight beam (additive cone from the lamp) and the lamp's halo
  const beamPivot = new THREE.Group(); beamPivot.position.set(LX, I.top + 26.4, LZ); g.add(beamPivot);
  const L = 260, cone = new THREE.ConeGeometry(14, L, 32, 1, true); cone.translate(0, -L / 2, 0); cone.rotateX(-Math.PI / 2);
  // the beam fades along its length (bright at the lamp, gone at the far end): a canvas gradient on the cone's v
  const bc = document.createElement("canvas"); bc.width = 4; bc.height = 256; { const q = bc.getContext("2d")!, gr = q.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.12, "#b0a890"); gr.addColorStop(0.5, "#3a3630"); gr.addColorStop(1, "#000000"); q.fillStyle = gr; q.fillRect(0, 0, 4, 256); }
  const beamTex = new THREE.CanvasTexture(bc); beamTex.colorSpace = THREE.SRGBColorSpace;
  const beamMat = new THREE.MeshBasicMaterial({ color: "#fff1c4", map: beamTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, fog: false });
  const beam = new THREE.Mesh(cone, beamMat); beam.rotation.x = 0.17; beam.userData.noInk = true; beamPivot.add(beam);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: "#ffe9a8", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); halo.scale.setScalar(26); beamPivot.add(halo);
  // the city across the bay: towers with a window texture that lights up at night
  const city = new THREE.Group(), wc = document.createElement("canvas"); wc.width = 64; wc.height = 128; { const q = wc.getContext("2d")!; q.fillStyle = "#000"; q.fillRect(0, 0, 64, 128);
    for (let y = 4; y < 128; y += 10) for (let x = 4; x < 64; x += 10) { if (((x * 7 + y * 13) % 5) > 1) { q.fillStyle = "#ffd890"; q.fillRect(x, y, 5, 6); } } }
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(2, 4);
  const cityMats = ["#9fb4cc", "#b8c4d4", "#8ea2bc", "#c9cfd8"].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color("#ffd890"), emissiveMap: wt, emissiveIntensity: 0, roughness: 0.8 }));
  for (let i = 0; i < 70; i++) { const r = Math.sin(i * 91.7) * 0.5 + 0.5, x = CITY.x[0] + (i / 69) * (CITY.x[1] - CITY.x[0]) + 6 * Math.sin(i * 3.1), h = 25 + 110 * Math.pow(r, 1.6) * (1 - Math.abs(x) / 700);
    const b = new THREE.Mesh(new THREE.BoxGeometry(14 + 8 * r, h, 14), cityMats[i % 4]); b.position.set(x, h / 2, CITY.z + 40 * Math.sin(i * 1.7)); city.add(b); }
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), M("#6f8a60")); hill.scale.set(900, 70, 160); hill.position.set(0, -20, CITY.z + 200); city.add(hill);
  g.add(city);
  return { g, city, update: (F: number, night: number) => {
    const t = F / 30; beamPivot.rotation.y = 0.35 + 0.6 * Math.sin(t * 0.9);
    beamMat.opacity = 0.42 * night; (halo.material as THREE.SpriteMaterial).opacity = 0.95 * night; lampM.emissiveIntensity = 0.4 + 2.6 * night;
    winM.emissiveIntensity = 1.4 * night; cityMats.forEach((m) => { m.emissiveIntensity = 1.8 * night; }); } };
};

// =============== THE WORLD: the mainland (kit/land.ts) with this short's roads, hills, poles, trees, bushes and clouds ===============
const buildWorld = () => {
  const I = PLACES.island;
  return buildLand({ bounds: MAINLAND, height: LAND, shore: "+z", roads: [{ a: [-25, 7.5], b: [125, 7.5] }],
    hills: [[-60, -170, 120, 34, 60, "#7fb65a"], [60, -210, 150, 48, 70, "#76ad57"], [190, -180, 120, 38, 60, "#80b75c"], [-130, -260, 160, 60, 80, "#86b469"], [120, -320, 220, 80, 90, "#8ab46e"]],
    poles: { from: [-24, -16], to: [123, -16] },
    trees: [
      // around the shed and the cell
      ["oak", 2, -5.5, -8, 8], ["linden", 4, 6, -9.5, 9.5], ["birch", 1, 15, -7, 8.5], ["poplar", 3, 31, -10, 11], ["spread", 5, 38, -12, 9], ["oak", 6, -16, -4, 9],
      // along the coast and behind the block and the mess hall
      ["lean", 7, 30, 56, 8], ["pine", 8, 96, 52, 10], ["teal", 9, 104, 30, 9], ["linden", 10, 88, -14, 10], ["oak", 11, 106, -12, 9], ["fir", 12, 120, -6, 11],
      // a belt of trees inland in front of the hills
      ...treeBelt([-70, -34], [129.5, -34], 22),
      // on the island (its own top), seen across the bay
      ["pine", 8, I[0] - 10, I[2] + 14, 11, ISLAND.top], ["oak", 2, I[0] + 22, I[2] + 15, 10, ISLAND.top], ["lean", 7, I[0] - 45, I[2] - 8, 12, ISLAND.top], ["fir", 12, I[0] + 48, I[2] + 10, 10, ISLAND.top],
    ],
    bushes: [[1, -2.6, -1.0, 1.2], [2, 2.8, -2.4, 1.0, true], [3, 20.8, -3.2, 1.1], [1, 28.2, -2.6, 1.0, true], [4, 26, 50, 1.4], [5, 98, 46, 1.2, true], [6, 36, 24, 1.3]],
    // painted cumulus: over the hills (behind the sets) and over the bay (behind the island)
    clouds: [[-300, 260, -900, 520, 3], [150, 300, -1100, 640, 5], [500, 230, -800, 480, 8], [-600, 200, 700, 520, 11], [-150, 260, 1400, 700, 13], [380, 220, 1200, 560, 17], [900, 240, 900, 520, 19]],
  });
};

export const mountSets = (root: THREE.Object3D) => {
  const S = { shed: buildShed(), cell: buildCell(), block: buildBlock(), yard: buildYard(), dining: buildDining(), island: buildIsland() };
  (Object.keys(S) as Place[]).forEach((k) => { S[k].g.position.set(...(PLACES[k] as T3)); root.add(S[k].g); });
  const world = buildWorld(); root.add(world.g);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.userData.isInk) (o as THREE.Mesh).receiveShadow = true; });
  return { S, world, update: (F: number, night: number, cam: THREE.Camera) => { S.shed.update(F); S.cell.update(F); S.island.update(F, night); world.update(F, night, cam); } };
};
