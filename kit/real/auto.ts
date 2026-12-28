// KIT · REAL AUTOMOTIVE ASSETS: curved extruded body profiles, wheel-well arches, treaded tires + alloy rims + brake calipers,
// transparent physical glass, detailed headlights/taillights/grilles/mirrors/handles, interiors, and multi-part engines.
import * as THREE from "three";
import { Builder } from "../builder";
import { pbr, lampGlow } from "./pbr";
import { real } from "./world";

const carGlass = () => new THREE.MeshPhysicalMaterial({
  color: "#152532", roughness: 0.04, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03,
  transparent: true, opacity: 0.42, ior: 1.5, envMapIntensity: 2.0, side: THREE.DoubleSide,
});

/** Detailed wheel: rounded tire profile, tread blocks, 5-spoke alloy rim, brake disc + red caliper */
export function buildWheel(radius = 0.34, width = 0.24, spin = false): THREE.Group {
  const g = new THREE.Group(), B = new Builder();
  const rubber = pbr("rubber", { wear: 0.35 }), alloy = pbr("steel", { color: "#cfd3d8", rough: 0.16, wear: 0.15 }),
    disc = pbr("steel", { color: "#9aa0a6", rough: 0.35 }), caliper = pbr("paint", { color: "#c92424", wear: 0.1 });

  // Rounded tire profile via LatheGeometry (revolved around Y, then rotated to Z axle)
  const pts = [
    new THREE.Vector2(radius * 0.56, -width * 0.44),
    new THREE.Vector2(radius * 0.88, -width * 0.50),
    new THREE.Vector2(radius * 0.99, -width * 0.42),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(radius * 0.99, width * 0.42),
    new THREE.Vector2(radius * 0.88, width * 0.50),
    new THREE.Vector2(radius * 0.56, width * 0.44),
  ];
  const tireGeo = new THREE.LatheGeometry(pts, 32).rotateX(Math.PI / 2);
  B.put(tireGeo, rubber);

  // Tread blocks around circumference
  const nTread = 24;
  for (let i = 0; i < nTread; i++) {
    const a = (i / nTread) * Math.PI * 2;
    B.box(0.036, 0.016, width * 0.84, rubber, Math.cos(a) * radius, Math.sin(a) * radius, 0, 0.004, [0, 0, a + Math.PI / 2]);
  }
  // Alloy rim barrel + 5 spokes + hub + brake rotor & caliper
  B.cyl(radius * 0.57, width * 0.86, alloy, 0, 0, 0, [Math.PI / 2, 0, 0], 24);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    B.box(radius * 0.46, 0.045, 0.035, alloy, Math.cos(a) * radius * 0.28, Math.sin(a) * radius * 0.28, width * 0.36, 0.008, [0, 0, a]);
  }
  B.cyl(radius * 0.14, 0.04, alloy, 0, 0, width * 0.40, [Math.PI / 2, 0, 0], 14);
  B.cyl(radius * 0.40, 0.024, disc, 0, 0, -width * 0.06, [Math.PI / 2, 0, 0], 20);
  if (!spin) B.box(0.09, 0.13, 0.06, caliper, -radius * 0.26, radius * 0.12, width * 0.04, 0.01);

  g.add(B.done());
  return g;
}

/** Curved lower-body side silhouette with semicircular wheel-well cutouts */
function sedanSideShape(L: number, H: number, wheelX: number, wheelR: number): THREE.Shape {
  const s = new THREE.Shape(), hw = L / 2, wr = wheelR + 0.065;
  s.moveTo(-hw + 0.08, 0.22);
  s.lineTo(-wheelX - wr, 0.22);
  s.absarc(-wheelX, 0.24, wr, Math.PI, 0, true);
  s.lineTo(wheelX - wr, 0.22);
  s.absarc(wheelX, 0.24, wr, Math.PI, 0, true);
  s.lineTo(hw - 0.10, 0.22);
  s.quadraticCurveTo(hw + 0.03, 0.25, hw, 0.56);
  s.quadraticCurveTo(hw - 0.04, 0.72, 0.78, 0.88);
  s.lineTo(-1.15, 0.92);
  s.quadraticCurveTo(-hw + 0.05, 0.88, -hw, 0.52);
  s.closePath();
  return s;
}

