// KIT · REAL URBAN ROADWAY & WORKSHOP EQUIPMENT: reusable hard-surface street infrastructure and repair bay gear.
import * as THREE from "three";
import { Builder } from "../builder";
import { surface } from "../env";
import { pbr, lampGlow } from "./pbr";
import { real } from "./world";
import { buildWheel } from "./auto";

/** Builds a realistic multi-lane urban asphalt road with raised concrete curbs, sidewalks, lane markings, storm drains, and manhole covers */
export function buildRoadway(o: { x0: number; x1: number; z?: number; width?: number }): THREE.Group {
  const g = new THREE.Group(), B = new Builder();
  const x0 = o.x0, x1 = o.x1, len = x1 - x0, cx = (x0 + x1) / 2, cz = o.z ?? 0, w = o.width ?? 7.6;
  const curbMat = surface("concrete", { seed: 4, grime: 0.35 }), walkMat = surface("concrete", { seed: 9, grime: 0.22 });
  const iron = pbr("iron", { color: "#2b2f35", wear: 0.5 });
  const whitePaint = pbr("paint", { color: "#ebe9e1", under: "#6e7073", wear: 0.45 });
  const yellowPaint = pbr("paint", { color: "#e0ab2d", under: "#6e7073", wear: 0.4 });

  // Main asphalt road surface
  const road = new THREE.Mesh(new THREE.PlaneGeometry(len, w, 24, 6).rotateX(-Math.PI / 2), surface("asphalt", { seed: 12, wear: 0.38 }));
  road.position.set(cx, 0.015, cz);
  g.add(real(road));

  // Raised bevelled curbs & sidewalks on both sides
  for (const s of [-1, 1]) {
    B.box(len, 0.16, 0.22, curbMat, cx, 0.08, cz + s * (w / 2 + 0.11), 0.025);
    B.box(len, 0.12, 2.2, walkMat, cx, 0.06, cz + s * (w / 2 + 1.32), 0.015);
    // Solid white edge line
    B.box(len, 0.008, 0.11, whitePaint, cx, 0.02, cz + s * (w / 2 - 0.32), 0.002);
  }

  // Double yellow center line + dashed lane markings
  for (const off of [-0.09, 0.09]) B.box(len, 0.008, 0.08, yellowPaint, cx, 0.02, cz + off, 0.002);
  for (let x = x0 + 2; x < x1 - 2; x += 6) {
    // Manhole covers & storm drain grates
    if (Math.abs(Math.round(x) % 18) < 2) {
      B.cyl(0.38, 0.02, iron, x, 0.022, cz + 1.4, [0, 0, 0], 18);
      B.box(0.56, 0.025, 0.36, iron, x + 2.2, 0.022, cz + w / 2 - 0.28, 0.005);
      for (let i = -2; i <= 2; i++) B.box(0.04, 0.032, 0.30, curbMat, x + 2.2 + i * 0.09, 0.025, cz + w / 2 - 0.28, 0.002);
    }
  }
  g.add(B.done());
  return real(g);
}

/** Builds functional automotive workshop gear: 2-post hydraulic lift, rolling red tool chest, tire rack, oil drums, and shop lights */
export function buildWorkshopGear(at: [number, number, number]): THREE.Group {
  const g = new THREE.Group(), B = new Builder();
  const red = pbr("paint", { color: "#b82424", wear: 0.25 }), blue = pbr("paint", { color: "#235284", wear: 0.3 });
  const steel = pbr("steel", { wear: 0.25 }), dark = pbr("iron", { color: "#22262b", wear: 0.35 });

  // 2-post hydraulic car lift (flanking the bay)
  for (const s of [-1.75, 1.75]) {
    B.box(0.24, 3.1, 0.24, blue, s, 1.55, -0.4, 0.02);
    B.box(0.52, 0.06, 0.52, dark, s, 0.03, -0.4, 0.01);
    B.box(0.95, 0.08, 0.10, blue, s * 0.68, 0.18, -0.25, 0.015, [0, s > 0 ? -0.35 : 0.35, 0]);
  }
  B.box(3.75, 0.14, 0.18, blue, 0, 3.12, -0.4, 0.02); // overhead crossbar

  // Rolling red mechanic's tool chest
  B.box(1.15, 0.92, 0.54, red, -2.35, 0.54, -1.65, 0.025);
  B.box(1.18, 0.04, 0.56, dark, -2.35, 1.02, -1.65, 0.01);
  for (let i = 0; i < 4; i++) B.box(0.98, 0.03, 0.04, steel, -2.35, 0.30 + i * 0.18, -1.36, 0.006);
  for (const cx of [-2.82, -1.88]) for (const cz of [-1.85, -1.45]) B.cyl(0.055, 0.04, dark, cx, 0.055, cz, [Math.PI / 2, 0, 0], 10);

  // Oil drums & air compressor
  B.cyl(0.30, 0.88, blue, 2.35, 0.44, -1.75, [0, 0, 0], 18);
  B.cyl(0.24, 0.68, red, 2.35, 0.44, -1.05, [0, 0, Math.PI / 2], 16); // compressor tank
  B.box(0.22, 0.24, 0.22, dark, 2.35, 0.78, -1.05, 0.02);

  // Overhead industrial tube shop light
  B.box(1.6, 0.08, 0.24, steel, 0, 3.42, 0.2, 0.01);
  B.box(1.5, 0.04, 0.18, lampGlow("#fff4dc", 1.5), 0, 3.37, 0.2, 0);

  g.add(B.done());
  // Spare tires on a steel rack along the right wall
  for (let i = 0; i < 3; i++) {
    const w = buildWheel(0.33, 0.22, true);
    w.position.set(2.35, 1.35, -0.3 + i * 0.28);
    w.rotation.y = Math.PI / 2;
    g.add(w);
  }
  g.position.set(...at);
  return real(g);
}
