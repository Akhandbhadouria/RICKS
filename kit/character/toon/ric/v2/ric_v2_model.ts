// Isolated R&D: Upgraded Ric v2 Character Geometry, Hair/Presets & Limb Solver
// Adapted from https://github.com/nocodehack/animation-engine (Apache-2.0) for Three.js / cartoon-shorts-kit.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type RicPresetName = "dew" | "pip" | "ren";

export interface RicCharacterPreset {
  name: RicPresetName;
  headRatio: number;
  skinColor: string;
  hairColor: string;
  outfit: string;
  sleeveColor: string;
  cuffColor: string;
  hairStyle: "curl" | "beanie" | "bangs" | "swept";
  beanieColor?: string;
}

export const RIC_PRESETS: Record<RicPresetName, RicCharacterPreset> = {
  dew: {
    name: "dew",
    headRatio: 1.04,
    skinColor: "#f2cdb0",
    hairColor: "#261938",
    outfit: "jacket",
    sleeveColor: "#1b3570",
    cuffColor: "#f5c542",
    hairStyle: "curl",
  },
  pip: {
    name: "pip",
    headRatio: 1.05,
    skinColor: "#ecc09c",
    hairColor: "#5b2c16",
    outfit: "hoodie",
    sleeveColor: "#1654a6",
    cuffColor: "#f8eed8",
    hairStyle: "beanie",
    beanieColor: "#e03e12",
  },
  ren: {
    name: "ren",
    headRatio: 1.08,
    skinColor: "#dfa882",
    hairColor: "#1f1530",
    outfit: "pinshirt",
    sleeveColor: "#5b1b94",
    cuffColor: "#f7d154",
    hairStyle: "bangs",
  },
};

// 47-ring PCHIP head radius profile from NoCodeHack head_form()
const RADII = [
  0.000000, 0.042343, 0.083940, 0.123087, 0.160778, 0.195907, 0.228741, 0.259698,
  0.288471, 0.315352, 0.340652, 0.364395, 0.386804, 0.408319, 0.428577, 0.447100,
  0.463858, 0.480104, 0.493825, 0.502662, 0.509091, 0.512796, 0.511276, 0.504970,
  0.497125, 0.489633, 0.481133, 0.471452, 0.460436, 0.447606, 0.432976, 0.416743,
  0.399099, 0.379398, 0.357473, 0.333775, 0.308720, 0.282694, 0.256018, 0.227853,
  0.198155, 0.167392, 0.135992, 0.104425, 0.073466, 0.045402, 0.030730,
];

const skullCache = new Map<string, THREE.BufferGeometry>();

/**
 * Parameterized 47-ring PCHIP skull with headRatio control (spec.ratio / 1.05)
 * and fuller lower-cheek profile.
 */
export function getSkullV2(decal: boolean, headRatio = 1.05): THREE.BufferGeometry {
  const rk = Math.round(headRatio * 100);
  const key = `${decal ? "d" : "s"}_${rk}`;
  const cached = skullCache.get(key);
  if (cached) return cached;

  const widthScale = headRatio / 1.05;
  const profile = RADII.map((r, i) => {
    const y = -0.508 * Math.cos((i * Math.PI) / 46);
    const cheek = 1 + 0.018 * Math.exp(-(((y + 0.208) / 0.16) ** 2));
    return new THREE.Vector2(i === 46 ? 0 : r * cheek * 0.962 * widthScale, y * 0.935);
  });

  const g = new THREE.LatheGeometry(
    profile,
    decal ? 40 : 72,
    -Math.PI / 2,
    decal ? Math.PI : Math.PI * 2,
  );
  g.scale(1, 1, 0.974);
  const { position: p, uv } = g.attributes;
  for (let i = 0; i < p.count; ++i) {
    uv.setXY(i, 0.5 + p.getX(i) / (0.962 * widthScale), 0.5 + p.getY(i) / 0.935);
  }
  uv.needsUpdate = true;
  g.computeVertexNormals();
  if (decal) g.scale(1.005, 1.005, 1.005);
  skullCache.set(key, g);
  return g;
}

let cachedTorsoV2: THREE.BufferGeometry | null = null;

/**
 * Coat/pill torso with split front/back UV seams so painted outfits never bleed across sides.
 */
