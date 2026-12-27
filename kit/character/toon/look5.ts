// KIT · TOON LOOK v5 (v5.3 APPROVED 2026-12-14): REVERSE-ENGINEERED 2.5D CHARACTER ARCHITECTURE
// Proportions: Head 0.27H (1.09:1 organic pebble-oval, Z=0.56), Zero Neck,
// Pill Torso 0.34H (narrower than head: headW:torsoW ≈ 1.35:1, Z=0.52), Long Slim Stick Limbs (0.39H),
// L-bend Stick Feet, C-Mitten Nub Hands, Cool Light Skin (#f0e2d8), Environment-Aware 2-Stop Cel-Glow + Chin AO.
import * as THREE from "three";
import { ik2, type Pose3, type Face, type V3 } from "../skeleton";
import { contactShadow, buildHat, mat2, type ToonHat } from "./look2";

import { ricModel, ricJoint, stitchHem } from "./ric/model";

export type RigOpts = {
  ric?: boolean;
  /** cloth cel shading: hue-preserving deeper shadows (not grey), a crisper terminator, a soft sheen band, darker toward the hem */ celV2?: boolean;
  /** v5-native painted outfits for pinshirt, hoodie, dress (others keep their kit paint): seams, collar, pockets, buttons, belt/sash, pattern */ outfitsV2?: boolean;
  /** face structure: rounder, fuller head; thicker ink; features lower and closer (eyes, brows, mouth) like the reference */ faceV2?: boolean;
  /** bolder outfit detail (lines, buttons, collar) so it reads at short-video size */ bold?: boolean;
  /** flat white faces like the reference: little gloss, a soft cool far-side shade */ flatFace?: boolean;
  /** the key light comes from the scene sun's side (biased toward the camera so faces stay lit) instead of a fixed direction */ sunKey?: boolean;
};
let RO: RigOpts = {};
/** look v6 = v5 + every upgrade (tent_hideout R&D iter17, scored 74.0 vs 71.3; merged into the kit 2026-12-15) */
export const RIG_V6: RigOpts = { celV2: true, outfitsV2: true, faceV2: true, bold: true, flatFace: true, sunKey: true };


export type V5Outfit = "prisoner" | "warden" | "guard" | "tech";
export type V5Hair = "bald" | "none" | "receding" | "spiky" | "swoop" | "short" | "bob" | "bun" | "curly" | "ponytail" | "long" | "pigtails" | "widow";
export type V5Mustache = "none" | "thick" | "handlebar" | "pencil";
export type V5Hat = ToonHat | "officer" | "helmet" | "tricorn" | "none";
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

export type V5StyleInput = {
  vectorPreview?: boolean;
  seed?: number;
  width?: number;
  outfit?: string;
  hair?: V5Hair;
  hairColor?: string;
  mustache?: V5Mustache;
  hat?: V5Hat | null;
  hatColor?: string;
  gear?: string[];
  glasses?: boolean;
  sweat?: boolean;
  intenseEyes?: boolean;
  /** a girl's look (2026-12-16): eyelashes and blush on the face */ lashes?: boolean;
  /** the vampire (2026-12-17, dracula_castle, after the user's reference): a black cape lined red with a tall standing collar,
   *  grey pointed ears, fangs with a small red drip. Pair with hair "widow" and outfit "vampire". */ vampire?: boolean;
  /** a zombie type (2026-12-17, zombie_dhaba, after the user's reference sheet): face details, glowing eyes and 3D extras.
   *  classic · decayed (half skull) · radiation (green glow, slime) · mutant (pink growths, claws) · fire (cracked lava skin, flames)
   *  · frozen (icicles, frost) · swamp (slime, moss) · infected (pink tumours, veins) · armored (cyborg half face, red eye, pads)
   *  · boss (red eyes, jagged teeth, spikes, fur collar; add vampire: true for the cape) */ zombie?: "classic" | "decayed" | "radiation" | "mutant" | "fire" | "frozen" | "swamp" | "infected" | "armored" | "boss";
  /** torn, stained clothes (zombies) */ torn?: boolean;
  /** skirt length (1 = knee, 2.1 = ankle: a saree) and flare (1 = flared, 0.03 = straight: shorts) */ skirtLen?: number; skirtFlare?: number;
  /** a flared skirt from the waist to the knee, in this colour */ skirt?: string;
  /** the "dress" outfit's colour (v6 painted dress; default purple) */ dressColor?: string;
  /** a hair bow (or clip) on the right side, in this colour */ hairBow?: string;
  skin?: string;
  skinColor?: string;
  env?: V5EnvPreset;
  lighting?: V5Lighting;
  lightDir?: V3;
  night?: number;
};

export type V5PoseInput = Pose3 & {
  gripR?: "fist" | "point" | "open";
  gripL?: "fist" | "point" | "open";
  nod?: number;
  brow?: number;
  handsWorld?: boolean;
  fx?: "pop" | "question" | null;
};

export type KitOutfitPaint = (
  r: (u0: number, u1: number, v0: number, v1: number, c: string) => void,
  g: CanvasRenderingContext2D,
) => void;

