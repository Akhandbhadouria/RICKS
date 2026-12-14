// Mine Salting · THREE LIGHTS: afternoon, night, dawn (reusing kit/light.ts + downloaded HDRIs).
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";
import type { Hour } from "./layout";

export type ScenePreset = Preset & {
  skyTint: string;
  skyCol: string;
  groundCol: string;
  expo: number;
  painted: { top: string; hor: string; paint: number; halo: number };
  character: { shadow: string; strength: number; length: number; color: string; ambient: string };
};

export const PRESETS: Record<Hour, ScenePreset> = {
  afternoon: {
    hdr: "sky/kloppenheim_06_puresky_2k.hdr",
    light: { sun: [0.64, 0.65, 0.42], strength: 3.2, fill: 1.45, warm: "#fff0d6", soft: 1.6 },
    env: 0.35, bg: 1.0, blur: 0, fog: [18, 95], fogColor: "#cfe3f2", shadow: "#4a293b", satur: 0.14,
    skyTint: "#ffffff", skyCol: "#dbe6fa", groundCol: "#f3dcbc", expo: 1.0,
    character: { shadow: "#2e3a78", strength: 0.5, length: 1.4, color: "#fff0e0", ambient: "#b4c2e2" },
    painted: { top: "#3a8ee4", hor: "#ffe4c2", paint: 1, halo: 0.85 },
  },
  night: {
    hdr: "sky/rogland_moonlit_night_2k.hdr",
    light: { sun: [-0.72, 0.52, 0.45], strength: 1.25, fill: 1.15, warm: "#86a2ff", soft: 2.2 },
    env: 0.28, bg: 0.6, blur: 0, fog: [12, 60], fogColor: "#2c4a96", shadow: "#2c2d3e", satur: 0.1,
    skyTint: "#cfdcff", skyCol: "#4670ea", groundCol: "#263c8c", expo: 1.0,
    character: { shadow: "#121836", strength: 0.55, length: 1.0, color: "#c6d2f6", ambient: "#7a8cc8" },
    painted: { top: "#14267a", hor: "#4a7ad8", paint: 1, halo: 0 },
  },
  dawn: {
    hdr: "sky/spruit_sunrise_2k.hdr",
    light: { sun: [-0.35, 0.38, 0.85], strength: 3.4, fill: 1.35, warm: "#ffe6cc", soft: 1.8 },
    env: 0.3, bg: 1.0, blur: 0, fog: [18, 85], fogColor: "#e4ecf6", shadow: "#43529e", satur: 0.25,
    skyTint: "#ffffff", skyCol: "#dce6fa", groundCol: "#f6e0d0", expo: 1.0,
    character: { shadow: "#2e335c", strength: 0.5, length: 1.8, color: "#fff0e6", ambient: "#b0bce0" },
    painted: { top: "#4f9ae8", hor: "#ffd9cc", paint: 1, halo: 0.75 },
  },
};

export type PointLamp = { pos: [number, number, number]; color: string; strength: number; reach: number };
export type CharacterLight = {
  key: { dir: [number, number, number]; color: string; strength: number };
  lamps: PointLamp[];
  shadow: string;
  shadowStrength: number;
  shadowLength: number;
  color: string;
  ambient: string;
};

const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

export type Lights = {
  light: Light;
  sky: SkyBlend | null;
  load: (url: (h: Hour) => string) => Promise<void>;
  blend: (a: Hour, b: Hour, k: number) => { sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; expo: number };
};

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#efe2c4", "#4b7bb5", "#ffb050"), A0 = PRESETS.afternoon;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 2048, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);
  let urlOf: (h: Hour) => string = () => "";
  const PP = palette("#efe2c4", "#4b7bb5", "#ffb050");
  PP.skyTop = new THREE.Color(A0.painted.top);
  PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo });
  paint.renderOrder = -9;

  const envs: Partial<Record<Hour, { env: THREE.Texture; az: number }>> = {};

  const L: Lights = {
    light,
    sky: null,
    load: async (url) => {
      urlOf = url;
      const hs = ["afternoon", "night", "dawn"] as Hour[];
      L.sky = await skyBlend(scene, gl, hs.map(url), { envCap: 3 });
      const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
      for (const h of hs) {
        const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(url(h));
        const img = t.image as unknown as { data: Float32Array; width: number; height: number };
        let best = -1, bi = 0;
        for (let i = 0; i < img.width * img.height; i++) {
          const l = img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2];
          if (l > best) { best = l; bi = i; }
        }
        const d2 = new Float32Array(img.data.length);
        for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 3);
        const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType);
        noSun.mapping = THREE.EquirectangularReflectionMapping;
        noSun.flipY = t.flipY;
        noSun.minFilter = noSun.magFilter = THREE.LinearFilter;
        noSun.needsUpdate = true;
        const pm = new THREE.PMREMGenerator(gl);
        envs[h] = { env: pm.fromEquirectangular(noSun).texture, az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI };
        pm.dispose(); noSun.dispose(); t.dispose();
      }
    },
    blend: (a, b, k) => {
      const A = PRESETS[a], B = PRESETS[b];
      const sun = new THREE.Vector3(...A.light.sun).normalize().lerp(new THREE.Vector3(...B.light.sun).normalize(), k).normalize();
      light.move(sun);
      light.sun.color.set(mixC(A.light.warm, B.light.warm, k));
      light.sun.intensity = mixN(A.light.strength, B.light.strength, k);
      light.sky.color.set(mixC(A.skyCol, B.skyCol, k));
      light.sky.groundColor.set(mixC(A.groundCol, B.groundCol, k));
      light.sky.intensity = mixN(A.light.fill, B.light.fill, k);
      scene.environmentIntensity = mixN(A.env, B.env, k);
      const f = scene.fog as THREE.Fog;
      f.color.set(mixC(A.fogColor, B.fogColor, k));
      f.near = mixN(A.fog[0], B.fog[0], k);
      f.far = mixN(A.fog[1], B.fog[1], k);
      if (L.sky) {
        L.sky.set(
          { url: urlOf(a), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
          { url: urlOf(b), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) },
          k
        );
      }
      const h = k < 0.5 ? a : b, E = envs[h];
      if (E) {
        scene.environment = E.env;
        const Ps = PRESETS[h].light.sun;
        scene.environmentRotation.set(0, E.az - Math.atan2(Ps[2], Ps[0]), 0);
      }
      PP.skyTop.set(mixC(A.painted.top, B.painted.top, k));
      PP.horizon.set(mixC(A.painted.hor, B.painted.hor, k));
      const sunCol = light.sun.color.clone();
      const character: CharacterLight = {
        key: { dir: [sun.x, sun.y, sun.z], color: `#${sunCol.getHexString()}`, strength: light.sun.intensity },
        lamps: [],
        shadow: mixC(A.character.shadow, B.character.shadow, k),
        shadowStrength: mixN(A.character.strength, B.character.strength, k),
        shadowLength: mixN(A.character.length, B.character.length, k),
        color: mixC(A.character.color, B.character.color, k),
        ambient: mixC(A.character.ambient, B.character.ambient, k),
      };
      return { sun, sunCol, character, expo: mixN(A.expo, B.expo, k) };
    },
  };
  return L;
};

export const skyUrls = (sf: (p: string) => string) => (h: Hour) => sf(PRESETS[h].hdr);