export function getTorsoV2(): THREE.BufferGeometry {
  if (cachedTorsoV2) return cachedTorsoV2;
  const widths = [0.009, 0.54, 0.78, 0.953, 1.056, 1.01, 0.934, 0.87, 0.61, 0.001];
  const heights = [0, 0.003, 0.026, 0.067, 0.25, 0.53, 0.9, 1.02, 1.1, 1.136];
  const rings = heights.map((h, i) => new THREE.Vector2(0.36 * widths[i], h));
  const halves = [0, 1].map((side) => {
    const g = new THREE.LatheGeometry(rings, 28, (side - 0.5) * Math.PI, Math.PI);
    g.scale(1, 1, 0.84);
    const { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; ++i) {
      uv.setXY(
        i,
        0.25 + side * 0.5 + (side ? -1 : 1) * (p.getX(i) / 1.56),
        p.getY(i) / 1.136,
      );
    }
    uv.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  });
  cachedTorsoV2 = mergeGeometries(halves)!;
  return cachedTorsoV2;
}

/**
 * Helper: builds a smoothly tapered, rounded 3D hair lock along a CatmullRom curve.
 * Gives sculpted stylized cartoon hair strands with natural volume and soft tips.
 */
function makeTaperedLock(
  pts: THREE.Vector3[],
  rStart: number,
  rMid: number,
  rEnd: number,
  tubularSegs = 22,
  radialSegs = 12,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts);
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    // Smooth quadratic Bezier radius profile with rounded tip caps
    const u = 1 - t;
    let r = u * u * rStart + 2 * u * t * rMid + t * t * rEnd;
    if (i === 0) r *= 0.35;
    if (i === tubularSegs) r *= 0.15;

    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sinV = Math.sin(v);
      const cosV = Math.cos(v);
      const rx = r * 1.12;
      const ry = r * 0.88;
      positions.push(
        p.x + rx * cosV * N.x + ry * sinV * B.x,
        p.y + rx * cosV * N.y + ry * sinV * B.y,
        p.z + rx * cosV * N.z + ry * sinV * B.z,
      );
      uvs.push(j / radialSegs, t);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/**
 * Sculpted swept hair cap hugging the 47-ring skull, with fuller crown volume,
 * subtle stylized strand ridges, smooth temple curves, and clean nape taper.
 */
let cachedSweptHair: THREE.BufferGeometry | null = null;
export function getSweptHairGeoV2(): THREE.BufferGeometry {
  if (cachedSweptHair) return cachedSweptHair;
  const segsU = 56;
  const segsV = 26;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      const templeDip =
        0.26 * Math.exp(-(((Math.abs(sinP) - 0.86) / 0.24) ** 2)) * (cosP > -0.25 ? 1 : 0.45);
      const napeDip = 0.56 * Math.max(0, -cosP);
      const bangWave = 0.095 * Math.sin(phi * 3.0 + 0.55) * Math.max(0, cosP);
      const maxTheta = 0.94 + napeDip + templeDip + bangWave;
      const theta = v * maxTheta;

      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const crownLift = 0.055 * Math.pow(Math.max(0, cosT), 1.4);
      const strandRidge = 0.012 * Math.sin(phi * 18.0 + v * 1.4) * Math.sin(v * Math.PI);
      const thickness = 1.072 + 0.048 * Math.sin(v * Math.PI) + crownLift + strandRidge;
      const rx = 0.496 * thickness;
      const ry = 0.484 * thickness;
      const rz = 0.486 * thickness;

      positions.push(sinT * sinP * rx, cosT * ry + 0.022, sinT * cosP * rz - 0.012);
      uvs.push(u, 1 - v);
    }
  }

  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * (segsU + 1) + iu;
      const b = a + 1;
      const c = a + (segsU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  cachedSweptHair = g;
  return g;
}

/**
 * Multi-layered sculpted noble quiff + flowing crest + side temple locks for "dew" preset.
 */
