// kit/town · MODERN 2020s BUILDINGS in the bright palette (town/palette.ts), for stories set today.
// Every builder returns a THREE.Group with its origin at the middle of its footprint on the ground, front facing +z
// (front face at z = d/2), ink-outlined like the rest of the kit. What makes them read as 2020s (not 1950s, not 1850s):
//   - flat roofs with a thin parapet and metal coping, or a steep standing-seam gable with NO eaves (the "barn house")
//   - big glazing in SLIM charcoal frames (floor-to-ceiling, corner windows, ribbon windows), glass that mirrors the sky
//   - frameless glass balustrades, Juliet balconies, cantilevered upper volumes, recessed entrances
//   - light timber slat cladding as an accent next to smooth pastel render; tall pivot doors with a long bar handle
//   - solar panels, roof gardens, cube wall lights, concrete planters, house numbers, a slim downlight canopy
//   cubeHouse(o)  gableHouse(o)  townhouse(o)  flats(o)  shopfront(o)   streetKit(o) → road, pavements, trees, lamps, bench, car
import * as THREE from "three";
import { Builder } from "../builder";
import { inkOutline } from "../ink";
import { sign } from "../film/sign";
import { WALLS, TRIM, ROOF, wall, paint, glass as glassM, satin } from "./palette";

type V3 = [number, number, number];
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const MAT = new Map<string, THREE.Material>();
const m = (key: string, make: () => THREE.Material) => { let x = MAT.get(key); if (!x) { x = make(); MAT.set(key, x); } return x; };
const sat = (c: string) => m("s" + c, () => satin(c));
const FRAME = () => m("frame", () => new THREE.MeshStandardMaterial({ color: TRIM.charcoal, roughness: 0.4, metalness: 0.5, envMapIntensity: 1 }));
const GLASS = () => m("glass", () => glassM("#93bcd9"));
const RAIL = () => m("rail", () => new THREE.MeshStandardMaterial({ color: "#d8eef7", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.38, envMapIntensity: 1.6, depthWrite: false }));
const STEEL = () => m("steel", () => new THREE.MeshStandardMaterial({ color: "#c7cdd3", roughness: 0.35, metalness: 0.6 }));
const WOOD = () => m("wood", () => new THREE.MeshStandardMaterial({ color: "#e6c89a", roughness: 0.6 }));
const CONC = () => m("conc", () => new THREE.MeshStandardMaterial({ color: "#e4e1db", roughness: 0.9 }));
const LEAF = (k = 0) => m("leaf" + k, () => new THREE.MeshStandardMaterial({ color: ["#6cc070", "#86cf6e", "#58b37a"][k % 3], roughness: 0.85 }));
const WARM = () => m("warm", () => new THREE.MeshBasicMaterial({ color: "#fff1c9" }));
const SOLAR = () => m("solar", () => new THREE.MeshStandardMaterial({ color: "#2e4a78", roughness: 0.15, metalness: 0.5, envMapIntensity: 1.4 }));
const walls = (c: string, seed: number, w: number, h: number) => { const t = wall(c, seed, 4); t.repeat.set(Math.max(1, w / 3), Math.max(1, h / 3)); return paint(t); };

