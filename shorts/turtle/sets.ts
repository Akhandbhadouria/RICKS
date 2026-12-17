// turtle · THE SETS: one harbor world (kit/land.ts + kit/real): the colony's shore with a small pastel town and a pier, the far
// shore under forest, the British warship at anchor (a real Sculta model), the Turtle (a real Sculta model: two hull halves, a
// bow screw, a drill and a keg that move by the layout's clock), the harbor floor, and an underwater look when the camera dives.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { buildLand, treeBelt } from "../../kit/land";
import { rock, halo } from "../../kit/set_dressing";
import { gableHouse } from "../../kit/town/modern";
import { WALLS, ROOF, TRIM, satin } from "../../kit/town/palette";
import { realModel, forest, meadow, mud, naturalShore, rnd, reseed, type RealPart, type Wear } from "../../kit/real/real3d";
import BODY from "./models/turtle_body.json";
import SCREW from "./models/turtle_screw.json";
import KEG from "./models/turtle_keg.json";
import DRILL from "./models/turtle_drill.json";
import SHIP from "./models/ship.json";
import {
  MAINLAND, FARBANK, LAND, PIER, SHIP_AT, SEABED, ATTACK1, ATTACK2, turtleAt, shellsApart, cutAt, waterIn, screwAngle, drillOut, skid, kegAt, kegHang,
  boomAt, BOOM_F, fishAt, candle, foxfire, darkAt, tw, wordOf, SENT,
} from "./layout";

const PI = Math.PI;
const M = (c: string) => worldMat(c);
const sm = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };

const WEAR: Record<string, Wear> = {
  tarred_oak: { dust: 0.25, dustH: 0.9, chips: 0.0, mottle: 0.22 }, tarred_oak_cut: { dust: 0.25, dustH: 0.9, chips: 0.0, mottle: 0.22 },
  iron_band: { dust: 0.2, dustH: 0.8, chips: 0.0, mottle: 0.2 }, iron_band_cut: { dust: 0.2, dustH: 0.8, chips: 0.0, mottle: 0.2 },
  brass: { dust: 0.05, dustH: 0.5, chips: 0.0, mottle: 0.18 }, oak_light: { dust: 0.1, dustH: 0.5, chips: 0.0, mottle: 0.15 },
  lead: { dust: 0.3, dustH: 0.6, chips: 0.0, mottle: 0.15 }, keg_wood: { dust: 0.1, dustH: 0.4, chips: 0.0, mottle: 0.2 },
  hull_black: { dust: 0.5, dustH: 4.4, chips: 0.0, mottle: 0.15 }, hull_ochre: { dust: 0.25, dustH: 4.6, chips: 0.35, mottle: 0.18 },
  copper: { dust: 0.6, dustH: 4.2, chips: 0.0, mottle: 0.3 }, mast_wood: { dust: 0.0, dustH: 1, chips: 0, mottle: 0.15 },
  deck_wood: { dust: 0.0, dustH: 1, chips: 0, mottle: 0.18 }, sail_canvas: { dust: 0.0, dustH: 1, chips: 0, mottle: 0.12 },
  rope: { dust: 0, dustH: 1, chips: 0, mottle: 0.1 }, gun_iron: { dust: 0.1, dustH: 6, chips: 0, mottle: 0.1 }, port_black: { dust: 0, dustH: 1, chips: 0, mottle: 0 },
};
/** a realModel whose parts can be found by their Sculta material name */
const model = (parts: RealPart[], turn = 0) => { const g = realModel(parts, { turn, wear: WEAR }), inner = g.children[0];
  const by: Record<string, THREE.Mesh> = {}; parts.forEach((p, i) => (by[p.name] = inner.children[i] as THREE.Mesh)); return { g, by }; };

