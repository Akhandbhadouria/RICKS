// dracula_castle · THE SETS: the Carpathian gorge and the Count's castle on ONE map. A warped-grid terrain (dense round the
// castle, coarse on the far peaks): snowy peaks, pine slopes, the sheer cliff to the river bank; the river is the kit's water,
// set flowing (Film.tsx). The castle: curtain walls with crenellations, the gate with its two flanking towers and wooden doors,
// corner towers with slate cones, the tall north-east tower, the keep with the guest room (window over the gorge, an open loggia
// to the courtyard, its door in the west wall: bed, garlic, a cross, a candle), the gallery of locked doors, the ruined chapel
// with the box of earth; the wolves at the forest edge; the road up. Animation is a pure function of F.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { paintedStone, paintedWood } from "../../kit/painted_wood";
import { rock, halo } from "../../kit/set_dressing";
import { Vegetation } from "../../kit/anime3d";
import { ramp } from "../../kit/character/motion";
import { buildToon, disposeToon, type ToonPose } from "../../kit/character/toon/build_toon";
import { local } from "../../kit/character/skeleton";
import { COUNT } from "./cast";
import { countOnWall, D_SCALE } from "./layout";
import {
  CY, RIVER, COURT, GATE, KEEP, ROOM, WINDOW, ROOM_DOOR, BED, TOWER, CHAPEL, COFFIN, GALLERY, BANK, groundH, wordOf, SENT,
} from "./layout";

type V3 = [number, number, number];
const M = (c: string) => worldMat(c);
const PI = Math.PI;
const noInk = <T extends THREE.Object3D>(o: T) => { o.userData.noInk = true; return o; };
const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

// ---------------------------------------------------------------- the land
function buildTerrain() {
  const N = 420, span = 560, warp = (u: number) => span * (0.72 * u * u * u + 0.28 * u);
  const geo = new THREE.PlaneGeometry(1, 1, N, N); geo.rotateX(-PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const x = warp(pos.getX(i) * 2), z = warp(pos.getZ(i) * 2) + 20; pos.setXYZ(i, x, groundH(x, z), z); }
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal as THREE.BufferAttribute, c = new THREE.Color();
  const grass = new THREE.Color("#55693c"), forest = new THREE.Color("#3a4d33"), rockC = new THREE.Color("#7b7468"), rockD = new THREE.Color("#5e5850"), snow = new THREE.Color("#eef1f4"), mud = new THREE.Color("#5a4e40");
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), x = pos.getX(i), z = pos.getZ(i), steep = 1 - nrm.getY(i), n = 0.5 + 0.5 * Math.sin(x * 0.21 + Math.cos(z * 0.17) * 3);
    if (y > 135 + 20 * n && steep < 0.55) c.copy(snow); else if (steep > 0.42) c.copy(rockC).lerp(rockD, n); else if (y < 2.5) c.copy(mud).lerp(rockD, 0.3 * n); else c.copy(grass).lerp(forest, n);
    const k = 0.9 + 0.14 * hash(i); col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.castShadow = true; return noInk(m);
}

