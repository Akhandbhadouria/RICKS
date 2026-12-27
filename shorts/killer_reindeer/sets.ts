// killer_reindeer · THE SETS: every place of the story on ONE world (kit/land.ts), all visible at once — the camera flies between
// them, so nothing may pop in or out. Sets are open on the sides the camera enters from. Animation is a pure function of F.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedStone } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand, treeBelt } from "../../kit/land";
import { scatterDressing, rock } from "../../kit/set_dressing";
import { WALLS, TRIM, clapboard, paint, satin } from "../../kit/town/palette";
import { ramp } from "../../kit/character/motion";
import { PLACES, LAND, MAINLAND, BAKERY, TOWER, wordOf } from "./layout";

const M = (c: string) => worldMat(c);
const place = (g: THREE.Object3D, p: readonly number[]) => { g.position.set(p[0], p[1], p[2]); return g; };

/** the bakery: pastel clapboard (kit/town/palette: bright colours, never brown), a satin door on the front (+z), a striped awning and a sign.
 *  For a modern street use kit/town/modern (cubeHouse, townhouse, flats, streetKit); keep period shapes only when the story needs them */
const buildBakery = () => {
  const g = new THREE.Group(), B = new Builder(), { w, d, h } = BAKERY, plank = paint(clapboard(WALLS.butter, 5));
  B.box(w, h, d, plank, 0, h / 2, 0, 0.02); B.box(w + 0.5, 0.16, d + 0.5, M(TRIM.white), 0, h + 0.08, 0);
  B.box(0.9, 1.9, 0.06, satin(TRIM.teal), 0, 0.95, d / 2 + 0.02); B.box(1.06, 2.0, 0.04, M(TRIM.white), 0, 1.0, d / 2 + 0.01); B.box(0.08, 0.08, 0.06, M("#e0b040"), 0.32, 0.95, d / 2 + 0.07);
  for (let i = 0; i < 6; i++) B.box(w / 6, 0.05, 0.9, M(i % 2 ? "#f4efe4" : "#d8433a"), -w / 2 + w / 12 + (i * w) / 6, 2.3, d / 2 + 0.45, 0, [0.35, 0, 0]);
  g.add(B.done()); const s = sign("BAKERY", 1.8, 0.5); s.position.set(0, 2.72, d / 2 + 0.04); g.add(s);
  inkOutline(g, { width: 0.02, min: 2, max: 6 });
  return g;
};
/** the tower on the hill: a stone drum; the bakery sits on its roof from sentence 3 on */
const buildTower = () => {
  const g = new THREE.Group(), B = new Builder(), stone = paintedStone({ base: "#e2dccf", metres: 3, cracks: 10, seed: 41 });
  B.cyl(TOWER.r, TOWER.h, stone, 0, TOWER.h / 2, 0, [0, 0, 0], 28); B.cyl(TOWER.r + 0.4, 0.4, stone, 0, TOWER.h + 0.2, 0, [0, 0, 0], 28);
  B.box(1.0, 2, 0.3, satin(TRIM.navy), 0, 1, TOWER.r - 0.05); g.add(B.done());
  inkOutline(g, { width: 0.03, min: 2, max: 6 });
  return g;
};

export const mountSets = (root: THREE.Group) => {
  const T = PLACES.tower;
  const world = buildLand({ bounds: MAINLAND, height: LAND, shore: "+z", roads: [{ a: [-20, 6], b: [60, 6] }],
    hills: [[-40, -150, 110, 34, 60, "#7fb65a"], [70, -190, 140, 46, 70, "#76ad57"], [150, -150, 100, 36, 60, "#80b75c"]],
    poles: { from: [-20, -12], to: [80, -12] },
    trees: [["oak", 2, -7, -6, 8], ["linden", 4, 8, -8, 9.5], ["birch", 1, 30, -22, 8.5], ["poplar", 3, 34, -6, 11], ...treeBelt([-60, -60], [120, -60], 16)],
    bushes: [[1, -3.2, -1.5, 1.2], [2, 3.4, -2.2, 1.0, true], [3, 26, -10, 1.2]],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, -760, 460, 8]] });
  root.add(world.g);
  const lot = place(new THREE.Group(), PLACES.lot), bakery = buildBakery(), tower = place(buildTower(), T);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(BAKERY.w + 0.6, BAKERY.d + 0.6), new THREE.MeshStandardMaterial({ color: "#8d6a48", roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 }));
  dirt.rotation.x = -Math.PI / 2; dirt.position.y = 0.006; dirt.receiveShadow = true; dirt.userData.noInk = true; lot.add(dirt);
  root.add(lot, tower, bakery);
  // set dressing (kit/set_dressing.ts): tufts, flowers, pebbles everywhere the camera looks, kept off the marks, the walk and the road
  { const dress = new THREE.Group(); dress.position.y = LAND; root.add(dress);
    const seg = (x: number, z: number, a: [number, number], b: [number, number]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
    scatterDressing(dress, { x: [-30, 50], z: [-40, 25], free: (x, z) => Math.hypot(x - PLACES.lot[0], z - PLACES.lot[2]) > 4.5 && Math.hypot(x - T[0], z - T[2]) > TOWER.r + 2.5
      && Math.abs(z - 6) > 2 && seg(x, z, [PLACES.lot[0], PLACES.lot[2]], [T[0] - 7, T[2] + 6]) > 1.8 });
    for (const [i, x, z, r] of [[1, T[0] + 5.5, T[2] + 2.5, 0.9], [2, T[0] - 5, T[2] - 3, 1.3], [3, -7, -4, 0.7]] as const) { const k = rock(i, [r * 1.3, r, r * 1.1]); k.position.set(x, r * 0.55, z); dress.add(k); } }
  // the bakery stands on the tower's roof for the whole film (the story starts after the storm)
  place(bakery, [T[0], T[1] + TOWER.h + 0.4, T[2]]);
  const warm = wordOf(5, "warm");
  return { update: (F: number, night: number, cam: THREE.Camera) => { world.update(F, night, cam); bakery.rotation.z = 0.01 * Math.sin(F * 0.07) * (1 - ramp(F, warm, warm + 30)); } };
};
