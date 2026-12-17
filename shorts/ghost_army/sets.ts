// ghost_army · THE SETS: every place of the story on ONE world (two banks of a river, kit/land.ts), all visible at once — the
// camera flies between them, so nothing pops in or out. Everything that moves is a pure function of F (layout.ts clock).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedMetal, paintedWood } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand, treeBelt } from "../../kit/land";
import { realVehicle, NOISE } from "./realvehicles";
import { scatterDressing, rock, halo } from "../../kit/set_dressing";
import { townhouse } from "../../kit/town/modern";
import { WALLS, TRIM, satin } from "../../kit/town/palette";
import {
  LAND, MAINLAND, FARBANK, PLACES, TANK, PARK, PUMP_AT, DOZER_TANK, LIFT_TANK, JEEP_AT, FARMERS_AT, OBSERVER_AT, TRUCK_AT, TENT_AT, CAFE_AT, PLAYER_AT,
  inflateAt, LIFT_H, dozerAt, dozerK, DOZER, soundOn, planeAt, flashAt, gunAt, liftK, realAt, wordOf, type V3,
} from "./layout";

const PI = Math.PI, L = LAND;
const M = (c: string) => worldMat(c);
const place = <T extends THREE.Object3D>(g: T, p: readonly number[]) => { g.position.set(p[0], p[1], p[2]); return g; };
const ink = <T extends THREE.Object3D>(g: T, w = 0.025) => { inkOutline(g, { width: w, min: 2, max: 6 }); return g; };

// ---------------- materials ----------------
/** inflated rubber: olive, a soft satin sheen (it is a balloon, it should look a little shiny next to the real steel) */
const RUB = new THREE.MeshStandardMaterial({ color: "#76884a", roughness: 0.4, metalness: 0, envMapIntensity: 1.0 });
const RUB_D = new THREE.MeshStandardMaterial({ color: "#56653a", roughness: 0.45, metalness: 0, envMapIntensity: 0.8 });
const STEEL = paintedMetal("#5d6a3e", { rough: 0.62, metal: 0.25 }), STEEL_D = paintedMetal("#3f4730", { rough: 0.7, metal: 0.2 });
const GREY = paintedMetal("#7f8894", { rough: 0.6, metal: 0.3 }), GREY_D = paintedMetal("#4c535d", { rough: 0.7, metal: 0.2 });
const TYRE = M("#26282c"), CANVAS = M("#a99a6c"), CANVAS_D = M("#8d7f55"), WOOD = paintedWood({ base: "#b98a58", seed: 4 });

/** a white star in a ring (US markings), as a decal texture */
const starTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.strokeStyle = "#f4f1e6"; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 108, 0, PI * 2); g.stroke();
  g.fillStyle = "#f4f1e6"; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 38 : 96, a = -PI / 2 + (i * PI) / 5; g.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); } g.closePath(); g.fill();
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const star = (size: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: starTex(), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.userData.noInk = true; return m; };

// ---------------- the tank (front +z); rubber: round and soft · real: hard steel edges ----------------
function buildTank(real = false) {
  const g = new THREE.Group(), B = new Builder(), A = real ? STEEL : RUB, D = real ? STEEL_D : RUB_D, rr = real ? 0.08 : 0.42;
  B.box(2.9, 1.0, 5.4, A, 0, 0.95, 0, rr);                                                   // hull
  B.box(2.5, 0.5, 1.6, A, 0, 1.5, 1.7, real ? 0.06 : 0.25, [-0.35, 0, 0]);                  // sloped glacis
  for (const sx of [-1, 1]) { B.box(0.72, 1.05, 6.0, D, sx * 1.55, 0.6, 0, real ? 0.1 : 0.48);   // tread pods
    for (let i = 0; i < 5; i++) B.cyl(0.36, 0.2, real ? STEEL : RUB, sx * 1.93, 0.48, -2.1 + i * 1.05, [0, 0, PI / 2], 18); }   // road wheels
  B.ball(1.05, A, 0, 1.72, -0.5, [1, 0.58, 1.18]);                                            // turret
  B.cyl(0.32, 0.16, D, 0.25, 2.33, -0.8, [0, 0, 0], 14);                                      // hatch
  B.cyl(real ? 0.1 : 0.15, 2.9, A, 0, 1.78, 2.2, [PI / 2, 0, 0], 14);                        // barrel
  B.ball(real ? 0.15 : 0.22, D, 0, 1.78, 3.65);                                                // muzzle
  g.add(B.done());
  for (const sx of [-1, 1]) { const s = star(1.05); s.position.set(sx * 1.47, 1.05, -0.4); s.rotation.y = sx * PI / 2; g.add(s); }
  const top = star(0.9); top.rotation.x = -PI / 2; top.position.set(0, 2.36, -0.25); g.add(top);
  return ink(g, 0.03);
}

