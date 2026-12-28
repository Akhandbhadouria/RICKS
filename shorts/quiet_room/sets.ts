// quiet_room · THE SETS in the owner's look (2026-12-27, reference film shorts/holey_fence): real materials and light, nothing outlined, only people are drawn. Every place stands on ONE world and the camera
// flies between them, so nothing pops in or out. Everything is a function of the frame. Rules and keywords: references/environment.md.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { keepClear, surface } from "../../kit/env";
import { hash2 } from "../../kit/env/place";
import { sign } from "../../kit/film/sign";
import { pbr, lampGlow } from "../../kit/real/pbr";
import { RealWorld, planOf, real, steam } from "../../kit/real/world";
import ENV from "./env.json";
import { ramp } from "../../kit/character/motion";
import { PLACES, LAND, BAKERY, TOWER, WALK, LADDER, stormAt, dawnAt, wordOf } from "./layout";
import { P, personAt } from "./acting";

/** a place of env.json (scripts/env_short.ts reads the narration): kind, weather, hour, the things it names */
const plan = planOf(ENV);
const h = (i: number, k: number) => hash2(i, k, 77);

/** the bakery: overlapping boards that have seen weather, painted trim with chipped edges, a lit window, a striped awning, a tiled roof with rafters and a chimney.
 *  MODEL THE BEVEL (last number of B.box): the worn bright edge comes from the rounded edge. Give timber the direction of its grain (`axis`) */