// ---------------------------------------------------------------- the castle
/** weathered castle masonry: courses of grey-brown blocks with mortar, rain streaks and moss low down (box-projected, metres per repeat) */
function masonry(seed: number, base = "#6f675d", metres = 4.5) {
  const W = 1024, c = document.createElement("canvas"); c.width = c.height = W; const g = c.getContext("2d")!;
  let sd = seed * 7919 + 1; const R = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const B = new THREE.Color(base), mortar = B.clone().multiplyScalar(0.55);
  g.fillStyle = "#" + mortar.getHexString(); g.fillRect(0, 0, W, W);
  const rows = 10, rh = W / rows;
  for (let r = 0; r < rows; r++) { let x = -R() * 120; const off = r % 2 ? rh * 0.6 : 0;
    while (x < W) { const w = rh * (1.3 + 1.2 * R()), k = 0.8 + 0.35 * R(), col = B.clone().multiplyScalar(k).lerp(new THREE.Color(R() < 0.3 ? "#7a6a58" : "#66686a"), 0.25);
      for (const dx of [0, -W, W]) { g.fillStyle = "#" + col.getHexString(); g.beginPath(); g.roundRect(x + off + dx + 3, r * rh + 3, w - 6, rh - 6, 6); g.fill();
        g.fillStyle = "rgba(255,240,220,0.08)"; g.fillRect(x + off + dx + 5, r * rh + 4, w - 10, 4); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x + off + dx + 5, r * rh + rh - 9, w - 10, 4); }
      x += w; } }
  for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * W * 0.6, h = W * (0.2 + 0.4 * R()), gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, "rgba(30,26,22,0.0)"); gr.addColorStop(0.3, "rgba(30,26,22,0.22)"); gr.addColorStop(1, "rgba(30,26,22,0)"); g.fillStyle = gr; g.fillRect(x, y, 6 + 14 * R(), h); }   // rain streaks
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(70,${90 + R() * 30},50,${0.15 + 0.2 * R()})`; g.beginPath(); g.arc(R() * W, W * (0.85 + 0.15 * R()), 8 + 22 * R(), 0, 2 * PI); g.fill(); }  // moss at the foot
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }), U = { uScale: { value: 1 / metres } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = "uniform float uScale;\n" + sh.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
      { vec3 an = abs(normal); vec2 q = an.x > an.y && an.x > an.z ? position.zy : (an.y > an.z ? position.xz : position.xy); vMapUv = q * uScale; }`); };
  m.customProgramCacheKey = () => "masonry" + seed; return m;
}
const STONE = () => masonry(71), STONE2 = () => masonry(73, "#655e56", 3.6);
const SLATE = M("#2f2b2d"), DARK = M("#16141a"), WOOD = () => paintedWood({ base: "#4a3424", width: 0.22, grain: 1, seed: 9 }), IRON = M("#2a2a2e");
/** a crenellated wall from a to b (x-z), height h, thickness t; gaps: [from, to] along it (metres) left open */
function wall(B: Builder, m: THREE.Material, a: [number, number], b: [number, number], h: number, t: number, gaps: [number, number, number][] = []) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  B.at([a[0], CY, a[1]], [0, ang, 0], 1, () => {
    const solid: [number, number][] = []; let s = 0;
    for (const [g0, g1] of gaps) { solid.push([s, g0]); s = g1; } solid.push([s, L]);
    for (const [s0, s1] of solid) if (s1 - s0 > 0.05) B.box(s1 - s0, h, t, m, (s0 + s1) / 2, h / 2, 0, 0.04);
    for (const [g0, g1, gh] of gaps) B.box(g1 - g0, h - gh, t, m, (g0 + g1) / 2, gh + (h - gh) / 2, 0, 0.04);   // the wall over a gate
    for (let x = 0.6; x < L - 0.4; x += 1.6) B.box(0.9, 0.9, t + 0.1, m, x, h + 0.45, 0, 0.03);                   // merlons
    B.box(L, 0.25, t + 0.5, m, L / 2, h - 0.1, 0, 0.02);
  });
}
function roundTower(B: Builder, m: THREE.Material, c: V3, r: number, h: number, roof = true) {
  B.cyl(r, h, m, c[0], c[1] + h / 2, c[2], [0, 0, 0], 28);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; B.box(0.8, 0.9, 0.6, m, c[0] + Math.cos(a) * (r - 0.2), c[1] + h + 0.45, c[2] + Math.sin(a) * (r - 0.2), 0.03, [0, -a, 0]); }
  if (roof) { B.put(new THREE.ConeGeometry(r + 0.6, r * 2.4, 24), SLATE, [c[0], c[1] + h + 0.9 + r * 1.2, c[2]]); }
  for (let k = 1; k < h / 5; k++) { const a = hash(k + c[0]) * 2 * PI; B.box(0.35, 0.9, 0.2, DARK, c[0] + Math.cos(a) * r, c[1] + k * 5, c[2] + Math.sin(a) * r, 0.02, [0, -a + PI / 2, 0]); }   // arrow slits
}
function buildCastle() {
  const g = new THREE.Group(), B = new Builder(), st = STONE(), st2 = STONE2();
  const [x0, x1] = COURT.x, [z0, z1] = COURT.z;
  // the courtyard floor: worn flagstones
  B.box(x1 - x0 + 2, 0.3, z1 - z0 + 6, st2, (x0 + x1) / 2, CY - 0.12, (z0 + z1) / 2 + 2, 0.02);
  // curtain walls (south one with the gate opening 4 m wide, 6 m high)
  wall(B, st, [x0, z0], [x1, z0], 10, 2, [[(x1 - x0) / 2 - 2, (x1 - x0) / 2 + 2, 6]]);
  wall(B, st, [x0, z0], [x0, KEEP.z[1]], 10, 2); wall(B, st, [x1, z0], [x1, KEEP.z[1]], 10, 2);
  // gate towers, corner towers, the tall north-east tower
  roundTower(B, st, [GATE[0] - 4.2, CY, GATE[2] - 0.4], 2.8, 14); roundTower(B, st, [GATE[0] + 4.2, CY, GATE[2] - 0.4], 2.8, 14);
  roundTower(B, st, [x0, CY, z0], 3.2, 15); roundTower(B, st, [x1, CY, z0], 3.2, 15); roundTower(B, st, [x0, CY, KEEP.z[1] - 1], 3.2, 17);
  roundTower(B, st, TOWER.c, TOWER.r, TOWER.h);
  // the keep: a tall block on the cliff edge; the guest room at its top cut into it (open loggia south, window north, door west)
  const [kx0, kx1] = KEEP.x, [kz0, kz1] = KEEP.z, kh = KEEP.h, ry = ROOM.y - CY, [rx0, rx1] = ROOM.x;
  B.box(kx1 - kx0, ry, kz1 - kz0, st, (kx0 + kx1) / 2, CY + ry / 2, (kz0 + kz1) / 2, 0.05);                         // below the room
  B.box(kx1 - kx0, kh - ry - ROOM.h, kz1 - kz0, st, (kx0 + kx1) / 2, ROOM.y + ROOM.h + (kh - ry - ROOM.h) / 2, (kz0 + kz1) / 2, 0.05);   // above it
  B.box(rx0 - kx0 - 0.4, ROOM.h, kz1 - kz0, st, (kx0 + rx0 - 0.4) / 2, ROOM.y + ROOM.h / 2, (kz0 + kz1) / 2, 0.04);  // west of the room (the corridor block)
  B.box(kx1 - rx1 - 0.4, ROOM.h, kz1 - kz0, st, (rx1 + 0.4 + kx1) / 2, ROOM.y + ROOM.h / 2, (kz0 + kz1) / 2, 0.04);  // east of it
  // the room's walls: west with the door opening, east, north with the window, the loggia piers south
  { const dz0 = ROOM_DOOR[2] - 0.65, dz1 = ROOM_DOOR[2] + 0.65;   // the west wall, with the door opening (1.3 × 2.4 m)
    B.box(0.4, ROOM.h, dz0 - kz0, st2, rx0 - 0.2, ROOM.y + ROOM.h / 2, (kz0 + dz0) / 2, 0.02); B.box(0.4, ROOM.h, kz1 - dz1, st2, rx0 - 0.2, ROOM.y + ROOM.h / 2, (dz1 + kz1) / 2, 0.02);
    B.box(0.4, ROOM.h - 2.4, dz1 - dz0, st2, rx0 - 0.2, ROOM.y + 2.4 + (ROOM.h - 2.4) / 2, ROOM_DOOR[2], 0.02); }
  B.box(0.4, ROOM.h, kz1 - kz0, st2, rx1 + 0.2, ROOM.y + ROOM.h / 2, (kz0 + kz1) / 2, 0.02);
  { const wx = WINDOW[0]; B.box(wx - 0.7 - rx0, ROOM.h, 0.6, st2, (rx0 + wx - 0.7) / 2, ROOM.y + ROOM.h / 2, kz1 - 0.3, 0.02); B.box(rx1 - wx - 0.7, ROOM.h, 0.6, st2, (wx + 0.7 + rx1) / 2, ROOM.y + ROOM.h / 2, kz1 - 0.3, 0.02);
    B.box(1.4, 0.9, 0.6, st2, wx, ROOM.y + 0.45, kz1 - 0.3, 0.02); B.box(1.4, ROOM.h - 2.9, 0.6, st2, wx, ROOM.y + 2.9 + (ROOM.h - 2.9) / 2, kz1 - 0.3, 0.02); }
  for (const px of [rx0, rx0 + 2, rx0 + 4, rx1]) B.box(0.45, ROOM.h, 0.5, st, px, ROOM.y + ROOM.h / 2, kz0 + 0.25, 0.03);
  B.box(rx1 - rx0 + 0.8, 0.7, 0.6, st, (rx0 + rx1) / 2, ROOM.y + ROOM.h - 0.35, kz0 + 0.25, 0.03);
  B.box(rx1 - rx0, 0.25, kz1 - kz0, M("#5c4636"), (rx0 + rx1) / 2, ROOM.y - 0.12, (kz0 + kz1) / 2, 0.01);   // the floor boards
  // the keep's roof and windows (dark recesses), the lit guest-room window is drawn by the room
  B.put(new THREE.ConeGeometry(Math.hypot(kx1 - kx0, kz1 - kz0) * 0.56, 9, 4), SLATE, [(kx0 + kx1) / 2, CY + kh + 4.5, (kz0 + kz1) / 2], [0, PI / 4, 0], [1, 1, (kz1 - kz0) / (kx1 - kx0)]);
  for (const [x, y] of [[-7, 8], [3, 8], [-7, 19], [3, 19], [-1, 19]] as const) { B.box(0.9, 1.6, 0.12, DARK, x, CY + y, kz1 + 0.02, 0.02); B.box(0.9, 1.6, 0.12, DARK, x, CY + y, kz0 - 0.02, 0.02); }
  // the gallery: an arcade along the east wall, four doors in the wall
  B.box(0.8, 0.3, GALLERY.z[1] - GALLERY.z[0] + 3, st2, 12.6, CY + 4.2, (GALLERY.z[0] + GALLERY.z[1]) / 2, 0.02);
  for (let z = GALLERY.z[0] - 1.5; z <= GALLERY.z[1] + 1.5; z += 2.5) B.cyl(0.25, 4.1, st, 12.4, CY + 2.05, z, [0, 0, 0], 12);
  B.box(3.4, 0.25, GALLERY.z[1] - GALLERY.z[0] + 3, SLATE, 13.4, CY + 4.5, (GALLERY.z[0] + GALLERY.z[1]) / 2, 0.02, [0, 0, 0.18]);
  // the ruined chapel: walls with a broken top, a gothic window, two surviving rafters
  const [cx0, cx1] = CHAPEL.x, [cz0, cz1] = CHAPEL.z, ch = CHAPEL.h;
  for (let i = 0; i < 8; i++) { const z = cz0 + (i + 0.5) * (cz1 - cz0) / 8, h = ch - 2.5 * hash(i + 3) * (i > 3 ? 1 : 0.3); B.box(0.6, h, (cz1 - cz0) / 8 + 0.02, st2, cx0, CY + h / 2, z, 0.02); }
  for (let i = 0; i < 6; i++) { const z = cz0 + (i + 0.5) * (cz1 - cz0) / 6, h = ch * (0.45 + 0.4 * hash(i + 11)); B.box(0.6, h, (cz1 - cz0) / 6 + 0.02, st2, cx1, CY + h / 2, z, 0.02); }
  B.box(cx1 - cx0, ch, 0.6, st2, (cx0 + cx1) / 2, CY + ch / 2, cz0, 0.02); B.box(1.6, 3.2, 0.12, DARK, (cx0 + cx1) / 2, CY + 3.4, cz0 + 0.32, 0.02);
  for (const [z, r] of [[-7, 0.15], [-3.5, -0.4]] as const) B.box(cx1 - cx0 + 0.6, 0.25, 0.25, M("#3e2c20"), (cx0 + cx1) / 2, CY + ch - 0.3, z, 0.02, [0, 0, r]);
  g.add(B.done());
  // doors: the gate leaves (open at the arrival, shut after), the gallery doors, the guest-room door (opens inward)
  const wood = WOOD(), gateL = new THREE.Group(), gateR = new THREE.Group();
  for (const [gr, s] of [[gateL, -1], [gateR, 1]] as const) { const d = new Builder(); d.box(2, 5.8, 0.25, wood, -s * 1, 2.9, 0, 0.03); for (const y of [1.2, 3, 4.8]) d.box(2, 0.18, 0.34, IRON, -s * 1, y, 0, 0.01); gr.add(d.done()); gr.position.set(GATE[0] + s * 2, CY, GATE[2] + 1); g.add(gr); }
  { const d = new Builder(); for (const z of GALLERY.doors) { d.box(0.18, 2.4, 1.3, wood, GALLERY.x - 0.1, CY + 1.2, z, 0.02); d.box(0.08, 0.1, 0.1, M("#c9a040"), GALLERY.x - 0.24, CY + 1.15, z + 0.45, 0.01); } g.add(d.done()); }
  const roomDoor = new THREE.Group(); { const d = new Builder(); d.box(0.12, 2.3, 1.2, wood, 0, 1.15, 0.6, 0.02); roomDoor.add(d.done()); roomDoor.position.set(ROOM_DOOR[0] + 0.05, ROOM.y, ROOM_DOOR[2] - 0.6); g.add(roomDoor); }
  inkOutline(g, { width: 0.03, min: 1.2, max: 3.5 });
  return { g, gateL, gateR, roomDoor };
}

