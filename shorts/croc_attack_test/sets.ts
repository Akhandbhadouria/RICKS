// croc_attack_test · THE SETS: the whole mangrove swamp on ONE map. A mud height field cut by a maze of channels that all run to the
// sea at +z; a mangrove forest on stilt (prop) roots on every bank; the hero's big mangrove with its tide marks, the platform in
// its roots and the one in its branches (the clay slab with the fire, smoke, mosquitoes); the log raft and its cage of sharp
// poles; the saltwater crocodile; a kookaburra; mangrove breathing roots on the mud; painted far forest and clouds.
// The water is the kit's sea (Film.tsx raises it with the tide). Animation is a pure function of F.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { halo } from "../../kit/set_dressing";
import { paintedWood } from "../../kit/painted_wood";
import { Vegetation } from "../../kit/anime3d";
import {
  TREE, P1, P2, SLAB, MAIN, SIDE, SWAMP, MOOR, BIRD, groundH, inChannel, tideAt, raftAt, raftBuilt, cageBuilt, crocAt, fireAt, mosqAt, slabAt,
  LAUGH, wordOf, ON_P2,
} from "./layout";

type V3 = [number, number, number];
const M = (c: string) => worldMat(c);
const PI = Math.PI;
const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const noInk = <T extends THREE.Object3D>(o: T) => { o.userData.noInk = true; return o; };
let SEED = 17; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- materials
const BARK = M("#7d6c5a"), BARK2 = M("#8f7d68"), ROOT = M("#8a7660"), STAIN = M("#5f5446"), LINE = M("#cfc6b0");
/** leaves: matte (Lambert, no sky reflection: the glossy ones read as white puffs at grazing angles) */
const LEAF = ["#3c6a33", "#4b7c3a", "#5d8f42", "#33592e"].map((c) => new THREE.MeshLambertMaterial({ color: c }));
const LASH = M("#c9a46a");

// ---------------------------------------------------------------- the mud
function buildMud() {
  const x0 = -320, x1 = 320, z0 = -330, z1 = 300, nx = 320, nz = 315;
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); geo.rotateX(-PI / 2); geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute, col = new Float32Array(pos.count * 3);
  const bank = new THREE.Color("#6e5c42"), algae = new THREE.Color("#5f6a3a"), wet = new THREE.Color("#4a3c2c"), bed = new THREE.Color("#3e3326"), sand = new THREE.Color("#9a8a62"), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = groundH(x, z); pos.setY(i, y);
    if (y > 0.25) c.copy(bank).lerp(algae, 0.5 + 0.5 * Math.sin(x * 0.31 + Math.cos(z * 0.23) * 3)); else if (y > -1) c.copy(wet).lerp(bank, (y + 1) / 1.25); else c.copy(bed);
    if (z > 96) c.lerp(sand, sm((z - 96) / 20));
    const n = 0.92 + 0.1 * hash(i); col[i * 3] = c.r * n; col[i * 3 + 1] = c.g * n; col[i * 3 + 2] = c.b * n;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.0 })); m.receiveShadow = true; return noInk(m);
}

