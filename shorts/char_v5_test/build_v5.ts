// ISOLATED TEST PIPELINE · LOOK v5.3 (REVERSE-ENGINEERED 2.5D CHARACTER ARCHITECTURE)
// Extracted proportions: Head 0.27H (1.09:1 organic pebble-oval, Z=0.56), Zero Neck,
// Pill Torso 0.34H (narrower than head: headW:torsoW = 1.33:1, Z=0.52), Long Slim Stick Limbs (0.39H),
// L-bend Stick Feet, C-Mitten Nub Hands, Cool Light Skin (#f0e2d8), Environment-Aware 2-Stop Cel-Glow + Chin AO.
// Does NOT modify kit/character/toon/ — isolated validation only.
import * as THREE from "three";
import { ik2, type Pose3, type Face, type V3 } from "../../kit/character/skeleton";
import { contactShadow } from "../../kit/character/toon/look2";

export type V5Outfit = "prisoner" | "warden" | "guard" | "tech";
export type V5Hair = "bald" | "receding" | "spiky" | "swoop";
export type V5Mustache = "none" | "thick" | "handlebar" | "pencil";
export type V5Hat = "none" | "officer";
export type V5EnvPreset = "daylight" | "moonlit" | "lantern";

export type V5Lighting = {
  dir: V3;           // World-space direction TO primary key light
  keyCol: string;    // Key light tint (color temperature)
  shadowCol: string; // Opposite-side cel shadow tint (environment bounce)
  shadowAmt: number; // 0..1 shadow depth
  rimAmt: number;    // 0..1 crisp Fresnel edge reflection on lit side
  specAmt: number;   // 0..1 glossy highlight pill on lit cheek/torso
};

export const V5_ENV_LIGHTING: Record<V5EnvPreset, V5Lighting> = {
  daylight: {
    dir: [0.78, 0.48, 0.40],
    keyCol: "#fff7e4",
    shadowCol: "#98a2ba",
    shadowAmt: 0.42,
    rimAmt: 0.48,
    specAmt: 0.42,
  },
  moonlit: {
    dir: [0.82, 0.32, 0.46],
    keyCol: "#eef5ff",
    shadowCol: "#4f628f",
    shadowAmt: 0.56,
    rimAmt: 0.70,
    specAmt: 0.38,
  },
  lantern: {
    dir: [-0.74, 0.52, 0.42],
    keyCol: "#ffdfa8",
    shadowCol: "#7d6b84",
    shadowAmt: 0.50,
    rimAmt: 0.54,
    specAmt: 0.46,
  },
};

export type V5Style = {
  outfit?: V5Outfit;
  hair?: V5Hair;
  hairColor?: string;
  mustache?: V5Mustache;
  hat?: V5Hat;
  glasses?: boolean;
  sweat?: boolean;
  intenseEyes?: boolean;
  skinColor?: string;
  env?: V5EnvPreset;
  lighting?: V5Lighting;
  /** Back-compat fields for DemoV5 */
  lightDir?: V3;
  night?: number;
};

export type V5Pose = Pose3 & {
  gripR?: "fist" | "point" | "open";
  gripL?: "fist" | "point" | "open";
  nod?: number;
  brow?: number;
};

export const SCRIPT_CAST_V5: Record<"prisoner" | "warden" | "guard" | "tech", { label: string; style: V5Style }> = {
  prisoner: {
    label: "THE PRISONER · BALD · ORANGE PILL",
    style: { outfit: "prisoner", hair: "bald", mustache: "none", hat: "none", glasses: false },
  },
  warden: {
    label: "THE WARDEN · RECEDING · WALRUS MUSTACHE",
    style: { outfit: "warden", hair: "receding", hairColor: "#7c818a", mustache: "thick", hat: "none", glasses: false },
  },
  guard: {
    label: "THE GUARD · CAP · HANDLEBAR MUSTACHE",
    style: { outfit: "guard", hair: "spiky", hairColor: "#3e271a", mustache: "handlebar", hat: "officer", glasses: false },
  },
  tech: {
    label: "SECURITY TECH · SWOOP · GLASSES · PENCIL MUSTACHE",
    style: { outfit: "tech", hair: "swoop", hairColor: "#241f29", mustache: "pencil", hat: "none", glasses: true },
  },
};

/** Reverse-engineered proportion constants (normalized to skeletal rig scale) */
export const V5 = {
  headR: 0.455,     // Head H ≈ 0.87, Head W ≈ 0.99 (1.13:1 organic pebble-oval)
  headZ: 0.56,      // Compressed 3D ellipsoid depth (consistent across front/3-4/side/back!)
  torsoH: 1.04,     // Sleeker bean torso (≈ 1.20x head height)
  torsoW: 0.365,    // Narrower than head (headW:torsoW ≈ 1.35:1)
  torsoZ: 0.52,     // Compressed 3D pill depth (clean side profile!)
  shoulderH: 0.82,
  shoulderX: 0.33,
  hipX: 0.132,
  limbR: 0.023,     // Slim matte charcoal stick limbs
  upperArm: 0.45,
  forearm: 0.43,
  thigh: 0.59,
  shin: 0.57,
  ankleUp: 0.030,
  drop: 0.02,
};

const INKC = "#211e24"; // Lifted warm-charcoal ink (never crushed #000000)
const DEFAULT_SKIN = "#f0e2d8"; // Cool light porcelain skin tone
const Y = new THREE.Vector3(0, 1, 0);
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