let cachedDewCurl: THREE.BufferGeometry | null = null;
export function getDewCurlGeoV2(): THREE.BufferGeometry {
  if (cachedDewCurl) return cachedDewCurl;

  const mainQuiff = makeTaperedLock(
    [
      new THREE.Vector3(-0.30, 0.34, 0.24),
      new THREE.Vector3(-0.14, 0.54, 0.34),
      new THREE.Vector3(0.10, 0.59, 0.28),
      new THREE.Vector3(0.30, 0.47, 0.14),
      new THREE.Vector3(0.38, 0.33, 0.00),
    ],
    0.080,
    0.122,
    0.044,
    24,
    12,
  );

  const topCrest = makeTaperedLock(
    [
      new THREE.Vector3(-0.20, 0.46, 0.16),
      new THREE.Vector3(-0.04, 0.59, 0.18),
      new THREE.Vector3(0.16, 0.58, 0.08),
      new THREE.Vector3(0.32, 0.46, -0.06),
    ],
    0.070,
    0.096,
    0.036,
    20,
    12,
  );

  const lockR = makeTaperedLock(
    [
      new THREE.Vector3(0.42, 0.34, 0.12),
      new THREE.Vector3(0.48, 0.18, 0.16),
      new THREE.Vector3(0.46, 0.02, 0.14),
    ],
    0.056,
    0.062,
    0.022,
    14,
    10,
  );

  const lockL = makeTaperedLock(
    [
      new THREE.Vector3(-0.42, 0.34, 0.12),
      new THREE.Vector3(-0.48, 0.18, 0.16),
      new THREE.Vector3(-0.46, 0.02, 0.14),
    ],
    0.056,
    0.062,
    0.022,
    14,
    10,
  );

  cachedDewCurl = mergeGeometries([mainQuiff, topCrest, lockR, lockL])!;
  return cachedDewCurl;
}

/**
 * Peeking side hair locks tucked beneath "pip"'s ribbed beanie cuff (inspired by reference artisan).
 */
let cachedSideLocks: THREE.BufferGeometry | null = null;
export function getSideLocksGeoV2(): THREE.BufferGeometry {
  if (cachedSideLocks) return cachedSideLocks;
  const locks: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    locks.push(
      makeTaperedLock(
        [
          new THREE.Vector3(s * 0.41, 0.22, 0.14),
          new THREE.Vector3(s * 0.47, 0.09, 0.17),
          new THREE.Vector3(s * 0.44, -0.03, 0.13),
        ],
        0.058,
        0.062,
        0.020,
        12,
        10,
      ),
      makeTaperedLock(
        [
          new THREE.Vector3(s * 0.45, 0.18, 0.02),
          new THREE.Vector3(s * 0.50, 0.05, 0.04),
          new THREE.Vector3(s * 0.46, -0.07, -0.02),
        ],
        0.054,
        0.058,
        0.020,
        12,
        10,
      ),
    );
  }
  cachedSideLocks = mergeGeometries(locks)!;
  return cachedSideLocks;
}

/**
 * Plush ribbed knit beanie for "pip" preset (deep vertical knit ribs + thick contrasting cuff).
 */
let cachedBeanieDome: THREE.BufferGeometry | null = null;
let cachedBeanieCuff: THREE.BufferGeometry | null = null;
export function getPipBeanieGeosV2(): { dome: THREE.BufferGeometry; cuff: THREE.BufferGeometry } {
  if (!cachedBeanieDome) {
    const g = new THREE.SphereGeometry(0.515, 52, 26, 0, Math.PI * 2, 0, Math.PI * 0.48);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const ang = Math.atan2(x, z);
      const rib = 1 + 0.026 * Math.cos(ang * 22);
      p.setXYZ(i, x * rib * 1.01, y * 0.92 + 0.165, z * rib * 0.98 - 0.02);
    }
    g.computeVertexNormals();
    cachedBeanieDome = g;
  }
  if (!cachedBeanieCuff) {
    const g = new THREE.TorusGeometry(0.492, 0.082, 14, 56);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const ang = Math.atan2(y, x);
      const rib = 1 + 0.030 * Math.cos(ang * 26);
      p.setXYZ(i, x * rib, y * rib, z);
    }
    g.rotateX(Math.PI / 2 - 0.10);
    g.scale(1.01, 1.0, 0.98);
    g.translate(0, 0.175, -0.02);
    g.computeVertexNormals();
    cachedBeanieCuff = g;
  }
  return { dome: cachedBeanieDome, cuff: cachedBeanieCuff };
}

/**
 * Multi-layered swept cavalier bangs + side locks for "ren" preset.
 */