/** the hand pump with its hose into the hero's tank */
function buildPump(tank: V3) {
  const g = new THREE.Group(), B = new Builder(), red = satin("#c9473a"), ring = satin(TRIM.white);
  B.cyl(0.25, 0.06, M("#3b3f46"), 0, 0.03, 0, [0, 0, 0], 16); B.cyl(0.09, 0.8, red, 0, 0.45, 0, [0, 0, 0], 14); B.cyl(0.1, 0.05, ring, 0, 0.84, 0, [0, 0, 0], 14);
  g.add(B.done());
  const rod = new Builder(); rod.cyl(0.02, 0.5, M("#c9ccd2"), 0, 0.0, 0); rod.box(0.5, 0.06, 0.06, M("#33363d"), 0, 0.25, 0, 0.02);
  const handle = rod.done(); handle.position.y = 0.9; g.add(handle);
  const a = new THREE.Vector3(0, 0.1, 0), b = new THREE.Vector3(tank[0] - PUMP_AT[0] + 1.05, 0.55, tank[2] - PUMP_AT[2] + 1.6);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, new THREE.Vector3(-0.2, 0.05, 0.15), new THREE.Vector3((a.x + b.x) / 2, 0.06, (a.z + b.z) / 2 + 0.2), b]), 30, 0.035, 8), M("#2d2f33"));
  hose.castShadow = true; g.add(hose);
  return { g: ink(g, 0.012), handle };
}

/** the bulldozer (front +z): yellow, a blade, a canopy over the seat */
function buildDozer() {
  const g = new THREE.Group(), B = new Builder(), Y = satin("#e2ad2c"), YD = satin("#b88a1c"), K = M("#2a2c30");
  for (const sx of [-1, 1]) { B.box(0.6, 0.75, 3.1, K, sx * 1.0, 0.38, 0, 0.18); for (let i = 0; i < 4; i++) B.cyl(0.24, 0.62, M("#4a4d52"), sx * 1.0, 0.33, -1.1 + i * 0.73, [0, 0, PI / 2], 12); }
  B.box(1.5, 0.9, 2.4, Y, 0, 1.15, 0.1, 0.08); B.box(1.3, 0.12, 1.9, YD, 0, 1.64, 0.3, 0.04);          // engine body, hood
  B.box(1.7, 0.12, 1.1, Y, 0, 0.92, -1.25, 0.04);                                                        // seat deck (y 0.98)
  B.box(0.55, 0.35, 0.45, K, 0, 1.15, -1.25, 0.06);                                                      // seat
  for (const [x, z] of [[-0.8, -0.75], [0.8, -0.75], [-0.8, -1.75], [0.8, -1.75]]) B.box(0.07, 1.55, 0.07, K, x, 1.75, z, 0.01);
  B.box(1.8, 0.08, 1.2, Y, 0, 2.55, -1.25, 0.03);                                                        // canopy
  B.cyl(0.07, 0.8, K, 0.45, 2.0, 0.9, [0, 0, 0], 10);                                                    // exhaust
  B.box(2.7, 0.95, 0.16, M("#c9ccd2"), 0, 0.55, 1.95, 0.04, [-0.12, 0, 0]);                             // blade
  for (const sx of [-1, 1]) B.box(0.12, 0.12, 1.2, YD, sx * 0.95, 0.75, 1.3, 0.02, [0.25, 0, 0]);
  g.add(B.done());
  return ink(g, 0.02);
}
/** the fake tracks: two mud ribbons along the dozer's loop, revealed behind it (drawRange) */
function buildTrackMarks() {
  const N = 120, mats = new THREE.MeshStandardMaterial({ color: "#6e5338", roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, transparent: true, opacity: 0.92 });
  const geo = (off: number) => { const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) { const a = DOZER.a0 + (DOZER.sweep * i) / N, c = DOZER_TANK;
      for (const w of [-0.32, 0.32]) { const r = DOZER.r + off + w; pos.push(c[0] + Math.cos(a) * r, L + 0.03, c[2] + Math.sin(a) * r); } }
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const ms = [-1.0, 1.0].map((o) => { const m = new THREE.Mesh(geo(o), mats); m.receiveShadow = true; m.userData.noInk = true; return m; });
  const g = new THREE.Group(); ms.forEach((m) => g.add(m));
  return { g, set: (k: number) => ms.forEach((m) => m.geometry.setDrawRange(0, Math.floor(N * Math.max(0, Math.min(1, k))) * 6)) };
}

/** the sound truck (cab at +x), three big speaker horns on the bed facing the river (+z), and the record player stand */
function buildTruck() {
  const g = new THREE.Group();
  // the record player on its stand (world: PLAYER_AT)
  const P = new Builder(); P.box(0.9, 0.06, 0.6, WOOD, 0, 0.92, 0, 0.02); for (const [x, z] of [[-0.38, -0.25], [0.38, -0.25], [-0.38, 0.25], [0.38, 0.25]]) P.box(0.05, 0.9, 0.05, WOOD, x, 0.45, z, 0.01);
  P.box(0.6, 0.16, 0.5, satin("#7a3a2a"), 0, 1.03, 0, 0.03);
  const stand = P.done(); stand.position.set(PLAYER_AT[0] - TRUCK_AT[0], 0, PLAYER_AT[2] - TRUCK_AT[2]); g.add(stand);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 32), M("#141416")); disc.position.set(PLAYER_AT[0] - TRUCK_AT[0], 1.12, PLAYER_AT[2] - TRUCK_AT[2]); g.add(disc);
  return { g, disc };
}
/** the sound: flat rings that grow from the horns across the river (from above they read as waves of sound) */
function buildRings() {
  const g = new THREE.Group(), rings = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 128), new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    m.rotation.x = -PI / 2; m.userData.noInk = true; g.add(m); return m; });
  g.position.set(TRUCK_AT[0] - 1.3, L + 2.9, TRUCK_AT[2] + 0.9);
  const set = (F: number, on: number) => rings.forEach((m, i) => { const ph = ((F / 50 + i / rings.length) % 1), r = 0.9 + 70 * ph * ph;
    m.scale.setScalar(r); (m.material as THREE.MeshBasicMaterial).opacity = on * 0.75 * (1 - ph) * Math.min(1, ph * 8); m.visible = on > 0.01; });
  return { g, set };
}