/** a window in a slim charcoal frame: one mullion if wide, a light aluminium sill; frameless (corner) if `bare` */
export function win(B: Builder, x: number, y: number, z: number, w: number, h: number, o: { bare?: boolean; transom?: boolean } = {}) {
  if (!o.bare) B.box(w + 0.1, h + 0.1, 0.07, FRAME(), x, y, z, 0.01);
  B.box(w, h, 0.05, GLASS(), x, y, z + 0.02, 0);
  if (w > 1.3) B.box(0.05, h, 0.09, FRAME(), x + (w > 2.2 ? -w / 6 : 0), y, z + 0.03, 0);
  if (w > 2.2) B.box(0.05, h, 0.09, FRAME(), x + w / 6, y, z + 0.03, 0);
  if (o.transom) B.box(w, 0.05, 0.09, FRAME(), x, y + h * 0.28, z + 0.03, 0);
  B.box(w + 0.16, 0.05, 0.18, STEEL(), x, y - h / 2 - 0.06, z + 0.06, 0.01);
}
/** a frameless glass balustrade with a slim top rail */
export function glassRail(B: Builder, x: number, y: number, z: number, w: number, ry = 0) {
  B.at([x, y, z], [0, ry, 0], 1, () => { B.box(w, 0.95, 0.03, RAIL(), 0, 0.5, 0, 0); B.box(w, 0.04, 0.06, STEEL(), 0, 0.99, 0, 0.01); });
}
/** vertical light-timber slats over a dark backing (an accent beside the door, on a cantilever) */
export function slats(B: Builder, x: number, y: number, z: number, w: number, h: number) {
  B.box(w, h, 0.04, FRAME(), x, y, z - 0.03, 0); const n = Math.max(3, Math.round(w / 0.11));
  for (let i = 0; i < n; i++) B.box(0.06, h, 0.06, WOOD(), x - w / 2 + (i + 0.5) * (w / n), y, z + 0.01, 0.005);
}
/** a concrete planter with a round shrub or tall grass */
export function planter(B: Builder, x: number, y: number, z: number, w = 0.9, seed = 1) {
  B.box(w, 0.5, 0.5, CONC(), x, y + 0.25, z, 0.03);
  for (let i = 0; i < Math.max(2, Math.round(w / 0.35)); i++) B.ball(0.26 + 0.05 * ((seed + i) % 3), LEAF(seed + i), x - w / 2 + 0.22 + i * 0.32, y + 0.62, z, [1, 0.9, 1]);
}
/** a cube wall light (warm face) */
export const lamp = (B: Builder, x: number, y: number, z: number) => { B.box(0.16, 0.22, 0.12, FRAME(), x, y, z + 0.06, 0.01); B.box(0.1, 0.03, 0.1, WARM(), x, y - 0.11, z + 0.08, 0); };
/** solar panels in rows on a flat roof */
export function solar(B: Builder, x: number, y: number, z: number, w: number, d: number) {
  const nx = Math.max(1, Math.floor(w / 1.2)), nz = Math.max(1, Math.floor(d / 1.6));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) B.at([x - w / 2 + (i + 0.5) * (w / nx), y + 0.35, z - d / 2 + (j + 0.5) * (d / nz)], [-0.45, 0, 0], 1, () => {
    B.box(1.05, 0.04, 1.3, SOLAR(), 0, 0, 0, 0); B.box(1.1, 0.03, 0.04, STEEL(), 0, 0.02, 0.66, 0); B.box(0.04, 0.3, 0.04, STEEL(), 0, -0.2, -0.5, 0); });
}
/** flat roof: parapet + metal coping */
function flatRoof(B: Builder, w: number, d: number, y: number, c: THREE.Material) {
  B.box(w + 0.06, 0.45, d + 0.06, c, 0, y + 0.22, 0, 0.02); B.box(w + 0.14, 0.06, d + 0.14, STEEL(), 0, y + 0.47, 0, 0.01);
}

export type Door = { group: THREE.Group; hinge: V3 };
/** a tall pivot door (2.4 m) with a long bar handle; returned separately so a story can open it */
function pivotDoor(color: string, w = 1.05, h = 2.4): THREE.Group {
  const g = new THREE.Group(), B = new Builder();
  B.box(w, h, 0.07, sat(color), w / 2, h / 2, 0, 0.015); B.box(0.04, h * 0.55, 0.05, STEEL(), w - 0.14, h * 0.5, 0.07, 0.01);
  B.box(0.04, 0.04, 0.06, STEEL(), w - 0.14, h * 0.25, 0.04, 0); B.box(0.04, 0.04, 0.06, STEEL(), w - 0.14, h * 0.75, 0.04, 0);
  g.add(B.done()); inkOutline(g, { width: 0.02, min: 2, max: 5 }); return g;
}