export type SedanOpts = { color?: string; openTop?: boolean };

/** High-fidelity hero sedan with curved body, wheel wells, treaded wheels, full engine bay, interior, and animated heater-core cutaway */
export function buildDetailedHeroCar(opts: SedanOpts = {}) {
  const root = new THREE.Group(), B = new Builder();
  const body = pbr("paint", { color: opts.color ?? "#1f5a78", wear: 0.14 });
  const trim = pbr("steel", { wear: 0.15 }), dark = pbr("iron", { color: "#1d2024", wear: 0.25 });
  const seatMat = pbr("cloth", { color: "#2d2a28" }), dashMat = pbr("rubber", { color: "#1b1d20" });
  const copper = pbr("brass", { wear: 0.12 }), beltMat = pbr("rubber", { color: "#141416" });
  const glowHot = lampGlow("#ff6a2a", 1.3), glowRed = lampGlow("#ff2424", 1.4), glowAmber = lampGlow("#ff9d1c", 1.2), glowBlue = lampGlow("#38b6ff", 1.2);
  const glass = carGlass();

  // Floorpan, sills, and curved left/right body sides with wheel arches
  B.box(3.85, 0.12, 1.44, dark, 0, 0.26, 0, 0.02);
  const sideGeo = new THREE.ExtrudeGeometry(sedanSideShape(4.2, 0.92, 1.28, 0.34), { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3 });
  for (const s of [-1, 1]) {
    B.put(sideGeo.clone(), body, [0, 0.04, s > 0 ? 0.72 : -0.88]);
    // Side mirror, door handle, rocker skirt
    B.box(0.14, 0.09, 0.16, body, 0.45, 0.96, s * 0.96, 0.02);
    B.box(0.18, 0.03, 0.04, trim, -0.25, 0.78, s * 0.91, 0.008);
    B.box(2.05, 0.08, 0.06, dark, 0, 0.23, s * 0.87, 0.015);
  }
  // Rear trunk deck + curved rear bumper + taillights + dual exhausts
  B.box(1.05, 0.44, 1.56, body, -1.48, 0.64, 0, 0.06);
  B.box(0.20, 0.28, 1.76, dark, -2.02, 0.36, 0, 0.04);
  for (const s of [-0.66, 0.66]) {
    B.box(0.08, 0.15, 0.34, glowRed, -2.03, 0.70, s, 0.015);
    B.box(0.08, 0.06, 0.20, glowAmber, -2.03, 0.59, s, 0.01);
    B.cyl(0.045, 0.18, trim, -2.06, 0.24, s * 0.75, [0, 0, Math.PI / 2], 12);
  }
  // Front bumper, lower splitter, slatted grille, projector headlights
  B.box(0.22, 0.32, 1.78, body, 2.02, 0.42, 0, 0.05);
  B.box(0.26, 0.06, 1.80, dark, 2.04, 0.24, 0, 0.02);
  B.box(0.10, 0.28, 1.04, dark, 2.08, 0.56, 0, 0.02);
  for (let i = -2; i <= 2; i++) B.box(0.12, 0.022, 0.98, trim, 2.10, 0.56 + i * 0.055, 0, 0.005);
  for (const s of [-0.68, 0.68]) {
    B.box(0.10, 0.16, 0.34, trim, 2.05, 0.66, s, 0.02);
    B.cyl(0.06, 0.05, lampGlow("#fff5de", 1.1), 2.09, 0.66, s, [0, 0, Math.PI / 2], 16);
    B.box(0.08, 0.05, 0.14, glowAmber, 2.06, 0.58, s * 1.1, 0.01);
  }

  // Windshield frame, A-pillars, transparent curved windshield, wipers
  B.box(0.04, 0.58, 1.54, glass, 0.58, 1.14, 0, 0.005, [0, 0, 0.52]);
  for (const s of [-0.80, 0.80]) B.box(0.06, 0.62, 0.06, body, 0.58, 1.14, s, 0.015, [0, 0, 0.52]);
  B.box(0.05, 0.05, 1.62, body, 0.42, 1.40, 0, 0.015);
  for (const s of [-0.32, 0.32]) B.box(0.02, 0.02, 0.48, dark, 0.74, 0.93, s, 0.005, [0.15, 0.4, 0]);

  // Interior: bolstered seats, headrests, center console, shifter, pedals, steering column + wheel
  for (const sz of [-0.42, 0.42]) {
    B.box(0.54, 0.12, 0.50, seatMat, -0.15, 0.44, sz, 0.04);
    B.box(0.12, 0.60, 0.46, seatMat, -0.42, 0.76, sz, 0.04, [0, 0, 0.16]);
    B.box(0.09, 0.18, 0.22, seatMat, -0.48, 1.12, sz, 0.03);
  }
  B.box(0.85, 0.24, 0.28, dashMat, 0.12, 0.54, 0, 0.03);
  B.cyl(0.018, 0.16, trim, 0.15, 0.70, 0, [0, 0, -0.15], 10);
  B.ball(0.035, dark, 0.17, 0.78, 0);
  B.cyl(0.028, 0.35, dark, 0.38, 0.88, -0.42, [0, 0, 1.15], 10);
  B.cyl(0.18, 0.03, dark, 0.23, 0.95, -0.42, [0, 0, 1.15], 22);
  for (const pz of [-0.49, -0.36]) B.box(0.02, 0.09, 0.06, trim, 0.62, 0.40, pz, 0.005, [0, 0, 0.3]);
  // Sculpted dashboard housing
  B.box(0.52, 0.36, 1.56, dashMat, 0.66, 0.76, 0, 0.04);
  B.box(0.16, 0.18, 0.34, dashMat, 0.48, 0.98, -0.42, 0.03); // instrument binnacle

  // Mechanically detailed engine bay: block, ribbed valve cover, intake runners, radiator + shroud, belt & pulleys, AC compressor, coolant hoses
  B.box(0.58, 0.38, 0.54, trim, 1.32, 0.56, 0, 0.03);
  B.box(0.52, 0.08, 0.32, pbr("paint", { color: "#b82525", wear: 0.2 }), 1.32, 0.78, 0, 0.02);
  for (let i = 0; i < 4; i++) B.cyl(0.03, 0.22, trim, 1.14 + i * 0.11, 0.68, -0.24, [Math.PI / 2, 0, 0], 10);
  B.box(0.10, 0.44, 1.06, dark, 1.88, 0.58, 0, 0.02); // main radiator
  for (let i = -3; i <= 3; i++) B.box(0.08, 0.02, 0.96, trim, 1.84, 0.58 + i * 0.055, 0, 0.004);
  B.cyl(0.11, 0.24, trim, 1.30, 0.54, 0.42, [0, 0, Math.PI / 2], 14); // AC compressor
  for (const [py, pz, pr] of [[0.52, 0, 0.09], [0.70, -0.18, 0.055], [0.54, 0.42, 0.07]] as const) {
    B.cyl(pr, 0.04, dark, 1.63, py, pz, [0, 0, Math.PI / 2], 16);
  }
  B.box(0.03, 0.26, 0.48, beltMat, 1.63, 0.58, 0.12, 0.005, [0.35, 0, 0]);
  B.cyl(0.032, 0.44, beltMat, 1.60, 0.74, -0.18, [0, 0, Math.PI / 2], 10); // upper radiator hose

  // Heater core cutaway inside dashboard
  B.box(0.24, 0.26, 0.38, copper, 0.92, 0.84, 0.12, 0.02);
  for (let i = -3; i <= 3; i++) B.box(0.25, 0.02, 0.36, glowHot, 0.92, 0.84 + i * 0.032, 0.12, 0.005);
  B.cyl(0.032, 0.48, glowHot, 1.12, 0.74, 0.12, [0, 0, Math.PI / 2], 12);
  root.add(B.done());

  // 4 rotating detailed wheels
  const wheels: THREE.Group[] = [];
  for (const wx of [-1.28, 1.28]) for (const wz of [-0.82, 0.82]) {
    const w = buildWheel(0.34, 0.24);
    w.position.set(wx, 0.34, wz);
    if (wz < 0) w.rotation.y = Math.PI;
    root.add(w);
    wheels.push(w);
  }

  // Animated blower fan, dash cover, hinged hood, gauge needle, heater/AC dials
  const fanG = new THREE.Group();
  {
    const FB = new Builder();
    FB.cyl(0.11, 0.06, trim, 0, 0, 0, [0, 0, Math.PI / 2], 12);
    for (let i = 0; i < 6; i++) FB.box(0.02, 0.11, 0.04, glowHot, 0, 0, 0, 0.005, [i * Math.PI / 3, 0, 0]);
    fanG.add(FB.done()); fanG.position.set(0.76, 0.84, 0.12); root.add(fanG);
  }
  const dashCover = new THREE.Group();
  { const CB = new Builder(); CB.box(0.46, 0.12, 1.54, dashMat, 0.84, 0.98, 0, 0.02); dashCover.add(CB.done()); root.add(dashCover); }
  const hoodPivot = new THREE.Group(); hoodPivot.position.set(0.78, 0.92, 0);
  { const HB = new Builder(); HB.box(1.24, 0.055, 1.54, body, 0.62, 0, 0, 0.025); hoodPivot.add(HB.done()); root.add(hoodPivot); }

  const gaugeGroup = new THREE.Group(); gaugeGroup.position.set(0.46, 0.98, -0.42);
  { const GB = new Builder(); GB.cyl(0.085, 0.028, lampGlow("#fff5e6", 0.5), 0, 0, 0, [0, 0, Math.PI / 2], 18); GB.box(0.03, 0.065, 0.035, glowRed, -0.01, 0.04, -0.04, 0.005); gaugeGroup.add(GB.done()); root.add(gaugeGroup); }
  const needle = new THREE.Group(); needle.position.set(0.44, 0.98, -0.42);
  { const NB = new Builder(); NB.box(0.014, 0.065, 0.01, glowRed, 0, 0.028, 0, 0.002); needle.add(NB.done()); root.add(needle); }
  const hDial = new THREE.Group(); hDial.position.set(0.43, 0.88, -0.06);
  { const DB = new Builder(); DB.cyl(0.046, 0.028, glowHot, 0, 0, 0, [0, 0, Math.PI / 2], 14); DB.box(0.035, 0.04, 0.01, trim, -0.01, 0.018, 0, 0.002); hDial.add(DB.done()); root.add(hDial); }
  const aDial = new THREE.Group(); aDial.position.set(0.43, 0.88, 0.08);
  { const AB = new Builder(); AB.cyl(0.046, 0.028, glowBlue, 0, 0, 0, [0, 0, Math.PI / 2], 14); AB.box(0.035, 0.04, 0.01, trim, -0.01, 0.018, 0, 0.002); aDial.add(AB.done()); root.add(aDial); }

  return {
    g: real(root),
    wheels, hoodPivot, dashCover, fanG, needle, hDial, aDial,
  };
}