// ---------------------------------------------------------------- a mangrove: prop roots, trunk, branches, leaf clumps
const tube = (B: Builder, a: V3, b: V3, c: V3, r0: number, r1: number, m: THREE.Material, seg = 8, rad = 5) => {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b), new THREE.Vector3(...c));
  const g = new THREE.TubeGeometry(curve, seg, 1, rad, false), p = g.attributes.position as THREE.BufferAttribute;
  // taper: scale each ring around the curve point from r0 to r1
  const pts = curve.getSpacedPoints(seg);
  for (let i = 0; i <= seg; i++) { const r = r0 + (r1 - r0) * (i / seg), cp = pts[i];
    for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; p.setXYZ(k, cp.x + (p.getX(k) - cp.x) * r, cp.y + (p.getY(k) - cp.y) * r, cp.z + (p.getZ(k) - cp.z) * r); } }
  g.computeVertexNormals(); B.put(g, m);
};
type TreeOpt = { roots: number; blobs: number; detail: 0 | 1; stain?: boolean };
function mangrove(B: Builder, x: number, z: number, h: number, seed: number, o: TreeOpt) {
  SEED = 1000 + seed * 7919; const base = groundH(x, z), k = h / 14;
  const rootTop = base + TREE.rootTop * k * (0.85 + 0.3 * rnd()), top = base + h * 0.52, r = TREE.trunkR * k;
  // prop roots: arcs from the lower trunk out and down into the mud (the "stilts")
  for (let i = 0; i < o.roots; i++) {
    const a = (i / o.roots) * PI * 2 + rnd() * 0.5, y0 = rootTop - rnd() * 1.4 * k, R = TREE.rootR * k * (0.7 + 0.5 * rnd()), out = r * 0.9;
    const s: V3 = [x + Math.cos(a) * out, y0, z + Math.sin(a) * out], m: V3 = [x + Math.cos(a) * R * 0.55, y0 + 0.5 * k, z + Math.sin(a) * R * 0.55], e: V3 = [x + Math.cos(a) * R, groundH(x + Math.cos(a) * R, z + Math.sin(a) * R) - 0.3, z + Math.sin(a) * R];
    tube(B, s, m, e, 0.11 * k + 0.03, 0.06 * k + 0.02, o.stain && y0 < 4.9 ? STAIN : ROOT, o.detail ? 10 : 6, o.detail ? 6 : 4);
  }
  // the trunk (from the root crown up); on the hero tree the lower part is mud-stained up to the high-water line
  const lean = (rnd() - 0.5) * 0.12;
  if (o.stain) { B.cyl(r * 1.05, 4.9 - rootTop + 0.6, STAIN, x, (rootTop - 0.6 + 4.9) / 2, z, [0, 0, 0], 18, r * 0.98); B.cyl(r * 1.0, 0.06, LINE, x, 4.9, z, [0, 0, 0], 18);
    B.cyl(r * 0.96, top - 4.92, BARK, x, (top + 4.92) / 2, z, [0, 0, 0], 18, r * 0.7); }
  else B.cyl(r, top - rootTop + 0.6, BARK, x, (rootTop - 0.6 + top) / 2, z, [lean, 0, lean], o.detail ? 12 : 7, r * 0.7);
  // branches and the clumps of leaves at their ends
  const nb = 4 + ((rnd() * 2) | 0), ends: V3[] = [[x, base + h * 0.9, z]];
  for (let i = 0; i < nb; i++) { const a = (i / nb) * PI * 2 + rnd(), y0 = top - rnd() * 2 * k, L = (2.8 + 2.2 * rnd()) * k;
    const e: V3 = [x + Math.cos(a) * L, y0 + (1.2 + rnd() * 1.0) * k, z + Math.sin(a) * L]; ends.push(e);
    tube(B, [x, y0, z], [x + Math.cos(a) * L * 0.4, y0 + 0.9 * k, z + Math.sin(a) * L * 0.4], e, r * 0.55, r * 0.25, BARK2, o.detail ? 8 : 5, o.detail ? 5 : 4); }
  // leaf clumps: smooth normals even on the low-detail ones (flat facets caught the sky rim and read as white puffs)
  const ico = (rr: number) => { const g = new THREE.IcosahedronGeometry(rr, o.detail), p = g.attributes.position as THREE.BufferAttribute, n = new THREE.Vector3(), nr = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { n.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); nr[i * 3] = n.x; nr[i * 3 + 1] = n.y; nr[i * 3 + 2] = n.z; } g.setAttribute("normal", new THREE.BufferAttribute(nr, 3)); return g; };
  ends.push([x, base + h * 0.78, z]);
  for (let i = 0; i < o.blobs; i++) { const e = ends[i % ends.length], rr = (2.1 + rnd() * 1.5) * k;
    const g = ico(rr); g.scale(1.3, 0.66, 1.3);
    // the hero tree keeps its crown above platform 2 (its leaves must never swallow the platform or the hero)
    const cy = e[1] + (rnd() - 0.2) * 0.9 * k, y = o.stain ? Math.max(cy, 7.3 + rr * 0.66) : cy;
    B.put(g, LEAF[(((seed + i) % LEAF.length) + LEAF.length) % LEAF.length], [e[0] + (rnd() - 0.5) * 2.2 * k, y, e[2] + (rnd() - 0.5) * 2.2 * k], [0, rnd() * 6, 0]); }
  return ends;
}

// ---------------------------------------------------------------- a lashed stick deck (platforms): pieces drop in one by one
type Piece = { o: THREE.Object3D; k: number };
function stickDeck(c: V3, w: number, d: number, n: number, wood: THREE.Material, seed: number): { g: THREE.Group; pieces: Piece[] } {
  const g = new THREE.Group(), pieces: Piece[] = []; g.position.set(...c); SEED = seed;
  // two bearers, then the sticks across them, then four lashings
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, w + 0.4, 8), wood); b.rotation.z = PI / 2; b.position.set(0, -0.12, s * d * 0.38); b.castShadow = b.receiveShadow = true; g.add(b); pieces.push({ o: b, k: pieces.length }); }
  for (let i = 0; i < n; i++) { const r = 0.055 + 0.015 * rnd(), s = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, d + 0.2 + 0.25 * rnd(), 7), wood);
    s.rotation.x = PI / 2; s.rotation.y = (rnd() - 0.5) * 0.08; s.position.set(-w / 2 + (i + 0.5) * (w / n), -0.02, (rnd() - 0.5) * 0.12); s.castShadow = s.receiveShadow = true; g.add(s); pieces.push({ o: s, k: pieces.length }); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 10), LASH); l.position.set(sx * w * 0.42, -0.06, sz * d * 0.38); l.rotation.y = PI / 2; g.add(l); pieces.push({ o: l, k: pieces.length }); }
  pieces.forEach((p) => { p.o.userData.home = p.o.position.clone(); });
  return { g, pieces };
}
/** build progress k (0..1): each piece drops 0.5 m into place in turn (nothing pops: it slides in from above, scaled up) */
const assemble = (pieces: Piece[], k: number) => { const n = pieces.length;
  pieces.forEach((p, i) => { const t = sm((k * (n + 2) - i) / 2); const h = p.o.userData.home as THREE.Vector3;
    p.o.visible = t > 0.001; p.o.position.set(h.x, h.y + 0.5 * (1 - t), h.z); p.o.scale.setScalar(0.3 + 0.7 * t); }); };

