// rickenbacker · SET B, Hickam Field, Hawaii, October 1942 (SET.md B): a runway that runs toward the sea, an apron with two
// arched hangars and a control tower, palms, green volcanic ridges behind, and two real bombers (kit/real b17).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand } from "../../kit/land";
import { scatterDressing } from "../../kit/set_dressing";
import { realVehicle } from "../../kit/real/vehicles";
import { meadow } from "../../kit/real/real3d";
import { WALLS, TRIM, satin, wall, paint } from "../../kit/town/palette";
import { FIELD_H, FIELD_LAND, RUNWAY, APRON, HANGARS, TOWER_AT, B17A, B17B, planeAAt, planeBAt, EVB, seaH, type PlanePose } from "./layout";
import { haloTex } from "../../kit/film/lights";

const M = (c: string) => worldMat(c);
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/** asphalt: dark grey with patches, tar seams and faded white edge / centre markings (canvas, tiled along the runway) */
const asphaltTex = (markings: boolean) => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = "#5d6064"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const v = 70 + rnd() * 40; g.fillStyle = `rgba(${v},${v + 2},${v + 5},0.25)`; g.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 4, 2 + rnd() * 4); }
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(40,42,46,${0.12 + rnd() * 0.12})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 70, 20 + rnd() * 50, rnd() * 3, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "rgba(30,30,32,0.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
  if (markings) { g.fillStyle = "rgba(240,238,228,0.85)"; g.fillRect(0, 14, 512, 10); g.fillRect(0, 488, 512, 10); for (let x = 0; x < 512; x += 128) g.fillRect(x, 250, 70, 12); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
/** a 3D palm: a leaning, tapering ringed trunk and a crown of drooping feather fronds (alpha-cut leaf texture) */
const frondTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = 128; c.height = 512; const g = c.getContext("2d")!;
  g.clearRect(0, 0, 128, 512); g.strokeStyle = "#3f6a2a"; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 512); g.stroke();
  for (let y = 10; y < 500; y += 9) { const len = 58 * Math.sin(Math.PI * (y / 512)) + 6, col = y % 18 ? "#5f9a3a" : "#4f8a32"; g.strokeStyle = col; g.lineWidth = 5;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * len * 0.6, y + 6, 64 + s * len, y + 22); g.stroke(); } }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
export const palm = (h: number, lean: number, dir: number, s: number) => {
  const g = new THREE.Group(), pts: THREE.Vector3[] = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(new THREE.Vector3(Math.cos(dir) * lean * h * k * k, h * k, Math.sin(dir) * lean * h * k * k)); }
  const curve = new THREE.CatmullRomCurve3(pts), trunk = new THREE.TubeGeometry(curve, 40, 0.26, 10, false);
  { const P = trunk.attributes.position, uv = trunk.attributes.uv; for (let i = 0; i < P.count; i++) { const k = uv.getX(i), c = curve.getPointAt(k), d = new THREE.Vector3(P.getX(i), P.getY(i), P.getZ(i)).sub(c);
    d.multiplyScalar(1.15 - 0.45 * k + 0.06 * Math.sin(k * 90)); P.setXYZ(i, c.x + d.x, c.y + d.y, c.z + d.z); } trunk.computeVertexNormals(); }
  const bark = new THREE.MeshStandardMaterial({ color: "#8a7458", roughness: 0.9 }); const tm = new THREE.Mesh(trunk, bark); tm.castShadow = true; g.add(tm);
  const top = curve.getPointAt(1), leaf = new THREE.MeshStandardMaterial({ map: frondTex(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7 });
  const N = 11; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + s, L = 4.2 + 1.2 * Math.sin(i * 2.3 + s), geo = new THREE.PlaneGeometry(1.5, L, 1, 8);
    geo.translate(0, L / 2, 0); const P = geo.attributes.position; for (let j = 0; j < P.count; j++) { const y = P.getY(j) / L; P.setZ(j, -1.8 * y * y * L * 0.35); P.setX(j, P.getX(j) * (1 - 0.6 * y)); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, leaf); m.castShadow = true; m.position.copy(top); m.rotation.set(0, a, 0); m.rotateX(-1.05 + 0.25 * Math.sin(i * 1.7)); m.userData.noInk = true; g.add(m); }
  const nut = new THREE.MeshStandardMaterial({ color: "#5b4a2e", roughness: 0.7 }); for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), nut); n.position.copy(top).add(new THREE.Vector3(Math.cos(i * 1.6) * 0.3, -0.35, Math.sin(i * 1.6) * 0.3)); g.add(n); }
  return g;
};
/** the volcanic ridges behind the field: a heightfield (ridged fractal noise, steep fluted flanks like the Ko'olau range), green with
 *  darker creases and lighter crests, rising from the land's back edge; painted, no ink */
