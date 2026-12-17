// beach_hideout · THE SETS: the whole beach on ONE world — grass and pastel beach houses behind, dunes, the sand sloping into the
// kit's sea (y 0), the sandcastle and moat round the couple's towel, the dune with the sand cave, driftwood, the raft, the flamingo
// float, the sandbar with the old lifeguard tower, a seagull, and the sun's disc sinking over the sea. Animation is a pure function of F.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand, treeBelt } from "../../kit/land";
import { rock, halo } from "../../kit/set_dressing";
import { gableHouse } from "../../kit/town/modern";
import { WALLS, ROOF, TRIM, satin } from "../../kit/town/palette";
import { forest, meadow } from "../../kit/real/real3d";
import { ramp } from "../../kit/character/motion";
import {
  LAND, MAINLAND, BEACH, sandH, BAR, barTop, TOWER, LADDER_UP, SPOT, CASTLE, castleK, breach, moatK, MOAT, CAVE, caveOpen, caveIn,
  raftAt, raftTurn, raftBuilt, flamAt, flamTurn, SHORE_F, GULL, sunAt, wordOf, SENT, FRAMES,
} from "./layout";

const M = (c: string) => worldMat(c);
const PI = Math.PI;
const noInk = <T extends THREE.Object3D>(o: T) => { o.userData.noInk = true; return o; };
const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** the beach: one height field (sand colours: dry, damp, wet, under water) */
function buildBeach() {
  const [x0, x1] = BEACH.x, [z0, z1] = BEACH.z, nx = 280, nz = 168;
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); geo.rotateX(-PI / 2); geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute, col = new Float32Array(pos.count * 3);
  const dry = new THREE.Color("#f3dfb2"), damp = new THREE.Color("#e2c48f"), wet = new THREE.Color("#c9a876"), deep = new THREE.Color("#9c8a6a"), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = sandH(x, z); pos.setY(i, y);
    if (y > 0.5) c.copy(dry); else if (y > 0.12) c.copy(damp).lerp(dry, (y - 0.12) / 0.38); else if (y > -0.4) c.copy(wet).lerp(damp, (y + 0.4) / 0.52); else c.copy(deep).lerp(wet, Math.max(0, 1 + (y + 0.4) / 2));
    const n = 0.94 + 0.08 * hash(i) + 0.04 * Math.sin(x * 1.7) * Math.sin(z * 2.3); col[i * 3] = c.r * n; col[i * 3 + 1] = c.g * n; col[i * 3 + 2] = c.b * n;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; return noInk(m);
}
const sandMat = () => new THREE.MeshStandardMaterial({ color: "#efd9a8", roughness: 0.95 });
const waterMat = () => new THREE.MeshStandardMaterial({ color: "#3db4c8", roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.88 });