// ---------------------------------------------------------------- the raft and its cage
function buildRaft() {
  const g = new THREE.Group(), body = new THREE.Group(), wood = paintedWood({ base: "#8b6c4a", width: 0.18, grain: 1, seed: 7 }), log = M("#7a5e40"), pieces: Piece[] = [], cage: Piece[] = [];
  g.add(body);
  for (let i = 0; i < 6; i++) { const r = 0.16 + 0.02 * hash(i), L = 2.7 + 0.3 * hash(i + 3), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, L, 12), i % 2 ? wood : log);
    m.rotation.x = PI / 2; m.position.set(-0.85 + i * 0.34, 0, (hash(i + 9) - 0.5) * 0.2); m.castShadow = m.receiveShadow = true; body.add(m); pieces.push({ o: m, k: i }); }
  for (const z of [-0.9, 0.9]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.3, 8), log); b.rotation.z = PI / 2; b.position.set(0, 0.2, z); b.castShadow = true; body.add(b); pieces.push({ o: b, k: pieces.length }); }
  for (let i = 0; i < 6; i++) for (const z of [-0.9, 0.9]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 6, 12), LASH); l.position.set(-0.85 + i * 0.34, 0.08, z); l.rotation.y = PI / 2; body.add(l); pieces.push({ o: l, k: pieces.length }); }
  // the cage: sharpened poles leaning out round the edge, two rings of rails
  const N = 16, rx = 1.15, rz = 1.45;
  for (let i = 0; i < N; i++) { const a = (i / N) * PI * 2, x = Math.cos(a) * rx, z = Math.sin(a) * rz, p = new THREE.Group(), h = 1.9 + 0.25 * hash(i * 3);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, h, 7), log); pole.position.y = h / 2; pole.castShadow = true;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.28, 7), M("#d8c4a0")); tip.position.y = h + 0.14; p.add(pole, tip);
    p.position.set(x, 0.18, z); p.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); body.add(p); cage.push({ o: p, k: i }); }
  for (const y of [0.75, 1.55]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 6, 40), log); ring.scale.set(rx + 0.04 + y * 0.1, rz + 0.04 + y * 0.1, 1); ring.rotation.x = PI / 2; ring.position.y = 0.18 + y; body.add(ring); cage.push({ o: ring, k: cage.length }); }
  [...pieces, ...cage].forEach((p) => { p.o.userData.home = p.o.position.clone(); });
  inkOutline(g, { width: 0.016, min: 1.5, max: 4 });
  return { g, body, pieces, cage };
}