// ---------------- the Turtle ----------------
function buildTurtle() {
  const root = new THREE.Group(), body = model(BODY as RealPart[]); root.add(body.g);
  const near = [body.by.tarred_oak_cut, body.by.iron_band_cut];
  // the bow screw (axis x), the drill on the tower, the keg (its own group: it leaves the Turtle)
  const screw = model(SCREW as RealPart[]); screw.g.position.set(1.1, 1.25, 0); root.add(screw.g);
  const drill = model(DRILL as RealPart[]); drill.g.position.set(0.12, 2.2, 0); root.add(drill.g);
  // ballast water inside (a box under the floor that fills), the candle and the foxfire on the compass
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const water = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshStandardMaterial({ color: "#2f7fa8", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85, clippingPlanes: [clip], side: THREE.DoubleSide }));
  water.scale.set(0.97, 1.1, 0.74); water.position.set(0, 1.25, 0); water.userData.noInk = true; root.add(water);
  const candleG = new THREE.Group(); candleG.position.set(0.45, 1.32, -0.42);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 12), M("#f3ead2")); wax.position.y = 0.07; candleG.add(wax);
  const flame = halo("#ffc060", 0.32); flame.position.y = 0.2; candleG.add(flame);
  const cLight = new THREE.PointLight("#ffb050", 0, 3.5, 2); cLight.position.y = 0.2; candleG.add(cLight); root.add(candleG);
  const fox = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshBasicMaterial({ color: "#7dff8a", toneMapped: false }));
  fox.position.set(0.5, 1.45, 0.32); fox.rotation.y = -PI / 2; root.add(fox);
  const foxHalo = halo("#6dff7e", 0.5); foxHalo.position.copy(fox.position); root.add(foxHalo);
  const fLight = new THREE.PointLight("#6dff7e", 0, 3, 2); fLight.position.set(0.3, 1.5, 0.3); root.add(fLight);
  // inside light so the cutaway reads (a soft warm fill that dims in the dark beat)
  const inLight = new THREE.PointLight("#ffe2b8", 1.2, 3.2, 2); inLight.position.set(-0.4, 1.5, -0.6); root.add(inLight);
  return { root, near, clip, screw: screw.g, drill: drill.g, water, candleG, flame, cLight, fox, foxHalo, fLight, inLight };
}

// ---------------- the warship ----------------
function buildShip() {
  const s = model(SHIP as RealPart[]);
  for (const n of ["window_glow", "lantern"]) { const me = s.by[n]; if (!me) continue; const m = (me.material as THREE.MeshStandardMaterial).clone(); m.onBeforeCompile = () => {}; m.emissive = new THREE.Color("#ffb860"); m.emissiveIntensity = 0; me.material = m; }
  const lights: THREE.PointLight[] = [], halos: THREE.Sprite[] = [];
  for (const [x, y, z] of [[-24.2, 13.6, 0], [-24.2, 13.0, 3.5], [-24.2, 13.0, -3.5]] as const) {
    const l = new THREE.PointLight("#ffb860", 0, 26, 2); l.position.set(x, y, z); s.g.add(l); lights.push(l);
    const h = halo("#ffcf86", 3.2); h.position.set(x - 0.6, y, z); s.g.add(h); halos.push(h); }
  return { ...s, lights, halos };
}

