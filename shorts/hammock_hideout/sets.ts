// hammock_hideout · THE SETS: one backyard on ONE world — the pastel house with its back porch (rocking chair, porch lamp), the
// floodlight pole, the bench, the garage with its flat roof, the striped hammock behind it, the old oak with the platform the boy
// builds, the ladder, the rope bridge from the oak to the garage roof, a picket fence, string lights, neighbours, and a sky of
// stars that comes out with the night. Animation is a pure function of F.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { buildLand, treeBelt } from "../../kit/land";
import { rock, halo, scatterDressing } from "../../kit/set_dressing";
import { gableHouse } from "../../kit/town/modern";
import { WALLS, ROOF as RCOL, TRIM, satin } from "../../kit/town/palette";
import { forest, meadow } from "../../kit/real/real3d";
import {
  LAND, MAINLAND, HOUSE, PORCH, CHAIR, SWITCH, FLOOD, BENCH, GARAGE, HAMMOCK, OAK, PLAT, BRIDGE, LADDER,
  floodAt, platAt, bridgeAt, ladderAt, swingAt, deckAt, bridgePt, nightAt,
} from "./layout";

const M = (c: string) => worldMat(c);
const PI = Math.PI;
const noInk = <T extends THREE.Object3D>(o: T) => { o.userData.noInk = true; return o; };
const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const glow = (c: string) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });

/** the back porch: a deck, steps, posts, a little roof, the rocking chair, a side table with the lemonade jug, the switch, the lamp */
function buildPorch() {
  const g = new THREE.Group(), B = new Builder(), wood = M("#f1ede3"), deck = M("#c9a27a");
  const { x0, x1, z0, z1, h } = PORCH, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, wd = x1 - x0, dd = z1 - z0;
  B.box(wd, h, dd, deck, cx, h / 2, cz, 0.02);
  for (let i = 0; i < 3; i++) B.box(1.1, h * (1 - i / 3), 0.32, deck, 2.9, (h * (1 - i / 3)) / 2, z1 + 0.16 + i * 0.32, 0.01);
  for (const x of [x0 + 0.1, -0.6, 2.3, x1 - 0.1]) B.box(0.12, 2.5, 0.12, wood, x, h + 1.25, z1 - 0.1);
  B.box(wd + 0.4, 0.14, dd + 0.6, M(RCOL.slate), cx, h + 2.55, cz + 0.2, 0.02);
  for (const [a, b] of [[x0 + 0.1, -0.6], [-0.6, 2.3]] as const) { B.box(b - a, 0.08, 0.08, wood, (a + b) / 2, h + 0.85, z1 - 0.1); for (let x = a + 0.25; x < b; x += 0.3) B.box(0.05, 0.8, 0.05, wood, x, h + 0.42, z1 - 0.1); }
  // the rocking chair (dad's), the side table with the jug of lemonade
  const [chx, , chz] = CHAIR, cw = M("#e8574a");
  B.box(0.62, 0.07, 0.56, cw, chx, h + 0.46, chz + 0.35, 0.02); B.box(0.62, 0.75, 0.07, cw, chx, h + 0.85, chz + 0.05, 0.02);
  for (const s of [-1, 1]) { B.box(0.05, 0.46, 0.05, cw, chx + s * 0.27, h + 0.23, chz + 0.12); B.box(0.05, 0.46, 0.05, cw, chx + s * 0.27, h + 0.23, chz + 0.58); B.box(0.05, 0.05, 0.85, M("#b8433a"), chx + s * 0.27, h + 0.03, chz + 0.35); }
  B.box(0.5, 0.05, 0.5, wood, chx - 0.75, h + 0.55, chz + 0.35); B.box(0.08, 0.55, 0.08, wood, chx - 0.75, h + 0.27, chz + 0.35);
  B.cyl(0.09, 0.26, new THREE.MeshStandardMaterial({ color: "#ffe066", roughness: 0.2, transparent: true, opacity: 0.85 }), chx - 0.75, h + 0.71, chz + 0.35, [0, 0, 0], 16);
  // the floodlight switch on the wall
  B.box(0.12, 0.18, 0.03, M(TRIM.white), SWITCH[0], SWITCH[1], SWITCH[2] + 0.02); B.box(0.04, 0.07, 0.04, M("#d9574a"), SWITCH[0], SWITCH[1], SWITCH[2] + 0.05);
  g.add(B.done()); inkOutline(g, { width: 0.015, min: 2, max: 5 });
  // the porch lamp: a warm pool on the deck
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), glow("#ffd890")); lamp.position.set(-2.2, h + 2.1, z0 + 0.15); g.add(noInk(lamp));
  const hl = halo("#ffb860", 1.6); hl.position.copy(lamp.position); g.add(hl);
  const pl = new THREE.PointLight("#ffc070", 6, 7, 1.6); pl.position.set(-2.2, h + 2.0, z0 + 0.6); g.add(pl);
  return g;
}