// ---------------------------------------------------------------- the saltwater crocodile (head at the origin, facing +z)
function buildCroc() {
  const g = new THREE.Group(), pivot = new THREE.Group(); g.add(pivot);
  const back = M("#56653a"), dark = M("#434f2c"), belly = M("#cbc38c"), white = M("#f3efe2"), eyeY = new THREE.MeshStandardMaterial({ color: "#e8c23a", roughness: 0.3 }), black = M("#141410");
  const B = new Builder();
  // the skull and the long tapered snout (rounded: spheres and capsules, no boxes)
  B.ball(0.25, back, 0, 0.02, -0.05, [1.0, 0.62, 1.1]);
  { const sn = new THREE.CapsuleGeometry(0.16, 0.7, 6, 14); sn.rotateX(PI / 2); sn.scale(1, 0.55, 1); B.put(sn, back, [0, -0.01, 0.5]); }
  B.ball(0.13, back, 0, -0.005, 0.95, [1.1, 0.55, 1.0]);
  for (const s of [-1, 1]) { B.ball(0.075, back, s * 0.12, 0.13, 0.04, [1, 0.9, 1.1]); B.ball(0.035, dark, s * 0.05, 0.06, 1.02); }
  // the neck, the body (back over a paler belly), the scutes along the back
  B.ball(0.3, back, 0, 0, -0.45, [1.05, 0.82, 1.2]);
  B.ball(0.5, back, 0, 0.02, -1.25, [1, 0.55, 1.5]); B.ball(0.46, belly, 0, -0.08, -1.25, [0.98, 0.45, 1.45]);
  B.ball(0.42, back, 0, 0, -2.0, [1, 0.55, 1.2]);
  for (let i = 0; i < 9; i++) for (const s of [-1, 0, 1]) { const z = -0.45 - i * 0.2, y = 0.22 - Math.abs(z + 1.3) * 0.06; if (s !== 0 || i % 2 === 0) B.put(new THREE.ConeGeometry(0.06, 0.09, 4), dark, [s * 0.14, y + 0.05, z], [0, PI / 4, 0]); }
  // the legs, splayed
  for (const [s, z] of [[-1, -0.85], [1, -0.85], [-1, -1.85], [1, -1.85]] as const) { B.cyl(0.08, 0.5, back, s * 0.48, -0.12, z, [0, 0, s * 1.15], 8); B.box(0.18, 0.05, 0.2, dark, s * 0.68, -0.25, z + 0.05, 0.02); }
  const head = B.done(); pivot.add(head);
  // the eyes (yellow, slit pupils) and the lower jaw (hinged at the back of the skull) with teeth
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), eyeY); e.position.set(s * 0.13, 0.2, 0.08); pivot.add(e);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.02), black); p.position.set(s * 0.13, 0.2, 0.128); pivot.add(p); }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.08, -0.12); pivot.add(jaw);
  { const J = new Builder(); { const jw = new THREE.CapsuleGeometry(0.15, 0.85, 6, 12); jw.rotateX(PI / 2); jw.scale(1, 0.3, 1); J.put(jw, belly, [0, -0.03, 0.6]); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) J.put(new THREE.ConeGeometry(0.022, 0.07, 5), white, [s * 0.14, 0.04, 0.2 + i * 0.1]);
    jaw.add(J.done()); }
  // upper teeth that show along the closed jaw (the croc's grin)
  { const T = new Builder(); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) T.put(new THREE.ConeGeometry(0.02, 0.06, 5), white, [s * 0.165, -0.1, 0.25 + i * 0.1], [PI, 0, 0]); pivot.add(T.done()); }
  // the tail: a chain of shrinking segments that sways
  const tail: THREE.Group[] = []; let parent: THREE.Object3D = pivot, z0 = -2.35;
  for (let i = 0; i < 9; i++) { const seg = new THREE.Group(); seg.position.set(0, 0, i === 0 ? z0 : -0.28); parent.add(seg);
    const r = 0.3 * (1 - i / 10) + 0.04, m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), back); m.scale.set(0.9, 0.7, 1.3); m.position.z = -0.14; m.castShadow = true; seg.add(m);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.2), dark); fin.position.set(0, r * 0.7, -0.14); seg.add(fin);
    tail.push(seg); parent = seg; }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  inkOutline(g, { width: 0.02, min: 1.5, max: 4.5 });
  return { g, pivot, jaw, tail };
}

// ---------------------------------------------------------------- the kookaburra (on a branch, laughing)
function buildBird() {
  const g = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), upper = new THREE.Group(), lower = new THREE.Group(); g.add(body); body.add(head);
  const cream = M("#efe6d2"), brown = M("#7a5a3a"), blue = M("#5e8fc4"), dark = M("#3a2c22"), beakT = M("#2e2a26"), beakB = M("#d8cfbe");
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), cream); b.scale.set(0.95, 1.15, 1); body.add(b);
  const wing = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), brown); wing.scale.set(1.05, 1.0, 0.75); wing.position.set(0, 0.02, -0.05); body.add(wing);
  const patch = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), blue); patch.position.set(0.11, 0.02, -0.02); patch.scale.set(0.4, 1, 1.4); body.add(patch);
  const tailM = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.03), brown); tailM.position.set(0, -0.2, -0.08); tailM.rotation.x = 0.4; body.add(tailM);
  head.position.set(0, 0.2, 0.03);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), cream); hd.scale.set(1, 0.95, 1.05); head.add(hd);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 10, 0, PI * 2, 0, PI / 2.6), brown); cap.position.y = 0.012; head.add(cap);
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 0.12), dark); st.position.set(s * 0.085, 0.01, 0.0); head.add(st);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), M("#16120e")); e.position.set(s * 0.08, 0.02, 0.05); head.add(e); }
  upper.position.set(0, -0.005, 0.08); lower.position.set(0, -0.03, 0.08); head.add(upper, lower);
  const ub = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 8), beakT); ub.rotation.x = PI / 2; ub.position.z = 0.1; ub.scale.set(1, 1, 0.7); upper.add(ub);
  const lb = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.18, 8), beakB); lb.rotation.x = PI / 2; lb.position.z = 0.09; lb.scale.set(1, 1, 0.55); lower.add(lb);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 5), dark); f.position.set(s * 0.04, -0.17, 0.02); body.add(f); }
  g.scale.setScalar(1.5);
  inkOutline(g, { width: 0.008, min: 1.2, max: 3 });
  return { g, body, head, upper, lower };
}