/** the radio tent: an A-frame of canvas open to the front (+z), a table with two radio sets and a Morse key, an aerial, a lantern */
function buildTent() {
  const g = new THREE.Group(), B = new Builder(), radio = M("#4d5a3a"), K = M("#25272b");
  B.box(5.2, 0.06, 3.3, CANVAS, 0, 2.85, -0.35, 0.01, [0.12, 0, 0]);                           // a canvas fly, open at the front (+z)
  B.box(5.0, 2.9, 0.05, CANVAS_D, 0, 1.45, -1.9, 0.01);                                         // back wall
  for (const sx of [-1, 1]) B.box(0.05, 2.9, 1.5, CANVAS_D, sx * 2.5, 1.45, -1.15, 0.01);        // short side walls at the back
  B.cyl(0.05, 2.75, WOOD, -2.45, 1.37, 1.1); B.cyl(0.05, 2.75, WOOD, 2.45, 1.37, 1.1);
  B.box(2.8, 0.07, 0.8, WOOD, 0, 0.78, 0.35, 0.02); for (const [x, z] of [[-1.3, 0.05], [1.3, 0.05], [-1.3, 0.65], [1.3, 0.65]]) B.box(0.06, 0.76, 0.06, WOOD, x, 0.38, z, 0.01);
  for (const x of [-0.85, 1.05]) { B.box(0.62, 0.42, 0.36, radio, x, 1.02, 0.4, 0.04); for (let i = 0; i < 3; i++) B.cyl(0.045, 0.04, M(["#f1c24a", "#e65b3a", "#f4f1e6"][i]), x - 0.18 + i * 0.18, 1.08, 0.59, [PI / 2, 0, 0], 12); }
  B.box(0.16, 0.04, 0.1, K, 0.4, 0.83, 0.15, 0.01);                                              // Morse key base (the tapped lever is separate)
  B.cyl(0.04, 7, M("#9aa0a6"), 3.1, 3.5, -1.4, [0, 0, 0], 8);                                      // aerial
  g.add(B.done());
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.12), M("#c9ccd2")); lever.position.set(0.4, 0.87, 0.15); g.add(lever);
  const lantern = halo("#ffcf7a", 1.2); lantern.position.set(0, 2.25, 0.2); g.add(lantern);
  const lamp = new THREE.PointLight("#ffc372", 0, 9, 1.6); lamp.position.set(0, 2.1, 0.3); g.add(lamp);
  return { g: ink(g, 0.02), lever, lantern, lamp };
}

/** the town street with the café: a row of pastel townhouses facing the river (+z), standing tables on the terrace */
function buildTown() {
  const g = new THREE.Group(), cols = [WALLS.mint, WALLS.butter, WALLS.sky, WALLS.white, WALLS.peach, WALLS.sky, WALLS.mint];
  const xs = [-18, -12, -6, 0, 6, 12, 18];
  xs.forEach((x, i) => { const cafe = x === 0; const t = townhouse({ w: 6, d: 6, floors: cafe ? 3 : 3 + (i % 2), wall: cols[i % cols.length], awning: cafe ? "#d9574a" : i % 3 === 0 ? "#3f8f96" : undefined, shop: cafe ? "CAFÉ" : undefined, seed: 3 + i });
    t.group.position.set(x, 0, -5); g.add(t.group); });
  const B = new Builder(), top = satin(TRIM.white), leg = M("#33393f");
  for (const [x, z] of [[-0.6, 1.2], [1.4, 1.0], [-2.6, 0.6]]) { B.cyl(0.38, 0.05, top, x, 1.05, z, [0, 0, 0], 24); B.cyl(0.04, 1.05, leg, x, 0.52, z, [0, 0, 0], 8); B.cyl(0.22, 0.03, leg, x, 0.02, z, [0, 0, 0], 16);
    B.cyl(0.04, 0.09, satin("#f4efe3"), x + 0.12, 1.12, z + 0.05, [0, 0, 0], 12); }
  g.add(B.done());
  // a red-and-white parasol over the actors' table
  const P = new Builder(); P.cyl(0.03, 2.75, leg, -2.6, 1.37, 0.6, [0, 0, 0], 8); P.cyl(0.05, 0.45, satin("#d9574a"), -2.6, 2.75, 0.6, [0, 0, 0], 16, 1.1);
  g.add(P.done());
  return ink(g, 0.02);
}