/** Reverse-engineered proportion constants (normalized to skeletal rig scale) */
export const V5 = {
  headR: 0.455,     // Head H ≈ 0.87, Head W ≈ 0.99 (1.13:1 organic pebble-oval)
  headZ: 0.56,      // Compressed 3D ellipsoid depth (consistent across front/3-4/side/back)
  torsoH: 1.04,     // Sleeker bean torso (≈ 1.20x head height)
  torsoW: 0.365,    // Narrower than head (headW:torsoW ≈ 1.35:1)
  torsoZ: 0.52,     // Compressed 3D pill depth (clean side profile)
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

const INKC = "#211e24";       // Lifted warm-charcoal ink (never crushed #000000)
const DEFAULT_SKIN = "#f0e2d8"; // Cool light porcelain skin tone
const Y = new THREE.Vector3(0, 1, 0);
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

/** Uniform medium-bold charcoal ink outline (view-distance compensated) */
const outlineV5 = (() => {
  let plum: THREE.ShaderMaterial | undefined;
  let m: THREE.ShaderMaterial | null = null, mB: THREE.ShaderMaterial | null = null;
  return () => {
    if (RO.faceV2) { if (!mB) { mB = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uInk: { value: 0.041 }, uCol: { value: new THREE.Color("#2a1f1c") } },
      vertexShader: "uniform float uInk; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uInk * (1.0 + 0.002 * -mv.z); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 uCol;\nvoid main(){ gl_FragColor = vec4(uCol,1.0);\n#include <colorspace_fragment>\n}" }); }
      if (RO.ric) {
        if (!plum) {
          plum = mB.clone();
          plum.uniforms.uCol.value.set("#251533");
          plum.uniforms.uInk.value = 0.028;
        }
        return plum;
      }
      return mB; }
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
      uRimAmt: { value: (isHead ? light.rimAmt : light.rimAmt * 0.52) * (RO.flatFace && isHead ? 0.35 : 1) },
      uSpecAmt: { value: (isHead ? light.specAmt : light.specAmt * 0.16) * (RO.flatFace ? (isHead ? 0.12 : 0.4) : 1) },
      uIsHead: { value: isHead ? 1.0 : 0.0 },
      uChinAO: { value: chinAO ? 1.0 : 0.0 },
      uCelV2: { value: RO.celV2 && !isHead ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying float vNormY;
      void main() {
        vUv = uv;
        vNormY = uv.y;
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
      uniform float uCelV2;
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
        float shadowMix = mix(1.0 - smoothstep(-0.18, 0.36, ndl), 1.0 - smoothstep(-0.04, 0.16, ndl), uCelV2);
        // celV2: the shadow is a deeper, richer shade of the SAME hue (the reference), only lightly cooled by the bounce colour
        vec3 deep = pow(tex.rgb, vec3(1.32)) * 0.74;
        vec3 shCol = mix(tex.rgb * uShadowCol, mix(deep, deep * uShadowCol * 1.22, 0.3), uCelV2);
        vec3 col = mix(tex.rgb, shCol, shadowMix * mix(uShadowAmt, 0.95, uCelV2));
        // celV2: cloth a touch darker toward the hem, lighter at the shoulders
        col *= mix(1.0, mix(0.86, 1.04, smoothstep(0.05, 0.75, vNormY)), uCelV2);

        // 2. Chin-to-torso contact Ambient Occlusion (soft darkening directly beneath head on top of pill)
        if (uChinAO > 0.5) {
          float topAO = smoothstep(0.84, 1.0, vNormY);
          col = mix(col, col * uShadowCol * 0.88, topAO * 0.42);
        }

        // 3. Lit-side directional light radiance (color-temperature tinted)
        float lit = smoothstep(0.12, 0.78, ndl);
        col = mix(col, min(vec3(1.0), col * 1.08 + uKeyCol * mix(0.13, 0.04, uCelV2)), lit * (uIsHead > 0.5 ? 0.85 : 0.55));

        // 4. Crisp Fresnel rim light reflection tracing the light-facing edge
        float fres = 1.0 - max(dot(N, V), 0.0);
        float lightMask = smoothstep(0.20, 0.68, ndl);
        float rim = smoothstep(0.36, 0.74, fres) * lightMask;

        // 5. Soft glossy cheek/torso specular reflection highlight
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), uIsHead > 0.5 ? 22.0 : 16.0);
        float specBand = smoothstep(0.28, 0.54, spec);

        col += uKeyCol * (rim * uRimAmt + specBand * uSpecAmt);
        // celV2: a broad soft sheen on the lit upper body (the reference's fabric gloss)
        col += uCelV2 * uKeyCol * 0.09 * smoothstep(0.5, 0.92, ndl) * smoothstep(0.35, 0.85, vNormY);
        gl_FragColor = vec4(min(vec3(1.0), col), tex.a);
        #include <colorspace_fragment>
      }
    `,
  });
  mat.userData.own = true;
  return mat;
}

const ricInk = new THREE.MeshBasicMaterial({ color: "#251533" });
const stickMatV5 = (() => {
  let m: THREE.MeshBasicMaterial | null = null;
  return () => RO.ric ? ricInk : (m ??= new THREE.MeshBasicMaterial({ color: INKC }));
})();

const flatTexCache = new Map<string, THREE.CanvasTexture>();
function solidTex(hex: string) {
  let t = flatTexCache.get(hex);
  if (t) return t;
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!;
  g.fillStyle = hex;
  g.fillRect(0, 0, 16, 16);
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
 * - Subtle cheek fullness below equator (y ≈ -0.22), gently rounded soft jawline/chin
 * - Consistent 3D depth Z=0.56 across front, 3/4, left, right, and back views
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
      p.setXYZ(
        i,
        d.x * 1.07 * cheekBoost * V5.headR * 1.012,
        d.y * 0.96 * chinSoft * V5.headR * 1.012,
        d.z * V5.headZ * V5.headR * 1.022,
      );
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
 * - 2048x1024 split front (u ∈ [0, 0.5]) / back (u ∈ [0.5, 1.0]) UV map
 */
/** the skirt: an open flared cone, top at the waist (y 0) down to y −0.62, waist radius a touch wider than the torso */
/** a skirt: len 1 = the flared knee skirt; 2.1 = a saree to the ankle; 0.4 + flare 0.03 = a pair of shorts (2026-12-17) */
const skirtGeoV5 = (() => {
  const cache = new Map<string, THREE.BufferGeometry>();
  return (len = 1, flare = 1) => {
    const key = `${len}|${flare}`; let g = cache.get(key); if (g) return g;
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(V5.torsoW * 1.02 + (0.26 * t + 0.05 * t * t) * flare, -0.62 * len * t)); }
    g = new THREE.LatheGeometry(pts, 40);
    g.scale(1, 1, V5.torsoZ / V5.torsoW * 0.95);
    cache.set(key, g); return g;
  };
})();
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
    // Crisp flat cool-slate cast shadow from cap/hat brim across upper forehead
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
  lashes = false,
  fangs = false,
  zombie: string | null = null,
) {
  const key = JSON.stringify([
    RO.ric && [f.talk, f.mouthX, f.mouthTilt], f.eyes, f.lid, f.blink, f.glint, !!f.shades, f.mouth, f.mouthOpen, f.mouthScale, f.brows, f.look, f.pupil, f.brow, Math.round((f.flush ?? 0) * 10),
    mustache, hairColor, glasses, sweat, intense, !!RO.ric, !!RO.faceV2, lashes, fangs, zombie,
  ]);
  const FV = !!RO.faceV2;
  let t = faceCacheV5.get(key);
  if (t) return t;
  if (faceCacheV5.size > 240) { faceCacheV5.forEach((x) => x.dispose()); faceCacheV5.clear(); }

  const S = 1024, c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const X = (x: number) => S / 2 + x * S;
  const Yc = (y: number) => S / 2 - y * S;
  const L = (d: number) => d * S;

  const ink = RO.ric ? "#251533" : INKC;
  const look = f.look ?? [0, 0];
  const blink = f.blink ?? 0;
  const shock = intense || f.eyes === "O" || (f.pupil ?? 1) < 0.75;
  // faceV2: the reference keeps the features in a tight cluster just above the centre: eyes lower, brows right on top, mouth closer
  const eyeY = RO.ric ? -0.057 : FV ? 0.03 : 0.055;
  const sep = RO.ric ? 0.136 : FV ? 0.118 : 0.125;

  // anger flush (2026-12-16): a red wash that is strongest on the forehead, and a popping vein mark at ≥ 0.5
  const fl = Math.round((f.flush ?? 0) * 10) / 10;
  if (fl > 0) {
    g.save();
    const gr = g.createLinearGradient(0, Yc(0.42), 0, Yc(-0.2));
    gr.addColorStop(0, `rgba(205, 38, 38, ${0.55 * fl})`); gr.addColorStop(0.55, `rgba(225, 60, 55, ${0.3 * fl})`); gr.addColorStop(1, "rgba(225, 60, 55, 0)");
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    if (fl >= 0.5) {
      g.translate(X(0.2), Yc(0.3)); g.strokeStyle = `rgba(190, 20, 30, ${Math.min(1, fl * 1.3)})`; g.lineWidth = L(0.018); g.lineCap = "round";
      for (const r of [0, 1, 2, 3]) { g.save(); g.rotate(r * Math.PI / 2 + 0.3); g.beginPath(); g.moveTo(L(0.012), L(0.012)); g.quadraticCurveTo(L(0.05), L(0.0), L(0.055), L(0.035)); g.stroke(); g.restore(); }
    }
    g.restore();
  }
  // a girl's look: soft pink blush on both cheeks
  if (lashes) {
    g.save(); g.fillStyle = "rgba(244, 128, 150, 0.32)";
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(X(sd * 0.165), Yc(-0.055), L(0.05), L(0.026), 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
  if (RO.ric) {
    for (const side of [-1, 1]) {
      g.save();
      g.translate(X(side * 0.285), Yc(-0.132));
      g.scale(1, 11 / 19);
      const blush = g.createRadialGradient(0, 0, 0, 0, 0, L(0.15));
      blush.addColorStop(0, "rgba(255,141,139,0.46)");
      blush.addColorStop(1, "rgba(255,141,139,0)");
      g.fillStyle = blush;
      g.fillRect(-160, -160, 320, 320);
      g.restore();
    }
  }
  // Subtle soft cheek shadow accent on left cheek
  if (!shock && !lashes) {
    g.save();
    g.fillStyle = "rgba(150, 140, 152, 0.22)";
    g.beginPath();
    g.ellipse(X(-0.155), Yc(-0.045), L(0.052), L(0.024), 0.18, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  for (const side of [-1, 1]) {
    const cx = side * sep + look[0] * 0.015;
    const cy = eyeY - look[1] * 0.012;
    g.save();
    g.translate(X(cx), Yc(cy));

    if (RO.ric && blink < 0.85) g.scale(1, 1 - blink);
    if (f.eyes === "line" || blink > 0.85) {
      g.strokeStyle = ink; g.lineWidth = L(0.025); g.lineCap = "round";
      g.beginPath(); g.arc(0, -L(0.01), L(0.058), Math.PI * 0.12, Math.PI * 0.88); g.stroke();
    } else if (f.eyes === "arc") {
      g.strokeStyle = ink; g.lineWidth = L(0.025); g.lineCap = "round";
      g.beginPath(); g.arc(0, L(0.02), L(0.056), Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    } else if (f.eyes === "chevron") {
      g.strokeStyle = ink; g.lineWidth = L(0.025); g.lineCap = "round";
      g.beginPath(); g.moveTo(-side * L(0.045), -L(0.032)); g.lineTo(side * L(0.035), 0); g.lineTo(-side * L(0.045), L(0.032)); g.stroke();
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
      g.beginPath(); g.arc((RO.ric ? -side * L(0.025) : 0) + look[0] * L(0.02), -look[1] * L(0.02), L(0.024), 0, Math.PI * 2); g.fill();
    } else {
      const rx = L(RO.ric ? 0.039 : FV ? 0.047 : 0.042), ry = L(RO.ric ? 0.061 : FV ? 0.056 : 0.048);
      const lidRatio = Math.min(0.62, Math.max(RO.ric ? 0 : 0.28, f.eyes === "moon" ? 0.48 : (f.lid ?? 0.42)));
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
      if (lashes) { g.lineWidth = L(0.016); for (const k of [0, 1, 2]) { const x0 = side * rx * (1.5 - 0.42 * k); g.beginPath(); g.moveTo(x0, ly); g.lineTo(x0 + side * L(0.03 - 0.006 * k), ly - L(0.04 - 0.006 * k)); g.stroke(); } }
    }
    if (lashes && shock) { g.strokeStyle = ink; g.lineWidth = L(0.016); g.lineCap = "round"; const r = L(0.092);
      for (const k of [0, 1, 2]) { const a = -Math.PI / 2 + side * (0.55 + 0.3 * k); g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4); g.stroke(); } }
    g.restore();

    const b = f.brows;
    if (b !== null) {
      const ang = ((b?.ang ?? -0.05) + (f.brow ?? 0) * side * 0.4) * 1.35;
      const hy = ((b?.height ?? 0) * 1.2 + (f.brow ?? 0) * side * 0.02);
      g.save();
      g.translate(X(side * (FV ? 0.122 : 0.132)), Yc((RO.ric ? 0.077 : FV ? 0.128 : 0.168) + hy));
      g.rotate(-side * ang);
      g.strokeStyle = ink; g.lineWidth = L(FV ? 0.042 : 0.034); g.lineCap = "round";
      const bw = FV ? 0.07 : 0.062; g.beginPath(); g.moveTo(-L(bw), L(0.005)); g.quadraticCurveTo(0, -L(FV ? 0.006 : 0.012), L(bw), L(0.005)); g.stroke();
      g.restore();
    }
  }

  if (glasses) {
    g.save();
    g.strokeStyle = ink; g.lineWidth = L(0.020);
    for (const side of [-1, 1]) {
      const gx = X(side * sep), gy = Yc(eyeY);
      g.fillStyle = f.shades ? "rgba(18, 20, 26, 0.96)" : (f.glint ?? 0) > 0 ? `rgba(255, 255, 255, ${0.22 + 0.78 * (f.glint ?? 0)})` : "rgba(180, 225, 255, 0.22)";   /* shades: dark sunglasses lenses */   // glint: the lenses flash white (anime "assassin mode")
      g.beginPath(); g.arc(gx, gy, L(0.102), 0, Math.PI * 2); g.fill(); g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = L(0.013); g.lineCap = "round";
      g.beginPath(); g.moveTo(gx - L(0.05), gy - L(0.04)); g.lineTo(gx - L(0.018), gy - L(0.068)); g.stroke();
      g.strokeStyle = ink; g.lineWidth = L(0.020);
    }
    g.beginPath(); g.moveTo(X(-sep + 0.102), Yc(eyeY)); g.lineTo(X(sep - 0.102), Yc(eyeY)); g.stroke();
    g.beginPath(); g.moveTo(X(-sep - 0.102), Yc(eyeY)); g.lineTo(X(-0.40), Yc(eyeY + 0.02)); g.stroke();
    g.beginPath(); g.moveTo(X(sep + 0.102), Yc(eyeY)); g.lineTo(X(0.40), Yc(eyeY + 0.02)); g.stroke();
    g.restore();
  if (glasses && (f.glint ?? 0) > 0.5) {   // glint = assassin mode: thick angry brows over the white lenses, dropping to the middle
    g.save(); g.strokeStyle = ink; g.lineWidth = L(0.034); g.lineCap = "round";
    for (const side of [-1, 1]) { g.beginPath(); g.moveTo(X(side * (sep + 0.1)), Yc(eyeY + 0.16)); g.lineTo(X(side * 0.035), Yc(eyeY + 0.085)); g.stroke(); }
    g.restore();
  }
  }

  const ms = f.mouthScale ?? 1.0;
  const mouthY = RO.ric ? (shock || mustache !== "none" ? -0.273 : -0.222) : mustache === "thick" ? -0.195 : mustache === "handlebar" ? -0.185 : FV ? -0.112 : -0.132;
  g.save();
  g.translate(X(0), Yc(mouthY));
  g.lineCap = "round"; g.lineJoin = "round";

  if (RO.ric) {
    g.translate(L(f.mouthX ?? 0), 0);
    g.rotate(-(f.mouthTilt ?? 0));
  }
  if (RO.ric && !intense && (f.mouth === "talk" || f.mouth === "dopen" || f.mouth === "o")) {
    const shape = f.mouth === "talk" ? f.talk : undefined;
    const rx = L((shape ? shape.w / 2 : 0.076) * ms);
    const ry = L(shape ? shape.h / 2 : 0.09 * (f.mouthOpen ?? 1));
    g.fillStyle = "#271425";
    g.beginPath(); g.ellipse(0, 0, rx, Math.max(L(0.012), ry), 0, 0, Math.PI * 2); g.fill();
    g.clip();
    if (shape?.teeth) {
      g.fillStyle = "#ffffff";
      g.fillRect(-rx, -ry, 2 * rx, ry * 0.55);
    }
    if (!shape || shape.tongue) {
      g.fillStyle = "#e03d50";
      g.beginPath(); g.ellipse(0, 0.65 * ry, rx * 0.57, ry * 0.46, 0, 0, Math.PI * 2); g.fill();
    }
  } else if (intense || f.mouth === "teeth") {
    const mw = L(0.088), mh = L(0.064);
    g.fillStyle = "#ffffff";
    g.strokeStyle = ink; g.lineWidth = L(0.022);
    g.beginPath(); g.roundRect(-mw, -mh, mw * 2, mh * 2, L(0.030)); g.fill(); g.stroke();
    g.lineWidth = L(0.013);
    g.beginPath(); g.moveTo(-mw, 0); g.lineTo(mw, 0); g.stroke();
    for (const tx of [-0.45, 0, 0.45]) {
      g.beginPath(); g.moveTo(mw * tx, -mh); g.lineTo(mw * tx, mh); g.stroke();
    }
    if (fangs) {   // two fangs over the lower lip, a small red drip from each
      for (const s of [-1, 1]) {
        g.fillStyle = "#ffffff"; g.strokeStyle = ink; g.lineWidth = L(0.012);
        g.beginPath(); g.moveTo(s * mw * 0.95, mh * 0.6); g.lineTo(s * mw * 0.5, mh * 0.6); g.lineTo(s * mw * 0.74, mh * 1.9); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#c0141c"; g.beginPath(); g.moveTo(s * mw * 0.7, mh * 1.9); g.lineTo(s * mw * 0.78, mh * 1.9); g.lineTo(s * mw * 0.76, mh * 2.8); g.closePath(); g.fill();
        g.beginPath(); g.arc(s * mw * 0.76, mh * 2.9, L(0.011), 0, Math.PI * 2); g.fill();
      }
    }
  } else if (f.mouth === "dopen" || f.mouth === "o") {
    g.fillStyle = ink;
    g.beginPath(); g.ellipse(0, 0, L(0.040), L(0.024), 0.25, 0, Math.PI * 2); g.fill();
  } else if (f.mouth === "dsmile" || f.mouth === "smile" || f.mouth === "laugh") {
    const mw = L(0.105 * ms), mh = L(RO.ric ? 0.07 * (f.mouthOpen ?? (f.mouth === "laugh" ? 1.45 : 0.65)) : f.mouth === "laugh" ? 0.062 : 0.044);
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
    g.translate(X(0), Yc(RO.ric ? -0.169 : -0.095));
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

  if (zombie) zombieFace(g, zombie, { X, Yc, L, sep, eyeY, ink });
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  faceCacheV5.set(key, t);
  return t;
}


// ---------------- look v6 (RigOpts.outfitsV2): v5-native outfits for hoodie, pinshirt, dress (2048x1024: front x 0..1024, back 1024..2048; y = 1024·(1 − v)) ----------------
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); const h = { h: 0, s: 0, l: 0 }; c.getHSL(h); c.setHSL(h.h, Math.min(1, h.s * (k < 1 ? 1.08 : 0.95)), Math.max(0, Math.min(1, h.l * k))); return "#" + c.getHexString(); };
function paintOutfitV2(g: CanvasRenderingContext2D, outfit: string): boolean {
  const W = 2048, H = 1024, ink = "#2a1f1c", vy = (v: number) => H * (1 - v), K = RO.bold ? 1.9 : 1;
  const grad = (top: string, bot: string, v0 = 0, v1 = 1) => { const gr = g.createLinearGradient(0, vy(v1), 0, vy(v0)); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, vy(v1), W, vy(v0) - vy(v1)); };
  const line = (pts: [number, number][], w = 10, col = ink) => { g.strokeStyle = col; g.lineWidth = w * K; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, v], i) => (i ? g.lineTo(x, vy(v)) : g.moveTo(x, vy(v)))); g.stroke(); };
  const poly = (pts: [number, number][], fill: string, w = 10) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([x, v], i) => (i ? g.lineTo(x, vy(v)) : g.moveTo(x, vy(v)))); g.closePath(); g.fill(); if (w) { g.strokeStyle = ink; g.lineWidth = w * K; g.lineJoin = "round"; g.stroke(); } };
  const button = (x: number, v: number, col: string, r = 17) => { g.fillStyle = col; g.strokeStyle = ink; g.lineWidth = 7 * K; g.beginPath(); g.arc(x, vy(v), r * (RO.bold ? 1.6 : 1), 0, Math.PI * 2); g.fill(); g.stroke(); };
  const grain = (a: number) => { let sd = 7; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 9000; i++) { g.fillStyle = R() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.fillRect(R() * W, R() * H, 2 + R() * 3, 2 + R() * 3); } };
  const seams = (col: string) => { for (const x of [40, 984, 1064, 2008]) line([[x, 0.98], [x, 0.24]], 6, col); };
  if (outfit === "pinshirt") {
    const base = "#EC8A32";
    grad(shade(base, 1.08), shade(base, 0.9), 0.2, 1);
    g.globalAlpha = 0.5; g.fillStyle = "#C2661F"; for (let x = 10; x < W; x += 44) g.fillRect(x, 0, 7, vy(0.2)); g.globalAlpha = 1;   // pinstripes
    grain(0.025); seams("rgba(42,31,28,0.35)");
    // collar: two white points, placket and buttons, a chest pocket with a flap
    const cw = RO.bold ? 1.5 : 1; poly([[512, 1 - 0.14 * cw], [512 - 108 * cw, 1.0], [470, 1.0], [512, 0.93]], "#FBFAF5", 9); poly([[512, 1 - 0.14 * cw], [512 + 108 * cw, 1.0], [554, 1.0], [512, 0.93]], "#FBFAF5", 9);
    line([[512, 0.86], [512, 0.27]], 9); line([[540, 0.86], [540, 0.27]], 5, "rgba(42,31,28,0.5)");
    for (let i = 0; i < 4; i++) button(526, 0.8 - i * 0.14, "#FBFAF5");
    poly([[640, 0.74], [770, 0.74], [770, 0.56], [705, 0.53], [640, 0.56]], shade(base, 0.92), 9); line([[640, 0.69], [770, 0.69]], 7);
    // belt with a buckle, trousers
    g.fillStyle = "#262B40"; g.fillRect(0, vy(0.2), W, H - vy(0.2));
    g.fillStyle = "#4a2f1c"; g.fillRect(0, vy(0.27), W, vy(0.2) - vy(0.27)); line([[-10, 0.27], [W + 10, 0.27]], 9); line([[-10, 0.2], [W + 10, 0.2]], 9);
    poly([[470, 0.285], [554, 0.285], [554, 0.185], [470, 0.185]], "#E9B935", 8); g.fillStyle = "#4a2f1c"; g.fillRect(492, vy(0.255), 40, vy(0.215) - vy(0.255));
    line([[1536, 0.98], [1536, 0.3]], 6, "rgba(42,31,28,0.3)"); line([[1100, 0.86], [1972, 0.86]], 7, "rgba(42,31,28,0.4)");   // back pleat, yoke
    return true;
  }
  if (outfit === "hoodie") {
    const base = "#D23630";
    grad(shade(base, 1.08), shade(base, 0.88), 0.26, 1); grain(0.03); seams("rgba(42,31,28,0.35)");
    // hood rim round the neck (front and back), drawstrings with aglets
    poly([[300, 1.0], [400, 0.9], [512, 0.86], [624, 0.9], [724, 1.0]], shade(base, 0.78), 10);
    for (const x of [470, 554]) { const dx = x < 512 ? -8 : 8; line([[x, 0.9], [x + dx, 0.66]], 11, "#F4F0E8"); line([[x, 0.9], [x + dx, 0.66]], 3, "rgba(42,31,28,0.4)"); g.fillStyle = "#9aa0a8"; g.fillRect(x + dx - 9, vy(0.66), 18, 30); }
    poly([[1150, 1.0], [1536, 0.78], [1922, 1.0]], shade(base, 0.8), 10); line([[1536, 0.78], [1536, 0.98]], 6, "rgba(42,31,28,0.4)");
    // kangaroo pocket, ribbed hem band and the grey trousers
    poly([[330, 0.33], [694, 0.33], [640, 0.52], [384, 0.52]], shade(base, 0.93), 10); line([[384, 0.52], [330, 0.36]], 5, "rgba(255,255,255,0.25)");
    g.fillStyle = shade(base, 0.78); g.fillRect(0, vy(0.33), W, vy(0.26) - vy(0.33)); line([[-10, 0.33], [W + 10, 0.33]], 8);
    for (let x = 12; x < W; x += 26) line([[x, 0.325], [x, 0.268]], 4, "rgba(42,31,28,0.35)");
    g.fillStyle = "#6B6E6A"; g.fillRect(0, vy(0.26), W, H - vy(0.26)); line([[-10, 0.26], [W + 10, 0.26]], 9);
    return true;
  }
  if (outfit === "saree") {   // daadi_achaar (2026-12-17): cream saree, a maroon pallu across the chest from the left shoulder, gold borders
    grad("#f6ead0", "#e9d8b2", 0, 1); grain(0.02);
    poly([[250, 1.02], [420, 1.02], [800, 0.28], [640, 0.22]], "#9b2335", 0);
    line([[250, 1.02], [640, 0.22]], 18, "#e2b23c"); line([[420, 1.02], [800, 0.28]], 18, "#e2b23c");
    for (let i = 0; i < 7; i++) { const k = 0.12 + i * 0.12; g.fillStyle = "#e2b23c"; g.beginPath(); g.arc(335 + (720 - 335) * k, vy(1.02 - 0.77 * k), 9, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#e2b23c"; g.fillRect(0, vy(0.07), W, vy(0.03) - vy(0.07)); return true; }
  if (outfit === "vest") {   // daadi_achaar: a white ribbed baniyan (the arms are bare sticks anyway), scoop neck
    grad("#fbfaf5", "#ebe8de", 0, 1); for (let x = 20; x < W; x += 26) line([[x, 0], [x, 0.98]], 2.5, "rgba(150,145,130,0.25)");
    g.fillStyle = "#e9b48f"; g.beginPath(); g.ellipse(512, vy(1.0), 120, 110, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#cfcbbd"; g.lineWidth = 10; g.beginPath(); g.ellipse(512, vy(1.0), 120, 110, 0, 0, Math.PI); g.stroke(); return true; }
  if (outfit === "hazmat") {   // black hazmat suit, yellow straps and a radiation sign
    grad("#26282b", "#16181a", 0, 1); grain(0.02);
    line([[330, 0.95], [400, 0.2]], 34, "#f2c230"); line([[694, 0.95], [624, 0.2]], 34, "#f2c230"); g.fillStyle = "#f2c230"; g.fillRect(0, vy(0.42), W, vy(0.36) - vy(0.42));
    g.fillStyle = "#f2c230"; g.beginPath(); g.arc(512, vy(0.66), 90, 0, Math.PI * 2); g.fill(); g.fillStyle = "#16181a";
    for (let k = 0; k < 3; k++) { const a0 = -Math.PI / 2 + k * (Math.PI * 2 / 3) - 0.5; g.beginPath(); g.moveTo(512, vy(0.66)); g.arc(512, vy(0.66), 78, a0, a0 + 1.0); g.closePath(); g.fill(); }
    g.beginPath(); g.arc(512, vy(0.66), 16, 0, Math.PI * 2); g.fill(); return true; }
  if (outfit === "firefighter") {   // dark turnout coat, reflective yellow stripes, a strap
    grad("#3a2f26", "#221b16", 0, 1); grain(0.03);
    for (const v of [0.46, 0.18]) { g.fillStyle = "#e8d23a"; g.fillRect(0, vy(v + 0.05), W, vy(v) - vy(v + 0.05)); g.fillStyle = "#c9c9c9"; g.fillRect(0, vy(v + 0.032), W, vy(v + 0.018) - vy(v + 0.032)); }
    line([[300, 0.95], [700, 0.3]], 26, "#8a5a2a"); for (let i = 0; i < 4; i++) button(512, 0.82 - i * 0.12, "#c9a040", 14); return true; }
  if (outfit === "puffer") {   // a blue puffer jacket, quilted, white fur trim, a snowflake badge
    grad("#3f68b4", "#2a4c8c", 0, 1); for (let k = 1; k < 8; k++) line([[0, k / 8], [W, k / 8]], 7, "rgba(20,30,60,0.35)");
    line([[512, 0.98], [512, 0.05]], 10, "#d8dde6"); g.fillStyle = "#f1f4f8"; g.fillRect(0, vy(0.06), W, H - vy(0.06));
    g.strokeStyle = "#ffffff"; g.lineWidth = 7; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(700 + Math.cos(a) * 34, vy(0.7) + Math.sin(a) * 34); g.lineTo(700 - Math.cos(a) * 34, vy(0.7) - Math.sin(a) * 34); g.stroke(); } return true; }
  if (outfit === "biohoodie") {   // a purple hoodie with a yellow biohazard sign and a front pocket
    grad("#6a3a8c", "#4a2666", 0, 1); grain(0.025);
    g.fillStyle = "#e8b82a"; g.beginPath(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * (Math.PI * 2 / 3); g.moveTo(512 + Math.cos(a) * 30, vy(0.66) + Math.sin(a) * 30); g.arc(512 + Math.cos(a) * 52, vy(0.66) + Math.sin(a) * 52, 40, 0, Math.PI * 2); } g.fill();
    g.fillStyle = "#6a3a8c"; g.beginPath(); g.arc(512, vy(0.66), 22, 0, Math.PI * 2); g.fill();
    poly([[360, 0.42], [664, 0.42], [700, 0.2], [324, 0.2]], "#5a307a", 8); line([[470, 0.98], [460, 0.78]], 6, "#e9e4f0"); line([[554, 0.98], [564, 0.78]], 6, "#e9e4f0"); return true; }
  if (outfit === "vampire") {   // dracula_castle (after the user's reference): black tailcoat with gold trim, burgundy waistcoat, white cravat, red brooch
    grad("#24202a", "#121016", 0, 1); grain(0.02);
    poly([[372, 0.86], [652, 0.86], [628, 0.3], [512, 0.22], [396, 0.3]], "#6e1824", 9);                       // the waistcoat
    for (let i = 0; i < 3; i++) button(512, 0.64 - i * 0.1, "#E2B64A", 15);
    line([[372, 0.88], [330, 0.6], [350, 0.24]], 12, "#C9A040"); line([[652, 0.88], [694, 0.6], [674, 0.24]], 12, "#C9A040");   // gold lapel trim
    g.fillStyle = "#f4f2ec"; for (const [x, v, r] of [[470, 0.86, 62], [554, 0.86, 62], [512, 0.8, 70], [486, 0.74, 52], [538, 0.74, 52]] as const) { g.beginPath(); g.arc(x, vy(v), r, 0, Math.PI * 2); g.fill(); }
    for (const [x, v] of [[470, 0.86], [554, 0.86], [512, 0.8], [486, 0.74], [538, 0.74]] as const) line([[x - 30, v - 0.02], [x + 30, v - 0.03]], 5, "rgba(42,31,28,0.35)");   // cravat ruffles
    g.fillStyle = "#C9A040"; g.beginPath(); g.arc(512, vy(0.92), 34, 0, Math.PI * 2); g.fill(); g.fillStyle = "#c0141c"; g.beginPath(); g.arc(512, vy(0.92), 22, 0, Math.PI * 2); g.fill();   // the brooch
    line([[1060, 0.12], [2000, 0.12]], 8, "#C9A040");
    return true;
  }
  if (outfit.startsWith("dress")) {
    const base = outfit.length > 5 ? outfit.slice(5) : "#9370CC";
    grad(shade(base, 1.08), shade(base, 0.86), 0, 1); grain(0.025); seams("rgba(42,31,28,0.3)");
    // scoop neckline with a lighter facing, three buttons, a yellow sash with a bow, soft skirt pleats and a hem band
    g.fillStyle = shade(base, 1.18); g.beginPath(); g.ellipse(512, vy(1.0), 150, 110, 0, 0, Math.PI); g.fill(); g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.ellipse(512, vy(1.0), 150, 110, 0, 0, Math.PI); g.stroke();
    for (let i = 0; i < 3; i++) button(512, 0.82 - i * 0.09, "#FBFAF5", 14);
    g.fillStyle = "#E9B935"; g.fillRect(0, vy(0.55), W, vy(0.46) - vy(0.55)); line([[-10, 0.55], [W + 10, 0.55]], 8); line([[-10, 0.46], [W + 10, 0.46]], 8);
    poly([[700, 0.505], [790, 0.57], [790, 0.44]], "#F2C94C", 8); poly([[700, 0.505], [610, 0.57], [610, 0.44]], "#F2C94C", 8); poly([[685, 0.535], [715, 0.535], [715, 0.475], [685, 0.475]], "#D9A520", 7);
    for (const x of [140, 330, 512, 694, 884, 1200, 1400, 1672, 1880]) line([[x, 0.45], [x + ((x % 3) - 1) * 14, 0.13]], 5, "rgba(42,31,28,0.3)");
    g.fillStyle = shade(base, 0.74); g.fillRect(0, vy(0.12), W, H - vy(0.12)); line([[-10, 0.12], [W + 10, 0.12]], 8);
    return true;
  }
  return false;
}

const pillTexCache = new Map<string, THREE.CanvasTexture>();
function pillOutfitTexV5(outfit: string, fallbackPaint?: KitOutfitPaint, torn = false) {
  const ck = outfit + (RO.ric ? "|ric" : "") + (RO.outfitsV2 ? "|v2" : "") + (RO.bold ? "|b" : "") + (torn ? "|torn" : ""); let t = pillTexCache.get(ck);
  if (t) return t;
  const W = 2048, H = 1024, HW = 1024;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const ink = INKC;

  if (RO.outfitsV2 && paintOutfitV2(g, outfit)) { /* painted above */ }
  else if (outfit === "prisoner") {
    g.fillStyle = "#e67424"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#f4a154";
    for (let x = 32; x < W; x += 64) g.fillRect(x, 0, 14, H);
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
    g.fillStyle = "#3a281d"; g.fillRect(0, 775, W, 92);
    g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(-10, 775, W + 20, 92);
    g.fillStyle = "#d9dde4"; g.fillRect(455, 765, 114, 112); g.strokeRect(455, 765, 114, 112);
  } else if (outfit === "warden") {
    g.fillStyle = "#c9b27c"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(400, 0); g.lineTo(624, 0); g.lineTo(512, 190); g.closePath(); g.fill();
    g.strokeStyle = ink; g.lineWidth = 14; g.stroke();
    g.fillStyle = "#4d3826";
    g.beginPath(); g.moveTo(485, 35); g.lineTo(539, 35); g.lineTo(548, 350); g.lineTo(512, 410); g.lineTo(476, 350); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#b59d67"; g.strokeStyle = ink; g.lineWidth = 12;
    g.fillRect(235, 290, 165, 145); g.strokeRect(235, 290, 165, 145);
    g.fillRect(624, 290, 165, 145); g.strokeRect(624, 290, 165, 145);
    g.fillStyle = "#f5c518"; g.beginPath(); g.arc(706, 362, 44, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = "rgba(33,30,36,0.28)"; g.lineWidth = 8;
    g.beginPath(); g.moveTo(HW + 40, 210); g.lineTo(W - 40, 210); g.stroke();
    g.fillStyle = "#3f2c1f"; g.fillRect(0, 760, W, 100);
    g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(-10, 760, W + 20, 100);
    g.fillStyle = "#f5c518"; g.fillRect(445, 748, 134, 124); g.strokeRect(445, 748, 134, 124);
  } else if (outfit === "guard") {
    g.fillStyle = "#2b4d87"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(415, 0); g.lineTo(609, 0); g.lineTo(512, 165); g.closePath(); g.fill();
    g.strokeStyle = ink; g.lineWidth = 14; g.stroke();
    g.save();
    g.fillStyle = "#7a4c28"; g.strokeStyle = ink; g.lineWidth = 14;
    g.beginPath(); g.moveTo(760, 0); g.lineTo(860, 0); g.lineTo(290, 790); g.lineTo(190, 790); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = "#f2c144";
    for (let i = 0; i < 6; i++) {
      const k = 0.14 + i * 0.14;
      g.beginPath(); g.arc(810 * (1 - k) + 240 * k, 790 * k, 12, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "#7a4c28";
    g.beginPath(); g.moveTo(HW + 164, 0); g.lineTo(HW + 264, 0); g.lineTo(HW + 834, 790); g.lineTo(HW + 734, 790); g.closePath();
    g.fill(); g.stroke();
    g.restore();
    g.fillStyle = "#f5c518"; g.strokeStyle = ink; g.lineWidth = 12;
    g.fillRect(250, 260, 110, 125); g.strokeRect(250, 260, 110, 125);
    g.fillStyle = "#231e24"; g.fillRect(0, 765, W, 98);
    g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(-10, 765, W + 20, 98);
    g.fillStyle = "#d8dce6"; g.fillRect(450, 755, 124, 118); g.strokeRect(450, 755, 124, 118);
  } else if (outfit === "tech") {
    g.fillStyle = "#242a3a"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#2cb5b8"; g.fillRect(410, 0, 204, 780);
    g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(410, -10, 204, 790);
    g.fillStyle = "#f5c518";
    g.fillRect(0, 440, 410, 56); g.strokeRect(-10, 440, 420, 56);
    g.fillRect(614, 440, 410, 56); g.strokeRect(614, 440, 420, 56);
    g.fillRect(0, 575, 410, 56); g.strokeRect(-10, 575, 420, 56);
    g.fillRect(614, 575, 410, 56); g.strokeRect(614, 575, 420, 56);
    g.fillRect(HW, 440, HW, 56); g.strokeRect(HW, 440, HW + 10, 56);
    g.fillRect(HW, 575, HW, 56); g.strokeRect(HW, 575, HW + 10, 56);
    g.fillStyle = "#ffffff"; g.fillRect(655, 225, 130, 155); g.strokeRect(655, 225, 130, 155);
    g.fillStyle = "#2cb5b8"; g.fillRect(675, 250, 90, 58);
    g.fillStyle = "#181a22"; g.fillRect(0, 770, W, 95); g.strokeRect(-10, 770, W + 20, 95);
    g.fillStyle = "#f5c518"; g.fillRect(455, 760, 114, 114); g.strokeRect(455, 760, 114, 114);
  } else if (fallbackPaint) {
    // Map standard kit 1024x512 cylindrical outfit paint (front = u[0.25..0.75], back = u[0.75..1] + u[0..0.25])
    // cleanly onto v5's 2048x1024 split front/back pill UV layout.
    const tmp = document.createElement("canvas");
    tmp.width = 1024; tmp.height = 512;
    const tg = tmp.getContext("2d")!;
    const r = (u0: number, u1: number, v0: number, v1: number, col: string) => {
      tg.fillStyle = col;
      tg.fillRect(u0 * 1024, (1 - v1) * 512, (u1 - u0) * 1024, (v1 - v0) * 512);
    };
    fallbackPaint(r, tg);
    // Front half [256..768] -> [0..1024]
    g.drawImage(tmp, 256, 0, 512, 512, 0, 0, HW, H);
    // Back half [768..1024] + [0..256] -> [1024..2048]
    g.drawImage(tmp, 768, 0, 256, 512, HW, 0, HW / 2, H);
    g.drawImage(tmp, 0, 0, 256, 512, HW + HW / 2, 0, HW / 2, H);
  } else {
    g.fillStyle = "#24426B"; g.fillRect(0, 0, W, H);
  }
  if (RO.ric) stitchHem(g);
  if (torn) {   // zombie clothes: dark rips with frayed edges, blood-brown stains, grime (2026-12-17)
    let sd = outfit.length * 131 + 7; const R = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    for (let i = 0; i < 14; i++) { const x = R() * W, y = H * (0.15 + 0.8 * R()), r = 30 + 60 * R(); g.fillStyle = `rgba(${90 + R() * 40 | 0},${20 + R() * 20 | 0},${15 + R() * 10 | 0},${0.45 + 0.3 * R()})`;
      g.beginPath(); for (let k = 0; k <= 9; k++) { const a = (k / 9) * Math.PI * 2, rr = r * (0.6 + 0.6 * R()); k ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); } g.fill(); }
    for (let i = 0; i < 9; i++) { const x = R() * W, y = H * (0.55 + 0.4 * R()), w = 40 + 50 * R(), h = 30 + 60 * R(); g.fillStyle = "#2a1f1c";
      g.beginPath(); g.moveTo(x, y); for (let k = 0; k <= 6; k++) g.lineTo(x + (k / 6) * w, y + (k % 2 ? h : h * 0.3)); g.lineTo(x + w, y); g.closePath(); g.fill(); }
    g.fillStyle = "rgba(60,50,35,0.18)"; for (let i = 0; i < 400; i++) g.fillRect(R() * W, R() * H, 6 + 14 * R(), 4 + 8 * R());
  }

  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  pillTexCache.set(ck, t);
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

/** Headgear & Hair with full 360° wrap (consistent across Front, Back, Left, Right, and 3/4 views) */
function buildHeadgearV5(
  head: THREE.Object3D,
  sty: V5StyleInput,
  light: V5Lighting,
  add: (geo: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D, ink?: boolean) => THREE.Mesh,
) {
  const R = V5.headR;
  const hair: V5Hair = sty.hair ?? "bald";
  const hairM = makeRefCelMat(solidTex(sty.hairColor ?? "#3a2518"), light, false, false);

  if (sty.vampire) {   // grey pointed ears, swept back
    const earM = makeRefCelMat(solidTex("#9d9a97"), light, false, false);
    for (const s of [-1, 1]) { const ear = add(G.cone, earM, head, true); ear.position.set(s * 1.1 * R, 0.0 * R, -0.02 * R); ear.scale.set(0.16 * R, 0.5 * R, 0.09 * R); ear.rotation.set(-0.3, 0, -s * 0.75); }
  }
  if (hair === "widow") {   // slicked back hair with a widow's peak (dracula_castle)
    const base = add(G.sphere, hairM, head, true); base.position.set(0, 0.5 * R, -0.14 * R); base.scale.set(1.05 * R, 0.6 * R, 0.62 * R);
    const peak = add(G.cone, hairM, head, true); peak.position.set(0, 0.5 * R, 0.47 * R); peak.scale.set(0.36 * R, 0.46 * R, 0.12 * R); peak.rotation.set(Math.PI - 0.55, 0, 0);
    for (const s of [-1, 1]) { const side = add(G.sphere, hairM, head, true); side.position.set(s * 0.7 * R, 0.45 * R, -0.16 * R); side.scale.set(0.3 * R, 0.4 * R, 0.46 * R); }
    const back = add(G.sphere, hairM, head, true); back.position.set(0, 0.2 * R, -0.42 * R); back.scale.set(0.9 * R, 0.5 * R, 0.3 * R);
    return;
  }
  if (hair === "receding") {
    for (const s of [-1, 1]) {
      const tuft = add(G.sphere, hairM, head, true);
      tuft.position.set(s * 0.94 * R, 0.18 * R, -0.06 * R);
      tuft.scale.set(0.24 * R, 0.34 * R, 0.32 * R);
      tuft.rotation.z = -s * 0.16;
    }
    const backFringe = add(G.sphere, hairM, head, true);
    backFringe.position.set(0, 0.18 * R, -0.46 * R);
    backFringe.scale.set(0.86 * R, 0.36 * R, 0.24 * R);
  } else if (hair !== "bald" && hair !== "none") {
    // Full 360° sculpted hair cap matching headZ = 0.56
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
    } else if (hair === "swoop" || hair === "short") {
      const sw = add(G.sphere, hairM, head, true);
      sw.position.set(0.12 * R, 0.86 * R, 0.04 * R);
      sw.scale.set(0.86 * R, hair === "short" ? 0.26 * R : 0.34 * R, 0.46 * R);
      sw.rotation.z = -0.16;
      if (hair === "swoop") {
        const sideBang = add(G.sphere, hairM, head, true);
        sideBang.position.set(-0.56 * R, 0.66 * R, 0.10 * R);
        sideBang.scale.set(0.38 * R, 0.24 * R, 0.28 * R);
        sideBang.rotation.z = 0.32;
      }
    } else if (hair === "bob") {
      for (const s of [-1, 1]) {
        const sideLock = add(G.sphere, hairM, head, true);
        sideLock.position.set(s * 0.90 * R, -0.06 * R, -0.10 * R);
        sideLock.scale.set(0.28 * R, 0.68 * R, 0.44 * R);
      }
      const backBob = add(G.sphere, hairM, head, true);
      backBob.position.set(0, -0.04 * R, -0.42 * R);
      backBob.scale.set(0.92 * R, 0.68 * R, 0.28 * R);
    } else if (hair === "bun") {
      const bun = add(G.sphere, hairM, head, true);
      bun.position.set(0, 0.96 * R, -0.34 * R);
      bun.scale.set(0.34 * R, 0.32 * R, 0.30 * R);
    } else if (hair === "ponytail") {
      const tie = add(G.sphere, hairM, head, true);
      tie.position.set(0, 0.24 * R, -0.58 * R);
      tie.scale.set(0.22 * R, 0.22 * R, 0.22 * R);
      const tail = add(G.sphere, hairM, head, true);
      tail.position.set(0, -0.18 * R, -0.66 * R);
      tail.scale.set(0.20 * R, 0.46 * R, 0.20 * R);
      tail.rotation.x = 0.28;
    } else if (hair === "long" || hair === "pigtails") {
      // a girl's hair (2026-12-16): a full fringe over the forehead, and either long curtains past the shoulders with a long back
      // mass ("long"), or two bunches tied at the sides ("pigtails")
      const fringe = add(G.sphere, hairM, head, true);
      fringe.position.set(0.06 * R, 0.80 * R, 0.30 * R);
      fringe.scale.set(0.90 * R, 0.30 * R, 0.36 * R);
      fringe.rotation.z = -0.1;
      if (hair === "long") {
        for (const s of [-1, 1]) {
          const side = add(G.sphere, hairM, head, true);
          side.position.set(s * 0.92 * R, -0.30 * R, -0.12 * R);
          side.scale.set(0.30 * R, 1.05 * R, 0.46 * R);
          side.rotation.z = s * 0.06;
          const tip = add(G.sphere, hairM, head, true);
          tip.position.set(s * 0.86 * R, -1.18 * R, -0.18 * R);
          tip.scale.set(0.26 * R, 0.34 * R, 0.36 * R);
          tip.rotation.z = -s * 0.35;
        }
        const back = add(G.sphere, hairM, head, true);
        back.position.set(0, -0.42 * R, -0.46 * R);
        back.scale.set(0.98 * R, 1.12 * R, 0.30 * R);
      } else {
        for (const s of [-1, 1]) {
          const tie = add(G.sphere, hairM, head, true);
          tie.position.set(s * 0.98 * R, 0.30 * R, -0.18 * R);
          tie.scale.set(0.16 * R, 0.16 * R, 0.16 * R);
          const bunch = add(G.sphere, hairM, head, true);
          bunch.position.set(s * 1.22 * R, -0.12 * R, -0.22 * R);
          bunch.scale.set(0.26 * R, 0.52 * R, 0.28 * R);
          bunch.rotation.z = s * 0.5;
        }
      }
    } else if (hair === "curly") {
      for (let i = -3; i <= 3; i++) {
        const c = add(G.sphere, hairM, head, true);
        c.position.set(i * 0.26 * R, 0.86 * R - Math.abs(i) * 0.08 * R, 0.02 * R - Math.abs(i) * 0.04 * R);
        c.scale.set(0.24 * R, 0.22 * R, 0.24 * R);
      }
    }
  }

  if (sty.hairBow && hair !== "bald" && hair !== "none") {
    const bowM = makeRefCelMat(solidTex(sty.hairBow), light, false, false);
    for (const s of [-1, 1]) {
      const loop = add(G.sphere, bowM, head, true);
      loop.position.set((0.62 + s * 0.17) * R, 0.92 * R, 0.10 * R);
      loop.scale.set(0.17 * R, 0.13 * R, 0.08 * R);
      loop.rotation.z = s * 0.5 - 0.35;
    }
    const knot = add(G.sphere, bowM, head, true);
    knot.position.set(0.62 * R, 0.92 * R, 0.13 * R);
    knot.scale.set(0.07 * R, 0.07 * R, 0.06 * R);
  }

  const hat = sty.hat;
  if (hat === "officer") {
    const capM = makeRefCelMat(solidTex(sty.hatColor ?? "#20304f"), light, false, false);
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
  } else if (hat === "helmet") {
    // a 1940s steel helmet (ghost_army): a round dome over the crown, a flat brim all round, a chin strap; hatColor = paint
    const helM = makeRefCelMat(solidTex(sty.hatColor ?? "#5F6B3A"), light, false, false);
    const rimM = makeRefCelMat(solidTex(shade(sty.hatColor ?? "#5F6B3A", 0.78)), light, false, false);
    const strapM = makeRefCelMat(solidTex("#6b5530"), light, false, false);
    const dome = add(G.sphere, helM, head, true);
    dome.position.set(0, 0.64 * R, -0.04 * R); dome.scale.set(1.04 * R, 0.62 * R, 1.02 * R);
    const brim = add(G.cyl, rimM, head, true);
    brim.position.set(0, 0.6 * R, -0.03 * R); brim.scale.set(1.2 * R, 0.06 * R, 1.16 * R);
    for (const sx of [-1, 1]) { const st = add(G.cyl, strapM, head, false); st.position.set(sx * 0.93 * R, -0.02 * R, 0.08 * R); st.scale.set(0.04 * R, 0.9 * R, 0.04 * R); st.rotation.z = sx * 0.12; }
  } else if (hat === "tricorn") {
    // an 18th-century tricorn (turtle, 1776): a low felt crown, the brim turned up on three sides (one point to the front),
    // a thin gold edge and a cockade on the left; hatColor = felt
    const felt = sty.hatColor ?? "#26232b", feltM = makeRefCelMat(solidTex(felt), light, false, false), edgeM = makeRefCelMat(solidTex("#d8b25a"), light, false, false);
    const crown = add(G.cyl, feltM, head, true); crown.position.set(0, 0.86 * R, -0.03 * R); crown.scale.set(0.9 * R, 0.34 * R, 0.86 * R);
    for (const a of [Math.PI / 3, Math.PI, -Math.PI / 3]) {
      const piv = new THREE.Group(); piv.rotation.y = a; piv.position.set(0, 0.7 * R, -0.03 * R); head.add(piv);
      const side = add(G.cyl, feltM, piv, true); side.position.set(0, 0.14 * R, 0.7 * R); side.rotation.x = 1.05; side.scale.set(1.02 * R, 0.06 * R, 0.36 * R);
      const edge = add(G.cyl, edgeM, piv, false); edge.position.set(0, 0.29 * R, 0.79 * R); edge.rotation.x = 1.05; edge.scale.set(0.98 * R, 0.035 * R, 0.05 * R); }
    const cock = add(G.sphere, makeRefCelMat(solidTex("#1c1c22"), light, false, false), head, true); cock.position.set(-0.62 * R, 0.98 * R, 0.42 * R); cock.scale.set(0.14 * R, 0.14 * R, 0.06 * R);
  } else if (hat && hat !== "none") {
    // Support all standard kit ToonHat styles (cowboy, bowler, top, beanie, flatcap, miner, railcap)
    const hatGroup = new THREE.Group();
    hatGroup.scale.set(R / 0.45, R / 0.45, (R / 0.45) * 0.66);
    hatGroup.position.set(0, 0.12 * R, 0);
    head.add(hatGroup);
    buildHat(hatGroup, hat, sty.hatColor, add, mat2);
  }
}

function resolveLighting(sty: V5StyleInput): V5Lighting {
  if (sty.lighting) return sty.lighting;
  if (sty.env) return V5_ENV_LIGHTING[sty.env];
  const n = sty.night ?? 0;
  const base = n > 0.5 ? V5_ENV_LIGHTING.moonlit : V5_ENV_LIGHTING.daylight;
  return sty.lightDir ? { ...base, dir: sty.lightDir } : base;
}

export function buildToonV5(
  pose: V5PoseInput,
  sty: V5StyleInput = {},
  fallbackOutfitPaint?: KitOutfitPaint,
  opts: RigOpts = {},
): THREE.Group {
  RO = opts;
  try { return buildV5Inner(pose, sty, fallbackOutfitPaint); } finally { RO = {}; }
}
function buildV5Inner(pose: V5PoseInput, sty: V5StyleInput, fallbackOutfitPaint?: KitOutfitPaint): THREE.Group {
  const root = new THREE.Group();
  const out = outlineV5();
  const ric = RO.ric;
  const width = ric ? Math.max(0.86, Math.min(1.16, sty.width ?? 1)) : 1;
  const outfit = sty.outfit ?? "prisoner";
  const mustache: V5Mustache = sty.mustache ?? "none";
  const hairC = sty.hairColor ?? "#3a2518";
  const skinColor = sty.skinColor ?? sty.skin ?? (ric ? "#fff5f0" : DEFAULT_SKIN);
  const light = resolveLighting(sty);
  const hasGlasses = !!sty.glasses || !!sty.gear?.includes("glasses");
  const hasHat = !!sty.hat && sty.hat !== "none";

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

  const shoulder = along(ric ? 0.872 : V5.shoulderH).addScaledVector(front, ric ? 0.034 : 0);
  const shR = shoulder.clone().addScaledVector(right, V5.shoulderX * width);
  const shL = shoulder.clone().addScaledVector(right, -V5.shoulderX * width);
  const hpR = along(0.08).addScaledVector(right, V5.hipX);
  const hpL = along(0.08).addScaledVector(right, -V5.hipX);

  const dn = new THREE.Vector3(0, -0.35, 0);
  const pER = pose.elbowPoleR ? v3(pose.elbowPoleR) : front.clone().multiplyScalar(-0.4).addScaledVector(right, 0.8).add(dn);
  const pEL = pose.elbowPoleL ? v3(pose.elbowPoleL) : front.clone().multiplyScalar(-0.4).addScaledVector(right, -0.8).add(dn);
  const pKR = pose.kneePoleR ? v3(pose.kneePoleR) : front.clone().addScaledVector(right, 0.2);
  const pKL = pose.kneePoleL ? v3(pose.kneePoleL) : front.clone().addScaledVector(right, -0.2);

  const hR = pose.handsWorld ? v3(pose.handR) : v3(pose.handR).add(down);
  const hL = pose.handsWorld ? v3(pose.handL) : v3(pose.handL).add(down);
  const aR = ric ? ricJoint(shR, hR, pER, false) : ik2(shR, hR, V5.upperArm, V5.forearm, pER);
  const aL = ric ? ricJoint(shL, hL, pEL, false) : ik2(shL, hL, V5.upperArm, V5.forearm, pEL);

  const ank = (f: Pose3["footR"]) => v3(f.p).add(new THREE.Vector3(0, ric ? 0.007 : V5.ankleUp, 0));
  const lR = ric ? ricJoint(hpR, ank(pose.footR), pKR, true) : ik2(hpR, ank(pose.footR), V5.thigh, V5.shin, pKR);
  const lL = ric ? ricJoint(hpL, ank(pose.footL), pKL, true) : ik2(hpL, ank(pose.footL), V5.thigh, V5.shin, pKL);

  // A drawing-only view of the exact same solved skeleton. No alternate IK or animation clock.
  if (ric && sty.vectorPreview) {
    const head = new THREE.Group();
    head.name = "ricHead";
    head.position.copy(along(1.49)).addScaledVector(front, 0.082);
    head.position.add(new THREE.Vector3(pose.head?.dx ?? 0, pose.head?.dy ?? 0, 0));
    head.rotateY(g + (pose.head?.turn ?? 0));
    head.rotateX(-(pose.nod ?? 0));
    head.rotateZ(pose.head?.tilt ?? 0);
    head.scale.x = 1 + 0.025 * Math.sin(sty.seed ?? 0);
    const hair = new THREE.Group();
    hair.scale.set(1.02, 1.08, 1.89);
    head.add(hair);
    root.add(head);
    root.name = "VectorMascot";
    root.userData = { pose, hips, shR, shL, hpR, hpL, aR, aL, lR, lL };
    return root;
  }

  // --- 1. SLEEK BEAN/PILL TORSO WITH ENVIRONMENT CEL-GLOW + CHIN CONTACT AO ---
  const torsoQ = new THREE.Quaternion().setFromUnitVectors(Y, dir).multiply(new THREE.Quaternion().setFromAxisAngle(Y, g));
  const pillMat = makeRefCelMat(pillOutfitTexV5(outfit === "dress" && sty.dressColor ? "dress" + sty.dressColor : outfit, fallbackOutfitPaint, !!sty.torn), light, false, true);
  const torso = add(ric ? ricModel.torso : pillTorsoGeoV5(), pillMat, root, true);
  torso.scale.x = width;
  torso.position.copy(hips);
  torso.quaternion.copy(torsoQ);
  // a flared skirt (2026-12-16): an open cone from the waist to the knee, cel-shaded in the dress colour, with a darker hem band
  if (sty.skirt) {
    const skM = makeRefCelMat(solidTex(sty.skirt), light, false, false);
    skM.side = THREE.DoubleSide;
    const sk = add(skirtGeoV5(sty.skirtLen ?? 1, sty.skirtFlare ?? 1), skM, root, true);
    sk.position.copy(along(0.30));
    sk.quaternion.copy(torsoQ);
  }

  // the vampire's cape (2026-12-17): black outside, lined red, from the shoulders to just above the floor, open at the front;
  // a tall standing collar flaring up behind the head
  if (sty.vampire) {
    const outM = makeRefCelMat(solidTex("#141218"), light, false, false), inM = makeRefCelMat(solidTex("#b3161e"), light, false, false);
    // the lining is its own mesh with flipped faces and normals (the cel shader does not flip normals for back faces)
    // (three's lathe faces look inward: the lining keeps them and only turns its normals inward; the outside is double-sided)
    outM.side = THREE.DoubleSide;
    const flip = (geo: THREE.BufferGeometry) => { const f = geo.clone(); const n = f.attributes.normal as THREE.BufferAttribute; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); f.scale(0.975, 1, 0.975); return f; };
    const capePts: THREE.Vector2[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14; capePts.push(new THREE.Vector2(V5.torsoW * 1.12 + 0.42 * t + 0.08 * t * t, -1.95 * t)); }
    const capeGeo = new THREE.LatheGeometry(capePts, 36, Math.PI * 0.36, Math.PI * 1.28), capeIn = flip(capeGeo);
    for (const [geo, m] of [[capeGeo, outM], [capeIn, inM]] as const) { const c = add(geo, m, root, false); c.position.copy(along(V5.torsoH * 0.9)); c.quaternion.copy(torsoQ); }
    const colPts: THREE.Vector2[] = []; for (let i = 0; i <= 8; i++) { const t = i / 8; colPts.push(new THREE.Vector2(0.3 + 0.36 * t, 0.62 * t)); }
    const colGeo = new THREE.LatheGeometry(colPts, 28, Math.PI * 0.42, Math.PI * 1.16), colIn = flip(colGeo);
    for (const [geo, m] of [[colGeo, outM], [colIn, inM]] as const) { const c = add(geo, m, root, false); c.position.copy(along(V5.torsoH * 0.86)); c.quaternion.copy(torsoQ); c.rotateX(-0.18); }
  }

  // --- 2. SLIM MATTE-CHARCOAL STICK ARMS + C-MITTEN TEARDROP NUB HANDS ---
  for (const [sh, a, grip] of [[shR, aR, pose.gripR], [shL, aL, pose.gripL]] as const) {
    addStickCurve([sh, a.joint, a.tip], ric ? 0.032 : V5.limbR, root);
    if (ric) {
      const thumb = add(G.sphere, ricInk);
      thumb.position.copy(a.tip).addScaledVector(right, sh === shR ? -0.064 : 0.064).addScaledVector(front, 0.039);
      thumb.scale.setScalar(0.042);
      const axis = a.tip.clone().sub(a.joint).normalize();
      const cuff = add(G.sphere, makeRefCelMat(solidTex("#fff0ca"), light, false));
      cuff.position.copy(a.tip).addScaledVector(axis, -0.072);
      cuff.scale.set(0.071, 0.024, 0.071);
      cuff.quaternion.setFromUnitVectors(Y, axis);
    }
    const nub = new THREE.Mesh(G.sphere, stickMatV5());
    nub.position.copy(a.tip);
    if (ric) nub.scale.setScalar(0.083);
    else nub.scale.set(V5.limbR * 1.9, V5.limbR * 2.2, V5.limbR * 1.6);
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
    if (ric) {
      const toe = l.tip.clone().addScaledVector(fw, 0.205);
      toe.addScaledVector(new THREE.Vector3(fw.z, 0, -fw.x), hp === hpR ? -0.086 : 0.086);
      addStickCurve([hp, l.joint, l.tip], 0.038, root);
      addStickCurve([l.tip, toe], 0.041, root);
      continue;
    }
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
  if (ric) head.name = "ricHead";
  root.add(head);
  // faceV2: a rounder, fuller head (the reference's heads are near-circles that read round in 3/4 too); lifted so the chin gap stays
  if (ric) {
    head.position.copy(along(1.49)).addScaledVector(front, 0.082);
    head.position.add(new THREE.Vector3(hc.dx ?? 0, hc.dy ?? 0, 0));
    head.scale.x = 1 + 0.025 * Math.sin(sty.seed ?? 0);
  } else if (RO.faceV2) { head.scale.set(1.06, 1.1, 1.22); head.position.y += V5.headR * 0.07; }

  const flushK = Math.round((pose.face?.flush ?? 0) * 10) / 10;
  const skullMat = makeRefCelMat(headBaseTexV5(hasHat, flushK > 0 ? "#" + new THREE.Color(skinColor).lerp(new THREE.Color("#e04a42"), 0.62 * flushK).getHexString() : skinColor), light, true, false);
  add(ric ? ricModel.skull : headGeoV5(), skullMat, head, true);

  const faceM = new THREE.MeshBasicMaterial({
    map: faceTexV5(
      { ...pose.face, brow: pose.brow },
      mustache,
      hairC,
      hasGlasses,
      !!sty.sweat,
      !!sty.intenseEyes,
      !!sty.lashes,
      !!sty.vampire || sty.zombie === "boss",
      sty.zombie ?? null,
    ),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
  faceM.userData.own = true;
  const fc = new THREE.Mesh(ric ? ricModel.face : faceCapV5(), faceM);
  head.add(fc);

  const gear = ric ? new THREE.Group() : head;
  if (ric) {
    gear.scale.set(1.02, 1.08, 1.89);
    head.add(gear);
  }
  buildHeadgearV5(gear, sty, light, add);
  if (sty.zombie) zombieExtras(sty.zombie, { head, root, light, add, hands: [aR.tip, aL.tip], shoulders: [shR, shL], chest: along(V5.torsoH * 0.75), R: V5.headR });

  const cs = contactShadow();
  const fr = pose.footR.p, fl = pose.footL.p;
  const spread = Math.hypot(fr[0] - fl[0], fr[2] - fl[2]);
  cs.position.set((fr[0] + fl[0]) / 2, Math.min(fr[1], fl[1]) + 0.002, (fr[2] + fl[2]) / 2);
  cs.scale.set(0.72 + spread * 0.62, 0.45 + spread * 0.42, 1);
  root.add(cs);

  root.userData.toon = true;
  return root;
}

// ---------------- ZOMBIE TYPES (2026-12-17, zombie_dhaba, after the user's reference sheet) ----------------
type FaceGeo = { X: (x: number) => number; Yc: (y: number) => number; L: (d: number) => number; sep: number; eyeY: number; ink: string };
function zombieFace(g: CanvasRenderingContext2D, kind: string, f: FaceGeo) {
  const { X, Yc, L, sep, eyeY, ink } = f;
  let sd = kind.length * 977; const R = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const glowEyes = (c0: string, c1: string, r = 0.07) => { for (const s of [-1, 1]) { const gx = X(s * sep), gy = Yc(eyeY), gr = g.createRadialGradient(gx, gy, 0, gx, gy, L(r * 1.6));
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.25, c0); gr.addColorStop(0.6, c1); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, L(r * 1.6), 0, Math.PI * 2); g.fill(); } };
  const wound = (x: number, y: number, r: number) => { g.fillStyle = "#7a1c18"; g.beginPath(); for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 2, rr = r * (0.7 + 0.5 * R()); i ? g.lineTo(X(x) + Math.cos(a) * L(rr), Yc(y) + Math.sin(a) * L(rr)) : g.moveTo(X(x) + Math.cos(a) * L(rr), Yc(y) + Math.sin(a) * L(rr)); } g.fill();
    g.fillStyle = "#b8322a"; g.beginPath(); g.arc(X(x), Yc(y), L(r * 0.45), 0, Math.PI * 2); g.fill(); };
  const lines = (col: string, n: number, w: number, region: [number, number, number, number]) => { g.strokeStyle = col; g.lineWidth = L(w); g.lineCap = "round";
    for (let i = 0; i < n; i++) { let x = region[0] + R() * (region[2] - region[0]), y = region[1] + R() * (region[3] - region[1]); g.beginPath(); g.moveTo(X(x), Yc(y)); for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 0.12; y += (R() - 0.5) * 0.12; g.lineTo(X(x), Yc(y)); } g.stroke(); } };
  if (kind === "classic" || kind === "swamp" || kind === "mutant") wound(0.3, -0.1, 0.06);
  if (kind === "decayed") {   // the right half a skull: bone, an empty socket with a red glint, the nose hole, a row of teeth
    g.save(); g.beginPath(); g.ellipse(X(0.2), Yc(-0.02), L(0.27), L(0.36), 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = "#b83a30"; g.fillRect(X(0.0), Yc(0.4), L(0.5), L(0.8)); g.fillStyle = "#eadfc6"; g.beginPath(); g.ellipse(X(0.22), Yc(0.0), L(0.23), L(0.32), 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.fillStyle = "#1a1210"; g.beginPath(); g.ellipse(X(sep), Yc(eyeY), L(0.08), L(0.07), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e0402a"; g.beginPath(); g.arc(X(sep + 0.01), Yc(eyeY), L(0.022), 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1a1210"; g.beginPath(); g.moveTo(X(0.06), Yc(-0.03)); g.lineTo(X(0.12), Yc(-0.1)); g.lineTo(X(0.02), Yc(-0.1)); g.closePath(); g.fill();
    for (let i = 0; i < 4; i++) { g.fillStyle = "#f6f0e0"; g.strokeStyle = ink; g.lineWidth = L(0.008); g.fillRect(X(0.05 + i * 0.05), Yc(-0.16), L(0.042), L(0.06)); g.strokeRect(X(0.05 + i * 0.05), Yc(-0.16), L(0.042), L(0.06)); } }
  if (kind === "radiation") { lines("rgba(120,255,60,0.55)", 7, 0.012, [-0.38, -0.3, 0.38, 0.3]); glowEyes("#7cff3c", "rgba(60,220,40,0.6)"); }
  if (kind === "fire") { lines("#ff8a1e", 9, 0.016, [-0.4, -0.35, 0.4, 0.35]); glowEyes("#ffb020", "rgba(255,90,0,0.7)"); }
  if (kind === "frozen") { g.fillStyle = "rgba(245,252,255,0.75)"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(X(-0.35 + R() * 0.7), Yc(0.25 + R() * 0.15), L(0.03 + R() * 0.04), 0, Math.PI * 2); g.fill(); } }
  if (kind === "infected") { lines("rgba(140,40,120,0.6)", 6, 0.012, [0.05, -0.3, 0.4, 0.3]); wound(0.32, 0.16, 0.05); }
  if (kind === "armored") {   // a steel plate over the right half, rivets, a red glowing eye
    g.fillStyle = "#8e959c"; g.strokeStyle = ink; g.lineWidth = L(0.016); g.beginPath(); g.moveTo(X(0.03), Yc(0.32)); g.lineTo(X(0.36), Yc(0.26)); g.lineTo(X(0.42), Yc(-0.05)); g.lineTo(X(0.3), Yc(-0.28)); g.lineTo(X(0.03), Yc(-0.3)); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#5d646b"; for (const [x, y] of [[0.08, 0.26], [0.3, 0.22], [0.36, -0.02], [0.25, -0.22], [0.08, -0.24]]) { g.beginPath(); g.arc(X(x), Yc(y), L(0.016), 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#2a2e33"; g.beginPath(); g.arc(X(sep), Yc(eyeY), L(0.075), 0, Math.PI * 2); g.fill(); const gx = X(sep), gy = Yc(eyeY), gr = g.createRadialGradient(gx, gy, 0, gx, gy, L(0.07));
    gr.addColorStop(0, "#fff0f0"); gr.addColorStop(0.3, "#ff2020"); gr.addColorStop(1, "rgba(255,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, L(0.07), 0, Math.PI * 2); g.fill(); }
  if (kind === "boss") { glowEyes("#ff3a2a", "rgba(255,30,10,0.6)", 0.065); wound(-0.3, -0.12, 0.05);
    g.fillStyle = "#1a0e0c"; g.beginPath(); g.ellipse(X(0), Yc(-0.17), L(0.13), L(0.06), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#f6f0e0";
    for (let i = 0; i < 6; i++) { const x = -0.11 + i * 0.044; g.beginPath(); g.moveTo(X(x), Yc(-0.12)); g.lineTo(X(x + 0.022), Yc(-0.17)); g.lineTo(X(x + 0.044), Yc(-0.12)); g.fill(); g.beginPath(); g.moveTo(X(x), Yc(-0.22)); g.lineTo(X(x + 0.022), Yc(-0.17)); g.lineTo(X(x + 0.044), Yc(-0.22)); g.fill(); } }
  if (kind === "mutant") { g.fillStyle = "#e48aa8"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(X(0.3 + R() * 0.12), Yc(0.05 + R() * 0.25), L(0.03 + R() * 0.03), 0, Math.PI * 2); g.fill(); } }
}
const glowSpriteTex = new Map<string, THREE.CanvasTexture>();
function glowSprite(col: string, size: number) { let t = glowSpriteTex.get(col); if (!t) { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, col); g.addColorStop(0.5, col.replace(/[\d.]+\)$/, "0.35)")); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); glowSpriteTex.set(col, t); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(size); s.userData.own = true; return s; }
/** the 3D extras of a zombie type: on the head (follows it), on the shoulders and hands, glows */
function zombieExtras(kind: string, o: { head: THREE.Object3D; root: THREE.Object3D; light: V5Lighting; add: (geo: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D, ink?: boolean) => THREE.Mesh;
  hands: THREE.Vector3[]; shoulders: THREE.Vector3[]; chest: THREE.Vector3; R: number }) {
  const { head, root, light, add, hands, shoulders, chest, R } = o, cel = (c: string) => makeRefCelMat(solidTex(c), light, false, false);
  const cone = (m: THREE.Material, parent: THREE.Object3D, p: THREE.Vector3, sx: number, sy: number, rot: [number, number, number] = [Math.PI, 0, 0], ink = true) => { const c = add(G.cone, m, parent, ink); c.position.copy(p); c.scale.set(sx, sy, sx); c.rotation.set(...rot); return c; };
  const ball = (m: THREE.Material, parent: THREE.Object3D, p: THREE.Vector3, r: number, ink = true) => { const b = add(G.sphere, m, parent, ink); b.position.copy(p); b.scale.setScalar(r); return b; };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  if (kind === "radiation" || kind === "swamp") { const slime = cel(kind === "radiation" ? "#7cff3c" : "#8fbf3a");
    for (let i = 0; i < 6; i++) cone(slime, head, V((-0.9 + i * 0.36) * R, 0.66 * R, 0.5 * R), 0.06 * R, 0.24 * R);
    for (const h of hands) for (let k = 0; k < 2; k++) cone(slime, root, h.clone().add(V((k - 0.5) * 0.08, -0.1, 0)), 0.03, 0.16);
    if (kind === "swamp") ball(cel("#5d8a2e"), head, V(0.2 * R, 1.06 * R, -0.1 * R), 0.3 * R);
    if (kind === "radiation") { const aura = glowSprite("rgba(110,255,60,0.55)", 2.4); aura.position.copy(chest); root.add(aura); } }
  if (kind === "frozen") { const ice = cel("#cfefff");
    for (let i = 0; i < 9; i++) cone(ice, head, V((-1.0 + i * 0.25) * R, 0.66 * R, (0.2 + 0.4 * Math.cos(i)) * R), 0.05 * R, (0.18 + 0.1 * (i % 3)) * R);
    ball(cel("#f4fbff"), head, V(0, 1.12 * R, -0.05 * R), 0.42 * R).scale.set(0.95 * R, 0.25 * R, 0.62 * R);
    for (const h of [...hands, ...shoulders]) for (let k = 0; k < 3; k++) cone(ice, root, h.clone().add(V((k - 1) * 0.06, -0.08, 0)), 0.025, 0.14); }
  if (kind === "fire") { const fl = [new THREE.MeshBasicMaterial({ color: "#ff7a1e", transparent: true, opacity: 0.9, toneMapped: false }), new THREE.MeshBasicMaterial({ color: "#ffd23c", transparent: true, opacity: 0.85, toneMapped: false })];
    // a ring of tongues round the head (big, outside the silhouette like the reference), more on the shoulders and arms
    for (let i = 0; i < 11; i++) { const a = -1.75 + i * 0.35, c = cone(fl[i % 2], head, V(Math.sin(a) * 1.08 * R, (0.25 + 0.75 * Math.cos(a)) * R, -0.1 * R), (0.2 + 0.05 * (i % 2)) * R, (0.75 + 0.35 * ((i * 7) % 3)) * R, [0, 0, -a * 0.8], false); c.castShadow = false; }
    for (const sh of shoulders) for (let k = 0; k < 3; k++) { const c = cone(fl[k % 2], root, sh.clone().add(V((k - 1) * 0.07, 0.16, -0.02)), 0.1, 0.42 + 0.1 * k, [0, 0, (k - 1) * 0.3], false); c.castShadow = false; }
    for (const h of hands) { const c = cone(fl[1], root, h.clone().add(V(0, 0.12, 0)), 0.07, 0.28, [0, 0, 0], false); c.castShadow = false; }
    const aura = glowSprite("rgba(255,120,30,0.75)", 2.8); aura.position.copy(chest); root.add(aura); }
  if (kind === "mutant" || kind === "infected") { const pink = cel(kind === "mutant" ? "#e48aa8" : "#d070b8");
    for (let i = 0; i < 6; i++) ball(pink, head, V((0.72 + 0.12 * Math.sin(i * 2)) * R, (0.2 + 0.18 * i) * R * 0.8, (0.1 + 0.2 * Math.cos(i * 1.7)) * R), (0.16 + 0.05 * (i % 3)) * R);
    if (kind === "infected") for (let i = 0; i < 3; i++) ball(pink, root, chest.clone().add(V(0.12 - i * 0.1, -0.15 + i * 0.12, 0.2)), 0.06);
    if (kind === "mutant") { const claw = cel("#f0e6dc"); for (const h of hands) for (let k = 0; k < 3; k++) cone(claw, root, h.clone().add(V((k - 1) * 0.06, -0.12, 0.05)), 0.03, 0.22, [Math.PI * 0.9, 0, (k - 1) * 0.3]);
      for (const h of hands) ball(pink, root, h.clone().add(V(0, 0.05, 0)), 0.11); } }
  if (kind === "armored") { const steel = cel("#8e959c"); for (const sh of shoulders) ball(steel, root, sh.clone().add(V(0, 0.04, 0)), 0.14).scale.set(0.16, 0.1, 0.16);
    const eye = glowSprite("rgba(255,40,30,0.9)", 0.35 * R / 0.455); eye.position.set(0.125 * R * 1.3, 0.06 * R, 0.95 * R); head.add(eye); }
  if (kind === "boss") { const dark = cel("#2a2a2e"), bone = cel("#e8e2d4"), fur = cel("#e9e4da");
    for (const [j, sh] of shoulders.entries()) for (let k = 0; k < 3; k++) cone(bone, root, sh.clone().add(V((j ? -1 : 1) * (0.04 + 0.05 * k), 0.1, -0.04 + 0.04 * k)), 0.075, 0.36 - 0.06 * k, [0.15 * (k - 1), 0, (j ? 1 : -1) * (0.35 + 0.25 * k)]);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; ball(fur, root, chest.clone().add(V(Math.cos(a) * 0.26, 0.32 + 0.03 * Math.sin(i * 3), Math.sin(a) * 0.18)), 0.1); }
    for (let i = 0; i < 5; i++) { const x = -0.8 + i * 0.4; cone(cel("#b9bcc2"), head, V(x * R, (1.42 + 0.05 * (2 - Math.abs(i - 2))) * R, -0.1 * R), 0.15 * R, 0.5 * R, [0, 0, -x * 0.6]); } }   // silver spikes standing out of the cap
}
