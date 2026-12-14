// TOON DEMO · the demo world: the kit's land (kit/land.ts) with a dirt plaza, a few trees, and the rock he pushes.
import * as THREE from "three";
import { buildLand, treeBelt } from "../../kit/land";
import { paintedStone } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { MAINLAND, LAND, ROCK, rockAt } from "./layout";

export const mountSets = (root: THREE.Group) => {
  const world = buildLand({ bounds: MAINLAND, height: LAND, shore: "+z", roads: [{ a: [-30, 2.4], b: [40, 2.4], w: 3.6 }],
    hills: [[-40, -120, 110, 30, 60, "#7fb65a"], [60, -150, 140, 42, 70, "#76ad57"], [-110, -150, 100, 36, 60, "#80b75c"]],
    poles: { from: [-30, -10], to: [40, -10] },
    trees: [["oak", 2, -14, -7, 8], ["linden", 4, -4, -9, 9.5], ["birch", 1, 4, -8, 8.5], ["poplar", 3, 22, -6, 11], ["spread", 5, -20, -2, 9], ...treeBelt([-60, -28], [70, -28], 16)],
    bushes: [[1, -3, -3.5, 1.1], [2, 3.2, -3.8, 1.0, true], [3, -12.5, -1.5, 1.2], [4, 19, -2.6, 1.1]],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, -760, 460, 8]] });
  root.add(world.g);
  const geo = new THREE.DodecahedronGeometry(ROCK.r, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.08 * Math.sin(p.getX(i) * 5 + p.getY(i) * 3) ; p.setXYZ(i, p.getX(i) * k, p.getY(i) * 1.15 * k, p.getZ(i) * 0.9 * k); }
  geo.computeVertexNormals();
  const rock = new THREE.Mesh(geo, paintedStone({ base: "#8f8b86", metres: 2, cracks: 6, seed: 7 })); rock.castShadow = rock.receiveShadow = true;
  const rg = new THREE.Group(); rg.add(rock); rock.position.y = ROCK.r * 0.95; inkOutline(rg, { width: 0.02, min: 2, max: 6 }); root.add(rg);
  return { update: (F: number, night: number, cam: THREE.Camera) => { world.update(F, night, cam); const r = rockAt(F); rg.position.set(r[0], r[1], r[2]); rock.rotation.y = 0.3 + (r[0] - ROCK.from[0]) * -0.25; } };
};