/** the floodlight: a pole beside the porch, a lamp head aimed at the hammock; its beam and a spot light when it is on */
function buildFlood() {
  const g = new THREE.Group(), B = new Builder(), steel = M("#5b6470");
  B.cyl(0.09, FLOOD.h, steel, FLOOD.x, FLOOD.h / 2, FLOOD.z, [0, 0, 0], 10);
  B.box(0.9, 0.1, 0.1, steel, FLOOD.x, FLOOD.h - 0.1, FLOOD.z);
  g.add(B.done());
  const target = new THREE.Vector3(HAMMOCK.x, 0.6, (HAMMOCK.z0 + HAMMOCK.z1) / 2), top = new THREE.Vector3(FLOOD.x, FLOOD.h, FLOOD.z);
  const heads = [-0.3, 0.3].map((dx) => { const hd = new THREE.Group(); hd.position.set(FLOOD.x + dx, FLOOD.h, FLOOD.z); hd.lookAt(target.x + dx, target.y, target.z);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.26), M("#3c434d")); hd.add(box);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.02), glow("#3a3f48")); lens.position.z = 0.135; hd.add(noInk(lens)); g.add(hd); return lens; });
  inkOutline(g, { width: 0.02, min: 2, max: 5 });
  // the beam: a long soft cone from the head to the hammock (additive), and a cool-white spot light
  const len = top.distanceTo(target), beamM = new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.2, len, 32, 1, true), beamM); cone.geometry.translate(0, -len / 2, 0); cone.geometry.rotateX(-PI / 2);
  cone.position.copy(top); cone.lookAt(target); g.add(noInk(cone));
  const hl = halo("#fff4d0", 3.4); hl.position.copy(top).add(new THREE.Vector3(0, 0, 0.3)); g.add(hl);
  const spot = new THREE.SpotLight("#fff3dc", 0, 40, 0.42, 0.45, 1.2); spot.position.copy(top); spot.target.position.copy(target); spot.castShadow = true; g.add(spot, spot.target);
  return { g, update: (F: number) => { const k = floodAt(F); beamM.opacity = 0.1 * k; hl.visible = k > 0.02; (hl.material as THREE.SpriteMaterial).opacity = k; spot.intensity = 140 * k;
    for (const l of heads) (l.material as THREE.MeshBasicMaterial).color.set(k > 0.02 ? "#ffffff" : "#3a3f48"); } };
}

/** the garage: pastel clapboard, a white roll-up door toward the house, a flat roof with a low parapet (the actors stand at GARAGE.h) */
function buildGarage() {
  const g = new THREE.Group(), B = new Builder(), { x0, x1, z0, z1, h } = GARAGE, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  B.box(w, h - 0.12, d, M(WALLS.mint), cx, (h - 0.12) / 2, cz, 0.02);
  B.box(w + 0.2, 0.12, d + 0.2, M("#9aa4ae"), cx, h - 0.06, cz, 0.01);
  for (const [px, pz, pw, pd] of [[cx, z0 - 0.02, w + 0.2, 0.1], [cx, z1 + 0.02, w + 0.2, 0.1], [x0 - 0.02, cz, 0.1, d + 0.2], [x1 + 0.02, cz, 0.1, d + 0.2]] as const) B.box(pw, 0.16, pd, M(TRIM.white), px, h + 0.02, pz);
  B.box(3.2, 2.2, 0.06, satin(TRIM.white), cx, 1.1, z0 - 0.03, 0.01); for (let i = 1; i < 6; i++) B.box(3.2, 0.03, 0.08, M("#d8d6ce"), cx, i * 0.37, z0 - 0.05);
  B.box(1.0, 0.8, 0.05, new THREE.MeshStandardMaterial({ color: "#2c3f6a", roughness: 0.15, metalness: 0.3 }), x1 + 0.03, 1.6, cz, 0, [0, PI / 2, 0]);
  B.box(0.05, 0.9, 1.1, M(TRIM.white), x1 + 0.02, 1.6, cz);
  g.add(B.done()); inkOutline(g, { width: 0.02, min: 2, max: 6 });
  // string lights along the garage's front edge (warm bulbs, they glow at night)
  for (let i = 0; i <= 12; i++) { const t = i / 12, x = x0 + w * t, y = h - 0.15 - 0.25 * Math.sin(PI * t);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glow(["#ffd36a", "#ff9a7a", "#9ee0ff", "#b4f0a0"][i % 4])); b.position.set(x, y, z0 - 0.12); g.add(noInk(b)); }
  return g;
}

