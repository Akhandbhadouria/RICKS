// knife_fan_train_real · THE PASS in real materials (kit/real): PREVIEW of the first 16.5 s (frames 0-495). Same clock, same camera, same places as shorts/knife_fan_train; that film stays as it was delivered.
// Not built here yet: the opened drift, the buried passenger car, the night and the burial (frames 496-1891).
import * as THREE from "three"; import { Builder } from "../../kit/builder"; import { fbm, noise, random, smooth, hash2, poisson } from "../../kit/env/place"; import { sign } from "../../kit/film/sign";
import { E, FAR, NEAR, DRIFT, ENGINES, wordOf as W, bed, bossAt, engineAt, heroTrain, spinAt } from "../knife_fan_train/layout"; import { personAt } from "./acting";
import { pbr } from "../../kit/real/pbr"; import { RealSky, Vapour, type Puff } from "../../kit/real/air"; import { boulderGeo, massif, railway, ridged, snowCap, spruces, type Spot } from "../../kit/real/land"; import { enamelMug, kitchenKnife, rotaryPlough, tankEngine, wedgePlough } from "../../kit/real/loco";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), lerp = (a: number, b: number, k: number) => a + (b - a) * k, { sin, cos, PI, abs, max, min, exp } = Math, h = (i: number, k: number) => hash2(i, k, 77), solid = <T extends THREE.Mesh>(m: T) => { m.castShadow = m.receiveShadow = true; m.userData.noInk = m.userData.vqSkip = true; return m; };

