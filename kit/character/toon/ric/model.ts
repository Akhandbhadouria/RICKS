// Adapted from NoCodeHack engine/characters and costume.glsl (Apache-2.0, see NOTICE).
// The 47 radii sample head_form's squared-radius PCHIP at y = -.508 cos(iπ/46).
// Close the last ring at the pole. Use a fixed cheek profile so camera cuts never change the mesh.
import * as THREE from "three";

const radii = [
  0.000000, 0.042343, 0.083940, 0.123087, 0.160778, 0.195907, 0.228741, 0.259698,
  0.288471, 0.315352, 0.340652, 0.364395, 0.386804, 0.408319, 0.428577, 0.447100,
  0.463858, 0.480104, 0.493825, 0.502662, 0.509091, 0.512796, 0.511276, 0.504970,
  0.497125, 0.489633, 0.481133, 0.471452, 0.460436, 0.447606, 0.432976, 0.416743,
  0.399099, 0.379398, 0.357473, 0.333775, 0.308720, 0.282694, 0.256018, 0.227853,
  0.198155, 0.167392, 0.135992, 0.104425, 0.073466, 0.045402, 0.030730,
];

function skull(decal: boolean) {
  const profile = radii.map((r, i) => {
    const y = -0.508 * Math.cos(i * Math.PI / 46);
    const cheek = 1 + 0.011 * Math.exp(-(((y + 0.208) / 0.154) ** 2));
    return new THREE.Vector2(i === 46 ? 0 : r * cheek * 0.962, y * 0.935);
  });
  const g = new THREE.LatheGeometry(profile, decal ? 36 : 72, -Math.PI / 2, decal ? Math.PI : Math.PI * 2);
  g.scale(1, 1, 0.974);
  const { position: p, uv } = g.attributes;
  for (let i = 0; i < p.count; ++i) {
    uv.setXY(i, 0.5 + p.getX(i) / 0.962, 0.5 + p.getY(i) / 0.935);
  }
  if (decal) g.scale(1.004, 1.004, 1.004);
  return g;
}

function coat() {
  const widths = [0.009, 0.54, 0.78, 0.953, 1.056, 1.01, 0.934, 0.87, 0.61, 0.001];
  const heights = [0, 0.003, 0.026, 0.067, 0.25, 0.53, 0.9, 1.02, 1.1, 1.136];
  const rings = heights.map((h, i) => new THREE.Vector2(0.36 * widths[i], h));
  // Separate seams keep the kit's two painted panels from bleeding across the sides.
  const halves = [0, 1].map(side => {
    const g = new THREE.LatheGeometry(rings, 24, (side - 0.5) * Math.PI, Math.PI);
    g.scale(1, 1, 0.84);
    const { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; ++i) {
      uv.setXY(i, 0.25 + side * 0.5 + (side ? -1 : 1) * p.getX(i) / 1.56, p.getY(i) / 1.136);
    }
    return g;
  });
  return mergeGeometries(halves)!;
}

import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export const ricModel = { skull: skull(false), face: skull(true), torso: coat() };

export function stitchHem(g: CanvasRenderingContext2D) {
  g.save();
  g.fillStyle = "rgba(26,22,52,0.32)";
  g.fillRect(0, 908, 2048, 116);
  g.strokeStyle = "#fff0ca";
  g.lineWidth = 5;
  g.setLineDash([35, 15]);
  g.beginPath();
  g.moveTo(0, 927);
  g.lineTo(2048, 927);
  g.stroke();
  g.restore();
}

// Soft limbs bend around a displaced midpoint. Never clamp the animated contact.
export function ricJoint(base: THREE.Vector3, tip: THREE.Vector3, pole: THREE.Vector3, leg: boolean) {
  const bend = leg ? 0.081 + 0.59 * Math.max(0, 1.19 - base.distanceTo(tip))
    : 0.167 + 0.073 * THREE.MathUtils.smoothstep(tip.y - base.y, -0.7, -0.45);
  const joint = base.clone().lerp(tip, 0.5).addScaledVector(pole.clone().normalize(), bend);
  return { joint, tip };
}