/** the hammock behind the garage: two A-frame posts, ropes, a striped sagging cloth; it swings about its hook line */
function buildHammock() {
  const g = new THREE.Group(), B = new Builder(), wood = M("#a8784e"), { x, z0, z1, hook, low } = HAMMOCK, zm = (z0 + z1) / 2;
  for (const z of [z0 - 0.35, z1 + 0.35]) { B.box(0.12, hook + 0.25, 0.12, wood, x - 0.35, (hook + 0.25) / 2, z, 0, [0, 0, 0.22]); B.box(0.12, hook + 0.25, 0.12, wood, x + 0.35, (hook + 0.25) / 2, z, 0, [0, 0, -0.22]); }
  B.box(0.1, 0.1, z1 - z0 + 1.0, wood, x, 0.05, zm);
  g.add(B.done()); inkOutline(g, { width: 0.015, min: 2, max: 4 });
  const sw = new THREE.Group(); sw.position.set(x, hook, zm); g.add(sw);
  // the cloth: a grid sagging along z (deepest in the middle) and curling up at its two long edges; stripes in vertex colours
  const nu = 28, nv = 10, len = z1 - z0 - 0.5, pos: number[] = [], col: number[] = [], idx: number[] = [], cols = ["#e8574a", "#f6efe0", "#f2c230", "#f6efe0", "#3f8f96"].map((c) => new THREE.Color(c));
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv - 0.5, sag = (hook - low) * Math.sin(PI * u), width = 0.95 * Math.sin(PI * (0.08 + 0.84 * u));
    pos.push(v * width, -0.25 - (hook - low - 0.25) * Math.sin(PI * u) + 0.5 * v * v * width, -len / 2 + len * u); const c = cols[Math.floor((v + 0.5) * 4.99)]; col.push(c.r, c.g, c.b); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide })); cloth.castShadow = cloth.receiveShadow = true; sw.add(cloth);
  const rope = M("#efe6cf");
  for (const s of [-1, 1]) for (const v of [-0.4, 0, 0.4]) { const a = new THREE.Vector3(0, 0, s * (len / 2 + 0.25)), b = new THREE.Vector3(v * 0.9, -0.27, s * len / 2), d = b.clone().sub(a);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, d.length(), 5), rope); r.position.copy(a).add(b).multiplyScalar(0.5); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); sw.add(r); }
  inkOutline(sw, { width: 0.012, min: 2, max: 4 });
  return { g, update: (F: number) => { sw.rotation.z = swingAt(F); } };
}