/** High-fidelity closed traffic sedan */
export function buildDetailedTrafficCar(color: string) {
  const g = new THREE.Group(), B = new Builder();
  const body = pbr("paint", { color, wear: 0.2 }), dark = pbr("iron", { color: "#1d2024" }), trim = pbr("steel", { wear: 0.2 }), glass = carGlass();
  const sideGeo = new THREE.ExtrudeGeometry(sedanSideShape(4.1, 0.88, 1.25, 0.34), { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3 });
  for (const s of [-1, 1]) {
    B.put(sideGeo.clone(), body, [0, 0.04, s > 0 ? 0.70 : -0.86]);
    B.box(0.14, 0.09, 0.15, body, 0.42, 0.94, s * 0.94, 0.02);
    B.box(0.16, 0.03, 0.04, trim, -0.22, 0.76, s * 0.89, 0.008);
  }
  B.box(2.5, 0.56, 1.46, body, 0, 0.64, 0, 0.05);
  B.box(1.9, 0.50, 1.42, body, -0.18, 1.15, 0, 0.06);
  B.box(1.98, 0.34, 1.44, glass, -0.18, 1.14, 0, 0.02);
  B.box(1.20, 0.40, 1.54, body, 1.38, 0.68, 0, 0.05);
  B.box(1.05, 0.44, 1.54, body, -1.42, 0.66, 0, 0.05);
  B.box(0.18, 0.26, 1.72, dark, 2.00, 0.38, 0, 0.03);
  B.box(0.18, 0.26, 1.72, dark, -2.00, 0.38, 0, 0.03);
  for (const s of [-0.65, 0.65]) {
    B.box(0.08, 0.14, 0.30, lampGlow("#fff5de", 0.9), 2.02, 0.66, s, 0.01);
    B.box(0.08, 0.14, 0.30, lampGlow("#ff2a2a", 1.1), -2.02, 0.68, s, 0.01);
  }
  g.add(B.done());
  for (const wx of [-1.25, 1.25]) for (const wz of [-0.80, 0.80]) {
    const w = buildWheel(0.34, 0.22); w.position.set(wx, 0.34, wz); if (wz < 0) w.rotation.y = Math.PI; g.add(w);
  }
  return real(g);
}

