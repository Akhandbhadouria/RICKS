// tent_hideout · THE SETS on one map (kit/land.ts): the camp (two tents, the rock, the pit → hideout → log cabin with a trap door,
// pipe and lantern), the hollow tree with its bark door and platform, and the cliff with the waterfall, the room carved behind it,
// the pool and the stream to the sea; the zip line and the drone. Every moving part reads the story clock in layout.ts.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedStone } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { buildLand, treeBelt } from "../../kit/land";
import {
  PLACES, LAND, MAINLAND, PIT, ROCK, TENT, FRIEND_TENT, ROOF, HATCH, PIPE, LANTERN, CUT_TREES, TREE, CLIFF, MOUTH, FALL, POOL,
  digK, tentAt, branchK, branchDrop, treeFall, logK, dirtK, mossK, hatchOpen, hatchGone, pipeOut, lanternOn, treeDoor,
  ZIP_A, ZIP_B, zipEnds, droneAt, type V3,
} from "./layout";

const M = (c: string) => worldMat(c);
const C = PLACES.camp, TR = PLACES.tree, CL = PLACES.cliff;

/** a canvas texture of streaks: water (vertical = falling, horizontal = flowing) */
function waterTex(vertical: boolean, seed: number) {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256; const g = cv.getContext("2d")!;
  g.fillStyle = "#3d9fd6"; g.fillRect(0, 0, 256, 256); let r = seed; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  for (let i = 0; i < 140; i++) { const x = rnd() * 256, y = rnd() * 256, L = 20 + rnd() * 90, w = 1 + rnd() * 3.5;
    g.fillStyle = rnd() < 0.55 ? "rgba(255,255,255,0.75)" : "rgba(170,225,250,0.8)";
    if (vertical) { g.fillRect(x, y, w, L); g.fillRect(x, y - 256, w, L); } else { g.fillRect(x, y, L, w); g.fillRect(x - 256, y, L, w); } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const waterMat = (t: THREE.Texture, opacity: number) => new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity, roughness: 0.25, metalness: 0,
  emissive: new THREE.Color("#2d7fc0"), emissiveIntensity: 0.25, depthWrite: false, side: THREE.DoubleSide });

/** an A-frame tent (local: door toward +z) with its door flaps rolled open */
function buildTent(cloth: string, trim: string) {
  const g = new THREE.Group(), { w, l, h } = TENT, mat = new THREE.MeshStandardMaterial({ color: cloth, roughness: 0.85, side: THREE.DoubleSide });
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0);
  const back = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); back.position.z = -l / 2; g.add(back);
  const side = Math.hypot(w / 2, h), ang = Math.atan2(h, w / 2);
  for (const sg of [-1, 1]) { const q = new THREE.Group(), p = new THREE.Mesh(new THREE.PlaneGeometry(side, l), mat); p.rotation.x = -Math.PI / 2; p.castShadow = p.receiveShadow = true;
    q.add(p); q.rotation.z = -sg * ang; q.position.set(sg * w / 4, h / 2, 0); g.add(q); }
  // door flaps rolled to the sides, a ridge pole, guy stakes
  const B = new Builder(), tm = M(trim);
  for (const sg of [-1, 1]) B.cyl(0.09, h * 0.95, tm, sg * w * 0.27, h * 0.45, l / 2 + 0.02, [0, 0, sg * (Math.PI / 2 - ang)], 10);
  B.cyl(0.03, l + 0.3, M("#5a3a22"), 0, h + 0.02, 0, [Math.PI / 2, 0, 0], 8);
  for (const sg of [-1, 1]) for (const e of [-1, 1]) B.cyl(0.025, 0.3, M("#c9c2b0"), sg * (w / 2 + 0.25), 0.1, e * (l / 2 - 0.2), [0, 0, 0], 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, l), M("#5b4a3a")); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.012; g.add(floor);
  g.add(B.done());
  return g;
}

/** a small stylised pine he can cut down: pivot at its base */
function buildPine(h: number, seed: number) {
  const g = new THREE.Group(), B = new Builder(), bark = paintedWood({ base: "#7a4e2c", width: 0.12, vertical: true, metres: 1.2 });
  B.cyl(0.2, h * 0.45, bark, 0, h * 0.22, 0, [0, 0, 0], 10, 0.24);
  const greens = ["#2f7d4a", "#3a8f52", "#2a7044"];
  for (let i = 0; i < 3; i++) B.cyl(0.0, h * 0.36, M(greens[(i + seed) % 3]), 0, h * (0.42 + i * 0.17), 0, [0, 0, 0], 12, h * (0.26 - i * 0.05));
  g.add(B.done()); inkOutline(g, { width: 0.02, min: 2, max: 5 }); return g;
}