/** the old oak: a thick trunk, branches, a canopy of painted blobs above the platform; the platform's boards go in one by one */
function buildOak() {
  const g = new THREE.Group(), B = new Builder(), bark = M("#7a5638");
  B.cyl(OAK.r, 5.2, bark, OAK.x, 2.6, OAK.z, [0, 0, 0], 14); B.cyl(OAK.r * 1.35, 0.6, bark, OAK.x, 0.3, OAK.z, [0, 0, 0], 14);
  for (const [a, l, y] of [[0.5, 2.6, 4.2], [2.4, 2.4, 4.6], [4.1, 2.8, 4.0], [5.6, 2.2, 5.0]] as const) B.cyl(0.16, l, bark, OAK.x + Math.cos(a) * l * 0.35, y + 0.5, OAK.z + Math.sin(a) * l * 0.35, [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], 8);
  g.add(B.done());
  const leaf = [M("#4f9a46"), M("#5fae4e"), M("#468a3e")];
  for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2, r = i % 3 === 0 ? 0.6 : 2.3 + hash(i) * 0.8, b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 + hash(i + 4) * 0.9, 1), leaf[i % 3]);
    b.position.set(OAK.x + Math.cos(a) * r, 5.4 + hash(i + 9) * 1.8 + (i % 3 === 0 ? 1.3 : 0), OAK.z + Math.sin(a) * r); b.castShadow = true; g.add(b); }
  inkOutline(g, { width: 0.025, min: 2, max: 6 });
  // the platform: 12 boards on two joists (appear in order), a rail on the two far sides at the end
  const plat = new THREE.Group(); g.add(plat);
  const boards: THREE.Mesh[] = [], { x0, x1, z0, z1, h } = PLAT, deck = M("#d6ad7c");
  for (const z of [z0 + 0.3, z1 - 0.3]) { const j = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.14, 0.14), M("#9a7350")); j.position.set((x0 + x1) / 2, h - 0.16, z); plat.add(j); boards.push(j); }
  const n = 12; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) / n - 0.025, 0.07, z1 - z0), deck); b.position.set(x0 + ((i + 0.5) * (x1 - x0)) / n, h - 0.035, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; plat.add(b); boards.push(b); }
  const rail = new THREE.Group(); for (const [px, pz, pw, pd] of [[x0, (z0 + z1) / 2, 0.08, z1 - z0], [(x0 + x1) / 2, z1, x1 - x0, 0.08]] as const) { const r = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.07, pd), deck); r.position.set(px, h + 0.75, pz); rail.add(r);
    for (let k = 0; k <= 4; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.75, 0.07), deck); p.position.set(pw > 1 ? x0 + (k * (x1 - x0)) / 4 : px, h + 0.37, pw > 1 ? pz : z0 + (k * (z1 - z0)) / 4); rail.add(p); } }
  plat.add(rail); inkOutline(plat, { width: 0.015, min: 2, max: 4 });
  return { g, update: (F: number) => { const k = platAt(F); boards.forEach((b, i) => { b.visible = k * (boards.length + 1) > i + 0.2; }); rail.visible = k > 0.98; } };
}

/** dad's ladder: lying on the grass by the oak until he drags it up; then leaning against the platform */
function buildLadder() {
  const g = new THREE.Group(), B = new Builder(), al = M("#c9ced6"), L = 3.25;
  for (const s of [-1, 1]) B.box(0.06, L, 0.08, al, s * 0.22, L / 2, 0); for (let i = 1; i < 10; i++) B.box(0.44, 0.04, 0.05, al, 0, (i * L) / 10, 0);
  const lad = B.done(); g.add(lad); inkOutline(g, { width: 0.012, min: 2, max: 4 });
  g.position.set(LADDER.x, 0, LADDER.z);
  const up = Math.atan2(LADDER.top - LADDER.z, PLAT.h);
  return { g, update: (F: number) => { const k = ladderAt(F), e = k * k * (3 - 2 * k); g.rotation.x = -PI / 2 + 0.03 + (up + PI / 2 - 0.03) * e; g.position.z = LADDER.z - 1.4 * (1 - e); } };
}

/** the rope bridge: two hand ropes on posts, planks run out from the oak to the roof (bridgeAt), the deck sagging and bouncing */
function buildBridge() {
  const g = new THREE.Group(), N = 16, plank = M("#c8995e"), rope = M("#e6dcc0");
  const [ax, az] = BRIDGE.a, [bx, bz] = BRIDGE.b, ang = Math.atan2(bx - ax, bz - az), side = new THREE.Vector3(Math.cos(ang), 0, -Math.sin(ang));
  const planks = Array.from({ length: N }, () => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.22), plank); p.rotation.y = ang; p.castShadow = true; g.add(p); return p; });
  const segs = Array.from({ length: 2 * N + 2 * (N + 1) }, () => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), rope); g.add(r); return r; });
  const posts = [0, 1].flatMap((t) => [-1, 1].map((s) => { const [px, pz] = bridgePt(t); const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), M("#9a7350")); p.position.set(px + side.x * s * 0.5, BRIDGE.h + 0.5, pz + side.z * s * 0.5); g.add(p); return p; }));
  const seg = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, on: boolean) => { m.visible = on; if (!on) return; const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  return { g, update: (F: number) => {
    const k = bridgeAt(F), sway = 0.04 * Math.sin(F * 0.13);
    posts.forEach((p) => { p.visible = k > 0.001; });
    planks.forEach((p, i) => { const t = (i + 0.5) / N, [px, pz] = bridgePt(t); p.visible = k > t; p.position.set(px + side.x * sway * Math.sin(PI * t), deckAt(F, t), pz + side.z * sway * Math.sin(PI * t)); });
    let n = 0;
    for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, h = (t: number) => { const [px, pz] = bridgePt(t); return new THREE.Vector3(px + side.x * (s * 0.5 + sway * Math.sin(PI * t)), deckAt(F, t) + 0.95 - 0.12 * Math.sin(PI * t), pz + side.z * (s * 0.5 + sway * Math.sin(PI * t))); };
      seg(segs[n++], h(t0), h(t1), k > t1 - 0.02); }
    for (const s of [-1, 1]) for (let i = 0; i <= N; i++) { const t = i / N, [px, pz] = bridgePt(t), o = side.clone().multiplyScalar(s * 0.5 + sway * Math.sin(PI * t));
      seg(segs[n++], new THREE.Vector3(px + o.x, deckAt(F, t), pz + o.z), new THREE.Vector3(px + o.x, deckAt(F, t) + 0.95 - 0.12 * Math.sin(PI * t), pz + o.z), k > t && i % 2 === 0); }
  } };
}