/** the sandcastle: a ring of wall segments and four round towers with battlements, round the couple's spot */
function buildCastle() {
  const g = new THREE.Group(), segs: THREE.Object3D[] = [], sm = sandMat(), N = 18, { r, h, t } = CASTLE;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * PI * 2, B = new Builder(), L = (2 * PI * r) / N + 0.08;
    B.box(L, h, t, sm, 0, h / 2, 0, 0.06); for (let k = -1; k <= 1; k += 2) B.box(0.22, 0.22, t, sm, k * L * 0.25, h + 0.11, 0, 0.03);
    const s = B.done(); s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); s.rotation.y = -a + PI / 2; s.userData.a = a; g.add(s); segs.push(s);
  }
  for (const a of [PI * 0.25, PI * 0.75, PI * 1.25, PI * 1.75]) {
    const B = new Builder(); B.cyl(0.62, h + 0.5, sm, 0, (h + 0.5) / 2, 0, [0, 0, 0], 20); B.cyl(0.4, 0.5, sm, 0, h + 0.75, 0, [0, 0, 0], 16, 0.05);
    for (let k = 0; k < 6; k++) { const b = (k / 6) * PI * 2; B.box(0.2, 0.22, 0.2, sm, Math.cos(b) * 0.55, h + 0.6, Math.sin(b) * 0.55, 0.03); }
    const tw = B.done(); tw.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(tw); segs.push(tw);
  }
  // the flag on the front tower, shells pressed into the walls
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshStandardMaterial({ color: "#e8574a", side: THREE.DoubleSide, roughness: 0.7 }));
  flag.position.set(Math.cos(PI * 0.25) * r + 0.2, h + 1.55, Math.sin(PI * 0.25) * r); g.add(flag);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6), M("#8a6a48")); pole.position.set(Math.cos(PI * 0.25) * r, h + 1.3, Math.sin(PI * 0.25) * r); g.add(pole);
  inkOutline(g, { width: 0.018, min: 2, max: 5 });
  // the rubble where she walks through (−x), and the moat: a trench ring and its water
  const rubble = new THREE.Group(); for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22 + 0.12 * hash(k), 10, 8), sm); b.position.set(-r + (hash(k + 3) - 0.5) * 0.9, 0.1, (hash(k + 7) - 0.5) * 1.4); b.scale.y = 0.6; rubble.add(b); }
  g.add(rubble);
  const trench = noInk(new THREE.Mesh(new THREE.RingGeometry(MOAT.r0, MOAT.r1, 64), new THREE.MeshStandardMaterial({ color: "#b89768", roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 })));
  trench.rotation.x = -PI / 2; g.add(trench);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(MOAT.r1 + 0.12, 0.14, 8, 64), sm); lip.rotation.x = PI / 2; lip.scale.z = 0.6; g.add(lip);
  const water = noInk(new THREE.Mesh(new THREE.RingGeometry(MOAT.r0, MOAT.r1, 64), waterMat())); water.rotation.x = -PI / 2; g.add(water);
  return { g, segs, flag, rubble, trench, lip, water };
}

/** the dune's sand cave: a closed dome, then the same dome with its front carved open (a lantern inside), then fallen in */
function buildCave() {
  const g = new THREE.Group(), sm = sandMat(), r = CAVE.r;
  const closed = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 20, 0, PI * 2, 0, PI / 2), sm); closed.castShadow = closed.receiveShadow = true;
  // open: the dome without its front wedge (around +z), sand inside a shade darker
  const openOut = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 20, PI * 0.5 + 0.62, PI * 2 - 1.24, 0, PI / 2), sm);
  const openIn = new THREE.Mesh(new THREE.SphereGeometry(r * 0.94, 40, 20, PI * 0.5 + 0.62, PI * 2 - 1.24, 0, PI / 2), new THREE.MeshStandardMaterial({ color: "#c9a676", roughness: 1, side: THREE.BackSide }));
  const open = new THREE.Group(); open.add(openOut, openIn); openOut.castShadow = true;
  
  const floor = noInk(new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 32), new THREE.MeshStandardMaterial({ color: "#d4b483", roughness: 1 }))); floor.rotation.x = -PI / 2; floor.position.y = 0.02; open.add(floor);
  const towel = noInk(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ color: "#3f8fd6", roughness: 0.9 }))); towel.rotation.x = -PI / 2; towel.position.set(0, 0.04, 0.2); open.add(towel);
  // the lantern
  const lan = new THREE.Group(), lb = new Builder(); lb.box(0.16, 0.22, 0.16, M("#2f3338"), 0, 0.11, 0, 0.02); lb.cyl(0.05, 0.08, M("#2f3338"), 0, 0.26, 0);
  lan.add(lb.done()); const glow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffd890" })); glow.position.y = 0.12; lan.add(glow);
  const lamp = new THREE.PointLight("#ffbe6a", 0, 6, 1.6); lamp.position.y = 0.3; lan.add(lamp); const hl = halo("#ffcf80", 1.1); hl.position.y = 0.14; lan.add(hl);
  lan.position.set(0.1, 0, -1.2); open.add(lan);
  // fallen in: a low heap that buries them to the chin
  const heap = new THREE.Mesh(new THREE.SphereGeometry(r * 1.15, 40, 16, 0, PI * 2, 0, PI / 2), sm); heap.castShadow = heap.receiveShadow = true;
  const puffs = Array.from({ length: 16 }, (_, i) => { const p = noInk(new THREE.Mesh(new THREE.SphereGeometry(0.25 + 0.2 * hash(i), 10, 8), new THREE.MeshStandardMaterial({ color: "#ead3a2", roughness: 1, transparent: true }))); g.add(p); return p; });
  g.add(closed, open, heap); inkOutline(closed, { width: 0.02, min: 2, max: 5 }); inkOutline(openOut, { width: 0.02, min: 2, max: 5 }); inkOutline(heap, { width: 0.02, min: 2, max: 5 });
  return { g, closed, open, heap, puffs, lamp, hl };
}