/** the guest room's things: the bed (and its sheets, torn into a rope), garlic over the bed, a cross on the door, a candle */
function buildRoom() {
  const g = new THREE.Group(), B = new Builder(), wood = WOOD();
  B.box(1.2, 0.45, 2.1, wood, BED[0], ROOM.y + 0.22, BED[2], 0.04); B.box(1.24, 1.1, 0.12, wood, BED[0], ROOM.y + 0.55, BED[2] + 1.06, 0.03);
  B.box(1.1, 0.18, 1.95, M("#e9e2d2"), BED[0], ROOM.y + 0.54, BED[2], 0.06); B.box(0.6, 0.14, 0.35, M("#f4efe4"), BED[0], ROOM.y + 0.68, BED[2] + 0.75, 0.06);
  B.box(1.4, 0.04, 1.6, M("#7a2a2a"), -1.4, ROOM.y + 0.02, 10.4, 0.01);                  // a red rug
  B.box(0.8, 0.6, 0.5, wood, -3.2, ROOM.y + 0.3, 12.6, 0.03);                             // a chest
  const things = B.done(); g.add(things); inkOutline(things, { width: 0.012, min: 1.2, max: 3 });
  // the garlic string over the bed and the cross on the door appear on sentence 5
  const garlic = new THREE.Group(), G = new Builder();
  for (let i = 0; i < 9; i++) { G.ball(0.035, M("#f1ece0"), BED[0] - 0.5 + i * 0.125, ROOM.y + 1.2 - 0.06 * Math.sin((i / 8) * PI), BED[2] + 1.08, [1, 1.2, 1]); }
  G.cyl(0.005, 1.1, M("#c9b080"), BED[0], ROOM.y + 1.24, BED[2] + 1.08, [0, 0, PI / 2], 4); garlic.add(G.done()); g.add(garlic);
  const cross = new THREE.Group(), C = new Builder(); C.box(0.05, 0.42, 0.06, M("#c9a040"), 0, 0, 0, 0.01); C.box(0.05, 0.06, 0.28, M("#c9a040"), 0, 0.09, 0, 0.01); cross.add(C.done()); g.add(cross);
  // the rope of knotted sheets: coiled by the window, then hanging from the window down the cliff (sentences 8 and 15)
  const rope = new THREE.Group(); g.add(rope);
  const R = new Builder(); for (let i = 0; i < 26; i++) R.box(0.16, 1.1, 0.05, M("#ece6d6"), 0, -0.55 - i * 1.15, 0, 0.02); for (let i = 0; i < 26; i++) R.ball(0.09, M("#e0d8c4"), 0, -i * 1.15, 0, [1, 0.8, 1]);
  const hang = R.done(); rope.add(hang);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 8, 16), M("#ece6d6")); coil.rotation.x = PI / 2; g.add(coil);
  // the candle and its light
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), M("#efe6cc")); candle.position.set(-3.2, ROOM.y + 0.71, 12.6); g.add(candle);
  const flame = halo("#ffc060", 0.35); flame.position.set(-3.2, ROOM.y + 0.88, 12.6); g.add(flame);
  const light = new THREE.PointLight("#ffb060", 2.5, 9, 1.6); light.position.set(-3.2, ROOM.y + 1.1, 12.6); g.add(light);
  const glowWin = halo("#ffb050", 2.2); glowWin.position.set(WINDOW[0], WINDOW[1], WINDOW[2] + 0.4); g.add(glowWin);
  return { g, garlic, cross, rope, hang, coil, light, glowWin };
}