// ---- the land: flat railway bench, a wooded slope with rock ribs, a wall of peaks behind it, the valley in front ------------------------------
const PEAKS: [number, number, number, number][] = [[-300, -170, 150, 190], [-205, -215, 160, 165], [-105, -235, 130, 150], [-25, -215, 150, 185], [75, -245, 150, 160], [170, -215, 150, 190], [290, -200, 150, 190], [-400, -40, 150, 200], [-270, -90, 70, 95]];
const bench = (x: number, z: number) => { const near = (c: number) => smooth(1.72, 1.42, abs(z - c)); return bed(x) - 0.17 * max(near(FAR), x < DRIFT ? near(NEAR) : 0); };
const slope = (x: number, z: number) => {
  const u = smooth(-6.4, -34, z), v = smooth(-24, -120, z), side = smooth(-46, -190, x), dn = smooth(12.5, 70, z);
  return bench(x, z) * (1 - dn) + u * (2.6 + 5 * fbm(x * 0.045 + 9, z * 0.045 + 9, 5, 4)) + v * (4 + 15 * fbm(x * 0.014 + 5, z * 0.014 + 5, 8, 4)) + side * u * 8 + smooth(-6, -9, z) * 0.9 * fbm(x * 0.3 + 40, z * 0.3 + 40, 3, 3) + 0.5 * smooth(9.5, 13, z) * fbm(x * 0.35 + 70, z * 0.35, 4, 3) * (1 - dn) - dn * (34 + 9 * fbm(x * 0.05 + 3, z * 0.05 + 3, 6, 3));
};
const alps = (x: number, z: number) => {
  let m = 0; for (const [px, pz, w, H] of PEAKS) { const d = Math.hypot((x - px) / w, (z - pz) / (w * 0.8)); m = max(m, H * max(0, 1 - d) ** 1.12); }
  const wx = x + 26 * (fbm(x * 0.012 + 3, z * 0.012 + 3, 2, 3) - 0.5), wz = z + 26 * (fbm(x * 0.012 + 8, z * 0.012 + 8, 3, 3) - 0.5), r = ridged(wx * 0.0135 + 50, wz * 0.0135 + 50, 21, 6);
  return -6 + m * (0.42 + 0.95 * r) + 11 * ridged(wx * 0.05 + 20, wz * 0.05 + 20, 4, 4) * smooth(4, 40, m);
};
const buildLand = (root: THREE.Group) => {
  const snow = pbr("snow"), far = pbr("rock", { color: "#8f8b88", under: "#4b494d", scale: 0.14, snow: 0.66 });
  root.add(massif(alps, [-520, 420], [-380, -66], 430, 150, far), massif((x, z) => slope(x, z) - 0.02, [-260, 200], [-130, -9], 230, 90, snow), massif(slope, [-66, 24], [-9, 14], 380, 128, snow), massif(slope, [-260, -66], [-9, 14], 90, 40, snow), massif(slope, [24, 200], [-9, 14], 90, 40, snow), massif((x, z) => slope(x, z) - 0.02, [-260, 200], [14, 150], 130, 50, snow));
  // rock ribs that break through the slope, and boulders at its foot
  { const r = random(17), rock = pbr("rock", { color: "#928c86", under: "#4e4a49", scale: 1.5, snow: 0.62 }), geos = [1, 2, 3, 4, 5].map((s) => boulderGeo(s, 28));
    const put = (x: number, z: number, s: number, tall = 1) => { const m = solid(new THREE.Mesh(geos[Math.floor(r() * 5)], rock)); m.scale.set(s * (1 + 0.6 * r()), s * tall, s); m.rotation.set(0.3 * (r() - 0.5), r() * 6.3, 0.3 * (r() - 0.5)); m.position.set(x, slope(x, z) + s * (s < 1.2 ? 0.34 : 0.12) * tall, z); root.add(m); };
    for (const [cx, cz, S] of [[-34, -21, 5.2], [-13, -19, 4.4], [7, -24, 6], [-62, -26, 6.5], [33, -22, 5]]) for (let i = 0; i < 6; i++) put(cx + (r() - 0.5) * 11, cz + (r() - 0.5) * 6, S * (0.45 + 0.6 * r()), 1.15);
    for (let i = 0; i < 34; i++) put(-80 + 100 * r(), -7.6 - 5 * r(), 0.25 + 0.75 * r() ** 2, 0.8); for (let i = 0; i < 8; i++) put(-40 + 44 * r(), 12.6 + 2 * r(), 0.3 + 0.4 * r(), 0.7); }
  // the forest: Poisson spacing, thinned by noise into groves
  { const r = random(41), grove = (x: number, z: number) => fbm(x * 0.05 + 30, z * 0.05 + 30, 12, 3), near: Spot[] = [], back: Spot[] = [];
    const add = (L: Spot[], x: [number, number], z: [number, number], gap: number, H: [number, number], cut: number, seed: number) => poisson({ x, z, gap, seed }).forEach(([px, pz]) => { if (grove(px, pz) > cut) L.push({ x: px, z: pz, y: slope(px, pz) - 0.12, h: lerp(H[0], H[1], r()) }); });
    add(near, [-95, 60], [-30, -10.5], 3.6, [3.2, 7.4], 0.55, 3); add(back, [-240, 170], [-118, -31], 5.2, [6, 11], 0.44, 7); add(back, [-150, 110], [22, 70], 7, [7, 12], 0.42, 9); spruces(root, near, { snow: 0.62 }); spruces(root, back, { snow: 0.45, far: true }); }
};
// ---- the drift: one wall of wind-packed snow, 5.5 m, broken face, cornice; pressed in where the wedge has hit ------------------------------------
const crest = (x: number, z: number) => { const side = smooth(11.6, 6.4, z); return max(0.02, 5.6 * (0.90 + 0.18 * fbm(x * 0.2 + 3, z * 0.2 + 3, 6, 3)) * (0.06 + 0.94 * side) * (1 - 0.30 * smooth(4, 22, x))); };
const wallGeo = (hit: number) => {
  const g = new THREE.PlaneGeometry(1, 1, 170, 230), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, z = lerp(-13, 13.4, p.getY(i) + 0.5), F = 0.62, v = min(1, u / F), w = max(0, (u - F) / (1 - F));
    const crag = fbm(z * 0.55 + 7, v * 3 + 2, 12, 5), slab = noise(z * 0.23 + 4, 3, 8), layer = 0.10 * sin(v * 26 + 3 * fbm(z * 0.3, v * 4, 5, 3)) * (0.4 + crag);
    let x0 = 0.15 + 0.75 * v * v + 1.5 * (crag - 0.5) * (0.35 + v) + 1.1 * (slab - 0.5) + layer - 0.42 * smooth(0.86, 1, v) + 1.6 * smooth(8.2, 12, z) + 1.2 * smooth(-8, -12, z);
    const dz = (z - NEAR) / 1.85, press = hit * smooth(1.18, 0.86, abs(dz)) * smooth(0.80, 0.66, v); if (press > 0) x0 = lerp(x0, 0.95 - 1.15 * (v / 0.7) ** 1.7 + 0.35 * abs(dz) + 0.10 * crag, press);
    const x = w > 0 ? x0 + 24 * w ** 1.4 : x0, top = crest(x, z); p.setXYZ(i, x, w > 0 ? top * (1 + 0.05 * sin(w * PI)) : top * v - (v < 0.02 ? 0.3 : 0), z); }
  g.computeVertexNormals(); return g;
};
const buildDrift = (root: THREE.Group) => {
  const mat = pbr("snow", { color: "#e9f0fb", side: THREE.DoubleSide }), a = solid(new THREE.Mesh(wallGeo(0), mat)), b = solid(new THREE.Mesh(wallGeo(1), mat)); root.add(a, b); const r = random(5), geos = [6, 7, 8].map((s) => boulderGeo(s, 9));
  for (let i = 0; i < 46; i++) { const m = solid(new THREE.Mesh(geos[i % 3], pbr("snow", { color: "#e6eefa" }))), s = 0.08 + 0.42 * r() ** 2.4, z = -8 + 18 * r(); if (abs(z - NEAR) < 1.9 || abs(z - FAR) < 1.7) continue; m.position.set(-0.1 - 1.3 * r() ** 2, s * 0.3, z); m.scale.set(s * 1.2, s * 0.8, s); m.rotation.y = r() * 6; root.add(m); }
  return (F: number) => { a.visible = F < E.boom; b.visible = !a.visible; };
};