// ---------------- the pier and the town ----------------
function buildPier() {
  const g = new THREE.Group(), B = new Builder(), wood = paintedWood({ base: "#a98a68", metres: 2, seed: 7 }), post = paintedWood({ base: "#7d6248", metres: 2, seed: 8 });
  for (let z = 0.5; z < PIER.z1; z += 0.34) B.box(PIER.w, 0.08, 0.3, wood, 0, PIER.y - 0.04, z, 0.01);
  for (let z = 0.5; z <= PIER.z1; z += 2.4) for (const x of [-PIER.w / 2 + 0.1, PIER.w / 2 - 0.1]) B.cyl(0.13, 7, post, x, PIER.y - 3.4, z, [0, 0, 0], 10);
  for (const z of [PIER.z1 - 0.6, PIER.z1 - 3.2]) B.cyl(0.11, 0.5, post, PIER.w / 2 - 0.2, PIER.y + 0.25, z, [0, 0, 0], 10);
  // barrels and a coil of rope on the pier
  for (const [x, z] of [[-0.9, 4], [-0.85, 4.75], [-0.9, 9.2]] as const) B.cyl(0.32, 0.8, paintedWood({ base: "#8a6a4a", metres: 1, seed: 9 }), x, PIER.y + 0.4, z, [0, 0, 0], 16);
  g.add(B.done()); inkOutline(g, { width: 0.02, min: 2, max: 6 }); return g;
}
function buildTown(root: THREE.Group) {
  const homes: [number, number, string, string, number][] = [[-16, -10, WALLS.butter ?? "#f2d98a", ROOF.terracotta, 0.2], [-7, -12, WALLS.sky ?? "#a9cfe6", ROOF.slate, -0.1], [9, -11, WALLS.mint ?? "#b9e2c8", ROOF.terracotta, 0.15],
    [18, -13, WALLS.cream ?? "#f4ead2", ROOF.slate, -0.2], [28, -10, WALLS.coral ?? "#f2b5a0", ROOF.slate, 0.1], [-26, -14, WALLS.cream ?? "#f4ead2", ROOF.terracotta, 0.05], [38, -14, WALLS.butter ?? "#f2d98a", ROOF.terracotta, -0.1]];
  homes.forEach(([x, z, wall, roof, ry], i) => { const h = gableHouse({ w: 6 + (i % 3), d: 5.5, wall, roof, seed: 3 + i }).group; h.position.set(x, LAND, z); h.rotation.y = ry; root.add(h); });
  // a white church with a steeple (the colony's skyline)
  const B = new Builder(), w = M("#f4efe4");
  B.box(6, 6, 9, w, 0, 3, 0, 0.03); B.box(2.6, 9, 2.6, w, 0, 4.5, 5.2, 0.02); B.cyl(0.05, 0.1, w, 0, 9, 5.2);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6, 8), satin(TRIM.navy)); sp.position.set(0, 12, 5.2); const ch = B.done(); ch.add(sp);
  ch.position.set(-38, LAND, -24); root.add(ch); inkOutline(ch, { width: 0.03, min: 2, max: 6 });
  // windows that glow at night
  const lit: THREE.Sprite[] = []; homes.forEach(([x, z]) => { const h = halo("#ffcf86", 2.2); h.position.set(x, LAND + 2.2, z + 2.9); root.add(h); lit.push(h); }); return lit;
}

// ---------------- under the water ----------------
const sandTex = () => { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!; g.fillStyle = "#9c8b68"; g.fillRect(0, 0, 512, 512);
  reseed(311); for (let i = 0; i < 900; i++) { const x = rnd() * 512, y = rnd() * 512, r = 4 + rnd() * 26; g.fillStyle = `rgba(${120 + rnd() * 60},${100 + rnd() * 50},${70 + rnd() * 40},0.25)`; g.beginPath(); g.ellipse(x, y, r, r * 0.6, rnd() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); return t; };
function buildFloor(root: THREE.Group) {
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(500, 400, 80, 60), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1 }));
  const pos = bed.geometry.attributes.position as THREE.BufferAttribute; reseed(5);
  for (let i = 0; i < pos.count; i++) pos.setZ(i, (rnd() - 0.5) * 0.9 + 0.8 * Math.sin(pos.getX(i) * 0.05) * Math.cos(pos.getY(i) * 0.07)); bed.geometry.computeVertexNormals();
  bed.rotation.x = -PI / 2; bed.position.set(40, SEABED, 120); bed.receiveShadow = true; bed.userData.noInk = true; root.add(bed);
  // rocks and weed on the bed (clear of the Turtle's paths)
  reseed(77); const weedM = new THREE.MeshStandardMaterial({ color: "#3f7d43", roughness: 0.8, side: THREE.DoubleSide }), weeds: THREE.Mesh[] = [];
  for (let i = 0; i < 120; i++) { const x = -30 + rnd() * 100, z = 4 + rnd() * 80; if (Math.abs(x + 3.5) < 4 && z < 30) continue;
    if (rnd() < 0.4) { const r = 0.4 + rnd() * 1.4, k = rock(i, [r * 1.4, r, r * 1.2], "#7d7466"); k.position.set(x, SEABED + r * 0.3, z); root.add(k); }
    else { const h = 1 + rnd() * 2.6, wd = new THREE.Mesh(new THREE.PlaneGeometry(0.25, h, 1, 6), weedM); wd.position.set(x, SEABED + h / 2, z); wd.rotation.y = rnd() * PI; wd.userData.noInk = true; wd.userData.sway = rnd() * 6; root.add(wd); weeds.push(wd); } }
  return weeds;
}
/** a small fish (a pebble body + tail), facing +x */
function buildFish(col = "#f2a03a") {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), m); b.scale.set(1.5, 1, 0.6); g.add(b);
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 3), m); t.rotation.z = PI / 2; t.position.x = -0.3; g.add(t);
  for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), M("#ffffff")); e.position.set(0.16, 0.05, s * 0.07); g.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M("#111111")); p.position.set(0.2, 0.05, s * 0.095); g.add(p); }
  inkOutline(g, { width: 0.012, min: 1, max: 3 }); return g;
}