export type CubeOpts = { w: number; d: number; floors?: number; wall?: string; accent?: string; door?: string; seed?: number; number?: string; cantilever?: boolean; solar?: boolean };
/** the 2020s cube house: two volumes, the upper one cantilevered over a recessed entrance, a corner window, timber slats */
export function cubeHouse(o: CubeOpts) {
  const g = new THREE.Group(), B = new Builder(), fl = o.floors ?? 2, fh = 3.0, H = fl * fh, R = rnd((o.seed ?? 1) * 31 + 7);
  const wm = walls(o.wall ?? WALLS.white, o.seed ?? 1, o.w, H), acc = walls(o.accent ?? WALLS.blue, (o.seed ?? 1) + 5, o.w, fh), front = o.d / 2;
  // ground volume (recessed 0.9 m on the door side) and the upper volume, pushed forward over the entrance
  const cant = o.cantilever !== false ? 0.9 : 0;
  B.box(o.w, fh, o.d - cant, wm, 0, fh / 2, -cant / 2, 0.02);
  for (let k = 1; k < fl; k++) B.box(o.w + (k === 1 ? 0.3 : 0), fh, o.d + (k === 1 ? 0.2 : 0), k === 1 ? acc : wm, 0, k * fh + fh / 2, k === 1 ? 0.1 : 0, 0.02);
  flatRoof(B, o.w + 0.3, o.d + 0.2, H, sat(TRIM.white));
  const fz = front - cant + 0.005, uz = front + 0.2 + 0.005;
  // ground floor: a big sliding glass wall on one side, slats + the door on the other
  win(B, o.w * 0.18, 1.35, fz, o.w * 0.5, 2.3, { transom: false });
  slats(B, -o.w / 2 + 0.55, 1.5, fz + 0.02, 0.9, 2.9);
  lamp(B, -o.w / 2 + 2.55, 2.0, fz); B.box(0.36, 0.2, 0.02, sat(TRIM.charcoal), -o.w / 2 + 2.55, 2.45, fz + 0.03, 0);
  // upper floors: a long picture window that wraps the corner (frameless corner)
  for (let k = 1; k < fl; k++) { const y = k * fh + 1.5, z = k === 1 ? uz : front + 0.005;
    win(B, -o.w * 0.12, y, z, o.w * 0.55, 1.6); win(B, o.w / 2 - 0.65, y, z, 1.2, 1.6, { bare: true });
    B.at([o.w / 2 + (k === 1 ? 0.15 : 0) + 0.005, y, (k === 1 ? 0.1 : 0) + o.d / 2 - 0.85], [0, Math.PI / 2, 0], 1, () => B.box(1.6, 1.6, 0.05, GLASS(), 0, 0, 0, 0)); }
  // a soffit downlight canopy over the entrance (the cantilever's underside)
  if (cant) { B.box(o.w, 0.08, cant, sat(TRIM.white), 0, fh - 0.04, front - cant / 2, 0); for (const x of [-o.w / 4, o.w / 4]) B.box(0.14, 0.02, 0.14, WARM(), x, fh - 0.09, front - cant / 2, 0); }
  planter(B, o.w * 0.18, 0, front + 0.6, 1.6, o.seed ?? 1);
  if (o.solar) solar(B, 0, H + 0.1, -0.4, o.w * 0.7, o.d * 0.6);
  g.add(B.done());
  const door = pivotDoor(o.door ?? TRIM.teal); door.position.set(-o.w / 2 + 1.1, 0, fz + 0.02); g.add(door);
  if (o.number) { const n = sign(o.number, 0.42, 0.42, TRIM.white, TRIM.charcoal); n.position.set(-o.w / 2 + 2.55, 2.75, fz + 0.04); g.add(n); }
  void R; inkOutline(g, { width: 0.03, min: 2, max: 6 });
  return { group: g, door, doorAt: [-o.w / 2 + 1.1 + 0.52, 0, fz + 0.06] as V3, front: fz };
}