/** the box of earth in the chapel */
function buildCoffin() {
  const g = new THREE.Group(), B = new Builder(), wood = paintedWood({ base: "#3e2a1c", width: 0.2, grain: 1, seed: 5 });
  B.box(2.3, 0.6, 0.12, wood, 0, 0.3, 0.42, 0.02); B.box(2.3, 0.6, 0.12, wood, 0, 0.3, -0.42, 0.02); B.box(0.12, 0.6, 0.96, wood, 1.1, 0.3, 0, 0.02); B.box(0.12, 0.6, 0.96, wood, -1.1, 0.3, 0, 0.02);
  B.box(2.2, 0.08, 0.84, M("#3b2e22"), 0, 0.42, 0, 0.02);
  for (let i = 0; i < 16; i++) B.ball(0.07 + 0.05 * hash(i), M("#2e241a"), -1 + 2 * hash(i + 5), 0.46, -0.35 + 0.7 * hash(i + 9), [1, 0.5, 1]);
  B.box(2.4, 0.08, 1.0, wood, 1.3, 0.04, -0.9, 0.02, [0, 0.4, 0]);                       // the lid, on the floor beside it
  g.add(B.done()); g.position.set(...COFFIN); inkOutline(g, { width: 0.015, min: 1.2, max: 3 }); return g;
}