// ---- snow in the air: soft bodies (Vapour), broken lumps on ballistic paths, steam, breath, spindrift ---------------------------------------------
const buildAir = (root: THREE.Group, sky: RealSky) => {
  const vap = new Vapour(root, 900), N = 1500, lump = solid(new THREE.InstancedMesh(boulderGeo(9, 2), pbr("snow", { color: "#f2f6fd" }), N)); lump.frustumCulled = false; root.add(lump);
  const drops = solid(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: "#3a1a0b", roughness: 0.06, clearcoat: 1 }), 90)); drops.frustumCulled = false; root.add(drops);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), G = 9.8, hits = [{ f: E.boom, pow: 1 }, { f: E.hit2, pow: 0.6 }]; vap.sun(sky.dir);
  return (F: number, cam: THREE.Camera) => {
    const P: Puff[] = []; let n = 0, k = 0; const chunk = (x: number, y: number, z: number, r: number, spin: number, i: number) => { if (n >= N) return; q.setFromEuler(e.set(spin + i, spin * 1.3 + i * 2, i)); lump.setMatrixAt(n++, M.compose(V(x, y, z), q, V(r * 1.2, r * 0.85, r))); };
    for (const b of hits) { const t = (F - b.f) / 30; if (t < 0 || t > 3.2) continue;
      for (let i = 0; i < 760; i++) { const a = h(i, 1) * 6.283, up = (0.6 + 10.5 * h(i, 2) ** 1.2) * b.pow, out = (0.8 + 9 * h(i, 3)) * b.pow, r = 0.012 + 0.17 * h(i, 4) ** 4, y0 = 0.6 + 2.6 * h(i, 5), land = (up + Math.sqrt(up * up + 2 * G * y0)) / G, T = min(t, land), d = (1 - exp(-T * 0.9)) / 0.9, x = 0.1 - abs(cos(a)) * out * d * 1.15, z = NEAR + sin(a) * (0.9 + out * d * 0.85);
        if (t >= land) { if (r > 0.045) chunk(x, r * 0.4, z, r, 0, i); } else chunk(x, y0 + up * t - G / 2 * t * t, z, r, t * (3 + 5 * h(i, 6)), i); }
      for (let i = 0; i < 84; i++) { const a = h(i, 11) * 6.283, d = (1 - exp(-t * 2.3)) / 2.3, out = (2 + 8 * h(i, 12)) * b.pow, up = (1 + 8.5 * h(i, 13)) * b.pow, life = 0.8 + 1.0 * h(i, 15); P.push({ x: 0.3 - abs(cos(a)) * out * d * 1.2, y: 1.3 + 2 * h(i, 16) + up * d - 0.45 * t * t, z: NEAR + sin(a) * (0.7 + out * d), r: (0.25 + 0.75 * h(i, 14) ** 2) * (0.45 + 1.05 * Math.sqrt(t + 0.01)) * b.pow, a: (0.55 + 0.42 * h(i, 17)) * smooth(0, 0.05, t) * (1 - smooth(0.35, 1, t / life)), id: i, age: min(1, t / life), tone: 0.80 + 0.2 * h(i, 18) }); } }
    // steam: leaves the chimney fast and tight, slows, spreads, tears; a few darker puffs of coal smoke in it
    const stack = (x: number, y: number, z: number, vx: number, seed: number, m: number, hard: number) => { const life = 84; for (let i = 0; i < m; i++) { const turn = Math.floor((F + i * life / m) / life), age = ((F + i * life / m) / life) - turn, t = age * life / 30, id = seed * 31 + i + turn * 7, d = (1 - exp(-t * 1.9)) / 1.9;
      P.push({ x: x - vx * t - 0.54 * t * (0.6 + h(id, 1)) + 0.18 * (h(id, 2) - 0.5), y: y + (3.6 + 1.6 * hard) * d + 0.35 * t, z: z + 0.5 * (h(id, 3) - 0.5) * t, r: 0.17 + 0.62 * Math.sqrt(t) * (0.8 + 0.4 * h(id, 4)), a: 0.92 * (0.8 + 0.2 * sin(id * 2.3)) * smooth(0, 0.03, age) * (1 - smooth(0.42, 1, age)), id, age: smooth(0, 0.7, age), tone: h(id, 6) > 0.8 ? 0.55 : 0.94 }); } };
    const v0 = (bossAt(F + 1) - bossAt(F - 1)) * 15, hard = min(1, abs(v0) / 9); for (let i = 0; i < ENGINES; i++) stack(engineAt(F, i) - 0.86, 3.98, NEAR, v0, i, i < 3 ? 16 : i < 6 ? 9 : 5, hard);
    { const T = heroTrain(F); stack(T.x - 7.36, 3.98, FAR, 0, 20, 16, 0); for (let i = 0; i < 5; i++) { const u = F / 40 + i / 5, a = u % 1; P.push({ x: T.x - 7.3 + 0.3 * a, y: 0.75 + 0.3 * a, z: 1.25 + 1.1 * a, r: 0.10 + 0.42 * a, a: 0.34 * (1 - a) * smooth(0, 0.1, a), id: 700 + i + Math.floor(u) * 5, age: a }); } }
    // snow thrown up by the running wedge
    if (abs(v0) > 3) for (let i = 0; i < 26; i++) { const a = (F / 16 + i / 26) % 1, s = i % 2 ? 1 : -1; P.push({ x: bossAt(F) - 0.9 - v0 * 0.35 * a, y: 0.15 + 1.1 * a * h(i, 31), z: NEAR + s * (1.6 + 1.7 * a), r: 0.18 + 0.7 * a, a: 0.55 * hard * (1 - a), id: 400 + i, age: a }); }
    // spindrift: thin sheets of snow that run over the ground with the wind, and off the crest of the drift
    for (let i = 0; i < 46; i++) { const u = ((F + i * 37) % 150) / 150; P.push({ x: -34 + 36 * h(i, 42) + 7 * u, y: 0.05 + 0.12 * h(i, 43), z: -6 + 17 * h(i, 41), r: 0.55 + 0.7 * h(i, 44), a: 0.07 * sin(PI * u), id: 500 + i, age: 1 }); }
    for (let i = 0; i < 26; i++) { const u = ((F + i * 23) % 120) / 120, z = -9 + 18 * h(i, 51); P.push({ x: 0.7 - 2.6 * u, y: crest(1, z) * 0.99 + 0.15 - 0.7 * u * u, z: z + 0.7 * u, r: 0.35 + 0.75 * u, a: 0.20 * sin(PI * u), id: 560 + i, age: 0.8 }); }
    // breath in the cold: one small cloud per breath, in front of each mouth
    ["hero", "business", "shoveler", "stoker"].forEach((id, j) => { const b = personAt(id, F); if (!b || b.y > 1) return; for (let i = 0; i < 2; i++) { const a = ((F + j * 19 + i * 5) % 64) / 64; if (a > 0.62) continue; const u = a / 0.62; P.push({ x: b.x + sin(b.yaw) * (0.42 + 0.5 * u), y: 1.36 + 0.12 * u + 0.03 * i, z: b.z + cos(b.yaw) * (0.42 + 0.5 * u), r: 0.06 + 0.17 * u, a: 0.15 * sin(PI * u) ** 0.8, id: 800 + j * 9 + i, age: 0.4 + 0.6 * u }); } });
    // coffee through the nose
    { const f = W(2, "snorts") + 4, t = (F - f) / 30, b = personAt("business", F); if (t >= 0 && t < 1 && b) for (let i = 0; i < 80; i++) { const T = t - h(i, 21) * 0.2; if (T < 0) continue; const a = b.yaw + (h(i, 22) - 0.5) * 0.8, o = 0.45 + (1.2 + 2.4 * h(i, 23)) * T, y = 1.42 + 0.9 * (h(i, 24) - 0.3) * T - G / 2 * T * T; if (y > 0.03) drops.setMatrixAt(k++, M.compose(V(b.x + sin(a) * o, y, b.z + cos(a) * o), q.identity(), V(1, 1 + 1.4 * T, 1).multiplyScalar(0.004 + 0.010 * h(i, 25) ** 2))); } }
    vap.draw(P, cam); for (const [m, i] of [[lump, n], [drops, k]] as const) { m.count = i; m.instanceMatrix.needsUpdate = true; }
  };
};