// ---------------------------------------------------------------- the fire on the wet clay slab, its smoke; the mosquito cloud
function buildFire() {
  const g = new THREE.Group(), B = new Builder(), clay = M("#a8673f"), stick = M("#5e4530");
  B.box(0.72, 0.1, 0.52, clay, 0, 0.05, 0, 0.04); for (let i = 0; i < 4; i++) B.cyl(0.025, 0.42, stick, 0, 0.14, 0, [PI / 2 - 0.25, i * 0.8, 0], 6);
  const slab = B.done(); g.add(slab); inkOutline(slab, { width: 0.012, min: 1.2, max: 3 });
  const flames: THREE.Mesh[] = [];
  for (const [c, s, x] of [["#ff8a2a", 0.42, 0], ["#ffb43c", 0.32, 0.06], ["#fff0a0", 0.2, -0.03]] as const) {
    const f = noInk(new THREE.Mesh(new THREE.ConeGeometry(0.11 * s / 0.42 + 0.04, s, 10), new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 0.95 }))); f.position.set(x, 0.12 + s / 2, 0); g.add(f); flames.push(f); }
  const glow = halo("#ffb050", 1.6); glow.position.y = 0.35; g.add(glow);
  const light = new THREE.PointLight("#ffa040", 0, 9, 1.6); light.position.y = 0.5; g.add(light);
  return { g, flames, glow, light };
}
function buildSmoke() {
  const g = noInk(new THREE.Group()), puffs: THREE.Sprite[] = [];
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, "rgba(235,235,230,0.85)"); gr.addColorStop(1, "rgba(235,235,230,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); g.add(s); puffs.push(s); }
  return { g, puffs };
}
function buildMosquitoes() {
  const N = 260, pos = new Float32Array(N * 3), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = noInk(new THREE.Points(geo, new THREE.PointsMaterial({ color: "#1d1a18", size: 0.035, sizeAttenuation: true, transparent: true, opacity: 0 })));
  pts.frustumCulled = false; return { pts, pos, N };
}

// ---------------------------------------------------------------- mangrove breathing roots (pneumatophores) on the mud
function buildPneumatophores() {
  const geo = new THREE.ConeGeometry(0.025, 0.3, 5); geo.translate(0, 0.15, 0);
  const N = 2600, im = noInk(new THREE.InstancedMesh(geo, M("#6d5b44"), N)), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  SEED = 4242; let k = 0, tries = 0;
  while (k < N && tries++ < N * 6) { const x = -40 + rnd() * 80, z = -40 + rnd() * 90; if (inChannel(x, z) > -0.6 || Math.hypot(x, z) < 1.6) continue;
    const sc = 0.6 + 0.9 * rnd(); m4.compose(v.set(x, groundH(x, z) - 0.03, z), q.setFromEuler(e.set((rnd() - 0.5) * 0.3, 0, (rnd() - 0.5) * 0.3)), s.set(sc, sc * (0.7 + 0.6 * rnd()), sc)); im.setMatrixAt(k++, m4); }
  im.count = k; im.receiveShadow = true; return im;
}