/** Uniform medium-bold charcoal ink outline (view-distance compensated) */
const outlineV5 = (() => {
  let m: THREE.ShaderMaterial | null = null;
  return () => {
    if (m) return m;
    m = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { uInk: { value: 0.029 }, uCol: { value: new THREE.Color(INKC) } },
      vertexShader:
        "uniform float uInk; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uInk * (1.0 + 0.002 * -mv.z); gl_Position = projectionMatrix * mv; }",
      fragmentShader:
        "uniform vec3 uCol;\nvoid main(){ gl_FragColor = vec4(uCol,1.0);\n#include <colorspace_fragment>\n}",
    });
    return m;
  };
})();

/**
 * Environment-Aware 2.5D Cel-Glow + Fresnel Rim + Chin Contact AO Shader
 * Matches reference lighting behavior across daylight, moonlit night, and warm indoor lantern.
 */
function makeRefCelMat(map: THREE.Texture, light: V5Lighting, isHead: boolean, chinAO = false): THREE.ShaderMaterial {
  const ld = new THREE.Vector3(light.dir[0], light.dir[1], light.dir[2]).normalize();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uLightDir: { value: ld },
      uKeyCol: { value: new THREE.Color(light.keyCol) },
      uShadowCol: { value: new THREE.Color(light.shadowCol) },
      uShadowAmt: { value: isHead ? light.shadowAmt : light.shadowAmt * 0.92 },
      uRimAmt: { value: isHead ? light.rimAmt : light.rimAmt * 0.52 },
      uSpecAmt: { value: isHead ? light.specAmt : light.specAmt * 0.16 },
      uIsHead: { value: isHead ? 1.0 : 0.0 },
      uChinAO: { value: chinAO ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying float vNormY;
      void main() {
        vUv = uv;
        vNormY = uv.y;
        // Blend geometric normal with slight dome emphasis for velvety 2D cel wrap in all camera angles
        vec3 n = normalize(vec3(normal.x * 1.18, normal.y * 1.02, normal.z * 0.85));
        vWorldNormal = normalize(mat3(modelMatrix) * n);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uLightDir;
      uniform vec3 uKeyCol;
      uniform vec3 uShadowCol;
      uniform float uShadowAmt;
      uniform float uRimAmt;
      uniform float uSpecAmt;
      uniform float uIsHead;
      uniform float uChinAO;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying float vNormY;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(vViewDir);

        float ndl = dot(N, L);

        // 1. Velvety 2-tone cel shadow crescent on opposite side of light
        float shadowMix = 1.0 - smoothstep(-0.18, 0.36, ndl);
        vec3 col = mix(tex.rgb, tex.rgb * uShadowCol, shadowMix * uShadowAmt);

        // 2. Chin-to-torso contact Ambient Occlusion (soft darkening directly beneath head on top of pill)
        if (uChinAO > 0.5) {
          float topAO = smoothstep(0.84, 1.0, vNormY);
          col = mix(col, col * uShadowCol * 0.88, topAO * 0.42);
        }

        // 3. Lit-side directional light radiance (color-temperature tinted)
        float lit = smoothstep(0.12, 0.78, ndl);
        col = mix(col, min(vec3(1.0), col * 1.08 + uKeyCol * 0.13), lit * (uIsHead > 0.5 ? 0.85 : 0.55));

        // 4. Crisp Fresnel rim light reflection tracing the light-facing edge
        float fres = 1.0 - max(dot(N, V), 0.0);
        float lightMask = smoothstep(0.20, 0.68, ndl);
        float rim = smoothstep(0.36, 0.74, fres) * lightMask;

        // 5. Soft glossy cheek/torso specular reflection highlight
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), uIsHead > 0.5 ? 22.0 : 16.0);
        float specBand = smoothstep(0.28, 0.54, spec);

        col += uKeyCol * (rim * uRimAmt + specBand * uSpecAmt);
        gl_FragColor = vec4(min(vec3(1.0), col), tex.a);
        #include <colorspace_fragment>
      }
    `,
  });
  mat.userData.own = true;
  return mat;
}

const stickMatV5 = (() => {
  let m: THREE.MeshBasicMaterial | null = null;
  return () => (m ??= new THREE.MeshBasicMaterial({ color: INKC }));
})();

const flatTexCache = new Map<string, THREE.CanvasTexture>();
function solidTex(hex: string) {
  let t = flatTexCache.get(hex);
  if (t) return t;
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!;
  g.fillStyle = hex; g.fillRect(0, 0, 16, 16);
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  flatTexCache.set(hex, t);
  return t;
}

const G = {
  sphere: new THREE.SphereGeometry(1, 28, 20),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 16, 1),
  cone: new THREE.ConeGeometry(1, 1, 12),
};

/**
 * Reverse-Engineered Organic Pebble-Oval Head:
 * - Aspect 1.09:1 (slightly wider than tall)
 * - Subtle cheek fullness below equator (y ≈ -0.18), gently rounded soft jawline/chin
 * - Consistent 3D depth Z=0.56 so front, 3/4, left, right, and back views all read cleanly
 */
const headGeoV5 = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    g = new THREE.SphereGeometry(1, 56, 40);
    const p = g.attributes.position, uv = g.attributes.uv;
    const d = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
      uv.setXY(i, 0.5 + d.x * 0.5, 0.5 + d.y * 0.5);
      // Organic pebble-oval: very subtle cheek fullness around y = -0.2, gently softer chin floor
      const cheekBoost = 1.0 + 0.045 * Math.exp(-Math.pow((d.y + 0.22) / 0.42, 2));
      const chinSoft = d.y < -0.55 ? 0.94 + 0.06 * ((d.y + 1.0) / 0.45) : 1.0;
      const sx = 1.07 * cheekBoost;
      const sy = 0.96 * chinSoft;
      const sz = V5.headZ;
      p.setXYZ(i, d.x * sx * V5.headR, d.y * sy * V5.headR, d.z * sz * V5.headR);
    }
    uv.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  };
})();

/** Front face decal cap conforming to the organic pebble-oval surface */
const faceCapV5 = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    g = new THREE.SphereGeometry(1, 56, 40, Math.PI / 2 - 1.32, 2.64, 0.16, Math.PI - 0.32);
    const p = g.attributes.position, uv = g.attributes.uv;
    const d = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
      uv.setXY(i, 0.5 + d.x * 0.5, 0.5 + d.y * 0.5);
      const cheekBoost = 1.0 + 0.045 * Math.exp(-Math.pow((d.y + 0.22) / 0.42, 2));
      const chinSoft = d.y < -0.55 ? 0.94 + 0.06 * ((d.y + 1.0) / 0.45) : 1.0;
      p.setXYZ(i, d.x * 1.07 * cheekBoost * V5.headR * 1.012, d.y * 0.96 * chinSoft * V5.headR * 1.012, d.z * V5.headZ * V5.headR * 1.022);
    }
    uv.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  };
})();

/**
 * Reverse-Engineered Sleek Bean/Pill Torso:
 * - Narrower than head (headW:torsoW ≈ 1.35:1), height ≈ 1.20x head height
 * - Gentle shoulder taper (0.86x top) into hemispherical hip dome, Z=0.52 for clean side profiles
 */
const pillTorsoGeoV5 = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const pts: THREE.Vector2[] = [];
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      let r: number;
      if (t < 0.20) {
        const u = t / 0.20;
        r = Math.sqrt(Math.max(0.0001, 1 - (1 - u) * (1 - u))) * 1.0;
      } else if (t > 0.80) {
        const u = (t - 0.80) / 0.20;
        r = Math.sqrt(Math.max(0.0001, 1 - u * u)) * 0.86;
      } else {
        const u = (t - 0.20) / 0.60;
        r = 1.0 - 0.14 * u;
      }
      pts.push(new THREE.Vector2(Math.max(0.001, r * V5.torsoW), t * V5.torsoH));
    }
    g = new THREE.LatheGeometry(pts, 48, Math.PI, Math.PI * 2);
    g.scale(1.0, 1.0, V5.torsoZ);
    g.computeVertexNormals();
    // Wrap cylindrical-planar hybrid UVs cleanly so front & back both render cleanly without stretching
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const localU = Math.min(0.995, Math.max(0.005, 0.5 + x / (V5.torsoW * 2.15)));
      const u = z >= 0 ? localU * 0.5 : 0.5 + (1.0 - localU) * 0.5;
      uv.setXY(i, u, Math.min(1, Math.max(0, y / V5.torsoH)));
    }
    uv.needsUpdate = true;
    return g;
  };
})();

const headTexCache = new Map<string, THREE.CanvasTexture>();
function headBaseTexV5(hasHat: boolean, skinColor = DEFAULT_SKIN) {
  const k = `${hasHat ? "hat" : "bare"}_${skinColor}`;
  let t = headTexCache.get(k);
  if (t) return t;
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = skinColor;
  g.fillRect(0, 0, 512, 512);
  if (hasHat) {
    // Crisp flat cool-slate cast shadow from cap brim across upper forehead
    g.fillStyle = "rgba(122, 144, 184, 0.34)";
    g.fillRect(0, 0, 512, 210);
  }
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  headTexCache.set(k, t);
  return t;
}

/** High-Res 1024x1024 2D Vector Face: tighter central reference feature cluster + deadpan half-lidded eyes */
const faceCacheV5 = new Map<string, THREE.CanvasTexture>();
function faceTexV5(
  f: Face & { brow?: number },
  mustache: V5Mustache = "none",
  hairColor = "#241f29",
  glasses = false,
  sweat = false,
  intense = false,
) {
  const key = JSON.stringify([f.eyes, f.lid, f.blink, f.mouth, f.mouthOpen, f.mouthScale, f.brows, f.look, f.pupil, f.brow, mustache, hairColor, glasses, sweat, intense]);
  let t = faceCacheV5.get(key);
  if (t) return t;
  if (faceCacheV5.size > 240) { faceCacheV5.forEach((x) => x.dispose()); faceCacheV5.clear(); }

  const S = 1024, c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const X = (x: number) => S / 2 + x * S;
  const Yc = (y: number) => S / 2 - y * S;
  const L = (d: number) => d * S;

  const ink = INKC;
  const look = f.look ?? [0, 0];
  const blink = f.blink ?? 0;
  const shock = intense || f.eyes === "O" || (f.pupil ?? 1) < 0.75;
  // Tighter, slightly higher-centered reference feature cluster (exact match to d4970f02.png!)
  const eyeY = 0.055;
  const sep = 0.125;

  // Subtle soft cheek blush/shadow accent on left cheek (exact d4970f02.png charm!)
  if (!shock) {
    g.save();
    g.fillStyle = "rgba(150, 140, 152, 0.22)";
    g.beginPath(); g.ellipse(X(-0.155), Yc(-0.045), L(0.052), L(0.024), 0.18, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  for (const side of [-1, 1]) {
    const cx = side * sep + look[0] * 0.015;
    const cy = eyeY - look[1] * 0.012;
    g.save();
    g.translate(X(cx), Yc(cy));

    if (f.eyes === "line" || blink > 0.85) {
      g.strokeStyle = ink; g.lineWidth = L(0.025); g.lineCap = "round";
      g.beginPath(); g.arc(0, -L(0.01), L(0.058), Math.PI * 0.12, Math.PI * 0.88); g.stroke();
    } else if (f.eyes === "arc") {
      g.strokeStyle = ink; g.lineWidth = L(0.025); g.lineCap = "round";
      g.beginPath(); g.arc(0, L(0.02), L(0.056), Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    } else if (shock) {
      const r = L(0.092);
      g.fillStyle = intense ? "#fff8cc" : "#ffffff";
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
      if (intense) {
        g.strokeStyle = "#f5d742"; g.lineWidth = L(0.024);
        g.beginPath(); g.arc(0, 0, r * 0.65, 0, Math.PI * 2); g.stroke();
      }
      g.strokeStyle = ink; g.lineWidth = L(0.024);
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = ink;
      g.beginPath(); g.arc(look[0] * L(0.02), -look[1] * L(0.02), L(0.024), 0, Math.PI * 2); g.fill();
    } else {
      // Reference signature: compact half-lidded black oval dot eyes sliced by a crisp horizontal eyelid bar
      const rx = L(0.042), ry = L(0.048);
      const lidRatio = Math.min(0.62, Math.max(0.28, f.lid ?? 0.42));
      const ang = (f.brows?.ang ?? 0) * 0.45;
      g.rotate(side * ang);

      g.save();
      g.beginPath();
      g.rect(-rx * 2, -ry + 2 * ry * lidRatio, rx * 4, ry * 3);
      g.clip();
      g.fillStyle = ink;
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.restore();

      const ly = -ry + 2 * ry * lidRatio;
      g.strokeStyle = ink; g.lineWidth = L(0.022); g.lineCap = "round";
      g.beginPath(); g.moveTo(-rx * 1.52, ly); g.lineTo(rx * 1.52, ly); g.stroke();
    }
    g.restore();

    const b = f.brows;
    if (b !== null) {
      const ang = ((b?.ang ?? -0.05) + (f.brow ?? 0) * side * 0.4) * 1.35;
      const hy = ((b?.height ?? 0) * 1.2 + (f.brow ?? 0) * side * 0.02);
      g.save();
      g.translate(X(side * 0.132), Yc(0.168 + hy));
      g.rotate(-side * ang);
      g.strokeStyle = ink; g.lineWidth = L(0.034); g.lineCap = "round";
      g.beginPath(); g.moveTo(-L(0.062), L(0.005)); g.quadraticCurveTo(0, -L(0.012), L(0.062), L(0.005)); g.stroke();
      g.restore();
    }
  }

  if (glasses) {
    g.save();
    g.strokeStyle = ink; g.lineWidth = L(0.020);
    for (const side of [-1, 1]) {
      const gx = X(side * sep), gy = Yc(eyeY);
      g.fillStyle = "rgba(180, 225, 255, 0.22)";
      g.beginPath(); g.arc(gx, gy, L(0.102), 0, Math.PI * 2); g.fill(); g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = L(0.013); g.lineCap = "round";
      g.beginPath(); g.moveTo(gx - L(0.05), gy - L(0.04)); g.lineTo(gx - L(0.018), gy - L(0.068)); g.stroke();
      g.strokeStyle = ink; g.lineWidth = L(0.020);
    }
    g.beginPath(); g.moveTo(X(-sep + 0.102), Yc(eyeY)); g.lineTo(X(sep - 0.102), Yc(eyeY)); g.stroke();
    g.beginPath(); g.moveTo(X(-sep - 0.102), Yc(eyeY)); g.lineTo(X(-0.40), Yc(eyeY + 0.02)); g.stroke();
    g.beginPath(); g.moveTo(X(sep + 0.102), Yc(eyeY)); g.lineTo(X(0.40), Yc(eyeY + 0.02)); g.stroke();
    g.restore();
  }

  const ms = f.mouthScale ?? 1.0;
  const mouthY = mustache === "thick" ? -0.195 : mustache === "handlebar" ? -0.185 : -0.132;
  g.save();
  g.translate(X(0), Yc(mouthY));
  g.lineCap = "round"; g.lineJoin = "round";

  if (intense) {
    const mw = L(0.088), mh = L(0.064);
    g.fillStyle = "#ffffff";
    g.strokeStyle = ink; g.lineWidth = L(0.022);
    g.beginPath(); g.roundRect(-mw, -mh, mw * 2, mh * 2, L(0.030)); g.fill(); g.stroke();
    g.lineWidth = L(0.013);
    g.beginPath(); g.moveTo(-mw, 0); g.lineTo(mw, 0); g.stroke();
    for (const tx of [-0.45, 0, 0.45]) {
      g.beginPath(); g.moveTo(mw * tx, -mh); g.lineTo(mw * tx, mh); g.stroke();
    }
  } else if (f.mouth === "dopen" || f.mouth === "o") {
    g.fillStyle = ink;
    g.beginPath(); g.ellipse(0, 0, L(0.040), L(0.024), 0.25, 0, Math.PI * 2); g.fill();
  } else if (f.mouth === "dsmile" || f.mouth === "smile") {
    const mw = L(0.105 * ms), mh = L(0.044);
    g.fillStyle = "#ffffff"; g.strokeStyle = ink; g.lineWidth = L(0.020);
    g.beginPath(); g.moveTo(-mw, -mh * 0.35); g.lineTo(mw, -mh * 0.35);
    g.quadraticCurveTo(0, mh * 1.6, -mw, -mh * 0.35); g.closePath();
    g.fill(); g.stroke();
    g.lineWidth = L(0.011);
    for (const tx of [-0.4, 0, 0.4]) {
      g.beginPath(); g.moveTo(mw * tx, -mh * 0.35); g.lineTo(mw * tx, mh * 0.58); g.stroke();
    }
  } else if (f.mouth === "smirk") {
    g.strokeStyle = ink; g.lineWidth = L(0.024);
    g.beginPath(); g.moveTo(-L(0.052), L(0.008)); g.quadraticCurveTo(L(0.01), L(0.028), L(0.065), -L(0.014)); g.stroke();
  } else if (f.mouth === "dfrown") {
    g.strokeStyle = ink; g.lineWidth = L(0.024);
    g.beginPath(); g.moveTo(-L(0.056), L(0.016)); g.quadraticCurveTo(0, -L(0.022), L(0.056), L(0.016)); g.stroke();
  } else if (f.mouth === "wavy") {
    g.strokeStyle = ink; g.lineWidth = L(0.022);
    g.beginPath();
    for (let i = 0; i <= 10; i++) {
      const x = -0.058 + (0.116 * i) / 10, y = 0.013 * Math.sin(i * 1.6);
      i ? g.lineTo(L(x), L(y)) : g.moveTo(L(x), L(y));
    }
    g.stroke();
  } else {
    g.fillStyle = ink;
    g.beginPath(); g.ellipse(0, 0, L(0.036), L(0.016), 0.14, 0, Math.PI * 2); g.fill();
  }
  g.restore();

  if (mustache !== "none") {
    g.save();
    g.translate(X(0), Yc(-0.095));
    g.lineJoin = "round"; g.lineCap = "round";
    if (mustache === "thick") {
      g.fillStyle = hairColor; g.strokeStyle = ink; g.lineWidth = L(0.017);
      g.beginPath();
      g.moveTo(0, -L(0.042));
      g.bezierCurveTo(L(0.09), -L(0.05), L(0.15), L(0.005), L(0.145), L(0.066));
      g.quadraticCurveTo(L(0.108), L(0.078), L(0.07), L(0.038));
      g.quadraticCurveTo(0, L(0.048), -L(0.07), L(0.038));
      g.quadraticCurveTo(-L(0.108), L(0.078), -L(0.145), L(0.066));
      g.bezierCurveTo(-L(0.15), L(0.005), -L(0.09), -L(0.05), 0, -L(0.042));
      g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = L(0.009);
      for (const tx of [-0.07, -0.032, 0.032, 0.07]) {
        g.beginPath(); g.moveTo(L(tx), -L(0.022)); g.lineTo(L(tx * 1.1), L(0.02)); g.stroke();
      }
    } else if (mustache === "handlebar") {
      g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = L(0.016);
      g.beginPath();
      g.moveTo(0, -L(0.014));
      g.quadraticCurveTo(L(0.065), -L(0.032), L(0.125), L(0.004));
      g.quadraticCurveTo(L(0.162), L(0.014), L(0.168), -L(0.032));
      g.quadraticCurveTo(L(0.144), L(0.036), L(0.08), L(0.028));
      g.quadraticCurveTo(L(0.032), L(0.020), 0, L(0.013));
      g.quadraticCurveTo(-L(0.032), L(0.020), -L(0.08), L(0.028));
      g.quadraticCurveTo(-L(0.144), L(0.036), -L(0.168), -L(0.032));
      g.quadraticCurveTo(-L(0.162), L(0.014), -L(0.125), L(0.004));
      g.quadraticCurveTo(-L(0.065), -L(0.032), 0, -L(0.014));
      g.closePath(); g.fill();
    } else if (mustache === "pencil") {
      g.strokeStyle = ink; g.lineWidth = L(0.018);
      g.beginPath();
      g.moveTo(-L(0.10), L(0.015));
      g.quadraticCurveTo(-L(0.042), -L(0.015), 0, -L(0.005));
      g.quadraticCurveTo(L(0.042), -L(0.015), L(0.10), L(0.015));
      g.stroke();
    }
    g.restore();
  }

  if (sweat) {
    g.save();
    g.fillStyle = "#8ae4ff"; g.strokeStyle = ink; g.lineWidth = L(0.017);
    for (const [sx, sy, rot] of [[0.34, 0.20, 0.55], [0.37, 0.04, 0.25], [-0.34, 0.16, -0.5]] as const) {
      g.save(); g.translate(X(sx), Yc(sy)); g.rotate(rot);
      g.beginPath(); g.moveTo(0, -L(0.052)); g.quadraticCurveTo(L(0.038), L(0.018), 0, L(0.042));
      g.quadraticCurveTo(-L(0.038), L(0.018), 0, -L(0.052)); g.closePath();
      g.fill(); g.stroke(); g.restore();
    }
    g.restore();
  }

  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  faceCacheV5.set(key, t);
  return t;
}

const pillTexCache = new Map<V5Outfit, THREE.CanvasTexture>();
function pillOutfitTexV5(outfit: V5Outfit) {
  let t = pillTexCache.get(outfit);
  if (t) return t;
  const W = 2048, H = 1024, HW = 1024;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const ink = INKC;

  if (outfit === "prisoner") {
    // Base + vertical pinstripes across BOTH front and back
    g.fillStyle = "#e67424"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#f4a154";
    for (let x = 32; x < W; x += 64) g.fillRect(x, 0, 14, H);
    // Front only (0..1024): V-neck, zip, buttons, inmate pocket "04"
    g.fillStyle = "#f5f5f2";
    g.beginPath(); g.moveTo(410, 0); g.lineTo(614, 0); g.lineTo(512, 165); g.closePath(); g.fill();
    g.strokeStyle = ink; g.lineWidth = 14; g.stroke();
    g.beginPath(); g.moveTo(512, 165); g.lineTo(512, 860); g.stroke();
    g.fillStyle = "#ffffff";
    for (const by of [280, 440, 600]) { g.beginPath(); g.arc(512, by, 18, 0, Math.PI * 2); g.fill(); g.stroke(); }
    g.fillStyle = "#d96518"; g.strokeStyle = ink; g.lineWidth = 12;
    g.fillRect(600, 260, 155, 130); g.strokeRect(600, 260, 155, 130);
    g.fillStyle = "#ffffff"; g.font = "900 68px Arial, sans-serif"; g.textAlign = "center";
    g.fillText("04", 678, 352);
    // Belt wraps 360° around front & back; buckle on front only
    g.fillStyle = "#3a281d"; g.fillRect(0, 775, W, 92);
    g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(-10, 775, W + 20, 92);
    g.fillStyle = "#d9dde4"; g.fillRect(455, 765, 114, 112); g.strokeRect(455, 765, 114, 112);
  } else if (outfit === "warden") {
    g.fillStyle = "#c9b27c"; g.fillRect(0, 0, W, H);
    // Front only: V-neck, tie, pockets, gold star badge
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(400, 0); g.lineTo(624, 0); g.lineTo(512, 190); g.closePath(); g.fill();
    g.strokeStyle = ink; g.lineWidth = 14; g.stroke();
    g.fillStyle = "#4d3826";
    g.beginPath(); g.moveTo(485, 35); g.lineTo(539, 35); g.lineTo(548, 350); g.lineTo(512, 410); g.lineTo(476, 350); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#b59d67"; g.strokeStyle = ink; g.lineWidth = 12;
    g.fillRect(235, 290, 165, 145); g.strokeRect(235, 290, 165, 145);
    g.fillRect(624, 290, 165, 145); g.strokeRect(624, 290, 165, 145);
    g.fillStyle = "#f5c518"; g.beginPath(); g.arc(706, 362, 44, 0, Math.PI * 2); g.fill(); g.stroke();
    // Back yoke seam detail (subtle clean shirt back on 1024..2048)
    g.strokeStyle = "rgba(33,30,36,0.28)"; g.lineWidth = 8;
    g.beginPath(); g.moveTo(HW + 40, 210); g.lineTo(W - 40, 210); g.stroke();
    // 360° leather belt + front buckle
    g.fillStyle = "#3f2c1f"; g.fillRect(0, 760, W, 100);
    g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(-10, 760, W + 20, 100);
    g.fillStyle = "#f5c518"; g.fillRect(445, 748, 134, 124); g.strokeRect(445, 748, 134, 124);
  } else if (outfit === "guard") {
    g.fillStyle = "#2b4d87"; g.fillRect(0, 0, W, H);
    // Front only: white V collar + diagonal leather sash + gold badge
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(415, 0); g.lineTo(609, 0); g.lineTo(512, 165); g.closePath(); g.fill();
    g.strokeStyle = ink; g.lineWidth = 14; g.stroke();
    g.save();
    g.fillStyle = "#7a4c28"; g.strokeStyle = ink; g.lineWidth = 14;
    // Front diagonal sash (right shoulder to left hip)
    g.beginPath(); g.moveTo(760, 0); g.lineTo(860, 0); g.lineTo(290, 790); g.lineTo(190, 790); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = "#f2c144";
    for (let i = 0; i < 6; i++) {
      const k = 0.14 + i * 0.14;
      g.beginPath(); g.arc(810 * (1 - k) + 240 * k, 790 * k, 12, 0, Math.PI * 2); g.fill();
    }
    // Back diagonal sash continuing cleanly across the back (1024..2048)!
    g.fillStyle = "#7a4c28";
    g.beginPath(); g.moveTo(HW + 164, 0); g.lineTo(HW + 264, 0); g.lineTo(HW + 834, 790); g.lineTo(HW + 734, 790); g.closePath();
    g.fill(); g.stroke();
    g.restore();
    // Front badge only
    g.fillStyle = "#f5c518"; g.strokeStyle = ink; g.lineWidth = 12;
    g.fillRect(250, 260, 110, 125); g.strokeRect(250, 260, 110, 125);
    // 360° belt + front silver buckle
    g.fillStyle = "#231e24"; g.fillRect(0, 765, W, 98);
    g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(-10, 765, W + 20, 98);
    g.fillStyle = "#d8dce6"; g.fillRect(450, 755, 124, 118); g.strokeRect(450, 755, 124, 118);
  } else {
    g.fillStyle = "#242a3a"; g.fillRect(0, 0, W, H);
    // Front teal center shirt strip only
    g.fillStyle = "#2cb5b8"; g.fillRect(410, 0, 204, 780);
    g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(410, -10, 204, 790);
    // Hi-vis stripes on front sides & continuous across back
    g.fillStyle = "#f5c518";
    g.fillRect(0, 440, 410, 56); g.strokeRect(-10, 440, 420, 56);
    g.fillRect(614, 440, 410, 56); g.strokeRect(614, 440, 420, 56);
    g.fillRect(0, 575, 410, 56); g.strokeRect(-10, 575, 420, 56);
    g.fillRect(614, 575, 410, 56); g.strokeRect(614, 575, 420, 56);
    g.fillRect(HW, 440, HW, 56); g.strokeRect(HW, 440, HW + 10, 56);
    g.fillRect(HW, 575, HW, 56); g.strokeRect(HW, 575, HW + 10, 56);
    // Front ID card only
    g.fillStyle = "#ffffff"; g.fillRect(655, 225, 130, 155); g.strokeRect(655, 225, 130, 155);
    g.fillStyle = "#2cb5b8"; g.fillRect(675, 250, 90, 58);
    // 360° belt + front buckle
    g.fillStyle = "#181a22"; g.fillRect(0, 770, W, 95); g.strokeRect(-10, 770, W + 20, 95);
    g.fillStyle = "#f5c518"; g.fillRect(455, 760, 114, 114); g.strokeRect(455, 760, 114, 114);
  }

  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  pillTexCache.set(outfit, t);
  return t;
}

function addStickCurve(pts: THREE.Vector3[], radius: number, parent: THREE.Object3D) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 16, radius, 10, false);
  const m = new THREE.Mesh(geo, stickMatV5());
  m.castShadow = true;
  m.userData.geo = true;
  parent.add(m);
  for (const p of [pts[0], pts[pts.length - 1]]) {
    const cap = new THREE.Mesh(G.sphere, stickMatV5());
    cap.position.copy(p); cap.scale.setScalar(radius);
    parent.add(cap);
  }
}

/** Headgear & Hair with full 360° wrap (consistent across Front, Back, Left, Right, and 3/4 views!) */
function buildHeadgearV5(
  head: THREE.Object3D,
  sty: V5Style,
  light: V5Lighting,
  add: (geo: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D, ink?: boolean) => THREE.Mesh,
) {
  const R = V5.headR;
  const hair: V5Hair = sty.hair ?? "bald";
  const hairM = makeRefCelMat(solidTex(sty.hairColor ?? "#3a2518"), light, false, false);

  if (hair === "receding") {
    // Full 360° receding fringe wrapping cleanly around left, right, and back of skull
    for (const s of [-1, 1]) {
      const tuft = add(G.sphere, hairM, head, true);
      tuft.position.set(s * 0.94 * R, 0.18 * R, -0.06 * R);
      tuft.scale.set(0.24 * R, 0.34 * R, 0.32 * R);
      tuft.rotation.z = -s * 0.16;
    }
    const backFringe = add(G.sphere, hairM, head, true);
    backFringe.position.set(0, 0.18 * R, -0.46 * R);
    backFringe.scale.set(0.86 * R, 0.36 * R, 0.24 * R);
  } else if (hair === "spiky" || hair === "swoop") {
    // Full 360° sculpted hair cap matching headZ = 0.56 so back & side profiles look clean!
    const base = add(G.sphere, hairM, head, true);
    base.position.set(0, 0.52 * R, -0.08 * R);
    base.scale.set(1.02 * R, 0.54 * R, 0.54 * R);
    if (hair === "spiky") {
      for (let i = -2; i <= 2; i++) {
        const sp = add(G.cone, hairM, head, true);
        sp.position.set(i * 0.28 * R, 0.98 * R - Math.abs(i) * 0.05 * R, -0.02 * R);
        sp.scale.set(0.22 * R, 0.42 * R, 0.22 * R);
        sp.rotation.z = -i * 0.24;
      }
    } else {
      const sw = add(G.sphere, hairM, head, true);
      sw.position.set(0.12 * R, 0.86 * R, 0.04 * R);
      sw.scale.set(0.86 * R, 0.34 * R, 0.46 * R);
      sw.rotation.z = -0.16;
      const sideBang = add(G.sphere, hairM, head, true);
      sideBang.position.set(-0.56 * R, 0.66 * R, 0.10 * R);
      sideBang.scale.set(0.38 * R, 0.24 * R, 0.28 * R);
      sideBang.rotation.z = 0.32;
    }
  }

  if (sty.hat === "officer") {
    const capM = makeRefCelMat(solidTex("#20304f"), light, false, false);
    const brimM = makeRefCelMat(solidTex("#191e2b"), light, false, false);
    const goldM = makeRefCelMat(solidTex("#f5c518"), light, false, false);
    const crown = add(G.cyl, capM, head, true);
    crown.position.set(0, 0.92 * R, -0.02 * R);
    crown.scale.set(0.96 * R, 0.36 * R, 0.62 * R);
    const band = add(G.cyl, goldM, head, false);
    band.position.set(0, 0.77 * R, -0.02 * R);
    band.scale.set(0.99 * R, 0.07 * R, 0.64 * R);
    const brim = add(G.cyl, brimM, head, true);
    brim.position.set(0.06 * R, 0.73 * R, 0.26 * R);
    brim.scale.set(1.16 * R, 0.06 * R, 0.64 * R);
    const badge = add(G.sphere, goldM, head, true);
    badge.position.set(0, 0.96 * R, 0.60 * R);
    badge.scale.set(0.13 * R, 0.14 * R, 0.08 * R);
  }
}

function resolveLighting(sty: V5Style): V5Lighting {
  if (sty.lighting) return sty.lighting;
  if (sty.env) return V5_ENV_LIGHTING[sty.env];
  const n = sty.night ?? 0;
  const base = n > 0.5 ? V5_ENV_LIGHTING.moonlit : V5_ENV_LIGHTING.daylight;
  return sty.lightDir ? { ...base, dir: sty.lightDir } : base;
}

export function buildToonV5(pose: V5Pose, sty: V5Style = {}): THREE.Group {
  const root = new THREE.Group();
  const out = outlineV5();
  const outfit: V5Outfit = sty.outfit ?? "prisoner";
  const mustache: V5Mustache = sty.mustache ?? "none";
  const hairC = sty.hairColor ?? "#3a2518";
  const skinColor = sty.skinColor ?? DEFAULT_SKIN;
  const light = resolveLighting(sty);

  const add = (geo: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = root, ink = false) => {
    const me = new THREE.Mesh(geo, m);
    me.castShadow = true;
    parent.add(me);
    if (ink) {
      const o = new THREE.Mesh(geo, out);
      o.castShadow = false;
      me.add(o);
    }
    return me;
  };

  const down = new THREE.Vector3(0, -V5.drop, 0);
  const hips = v3(pose.hips).add(down);
  const [ax, az] = pose.lean ?? [0, 0];
  const dir = new THREE.Vector3(Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az) * Math.cos(ax)).normalize();
  const g = pose.turn;
  const front = new THREE.Vector3(Math.sin(g), 0, Math.cos(g));
  const right = new THREE.Vector3(-Math.cos(g), 0, Math.sin(g));
  const along = (h: number) => hips.clone().addScaledVector(dir, h);

  const shR = along(V5.shoulderH).addScaledVector(right, V5.shoulderX);
  const shL = along(V5.shoulderH).addScaledVector(right, -V5.shoulderX);
  const hpR = along(0.08).addScaledVector(right, V5.hipX);
  const hpL = along(0.08).addScaledVector(right, -V5.hipX);

  const dn = new THREE.Vector3(0, -0.35, 0);
  const pER = pose.elbowPoleR ? v3(pose.elbowPoleR) : front.clone().multiplyScalar(-0.4).addScaledVector(right, 0.8).add(dn);
  const pEL = pose.elbowPoleL ? v3(pose.elbowPoleL) : front.clone().multiplyScalar(-0.4).addScaledVector(right, -0.8).add(dn);
  const pKR = pose.kneePoleR ? v3(pose.kneePoleR) : front.clone().addScaledVector(right, 0.2);
  const pKL = pose.kneePoleL ? v3(pose.kneePoleL) : front.clone().addScaledVector(right, -0.2);

  const hR = v3(pose.handR).add(down), hL = v3(pose.handL).add(down);
  const aR = ik2(shR, hR, V5.upperArm, V5.forearm, pER);
  const aL = ik2(shL, hL, V5.upperArm, V5.forearm, pEL);

  const ank = (f: Pose3["footR"]) => v3(f.p).add(new THREE.Vector3(0, V5.ankleUp, 0));
  const lR = ik2(hpR, ank(pose.footR), V5.thigh, V5.shin, pKR);
  const lL = ik2(hpL, ank(pose.footL), V5.thigh, V5.shin, pKL);

  // --- 1. SLEEK BEAN/PILL TORSO WITH ENVIRONMENT CEL-GLOW + CHIN CONTACT AO ---
  const torsoQ = new THREE.Quaternion().setFromUnitVectors(Y, dir).multiply(new THREE.Quaternion().setFromAxisAngle(Y, g));
  const pillMat = makeRefCelMat(pillOutfitTexV5(outfit), light, false, true);
  const torso = add(pillTorsoGeoV5(), pillMat, root, true);
  torso.position.copy(hips); torso.quaternion.copy(torsoQ);

  // --- 2. SLIM MATTE-CHARCOAL STICK ARMS + C-MITTEN TEARDROP NUB HANDS ---
  for (const [sh, a, grip] of [[shR, aR, pose.gripR], [shL, aL, pose.gripL]] as const) {
    addStickCurve([sh, a.joint, a.tip], V5.limbR, root);
    const nub = new THREE.Mesh(G.sphere, stickMatV5());
    nub.position.copy(a.tip);
    nub.scale.set(V5.limbR * 1.9, V5.limbR * 2.2, V5.limbR * 1.6);
    nub.castShadow = true;
    root.add(nub);
    if (grip === "point") {
      const fd = a.tip.clone().sub(a.joint).normalize();
      addStickCurve([a.tip, a.tip.clone().addScaledVector(fd, 0.11)], V5.limbR * 0.72, root);
    }
  }

  // --- 3. LONG SLIM STICK LEGS + HORIZONTAL L-BEND STICK FEET ---
  for (const [hp, l, foot] of [[hpR, lR, pose.footR], [hpL, lL, pose.footL]] as const) {
    const gy = foot.p[1] + 0.02;
    const fw = new THREE.Vector3(Math.sin(foot.heading), 0, Math.cos(foot.heading));
    const anklePos = new THREE.Vector3(l.tip.x, gy, l.tip.z);
    addStickCurve([hp, l.joint, anklePos], V5.limbR, root);
    const toePos = anklePos.clone().addScaledVector(fw, 0.16);
    addStickCurve([anklePos, toePos], V5.limbR * 0.96, root);
  }

  // --- 4. ORGANIC PEBBLE-OVAL HEAD (ZERO NECK GAP) + ENVIRONMENT CEL-GLOW + COOL LIGHT SKIN ---
  const head = new THREE.Group();
  const hc = pose.head ?? {};
  head.position.copy(along(V5.torsoH + V5.headR * 0.85)).add(new THREE.Vector3(hc.dx ?? 0, hc.dy ?? 0, 0));
  head.rotation.set(0, 0, 0);
  head.rotateY(g + (hc.turn ?? 0));
  head.rotateX(-(pose.nod ?? 0));
  head.rotateZ(hc.tilt ?? 0);
  root.add(head);

  const skullMat = makeRefCelMat(headBaseTexV5(sty.hat === "officer", skinColor), light, true, false);
  add(headGeoV5(), skullMat, head, true);

  const faceM = new THREE.MeshBasicMaterial({
    map: faceTexV5(
      { ...pose.face, brow: pose.brow },
      mustache,
      hairC,
      !!sty.glasses,
      !!sty.sweat,
      !!sty.intenseEyes,
    ),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
  faceM.userData.own = true;
  const fc = new THREE.Mesh(faceCapV5(), faceM);
  head.add(fc);

  buildHeadgearV5(head, sty, light, add);

  const cs = contactShadow();
  const fr = pose.footR.p, fl = pose.footL.p;
  const spread = Math.hypot(fr[0] - fl[0], fr[2] - fl[2]);
  cs.position.set((fr[0] + fl[0]) / 2, Math.min(fr[1], fl[1]) + 0.002, (fr[2] + fl[2]) / 2);
  cs.scale.set(0.72 + spread * 0.62, 0.45 + spread * 0.42, 1);
  root.add(cs);

  return root;
}

export function disposeToonV5(g: THREE.Object3D) {
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (m.userData.geo) m.geometry.dispose();
    const mm = m.material as THREE.Material;
    if (mm && mm.userData.own) mm.dispose();
  });
}