const buildBakery = () => {
  const g = new THREE.Group(), B = new Builder(), { w, d, h: H } = BAKERY, board = pbr("timber", { axis: "x", color: "#d9b36a", under: "#a58d66", wear: 0.5 }), boardZ = pbr("timber", { axis: "z", color: "#d9b36a", under: "#a58d66", wear: 0.5 }), trim = pbr("paint", { color: "#efe9dc", under: "#8a7a62", wear: 0.55 }), teal = pbr("paint", { color: "#1f6d6a", under: "#c9b48a", wear: 0.6 }), brass = pbr("brass"), tile = pbr("stone", { color: "#9c4a33" }), dark = pbr("timber", { axis: "x", color: "#4a3426", under: "#7a6a58" }), brick = surface("brick", { grime: 0.4 });
  B.box(w - 0.08, H, d - 0.08, dark, 0, H / 2, 0, 0.01); for (let i = 0, n = Math.round(H / 0.17); i < n; i++) { const y = 0.09 + i * 0.17; for (const s of [-1, 1]) { B.box(w, 0.185, 0.032, board, 0, y, s * d / 2, 0.006, [-0.1 * s, 0, 0]); B.box(0.032, 0.185, d, boardZ, s * w / 2, y, 0, 0.006, [0, 0, 0.1 * s]); } }
  for (const x of [-1, 1]) for (const z of [-1, 1]) B.box(0.16, H, 0.16, trim, x * w / 2, H / 2, z * d / 2, 0.015); B.box(w + 0.3, 0.14, d + 0.3, dark, 0, 0.0, 0, 0.02);
  // door with panels, window with a warm room behind the bars
  B.box(1.06, 2.12, 0.08, trim, 0.5, 1.06, d / 2 + 0.03, 0.012); B.box(0.88, 1.98, 0.08, teal, 0.5, 1.02, d / 2 + 0.055, 0.012); for (const y of [0.55, 1.45]) for (const x of [0.29, 0.71]) B.box(0.3, 0.66, 0.03, teal, x, y, d / 2 + 0.1, 0.012); B.ball(0.04, brass, 0.84, 1.0, d / 2 + 0.14);
  B.box(1.3, 1.16, 0.06, trim, -1.05, 1.42, d / 2 + 0.03, 0.012); B.box(1.12, 0.98, 0.03, lampGlow("#ffc978", 1.1), -1.05, 1.42, d / 2 + 0.05, 0); for (const x of [-1.05]) B.box(0.05, 1.0, 0.05, trim, x, 1.42, d / 2 + 0.07, 0.008); B.box(1.14, 0.05, 0.05, trim, -1.05, 1.42, d / 2 + 0.07, 0.008); B.box(1.46, 0.07, 0.22, trim, -1.05, 0.8, d / 2 + 0.11, 0.012);
  // awning of single strips on iron arms
  for (let i = 0; i < 10; i++) B.box(w / 10 - 0.004, 0.03, 0.95, pbr("cloth", { color: i % 2 ? "#efe6d2" : "#b3392e" }), -w / 2 + w / 20 + (i * w) / 10, 2.32, d / 2 + 0.46, 0.008, [0.36, 0, 0]); for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) B.box(0.03, 0.03, 0.9, pbr("iron"), x, 2.2, d / 2 + 0.45, 0.006, [0.36, 0, 0]);
  // roof: rows of tiles, no two alike
  const pitch = 0.62, L = d / 2 / Math.cos(pitch) + 0.35, top = H + Math.tan(pitch) * d / 2; for (const s of [-1, 1]) { B.at([0, top, 0], [s * pitch, 0, 0], 1, () => { B.box(w + 0.5, 0.06, L, dark, 0, -0.02, s * L / 2, 0.01); const rows = Math.round(L / 0.3), cols = 18; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const k = r * 31 + c + (s > 0 ? 0 : 900); B.box((w + 0.5) / cols - 0.012, 0.035, 0.36, tile, -(w + 0.5) / 2 + (c + 0.5) * (w + 0.5) / cols, 0.03 + 0.012 * h(k, 1), s * (r + 0.55) * L / rows, 0.012, [0.09 * s, 0.05 * (h(k, 2) - 0.5), 0.03 * (h(k, 3) - 0.5)]); } }); }
  B.box(w + 0.5, 0.09, 0.2, tile, 0, top + 0.05, 0, 0.03); for (const s of [-1, 1]) { const q = new THREE.Shape(); q.moveTo(-d / 2, 0); q.lineTo(d / 2, 0); q.lineTo(0, top - H); B.put(new THREE.ExtrudeGeometry(q, { depth: 0.08, bevelEnabled: false }).rotateY(Math.PI / 2), boardZ, [s * (w / 2 - 0.04) - 0.04, H, 0]); } B.box(0.55, 1.5, 0.55, brick, -1.2, top - 0.1, -0.5, 0.015); B.box(0.68, 0.12, 0.68, brick, -1.2, top + 0.66, -0.5, 0.015);
  g.add(B.done()); const s = sign("BAKERY", 1.9, 0.46, "#efe2c0", "#3a2216"); s.position.set(-0.1, 2.72, d / 2 + 0.12); g.add(s); return real(g);
};
/** the tower on the hill: single stones, every one a little different, a door, slits, a parapet */
const buildTower = () => {
  const g = new THREE.Group(), B = new Builder(), rows = 40, per = 24, bh = TOWER.h / rows, L = 2 * Math.PI * TOWER.r / per, stone = pbr("stone", { color: "#ffffff" }), m = new THREE.InstancedMesh(new THREE.BoxGeometry(L - 0.02, bh - 0.02, 0.5), stone, rows * per), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), tones = ["#a59a88", "#8f8678", "#b5aa95", "#9a8f80", "#7f786e"].map((c) => new THREE.Color(c));
  for (let r = 0; r < rows; r++) for (let c = 0; c < per; c++) { const i = r * per + c, a = (c + (r % 2) / 2) / per * 2 * Math.PI, R = TOWER.r - 0.22 + 0.05 * h(i, 1); M.compose(new THREE.Vector3(Math.sin(a) * R, (r + 0.5) * bh, Math.cos(a) * R), q.setFromEuler(e.set(0.02 * (h(i, 2) - 0.5), a, 0.02 * (h(i, 3) - 0.5))), new THREE.Vector3(1, 1, 1)); m.setMatrixAt(i, M); m.setColorAt(i, tones[Math.floor(h(i, 4) * 5)].clone().multiplyScalar(0.8 + 0.35 * h(i, 5))); } g.add(m);
  const mortar = pbr("stone", { color: "#6b6459" }), slab = pbr("stone", { color: "#9b9182" }), oak = pbr("timber", { axis: "y", color: "#5b3f29" }), iron = pbr("iron"); B.cyl(TOWER.r - 0.12, TOWER.h, mortar, 0, TOWER.h / 2, 0, [0, 0, 0], 48); B.cyl(TOWER.r + 0.35, 0.4, slab, 0, TOWER.h + 0.2, 0, [0, 0, 0], 48); B.cyl(TOWER.r + 0.3, 0.35, slab, 0, 0.12, 0, [0, 0, 0], 48);
  B.box(1.5, 2.5, 0.3, slab, 0, 1.25, TOWER.r - 0.02, 0.04); for (let i = 0; i < 6; i++) B.box(0.178, 2.1, 0.1, oak, -0.46 + i * 0.184, 1.15, TOWER.r + 0.14, 0.01); for (const y of [0.5, 1.8]) B.box(1.05, 0.08, 0.03, iron, 0, y, TOWER.r + 0.2, 0.008); for (let i = 0; i < 4; i++) { const a = i * 1.4 + 0.5; B.box(0.3, 1.0, 0.14, pbr("glass"), Math.sin(a) * TOWER.r, 5 + i * 3.1, Math.cos(a) * TOWER.r, 0.01, [0, a, 0]); }
  // the ladder he climbs
  { const x = LADDER.x - PLACES.tower[0], z = LADDER.z - PLACES.tower[2] - 0.32, H = TOWER.h + 1.2, rail = pbr("timber", { axis: "y", color: "#7a5836" }), rung = pbr("timber", { axis: "x", color: "#8a6540" }); for (const s of [-0.24, 0.24]) B.box(0.06, H, 0.05, rail, x + s, H / 2, z, 0.012); for (let y = 0.3; y < H - 0.1; y += 0.32) B.cyl(0.02, 0.46, rung, x, y, z, [0, 0, Math.PI / 2], 10); }
  g.add(B.done()); return real(g);
};
/** what he carries at the end: a round loaf with a cut crust. Things in hands are real objects too (world.held) */
const buildBread = () => { const g = new THREE.Group(), B = new Builder(), crust = pbr("cloth", { color: "#a8622a" }), crumb = pbr("cloth", { color: "#e2b878" }); B.put(new THREE.SphereGeometry(0.17, 32, 20).scale(1.35, 0.72, 0.95), crust); for (const x of [-0.11, 0, 0.11]) B.put(new THREE.SphereGeometry(0.05, 16, 10).scale(0.42, 0.5, 1.9), crumb, [x, 0.095 - Math.abs(x) * 0.12, 0]); g.add(B.done()); return g; };