export const mountSets = (root: THREE.Group) => {
  root.add(buildMud(), buildPneumatophores());
  // the hero's big mangrove (inked, tide-stained) and the near forest (inked), then the far forest (merged, no ink)
  { const B = new Builder(); mangrove(B, 0, 0, 15, 1, { roots: 18, blobs: 20, detail: 1, stain: true }); const t = B.done(); inkOutline(t, { width: 0.02, min: 1.2, max: 3.5 }); root.add(t); }
  const near = new Builder(), far = new Builder(); SEED = 99;
  const route = (x: number, z: number) => Math.min(...MAIN.slice(3, 9).map(([a, b]) => Math.hypot(x - a, z - b)));
  for (let gx = SWAMP.x[0]; gx <= SWAMP.x[1]; gx += 10.5) for (let gz = SWAMP.z[0]; gz <= SWAMP.z[1] - 4; gz += 10.5) {
    const i = Math.round(gx * 31 + gz * 7), x = gx + (hash(i) - 0.5) * 7, z = gz + (hash(i + 1) - 0.5) * 7;
    if (inChannel(x, z) > -1.8 || Math.hypot(x - 0, z - 0) < 10 || Math.hypot(x - MOOR[0], z - MOOR[2]) < 7) continue;
    const h = 8 + 6 * hash(i + 2), close = Math.hypot(x, z) < 45 || route(x, z) < 30;
    mangrove(close ? near : far, x, z, h, i, close ? { roots: 9, blobs: 11, detail: 1 } : { roots: 5, blobs: 8, detail: 0 });
  }
  const nearG = near.done(); inkOutline(nearG, { width: 0.025, min: 1, max: 3 }); root.add(nearG, noInk(far.done()));
  // painted far forest beyond the map and clouds (cards turn to the camera)
  const V = new Vegetation(root);
  for (let i = 0; i < 70; i++) { const a = (i / 70) * PI * 2, R = 200 + 40 * hash(i * 5), x = Math.cos(a) * R, z = Math.sin(a) * R * 1.1 - 20; if (z > 100) continue;
    V.tree(["oak", "linden", "spread"][i % 3], 50 + i, [x, groundH(x, z), z], 13 + 5 * hash(i)); }
  for (const [x, y, z, s, seed] of [[-300, 240, -700, 480, 3], [220, 280, -900, 560, 5], [520, 220, -500, 420, 8], [-500, 230, 300, 420, 11], [300, 260, 600, 500, 13]] as const) V.cloud(seed, [x, y, z], s);

  // the platforms: in the roots (sentence 2) and in the branches (3), with a rope ladder between them
  const wood = paintedWood({ base: "#9a7a54", width: 0.12, grain: 1, seed: 3 });
  const p1 = stickDeck(P1.c, P1.w, P1.d, 14, wood, 31), p2 = stickDeck(P2.c, P2.w, P2.d, 17, wood, 37); root.add(p1.g, p2.g);
  inkOutline(p1.g, { width: 0.012, min: 1.2, max: 3 }); inkOutline(p2.g, { width: 0.012, min: 1.2, max: 3 });
  // the fire on the slab, the smoke column, the mosquito cloud
  const fire = buildFire(); fire.g.position.set(...SLAB); root.add(fire.g);
  const smoke = buildSmoke(); root.add(smoke.g);
  const mos = buildMosquitoes(); root.add(mos.pts);
  // the raft, the croc, the bird
  const raft = buildRaft(); root.add(raft.g);
  const croc = buildCroc(); root.add(croc.g);
  const bird = buildBird(); bird.g.position.set(...BIRD); bird.g.rotation.y = 0.4; root.add(bird.g);   // faces the camera's side
  // the dead snag: a grey trunk from the mud with a bare side branch the bird perches on
  { const B = new Builder(), dead = M("#9a8f80"), gy = groundH(BIRD[0] - 0.6, BIRD[2] - 0.3);
    B.cyl(0.14, BIRD[1] - gy + 1.2, dead, BIRD[0] - 0.6, (BIRD[1] + gy + 1.2) / 2, BIRD[2] - 0.3, [0, 0, 0.05], 10, 0.08);
    B.cyl(0.05, 1.6, dead, BIRD[0] + 0.05, BIRD[1] - 0.3, BIRD[2] - 0.15, [0, 0.35, PI / 2 - 0.12], 8, 0.035);
    const sn = B.done(); inkOutline(sn, { width: 0.012, min: 1, max: 3 }); root.add(sn); }

  const [b1, b2] = [wordOf(2, "build"), wordOf(3, "build")];
  return {
    update: (F: number, night: number, cam: THREE.Camera) => {
      V.update(F, cam, { tint: "#" + new THREE.Color("#ffffff").lerp(new THREE.Color("#7a88c4"), night).getHexString(), wind: 0.6 });
      const lvl = tideAt(F), t = F / 30;
      assemble(p1.pieces, sm((F - b1 - 6) / 50)); assemble(p2.pieces, sm((F - b2 - 4) / 44));
      // the fire and its light (brighter at night); the slab leaves the platform when it is shoved
      const fk = fireAt(F), s0 = wordOf(13, "shove");
      fire.g.position.set(...(F < s0 ? SLAB : slabAt(F)));
      { const put = sm((F - wordOf(4, "slab") + 24) / 14); fire.g.visible = put > 0.001; fire.g.position.y += 0.5 * (1 - put); fire.g.scale.setScalar(0.4 + 0.6 * put); }
      fire.flames.forEach((f, i) => { const fl = 1 + 0.18 * Math.sin(t * 17 + i * 2.1) + 0.1 * Math.sin(t * 29 + i); f.visible = fk > 0.01; f.scale.set(fk * (0.9 + 0.1 * fl), fk * fl, fk * (0.9 + 0.1 * fl)); f.rotation.z = 0.08 * Math.sin(t * 11 + i); });
      fire.glow.visible = fk > 0.01; fire.glow.scale.setScalar(1.6 * fk * (0.6 + 0.6 * night)); fire.light.intensity = fk * (1.2 + 5 * night);
      // smoke: puffs rise from the slab and drift off; thick on "smoke"
      const sk = fk * (0.5 + 0.5 * sm((F - wordOf(4, "smoke") + 10) / 20));
      smoke.puffs.forEach((p, i) => { const ph = ((t * 0.32 + i / smoke.puffs.length) % 1), sp = fire.g.position;
        p.position.set(sp.x + ph * 1.4 + 0.2 * Math.sin(i * 3 + t), sp.y + 0.4 + ph * 4.2, sp.z + ph * 0.8); p.scale.setScalar(0.4 + ph * 1.9); (p.material as THREE.SpriteMaterial).opacity = sk * 0.55 * Math.sin(ph * PI); });
      // mosquitoes: a swirling cloud round the head on platform 2, blown apart by the smoke
      const mk = mosqAt(F); (mos.pts.material as THREE.PointsMaterial).opacity = Math.min(1, mk * 1.2); mos.pts.visible = mk > 0.01;
      if (mk > 0.01) { const c: V3 = [ON_P2[0], ON_P2[1] + 1.2, ON_P2[2]], spread = 0.5 + 1.8 * (1 - mk);
        for (let i = 0; i < mos.N; i++) { const a = t * (1.6 + hash(i) * 2.4) + i * 2.4, r = spread * (0.25 + 0.75 * hash(i + 7)), y = (hash(i + 3) - 0.5) * spread * 1.1 + 0.12 * Math.sin(t * 7 + i);
          mos.pos[i * 3] = c[0] + Math.cos(a) * r; mos.pos[i * 3 + 1] = c[1] + y; mos.pos[i * 3 + 2] = c[2] + Math.sin(a * 1.3) * r; }
        (mos.pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; }
      // the raft: built log by log at the moorings, then the cage pole by pole; it floats on the tide
      const R = raftAt(F); raft.g.position.set(...R.p); raft.g.rotation.set(R.tilt, R.yaw, R.tilt * 0.4);
      assemble(raft.pieces, raftBuilt(F)); assemble(raft.cage, cageBuilt(F)); raft.g.visible = raftBuilt(F) > 0.001;
      // the croc: floats with its eyes out, waits, bumps, rears up and bites, sinks, lies on the mud at the end
      const C = crocAt(F), y = C.onMud ? C.p[1] + 0.22 : C.p[1] + 0.2 - 0.52 * C.sink + C.rear * 0.75;
      croc.g.position.set(C.p[0], y, C.p[2]); croc.g.rotation.set(0, C.yaw, 0); croc.pivot.rotation.x = -C.rear * 0.72; croc.jaw.rotation.x = C.jaw * 0.55;
      croc.tail.forEach((s, i) => { s.rotation.y = (0.1 + 0.25 * C.rear) * Math.sin(t * (C.onMud ? 0.6 : 2.2) - i * 0.6); });
      croc.g.visible = C.sink < 1.95;
      // the kookaburra: idle head turns; on "laughs" the beak flaps open and the head throws back
      const [l0, l1] = LAUGH(), lk = sm((F - l0) / 4) * (1 - sm((F - l1) / 8));
      bird.head.rotation.set(-0.5 * lk + 0.05 * Math.sin(t * 1.3), 0.4 * Math.sin(t * 0.5) * (1 - lk), 0);
      bird.upper.rotation.x = -lk * (0.25 + 0.2 * Math.abs(Math.sin(t * 22))); bird.lower.rotation.x = lk * (0.2 + 0.25 * Math.abs(Math.sin(t * 22)));
      bird.body.rotation.x = 0.12 * lk * Math.sin(t * 22);
      void lvl;
    },
  };
};

// ================================================================ THE 20 s ATTACK EXPERIMENT (croc_attack_test only)
import { buildRealCroc } from "./croc_real";
import { buildFx } from "./fx";
import { crocPose, deckTilt, heroPose, slabPos, FX, B as BEATS, W as WATER } from "./attack";
import { D_SCALE as DS } from "./layout";
/** leaves that sway in the wind (a vertex shader on the shared leaf materials) */
const WIND = { value: 0 };
for (const m of LEAF) { m.onBeforeCompile = (sh) => { sh.uniforms.uWind = WIND;
  sh.vertexShader = sh.vertexShader.replace("void main() {", "uniform float uWind;\nvoid main() {").replace("#include <begin_vertex>",
    "#include <begin_vertex>\n  { vec4 wp = modelMatrix * vec4(transformed, 1.0); float h = smoothstep(4.0, 12.0, wp.y);\n    transformed.x += h * (0.09 * sin(uWind * 1.3 + wp.x * 0.35 + wp.z * 0.2) + 0.03 * sin(uWind * 3.7 + wp.z * 0.9));\n    transformed.z += h * 0.07 * sin(uWind * 1.1 + wp.z * 0.3 + 1.7); }"); };
  m.customProgramCacheKey = () => "leafwind"; }
export const mountAttack = (root: THREE.Group) => {
  root.add(buildMud(), buildPneumatophores());
  { const B = new Builder(); mangrove(B, 0, 0, 15, 1, { roots: 18, blobs: 20, detail: 1, stain: true }); const t = B.done(); inkOutline(t, { width: 0.02, min: 1.2, max: 3.5 }); root.add(t); }
  const near = new Builder(), far = new Builder(); SEED = 99;
  for (let gx = SWAMP.x[0]; gx <= SWAMP.x[1]; gx += 10.5) for (let gz = SWAMP.z[0]; gz <= SWAMP.z[1] - 4; gz += 10.5) {
    const i = Math.round(gx * 31 + gz * 7), x = gx + (hash(i) - 0.5) * 7, z = gz + (hash(i + 1) - 0.5) * 7;
    if (inChannel(x, z) > -1.8 || Math.hypot(x, z) < 10 || Math.hypot(x - MOOR[0], z - MOOR[2]) < 7) continue;
    const h = 8 + 6 * hash(i + 2), close = Math.hypot(x, z) < 45; mangrove(close ? near : far, x, z, h, i, close ? { roots: 9, blobs: 11, detail: 1 } : { roots: 5, blobs: 8, detail: 0 }); }
  const nearG = near.done(); inkOutline(nearG, { width: 0.025, min: 1, max: 3 }); root.add(nearG, noInk(far.done()));
  const V = new Vegetation(root);
  for (let i = 0; i < 70; i++) { const a = (i / 70) * PI * 2, R = 200 + 40 * hash(i * 5), x = Math.cos(a) * R, z = Math.sin(a) * R * 1.1 - 20; if (z > 100) continue; V.tree(["oak", "linden", "spread"][i % 3], 50 + i, [x, groundH(x, z), z], 13 + 5 * hash(i)); }
  const wood = paintedWood({ base: "#9a7a54", width: 0.12, grain: 1, seed: 3 });
  const p1 = stickDeck(P1.c, P1.w, P1.d, 14, wood, 31), p2 = stickDeck(P2.c, P2.w, P2.d, 17, wood, 37); root.add(p1.g, p2.g);
  inkOutline(p1.g, { width: 0.012, min: 1.2, max: 3 }); inkOutline(p2.g, { width: 0.012, min: 1.2, max: 3 }); assemble(p1.pieces, 1); assemble(p2.pieces, 1);
  const fire = buildFire(); root.add(fire.g); const smoke = buildSmoke(); root.add(smoke.g);
  const croc = buildRealCroc(); root.add(croc.g);
  const fx = buildFx(root, FX, WATER);
  // a cold moon fill so the night stays readable once the fire is gone
  const moon = new THREE.DirectionalLight("#9fb6ff", 0.9); moon.position.set(-20, 30, 25); root.add(moon);
  return { update: (F: number, night: number, cam: THREE.Camera) => {
    WIND.value = F / 30; V.update(F, cam, { tint: "#" + new THREE.Color("#ffffff").lerp(new THREE.Color("#7a88c4"), night).getHexString(), wind: 1 });
    const t = F / 30, tilt = deckTilt(F); p2.g.rotation.set(tilt * 0.7 + 0.01 * Math.sin(F * 0.9) * tilt * 10, 0, -tilt * 0.7);
    // the slab and its fire: by the hero, in his hands, into the jaws, into the water
    const hp = heroPose(F).pose, hands: [number, number, number] = [(hp.handR[0] + hp.handL[0]) / 2 * DS, (hp.handR[1] + hp.handL[1]) / 2 * DS - 0.12, (hp.handR[2] + hp.handL[2]) / 2 * DS];
    fire.g.position.set(...slabPos(F, hands)); const fk = F < BEATS.shove + 8 ? 1 : 1 - Math.min(1, (F - BEATS.shove - 8) / 10);
    fire.flames.forEach((f, i) => { const fl = 1 + 0.2 * Math.sin(t * 17 + i * 2.1) + 0.1 * Math.sin(t * 29 + i); f.visible = fk > 0.01; f.scale.set(fk, fk * fl, fk); });
    fire.glow.visible = fk > 0.01; fire.glow.scale.setScalar(1.8 * fk); fire.light.intensity = fk * 6;
    smoke.puffs.forEach((p, i) => { const ph = ((t * 0.32 + i / smoke.puffs.length) % 1), sp = fire.g.position; p.position.set(sp.x + ph * 1.2, sp.y + 0.4 + ph * 3.6, sp.z + ph * 0.7); p.scale.setScalar(0.4 + ph * 1.8); (p.material as THREE.SpriteMaterial).opacity = fk * 0.5 * Math.sin(ph * PI); });
    croc.update(crocPose(F), F); fx.update(F);
  } };
};