/** the old lifeguard tower: four stilts (driven deep into the bar), a deck, a pastel hut at the back, rails, a sign; the ladder hinges up */
function buildTower() {
  const g = new THREE.Group(), B = new Builder(), wood = M("#d8c9ad"), post = M("#bfae90"), d = TOWER.deck, w = TOWER.w;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.22, d + 3.2, 0.22, post, x * (w / 2 - 0.2), (d - 3.2) / 2, z * (w / 2 - 0.2), 0.02);
  for (const k of [0.25, 0.55]) { B.box(w - 0.3, 0.1, 0.1, post, 0, d * k, w / 2 - 0.2, 0.01); B.box(w - 0.3, 0.1, 0.1, post, 0, d * k, -w / 2 + 0.2, 0.01); }
  B.box(w + 0.3, 0.16, w + 0.3, wood, 0, d - 0.08, 0, 0.02);
  // the hut (back half), blue with a white trim and a red stripe, a window to the sea is the deck's railing side
  const hut = satin(WALLS.sky); B.box(w, 2.0, w * 0.5, hut, 0, d + 1.0, -w * 0.25, 0.03); B.box(w + 0.5, 0.14, w * 0.5 + 0.7, M(TRIM.white), 0, d + 2.08, -w * 0.25 + 0.1, 0.02, [-0.12, 0, 0]);
  B.box(w + 0.02, 0.22, w * 0.5 + 0.02, M(TRIM.red), 0, d + 1.55, -w * 0.25, 0.01); B.box(1.1, 0.7, 0.04, M("#244a6c"), 0.5, d + 1.2, 0.01, 0.01);
  for (const x of [-1, 1]) B.box(0.06, 0.9, w * 0.5, M(TRIM.white), x * (w / 2), d + 0.45, w * 0.25, 0.01);
  B.box(w, 0.07, 0.07, M(TRIM.white), 0, d + 0.9, w / 2, 0.01); for (let k = -2; k <= 2; k++) B.box(0.05, 0.9, 0.05, M(TRIM.white), k * (w / 4.2), d + 0.45, w / 2, 0.01);
  const body = B.done(); g.add(body);
  const s = sign("LIFEGUARD", 1.9, 0.4); s.position.set(0, d + 1.82, 0.02); g.add(s);
  // a red flag on a pole
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), M("#efefe9")); fp.position.set(w / 2 - 0.1, d + 3.2, -w / 2 + 0.2); g.add(fp);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), new THREE.MeshStandardMaterial({ color: "#e0453a", side: THREE.DoubleSide, roughness: 0.7 })); flag.position.set(w / 2 + 0.25, d + 4.05, -w / 2 + 0.2); g.add(flag);
  // the ladder: hinged at the deck's −x edge, down to the bar; pulled up it lies on the deck
  const lad = new THREE.Group(), LB = new Builder(), L = d + 0.4;
  for (const z of [-0.28, 0.28]) LB.box(0.08, L, 0.08, post, 0, -L / 2, z, 0.01); for (let k = 0; k < 9; k++) LB.box(0.05, 0.05, 0.56, post, 0, -0.35 - k * (L - 0.5) / 8, 0, 0.01);
  lad.add(LB.done()); lad.position.set(-w / 2 - 0.08, d, 0.4); g.add(lad);
  inkOutline(g, { width: 0.02, min: 2, max: 6 });
  return { g, lad, flag };
}