export type GableOpts = { w: number; d: number; wall?: string; roof?: string; door?: string; seed?: number };
/** the modern barn house: steep standing-seam roof with no eaves, a full-height glazed gable end, a timber-clad porch box */
export function gableHouse(o: GableOpts) {
  const g = new THREE.Group(), B = new Builder(), h = 3.4, pitch = 0.78, half = o.w / 2, rise = Math.tan(pitch) * half, wm = walls(o.wall ?? WALLS.yellow, o.seed ?? 2, o.w, h);
  B.box(o.w, h, o.d, wm, 0, h / 2, 0, 0.02);
  // the gable triangle (front and back) as an extruded shape
  const tri = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rise)]);
  const tg = new THREE.ExtrudeGeometry(tri, { depth: o.d, bevelEnabled: false }); tg.translate(0, 0, -o.d / 2); B.put(tg, wm, [0, h, 0]);
  // standing-seam roof: two slabs + seams
  const sl = Math.hypot(half, rise) + 0.12, rm = m("roof" + (o.roof ?? ROOF.zinc), () => new THREE.MeshStandardMaterial({ color: o.roof ?? ROOF.zinc, roughness: 0.35, metalness: 0.45, envMapIntensity: 1.2 }));
  for (const s of [-1, 1]) B.at([s * half / 2, h + rise / 2 + 0.06, 0], [0, 0, -s * pitch], 1, () => { B.box(sl, 0.1, o.d + 0.1, rm, 0, 0, 0, 0.01);
    for (let i = 0; i < Math.floor(o.d / 0.45); i++) B.box(sl, 0.05, 0.035, rm, 0, 0.07, -o.d / 2 + 0.25 + i * 0.45, 0); });
  // the glazed gable: a tall window under the ridge, plus a wide ground-floor window
  const z = o.d / 2 + 0.005;
  win(B, 0, h + rise * 0.32, z, o.w * 0.32, rise * 0.5, {}); win(B, o.w * 0.18, 1.5, z, o.w * 0.42, 2.0, { transom: true });
  B.box(o.w * 0.42 + 0.3, 0.08, 0.7, sat(TRIM.charcoal), o.w * 0.18, 2.65, z + 0.35, 0.01);
  // a timber porch box around the door
  slats(B, -o.w * 0.28, 1.3, z + 0.12, 1.6, 2.6); B.box(1.9, 0.12, 1.1, sat(TRIM.white), -o.w * 0.28, 2.72, z + 0.55, 0.01);
  planter(B, o.w * 0.3, 0, z + 0.55, 1.2, (o.seed ?? 2) + 1);
  g.add(B.done());
  const door = pivotDoor(o.door ?? TRIM.navy, 1.0, 2.3); door.position.set(-o.w * 0.28 - 0.5, 0, z + 0.2); g.add(door);
  inkOutline(g, { width: 0.03, min: 2, max: 6 });
  return { group: g, door };
}

export type TownOpts = { w: number; d: number; floors?: number; wall?: string; band?: string; awning?: string; shop?: string; seed?: number; garden?: boolean; solar?: boolean };
/** a narrow townhouse: tall windows with Juliet glass balconies, a shop with a full glass front and a fabric awning, a roof garden */
export function townhouse(o: TownOpts) {
  const g = new THREE.Group(), B = new Builder(), fl = o.floors ?? 4, fh = 2.9, H = fl * fh, z = o.d / 2 + 0.005, wm = walls(o.wall ?? WALLS.mint, o.seed ?? 3, o.w, H);
  B.box(o.w, H, o.d, wm, 0, H / 2, 0, 0.02);
  // ground floor: a pale band, the glass shopfront and its door
  B.box(o.w + 0.04, fh, o.d + 0.04, walls(o.band ?? WALLS.white, (o.seed ?? 3) + 2, o.w, fh), 0, fh / 2, 0, 0.02);
  win(B, 0.35, 1.4, z + 0.02, o.w - 1.7, 2.3, { transom: true }); B.box(0.95, 2.3, 0.07, GLASS(), -o.w / 2 + 0.7, 1.2, z + 0.03, 0); B.box(1.0, 2.35, 0.05, FRAME(), -o.w / 2 + 0.7, 1.2, z + 0.01, 0);
  if (o.awning) { const aw = sat(o.awning); B.at([0, fh - 0.2, z + 0.55], [0.32, 0, 0], 1, () => { B.box(o.w - 0.3, 0.05, 1.2, aw, 0, 0, 0, 0); }); B.box(o.w - 0.3, 0.22, 0.04, aw, 0, fh - 0.5, z + 1.13, 0); }
  if (o.shop) { const s = sign(o.shop, Math.min(o.w - 1, 3.2), 0.45, TRIM.white, TRIM.charcoal); s.position.set(0, fh - 0.05, z + 0.04); g.add(s); }
  // upper floors: two tall windows each with a Juliet glass rail, a slim floor band
  for (let k = 1; k < fl; k++) { const y = k * fh + 1.35;
    B.box(o.w + 0.08, 0.12, o.d + 0.08, sat(TRIM.white), 0, k * fh, 0, 0.01);
    for (const sx of [-1, 1]) { win(B, sx * o.w * 0.22, y, z, Math.min(1.1, o.w * 0.3), 2.1); glassRail(B, sx * o.w * 0.22, y - 1.05, z + 0.12, Math.min(1.2, o.w * 0.32)); } }
  flatRoof(B, o.w, o.d, H, sat(TRIM.white));
  if (o.garden) for (let i = 0; i < 3; i++) planter(B, -o.w / 2 + 0.8 + i * (o.w - 1.6) / 2, H + 0.05, o.d / 2 - 0.7, 0.9, (o.seed ?? 3) + i);
  if (o.solar) solar(B, 0, H + 0.1, -0.6, o.w * 0.8, o.d * 0.5);
  g.add(B.done()); inkOutline(g, { width: 0.03, min: 2, max: 6 });
  return { group: g };
}