/** the sky's stars and the moon: they come out with the night (fog-free, drawn behind everything) */
function buildStars() {
  const g = new THREE.Group(), n = 1400, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const az = hash(i) * PI * 2, el = 0.08 + Math.pow(hash(i + 911), 0.7) * 1.35, r = 1500;
    pos.set([Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(az) * Math.cos(el) * r], i * 3); const b = 0.6 + 0.4 * hash(i + 77); col.set([b, b, b * (0.9 + 0.2 * hash(i + 5))], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 3.4, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, fog: false, depthWrite: false, toneMapped: false });
  const pts = new THREE.Points(geo, mat); pts.renderOrder = -1; g.add(noInk(pts));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(38, 40), new THREE.MeshBasicMaterial({ color: "#fff6dc", fog: false, toneMapped: false, transparent: true }));
  moon.position.set(-900, 700, 1000); moon.lookAt(0, 0, 0); g.add(noInk(moon)); const mh = halo("#c8d8ff", 320); (mh.material as THREE.SpriteMaterial).fog = false; mh.position.copy(moon.position); g.add(mh);
  return { g, update: (F: number, cam: THREE.Camera) => { g.position.copy(cam.position); const k = Math.max(0, (nightAt(F) - 0.7) / 0.3); mat.opacity = Math.min(1, k * 1.1); (moon.material as THREE.MeshBasicMaterial).opacity = 0.4 + 0.6 * k; } };
}