export const mountSets = (root: THREE.Group) => {
  const scene = () => root.parent as THREE.Scene | null;
  // the colony's shore: grass, forest behind the town, a road along the front, the pier
  const keep = (x: number, z: number) => z < -30 || x < -60 || x > 70;
  const land = buildLand({ bounds: MAINLAND, height: LAND, shore: "+z", roads: [{ a: [-90, -4], b: [120, -4], w: 4 }, { a: [0, -4], b: [0, 0] }],
    hills: [[-60, -170, 120, 34, 60, "#6fa552"], [70, -190, 150, 44, 70, "#669d4e"], [180, -160, 110, 34, 60, "#72a754"], [-40, -70, 40, 6, 22, "#79ae58"], [60, -76, 46, 8, 22, "#74a955"]],
    trees: [...treeBelt([-140, -60], [190, -60], 16), ...forest([-150, 190], [-34, -110], 150, keep), ...forest([-12, 50], [-20, -30], 10, (x, z) => Math.abs(x + 38) > 6)],
    bushes: Array.from({ length: 40 }, (_, i): [number, number, number, number, boolean?] => [1 + (i % 5), -80 + ((i * 37) % 200), -6 - ((i * 13) % 22), 0.8 + (i % 3) * 0.3, i % 6 === 0]),
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, 900, 460, 8], [-400, 260, 1000, 520, 2]] });
  const far = buildLand({ bounds: FARBANK, height: 3, shore: "-z", hills: [[-60, 260, 130, 40, 60, "#6aa250"], [90, 280, 160, 50, 70, "#64994c"]],
    trees: [...forest([-190, 250], [160, 260], 170, () => true)], clouds: [] });
  root.add(land.g, far.g);
  meadow(land, [[0, -4, 7], [-16, -8, 5], [9, -9, 5], [28, -8, 5]]); meadow(far, []);
  reseed(41); naturalShore(land, root, 0, 1, (x) => Math.abs(x) < 3); naturalShore(far, root, FARBANK.z[0], -1);
  const pier = buildPier(); root.add(pier); const lit = buildTown(root); root.add(mud(0, -2, 6, 4, 0, LAND));
  const weeds = buildFloor(root);
  // the warship (keel at y −4.2): broadside to the pier
  const ship = buildShip(); ship.g.position.set(...SHIP_AT); root.add(ship.g);
  // the Turtle and its keg
  const T = buildTurtle(); T.root.rotation.y = -PI / 2; root.add(T.root);
  const keg = model(KEG as RealPart[]); root.add(keg.g);
  const fish = buildFish(); fish.scale.setScalar(1.8); root.add(fish);
  const keelLight = new THREE.PointLight("#bfe6ff", 0, 6, 1.5); root.add(keelLight);
  const school = Array.from({ length: 9 }, (_, i) => { const f = buildFish(i % 2 ? "#e6c35a" : "#8fb8d8"); f.scale.setScalar(0.7); root.add(f); return f; });
  // two oars sinking (s5: no oars)
  const oarM = M("#a98a68"), oars = [0, 1].map(() => { const o = new THREE.Group(), s = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), oarM), b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.03), oarM);
    b.position.y = -1.3; o.add(s, b); root.add(o); return o; });
  // bubbles off the Turtle under water, and the explosion's column of water and spray
  const bubM = new THREE.MeshStandardMaterial({ color: "#dff4ff", roughness: 0.1, transparent: true, opacity: 0.7 }), bubbles = Array.from({ length: 18 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), bubM); b.userData.noInk = true; root.add(b); return b; });
  const boomM = new THREE.MeshStandardMaterial({ color: "#f4fbff", roughness: 0.35, transparent: true, opacity: 0.95 }), column = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3.2, 1, 24, 1, true), boomM);
  column.userData.noInk = true; root.add(column);
  const spray = Array.from({ length: 40 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.5 + (i % 4) * 0.25, 10, 8), boomM); s.userData.noInk = true; s.userData.k = i; root.add(s); return s; });
  const flash = new THREE.PointLight("#ffd6a0", 0, 120, 1.5); root.add(flash);
  // the underwater look: a fog-coloured shell round the camera under the surface, and light shafts
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(45, 45, 60, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#2a7f9a", side: THREE.BackSide, fog: false, depthWrite: false }));
  shell.userData.noInk = true; shell.renderOrder = -1; root.add(shell);
  const shaftM = new THREE.MeshBasicMaterial({ color: "#bfefff", transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const shafts = Array.from({ length: 7 }, (_, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 14), shaftM); p.userData.noInk = true; p.userData.k = i; root.add(p); return p; });
  const moon = new THREE.DirectionalLight("#9fd0ff", 0); moon.position.set(-20, 40, -10); root.add(moon, moon.target); moon.target.position.set(10, -6, 40);
  const fogUnder = new THREE.Color(), fogDay = new THREE.Color("#3b8fae"), fogNight = new THREE.Color("#2a6a96");

  const update = (F: number, night: number, cam: THREE.Camera) => {
    land.update(F, night, cam); far.update(F, night, cam);
    const t = F / 30, sc = scene();
    // the Turtle
    const p = turtleAt(F); T.root.position.set(p[0], p[1], p[2]); T.root.rotation.z = p[1] > -3 ? 0.03 * Math.sin(F * 0.07) : 0.02 * Math.sin(F * 0.05);
    const apart = shellsApart(F), cut = cutAt(F);
    for (const m of T.near) { m.visible = cut < 0.99 || apart > 0.001; m.position.y = 3.4 * apart; m.position.z = 0.25 * apart + 1.6 * (apart > 0.001 ? 0 : cut); }
    T.screw.rotation.x = screwAngle(F); const d = drillOut(F), sk = skid(F);
    T.drill.position.set(0.12 + 0.04 * sk, 2.2 + 0.85 * d - 0.06 * Math.abs(sk), 0.04 * sk); T.drill.rotation.y = d > 0.05 ? F * 0.6 * (1 - kegHang(F) * 0.9) : 0;
    const w = waterIn(F); T.water.visible = w > 0.01 && cut > 0.01; T.clip.constant = p[1] + 0.08 + 0.28 * w;
    const c = candle(F); T.candleG.visible = c > 0.01; T.flame.scale.setScalar(0.32 * c * (1 + 0.08 * Math.sin(F * 1.3))); T.cLight.intensity = 2.2 * c;
    const fx = foxfire(F); T.fox.visible = fx > 0.01; T.foxHalo.visible = fx > 0.01; T.foxHalo.scale.setScalar(0.5 * fx + 0.02); T.fLight.intensity = 2.4 * fx;
    T.inLight.intensity = 1.2 * (1 - darkAt(F)) + 0.25;
    // the keg: on the Turtle's back, hung under the hull, adrift, gone in the blast
    const k = kegAt(F); keg.g.position.set(...k); keg.g.rotation.set(0, F * 0.01, F > BOOM_F - 40 ? 0.3 * Math.sin(F * 0.05) : 0); keg.g.visible = boomAt(F) === 0;
    // the fish at the porthole (s13) and a small school that drifts in the harbor
    const fp = fishAt(F), fa = wordOf(13, "fish") - 40; fish.visible = F > fa && F < SENT[14] + 10; { const kp = turtleAt(F); const on = F > wordOf(13, "gauge") && F < wordOf(13, "fish"); keelLight.intensity = on ? 6 : 0; keelLight.position.set(kp[0] - 2, kp[1] + 0.2, kp[2] + 1.5); } fish.position.set(...fp); fish.rotation.y = 0.15 * Math.sin(F * 0.3); fish.rotation.z = 0.1 * Math.sin(F * 0.2);
    school.forEach((f, i) => { const a = t * 0.18 + i * 0.7, cx = i < 5 ? -8 : 24, cz = i < 5 ? 18 : 56; f.position.set(cx + 6 * Math.cos(a), -5 - (i % 3) * 0.6 + 0.2 * Math.sin(t + i), cz + 4 * Math.sin(a)); f.rotation.y = -a; });
    oars.forEach((o, i) => { const s0 = SENT[5] - 20, k2 = Math.min(1, Math.max(0, (F - s0) / 90)); o.visible = F > s0 && F < SENT[6] + 40; o.position.set(-8.2 + i * 2.2, -0.6 - 4 * k2, 15 + i * 1.5); o.rotation.set(0.6 + 0.3 * i + 0.2 * Math.sin(F * 0.05 + i), i, 1.2 * k2 + 0.3 * i); });
    // bubbles rise off the hull while it's under
    const under = p[1] < -3; bubbles.forEach((b, i) => { const ph = ((F * 0.02 + i * 0.37) % 1); const o = tw(F, -0.2 + 0.5 * Math.sin(i * 2.1), 2.5, 0.3 * Math.cos(i * 1.7)); b.visible = under; b.position.set(o[0] + 0.2 * Math.sin(F * 0.1 + i), o[1] + ph * 3.5, o[2] - ph * 0.6); b.scale.setScalar(0.6 + ph); });
    // the explosion: a column of white water and spray, a flash; never before its word
    const bk = boomAt(F), kp = kegAt(BOOM_F - 1); column.visible = bk > 0 && bk < 1; spray.forEach((s) => (s.visible = column.visible));
    if (column.visible) { const h = 22 * Math.sin(Math.min(1, bk * 1.8) * PI / 2) * (1 - sm((bk - 0.55) / 0.45)) + 0.1; column.scale.set(1 + bk * 1.5, h, 1 + bk * 1.5); column.position.set(kp[0], h / 2 - 0.3, kp[2]); boomM.opacity = 0.95 * (1 - sm((bk - 0.6) / 0.4));
      spray.forEach((s) => { const i = s.userData.k as number, a = i * 2.4, r = (2 + (i % 7)) * bk * 1.4, up = 26 * bk * (0.4 + (i % 5) * 0.15) - 30 * bk * bk; s.position.set(kp[0] + Math.cos(a) * r, Math.max(0, up), kp[2] + Math.sin(a) * r); }); }
    flash.position.set(kp[0], 3, kp[2]); flash.intensity = bk > 0 ? 9000 * Math.max(0, 1 - bk * 3) : 0;
    // the warship: lanterns, stern windows and the town's windows glow at night; it rides the swell
    ship.g.rotation.z = 0.006 * Math.sin(t * 0.5); ship.g.rotation.x = 0.004 * Math.sin(t * 0.37);
    ship.lights.forEach((l) => (l.intensity = 900 * night)); ship.halos.forEach((h) => (h.material.opacity = night));
    for (const n of ["window_glow", "lantern"]) { const me = ship.by[n]; if (me) (me.material as THREE.MeshStandardMaterial).emissiveIntensity = 3 * night; }
    lit.forEach((h) => (h.material.opacity = night));
    weeds.forEach((wd) => (wd.rotation.z = 0.12 * Math.sin(t * 0.8 + (wd.userData.sway as number))));
    // under the surface: blue fog close in, the shell, light shafts
    const cy = cam.position.y, uw = cy < -0.05;
    shell.visible = uw; moon.intensity = uw ? 1.6 + 2.4 * night : 0; shafts.forEach((s) => (s.visible = uw));
    if (sc && sc.fog) { const fg = sc.fog as THREE.Fog; if (uw) { fogUnder.copy(fogDay).lerp(fogNight, night); fg.color.copy(fogUnder); fg.near = 1.5; fg.far = 34 - 8 * night; (shell.material as THREE.MeshBasicMaterial).color.copy(fogUnder); } }
    if (uw) { shell.position.set(cam.position.x, -30.1, cam.position.z);
      shafts.forEach((s) => { const i = s.userData.k as number, a = i * 0.9 + t * 0.05; s.position.set(cam.position.x + 9 * Math.cos(a), -6, cam.position.z + 9 * Math.sin(a) + 6); s.rotation.set(0, -a, 0.18); shaftM.opacity = 0.07 * (1 - 0.6 * night); }); }
  };
  return { update };
};
// keep ATTACK2 referenced for readers of this file: the second dive (s16) goes under the warship at ATTACK2
void ATTACK1; void ATTACK2;