export type FlatsOpts = { w: number; d: number; floors?: number; wall?: string; infill?: string; seed?: number; solar?: boolean };
/** a 4-6 storey apartment block: white floor slabs that project, ribbon windows, recessed balconies with glass rails and plants */
export function flats(o: FlatsOpts) {
  const g = new THREE.Group(), B = new Builder(), fl = o.floors ?? 5, fh = 3.0, H = fl * fh, z = o.d / 2 + 0.005, R = rnd((o.seed ?? 4) * 13 + 1);
  const wm = walls(o.wall ?? WALLS.peach, o.seed ?? 4, o.w, H), inf = walls(o.infill ?? WALLS.cream, (o.seed ?? 4) + 9, o.w, fh);
  B.box(o.w, H, o.d - 1.4, wm, 0, H / 2, -0.7, 0.02);
  for (let k = 0; k <= fl; k++) B.box(o.w + 0.2, 0.22, o.d + 0.2, sat(TRIM.white), 0, k * fh, 0.1, 0.02);   // projecting slabs
  for (let k = 0; k < fl; k++) { const y = k * fh + 1.45, bz = z - 1.4;
    // a coloured infill bay and a recessed balcony per floor (alternating sides)
    const side = k % 2 ? 1 : -1;
    B.box(o.w * 0.42, fh - 0.22, 1.4, inf, side * o.w * 0.29, k * fh + fh / 2, z - 0.7, 0.01);
    win(B, side * o.w * 0.29, y, z + 0.01, o.w * 0.3, 1.5);
    win(B, -side * o.w * 0.22, y, bz, o.w * 0.4, 2.3, { transom: false });
    if (k > 0) { glassRail(B, -side * o.w * 0.22, k * fh + 0.1, z - 0.05, o.w * 0.54); if (R() < 0.7) planter(B, -side * o.w * 0.22 + (R() - 0.5) * o.w * 0.3, k * fh + 0.11, z - 0.6, 0.7, k); }
  }
  flatRoof(B, o.w, o.d, H, sat(TRIM.white));
  if (o.solar) solar(B, 0, H + 0.1, -0.5, o.w * 0.8, o.d * 0.6);
  g.add(B.done()); inkOutline(g, { width: 0.03, min: 2, max: 6 });
  return { group: g };
}

/** the street in front of a row of fronts at z = 0: pavement, kerb, road with markings, the far pavement; trees in round
 *  planters, slim lamp posts, a bench, a bike rack and a small rounded electric car. x0..x1 along the street. */