export const mountSets = (root: THREE.Group) => {
  const keep = (x: number, z: number) => Math.hypot(x - 8, z - 3) > 42;
  const land = buildLand({ bounds: MAINLAND, height: LAND, shore: "none", roads: [{ a: [-150, -24], b: [190, -24], w: 4 }],
    hills: [[-60, -150, 120, 30, 60, "#6fa552"], [80, -170, 150, 40, 70, "#669d4e"], [40, 150, 140, 34, 60, "#6fa552"]],
    trees: [...treeBelt([-120, 40], [160, 40], 13), ...forest([-140, 170], [-140, 150], 160, keep, ["oak", "linden", "pine", "birch", "fir"])],
    bushes: [[1, -5.2, -4.2, 1.0], [2, 6.0, -4.6, 0.9, true], [3, 18.6, 10.5, 1.2], [4, -4.5, 6.0, 1.0], [5, 19.5, 1.0, 0.9, true], [1, 6.0, 12.0, 1.1]],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [600, 210, 1100, 520, 8]] });
  root.add(land.g); meadow(land, [[-6, 4, 3], [19, 11, 3]]);
  const house = gableHouse({ w: HOUSE.w, d: HOUSE.d, wall: WALLS.sky, roof: RCOL.terracotta, seed: 21 }).group; house.position.set(HOUSE.x, LAND, HOUSE.z); root.add(house);
  // warm windows on the yard side (someone is home)
  for (const [x, y] of [[1.6, 1.6], [-2.6, 1.6], [0.2, 4.4]] as const) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.9), glow("#ffd890")); win.position.set(HOUSE.x + x, LAND + y, HOUSE.z + HOUSE.d / 2 + 0.03); root.add(noInk(win)); }
  const porch = buildPorch(); porch.position.y = LAND; root.add(porch);
  const flood = buildFlood(); flood.g.position.y = LAND; root.add(flood.g);
  { const B = new Builder(), wd = M("#3f8f96"); B.box(1.7, 0.06, 0.45, wd, BENCH.x, BENCH.h, BENCH.z); B.box(1.7, 0.4, 0.06, wd, BENCH.x, BENCH.h + 0.28, BENCH.z - 0.24, 0, [-0.15, 0, 0]);
    for (const s of [-1, 1]) B.box(0.07, BENCH.h, 0.4, M("#2c3138"), BENCH.x + s * 0.75, BENCH.h / 2, BENCH.z); const b = B.done(); b.position.y = LAND; inkOutline(b, { width: 0.012, min: 2, max: 4 }); root.add(b); }
  const garage = buildGarage(); garage.position.y = LAND; root.add(garage);
  const ham = buildHammock(); ham.g.position.y = LAND; root.add(ham.g);
  const oak = buildOak(); oak.g.position.y = LAND; root.add(oak.g);
  const lad = buildLadder(); const ladG = new THREE.Group(); ladG.position.y = LAND; ladG.add(lad.g); root.add(ladG);
  const bridge = buildBridge(); bridge.g.position.y = LAND; root.add(bridge.g);
  // the white picket fence round the yard, a grill, flower pots, a lantern by the hammock
  { const B = new Builder(), wh = M(TRIM.white), run = (ax: number, az: number, bx: number, bz: number) => { const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 0.22), a = Math.atan2(bx - ax, bz - az);
      for (let i = 0; i <= n; i++) { const t = i / n; B.box(0.08, 0.95, 0.03, wh, ax + (bx - ax) * t, 0.47, az + (bz - az) * t, 0, [0, a + PI / 2, 0]); } B.box(0.04, 0.06, L, wh, (ax + bx) / 2, 0.7, (az + bz) / 2, 0, [0, a, 0]); };
    run(-6, -3.6, -6, 13.5); run(-6, 13.5, 21, 13.5); run(21, 13.5, 21, -3.6);
    B.box(0.6, 0.5, 0.45, M("#33393f"), 6.4, 0.95, -2.6); B.cyl(0.05, 0.7, M("#33393f"), 6.4, 0.35, -2.6, [0, 0, 0], 6);
    const fence = B.done(); fence.position.y = LAND; inkOutline(fence, { width: 0.01, min: 2, max: 3 }); root.add(fence); }
  { const ln = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glow("#ffcf7a")); ln.position.set(HAMMOCK.x + 1.1, LAND + 0.6, HAMMOCK.z0 - 0.4); root.add(noInk(ln));
    const hl = halo("#ffb860", 1.1); hl.position.copy(ln.position); root.add(hl); const pl = new THREE.PointLight("#ffbe70", 3, 5, 1.8); pl.position.copy(ln.position).add(new THREE.Vector3(0, 0.3, 0)); root.add(pl); }
  // neighbours beyond the fence
  for (const [x, z, wall, rf, i] of [[-16, -10, WALLS.butter, RCOL.slate, 1], [30, -8, WALLS.pink, RCOL.zinc, 2], [34, 18, WALLS.mint, RCOL.terracotta, 3], [-18, 18, WALLS.lilac, RCOL.sea, 4]] as const) {
    const h = gableHouse({ w: 8, d: 6, wall, roof: rf, seed: 30 + i }).group; h.position.set(x, LAND, z); h.rotation.y = z > 0 ? PI : 0; root.add(h); }
  { const dress = new THREE.Group(); dress.position.y = LAND; root.add(dress);
    scatterDressing(dress, { x: [-6, 21], z: [-3.6, 13.5], free: (x, z) => !(x > PORCH.x0 - 0.5 && x < PORCH.x1 + 0.5 && z < PORCH.z1 + 1.5) && !(x > GARAGE.x0 - 1.2 && x < GARAGE.x1 + 1.2 && z > GARAGE.z0 - 1.2 && z < GARAGE.z1 + 1.2)
      && Math.hypot(x - HAMMOCK.x, z - 6.5) > 3 && Math.hypot(x - OAK.x, z - OAK.z) > 3 && Math.hypot(x - BENCH.x, z - BENCH.z) > 2.2 && !(x > 10 && x < 17 && z > -1 && z < 8) });
    for (const [i, x, z, r] of [[1, 19.6, 12.2, 0.5], [2, -5, 12.4, 0.6]] as const) { const k = rock(i, [r * 1.3, r, r * 1.1]); k.position.set(x, r * 0.5, z); dress.add(k); } }
  const stars = buildStars(); root.add(stars.g);
  return { update: (F: number, night: number, cam: THREE.Camera) => { land.update(F, night, cam); flood.update(F); ham.update(F); oak.update(F); lad.update(F); bridge.update(F); stars.update(F, cam); } };
};