/** a field gun (barrel toward −z, at our bank), grey */
function buildGun() {
  const g = new THREE.Group(), B = new Builder();
  for (const sx of [-1, 1]) { B.cyl(0.62, 0.18, TYRE, sx * 1.0, 0.62, 0, [0, 0, PI / 2], 22); B.cyl(0.28, 0.2, GREY_D, sx * 1.0, 0.62, 0, [0, 0, PI / 2], 14); }
  B.box(1.8, 1.1, 0.08, GREY, 0, 1.15, -0.2, 0.03); B.box(0.6, 0.45, 1.2, GREY, 0, 0.95, 0.2, 0.06);
  B.cyl(0.11, 3.2, GREY_D, 0, 1.1, -1.6, [PI / 2 - 0.12, 0, 0], 12);
  for (const sx of [-1, 1]) B.box(0.12, 0.12, 2.4, GREY_D, sx * 0.35, 0.5, 1.4, 0.03, [0.2, sx * 0.2, 0]);
  g.add(B.done());
  return ink(g, 0.02);
}

/** the jeep (front +x), olive with a big white star on the hood */
function buildJeep() {
  const g = new THREE.Group(), B = new Builder();
  B.box(3.2, 0.55, 1.55, STEEL, 0, 0.85, 0, 0.1); B.box(1.1, 0.35, 1.4, STEEL, 1.05, 1.25, 0, 0.08);
  B.box(0.05, 0.6, 1.4, M("#9fc0d8"), 0.45, 1.55, 0, 0.01); B.box(0.06, 0.65, 1.5, STEEL_D, 0.44, 1.55, 0, 0.01);
  B.box(0.6, 0.45, 1.2, STEEL_D, -0.5, 1.2, 0, 0.05); B.box(0.5, 0.6, 0.12, STEEL_D, -0.25, 1.35, 0, 0.03);
  for (const [x, z] of [[1.1, 0.8], [1.1, -0.8], [-1.05, 0.8], [-1.05, -0.8]]) { B.cyl(0.42, 0.3, TYRE, x, 0.42, z, [PI / 2, 0, 0], 20); B.cyl(0.2, 0.32, M("#c9ccd2"), x, 0.42, z, [PI / 2, 0, 0], 12); }
  B.cyl(0.36, 0.25, TYRE, -1.68, 1.0, 0, [0, 0, PI / 2], 18);
  g.add(B.done());
  const s = star(0.9); s.rotation.x = -PI / 2; s.position.set(1.05, 1.44, 0); g.add(s);
  const flag = sign("★★", 0.5, 0.3, "#c8302c", "#f4f1e6"); flag.position.set(1.6, 1.6, 0.72); flag.rotation.y = PI / 2; g.add(flag);
  return ink(g, 0.02);
}

/** a bicycle (along x) */
function buildBike(col: string) {
  const g = new THREE.Group(), B = new Builder(), F = satin(col), K = M("#26282c");
  for (const x of [-0.55, 0.55]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 28), K); t.position.set(x, 0.36, 0); g.add(t); }
  B.cyl(0.025, 0.95, F, 0, 0.55, 0, [0, 0, PI / 2 - 0.1]); B.cyl(0.025, 0.6, F, -0.25, 0.55, 0, [0, 0, 0.5]); B.cyl(0.025, 0.6, F, 0.3, 0.55, 0, [0, 0, -0.35]);
  B.box(0.24, 0.06, 0.12, K, -0.25, 0.86, 0, 0.02); B.cyl(0.02, 0.5, K, 0.45, 0.92, 0, [PI / 2, 0, 0]);
  B.box(0.32, 0.18, 0.28, satin("#b98a58"), 0.66, 0.78, 0, 0.03);   // a basket on the front
  g.add(B.done());
  return ink(g, 0.012);
}

/** the spy plane (nose +z), propeller separate */
function buildPlane() {
  const g = new THREE.Group(), B = new Builder(), A = satin("#a7b0ba"), D = satin("#5f6873");
  B.cyl(0.55, 5.2, A, 0, 0, 0, [PI / 2, 0, 0], 18, 0.42); B.ball(0.55, A, 0, 0, 2.6, [1, 1, 0.6]); B.box(10, 0.16, 1.5, A, 0, 0.1, 0.4, 0.06);
  B.box(3.2, 0.12, 0.9, A, 0, 0.2, -2.5, 0.04); B.box(0.12, 1.2, 1.0, A, 0, 0.75, -2.5, 0.04); B.box(0.8, 0.5, 1.0, satin("#9fc0d8"), 0, 0.55, 1.2, 0.2);
  for (const sx of [-1, 1]) B.cyl(0.32, 1.4, D, sx * 2.0, -0.1, 0.9, [PI / 2, 0, 0], 12, 0.25);
  g.add(B.done());
  const prop = new THREE.Group(), P = new Builder(); P.box(0.18, 2.2, 0.05, M("#2c3036"), 0, 0, 0, 0.03); P.box(2.2, 0.18, 0.05, M("#2c3036"), 0, 0, 0, 0.03); prop.add(P.done()); prop.position.z = 2.95; g.add(prop);
  const flash = halo("#ffffff", 0.1); flash.position.set(0, -0.6, 1.8); g.add(flash);
  return { g: ink(g, 0.03), prop, flash };
}