/** driftwood logs: scattered on the sand by the waterline, lashed into a raft on "lash" */
function buildRaft() {
  const g = new THREE.Group(), logs: THREE.Object3D[] = [], wood = M("#b8a084");
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.13 + 0.02 * hash(i), 0.12, 2.3 + 0.3 * hash(i + 4), 10), wood); l.rotation.x = PI / 2; l.castShadow = true; l.userData.i = i; g.add(l); logs.push(l); }
  const rope = M("#d9c08a"), ropes = new THREE.Group(); for (const z of [-0.7, 0.7]) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.08), rope); r.position.set(0, 0.14, z); ropes.add(r); } g.add(ropes);
  inkOutline(g, { width: 0.016, min: 2, max: 5 });
  return { g, logs, ropes };
}

/** a giant pink inflatable flamingo ring */
function buildFlamingo() {
  const g = new THREE.Group(), pink = new THREE.MeshStandardMaterial({ color: "#ff8fb4", roughness: 0.32, metalness: 0.02 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.32, 16, 32), pink); ring.rotation.x = PI / 2; ring.position.y = 0.2; g.add(ring);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.3, 0.75), new THREE.Vector3(0, 1.0, 1.0), new THREE.Vector3(0, 1.75, 0.75), new THREE.Vector3(0, 1.95, 1.05)]), 24, 0.15, 10), pink);
  g.add(neck); const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), pink); head.position.set(0, 1.98, 1.1); g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 10), M("#2b2b2b")); beak.position.set(0, 1.86, 1.38); beak.rotation.x = PI / 2 + 0.5; g.add(beak);
  for (const x of [-0.12, 0.12]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M("#ffffff")); e.position.set(x * 1.2, 2.04, 1.26); g.add(e); }
  inkOutline(g, { width: 0.02, min: 2, max: 5 }); return g;
}

/** a seagull: white body, grey wings that flap, a yellow beak; the phone rides in its beak after the theft */
function buildGull() {
  const g = new THREE.Group(), white = M("#f6f6f2"), grey = M("#9aa3ad");
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), white); b.scale.set(1, 0.9, 1.9); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), white); h.position.set(0, 0.1, 0.3); g.add(h);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 8), M("#f2b632")); beak.rotation.x = PI / 2; beak.position.set(0, 0.08, 0.45); g.add(beak);
  const wings = [-1, 1].map((s) => { const p = new THREE.Group(), w = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.26), grey); w.position.x = s * 0.3; p.add(w); p.position.set(s * 0.08, 0.08, 0); g.add(p); return p; });
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, 0.015), M("#2b2f36")); phone.position.set(0, 0.0, 0.52); phone.rotation.x = 0.3; g.add(phone);
  inkOutline(g, { width: 0.012, min: 1, max: 3 }); return { g, wings, phone };
}

/** a beach umbrella + towel (dressing) */
function umbrella(col: string, x: number, z: number, ry = 0) {
  const g = new THREE.Group(), y = sandH(x, z), B = new Builder();
  B.cyl(0.035, 2.2, M("#f0ece2"), 0, 1.1, 0, [0, 0, 0], 8);
  const top = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.5, 12, 1, true), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.6 })); top.position.y = 2.2;
  g.add(B.done(), top); const t = noInk(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 })));
  t.rotation.x = -PI / 2; t.position.set(0.9, 0.04, 0.3); g.add(t); g.position.set(x, y, z); g.rotation.y = ry; inkOutline(g, { width: 0.016, min: 2, max: 5 }); return g;
}

