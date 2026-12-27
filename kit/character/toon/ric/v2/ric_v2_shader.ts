// Isolated R&D: Upgraded Ric v2 Shaders (View-Projected Side-Key, Opposing Shadow Kicker Rim,
// Calligraphic Variable-Width Outline, Grazing Face Ink Fresnel, Shaded L/R Stick Limbs).
// Adapted from https://github.com/nocodehack/animation-engine (Apache-2.0).
import * as THREE from "three";
import type { V5Lighting } from "../../look5";

export const RIC_INK_HEX = "#251533";

const outlineCache = new Map<string, THREE.ShaderMaterial>();

/**
 * Calligraphic variable-width inverted-hull ink outline adapted from NoCodeHack model.vert.glsl:
 * width = uBase - uNy * n.y + uNx * n.x (heavier under chin/jaw, crisper on crown).
 */
export function getCalligraphicOutlineV2(
  part: "head" | "torso" | "hat" | "hair" = "head",
  inkColor = RIC_INK_HEX,
): THREE.ShaderMaterial {
  const key = `${part}_${inkColor}`;
  const cached = outlineCache.get(key);
  if (cached) return cached;

  const cfg =
    part === "head"
      ? { base: 0.035, ny: 0.014, nx: 0.010 }
      : part === "hat"
        ? { base: 0.023, ny: 0.006, nx: 0.005 }
        : part === "hair"
          ? { base: 0.026, ny: 0.008, nx: 0.006 }
          : { base: 0.030, ny: 0.008, nx: 0.006 };

  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uBase: { value: cfg.base },
      uNy: { value: cfg.ny },
      uNx: { value: cfg.nx },
      uCol: { value: new THREE.Color(inkColor) },
    },
    vertexShader: `
      uniform float uBase;
      uniform float uNy;
      uniform float uNx;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        float w = max(0.014, uBase - uNy * n.y + uNx * n.x);
        mv.xyz += n * w * (1.0 + 0.002 * max(0.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uCol;
      void main() {
        gl_FragColor = vec4(uCol, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  outlineCache.set(key, mat);
  return mat;
}

export interface RicV2CelOptions {
  isHead?: boolean;
  chinAO?: boolean;
  isCloth?: boolean;
  isHair?: boolean;
  isHat?: boolean;
  collarRing?: boolean;
  inkColor?: string;
}

/**
 * Reference-faithful cel + view-projected side-key + opposing shadow kicker rim shader.
 * Adds stylized glossy specular highlights on costumes, hats, and hair, metallic gold glint
 * on golden trims/buttons/buckles, and preserves soft natural warm skin lighting on the head.
 */
export function makeRicV2CelMat(
  map: THREE.Texture,
  light: V5Lighting,
  opts: RicV2CelOptions = {},
): THREE.ShaderMaterial {
  const isHead = !!opts.isHead;
  const chinAO = !!opts.chinAO;
  const isCloth = !!opts.isCloth;
  const isHair = !!opts.isHair;
  const isHat = !!opts.isHat;
  const collarRing = !!opts.collarRing;
  const ld = new THREE.Vector3(light.dir[0], light.dir[1], light.dir[2]).normalize();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uLightDir: { value: ld },
      uKeyCol: { value: new THREE.Color(light.keyCol) },
      uShadowCol: { value: new THREE.Color(light.shadowCol) },
      uInkCol: { value: new THREE.Color(opts.inkColor ?? RIC_INK_HEX) },
      uShadowAmt: { value: isHead ? Math.max(0.54, light.shadowAmt * 0.92) : Math.max(0.58, light.shadowAmt * 0.98) },
      uRimAmt: { value: isHead ? Math.max(0.58, light.rimAmt * 0.85) : Math.max(0.62, light.rimAmt * 0.80) },
      uIsHead: { value: isHead ? 1.0 : 0.0 },
      uChinAO: { value: chinAO ? 1.0 : 0.0 },
      uIsCloth: { value: isCloth ? 1.0 : 0.0 },
      uIsHair: { value: isHair ? 1.0 : 0.0 },
      uIsHat: { value: isHat ? 1.0 : 0.0 },
      uCollarRing: { value: collarRing ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      varying float vCamDist;
      void main() {
        vUv = uv;
        vLocalPos = position;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec3 toCam = cameraPosition - wp.xyz;
        vCamDist = length(toCam);
        vViewDir = toCam / max(vCamDist, 1e-4);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uLightDir;
      uniform vec3 uKeyCol;
      uniform vec3 uShadowCol;
      uniform vec3 uInkCol;
      uniform float uShadowAmt;
      uniform float uRimAmt;
      uniform float uIsHead;
      uniform float uChinAO;
      uniform float uIsCloth;
      uniform float uIsHair;
      uniform float uIsHat;
      uniform float uCollarRing;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      varying float vCamDist;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(vViewDir);
        vec3 H = normalize(L + V);
        float nv = max(dot(N, V), 0.0);
        float nh = max(dot(N, H), 0.0);

        // 1. View-projected side-key (NoCodeHack model.frag.glsl)
        vec3 sideLight = L - V * dot(L, V);
        float sideLen = length(sideLight);
        vec3 sideDir = sideLen > 0.05 ? (sideLight / sideLen) : normalize(vec3(0.85, 0.35, 0.0));
        float sweep = dot(N, normalize(sideDir + vec3(0.0, 0.08, 0.0)));
        float ndl = dot(N, L);
        float keyTerm = mix(ndl, sweep, uIsHead > 0.5 ? 0.72 : 0.46);

        // 2. Natural subsurface-warm skin shadow vs rich deep-velvet costume/hair shadow
        float shadowMix = 1.0 - smoothstep(-0.22, 0.28, keyTerm);
        vec3 deepCloth = pow(max(tex.rgb, vec3(0.001)), vec3(1.36)) * 0.66;
        vec3 skinShadow = mix(tex.rgb * vec3(0.76, 0.62, 0.57), tex.rgb * uShadowCol * 0.92, 0.26);
        vec3 shCol = uIsHead > 0.5
          ? skinShadow
          : mix(deepCloth, deepCloth * uShadowCol * 1.15, 0.34);
        vec3 col = mix(tex.rgb, shCol, shadowMix * uShadowAmt);

        // 3. Head-specific natural skin polish: SSS terminator warmth, subtle micro-grain, soft chin bounce
        if (uIsHead > 0.5) {
          float sss = exp(-pow((keyTerm - 0.06) / 0.30, 2.0));
          col += vec3(0.082, 0.028, 0.014) * sss * (0.65 + 0.35 * uShadowAmt);

          float skinDist = 1.0 - smoothstep(3.5, 11.0, vCamDist);
          float micro = sin(vLocalPos.x * 160.0 + vLocalPos.y * 95.0) * cos(vLocalPos.y * 145.0 - vLocalPos.z * 110.0);
          col *= 1.0 + micro * 0.011 * skinDist;

          float forehead = smoothstep(0.20, 0.48, vLocalPos.y);
          col = mix(col, col * vec3(0.96, 0.94, 0.93), forehead * 0.16);
          float chinBounce = clamp(-N.y, 0.0, 1.0);
          col += vec3(0.042, 0.028, 0.020) * chinBounce;
        }

        // 4. Costume depth: chin contact AO, subtle fabric weave, metallic gold glint & stylized gloss streak
        if (uChinAO > 0.5) {
          float topAO = smoothstep(0.82, 1.0, vUv.y);
          col = mix(col, col * uShadowCol * 0.74, topAO * 0.52);
        }
        if (uIsCloth > 0.5) {
          float distFade = 1.0 - smoothstep(4.5, 13.0, vCamDist);
          float weave = sin(vUv.x * 340.0) * sin(vUv.y * 220.0);
          col *= 1.0 + weave * 0.016 * distFade;
          col *= mix(0.86, 1.06, smoothstep(0.04, 0.80, vUv.y));

          // Metallic gold highlight response on golden trims, frogging bars, buttons, and buckles
          float isGold = smoothstep(0.68, 0.84, tex.r) * smoothstep(0.48, 0.66, tex.g) * (1.0 - smoothstep(0.24, 0.44, tex.b));
          float goldSpec = pow(nh, 18.0) * 0.65 + smoothstep(0.55, 0.85, nh) * 0.22;
          col += vec3(1.0, 0.92, 0.58) * isGold * goldSpec;

          // Reference-inspired crisp stylized glossy highlight streak along lit torso contour
          float streakSide = smoothstep(0.56, 0.76, sweep) * (1.0 - smoothstep(0.86, 0.96, sweep));
          float streakVert = smoothstep(0.16, 0.28, vUv.y) * (1.0 - smoothstep(0.74, 0.88, vUv.y));
          float streakBand = smoothstep(0.28, 0.48, nv) * (1.0 - smoothstep(0.56, 0.72, nv));
          col = mix(col, min(vec3(1.0), col * 0.45 + vec3(0.72, 0.74, 0.82)), streakSide * streakVert * streakBand * 0.58);
        }
        if (uCollarRing > 0.5 && vLocalPos.y > 1.045) {
          float ring = smoothstep(1.045, 1.085, vLocalPos.y);
          col = mix(col, uInkCol, ring * 0.85);
        }

        // 5. Hair anisotropic glossy halo highlight (structured cartoon hair sheen)
        if (uIsHair > 0.5) {
          float strandWave = 0.10 * sin(vLocalPos.x * 16.0 + vLocalPos.z * 10.0);
          float halo = exp(-pow((N.y - 0.54 + strandWave) / 0.14, 2.0)) * smoothstep(-0.08, 0.68, keyTerm);
          float crispHalo = smoothstep(0.45, 0.82, halo);
          col += mix(uKeyCol, vec3(0.95, 0.92, 1.0), 0.55) * (halo * 0.22 + crispHalo * 0.26);
        }

        // 6. Hat crisp stylized glossy specular highlight (matching Ref Images 3, 4, 5)
        if (uIsHat > 0.5) {
          float hatSpec = smoothstep(0.72, 0.88, nh) * smoothstep(0.15, 0.65, N.y);
          col = mix(col, min(vec3(1.0), col * 0.45 + vec3(0.82, 0.80, 0.76)), hatSpec * 0.62);
        }

        // 7. Balanced natural lit-side warmth
        float lit = smoothstep(0.14, 0.78, keyTerm);
        if (uIsHead > 0.5) {
          col = mix(col, min(vec3(0.97, 0.94, 0.91), col * 1.03 + uKeyCol * 0.022), lit * 0.65);
        } else {
          col = mix(col, min(vec3(1.0), col * 1.06 + uKeyCol * 0.045), lit * 0.75);
        }

        // 8. Soft natural opposing shadow kicker rim
        float kicker = smoothstep(-0.02, 0.48, -sweep + 0.20 * N.y);
        float rimBand = kicker * (1.0 - smoothstep(0.22, 0.52, nv));
        vec3 rimCol = uIsHead > 0.5
          ? mix(uKeyCol, vec3(1.0, 0.93, 0.85), 0.55)
          : mix(uKeyCol, vec3(1.0, 0.98, 0.94), 0.65);
        col += rimCol * rimBand * (uIsHead > 0.5 ? 0.34 : 0.32) * uRimAmt;

        // 7. Grazing-angle face ink Fresnel
        if (uIsHead > 0.5) {
          float faceInk = 1.0 - smoothstep(0.042, 0.105, nv + 0.032 * vLocalPos.y);
          col = mix(col, uInkCol, faceInk * 0.65);
        }

        gl_FragColor = vec4(min(vec3(1.0), col), tex.a);
        #include <colorspace_fragment>
      }
    `,
  });
  mat.userData.own = true;
  return mat;
}

/**
 * Shaded stick-limb material (NoCodeHack k == 8) with subtle L/R tone differentiation
 * (#3b3056 near/right vs #241d3a far/left) so crossing legs and arms remain readable in motion.
 */
export function makeStickLimbMatV2(
  side: "R" | "L",
  light: V5Lighting,
): THREE.ShaderMaterial {
  const baseHex = side === "R" ? "#3b3056" : "#241d3a";
  const ld = new THREE.Vector3(light.dir[0], light.dir[1], light.dir[2]).normalize();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: new THREE.Color(baseHex) },
      uLightDir: { value: ld },
      uKeyCol: { value: new THREE.Color(light.keyCol) },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uBase;
      uniform vec3 uLightDir;
      uniform vec3 uKeyCol;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(vViewDir);
        float nl = clamp(dot(N, L), 0.0, 1.0);
        float edge = pow(1.0 - max(dot(N, V), 0.0), 2.0);
        float high = smoothstep(0.45, 0.9, nl);
        vec3 col = uBase * (0.83 + 0.24 * nl) + uKeyCol * (0.14 * high + 0.11 * edge);
        gl_FragColor = vec4(min(vec3(1.0), col), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  mat.userData.own = true;
  return mat;
}