/** the pontoon bridge across the river at the far east (deck along z at the bank's height) */
function buildBridge() {
  const g = new THREE.Group(), B = new Builder(), deck = paintedWood({ base: "#c59a62", seed: 8 }), float = STEEL_D;
  B.box(4.6, 0.18, 34, deck, 0, -0.09, 13, 0.02);
  for (let z = -2; z <= 28; z += 3) { B.cyl(0.7, 4.4, float, 0, -L + 0.3, z, [0, 0, PI / 2], 16); for (const sx of [-1, 1]) B.box(0.12, L - 0.2, 0.12, D_(), sx * 2.0, -L / 2, z, 0.01); }
  for (const sx of [-1, 1]) B.box(0.08, 0.08, 34, D_(), sx * 2.25, 0.6, 13, 0.01);
  g.add(B.done());
  return ink(g, 0.02);
}
function D_() { return STEEL_D; }


// ---------------- EXPERIMENT: a real environment instead of a bare lawn ----------------
let envSeed = 97; const rnd = () => { envSeed = (envSeed * 16807) % 2147483647; return (envSeed - 1) / 2147483646; };
type Tree = [string, number, number, number, number];
/** scatter n trees in a box, mixed species, skipping where keep(x, z) is false */
const forest = (x: [number, number], z: [number, number], n: number, keep: (x: number, z: number) => boolean, species = ["oak", "pine", "linden", "fir", "birch", "spread", "poplar", "pine"], h: [number, number] = [8, 15]): Tree[] => {
  const out: Tree[] = []; let tries = 0;
  while (out.length < n && tries++ < n * 10) { const px = x[0] + rnd() * (x[1] - x[0]), pz = z[0] + rnd() * (z[1] - z[0]); if (!keep(px, pz)) continue;
    out.push([species[Math.floor(rnd() * species.length)], 20 + Math.floor(rnd() * 12), px, pz, h[0] + rnd() * (h[1] - h[0])]); }
  return out; };
const clear = (x: number, z: number) => {
  const near = (p: readonly number[], r: number) => Math.hypot(x - p[0], z - p[2]) < r;
  return !(x > -26 && x < 40 && z > -32 && z < 0) && !near(TRUCK_AT, 9) && !near(TENT_AT, 8) && !(x > CAFE_AT[0] - 24 && x < CAFE_AT[0] + 24 && z > CAFE_AT[2] - 10)
    && Math.abs(z + 22) > 4 && !near(LIFT_TANK, 9) && !near(JEEP_AT, 6) && !(Math.abs(x - PLACES.bridge[0]) < 9) && z < -1.5; };
const clearFar = (x: number, z: number) => z > 28 && !(z > 31 && z < 42 && x > -16 && x < 62) && Math.hypot(x - OBSERVER_AT[0], z - OBSERVER_AT[2]) > 6 && Math.abs(z - 46) > 3 && Math.abs(x - PLACES.bridge[0]) > 9;
/** a mud patch (soft radial decal) under a vehicle */
const mudTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  for (let i = 0; i < 90; i++) { const a = rnd() * PI * 2, r = rnd() * 80, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 1.3, s = 18 + rnd() * 40; const gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, `rgba(${70 + rnd() * 30},${54 + rnd() * 20},${36 + rnd() * 14},0.6)`); gr.addColorStop(1, "rgba(90,70,48,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const mud = (x: number, z: number, w: number, d: number, rot = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: mudTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.set(-PI / 2, 0, rot); m.position.set(x, L + 0.015, z); m.receiveShadow = true; m.userData.noInk = true; return m; };


/** EXPERIMENT: a natural meadow instead of one flat bright green: big patches of dry olive grass and darker lush grass,
 *  bare earth worn in where the camp works, and less saturation overall (the vq1 grade boosts green maps by 1.22). */
const meadow = (land: { g: THREE.Group }, worn: [number, number, number][]) => {
  const ground = land.g.children[0] as THREE.Mesh, m = ground.material as THREE.MeshStandardMaterial, prev = m.onBeforeCompile.bind(m);
  const W = worn.slice(0, 8); while (W.length < 8) W.push([0, 0, -1]);
  m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.uniforms.gaWorn = { value: W.map((w) => new THREE.Vector3(...w)) };
    sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 gaWP;\nvoid main() {").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n  gaWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying vec3 gaWP; uniform vec3 gaWorn[8];" + NOISE + "\nvoid main() {")
      .replace("#include <map_fragment>", `#include <map_fragment>
      { vec3 p = vec3(gaWP.x, 0.0, gaWP.z);
        float big = gaF(p * 0.018), mid = gaF(p * 0.07 + 11.0), fine = gaF(p * 0.6);
        vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(c, vec3(l), 0.28);                                                    // less neon
        c = mix(c, c * vec3(1.18, 1.06, 0.62) + vec3(0.05, 0.035, 0.0), smoothstep(0.5, 0.72, big) * 0.75);   // dry olive patches
        c = mix(c, c * vec3(0.62, 0.78, 0.6), smoothstep(0.52, 0.3, big) * 0.55);     // darker lush grass
        c *= 0.9 + 0.2 * mid;
        float earth = 0.0; for (int i = 0; i < 8; i++) { vec3 w = gaWorn[i]; if (w.z > 0.0) earth = max(earth, 1.0 - smoothstep(w.z * 0.45, w.z, distance(gaWP.xz, w.xy) * (0.8 + 0.4 * mid))); }
        earth = clamp(earth * (0.75 + 0.5 * fine), 0.0, 1.0);
        c = mix(c, mix(vec3(0.36, 0.29, 0.2), vec3(0.47, 0.39, 0.27), fine), earth * 0.85);
        diffuseColor.rgb = c; }`); };
  m.customProgramCacheKey = () => "ga-meadow"; m.needsUpdate = true;
};
/** EXPERIMENT: the land's shore rocks are smooth grey balls (they read as pillows): hide them, put sculpted boulders at the
 *  water's edge instead, half in the water, in clusters */