let cachedRenBang: THREE.BufferGeometry | null = null;
export function getRenBangGeoV2(): THREE.BufferGeometry {
  if (cachedRenBang) return cachedRenBang;

  const primaryWave = makeTaperedLock(
    [
      new THREE.Vector3(-0.34, 0.34, 0.28),
      new THREE.Vector3(-0.12, 0.54, 0.42),
      new THREE.Vector3(0.14, 0.50, 0.40),
      new THREE.Vector3(0.36, 0.32, 0.22),
    ],
    0.074,
    0.118,
    0.044,
    24,
    12,
  );

  const featherLock = makeTaperedLock(
    [
      new THREE.Vector3(-0.24, 0.44, 0.22),
      new THREE.Vector3(0.04, 0.62, 0.30),
      new THREE.Vector3(0.28, 0.52, 0.16),
      new THREE.Vector3(0.40, 0.36, 0.04),
    ],
    0.062,
    0.092,
    0.034,
    20,
    12,
  );

  const sideL = makeTaperedLock(
    [
      new THREE.Vector3(-0.44, 0.32, 0.10),
      new THREE.Vector3(-0.49, 0.14, 0.14),
      new THREE.Vector3(-0.46, -0.04, 0.10),
    ],
    0.056,
    0.064,
    0.022,
    14,
    10,
  );
  const sideR = makeTaperedLock(
    [
      new THREE.Vector3(0.44, 0.32, 0.10),
      new THREE.Vector3(0.49, 0.14, 0.14),
      new THREE.Vector3(0.46, -0.04, 0.10),
    ],
    0.056,
    0.064,
    0.022,
    14,
    10,
  );

  cachedRenBang = mergeGeometries([primaryWave, featherLock, sideL, sideR])!;
  return cachedRenBang;
}

export function stitchHemV2(g: CanvasRenderingContext2D) {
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

export interface SolvedLimbV2 {
  joint: THREE.Vector3;
  tip: THREE.Vector3;
  restLen: number;
  actualLen: number;
  stretchRatio: number;
}

/**
 * Upgraded soft limb solver (ricJointV2):
 * - Preserves NoCodeHack's organic quadratic-bezier bend silhouette.
 * - Adds smooth max-length clamping so limbs never hyper-stretch on extreme reaches or leaps.
 * - Enhances knee bend response when compressed (e.g., sitting, crouching, landing) so knees
 *   never invert or collapse into the torso.
 */
export function ricJointV2(
  base: THREE.Vector3,
  rawTip: THREE.Vector3,
  pole: THREE.Vector3,
  leg: boolean,
  clampTip = true,
): SolvedLimbV2 {
  const restLen = leg ? 1.19 : 0.88;
  const maxLen = leg ? 1.21 : 0.90;
  const delta = rawTip.clone().sub(base);
  const rawDist = delta.length();

  const tip =
    clampTip && rawDist > maxLen
      ? base.clone().addScaledVector(delta.normalize(), maxLen)
      : rawTip.clone();

  const dist = base.distanceTo(tip);
  const comp = Math.max(0, restLen - dist);

  const axis = tip.clone().sub(base);
  const axisLen = axis.length();
  const axisDir = axisLen > 1e-4 ? axis.divideScalar(axisLen) : new THREE.Vector3(0, -1, 0);
  const pNorm = pole.clone().sub(axisDir.clone().multiplyScalar(pole.dot(axisDir)));
  if (pNorm.lengthSq() < 1e-5) {
    pNorm.copy(pole).normalize();
  } else {
    pNorm.normalize();
  }

  const halfCap = (restLen * 1.035) * 0.5;
  const maxGeomBend = Math.sqrt(Math.max(0.0004, halfCap * halfCap - (dist * 0.5) ** 2));

  let bend: number;
  if (leg) {
    const softBend = 0.081 + 0.59 * comp;
    const deepK = THREE.MathUtils.smoothstep(comp, 0.18, 0.55);
    bend = THREE.MathUtils.lerp(softBend, Math.min(maxGeomBend * 0.92, 0.54), deepK);
  } else {
    bend = 0.145 + 0.065 * THREE.MathUtils.smoothstep(tip.y - base.y, -0.7, -0.45) + 0.24 * comp;
  }
  bend = Math.min(bend, maxGeomBend);

  const joint = base.clone().lerp(tip, 0.5).addScaledVector(pNorm, bend);
  const actualLen = base.distanceTo(joint) + joint.distanceTo(tip);
  return {
    joint,
    tip,
    restLen,
    actualLen,
    stretchRatio: actualLen / restLen,
  };
}