export const mountSets = (root: THREE.Group) => {
  const [cx, cz] = [C[0], C[2]];
  const world = buildLand({ bounds: MAINLAND, height: LAND, shore: "+z",
    cutaway: { x: [cx + PIT.x[0], cx + PIT.x[1]], z: [cz + PIT.z[0], cz + PIT.z[1]], depth: PIT.depth },
    hills: [[-40, -150, 110, 34, 60, "#7fb65a"], [70, -190, 140, 46, 70, "#76ad57"], [150, -150, 100, 36, 60, "#80b75c"], [-100, -60, 60, 22, 50, "#86ba60"]],
    trees: [["oak", 2, -14, -10, 9], ["linden", 4, -20, -3, 10], ["birch", 1, 15, 4, 8.5], ["poplar", 3, -8, -16, 11], ["spread", 5, 20, -14, 9], ["birch", 6, -24, 10, 8],
      ["pine", 7, 26, -24, 10], ["oak", 8, 56, -26, 9], ["linden", 9, 68, -20, 10],
      ...treeBelt([-70, -40], [14, -44], 9), ...treeBelt([66, -40], [120, -30], 6),
      // on top of the cliff
      ["pine", 11, 24, -50, 9, LAND + CLIFF.h], ["oak", 12, 31, -58, 10, LAND + CLIFF.h], ["pine", 13, 50, -52, 9, LAND + CLIFF.h], ["linden", 14, 58, -62, 10, LAND + CLIFF.h], ["spread", 15, 46, -66, 9, LAND + CLIFF.h]],
    bushes: [[1, -7.5, -1.5, 1.2], [2, -9, 8, 1.0, true], [3, 4.5, -10, 1.2], [4, 12.5, -2.5, 1.1], [5, -2, 8.5, 1.0], [6, 34, -27, 1.3], [7, 47, -27.5, 1.2]],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, -760, 460, 8], [-40, 210, 700, 420, 9]] });
  root.add(world.g);
  const camp = new THREE.Group(); camp.position.set(C[0], C[1], C[2]); root.add(camp);
  const animated: ((F: number, cam: THREE.Camera) => void)[] = [];

  // ---------------- the camp: the rock, the friend's tent, a fire ring ----------------
  { const geo = new THREE.DodecahedronGeometry(ROCK.r, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + 0.1 * Math.sin(p.getX(i) * 4 + p.getY(i) * 3); p.setXYZ(i, p.getX(i) * 1.25 * k, p.getY(i) * 1.05 * k, p.getZ(i) * 0.95 * k); }
    geo.computeVertexNormals(); const rock = new THREE.Mesh(geo, paintedStone({ base: "#8f8b86", metres: 2, cracks: 6, seed: 7 })); rock.castShadow = rock.receiveShadow = true;
    rock.position.set(ROCK.at[0], ROCK.r * 0.8, ROCK.at[2]); const rg = new THREE.Group(); rg.add(rock); inkOutline(rg, { width: 0.02, min: 2, max: 6 }); camp.add(rg); }
  { const ft = buildTent("#2f9c95", "#1d6c67"); ft.position.set(...FRIEND_TENT); ft.rotation.y = 0.5; inkOutline(ft, { width: 0.015, min: 1.5, max: 4 }); camp.add(ft);
    const B = new Builder(), st = paintedStone({ base: "#9a948c", metres: 1, cracks: 3, seed: 9 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; B.ball(0.17, st, -6 + Math.cos(a) * 0.55, 0.08, 5.6 + Math.sin(a) * 0.55, [1.2, 0.7, 1]); }
    for (let i = 0; i < 3; i++) B.cyl(0.06, 0.8, M("#5a3a22"), -6, 0.12, 5.6, [Math.PI / 2, (i * Math.PI) / 3, 0], 8);
    const fr = B.done(); inkOutline(fr, { width: 0.012, min: 1, max: 3 }); camp.add(fr); }

  // ---------------- the pit (camp-local): soil walls facing in, a floor; hidden under the grass until the land is cut ----------------
  const pit = new THREE.Group(); camp.add(pit);
  const soil = paintedStone({ base: "#7a5636", metres: 1.6, cracks: 5, seed: 21 }); soil.side = THREE.FrontSide;
  { const [x0, x1] = PIT.x, [z0, z1] = PIT.z, d = PIT.depth, W = x1 - x0, Dz = z1 - z0, y = -d / 2 - 0.01;
    const wall = (w: number, px: number, pz: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), soil); m.position.set(px, y, pz); m.rotation.y = ry; m.receiveShadow = true; pit.add(m); };
    wall(W, (x0 + x1) / 2, z0, 0); wall(W, (x0 + x1) / 2, z1, Math.PI); wall(Dz, x0, (z0 + z1) / 2, Math.PI / 2); wall(Dz, x1, (z0 + z1) / 2, -Math.PI / 2);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, Dz), paintedStone({ base: "#6a4a2e", metres: 1.2, cracks: 3, seed: 22 })); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, -d, (z0 + z1) / 2); fl.receiveShadow = true; pit.add(fl);
    // the cabin's insides: corner posts, a rug, a ladder under the trap door, a crate (they belong to the hideout from the start)
    const B = new Builder(), post = paintedWood({ base: "#8a5a34", width: 0.2, vertical: true, metres: 1.4 });
    for (const [px, pz] of [[x0 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2], [x0 + 0.2, z1 - 0.2], [x1 - 0.2, z1 - 0.2]]) B.cyl(0.14, d, post, px, -d / 2, pz, [0, 0, 0], 10);
    for (let i = 0; i < 7; i++) B.cyl(0.035, 1.0, M("#8a5a34"), HATCH.x, -d + 0.3 + i * 0.4, HATCH.z - 0.55, [0, 0, Math.PI / 2], 6);
    for (const s of [-0.5, 0.5]) B.cyl(0.05, d + 0.2, M("#7a4c2a"), HATCH.x + s, -d / 2 + 0.05, HATCH.z - 0.55, [0.12, 0, 0], 8);
    B.box(0.7, 0.5, 0.5, paintedWood({ base: "#b07a46", width: 0.16, metres: 1.2 }), -2.0, -d + 0.25, 1.7, 0.02);
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 40), M("#a8473a")); rug.rotation.x = -Math.PI / 2; rug.scale.set(1.5, 1.1, 1); rug.position.set(0.6, -d + 0.015, 0.2); pit.add(rug);
    pit.add(B.done());
  }
  // the dirt pile behind the pit grows as he digs
  const pile = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), paintedStone({ base: "#86603c", metres: 1.4, cracks: 4, seed: 23 }));
  pile.position.set(0.4, 0, PIT.z[0] - 1.9); pile.castShadow = pile.receiveShadow = true; camp.add(pile);
  animated.push((F) => { const k = digK(F) * (1 - 0.6 * dirtK(F)); pile.scale.set(2.2 * Math.max(0.01, k), 1.0 * Math.max(0.01, k), 1.4 * Math.max(0.01, k)); pile.visible = k > 0.01; });

  // ---------------- the tent (theirs) ----------------
  const tent = buildTent("#e8772e", "#b0521c"); inkOutline(tent, { width: 0.015, min: 1.5, max: 4 }); camp.add(tent);
  animated.push((F) => { const t = tentAt(F); tent.position.set(...t.p); tent.rotation.set(t.tilt, -0.3, 0); tent.scale.set(1 + 0.15 * (1 - t.squash), t.squash, 1); });

  // ---------------- branches over the pit ----------------
  const NB = 8, branches: THREE.Group[] = [];
  for (let i = 0; i < NB; i++) { const b = new THREE.Group(), B = new Builder(), L = PIT.x[1] - PIT.x[0] + 0.9;
    B.cyl(0.05, L, M("#6b4426"), 0, 0, 0, [0, 0, Math.PI / 2], 6);
    for (let j = 0; j < 7; j++) B.ball(0.32, M(["#3f8a3e", "#4c9a42", "#367a38"][(i + j) % 3]), -L / 2 + 0.3 + j * (L - 0.6) / 6, 0.05, ((j * 37 + i * 11) % 7) / 10 - 0.3, [1.4, 0.35, 1.1]);
    b.add(B.done()); inkOutline(b, { width: 0.012, min: 1, max: 3 }); camp.add(b); branches.push(b); }
  animated.push((F) => branches.forEach((b, i) => { const k = branchK(F, i, NB), d = branchDrop(F), z = PIT.z[0] + 0.3 + (i * (PIT.z[1] - PIT.z[0] - 0.6)) / (NB - 1);
    b.visible = k > 0 && logK(F, 0) <= 0; b.position.set(0.1 * Math.sin(i * 2), 0.1 + 1.6 * (1 - k) - d * (PIT.depth - 0.9 - 0.25 * (i % 3)), z); b.rotation.set(0.15 * Math.sin(i), 0.12 * Math.sin(i * 3), d * 0.5 * Math.sin(i * 1.7)); }));

  // ---------------- the trees he cuts down ----------------
  CUT_TREES.forEach((t, i) => { const g = buildPine(t.h, i); g.position.set(...t.at); camp.add(g);
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.25, 10), paintedWood({ base: "#c79a63", width: 0.2, metres: 0.6 })); stump.position.set(t.at[0], 0.12, t.at[2]); camp.add(stump);
    animated.push((F) => { const k = treeFall(F, i); g.rotation.set(0, 0, 0); g.rotateY(t.fall); g.rotateX(k * 1.5); g.position.set(t.at[0], 0.25 * (1 - k) + 0.05, t.at[2]); }); });

  // ---------------- the roof: logs across the pit (split around the trap door), then dirt and moss ----------------
  const logMat = paintedWood({ base: "#9a6438", width: 0.22, metres: 2.4 }), logs: { g: THREE.Group; z: number }[] = [];
  const zs = Array.from({ length: ROOF.n }, (_, i) => PIT.z[0] + 0.02 + ROOF.logR + (i * (PIT.z[1] - PIT.z[0] - 0.04 - 2 * ROOF.logR)) / (ROOF.n - 1));
  zs.forEach((z) => { const g = new THREE.Group(), B = new Builder(), a = PIT.x[0] - 0.5, b = PIT.x[1] + 0.5, h0 = HATCH.x - HATCH.s / 2, h1 = HATCH.x + HATCH.s / 2;
    const inHatch = z > HATCH.z - HATCH.s / 2 && z < HATCH.z + HATCH.s / 2, segs = inHatch ? [[a, h0], [h1, b]] : [[a, b]];
    for (const [s0, s1] of segs) B.cyl(ROOF.logR, s1 - s0, logMat, (s0 + s1) / 2, 0, 0, [0, 0, Math.PI / 2], 12);
    g.add(B.done()); inkOutline(g, { width: 0.012, min: 1, max: 3 }); camp.add(g); logs.push({ g, z }); });
  animated.push((F) => logs.forEach((l, i) => { const k = logK(F, i); l.g.visible = k > 0; l.g.position.set(5.5 * (1 - k), ROOF.y + 0.3 * Math.sin(Math.PI * k), l.z); l.g.rotation.x = (1 - k) * 6; }));
  // the mound: four slabs around the trap door's hole, dirt that turns to moss; a few moss lumps
  const dirt = new THREE.MeshStandardMaterial({ color: "#7d5a3a", roughness: 1 }), moss = new THREE.Color("#5f9a3c"), dirtC = new THREE.Color("#7d5a3a");
  const mound = new THREE.Group(); camp.add(mound);
  { const [x0, x1] = [PIT.x[0] - 0.6, PIT.x[1] + 0.6], [z0, z1] = [PIT.z[0] - 0.6, PIT.z[1] + 0.6], h0 = HATCH.x - HATCH.s / 2, h1 = HATCH.x + HATCH.s / 2, g0 = HATCH.z - HATCH.s / 2, g1 = HATCH.z + HATCH.s / 2;
    const slab = (a: number, b: number, c: number, d: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.36, d - c), dirt); m.position.set((a + b) / 2, 0.18, (c + d) / 2); m.castShadow = m.receiveShadow = true; mound.add(m); };
    slab(x0, h0, z0, z1); slab(h1, x1, z0, z1); slab(h0, h1, z0, g0); slab(h0, h1, g1, z1);
    for (let i = 0; i < 26; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 10), dirt), x = x0 + 0.4 + ((i * 2.37) % (x1 - x0 - 0.8)), z = z0 + 0.4 + ((i * 1.73) % (z1 - z0 - 0.8));
      if (Math.abs(x - HATCH.x) < HATCH.s / 2 + 0.5 && Math.abs(z - HATCH.z) < HATCH.s / 2 + 0.5) continue; if (Math.abs(x - PIPE.x) < 0.5 && Math.abs(z - PIPE.z) < 0.5) continue;
      l.position.set(x, 0.34, z); l.scale.set(1.2 + (i % 3) * 0.3, 0.32 + (i % 2) * 0.12, 1.0 + (i % 4) * 0.2); l.castShadow = true; mound.add(l); }
    // the rim: a soft bank of dirt all round, so the mound meets the grass in a slope
    for (const [a, b, c, d] of [[x0, x1, z0, z0], [x0, x1, z1, z1], [x0, x0, z0, z1], [x1, x1, z0, z1]] as number[][]) { const L = Math.hypot(b - a, d - c) + 0.6;
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, L, 12, 1, false, 0, Math.PI), dirt); r.rotation.set(0, a === b ? 0 : Math.PI / 2, Math.PI / 2); r.position.set((a + b) / 2, 0, (c + d) / 2); r.castShadow = true; mound.add(r); } }
  inkOutline(mound, { width: 0.012, min: 1, max: 3 });
  animated.push((F) => { const k = dirtK(F); mound.visible = k > 0; mound.position.y = ROOF.y + ROOF.logR - 0.36 * (1 - k); mound.scale.y = Math.max(0.01, k); dirt.color.copy(dirtC).lerp(moss, mossK(F)); });
  // the trap door: planks with moss on top, hinged on its back edge; mossed over for good when the entrance moves to the tree
  const hatch = new THREE.Group(), hinge = new THREE.Group(); camp.add(hinge); hinge.add(hatch);
  { const B = new Builder(), pl = paintedWood({ base: "#8a5a34", width: 0.2, metres: 1.2 });
    B.box(HATCH.s, 0.12, HATCH.s, pl, 0, 0, HATCH.s / 2, 0.02); B.box(0.1, 0.1, 0.1, M("#3a3a3a"), 0, 0.1, HATCH.s - 0.2);
    hatch.add(B.done()); const top = new THREE.Mesh(new THREE.BoxGeometry(HATCH.s, 0.1, HATCH.s), dirt); top.position.set(0, 0.1, HATCH.s / 2); hatch.add(top); inkOutline(hatch, { width: 0.012, min: 1, max: 3 }); }
  hinge.position.set(HATCH.x, ROOF.y + ROOF.logR + 0.24, HATCH.z - HATCH.s / 2);
  animated.push((F) => { const k = dirtK(F); hinge.visible = k > 0.98; hinge.rotation.x = -1.9 * hatchOpen(F); hatch.scale.y = 1 + 2.5 * hatchGone(F); });
  // the air pipe (pushed up through the moss, later pulled down again) and the lantern (hung from the ceiling)
  const pipe = new THREE.Group(); camp.add(pipe);
  { const B = new Builder(), mt = new THREE.MeshStandardMaterial({ color: "#8b949c", roughness: 0.5, metalness: 0.4 });
    B.cyl(PIPE.r, 2.0, mt, 0, -1.0, 0, [0, 0, 0], 12); B.cyl(PIPE.r * 1.3, 0.25, mt, 0, 0.0, 0.12, [Math.PI / 2, 0, 0], 12); pipe.add(B.done()); inkOutline(pipe, { width: 0.01, min: 1, max: 3 }); }
  pipe.position.set(PIPE.x, 0, PIPE.z);
  animated.push((F) => { const o = pipeOut(F); pipe.visible = o > 0.01; pipe.position.y = ROOF.y + ROOF.logR + 0.36 + o - 0.12; });
  const lantern = new THREE.Group(); camp.add(lantern); lantern.position.set(...LANTERN);
  const glowM = new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: new THREE.Color("#ffb347"), emissiveIntensity: 0 }), lampL = new THREE.PointLight("#ffb862", 0, 7, 1.4);
  { const B = new Builder(); B.box(0.22, 0.04, 0.22, M("#2e2a26"), 0, 0.17, 0); B.box(0.22, 0.04, 0.22, M("#2e2a26"), 0, -0.17, 0);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.cyl(0.012, 0.34, M("#2e2a26"), a * 0.1, 0, b * 0.1, [0, 0, 0], 6);
    B.cyl(0.006, 0.45, M("#2e2a26"), 0, 0.42, 0, [0, 0, 0], 4); lantern.add(B.done());
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 12), glowM); lantern.add(glow); lampL.position.set(0, -0.1, 0.2); lantern.add(lampL); }
  animated.push((F) => { const k = lanternOn(F); lantern.visible = k > 0; lantern.position.y = LANTERN[1] + 0.4 * (1 - k); lantern.rotation.z = 0.12 * Math.sin(F * 0.09) * (1 - 0.5 * k);
    glowM.emissiveIntensity = 2.2 * k; lampL.intensity = 9 * k * (1 + 0.05 * Math.sin(F * 0.7)); });

  // ---------------- the hollow tree: a bark trunk with a door on the camp side, a platform near the top, a painted crown ----------------
  const tree = new THREE.Group(); tree.position.set(...TR); root.add(tree);
  { const B = new Builder(), bark = paintedWood({ base: "#7b5232", width: 0.16, vertical: true, metres: 2.2 });
    B.cyl(TREE.r * 0.72, TREE.h, bark, 0, TREE.h / 2, 0, [0, 0, 0], 24, TREE.r);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4; B.cyl(0.18, 1.4, bark, Math.sin(a) * (TREE.r + 0.3), 0.3, Math.cos(a) * (TREE.r + 0.3), [Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1], 8, 0.34); }
    // the platform: planks round the trunk, posts and a rail
    const plank = paintedWood({ base: "#a8743f", width: 0.22, metres: 1.4 }), pr = TREE.r * 0.72 + 1.5;
    B.cyl(pr, 0.14, plank, 0, TREE.platY, 0, [0, 0, 0], 28);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; B.cyl(0.05, 0.9, M("#6a4426"), Math.sin(a) * (pr - 0.08), TREE.platY + 0.45, Math.cos(a) * (pr - 0.08), [0, 0, 0], 6); }
    for (let i = 0; i < 4; i++) B.cyl(0.12, 2.2, M("#6a4426"), Math.sin(i * 1.57 + 0.78) * (pr - 0.6), TREE.platY - 0.9, Math.cos(i * 1.57 + 0.78) * (pr - 0.6), [Math.cos(i * 1.57 + 0.78) * 0.6, 0, -Math.sin(i * 1.57 + 0.78) * 0.6], 6);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(pr - 0.08, 0.04, 6, 40), M("#6a4426")); rail.rotation.x = Math.PI / 2; rail.position.y = TREE.platY + 0.9; tree.add(rail);
    // the zip line's post on the cliff side of the platform
    const zx = ZIP_A[0] - TR[0], zz = ZIP_A[2] - TR[2]; B.cyl(0.08, 2.4, M("#5a3a22"), zx, TREE.platY + 1.1, zz, [0, 0, 0], 8);
    tree.add(B.done()); inkOutline(tree, { width: 0.02, min: 1.5, max: 5 }); }
  // the crown: big soft leaf clumps above the platform (3D, so the zip line and the platform stay readable under it)
  { const crown = new THREE.Group(), greens = ["#3f8f45", "#4a9d4c", "#357d3d", "#56a852"];
    const bark = paintedWood({ base: "#7b5232", width: 0.16, vertical: true, metres: 2.2 });
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.2, br = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.6, 8), bark); br.position.set(Math.sin(a) * 1.0, TREE.h + 0.9, Math.cos(a) * 1.0); br.rotation.set(Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7); br.castShadow = true; crown.add(br); }
    const blobs: [number, number, number, number][] = [[0, 3.6, 0, 2.6], [1.9, 2.6, 0.6, 1.9], [-1.8, 2.8, 0.4, 2.0], [0.5, 2.5, 1.9, 1.8], [-0.4, 2.7, -1.9, 1.9], [1.4, 4.3, -0.9, 1.6], [-1.3, 4.4, 1.0, 1.5], [0, 5.3, 0.2, 1.4], [2.0, 2.0, -1.4, 1.4], [-2.2, 2.0, -1.0, 1.4]];
    blobs.forEach(([x, y, z, r], i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), M(greens[i % 4])); b.position.set(x, TREE.h + y + 0.6, z); b.scale.set(1.1, 0.85, 1.1); b.castShadow = true; crown.add(b); });
    inkOutline(crown, { width: 0.025, min: 1.5, max: 5 }); tree.add(crown); }
  // the door: a dark opening in the bark, and a bark panel that swings shut over it
  const doorG = new THREE.Group(); tree.add(doorG); doorG.rotation.y = TREE.door;
  const dr = TREE.r * 0.72 + (TREE.r - TREE.r * 0.72) * (1 - 1.0 / TREE.h) - 0.02;
  { const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.8), M("#1e130c")); hole.position.set(0, 0.95, TREE.r - 0.05); hole.userData.noInk = true; doorG.add(hole); }
  const panelHinge = new THREE.Group(); panelHinge.position.set(-0.52, 0, TREE.r - 0.02); doorG.add(panelHinge);
  { const pnl = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.86, 0.08), paintedWood({ base: "#7b5232", width: 0.16, vertical: true, metres: 2.2 })); pnl.position.set(0.53, 0.95, 0.02); pnl.castShadow = true; panelHinge.add(pnl);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M("#3a2414")); knob.position.set(0.92, 0.95, 0.08); panelHinge.add(knob); void dr; }
  animated.push((F) => { panelHinge.rotation.y = -1.9 * treeDoor(F); });

  // ---------------- the cliff: blocks round the room's mouth; the room carved behind the waterfall ----------------
  const cliff = new THREE.Group(); cliff.position.set(...CL); root.add(cliff);
  { const B = new Builder(), stone = new THREE.MeshStandardMaterial({ color: "#9c978d", roughness: 0.95 }), H = CLIFF.h, back = CLIFF.back;
    const x0 = CLIFF.x[0] - CL[0], x1 = CLIFF.x[1] - CL[0], m0 = -MOUTH.w / 2, m1 = MOUTH.w / 2, blk = (a: number, b: number, y0: number, y1: number, z0: number, z1: number) => B.box(b - a, y1 - y0, z1 - z0, stone, (a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0.3);
    blk(x0, m0, -0.5, H, back, 0); blk(m1, x1, -0.5, H, back, 0); blk(m0, m1, -0.5, MOUTH.y0, back, 0); blk(m0, m1, MOUTH.y1, H, back, 0); blk(m0, m1, MOUTH.y0, MOUTH.y1, back, -MOUTH.depth);
    const rk = new THREE.MeshStandardMaterial({ color: "#8b867d", roughness: 0.95 });
    for (let i = 0; i < 16; i++) { const x = x0 + 2 + ((i * 7.3) % (x1 - x0 - 4)); if (Math.abs(x) < MOUTH.w / 2 + 1.5) continue; B.ball(1.4 + (i % 3) * 0.6, rk, x, 0.6 + (i % 4) * 0.2, 0.6, [1.4, 0.8, 1]); }
    // the face: boulders and slabs bulging out of it at every height, so it reads as rock (never a flat wall)
    for (let i = 0; i < 60; i++) { const x = x0 + 1 + ((i * 13.7) % (x1 - x0 - 2)), y = 1.5 + ((i * 5.3) % (H - 2.5)); if (Math.abs(x) < MOUTH.w / 2 + 0.8 && y < MOUTH.y1 + 1.5) continue;
      B.ball(0.9 + (i % 4) * 0.45, i % 3 === 0 ? rk : stone, x, y, 0.1, [1.5 + (i % 3) * 0.3, 0.75 + (i % 2) * 0.3, 0.5]); }
    for (let i = 0; i < 10; i++) { const x = x0 + 1 + i * (x1 - x0 - 2) / 9; if (Math.abs(x) < MOUTH.w / 2 + 1) continue; B.ball(1.2, rk, x, H - 0.1, -0.3, [1.6, 0.6, 1.2]); }
    // both end walls of the cliff get the same boulders (the camp looks at the west one)
    for (const xe of [x0, x1]) for (let i = 0; i < 26; i++) { const z = back + 1 + ((i * 7.9) % (-back - 2)), y = 1.2 + ((i * 4.7) % (H - 2));
      B.ball(1.0 + (i % 4) * 0.45, i % 3 === 0 ? rk : stone, xe, y, z, [0.5, 0.75 + (i % 2) * 0.3, 1.5 + (i % 3) * 0.3]); }
    // inside the room: a log bench facing out, a rug, a little lamp, the zip line's post
    B.cyl(0.24, 2.6, paintedWood({ base: "#9a6438", width: 0.22, metres: 2 }), 0, MOUTH.y0 + 0.3, -2.5, [0, 0, Math.PI / 2], 12);
    B.box(0.1, 3.3, 0.1, M("#5a3a22"), ZIP_B[0] - CL[0], MOUTH.y0 + 1.65, ZIP_B[2] - CL[2], 0.01);
    cliff.add(B.done());
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 40), M("#3f6f8f")); rug.rotation.x = -Math.PI / 2; rug.scale.set(1.7, 1.2, 1); rug.position.set(0, MOUTH.y0 + 0.012, -2.6); cliff.add(rug);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, -back), new THREE.MeshStandardMaterial({ color: "#6fae4e", roughness: 1 })); top.rotation.x = -Math.PI / 2; top.position.set((x0 + x1) / 2, H + 0.01, back / 2); top.receiveShadow = true; top.userData.noInk = true; cliff.add(top);
    inkOutline(cliff, { width: 0.03, min: 1.2, max: 5 }); }
  const roomL = new THREE.PointLight("#ffbf70", 5, 7, 1.5); roomL.position.set(1.8, MOUTH.y0 + 1.4, -3.6); cliff.add(roomL);
  // the water: a river on top, the falling curtain in front of the mouth, foam, the pool and the stream to the sea
  const fallT = waterTex(true, 5), flowT = waterTex(false, 9), poolT = waterTex(false, 13);
  const fallMat = waterMat(fallT, 0.78), flowMat = waterMat(flowT, 0.92), poolMat = waterMat(poolT, 0.9);
  fallT.repeat.set(1.6, 3); flowT.repeat.set(1, 8); poolT.repeat.set(3, 3);
  { const river = new THREE.Mesh(new THREE.PlaneGeometry(FALL.x[1] - FALL.x[0], -CLIFF.back + 0.4), flowMat); river.rotation.x = -Math.PI / 2; river.userData.noInk = true;
    river.position.set(0, CLIFF.h + 0.06, CLIFF.back / 2 + 0.2); cliff.add(river);
    // the curtain: from the lip (a little out from the face) to the pool, bowed out at the top
    const g = new THREE.PlaneGeometry(FALL.x[1] - FALL.x[0], CLIFF.h + 0.4, 6, 24), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) + (CLIFF.h + 0.4) / 2, u = y / (CLIFF.h + 0.4); p.setY(i, y - 0.3); p.setZ(i, 0.15 + FALL.out * Math.sqrt(1 - u) * 1.0 + 0.12 * Math.sin(p.getX(i) * 3 + y)); }
    g.computeVertexNormals(); const curtain = new THREE.Mesh(g, fallMat); curtain.userData.noInk = true; cliff.add(curtain);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(POOL.r, 48), poolMat); pool.rotation.x = -Math.PI / 2; pool.position.set(POOL.at[0], 0.05, POOL.at[2]); pool.userData.noInk = true; cliff.add(pool);
    const stream = new THREE.Mesh(new THREE.PlaneGeometry(3.4, MAINLAND.z[1] - (CL[2] + POOL.at[2] + POOL.r - 1)), flowMat.clone()); stream.rotation.x = -Math.PI / 2;
    stream.position.set(0.8, 0.045, POOL.at[2] + POOL.r - 1 + (MAINLAND.z[1] - (CL[2] + POOL.at[2] + POOL.r - 1)) / 2); stream.userData.noInk = true; cliff.add(stream);
    const B = new Builder(), rk = new THREE.MeshStandardMaterial({ color: "#8f8a80", roughness: 0.95 });
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; if (Math.sin(a) > 0.82) continue; B.ball(0.5 + (i % 3) * 0.2, rk, POOL.at[0] + Math.cos(a) * POOL.r, 0.15, POOL.at[2] + Math.sin(a) * POOL.r * 0.95, [1.3, 0.7, 1]); }
    const rocks = B.done(); inkOutline(rocks, { width: 0.012, min: 1, max: 3 }); cliff.add(rocks); }
  const foam: THREE.Mesh[] = [], foamM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), foamM); f.position.set(FALL.x[0] + 0.3 + i * 0.5, 0.2, FALL.out + 0.4 + (i % 2) * 0.3); f.userData.noInk = true; cliff.add(f); foam.push(f); }
  animated.push((F) => { const t = F / 30; fallT.offset.y = t * 1.6; flowT.offset.y = -t * 0.35; poolT.offset.x = t * 0.05;
    foam.forEach((f, i) => { const s = 0.8 + 0.3 * Math.sin(t * 5 + i * 1.7); f.scale.set(s * 1.3, s * 0.7, s); }); });

  // ---------------- the zip line: segments along a sagging curve, both ends on posts ----------------
  const NZ = 24, zseg: THREE.Mesh[] = [], lineM = M("#3a3530");
  for (let i = 0; i < NZ; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 5), lineM); s.userData.noInk = true; root.add(s); zseg.push(s); }
  animated.push((F) => { const e = zipEnds(F); zseg.forEach((s) => { s.visible = !!e; }); if (!e) return; const [a, b] = e, L = Math.hypot(b[0] - a[0], b[2] - a[2]), sagM = 0.9 * Math.min(1, L / 44);
    const pt = (k: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sagM * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k);
    zseg.forEach((s, i) => { const p0 = pt(i / NZ), p1 = pt((i + 1) / NZ), d = p1.clone().sub(p0); s.position.copy(p0).addScaledVector(d, 0.5); s.scale.set(1, d.length() + 0.01, 1); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }); });

  // ---------------- the vlog drone ----------------
  const drone = new THREE.Group(), rotors: THREE.Mesh[] = []; root.add(drone);
  { const B = new Builder(), body = M("#2c2f36"), acc = M("#e84a3a");
    B.box(0.32, 0.1, 0.22, body, 0, 0, 0, 0.03); B.box(0.12, 0.08, 0.06, acc, 0, -0.02, 0.13, 0.01);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.cyl(0.018, 0.34, body, a * 0.13, 0.02, b * 0.13, [Math.PI / 2, 0, Math.atan2(a, b)], 6);
    drone.add(B.done());
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.01, 16), new THREE.MeshStandardMaterial({ color: "#c8d0da", transparent: true, opacity: 0.55 }));
      r.position.set(a * 0.24, 0.06, b * 0.24); drone.add(r); rotors.push(r); }
    inkOutline(drone, { width: 0.008, min: 1, max: 2.5 }); }
  animated.push((F) => { const d = droneAt(F); drone.visible = !!d; if (!d) return; drone.position.set(...d.p); drone.rotation.set(d.tilt, d.spin * 0.05 + 0.6, 0.3 * Math.sin(F * 0.2)); rotors.forEach((r) => { r.rotation.y = d.spin; }); });

  // inside the cabin it is dark: the daylight fades as the camera goes under the roof (the lantern then lights it)
  let scene: THREE.Object3D | null = null;
  return { update: (F: number, night: number, cam: THREE.Camera) => {
    world.update(F, night, cam); world.cut(digK(F)); animated.forEach((a) => a(F, cam));
    const under = THREE.MathUtils.smoothstep(LAND + ROOF.y - cam.position.y, -0.1, 0.9) * (dirtK(F) > 0.5 ? 1 : 0);
    if (under > 0) { scene ??= (() => { let s: THREE.Object3D = root; while (s.parent) s = s.parent; return s; })();
      scene.traverse((o) => { if ((o as THREE.DirectionalLight).isDirectionalLight) (o as THREE.DirectionalLight).intensity *= 1 - 0.92 * under;
        if ((o as THREE.HemisphereLight).isHemisphereLight) (o as THREE.HemisphereLight).intensity *= 1 - 0.75 * under; }); }
  } };
};
export type { V3 };