const naturalShore = (land: { g: THREE.Group }, root: THREE.Group, edge: number, out: number) => {
  const B = land.g.children[1] as THREE.Group; B.children.forEach((c, i) => { if (i > 0) c.visible = false; });
  for (let x = -200; x < 250; x += 3 + rnd() * 7) { if (Math.abs(x - PLACES.bridge[0]) < 6) continue; const n = 1 + Math.floor(rnd() * 3);
    for (let j = 0; j < n; j++) { const r = 0.45 + rnd() * (j ? 0.6 : 1.3), k = rock(Math.floor(rnd() * 99), [r * (1.2 + rnd() * 0.6), r, r * (1 + rnd() * 0.5)], rnd() < 0.5 ? "#9a8f80" : "#a99b85");
      k.position.set(x + (rnd() - 0.5) * 2.5, r * 0.25 + rnd() * 0.3, edge + out * (0.3 + rnd() * 1.6)); root.add(k); } } };

// ---------------- the world ----------------
export const mountSets = (root: THREE.Group) => {
  const roadW = 4.2;
  const land = buildLand({ bounds: MAINLAND, height: L, shore: "+z", roads: [{ a: [-110, -22], b: [70, -22], w: roadW }, { a: [PLACES.bridge[0], -40], b: [PLACES.bridge[0], -1], w: 4.4 }],
    hills: [[-90, -150, 120, 30, 60, "#6fa552"], [40, -170, 150, 42, 70, "#669d4e"], [170, -140, 110, 34, 60, "#72a754"],
      // nearer rolling ground: low mounds that break the flat lawn (kept off the sets)
      [-70, -62, 40, 7, 22, "#79ae58"], [10, -70, 50, 9, 24, "#74a955"], [90, -64, 46, 8, 22, "#7bb05a"], [-105, -30, 24, 4, 18, "#7cb15b"], [70, -36, 26, 3.5, 14, "#80b45e"]],
    poles: { from: [-100, -40], to: [80, -40] },
    trees: [["oak", 2, -44, -8, 8], ["linden", 4, 40, -4, 9.5], ["birch", 1, -12, -36, 8.5], ["poplar", 3, 44, -20, 11], ["oak", 6, -28, -34, 9], ["linden", 7, 62, -8, 9],
      ["poplar", 8, -92, -20, 11], ["birch", 9, 86, -26, 8.5], ["oak", 10, 132, -14, 9], ...treeBelt([-120, -52], [150, -52], 14),
      // the forest behind the camp (dense, three deep), groves to the east and west, trees along the bank
      ...forest([-130, 170], [-46, -95], 150, clear), ...forest([38, 100], [-4, -44], 34, clear), ...forest([-120, -82], [-2, -44], 22, clear),
      ...forest([-24, 100], [-2.5, -5], 8, clear, ["poplar", "birch"], [9, 13])],
    bushes: [[1, -10, -1.5, 1.1], [2, 18, -2.0, 1.0], [3, 34, -16, 1.2], [4, -26, -3, 1.0, true], [5, -44, -20, 1.1],
      ...Array.from({ length: 70 }, (_, i): [number, number, number, number, boolean?] => { let x = 0, z = 0; for (let k = 0; k < 12; k++) { x = -110 + rnd() * 230; z = -2 - rnd() * 48; if (clear(x, z)) break; } return [1 + (i % 5), x, z, 0.8 + rnd() * 0.9, i % 6 === 0]; })],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, -760, 460, 8], [-120, 260, 900, 520, 11], [320, 240, 1000, 560, 13]] });
  const far = buildLand({ bounds: FARBANK, height: L, shore: "-z", roads: [{ a: [-100, 46], b: [140, 46], w: 4 }],
    hills: [[-60, 150, 130, 36, 60, "#6aa250"], [80, 170, 160, 48, 70, "#64994c"], [-40, 80, 50, 9, 24, "#77ab56"], [50, 84, 60, 11, 26, "#72a653"], [130, 76, 40, 8, 22, "#79ad57"]],
    trees: [["poplar", 21, -20, 44, 11], ["oak", 22, 20, 52, 9], ["linden", 23, 60, 40, 9.5], ["birch", 24, -40, 36, 8.5], ...treeBelt([-120, 64], [160, 64], 15),
      ...forest([-130, 170], [50, 100], 140, clearFar), ...forest([-60, 100], [29, 50], 30, clearFar)],
    bushes: [[11, 6, 29, 1.0], [12, -14, 30, 1.2], [13, 30, 31, 1.0], ...Array.from({ length: 40 }, (_, i): [number, number, number, number, boolean?] => { let x = 0, z = 0; for (let k = 0; k < 12; k++) { x = -80 + rnd() * 200; z = 28 + rnd() * 26; if (clearFar(x, z)) break; } return [11 + (i % 5), x, z, 0.8 + rnd() * 1.0, i % 5 === 0]; })],
    clouds: [] });
  root.add(land.g, far.g);
  // EXPERIMENT: natural meadow with worn earth round the camp, the truck, the tent and the road junctions; real shore boulders
  meadow(land, [[PARK[0][0], PARK[0][1], 9], [4, -15, 11], [DOZER_TANK[0], DOZER_TANK[2], 9], [TRUCK_AT[0], TRUCK_AT[2], 7], [TENT_AT[0], TENT_AT[2], 6], [LIFT_TANK[0], LIFT_TANK[2], 7], [JEEP_AT[0], JEEP_AT[2], 5], [-8, -24, 6]]);
  meadow(far, [[OBSERVER_AT[0], OBSERVER_AT[2], 5], [24, 37, 12], [-2, 37, 10]]);
  naturalShore(land, root, 0, 1); naturalShore(far, root, 26, -1);

  // the fake park: six balloons (0 = the hero's), the pump; the dozer's tank and the lifted tank
  const park = PARK.map(([x, z], i) => { const t = place(realVehicle("tank"), [x, L, z]); t.rotation.y = i % 2 ? 0.05 : -0.04; root.add(t); return t; });
  const pump = buildPump([PARK[0][0], L, PARK[0][1]]); place(pump.g, PUMP_AT); root.add(pump.g);
  const tankD = place(realVehicle("tank"), DOZER_TANK); tankD.rotation.y = 0.3; root.add(tankD);
  const tankL = place(realVehicle("tank"), LIFT_TANK); tankL.rotation.y = PI / 2; root.add(tankL);
  const dozer = realVehicle("dozer"); root.add(dozer); const marks = buildTrackMarks(); root.add(marks.g);
  const truck = buildTruck(); truck.g.add(realVehicle("truck")); place(truck.g, TRUCK_AT); root.add(truck.g); const rings = buildRings(); root.add(rings.g);
  const tent = buildTent(); place(tent.g, TENT_AT); root.add(tent.g);
  const town = place(buildTown(), CAFE_AT); root.add(town);
  const jeep = place(buildJeep(), JEEP_AT); jeep.rotation.y = 0.1; root.add(jeep);
  for (const [i, dx, col] of [[0, -1.3, "#3f8f96"], [1, 1.5, "#d9574a"]] as const) { const b = place(buildBike(col), [FARMERS_AT[0] + dx, L, FARMERS_AT[2] - 0.7]); b.rotation.y = i ? 0.15 : -0.1; root.add(b); }
  // the far bank: sandbags round the observer, a crate with the listening set, the guns, tents
  { const B = new Builder(), bag = M("#c9b68a");
    for (let i = 0; i < 11; i++) { const a = -PI * 0.95 + (i / 10) * PI * 0.9; for (const lv of [0, 1]) B.ball(0.42, bag, OBSERVER_AT[0] + Math.cos(a) * 1.5, L + 0.22 + lv * 0.36, OBSERVER_AT[2] + Math.sin(a) * 1.5 + 0.2, [1.15, 0.45, 0.7]); }
    B.box(0.7, 0.6, 0.5, WOOD, OBSERVER_AT[0] + 1.1, L + 0.3, OBSERVER_AT[2] + 0.4, 0.03); B.box(0.5, 0.32, 0.32, M("#5b6068"), OBSERVER_AT[0] + 1.1, L + 0.76, OBSERVER_AT[2] + 0.4, 0.03);
    for (const [x, z] of [[-14, 44], [-6, 46.5], [24, 44]]) { B.box(3.4, 0.05, 2.2, M("#8e939a"), x, L + 1.25, z + 0.9, 0.01, [0.82, 0, 0]); B.box(3.4, 0.05, 2.2, M("#777c83"), x, L + 1.25, z - 0.9, 0.01, [-0.82, 0, 0]); }
    root.add(ink(B.done(), 0.015)); }
  const guns = [0, 1, 2].map(() => { const g = buildGun(); root.add(g); return g; });
  const plane = buildPlane(); root.add(plane.g);
  const bridge = place(buildBridge(), [PLACES.bridge[0], L, 0]); root.add(bridge);
  const reals = [0, 1, 2].map(() => { const t = realVehicle("tank"); root.add(t); return t; });
  // lights at night: a lantern by the truck and by the observer (the tent has its own)
  const lights = [[TRUCK_AT[0] + 3.4, L + 2.4, TRUCK_AT[2] + 1.6], [OBSERVER_AT[0] + 1.1, L + 1.3, OBSERVER_AT[2] + 0.4]].map((p) => { const h = halo("#ffcf7a", 1.0), pl = new THREE.PointLight("#ffc372", 0, 8, 1.6);
    h.position.set(p[0], p[1], p[2]); pl.position.set(p[0], p[1], p[2]); root.add(h, pl); return { h, pl }; });

  // set dressing: tufts, flowers, pebbles, kept off the tanks, roads, sets and the dozer's loop
  { const dress = new THREE.Group(); dress.position.y = L; root.add(dress);
    const away = (x: number, z: number, p: readonly number[], r: number) => Math.hypot(x - p[0], z - p[2]) > r;
    scatterDressing(dress, { x: [-90, 50], z: [-46, -1], tufts: 3600, flowers: 1500, pebbles: 600, free: (x, z) => PARK.every(([px, pz]) => Math.abs(x - px) > 2.6 || Math.abs(z - pz) > 3.8)
      && Math.abs(z + 22) > roadW / 2 + 0.4 && away(x, z, DOZER_TANK, DOZER.r + 2.2) && away(x, z, TRUCK_AT, 4.6) && away(x, z, TENT_AT, 3.6) && away(x, z, LIFT_TANK, 4.5)
      && away(x, z, JEEP_AT, 2.6) && !(x > CAFE_AT[0] - 22 && x < CAFE_AT[0] + 22 && z < CAFE_AT[2] + 3) && away(x, z, PUMP_AT, 1.6) && away(x, z, [11, 0, -27.5], 1.5) });
    scatterDressing(dress, { x: [-40, 70], z: [27, 58], tufts: 2200, flowers: 800, pebbles: 300, seed: 23, free: (x, z) => away(x, z, OBSERVER_AT, 2.6) && Math.abs(z - GUNS_Z) > 3.2 && Math.abs(z - 46) > 2.6 });
    for (const [i, x, z, r] of [[1, -16, -2, 0.8], [2, 36, -3, 1.1], [3, -40, -4, 0.9], [4, 10, 29, 1.0], [5, -24, 30, 1.2]] as const) { const k = rock(i, [r * 1.3, r, r * 1.1]); k.position.set(x, r * 0.5, z); dress.add(k); }
    // EXPERIMENT: boulder clusters at the forest edge and along the banks (a big one with two small ones), half sunk
    for (let c = 0; c < 26; c++) { let x = 0, z = 0; const far = c % 3 === 0; for (let k = 0; k < 20; k++) { x = -100 + rnd() * 210; z = far ? 28 + rnd() * 26 : -2 - rnd() * 44; if (far ? clearFar(x, z) : clear(x, z)) break; }
      for (let j = 0; j < 3; j++) { const r = j ? 0.35 + rnd() * 0.4 : 0.8 + rnd() * 0.9, k = rock(c * 3 + j, [r * (1.1 + rnd() * 0.5), r, r * (1 + rnd() * 0.4)]); k.position.set(x + (j ? (rnd() - 0.5) * 3 : 0), r * 0.35, z + (j ? (rnd() - 0.5) * 3 : 0)); dress.add(k); } } }
  // EXPERIMENT: churned mud under every tank and round the dozer's loop (the vehicles sit IN the ground, not on a lawn)
  PARK.forEach(([x, z]) => root.add(mud(x, z, 4.6, 7.4)));
  for (const p of [DOZER_TANK, LIFT_TANK]) root.add(mud(p[0], p[2], 5, 7.6, p === LIFT_TANK ? PI / 2 : 0.3));
  root.add(mud(TRUCK_AT[0], TRUCK_AT[2], 8, 4.2));

  return { update: (F: number, night: number, cam: THREE.Camera) => {
    land.update(F, night, cam); far.update(F, night, cam);
    park.forEach((t, i) => { const k = inflateAt(i, F), wob = k > 0 && k < 1 ? 0.05 * Math.sin(F * 0.9 + i) : 0;
      t.scale.set(0.8 + 0.2 * k + wob * 0.5, Math.max(0.05, k) * (1 + wob), 0.88 + 0.12 * k); t.visible = true; });
    pump.handle.position.y = 0.9 + 0.22 * Math.max(0, Math.sin(F * 0.55)) * (F < wordOf(0, "tank") + 4 ? 1 : 0);
    const d = dozerAt(F); dozer.position.set(...d.p); dozer.rotation.y = d.heading; marks.set(dozerK(F));
    truck.disc.rotation.y = F * 0.35 * soundOn(F); rings.set(F, soundOn(F));
    tent.lever.rotation.x = F > wordOf(8, "tapping") - 30 && F < wordOf(9, "then") ? 0.12 * Math.max(0, Math.sin(F * 1.7)) : 0;
    tent.lantern.visible = night > 0.05; (tent.lantern.material as THREE.SpriteMaterial).opacity = night; tent.lamp.intensity = 6 * night;
    lights.forEach((l) => { l.h.visible = night > 0.05; (l.h.material as THREE.SpriteMaterial).opacity = night; l.pl.intensity = 5 * night; });
    guns.forEach((g, i) => { const p = gunAt(i, F); g.position.set(...p); });
    const pl = planeAt(F); plane.g.visible = pl.on; plane.g.position.set(...pl.p); plane.g.rotation.set(0, pl.heading, Math.sin(F * 0.03) * 0.05); plane.prop.rotation.z = F * 1.9;
    const fl = flashAt(F); plane.flash.scale.setScalar(0.1 + 9 * fl); plane.flash.visible = fl > 0.01;
    const lk = liftK(F); tankL.position.set(LIFT_TANK[0], L + lk * LIFT_H, LIFT_TANK[2]); tankL.rotation.z = lk * 0.04 * Math.sin(F * 0.4);
    reals.forEach((t, i) => t.position.set(...realAt(i, F)));
  } };
};
const GUNS_Z = 37;