// ---- things that people have put here ----------------------------------------------------------------------------------------------------------------
const buildThings = (own: THREE.Group) => {
  { const B = new Builder(), pole = pbr("timber", { axis: "y", color: "#4a3a2e", under: "#857a70", snow: 0.3 }), arm = pbr("timber", { axis: "z", color: "#4a3a2e", under: "#857a70", snow: 0.5 }), glass = pbr("glass", { color: "#2f7a6e" }), iron = pbr("iron"), wire = pbr("iron", { color: "#1c1c1f", wear: 0 }), X: number[] = []; for (let x = -108.75; x <= 60; x += 13.5) if (x < -4 || x > 22) X.push(x);
    const cup = new THREE.LatheGeometry([[0.045, 0], [0.05, 0.03], [0.036, 0.05], [0.04, 0.08], [0.02, 0.11], [0.001, 0.115]].map(([r, y]) => new THREE.Vector2(r, y)), 14), Z = [-0.92, -0.5, 0.5, 0.92];
    for (const x of X) { const y = slope(x, -5.2); B.cyl(0.13, 7.2, pole, x, y + 3.5, -5.2, [0.01 * sin(x), 0, 0.012 * cos(x)], 14, 0.095); for (const a of [5.9, 6.5]) { B.box(0.1, 0.12, 2.1, arm, x + 0.12, y + a, -5.2, 0.012); for (const z of Z) { B.cyl(0.013, 0.14, iron, x + 0.12, y + a + 0.12, -5.2 + z, [0, 0, 0], 6); B.put(cup, glass, [x + 0.12, y + a + 0.15, -5.2 + z]); } } B.put(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 6), iron, [x + 0.12, y + 5.65, -4.95], [0.7, 0, 0]); B.put(snowCap(0.24, 0.09, 0.26, 3), pbr("snow"), [x, y + 7.08, -5.2]); }
    for (let i = 0; i + 1 < X.length; i++) { const a = X[i], b = X[i + 1]; if (b - a > 14) continue; for (const q of [6.12, 6.72]) for (const z of Z) { const p = Array.from({ length: 9 }, (_, j) => { const u = j / 8; return V(lerp(a, b, u) + 0.12, lerp(slope(a, -5.2), slope(b, -5.2), u) + q - 1.3 * u * (1 - u), -5.2 + z); }); B.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 12, 0.011, 4), wire); } } own.add(B.done()); }
  { const B = new Builder(), w = pbr("timber", { axis: "x", color: "#7a5a3c", under: "#968a7c", snow: 0.5 }), wy = pbr("timber", { axis: "y", color: "#6d5036", under: "#8d8277" }), wz = pbr("timber", { axis: "z", color: "#74563a", under: "#93877a" }), ir = pbr("iron");
    for (const [x, z, a, s] of [[-9.9, 11.2, 0.3, 1], [-10.9, 11.0, -0.2, 0.85], [-6.75, 8.05, 0.45, 0.8]]) B.at([x, 0, z], [0, a, 0], s, () => { for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { B.box(0.9, 0.16, 0.025, w, 0, 0.1 + i * 0.18, q * 0.33, 0.006); B.box(0.025, 0.16, 0.62, wz, q * 0.44, 0.1 + i * 0.18, 0, 0.006); } for (let i = 0; i < 4; i++) B.box(0.94, 0.028, 0.165, w, 0, 0.75, -0.26 + i * 0.174, 0.006); for (const q of [-1, 1]) for (const p of [-1, 1]) { B.box(0.09, 0.74, 0.03, wy, p * 0.38, 0.37, q * 0.355, 0.006); for (const y of [0.1, 0.28, 0.46, 0.64]) B.cyl(0.009, 0.01, ir, p * 0.38, y, q * 0.373, [PI / 2, 0, 0], 6); } }); own.add(B.done()); }
  const board = new THREE.Group(), B = new Builder(), w = pbr("timber", { axis: "y", color: "#6a4c33", under: "#93887c", snow: 0.3 }), plate = pbr("paint", { color: "#d59a12", under: "#4a4038", wear: 0.85, snow: 0.35 }), ir = pbr("iron"); for (const z of [-0.45, 0.45]) { B.box(0.1, 1.9, 0.1, w, 0.045, 0.82, z, 0.01); for (const y of [1.24, 1.66]) B.cyl(0.02, 0.03, ir, -0.035, y, z, [0, 0, PI / 2], 6); } B.box(0.025, 0.62, 1.36, plate, -0.02, 1.45, 0, 0.01); B.put(snowCap(0.12, 0.1, 1.36, 4), pbr("snow"), [-0.01, 1.76, 0]); board.add(B.done());
  const t = sign("PASS CLOSED", 1.24, 0.5, "#d59a12", "#17110c"); t.rotation.y = -PI / 2; t.position.set(-0.041, 1.45, 0); board.add(t); own.add(board); return board;
};
const buildShovel = () => { const g = new THREE.Group(), B = new Builder(), w = pbr("timber", { axis: "y", color: "#8a6238", under: "#a08a6c", wear: 0.5 }); B.cyl(0.021, 1.2, w, 0, 0, 0, [0, 0, 0], 14); B.box(0.2, 0.035, 0.035, w, 0, 0.62, 0, 0.012); const b = new THREE.BoxGeometry(0.32, 0.42, 0.006, 12, 12, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 1.4 * p.getX(i) ** 2 + 0.25 * max(0, -p.getY(i)) ** 2); b.computeVertexNormals(); B.put(b, pbr("steel", { wear: 0.8, side: THREE.DoubleSide }), [0, -0.79, 0]); B.cyl(0.026, 0.2, pbr("steel"), 0, -0.55, 0.01, [0, 0, 0], 12); g.add(B.done()); return g; };