const ridges = (xr: [number, number], zBack: number) => {
  const W = 1100, D = 700, nx = 150, nz = 70, geo = new THREE.PlaneGeometry(W, D, nx, nz); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), cx = (xr[0] + xr[1]) / 2;
  const hsh = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const ns = (x: number, z: number) => { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    return (hsh(ix, iz) * (1 - u) + hsh(ix + 1, iz) * u) * (1 - v) + (hsh(ix, iz + 1) * (1 - u) + hsh(ix + 1, iz + 1) * u) * v; };
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), back = (D / 2 - z) / D;   // 0 at the front edge, 1 at the back
    let h = 0, a = 1, f = 1 / 160; for (let o = 0; o < 5; o++) { h += a * (1 - Math.abs(ns(x * f + 7, z * f * 0.6 + 3) * 2 - 1)); a *= 0.5; f *= 2.1; }
    const flutes = 0.12 * Math.abs(Math.sin(x / 9 + ns(x / 60, z / 60) * 6));                          // the vertical flutes of the cliffs
    const side = Math.min(1, (W / 2 - Math.abs(x)) / 220), rise = Math.min(1, Math.max(0, (back - 0.02) / 0.35)) * side * side * (3 - 2 * side); h = (h * 260 * rise * rise + flutes * 60 * rise) * (0.8 + 0.4 * ns(x / 300, 1));
    P.setY(i, h - 6); const k = Math.min(1, h / 330), crease = flutes / 0.12;
    const c = new THREE.Color("#3f7a3a").lerp(new THREE.Color("#7bb05a"), k * 0.8).multiplyScalar(0.82 + 0.25 * crease); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.position.set(cx + 150, FIELD_H, zBack - D / 2 + 20); m.receiveShadow = true; m.userData.noInk = true;
  return m;
};
/** an arched hangar: pastel walls, a barrel roof (half cylinder), big open sliding doors on the runway side (-x), a sign */
const hangar = (w: number, d: number, h: number, label?: string) => {
  const g = new THREE.Group(), B = new Builder(), walls = paint(wall(WALLS.cream ?? "#f3ead2", 7, 4)), roofM = satin("#9fb3c4");
  B.box(d, h * 0.62, w, walls, 0, h * 0.31, 0, 0.05);                                   // the body (d along x, w along z)
  // a barrel roof: the half cylinder with x ≥ 0 (theta 0..π), laid on its side so that half points up; its axis runs along x
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, d, 40, 1, false, 0, Math.PI), roofM); roof.rotation.z = Math.PI / 2; roof.scale.set(0.55, 1, 1); roof.position.set(0, h * 0.62, 0); roof.castShadow = roof.receiveShadow = true; g.add(roof);
  // the open door on the -x face: a dark interior box and the two slid-back door leaves with window bands
  B.box(0.3, h * 0.55, w * 0.8, M("#2c3138"), -d / 2 - 0.05, h * 0.275, 0);
  for (const s of [-1, 1]) { B.box(0.5, h * 0.58, w * 0.22, satin(TRIM.navy), -d / 2 - 0.4, h * 0.29, s * w * 0.42, 0.04); B.box(0.52, 1.0, w * 0.2, M("#9cc4d6"), -d / 2 - 0.42, h * 0.48, s * w * 0.42); }
  B.box(d + 0.6, 0.5, w + 0.6, M(TRIM.white), 0, h * 0.62, 0);
  g.add(B.done());
  if (label) { const s = sign(label, w * 0.5, 2.2); s.position.set(-d / 2 - 0.7, h * 0.66 + 1.4, 0); s.rotation.y = -Math.PI / 2; g.add(s); }
  inkOutline(g, { width: 0.05, min: 1.2, max: 4 });
  return g;
};
/** the control tower: a pale shaft, a glass cab with a railed balcony, a wind sock */
const tower = (h: number) => {
  const g = new THREE.Group(), B = new Builder();
  B.box(4, h, 4, paint(wall(WALLS.butter ?? "#f6e7b8", 9, 3)), 0, h / 2, 0, 0.04);
  B.box(5.4, 2.6, 5.4, M("#a9d4e2"), 0, h + 1.3, 0, 0.04); B.box(6, 0.3, 6, M(TRIM.white), 0, h + 2.75, 0); B.box(6.4, 0.25, 6.4, M(TRIM.white), 0, h - 0.1, 0);
  for (let i = 0; i < 4; i++) B.box(0.12, 2.6, 0.12, M(TRIM.white), (i % 2 ? 1 : -1) * 2.65, h + 1.3, (i < 2 ? 1 : -1) * 2.65);
  B.box(0.1, 6, 0.1, M("#c8ccd0"), 3, h + 5.8, 3); g.add(B.done());
  const sock = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.2, 12, 1, true), new THREE.MeshStandardMaterial({ color: "#f07a2a", side: THREE.DoubleSide })); sock.rotation.z = Math.PI / 2; sock.position.set(4.1, h + 8.4, 3); g.add(sock);
  inkOutline(g, { width: 0.04, min: 1.2, max: 4 });
  return { g, sock };
};