export const mountSets = (root: THREE.Group) => {
  const scene = () => root.parent as THREE.Scene | null;
  // behind the beach: grass, pastel beach houses along a road, trees, hills
  const keep = (x: number, z: number) => z < -48 || x < -70 || x > 90;
  const land = buildLand({ bounds: MAINLAND, height: LAND, shore: "none", roads: [{ a: [-150, -26], b: [190, -26], w: 4 }],
    hills: [[-60, -170, 120, 34, 60, "#6fa552"], [70, -190, 150, 44, 70, "#669d4e"], [180, -160, 110, 34, 60, "#72a754"]],
    trees: [...treeBelt([-140, -64], [190, -64], 14), ...forest([-150, 190], [-50, -120], 120, keep, ["pine", "oak", "linden", "pine", "fir"])],
    bushes: Array.from({ length: 30 }, (_, i): [number, number, number, number, boolean?] => [1 + (i % 5), -90 + ((i * 41) % 230), -14 - ((i * 7) % 8), 0.8 + (i % 3) * 0.3, i % 5 === 0]),
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [600, 210, 1100, 520, 8], [-500, 230, 1200, 560, 2], [200, 180, 1300, 600, 6]] });
  root.add(land.g); meadow(land, [[0, -20, 6], [30, -20, 5]]);
  const homes: [number, number, string, string][] = [[-44, -34, WALLS.sky, ROOF.sea], [-30, -35, WALLS.mint, ROOF.zinc], [-16, -34, WALLS.butter, ROOF.terracotta], [-2, -35, WALLS.pink, ROOF.slate],
    [12, -34, WALLS.white, ROOF.sea], [26, -35, WALLS.peach, ROOF.zinc], [40, -34, WALLS.blue, ROOF.terracotta], [54, -35, WALLS.lilac, ROOF.slate], [68, -34, WALLS.cream, ROOF.sea]];
  homes.forEach(([x, z, wall, roof], i) => { const h = gableHouse({ w: 6 + (i % 3), d: 5.5, wall, roof, seed: 11 + i }).group; h.position.set(x, LAND, z); root.add(h); });
  // the beach and its dressing: umbrellas, a cooler, driftwood, shells, dune grass, a snow fence on the dunes
  root.add(buildBeach());
  for (const [c, x, z, r] of [["#f4b63f", 9.5, 3.5, 0.4], ["#5fb4e8", -7, 9, -0.3], ["#e8574a", 22, 6, 0.6], ["#7ad0a0", -30, 4, 0.2], ["#f39a7e", 40, 8, -0.5]] as const) root.add(umbrella(c, x, z, r));
  { const B = new Builder(); const y = sandH(6.2, 3.2); B.box(0.7, 0.45, 0.45, satin("#e8574a"), 6.2, y + 0.23, 3.2, 0.04); B.box(0.74, 0.08, 0.49, M(TRIM.white), 6.2, y + 0.48, 3.2, 0.02); const c = B.done(); inkOutline(c, { width: 0.015, min: 2, max: 4 }); root.add(c); }
  { const t = noInk(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshStandardMaterial({ color: "#f05a7e", roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 })));
    t.rotation.x = -PI / 2; t.position.set(SPOT.x, sandH(SPOT.x, SPOT.z) + 0.03, SPOT.z - 0.1); root.add(t);
    const st = noInk(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.22), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 })));
    st.rotation.x = -PI / 2; st.position.set(SPOT.x, sandH(SPOT.x, SPOT.z) + 0.035, SPOT.z - 0.1); root.add(st); }
  const shellCols = ["#f6e6da", "#f2c7b8", "#e9d8b6", "#ffffff"];
  for (let i = 0; i < 160; i++) { const x = -40 + 90 * hash(i), z = -6 + 24 * hash(i + 99); if (Math.hypot(x - SPOT.x, z - SPOT.z) < 4.4 || Math.hypot(x - CAVE.x, z - CAVE.z) < 3.4) continue;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.05 * hash(i + 5), 8, 6), M(shellCols[i % 4])); s.scale.y = 0.45; s.position.set(x, sandH(x, z) + 0.02, z); root.add(s); }
  const grassM = new THREE.MeshStandardMaterial({ color: "#9fb85a", roughness: 0.8 });
  for (let i = 0; i < 260; i++) { const x = -60 + 130 * hash(i + 300), z = -14 + 7 * hash(i + 700); if (Math.hypot(x - CAVE.x, z - CAVE.z) < 3.2) continue;
    const b = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55 + 0.35 * hash(i), 4), grassM); b.position.set(x, sandH(x, z) + 0.25, z); b.rotation.set((hash(i + 1) - 0.5) * 0.6, 0, (hash(i + 2) - 0.5) * 0.6); root.add(noInk(b)); }
  for (let i = 0; i < 40; i++) { const x = -60 + i * 3.2, z = -12.5; const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.0, 0.04), M("#b39a78")); p.position.set(x, sandH(x, z) + 0.45, z); p.rotation.z = (hash(i) - 0.5) * 0.2; root.add(p); }
  for (const [i, x, z, s] of [[1, -24, 6, 0.6], [2, 18, 12, 0.5], [3, -38, 10, 0.8], [4, 46, 14, 0.7]] as const) { const k = rock(i, [s * 1.4, s, s * 1.1], "#b7a58c"); k.position.set(x, sandH(x, z) + s * 0.3, z); root.add(k); }
  { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 3.2, 8), M("#b8a084")); d.rotation.set(PI / 2, 0, 0.7); d.position.set(-9, sandH(-9, 12) + 0.12, 12); root.add(d); }

  // the sandcastle and moat, the dune cave, the driftwood raft, the flamingo, the sandbar and the tower, the seagull
  const castle = buildCastle(); castle.g.position.set(SPOT.x, sandH(SPOT.x, SPOT.z), SPOT.z); root.add(castle.g);
  const cave = buildCave(); cave.g.position.set(CAVE.x, sandH(CAVE.x, CAVE.z) - 0.05, CAVE.z); cave.g.scale.set(1.25, 0.95, 1.1); root.add(cave.g);
  const raft = buildRaft(); root.add(raft.g);
  const flam = buildFlamingo(); root.add(flam);
  const barM = new THREE.MeshStandardMaterial({ color: "#e6cc98", roughness: 0.95 }), bar = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 20, 0, PI * 2, 0, PI / 2), barM);
  bar.scale.set(BAR.rx, 2.9, BAR.rz); bar.receiveShadow = true; root.add(noInk(bar));
  const tower = buildTower(); tower.g.position.set(TOWER.x, 0, TOWER.z); root.add(tower.g);
  const gull = buildGull(); root.add(gull.g);
  const spray = Array.from({ length: 22 }, (_, i) => { const p = noInk(new THREE.Mesh(new THREE.SphereGeometry(0.12 + 0.1 * hash(i), 8, 6), new THREE.MeshStandardMaterial({ color: "#ecd6a4", roughness: 1, transparent: true }))); root.add(p); return p; });
  // the sun's disc over the sea (+z), with a halo; it sinks into the sea by the last word
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshBasicMaterial({ color: "#ffe3a8", fog: false, toneMapped: false }));
  const sunHalo = halo("#ffb070", 260); (sunHalo.material as THREE.SpriteMaterial).fog = false; root.add(noInk(sunDisc), sunHalo);

  const update = (F: number, night: number, cam: THREE.Camera) => {
    land.update(F, night, cam); void scene;
    // the castle rises from the sand; the −x wall bursts where she walks through
    const ck = castleK(F), br = breach(F);
    for (const s of castle.segs) { const a = (s.userData.a as number | undefined) ?? -1, broken = a >= 0 && Math.abs(Math.cos(a) + 1) < 0.08; s.visible = ck > 0.01 && !(broken && br > 0.3); s.scale.set(1, Math.max(0.01, ck), 1); }
    castle.flag.visible = castle.flag.parent!.children.length > 0 && ck > 0.95; castle.flag.rotation.y = 0.3 * Math.sin(F * 0.2);
    castle.rubble.visible = br > 0.3; castle.rubble.scale.setScalar(0.4 + 0.6 * br);
    const mk = moatK(F); castle.trench.visible = castle.lip.visible = mk > 0.01; castle.trench.scale.setScalar(1); castle.lip.scale.set(1, 1, 0.6 * mk);
    castle.water.visible = mk > 0.3; castle.water.position.y = -0.02 + 0.06 * mk; (castle.water.material as THREE.MeshStandardMaterial).opacity = 0.88 * ramp(mk, 0.3, 0.8);
    // the cave: closed → carved open (sand puffs out) → fallen in on "caves"
    const co = caveOpen(F), ci = caveIn(F);
    cave.closed.visible = co < 0.5; cave.open.visible = co >= 0.5 && ci < 0.5; cave.heap.visible = ci >= 0.5; cave.heap.scale.set(1, 0.42, 1);
    cave.lamp.intensity = co >= 0.5 && ci < 0.5 ? 3.2 * (1 - night * 0.2) : 0; cave.hl.visible = co >= 0.5 && ci < 0.5;
    const pf = (a: number, k: number) => { cave.puffs.forEach((p, i) => { const t = k, ang = (i / cave.puffs.length) * PI * 2; p.visible = t > 0.01 && t < 0.99;
      p.position.set(Math.cos(ang) * (0.8 + 1.8 * t) * (a ? 1 : 0.6), 0.4 + 1.6 * Math.sin(PI * t) * (0.6 + hash(i)), Math.sin(ang) * (0.8 + 1.8 * t) + (a ? 0 : CAVE.r));
      (p.material as THREE.MeshStandardMaterial).opacity = 1 - t; }); };
    const kOpen = ramp(F, wordOf(7, "tunnel") - 4, wordOf(7, "tunnel") + 22), kFall = ramp(F, wordOf(8, "caves") - 3, wordOf(8, "caves") + 26);
    if (kFall > 0.001 && kFall < 0.999) pf(1, kFall); else if (kOpen > 0.001 && kOpen < 0.999) pf(0, kOpen); else cave.puffs.forEach((p) => (p.visible = false));
    // the castle wall bursting: sand spray where she walks through (world)
    const kb = ramp(F, wordOf(4, "through") - 2, wordOf(4, "through") + 22), kv = ramp(F, wordOf(6, "over") - 2, wordOf(6, "over") + 18);
    spray.forEach((p, i) => { const ang = (i / spray.length) * PI * 2; let on = false;
      if (kb > 0.001 && kb < 0.999) { on = true; p.position.set(SPOT.x - CASTLE.r + Math.cos(ang) * 1.6 * kb, sandH(SPOT.x, SPOT.z) + 0.5 + 1.5 * Math.sin(PI * kb) * (0.5 + hash(i)), SPOT.z + Math.sin(ang) * 1.6 * kb); (p.material as THREE.MeshStandardMaterial).opacity = 1 - kb; }
      else if (kv > 0.001 && kv < 0.999) { on = true; p.position.set(SPOT.x - MOAT.r1 - 0.4 + Math.cos(ang) * 0.9 * kv, sandH(SPOT.x, SPOT.z) + 0.2 + 0.9 * Math.sin(PI * kv) * hash(i), SPOT.z + 1.2 + Math.sin(ang) * 0.9 * kv); (p.material as THREE.MeshStandardMaterial).opacity = 1 - kv; }
      p.visible = on; });
    // the raft: logs lie scattered by the waterline, roll together on "lash", then ride the sea
    const rb = raftBuilt(F), rp = raftAt(F), rt = raftTurn(F);
    raft.g.position.set(rp[0], F < SENT[11] - 30 ? sandH(5, 19) + 0.12 : rp[1], rp[2]); raft.g.rotation.set(0.03 * Math.sin(F * 0.11), rt, 0.04 * Math.sin(F * 0.09));
    raft.logs.forEach((l, i) => { const tx = (i - 2.5) * 0.28, sx = tx + (hash(i + 20) - 0.5) * 3.5, sz = (hash(i + 30) - 0.5) * 3.0; l.position.set(sx + (tx - sx) * rb, 0, sz * (1 - rb)); l.rotation.set(PI / 2, 0, (1 - rb) * (hash(i + 40) - 0.5) * 2); });
    raft.ropes.visible = rb > 0.95;
    // the flamingo: from the shore after the raft, pushed back by the tide, washed up beside her
    const fp = flamAt(F), on = F > wordOf(12, "follows") - 44; flam.visible = on; flam.position.set(fp[0], F > SENT[17] - 10 ? sandH(fp[0], fp[2]) + 0.05 : fp[1], fp[2]); flam.rotation.set(0.04 * Math.sin(F * 0.13), flamTurn(F), 0.05 * Math.sin(F * 0.1));
    // the sandbar sinks under the tide; the tower stands on it; the ladder swings up on "pull the ladder up"
    const bt = barTop(F); bar.position.set(BAR.x, bt - 2.9, BAR.z);
    const lu = LADDER_UP(F); tower.lad.rotation.z = -lu * (PI / 2) * 0.98; tower.lad.position.y = TOWER.deck + 0.05 * lu; tower.flag.rotation.y = 0.25 * Math.sin(F * 0.17);
    // the seagull: in from the sea, snatches the phone on "steals", flies off over the water
    const g0 = GULL.f0, gh = GULL.hit, g1 = GULL.f1, sp = SHORE_F, ph: [number, number, number] = [sp[0] + 1.35, sp[1] + 2.25, sp[2] + 0.35];
    gull.g.visible = F > g0 && F < g1;
    if (gull.g.visible) { let p: THREE.Vector3; const a = new THREE.Vector3(sp[0] + 9, sp[1] + 6, sp[2] + 14), h = new THREE.Vector3(...ph), b = new THREE.Vector3(sp[0] + 14, sp[1] + 9, sp[2] + 26);
      if (F < gh) { const k = ramp(F, g0, gh); p = a.clone().lerp(h, 1 - (1 - k) * (1 - k)); p.y += 0.6 * Math.sin(PI * k); } else { const k = ramp(F, gh, g1); p = h.clone().lerp(b, k * k); }
      const nx = F < gh ? h.clone().sub(a) : b.clone().sub(h); gull.g.position.copy(p); gull.g.rotation.y = Math.atan2(nx.x, nx.z);
      const flap = Math.sin(F * (F < gh - 8 ? 0.55 : 0.9)); gull.wings[0].rotation.z = 0.6 * flap; gull.wings[1].rotation.z = -0.6 * flap; gull.phone.visible = F >= gh; }
    // the sun sinks into the sea
    const el = (sunAt(F) * PI) / 180, D = 1100, sx = 40, sy = D * Math.tan(el);
    sunDisc.position.set(sx, sy, D); sunDisc.lookAt((cam as THREE.PerspectiveCamera).position); sunHalo.position.set(sx, sy, D - 5);
    (sunDisc.material as THREE.MeshBasicMaterial).color.set(night > 0.7 ? "#ffcf8a" : "#ffe6b0");
  };
  void FRAMES;
  return { update };
};