export function streetKit(o: { x0: number; x1: number; y: number; walk?: number; road?: number; seed?: number; car?: [number, string] }) {
  const g = new THREE.Group(), B = new Builder(), W = o.x1 - o.x0, cx = (o.x0 + o.x1) / 2, walk = o.walk ?? 3.4, road = o.road ?? 7, y = o.y;
  const pave = m("pave", () => { const c = document.createElement("canvas"); c.width = c.height = 256; const q = c.getContext("2d")!; q.fillStyle = "#cfcbc4"; q.fillRect(0, 0, 256, 256);
    q.strokeStyle = "#b9b4ab"; q.lineWidth = 3; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64, 256); q.stroke(); q.beginPath(); q.moveTo(0, i * 64); q.lineTo(256, i * 64); q.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / 2.4, walk / 2.4); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }); });
  const asph = m("asph", () => new THREE.MeshStandardMaterial({ color: "#a7afb8", roughness: 0.9 })), white = sat("#fbfbf8");
  B.box(W, 0.16, walk, pave, cx, y + 0.08, walk / 2, 0); B.box(W, 0.18, 0.22, CONC(), cx, y + 0.09, walk + 0.11, 0.02);
  B.box(W, 0.04, road, asph, cx, y + 0.02, walk + 0.22 + road / 2, 0);
  for (let x = o.x0 + 1; x < o.x1 - 2; x += 4) B.box(2, 0.01, 0.14, white, x + 1, y + 0.045, walk + 0.22 + road / 2, 0);
  for (let i = 0; i < 7; i++) B.box(0.5, 0.01, 2.6, white, cx + 6 + i * 0.9, y + 0.045, walk + 0.22 + road / 2, 0);   // a zebra crossing
  B.box(W, 0.18, 0.22, CONC(), cx, y + 0.09, walk + road + 0.33, 0.02); B.box(W, 0.16, walk, pave, cx, y + 0.08, walk + road + 0.44 + walk / 2, 0);
  const R = rnd((o.seed ?? 5) * 7 + 3);
  for (let x = o.x0 + 4; x < o.x1 - 2; x += 9) {   // trees in round planters on the kerb side, lamps between
    B.cyl(0.55, 0.45, CONC(), x, y + 0.38, walk - 0.7, [0, 0, 0], 18); B.cyl(0.08, 2.0, m("trunk", () => new THREE.MeshStandardMaterial({ color: "#8d7a68", roughness: 0.9 })), x, y + 1.4, walk - 0.7);
    for (let i = 0; i < 4; i++) B.ball(0.75 + 0.2 * R(), LEAF(i), x + (R() - 0.5) * 0.7, y + 2.7 + 0.45 * R(), walk - 0.7 + (R() - 0.5) * 0.6, [1, 0.85, 1]);
    const lx = x + 4.5; B.cyl(0.05, 4.2, FRAME(), lx, y + 2.2, walk - 0.3, [0, 0, 0], 10); B.box(0.9, 0.08, 0.16, FRAME(), lx - 0.35, y + 4.3, walk - 0.3, 0.02); B.box(0.6, 0.03, 0.12, WARM(), lx - 0.45, y + 4.25, walk - 0.3, 0); }
  // a bench and a bike rack on the pavement
  const bx = cx - 7; B.box(1.8, 0.07, 0.45, WOOD(), bx, y + 0.62, walk - 1.4, 0.01); B.box(1.8, 0.4, 0.06, WOOD(), bx, y + 0.9, walk - 1.15, 0.01);
  for (const sx of [-0.75, 0.75]) B.box(0.06, 0.6, 0.45, FRAME(), bx + sx, y + 0.3, walk - 1.35, 0.01);
  for (let i = 0; i < 3; i++) B.put(new THREE.TorusGeometry(0.4, 0.03, 6, 16, Math.PI), STEEL(), [cx + 9 + i * 0.7, y + 0.16, walk - 1.2], [0, Math.PI / 2, 0]);
  g.add(B.done());
  if (o.car) { const car = new THREE.Group(), C = new Builder(), body = sat(o.car[1]);
    C.box(3.8, 0.75, 1.75, body, 0, 0.65, 0, 0.3); C.box(2.2, 0.62, 1.6, body, -0.2, 1.25, 0, 0.28); C.box(2.0, 0.5, 1.62, GLASS(), -0.2, 1.27, 0, 0.2);
    for (const [x, z] of [[1.25, 0.8], [-1.25, 0.8], [1.25, -0.8], [-1.25, -0.8]]) { C.cyl(0.34, 0.24, sat(TRIM.charcoal), x, 0.34, z, [Math.PI / 2, 0, 0], 18); C.cyl(0.18, 0.26, STEEL(), x, 0.34, z, [Math.PI / 2, 0, 0], 12); }
    C.box(0.1, 0.12, 1.3, WARM(), 1.88, 0.8, 0, 0.03); car.add(C.done()); car.position.set(o.car[0], y + 0.04, walk + 0.22 + 1.4); inkOutline(car, { width: 0.025, min: 2, max: 5 }); g.add(car); }
  inkOutline(g, { width: 0.025, min: 2, max: 6 });
  return g;
}