export const mountField = (root: THREE.Group) => {
  const [x0, x1] = FIELD_LAND.x, [z0, z1] = FIELD_LAND.z;
  // the island: green land, a sandy shore road, and the Ko'olau-like ridges behind (tall soft green hills)
  const land = buildLand({ bounds: { x: FIELD_LAND.x, z: FIELD_LAND.z }, height: FIELD_H, shore: "+z", roads: [{ a: [x0 + 10, z1 - 18], b: [x1 - 10, z1 - 18], w: 6 }],
    trees: [["spread", 3, -60, -820, 12], ["spread", 7, -110, -880, 13], ["spread", 9, 250, -800, 12], ["linden", 4, 270, -950, 11], ["spread", 12, -150, -1000, 12], ["oak", 5, -30, -1240, 12]],
    bushes: [[1, 70, -760, 1.4], [2, 85, -770, 1.2, true], [3, 10, -790, 1.3], [4, 230, -860, 1.4]],
    clouds: [[-500, 260, -1700, 600, 3], [300, 300, -1800, 700, 5], [900, 240, -1500, 520, 8], [-900, 230, -1200, 480, 11]] });
  root.add(land.g);
  meadow(land, [[RUNWAY.x, RUNWAY.z0 + 20, 18], [APRON.x0 - 8, (APRON.z0 + APRON.z1) / 2, 14], [TOWER_AT.x, TOWER_AT.z + 10, 10]]);
  root.add(ridges(FIELD_LAND.x, FIELD_LAND.z[0]));
  const Y = FIELD_H;
  // the runway and the apron: asphalt planes a hair over the grass
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(RUNWAY.z1 - RUNWAY.z0, RUNWAY.w), new THREE.MeshStandardMaterial({ map: asphaltTex(true), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -3 }));
  (rw.material as THREE.MeshStandardMaterial).map!.repeat.set((RUNWAY.z1 - RUNWAY.z0) / 46, 1);
  rw.rotation.set(-Math.PI / 2, 0, Math.PI / 2); rw.position.set(RUNWAY.x, Y + 0.01, (RUNWAY.z0 + RUNWAY.z1) / 2); rw.receiveShadow = true; rw.userData.noInk = true; root.add(rw);
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(110, 150), new THREE.MeshStandardMaterial({ map: asphaltTex(false), roughness: 0.92, color: "#d8d8d8", polygonOffset: true, polygonOffsetFactor: -2 }));
  (ap.material as THREE.MeshStandardMaterial).map!.repeat.set(2.5, 3.2);
  // a taxiway from the apron to the runway
  { const tw2 = new THREE.Mesh(new THREE.PlaneGeometry(80, 22), new THREE.MeshStandardMaterial({ map: asphaltTex(false), roughness: 0.92, color: "#d8d8d8", polygonOffset: true, polygonOffsetFactor: -2 }));
    tw2.rotation.x = -Math.PI / 2; tw2.position.set(RUNWAY.x + 50, Y + 0.007, -985); tw2.receiveShadow = true; tw2.userData.noInk = true; root.add(tw2); }
  ap.rotation.x = -Math.PI / 2; ap.position.set(150, Y + 0.008, -1015); ap.receiveShadow = true; ap.userData.noInk = true; root.add(ap);
  // runway edge lights (small white posts) and a painted threshold
  { const B = new Builder(), lm = M("#f4f1e6"); for (let z = RUNWAY.z0 + 10; z < RUNWAY.z1; z += 30) for (const s of [-1, 1]) B.box(0.3, 0.5, 0.3, lm, RUNWAY.x + s * (RUNWAY.w / 2 + 1.5), Y + 0.25, z);
    for (let i = 0; i < 8; i++) B.box(2.2, 0.02, 14, lm, RUNWAY.x - 15 + i * 4.3, Y + 0.02, RUNWAY.z1 - 14); root.add(B.done()); }
  // hangars, tower, a fuel truck spot, sandbags… (the second bomber parks in front of the first hangar)
  for (const h of HANGARS) { const hg = hangar(h.w, h.d, h.h, h.label); hg.position.set(h.x, Y, h.z); root.add(hg); }
  const tw = tower(TOWER_AT.h); tw.g.position.set(TOWER_AT.x, Y, TOWER_AT.z); root.add(tw.g);
  // ground clutter by the parked bomber: oil drums in clusters, a sandbag ring, a wheeled ladder
  { const B = new Builder(), drum = [satin("#b3402e"), satin("#3f6f8a"), satin("#5e6a3a")], sand = M("#cdb98a");
    for (let i = 0; i < 14; i++) { const x = 175 + (i % 5) * 0.75 + (i > 9 ? 0.4 : 0), z = -1040 + Math.floor(i / 5) * 0.75, up = i > 9 ? 0.9 : 0; B.cyl(0.3, 0.88, drum[i % 3], x, Y + 0.44 + up, z, [0, 0, 0], 14); }
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 1.6; B.box(0.9, 0.35, 0.5, sand, 105 + Math.cos(a) * 3, Y + 0.18 + (i % 2) * 0.35, -955 + Math.sin(a) * 3, 0.1, [0, -a, 0]); }
    B.box(0.12, 3.2, 0.12, M("#c8ccd0"), B17B.x + 6, Y + 1.6, B17B.z + 3); B.box(1.2, 0.08, 0.6, M("#c8ccd0"), B17B.x + 6, Y + 3.1, B17B.z + 3);
    const g = B.done(); inkOutline(g, { width: 0.02, min: 1.2, max: 3 }); root.add(g); }
  // the two bombers (real models), sitting on their wheels
  const planeA = realVehicle("b17"), planeB = realVehicle("b17");
  root.add(planeA, planeB); void B17A; void B17B;
  // palms: along the shore road, round the apron and the tower, in small groves (kept off the runway and the taxi lanes)
  const keep = (x: number, z: number) => Math.abs(x - RUNWAY.x) > RUNWAY.w / 2 + 14 && !(x > 90 && x < 210 && z > -1110 && z < -935) && !(x > RUNWAY.x && x < 100 && Math.abs(z + 985) < 16) && !HANGARS.some((h) => Math.abs(x - h.x) < h.d / 2 + 6 && Math.abs(z - h.z) < h.w / 2 + 6)
    && !(x > -45 && x < 70 && z > -1105 && z < -1015);   // the broken bomber's stop and the spare's pad + taxi lane
  const palms = new THREE.Group(); root.add(palms); let n = 0;
  const put = (x: number, z: number, i: number) => { if (!keep(x, z)) return; const p = palm(9 + 5 * rnd(), 0.12 + 0.18 * rnd(), rnd() * 6.28, i); p.position.set(x, Y, z); palms.add(p); n++; };
  for (let x = x0 + 14; x < x1 - 10; x += 16 + rnd() * 10) put(x, z1 - 9 - rnd() * 4, x);                       // the shore row
  for (let i = 0; i < 40; i++) put(RUNWAY.x + 30 + rnd() * 60, -1150 + rnd() * 380, i + 40);                     // between runway and apron
  for (let i = 0; i < 24; i++) put(85 + rnd() * 140, -930 + rnd() * 140, i + 300);                                // south of the apron
  for (let i = 0; i < 18; i++) put(212 + rnd() * 30, -1060 + rnd() * 140, i + 350);                               // east edge of the apron
  for (let i = 0; i < 40; i++) put(-160 + rnd() * 150, -1150 + rnd() * 380, i + 90);                               // west groves
  for (let i = 0; i < 30; i++) put(230 + rnd() * 80, -1050 + rnd() * 300, i + 150);                                // east groves
  // set dressing on the grass the camera sees near the apron and the runway's sides
  { const dress = new THREE.Group(); dress.position.y = Y; root.add(dress);
    scatterDressing(dress, { x: [RUNWAY.x - 90, APRON.x1 + 40], z: [-1150, -760], free: (x, z) => keep(x, z) && !(x > TOWER_AT.x - 6 && x < TOWER_AT.x + 6 && z > TOWER_AT.z - 6 && z < TOWER_AT.z + 6) && !HANGARS.some((h) => Math.abs(x - h.x) < h.d / 2 + 4 && Math.abs(z - h.z) < h.w / 2 + 4) }); }
  // spinning propellers read as soft discs at the four hubs (kit b17: hubs at ±4.3 / ±8.5 m, 1.65 m up, 16.5 m from the tail)
  const discMat = new THREE.MeshBasicMaterial({ color: "#d8dde2", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const discs = (pl: THREE.Group) => [4.3, -4.3, 8.5, -8.5].map((x) => { const d = new THREE.Mesh(new THREE.CircleGeometry(1.75, 32), discMat); d.position.set(x, 1.65, 16.75); d.userData.noInk = true; pl.add(d); return d; });
  const discA = discs(planeA), discB = discs(planeB);
  const pose = (pl: THREE.Group, q: PlanePose, ds: THREE.Mesh[]) => { pl.visible = q.on; pl.position.set(...q.pos); pl.rotation.set(0, 0, 0); pl.rotateY(q.yaw); pl.rotateX(-q.pitch); pl.rotateZ(q.roll);
    pl.traverse((m) => { if (m.name === "gear_steel" || m.name === "rubber") m.visible = q.gear; }); ds.forEach((d) => (d.visible = q.props > 0)); };
  // dust puffs where the first bomber's tyres skid (17), spray where the second one hits the sea (23)
  const puffMat = (c: string) => new THREE.SpriteMaterial({ map: haloTex(), color: c, transparent: true, depthWrite: false, opacity: 0 });
  const dust = Array.from({ length: 18 }, () => { const s = new THREE.Sprite(puffMat("#d9c9a8")); root.add(s); return s; });
  const spray = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(puffMat("#ffffff")); root.add(s); return s; });
  void n; void z0; void satin;
  return { planeA, planeB, update: (F: number, night: number, cam: THREE.Camera) => {
    land.update(F, night, cam); tw.sock.rotation.y = 0.15 * Math.sin(F * 0.05);
    const qa = planeAAt(F), qb = planeBAt(F); pose(planeA, qa, discA); pose(planeB, qb, discB);
    discA.concat(discB).forEach((d, i) => (d.rotation.z = F * 0.9 + i));
    dust.forEach((s, i) => { const f0 = EVB.breaks + i * 2.4, k = (F - f0) / 40, on = k > 0 && k < 1; s.visible = on; if (!on) return; const q = planeAAt(f0), side = i % 2 ? 1 : -1;
      s.position.set(q.pos[0] + side * 4.3 + Math.sin(i * 3.1) * 2 * k, FIELD_H + 0.8 + 3 * k, q.pos[2] + 15 + Math.cos(i * 1.7) * 2 * k); s.scale.setScalar(2 + 9 * k); (s.material as THREE.SpriteMaterial).opacity = 0.55 * (1 - k); });
    spray.forEach((s, i) => { const f0 = EVB.slams + (i % 10) * 1.5, k = (F - f0) / 45, on = k > 0 && k < 1; s.visible = on; if (!on) return; const q = planeBAt(f0), a = i * 2.39;
      const r = 3 + 12 * Math.sqrt(k), x = q.pos[0] + Math.cos(a) * r * (i % 3 ? 1 : 0.4), z = q.pos[2] + 16 + Math.sin(a) * r * 0.5 + 6 * k;
      s.position.set(x, seaH(x, z, F / 30) + 6 * Math.sin(Math.PI * Math.min(1, k * 1.6)) * (0.6 + (i % 4) * 0.25), z); s.scale.setScalar(3 + 8 * k); (s.material as THREE.SpriteMaterial).opacity = 0.85 * (1 - k); });
  } };
};