/** a wolf: low body, long legs, a pointed head; glowing eyes at night (they stand and sway; the heads turn) */
function buildWolf(seed: number) {
  const g = new THREE.Group(), head = new THREE.Group(), fur = M(seed % 2 ? "#4b4a4e" : "#5a5550"), pale = M("#9a958c"), B = new Builder();
  B.ball(0.32, fur, 0, 0.78, 0, [1, 0.82, 1.9]); B.ball(0.26, pale, 0, 0.66, 0.15, [0.9, 0.6, 1.4]); B.ball(0.25, fur, 0, 0.86, 0.48, [1.05, 1.05, 1.0]);
  for (const [x, z] of [[-0.17, 0.42], [0.17, 0.42], [-0.17, -0.42], [0.17, -0.42]]) B.cyl(0.06, 0.62, fur, x, 0.31, z, [0, 0, 0], 8, 0.045);
  B.cyl(0.07, 0.6, fur, 0, 0.82, -0.78, [-1.0, 0, 0], 8, 0.03);
  g.add(B.done());
  const H = new Builder(); H.ball(0.18, fur, 0, 0, 0, [1, 0.95, 1.1]); H.cyl(0.075, 0.32, fur, 0, -0.03, 0.22, [PI / 2, 0, 0], 10, 0.05); H.ball(0.035, M("#111"), 0, -0.01, 0.38);
  for (const s of [-1, 1]) H.put(new THREE.ConeGeometry(0.06, 0.16, 5), fur, [s * 0.09, 0.17, -0.02], [0, 0, -s * 0.2]);
  head.add(H.done()); head.position.set(0, 1.02, 0.68); g.add(head);
  const eyes = [-1, 1].map((s) => { const e = halo("#ffd070", 0.09); e.position.set(s * 0.07, 0.04, 0.15); head.add(e); return e; });
  inkOutline(g, { width: 0.012, min: 1, max: 3 }); g.traverse((o) => { o.castShadow = true; });
  return { g, head, eyes };
}