export const mountSets = (root: THREE.Group) => {
  const T = PLACES.tower, L = PLACES.lot, field = plan("meadow");
  // ONE RealWorld per film: sky, light, fog, the land to the horizon, trees, weather, vapour
  const world = new RealWorld(root, { weather: "clear", storm: stormAt, dawn: dawnAt }), own = world.g;
  // where people walk and stand: flat, a worn path, nothing grows there
  const clear = keepClear([{ path: [[L[0] + 3, L[2] + 2], [WALK.to[0], WALK.to[2]], [T[0], T[2] + TOWER.r]], r: 1 }, { at: [T[0], T[2]], r: TOWER.r + 1 }, { at: [L[0], L[2] + 0.6], r: 3.2 }]);
  world.place(field, { at: [0, LAND, 0], x: [-26, 40], z: [-30, 18], clear });
  const bakery = buildBakery(), tower = buildTower(), bread = world.held(buildBread(), (F) => { const p = personAt("hero", F); return p?.hold === "bread" ? { bean: "hero", hand: "both", yaw: p.yaw, off: [0, 0.10, 0.04] } : null; });
  tower.position.set(T[0], T[1], T[2]); bakery.position.set(T[0], T[1] + TOWER.h + 0.4, T[2]); own.add(tower, bakery); void bread;
  // the bare square of dirt, and the drag marks that lead away
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(BAKERY.w + 0.6, BAKERY.d + 0.6, 40, 40).rotateX(-Math.PI / 2), surface("soil", { seed: 3 })); { const p = dirt.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.03 + 0.05 * h(i, 9) * (h(i, 8) > 0.6 ? 1 : 0.3)); dirt.geometry.computeVertexNormals(); } dirt.position.set(L[0], LAND, L[2] - 0.4); own.add(real(dirt));
  // smoke of the oven, breath, steam over the bread
  world.puffs((F) => steam([T[0] - 1.2, T[1] + TOWER.h + BAKERY.h + 2.3, T[2] - 0.5], F, { size: 5, n: 14, a: 0.28, wind: 0.5 })).puffs((F) => { const p = personAt("hero", F); return p?.hold === "bread" ? steam([p.x + 0.5 * Math.sin(p.yaw), p.y + 1.18, p.z + 0.5 * Math.cos(p.yaw)], F, { size: 1.4, a: 0.22, id: 940 }) : []; }).breath(P.breathers);
  const warm = wordOf(5, "warm");
  return { update: (F: number, night: number, cam: THREE.Camera) => { bakery.rotation.z = 0.012 * Math.sin(F * 0.07) * (1 - ramp(F, warm, warm + 30)); world.update(F, night, cam); } };
};