/** High-fidelity flatbed tow truck carrying a curved SUV */
export function buildDetailedTowTruck() {
  const g = new THREE.Group(), B = new Builder();
  const cab = pbr("paint", { color: "#e09524", wear: 0.22 }), suv = pbr("paint", { color: "#4e5764", wear: 0.28 }),
    steel = pbr("steel", { wear: 0.25 }), dark = pbr("iron", { color: "#1c1f24", wear: 0.3 }), glass = carGlass();

  // Chassis frame & flatbed deck with side rails & winch
  B.box(6.6, 0.24, 2.1, dark, 0.3, 0.56, 0, 0.03);
  B.box(4.5, 0.14, 2.26, steel, 1.35, 0.74, 0, 0.02);
  for (const s of [-1.1, 1.1]) B.box(4.4, 0.14, 0.08, cab, 1.35, 0.86, s, 0.015);
  B.cyl(0.18, 0.52, dark, -0.65, 0.92, 0, [Math.PI / 2, 0, 0], 14); // winch drum
  // Sculpted cab facing -x
  B.box(1.95, 1.48, 2.12, cab, -1.95, 1.32, 0, 0.08);
  B.box(0.55, 0.65, 2.08, cab, -2.95, 0.95, 0, 0.06); // truck nose
  B.box(0.14, 0.52, 1.32, steel, -3.22, 0.98, 0, 0.02); // chrome grille
  B.box(0.24, 0.28, 2.18, steel, -3.18, 0.52, 0, 0.03); // front chrome bumper
  B.box(1.24, 0.58, 1.94, glass, -2.18, 1.66, 0, 0.02); // cab glass
  B.box(0.22, 0.14, 1.1, lampGlow("#ffaa1d", 1.4), -1.8, 2.14, 0, 0.02); // amber lightbar
  for (const s of [-1.15, 1.15]) B.box(0.10, 0.28, 0.08, steel, -2.4, 1.55, s, 0.01); // side mirrors
  B.cyl(0.06, 1.6, steel, -0.98, 1.75, -0.96, [0, 0, 0], 12); // exhaust stack
  for (const wx of [-2.2, 0.65, 2.45]) for (const wz of [-1.02, 1.02]) {
    const w = buildWheel(0.45, 0.28); w.position.set(wx, 0.45, wz); if (wz < 0) w.rotation.y = Math.PI; g.add(w);
  }

  // Detailed SUV strapped onto flatbed
  B.box(3.55, 0.68, 1.74, suv, 1.35, 1.36, 0, 0.06);
  B.box(2.35, 0.56, 1.60, suv, 1.45, 1.96, 0, 0.06);
  B.box(2.40, 0.38, 1.62, glass, 1.45, 1.95, 0, 0.02);
  B.box(0.16, 0.24, 1.76, dark, -0.42, 1.20, 0, 0.03);
  B.box(0.16, 0.24, 1.76, dark, 3.12, 1.20, 0, 0.03);
  for (const s of [-0.62, 0.62]) {
    B.box(0.06, 0.14, 0.28, lampGlow("#fff5de", 0.9), -0.44, 1.40, s, 0.01);
    B.box(0.06, 0.14, 0.28, lampGlow("#ff2a2a", 1.1), 3.14, 1.40, s, 0.01);
  }
  for (const wx of [0.25, 2.45]) for (const wz of [-0.84, 0.84]) {
    const w = buildWheel(0.36, 0.22); w.position.set(wx, 1.14, wz); if (wz < 0) w.rotation.y = Math.PI; g.add(w);
  }
  g.add(B.done());
  return real(g);
}