export const mountSets = (root: THREE.Group) => {
  root.add(buildTerrain());
  const castle = buildCastle(), room = buildRoom(), coffin = buildCoffin(); root.add(castle.g, room.g, coffin);
  // rocks along the foot of the cliff and the banks; the bank ledge where the Count stops
  { const g = new THREE.Group(); for (let i = 0; i < 40; i++) { const x = -60 + i * 3 + 2 * hash(i), z = 31 + 2.4 * hash(i + 4); if (x > -9 && x < 8) continue; const _z = z, s = 0.6 + 1.6 * hash(i + 7), k = rock(i, [s * 1.4, s, s * 1.2]); k.position.set(x, groundH(x, z) + s * 0.3, z); g.add(k); }
    const ledge = rock(99, [3, 0.9, 2.4]); ledge.position.set(BANK[0], 0.3, BANK[2]); g.add(ledge); root.add(g); }
  // the road from the gate down the spur
  { const pts: V3[] = []; for (let z = -16; z > -120; z -= 4) pts.push([2 * Math.sin(z * 0.05), groundH(2 * Math.sin(z * 0.05), z) + 0.05, z]);
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]);
      const m = noInk(new THREE.Mesh(new THREE.PlaneGeometry(4, L + 0.2), new THREE.MeshStandardMaterial({ color: "#7c6a52", roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 })));
      m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.04, (a[2] + b[2]) / 2); m.lookAt(b[0], b[1] + 0.04, b[2]); m.rotateX(-PI / 2); root.add(m); } }
  // pines on the slopes (painted cards), never on the plateau, the road, the cliff or the river
  const V = new Vegetation(root); let k = 0;
  for (let i = 0; i < 1400 && k < 520; i++) { const a = hash(i) * 2 * PI, r = 30 + 330 * Math.sqrt(hash(i + 0.5)), x = Math.cos(a) * r, z = Math.sin(a) * r + 20, y = groundH(x, z);
    if (y < 3 || y > 125) continue; if (Math.abs(x) < 34 && z < 30 && z > -60) continue; if (Math.abs(x) < 8 && z < -15) continue;
    V.tree(hash(i + 3) < 0.6 ? "pine" : "fir", 30 + (i % 40), [x, y, z], 10 + 9 * hash(i + 9)); k++; }
  for (const [x, z, h] of [[-30, -26, 13], [-27, -34, 12], [26, -28, 12], [31, -38, 14], [-22, -46, 11], [20, -50, 12]] as const) V.tree("pine", 5 + h, [x, groundH(x, z), z], h);
  for (const [x, y, z, s, seed] of [[-400, 260, -700, 520, 3], [300, 300, -800, 600, 5], [600, 240, 200, 420, 8], [-600, 250, 400, 480, 11]] as const) V.cloud(seed, [x, y, z], s);
  // the wolves at the forest edge outside the gate
  const wolves = [[-4.5, -25, 0.3], [-1.5, -27.5, -0.1], [2.2, -26, 0.2], [5, -28, -0.3], [0.6, -30.5, 0.05]].map(([x, z, r], i) => { const w = buildWolf(i); w.g.position.set(x, groundH(x, z), z); w.g.rotation.y = PI + r; root.add(w.g); return w; });

  // the Count where no one can stand: head first down the wall (4), asleep in the box (9-10), climbing up the wall (12).
  // A toon in its own pose, turned over as a whole (the cast only stands on floors).
  const special = new THREE.Group(); special.scale.setScalar(D_SCALE); special.userData.vqSkip = true; root.add(special);
  let specialToon: THREE.Group | null = null;
  const pose = (o: { spread: number; f: number; face: object; hands?: number }): ToonPose => { const g = 0, hips: [number, number, number] = [0, 1.21, 0], sp = o.spread * 1.25, c = Math.sin(o.f * 0.35);
    return { hips, turn: g, head: { tilt: 0, dy: 0 }, footR: { p: [0.35 * sp, 0.03, -0.1 + 0.12 * c], heading: -0.6 }, footL: { p: [-0.35 * sp, 0.03, -0.1 - 0.12 * c], heading: 0.6 },
      kneePoleR: local([0, 0, 0], g, 1, 0.3, 1), kneePoleL: local([0, 0, 0], g, -1, 0.3, 1), handR: [0.75 * sp, 2.0 - 0.15 * c, 0.1], handL: [-0.75 * sp, 2.0 + 0.15 * c, 0.1],
      elbowPoleR: local([0, 0, 0], g, 1, -0.2, -0.3), elbowPoleL: local([0, 0, 0], g, -1, -0.2, -0.3), face: o.face, gripR: "open", gripL: "open" } as unknown as ToonPose; };
  /** the head lifted off the wall, face turned out (the lizard look) */
  const nodBack = (p: ToonPose): ToonPose => ({ ...p, nod: -1.0 });
  const countSpecial = (F: number) => {
    const s4 = wordOf(4, "Count") - 12, e4 = SENT[5] + 10, s9 = SENT[9] - 10, e10 = SENT[11] + 10, s12 = wordOf(12, "Count") - 10, e12 = SENT[15];
    if (F > s4 && F < e4) { const p = countOnWall(F); return { at: p, rot: [PI, 0, 0] as V3, flat: true, p: nodBack(pose({ spread: 1.2, f: F, face: { eyes: "O", lid: 0, pupil: 0.4, mouth: "teeth", mouthScale: 1.1, brows: { ang: -0.3, height: 0 } } })) }; }
    if (F > s9 && F < e10) { const open = F > wordOf(10, "open") - 2, k = open ? 1 : 0;
      return { at: [COFFIN[0] - 0.95, CY + 0.62, COFFIN[2]] as V3, rot: [-PI / 2, 0, 0] as V3, yaw: -PI / 2, p: pose({ spread: 0.15, f: 0, face: { eyes: "ref", lid: 0.3, blink: 1 - k, pupil: 0.45, mouth: "line", brows: { ang: -0.35 * k, height: 0 } } }) }; }
    if (F > s12 && F < e12) { const p = countOnWall(F); return { at: p, rot: [0, PI, 0] as V3, flat: true, p: pose({ spread: 1.1, f: F, face: { eyes: "O", lid: 0, pupil: 0.4, mouth: "teeth", mouthScale: 1.1, brows: { ang: -0.35, height: 0 } } }) }; }
    return null; };

  const gateShut = wordOf(1, "his") + 20, s5 = wordOf(5, "garlic") - 6, s8 = wordOf(8, "rope") - 30, s15 = wordOf(15, "rope") - 10;
  return { update: (F: number, night: number, cam: THREE.Camera) => {
    V.update(F, cam, { tint: "#" + new THREE.Color("#ffffff").lerp(new THREE.Color("#7a88c4"), night).getHexString(), wind: 0.8 });
    const t = F / 30;
    // the gate: open for the arrival, shut behind him
    const gk = 1 - sm((F - gateShut) / 30); castle.gateL.rotation.y = -1.3 * gk; castle.gateR.rotation.y = 1.3 * gk;
    // the guest-room door: shut and locked; it swings open when the Count comes to it (sentence 5)
    const dk = sm((F - wordOf(5, "stops") + 24) / 14) * (1 - sm((F - SENT[8] + 10) / 20)); castle.roomDoor.rotation.y = -1.2 * dk;   // it swings out into the corridor
    // garlic and the cross appear with sentence 5 (hung up in turn)
    room.garlic.visible = F > s5; room.garlic.scale.setScalar(0.5 + 0.5 * sm((F - s5) / 12));
    room.cross.visible = F > s5 + 12; room.cross.position.set(ROOM_DOOR[0] + 0.14 + 0.0 * dk, ROOM.y + 1.7, ROOM_DOOR[2] - 0.6 + 1.1 * Math.cos(1.2 * dk) * 0 + 0.0); room.cross.position.z = ROOM_DOOR[2] - 0.6 + 0.6 * Math.cos(dk * 1.2) + 0.0;
    room.cross.position.x = ROOM_DOOR[0] + 0.14 + 0.6 * Math.sin(dk * 1.2);
    // the sheets: torn and coiled by the window from sentence 8; hanging down the cliff from sentence 15
    room.coil.visible = F > s8 && F < s15; room.coil.position.set(WINDOW[0] + 0.6, ROOM.y + 0.1, 12.9);
    const drop = sm((F - s15) / 40); room.rope.visible = F > s15; room.rope.position.set(WINDOW[0], WINDOW[1] - 0.6, 14.35); room.hang.scale.y = Math.max(0.01, drop);
    // the candle and the lit window at night
    room.light.intensity = 2.5 * night; room.glowWin.visible = night > 0.3; room.glowWin.scale.setScalar(2.2 * night);
    // the wolves: sway, heads turn, eyes glow at night; they come with the first and last nights
    wolves.forEach((w, i) => { w.head.rotation.y = 0.35 * Math.sin(t * 0.6 + i * 1.7); w.head.rotation.x = -0.1 + 0.08 * Math.sin(t * 0.9 + i); for (const e of w.eyes) { e.visible = night > 0.5; e.scale.setScalar(0.09 + 0.02 * Math.sin(t * 3 + i)); }
      w.g.visible = F < SENT[2] || (F > SENT[12] - 30 && F < SENT[14]); });
    // the Count's special poses
    if (specialToon) { special.remove(specialToon); disposeToon(specialToon); specialToon = null; }
    const cs = countSpecial(F);
    if (cs) { const outer = new THREE.Group(), inner = buildToon(cs.p, { ...COUNT.style, night, ...((cs as { flat?: boolean }).flat ? { vampire: false } : {}) });   /* on the wall: no cape, so the spread limbs read */
      inner.rotation.set(...cs.rot); if ((cs as { flat?: boolean }).flat) inner.scale.set(1, 1, 0.5); outer.add(inner); outer.rotation.y = (cs as { yaw?: number }).yaw ?? 0;
      outer.position.set(cs.at[0] / D_SCALE, cs.at[1] / D_SCALE, cs.at[2] / D_SCALE); specialToon = outer; special.add(outer); }
    void ramp;
  } };
};