export const mountSets = (root: THREE.Group) => {
  const own = new THREE.Group(); own.userData.vqSkip = true; root.add(own); const sky = new RealSky(own); buildLand(own); const drift = buildDrift(own), air = buildAir(own, sky), board = buildThings(own);
  railway(own, { z: FAR, x: [-110, 62], y: bed, near: [-17, 1], snow: 0.62, seed: 1 }); railway(own, { z: NEAR, x: [-110, 3], near: [-22, 1], snow: 0.52, seed: 2 });
  const paints: { color: string; number: string }[] = [{ color: "#17355c", number: "12" }, { color: "#5c1717", number: "11" }, { color: "#1d4030", number: "10" }, { color: "#232326", number: "9" }], row = Array.from({ length: ENGINES }, (_, i) => { const e = tankEngine(paints[i % 4]); e.position.z = NEAR; own.add(e); return e; }), prow = wedgePlough(); own.add(prow);
  const hero = new THREE.Group(), fan = rotaryPlough(), push = tankEngine({ color: "#a8660c", number: "7", frame: "#5c1712" }); push.position.x = -6.5; hero.add(fan, push); own.add(hero);
  const C = enamelMug(), K = kitchenKnife(), Sh = buildShovel(); for (const o of [C, K, Sh]) { o.traverse((q) => { q.userData.vqSkip = q.userData.noInk = true; }); own.add(o); }
  let after: (() => void) | null = null;
  return { update(F: number, _night: number, cam: THREE.Camera) {
    let scene = root.parent as THREE.Scene; while (scene.parent) scene = scene.parent as THREE.Scene; const gl = scene.userData.gl as THREE.WebGLRenderer; if (!sky.env) { const rt = gl.getRenderTarget(); sky.bake(gl); gl.setRenderTarget(rt); }
    sky.update(F, cam); for (const d of (scene.userData.skyDomes as THREE.Object3D[]) ?? []) d.visible = false; scene.environment = sky.env; scene.environmentRotation.set(0, 0, 0); scene.environmentIntensity = 0.85; scene.userData.settle = true;
    const fog = scene.fog as THREE.Fog; fog.color.set("#9dc4ec"); fog.near = 70; fog.far = 1050;
    { const t = max(0, F - E.boom) / 30; board.visible = t < 1.4; board.position.set(-1.5 - 5 * t, max(0, 7 * t - 4.9 * t * t), 2.5 - 3 * t); board.rotation.set(0, t * 3, t * 7); }
    drift(F); air(F, cam); const bx = bossAt(F), v = min(1, abs(bossAt(F) - bossAt(F - 1)) * 3), jolt = (l: number) => { const t = F - l - E.boom; return t >= 0 && t < 24 ? sin(t * 0.55) * exp(-t / 7) : 0; };
    prow.position.set(bx, 0.16 + 0.03 * abs(jolt(0)) + 0.006 * sin(F * 2.1) * v, NEAR); prow.rotation.z = 0.05 * jolt(0); row.forEach((e, i) => { const x = engineAt(F, i), j = jolt(i * 2.2); e.position.set(x, 0.162 + 0.05 * abs(j) + 0.005 * v * sin(F * 1.9 + i), NEAR); e.rotation.z = 0.022 * j; e.rotation.x = 0.004 * v * sin(F * 0.7 + i * 2); e.roll(x); });
    const T = heroTrain(F); hero.position.set(T.x, 0.162 + 0.0016 * sin(F * 1.7), FAR); fan.roll(T.x); push.roll(T.x); fan.wheel.rotation.x = spinAt(F); fan.chute.rotation.y = -1.25; fan.lever.rotation.z = 0.35;
    for (const o of [C, K, Sh]) o.visible = false;
    // things in hands are placed after the film has posed the people
    after = () => { const G = scene.getObjectByName("beans"); if (!G) return; const J = (id: string, name = id) => { const g = G.children.find((o) => o.name === "bean_" + name); if (!g?.userData.joints || !personAt(id, F)) return null; g.updateWorldMatrix(true, false); return (g.userData.joints.hand as number[][]).map((j) => V(j[0], j[1], j[2]).applyMatrix4(g.matrixWorld)); }, show = (o: THREE.Object3D, p: THREE.Vector3, r: [number, number, number], k = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(r[0], r[1], r[2], "YXZ"); o.scale.setScalar(k); o.updateMatrixWorld(true); };
      const b = personAt("business", F), hb = b && J("business", "snow boss"); if (b && hb) show(C, hb[0].clone().add(V(sin(b.yaw) * 0.09, -0.08, cos(b.yaw) * 0.09)), [b.b.act === "sip" ? -0.7 * b.q : 0, b.yaw - PI / 2 + PI, 0], 0.8);
      const s = personAt("shoveler", F), hs = s && J("shoveler"); if (s && hs) { const d = hs[0].clone().sub(hs[1]), m = hs[0].clone().add(hs[1]).multiplyScalar(0.5); if (["dig", "digUp"].includes(s.b.act)) { Sh.visible = true; Sh.position.copy(m); Sh.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); Sh.scale.setScalar(1); Sh.updateMatrixWorld(true); } else show(Sh, hs[0].clone().add(V(0, 0.08, 0)), [0, s.yaw, 0]); }
      const he = personAt("hero", F), hh = he && J("hero"); if (he && hh && he.hold === "knife") show(K, hh[0].clone().add(V(0, 0.02, 0)), [0.2, he.yaw + 0.9, 0], 0.62); };
    scene.onBeforeRender = () => { const f = after; after = null; f?.(); };
  } };
};
