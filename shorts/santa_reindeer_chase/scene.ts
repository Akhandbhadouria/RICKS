// CHRISTMAS REINDEER CHASE — 54s ONE-SHOT (0-Cut) Cinematic 3D Engine
// Every beat connects continuously with dynamic tracking, orbits, cranes, whip pans,
// articulated reindeer leg gaits, animated hinged gift box, snow bursts, and nostril steam.
import * as THREE from "three";
import {
  buildToonRicV2,
  ricRunV2,
  ricWalkV2,
  ricStandV2,
  ricJumpV2,
  type RicPoseV2,
} from "../../kit/character/toon/ric/v2";
import {
  buildChristmasVillage,
  buildReindeer,
  buildBrassBell,
  buildCarrot,
} from "../christmas_reindeer_preview/cinematic_env";
import type { ReindeerGait } from "../christmas_reindeer_preview/realistic_reindeer";
import {
  CAST_STYLES,
  CHRISTMAS_CHAR_LIGHT,
  RAGE_CHAR_LIGHT,
  buildUpgradedSantaSleigh,
} from "./cast";

export const FPS = 30;
export const DURATION_SEC = 54;
export const TOTAL_FRAMES = FPS * DURATION_SEC; // 1620 frames
export const W = 1080;
export const H = 1920;

interface CaptionCue {
  start: number;
  end: number;
  text: string;
  accent?: string;
}

const CAPTIONS: CaptionCue[] = [
  { start: 0.0, end: 2.3, text: "SANTA KA REINDEER", accent: "#ff5c5c" },
  { start: 2.3, end: 4.7, text: "BHAAGNA BEKAAR HAI!", accent: "#ffd452" },
  { start: 4.7, end: 7.0, text: "80 KI SPEED SE DAUDTA HAI!", accent: "#ff5c5c" },

  { start: 7.0, end: 9.5, text: "SABSE BADI GALTI: PED!", accent: "#ff7052" },
  { start: 9.5, end: 11.8, text: "BHAI YE UDNA JAANTA HAI!", accent: "#7ae6ff" },
  { start: 11.8, end: 14.0, text: "SEEDHA SAAMNE AA JAYEGA!", accent: "#ffd452" },

  { start: 14.0, end: 16.4, text: "JEB SE GHANTI NIKALO!", accent: "#ffd452" },
  { start: 16.4, end: 18.8, text: "BOLO — HO HO HO!", accent: "#6dff9e" },
  { start: 18.8, end: 21.0, text: "REINDEER CONFUSE!", accent: "#7ae6ff" },

  { start: 21.0, end: 23.4, text: "OVERACTING MAT KARNA!", accent: "#ff5c5c" },
  { start: 23.4, end: 25.8, text: "LAAL NAAK TURBO MODE!", accent: "#ff3b3b" },
  { start: 25.8, end: 28.0, text: "DOUBLE GUSSA ON!", accent: "#ff5c5c" },

  { start: 28.0, end: 30.4, text: "GIANT GIFT BOX MEIN KOODO!", accent: "#ffd452" },
  { start: 30.4, end: 32.8, text: "GIFTS KO NUKSAN NAHI!", accent: "#6dff9e" },
  { start: 32.8, end: 35.0, text: "SMARTEST DISGUISE!", accent: "#7ae6ff" },

  { start: 35.0, end: 37.4, text: "DOST SE GAAJAR PHENKWAO!", accent: "#ff9b3d" },
  { start: 37.4, end: 39.8, text: "SAB BHOOL KAR BHAAGA!", accent: "#6dff9e" },
  { start: 39.8, end: 42.0, text: "CARROT DISTRACTION!", accent: "#ffd452" },

  { start: 42.0, end: 44.8, text: "PAR RUKO... AASMAAN DEKHO!", accent: "#7ae6ff" },
  { start: 44.8, end: 48.0, text: "ASLI SANTA AA RAHE HAIN!", accent: "#ff5c5c" },

  { start: 48.0, end: 51.0, text: "YE GIFT DELIVERY READY HAI!", accent: "#ffd452" },
  { start: 51.0, end: 54.0, text: "SEEDHA NORTH POLE!", accent: "#ff5c5c" },
];

export const APPROVAL_SAMPLES: Array<{ id: string; sec: number; label: string }> = [
  { id: "01", sec: 1.2, label: "01 | 1.2s — HOOK: Low-Angle Running Feet" },
  { id: "02", sec: 5.5, label: "02 | 5.5s — HOOK: Reindeer Galloping In" },
  { id: "03", sec: 12.0, label: "03 | 12.0s — MISTAKE #1: Hovering Eye-to-Eye" },
  { id: "04", sec: 18.8, label: "04 | 18.8s — TRICK #1: Brass Bell HO HO HO" },
  { id: "05", sec: 20.5, label: "05 | 20.5s — TRICK #1: Confused Head Tilt" },
  { id: "06", sec: 26.2, label: "06 | 26.2s — ESCALATION: Red-Nose Rage Pawing" },
  { id: "07", sec: 33.2, label: "07 | 33.2s — TRICK #2: Peeking in Gift Box" },
  { id: "08", sec: 36.4, label: "08 | 36.4s — TRICK #3: Pip Carrot Flip" },
  { id: "09", sec: 40.5, label: "09 | 40.5s — TRICK #3: Reindeer Leaps for Carrot" },
  { id: "10", sec: 46.2, label: "10 | 46.2s — CLIMAX: Santa Sleigh Descends" },
  { id: "11", sec: 50.8, label: "11 | 50.8s — PUNCHLINE: Santa Kneels at Box" },
  { id: "12", sec: 53.5, label: "12 | 53.5s — OUTRO: Dew Silent Scream Push-In" },
];

function lerp(a: number, b: number, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  return a + (b - a) * k;
}

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function smoothstep(t: number): number {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
}

function windowU(sec: number, t0: number, t1: number): number {
  return clamp01((sec - t0) / Math.max(0.001, t1 - t0));
}

// ============================================================================
// CONTINUOUS 0-CUT CAMERA CHOREOGRAPHY (CatmullRomCurve3, never static!)
// ============================================================================
interface CamKey {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
}

const CAM_KEYS: CamKey[] = [
  // BEAT 1 (0-7s): Low-angle feet -> tilt up to Dew's face -> shoulder track -> whip pan to tree
  { t: 0.0, pos: [0.55, 0.52, -7.8], look: [0.25, 0.42, -12.0], fov: 46 },
  { t: 2.0, pos: [0.85, 0.68, -5.6], look: [0.10, 0.72, -10.0], fov: 45 },
  { t: 4.0, pos: [1.15, 1.55, -3.2], look: [-0.05, 1.48, -7.8], fov: 45 },
  { t: 6.4, pos: [1.05, 1.62, -0.4], look: [-0.35, 1.48, -4.6], fov: 46 },
  { t: 7.0, pos: [0.35, 1.65, -0.6], look: [-1.45, 1.65, -3.5], fov: 47 },

  // BEAT 2 (7-14s): Orbit tree trunk -> crane up to branch -> half-orbit Dew -> reveal hovering deer -> dive down
  { t: 9.0, pos: [0.15, 2.75, 0.4], look: [-1.45, 2.85, -3.5], fov: 46 },
  { t: 11.0, pos: [-0.45, 3.85, 0.8], look: [-1.45, 3.75, -3.5], fov: 46 },
  { t: 12.6, pos: [0.25, 3.85, 2.6], look: [-0.45, 3.75, -3.3], fov: 47 },
  { t: 14.0, pos: [0.15, 2.35, 3.1], look: [-0.85, 1.85, -2.1], fov: 46 },

  // BEAT 3 (14-21s): Follow fall into snow -> circular move around Dew's hand -> curved dolly to confused deer
  { t: 16.0, pos: [-0.05, 1.45, 3.3], look: [-0.95, 1.35, -1.4], fov: 45 },
  { t: 18.0, pos: [0.25, 1.95, 3.8], look: [-0.45, 1.85, -1.2], fov: 45 },
  { t: 20.8, pos: [0.85, 2.25, 4.3], look: [-0.25, 2.10, -1.3], fov: 46 },

  // BEAT 4 (21-28s): Orbit red nose -> low track through landing snow cloud -> sniff -> fast orbit & OTS charge
  { t: 23.0, pos: [1.15, 1.92, 3.8], look: [-0.35, 1.60, -1.0], fov: 45 },
  { t: 25.0, pos: [-0.25, 1.48, 4.9], look: [-0.55, 1.48, -1.0], fov: 46 },
  { t: 26.8, pos: [-0.35, 1.62, 5.2], look: [-0.55, 1.50, -0.9], fov: 46 },
  { t: 28.0, pos: [0.55, 1.68, 5.2], look: [-0.85, 1.42, 0.8], fov: 46 },

  // BEAT 5 (28-35s): Side-track to Gift Box -> curved dolly around box -> pull back as deer sniffs & passes
  { t: 30.0, pos: [0.35, 1.65, 5.6], look: [-1.35, 1.18, 2.1], fov: 45 },
  { t: 32.0, pos: [-0.45, 1.55, 5.3], look: [-1.35, 1.12, 2.1], fov: 43 },
  { t: 34.8, pos: [0.15, 1.85, 6.8], look: [-0.45, 1.32, 1.5], fov: 46 },

  // BEAT 6 (35-42s): Sweep past box to Pip -> orbit Pip's shoulder -> fast track carrot & crane up following flying deer
  { t: 36.8, pos: [0.85, 1.85, 6.2], look: [0.85, 1.55, 1.25], fov: 46 },
  { t: 38.8, pos: [2.25, 1.92, 5.2], look: [0.85, 1.55, -0.6], fov: 46 },
  { t: 41.8, pos: [0.85, 2.45, 5.8], look: [0.65, 2.15, -2.8], fov: 47 },

  // BEAT 7 (42-48s): Crane up to sky -> half-orbit Dew -> tilt up to Santa's sleigh -> orbit sleigh front & drop
  { t: 44.0, pos: [-0.15, 2.05, 6.4], look: [-0.85, 1.55, 1.8], fov: 45 },
  { t: 46.0, pos: [0.15, 2.25, 6.8], look: [-0.15, 3.15, -2.2], fov: 46 },
  { t: 48.0, pos: [0.35, 1.92, 6.6], look: [-0.65, 1.65, 0.4], fov: 45 },

  // BEAT 8 (48-54s): Follow sleigh landing -> side-track Santa to box -> fast orbit -> push-in on Dew's shocked face
  { t: 50.0, pos: [0.45, 1.78, 6.4], look: [-0.35, 1.55, 1.2], fov: 44 },
  { t: 52.0, pos: [-0.15, 1.78, 6.0], look: [-0.75, 1.52, 1.8], fov: 43 },
  { t: 53.2, pos: [-0.55, 1.88, 5.2], look: [-1.15, 1.82, 2.1], fov: 41 },
  { t: 54.0, pos: [-0.85, 1.92, 4.4], look: [-1.35, 1.92, 2.15], fov: 39 },
];

const camPosCurve = new THREE.CatmullRomCurve3(
  CAM_KEYS.map((k) => new THREE.Vector3(...k.pos)),
  false,
  "centripetal",
  0.35,
);
const camLookCurve = new THREE.CatmullRomCurve3(
  CAM_KEYS.map((k) => new THREE.Vector3(...k.look)),
  false,
  "centripetal",
  0.35,
);

function sampleContinuousCamera(sec: number): {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
} {
  const n = CAM_KEYS.length;
  let seg = n - 2;
  let localT = 1;
  for (let i = 0; i < n - 1; i++) {
    if (sec <= CAM_KEYS[i + 1].t) {
      seg = i;
      const span = Math.max(0.001, CAM_KEYS[i + 1].t - CAM_KEYS[i].t);
      localT = clamp01((sec - CAM_KEYS[i].t) / span);
      break;
    }
  }
  const u = (seg + localT) / (n - 1);
  const pos = camPosCurve.getPoint(u);
  const look = camLookCurve.getPoint(u);
  const fov = lerp(CAM_KEYS[seg].fov, CAM_KEYS[seg + 1].fov, smoothstep(localT));

  // Continuous handheld drift + Beat 4 rage tremor (never static!)
  const rageU = sec >= 25.0 && sec <= 28.5 ? Math.sin(windowU(sec, 25.0, 28.5) * Math.PI) : 0;
  pos.x += Math.sin(sec * 2.1) * 0.015 + Math.sin(sec * 36) * 0.018 * rageU;
  pos.y += Math.cos(sec * 2.5) * 0.012 + Math.cos(sec * 42) * 0.012 * rageU;
  const roll = Math.sin(sec * 1.3) * 0.007;

  return { pos, look, fov, roll };
}

// ============================================================================
// CUSTOM ANIMATED PROPS (Hinged Gift Box, Snow Bursts, Nostril Steam)
// ============================================================================
function buildAnimatedGiftBox(lidOpenRad: number, tiltZ = 0): THREE.Group {
  const root = new THREE.Group();
  const boxGroup = new THREE.Group();
  boxGroup.rotation.z = tiltZ;

  const redMat = new THREE.MeshStandardMaterial({ color: "#b81d2a", roughness: 0.48, metalness: 0.06 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#f6c445", roughness: 0.25, metalness: 0.78 });

  // Hollow box walls so Dew can actually sit inside & peek out!
  const wallT = 0.08;
  const Wb = 1.24;
  const Hb = 1.05;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(Wb, wallT, Wb), redMat);
  floor.position.y = wallT / 2;
  floor.receiveShadow = true;
  boxGroup.add(floor);

  const front = new THREE.Mesh(new THREE.BoxGeometry(Wb, Hb, wallT), redMat);
  front.position.set(0, Hb / 2, Wb / 2 - wallT / 2);
  front.castShadow = true;
  boxGroup.add(front);

  const back = new THREE.Mesh(new THREE.BoxGeometry(Wb, Hb, wallT), redMat);
  back.position.set(0, Hb / 2, -Wb / 2 + wallT / 2);
  back.castShadow = true;
  boxGroup.add(back);

  const left = new THREE.Mesh(new THREE.BoxGeometry(wallT, Hb, Wb), redMat);
  left.position.set(-Wb / 2 + wallT / 2, Hb / 2, 0);
  left.castShadow = true;
  boxGroup.add(left);

  const right = new THREE.Mesh(new THREE.BoxGeometry(wallT, Hb, Wb), redMat);
  right.position.set(Wb / 2 - wallT / 2, Hb / 2, 0);
  right.castShadow = true;
  boxGroup.add(right);

  // Vertical golden ribbon bands on walls
  const ribF = new THREE.Mesh(new THREE.BoxGeometry(0.22, Hb + 0.02, Wb + 0.03), goldMat);
  ribF.position.set(0, Hb / 2, 0);
  boxGroup.add(ribF);
  const ribS = new THREE.Mesh(new THREE.BoxGeometry(Wb + 0.03, Hb + 0.02, 0.22), goldMat);
  ribS.position.set(0, Hb / 2, 0);
  boxGroup.add(ribS);

  // Hinged Lid pivoted at back edge (-Wb/2)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, Hb, -Wb / 2);
  lidPivot.rotation.x = -lidOpenRad;

  const lid = new THREE.Mesh(new THREE.BoxGeometry(Wb + 0.10, 0.16, Wb + 0.10), redMat);
  lid.position.set(0, 0.08, Wb / 2);
  lid.castShadow = true;
  lidPivot.add(lid);

  const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, Wb + 0.12), goldMat);
  lidRib1.position.set(0, 0.08, Wb / 2);
  lidPivot.add(lidRib1);
  const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(Wb + 0.12, 0.18, 0.24), goldMat);
  lidRib2.position.set(0, 0.08, Wb / 2);
  lidPivot.add(lidRib2);

  // Golden bow loops on top of lid
  for (const ang of [-0.55, 0.55]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16), goldMat);
    loop.position.set(Math.sin(ang) * 0.16, 0.26, Wb / 2);
    loop.rotation.y = ang;
    lidPivot.add(loop);
  }

  boxGroup.add(lidPivot);
  root.add(boxGroup);
  return root;
}

function buildSnowBurst(x: number, y: number, z: number, progress: number, radius = 1.1): THREE.Group {
  const g = new THREE.Group();
  if (progress <= 0 || progress >= 1) return g;
  const alpha = (1 - progress) * 0.72;
  const mat = new THREE.MeshStandardMaterial({
    color: "#f2f8ff",
    roughness: 0.9,
    transparent: true,
    opacity: alpha,
  });
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const dist = progress * radius;
    const r = (0.14 + (i % 3) * 0.05) * (1 - progress * 0.45);
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat);
    m.position.set(
      x + Math.cos(ang) * dist,
      y + 0.10 + Math.sin(progress * Math.PI) * 0.45,
      z + Math.sin(ang) * dist,
    );
    g.add(m);
  }
  return g;
}

function buildSnowPuffs(sec: number, x: number, z: number, intensity: number): THREE.Group {
  const puffs = new THREE.Group();
  if (intensity <= 0.01) return puffs;
  const puffMat = new THREE.MeshStandardMaterial({
    color: "#eef6ff",
    roughness: 0.9,
    transparent: true,
    opacity: 0.55 * intensity,
  });
  for (let i = 0; i < 6; i++) {
    const phase = (sec * 4.5 + i * 0.37) % 1.0;
    const r = 0.08 + phase * 0.16;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), puffMat);
    const side = (i % 2 === 0 ? -1 : 1) * (0.18 + phase * 0.22);
    m.position.set(x + side, 0.06 + phase * 0.36, z - 0.35 - phase * 0.85);
    m.scale.setScalar(1.0 - phase * 0.45);
    puffs.add(m);
  }
  return puffs;
}

function buildNostrilSteam(sec: number, x: number, y: number, z: number, yaw: number, intensity: number): THREE.Group {
  const g = new THREE.Group();
  if (intensity <= 0.05) return g;
  const mat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.95,
    transparent: true,
    opacity: 0.48 * intensity,
  });
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  for (let i = 0; i < 4; i++) {
    const ph = (sec * 3.2 + i * 0.25) % 1.0;
    const side = i % 2 === 0 ? -0.09 : 0.09;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + ph * 0.09, 7, 6), mat);
    m.position.set(
      x + fx * (1.28 + ph * 0.45) + side,
      y + 1.65 + ph * 0.22,
      z + fz * (1.28 + ph * 0.45),
    );
    g.add(m);
  }
  return g;
}

function compositeFrame(
  srcCanvas: HTMLCanvasElement,
  sec: number,
  redTint = 0,
): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const g = out.getContext("2d")!;

  g.drawImage(srcCanvas, 0, 0, W, H);

  const bloom = document.createElement("canvas");
  bloom.width = W / 4;
  bloom.height = H / 4;
  const bg = bloom.getContext("2d")!;
  bg.filter = "blur(10px) brightness(1.15) contrast(1.40)";
  bg.drawImage(srcCanvas, 0, 0, bloom.width, bloom.height);

  g.save();
  g.globalCompositeOperation = "screen";
  g.globalAlpha = 0.20 + redTint * 0.14;
  g.drawImage(bloom, 0, 0, W, H);
  g.restore();

  if (redTint > 0.01) {
    const rg = g.createRadialGradient(W * 0.42, H * 0.48, 40, W * 0.46, H * 0.50, W * 0.85);
    rg.addColorStop(0, `rgba(255, 38, 38, ${(0.28 * redTint).toFixed(3)})`);
    rg.addColorStop(0.55, `rgba(210, 18, 28, ${(0.14 * redTint).toFixed(3)})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
  }

  const vig = g.createRadialGradient(W / 2, H * 0.48, W * 0.35, W / 2, H / 2, W * 0.88);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(4,7,18,0.44)");
  g.fillStyle = vig;
  g.fillRect(0, 0, W, H);

  const cue = CAPTIONS.find((c) => sec >= c.start && sec < c.end) ?? CAPTIONS[CAPTIONS.length - 1];
  const age = sec - cue.start;
  const pop = age < 0.14 ? 0.84 + 0.16 * (age / 0.14) : 1.0;

  g.save();
  g.translate(W / 2, H * 0.78);
  g.scale(pop, pop);
  g.font = "900 56px 'Arial Black', 'Impact', sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.miterLimit = 2;

  g.shadowColor = "rgba(0,0,0,0.88)";
  g.shadowBlur = 14;
  g.shadowOffsetY = 5;

  g.lineWidth = 14;
  g.strokeStyle = "#0b0f1c";
  g.strokeText(cue.text, 0, 0);

  g.shadowBlur = 0;
  g.shadowOffsetY = 0;
  g.fillStyle = cue.accent ?? "#ffffff";
  g.fillText(cue.text, 0, 0);
  g.restore();

  return out;
}

async function run() {
  const hash = window.location.hash.replace("#", "").toLowerCase();
  const mode: "approval" | "film" = hash === "film" ? "film" : "approval";

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b152b");
  scene.fog = new THREE.FogExp2("#142342", 0.022);

  const hemi = new THREE.HemisphereLight("#9ec5ff", "#3a2a20", 0.98);
  scene.add(hemi);

  const moonKey = new THREE.DirectionalLight("#cde2ff", 1.85);
  moonKey.position.set(-10, 18, 9);
  moonKey.castShadow = true;
  moonKey.shadow.mapSize.set(2048, 2048);
  moonKey.shadow.camera.near = 1;
  moonKey.shadow.camera.far = 50;
  moonKey.shadow.camera.left = -14;
  moonKey.shadow.camera.right = 14;
  moonKey.shadow.camera.top = 16;
  moonKey.shadow.camera.bottom = -12;
  moonKey.shadow.bias = -0.0005;
  moonKey.shadow.normalBias = 0.02;
  scene.add(moonKey);

  const warmFill = new THREE.DirectionalLight("#ffbf73", 0.78);
  warmFill.position.set(8, 7, 10);
  scene.add(warmFill);

  const world = buildChristmasVillage();
  scene.add(world.group);

  // Persistent climbable pine tree trunk & sturdy branch at (-2.05, 0, -3.5)
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.38, 4.4, 12),
    new THREE.MeshStandardMaterial({ color: "#422615", roughness: 0.9 }),
  );
  trunk.position.set(-2.25, 2.2, -3.5);
  trunk.castShadow = true;
  scene.add(trunk);

  const branch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 2.4, 12),
    new THREE.MeshStandardMaterial({ color: "#4a2c1a", roughness: 0.85 }),
  );
  branch.rotation.z = Math.PI / 2 - 0.05;
  branch.position.set(-1.55, 2.85, -3.5);
  branch.castShadow = true;
  scene.add(branch);

  const snowAttr = world.snowPoints.geometry.getAttribute("position") as THREE.BufferAttribute;
  const baseSnow = new Float32Array(snowAttr.array.length);
  baseSnow.set(snowAttr.array as Float32Array);

  const updateEnvironment = (sec: number) => {
    const arr = snowAttr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const bx = baseSnow[i];
      const by = baseSnow[i + 1];
      const bz = baseSnow[i + 2];
      arr[i] = bx + Math.sin(sec * 1.1 + i * 0.07) * 0.42;
      let ny = (by - sec * 1.35) % 14.0;
      if (ny < 0) ny += 14.0;
      arr[i + 1] = ny + 0.25;
      arr[i + 2] = bz + Math.cos(sec * 0.8 + i * 0.05) * 0.25;
    }
    snowAttr.needsUpdate = true;
    world.lanternLights.forEach((lt, idx) => {
      lt.intensity = 11.5 + Math.sin(sec * 5.5 + idx * 1.9) * 0.9;
    });
  };

  const dynamicLayer = new THREE.Group();
  scene.add(dynamicLayer);
  const clearDynamic = () => {
    while (dynamicLayer.children.length > 0) dynamicLayer.remove(dynamicLayer.children[0]);
  };

  const cam = new THREE.PerspectiveCamera(42, W / H, 0.1, 120);

  function renderAt(sec: number): number {
    const frame = Math.round(sec * FPS);
    clearDynamic();
    updateEnvironment(sec);

    // =========================================================================
    // 1. GIFT BOX STATE (Hinged Lid & Tilt in Beat 5 -> Beat 8)
    // =========================================================================
    let boxX = -1.35;
    let boxY = 0;
    let boxZ = 2.15;
    let lidOpen = 0.02;
    let boxTiltZ = 0;

    if (sec >= 29.8 && sec < 31.8) {
      // Lid swings open as Dew dives in, then snaps shut to a peek crack
      const openU = windowU(sec, 29.8, 30.8);
      const closeU = windowU(sec, 30.8, 31.8);
      lidOpen = sec < 30.8 ? lerp(0.02, 1.35, smoothstep(openU)) : lerp(1.35, 0.18, smoothstep(closeU));
    } else if (sec >= 31.8 && sec < 42.0) {
      lidOpen = 0.18 + Math.sin(sec * 4) * 0.03;
    } else if (sec >= 42.0 && sec < 48.0) {
      const openU = smoothstep(windowU(sec, 42.0, 43.2));
      lidOpen = lerp(0.18, 1.42, openU);
    } else if (sec >= 48.0 && sec < 52.0) {
      const closeU = smoothstep(windowU(sec, 48.0, 49.5));
      lidOpen = lerp(1.42, 0.45, closeU);
    } else if (sec >= 52.0) {
      const liftU = smoothstep(windowU(sec, 52.0, 53.6));
      lidOpen = lerp(0.45, 0.58, liftU);
      boxY = lerp(0, 0.42, liftU);
      boxTiltZ = lerp(0, -0.14, liftU);
    }

    const giftBox = buildAnimatedGiftBox(lidOpen, boxTiltZ);
    giftBox.position.set(boxX, boxY, boxZ);
    giftBox.rotation.y = 0.22;
    dynamicLayer.add(giftBox);

    // =========================================================================
    // 2. CONTINUOUS DEW CHOREOGRAPHY (0s -> 54s, zero teleports!)
    // =========================================================================
    let dewPose: RicPoseV2;
    let dewLighting = CHRISTMAS_CHAR_LIGHT;
    let dewSweat = false;
    let showBell = false;
    let bellPos: [number, number, number] = [0, 0, 0];
    let bellRotZ = 0;

    if (sec < 6.4) {
      // Beat 1: Sprint down the street, brief stumble around 3.2s, glancing back
      const stumble = sec >= 2.9 && sec <= 3.6 ? Math.sin(windowU(sec, 2.9, 3.6) * Math.PI) : 0;
      dewPose = ricRunV2(
        frame,
        [0.25, 0, -11.5],
        [-0.85, 0, -4.4],
        0,
        6.4 * FPS,
        {
          eyes: "O",
          mouth: "o",
          mouthOpen: 0.98 + 0.14 * Math.sin(sec * 12),
          pupil: 0.58,
          look: [-0.45, 0.08],
          brows: { ang: 0.24, height: 0.04 },
        },
        { faceTurn: 0.16 },
      );
      dewPose.head = { turn: -0.26 + 0.08 * Math.sin(sec * 5), tilt: -0.07 - 0.15 * stumble };
      dewPose.lean = [dewPose.lean[0] + 0.22 * stumble, dewPose.lean[1]];
      dewSweat = true;
    } else if (sec < 7.2) {
      // Dodge sideways toward tree trunk (-0.85, -4.4) -> (-1.65, -3.5)
      dewPose = ricRunV2(
        frame,
        [-0.85, 0, -4.4],
        [-1.65, 0, -3.5],
        6.4 * FPS,
        0.8 * FPS,
        { eyes: "O", mouth: "o", mouthOpen: 1.0, pupil: 0.58, look: [0.3, 0.1], brows: { ang: 0.24, height: 0.04 } },
      );
      dewSweat = true;
    } else if (sec < 9.0) {
      // Beat 2a: Climb trunk up onto thick branch at (-1.45, 2.95, -3.5)
      dewPose = ricJumpV2(
        frame,
        [-1.65, 0, -3.5],
        [-1.45, 2.95, -3.5],
        7.2 * FPS,
        1.8 * FPS,
        0.45,
        { eyes: "O", mouth: "o", mouthOpen: 0.85, pupil: 0.58, look: [0.25, 0.3], brows: { ang: 0.22, height: 0.03 } },
        0.75,
      );
      dewSweat = true;
    } else if (sec < 13.4) {
      // Beat 2b: Crouch in relief (9-11s) -> smile fades to shock as Reindeer hovers eye-to-eye (11-13.4s)
      const shocked = sec >= 11.1;
      dewPose = ricStandV2(
        frame,
        [-1.45, 2.95, -3.5],
        0.95,
        shocked
          ? { eyes: "O", mouth: "o", mouthOpen: 1.08, pupil: 0.54, look: [0.55, 0.04], brows: { ang: 0.26, height: 0.042 } }
          : { eyes: "open", lid: 0.28, mouth: "smile", mouthOpen: 0.65, look: [0.35, -0.35], brows: { ang: -0.08, height: 0.01 } },
        { headTurn: 0.16 },
      );
      dewPose.lean = [-0.10, -0.04];
      dewPose.handR = [-1.05, 4.30, -3.20];
      dewPose.handL = [-1.80, 4.25, -3.75];
      dewSweat = shocked;
    } else if (sec < 15.2) {
      // Beat 2c -> 3a: Slip backward off branch and land in snow pile at (-1.05, 0, -1.4)
      dewPose = ricJumpV2(
        frame,
        [-1.45, 2.95, -3.5],
        [-1.05, 0, -1.4],
        13.4 * FPS,
        1.8 * FPS,
        0.35,
        { eyes: "O", mouth: "o", mouthOpen: 1.1, pupil: 0.54, look: [0.3, -0.2], brows: { ang: 0.24, height: 0.04 } },
        0.45,
      );
      dewSweat = true;
    } else if (sec < 18.0) {
      // Beat 3b: Pull brass bell from pocket & puff chest
      const pullU = smoothstep(windowU(sec, 16.0, 17.6));
      dewPose = ricStandV2(
        frame,
        [-1.05, 0, -1.4],
        0.48,
        {
          eyes: "open",
          lid: 0.35,
          mouth: sec >= 17.0 ? "smirk" : "o",
          mouthOpen: 0.5,
          look: [0.4, 0.06],
          brows: { ang: -0.14, height: -0.006 },
        },
        { headTurn: -0.14 },
      );
      dewPose.handR = [lerp(-0.85, -0.58, pullU), lerp(1.25, 2.08, pullU), lerp(-1.35, -1.02, pullU)];
      dewPose.gripR = "fist";
      if (sec >= 16.3) {
        showBell = true;
        bellPos = [dewPose.handR[0], dewPose.handR[1] - 0.12, dewPose.handR[2] + 0.04];
        bellRotZ = -0.25 + Math.sin(sec * 14) * 0.12;
      }
    } else if (sec < 21.0) {
      // Beat 3c: Vigorously shake bell & yell "HO! HO! HO!"
      const ringShake = Math.sin(sec * 20) * 0.16;
      dewPose = ricStandV2(
        frame,
        [-1.05, 0, -1.4],
        0.48,
        {
          eyes: "open",
          lid: 0.42,
          mouth: "laugh",
          mouthOpen: 0.82 + 0.28 * Math.abs(Math.sin(sec * 9)),
          look: [0.42, 0.08],
          brows: { ang: -0.16, height: -0.008 },
        },
        { headTurn: -0.14 },
      );
      dewPose.handR = [-0.58 + ringShake * 0.35, 2.12 + Math.abs(ringShake) * 0.2, -1.02];
      dewPose.gripR = "fist";
      showBell = true;
      bellPos = [dewPose.handR[0], dewPose.handR[1] - 0.14, dewPose.handR[2] + 0.04];
      bellRotZ = -0.30 + ringShake * 2.5;
    } else if (sec < 27.6) {
      // Beat 4: Bell smile turns to nervous grin -> stiff terror as reindeer sniffs & rages!
      const terror = sec >= 24.8;
      const ringShake = terror ? 0 : Math.sin(sec * 12) * 0.08;
      dewPose = ricStandV2(
        frame,
        [-1.05, 0, -1.4],
        0.55,
        terror
          ? { eyes: "O", mouth: "o", mouthOpen: 1.12, pupil: 0.52, look: [0.55, -0.05], brows: { ang: 0.34, height: 0.04 }, flush: 0.25 }
          : { eyes: "open", lid: 0.18, mouth: "smile", mouthOpen: 0.4, look: [0.48, 0.02], brows: { ang: 0.18, height: 0.025 } },
        { headTurn: 0.14 },
      );
      dewPose.lean = terror ? [-0.14, -0.05] : [0, 0];
      if (!terror) {
        dewPose.handR = [-0.60 + ringShake * 0.2, 2.02, -1.05];
        showBell = true;
        bellPos = [dewPose.handR[0], dewPose.handR[1] - 0.14, dewPose.handR[2] + 0.04];
        bellRotZ = -0.2 + ringShake;
      } else {
        dewPose.handR = [-0.65, 1.82, -1.12];
        dewPose.handL = [-1.35, 1.78, -1.18];
      }
      dewLighting = terror ? RAGE_CHAR_LIGHT : CHRISTMAS_CHAR_LIGHT;
      dewSweat = terror;
    } else if (sec < 30.0) {
      // Beat 5a: Sprint from (-1.05, -1.4) to Gift Box (-1.35, 2.15)
      dewPose = ricRunV2(
        frame,
        [-1.05, 0, -1.4],
        [-1.35, 0, 1.35],
        27.6 * FPS,
        2.4 * FPS,
        { eyes: "O", mouth: "o", mouthOpen: 1.05, pupil: 0.56, look: [0.1, -0.1], brows: { ang: 0.26, height: 0.04 } },
      );
      dewSweat = true;
    } else if (sec < 31.6) {
      // Beat 5b: Dive into the Giant Gift Box!
      dewPose = ricJumpV2(
        frame,
        [-1.35, 0, 1.35],
        [-1.35, -0.36, 2.15],
        30.0 * FPS,
        1.6 * FPS,
        1.05,
        { eyes: "O", mouth: "o", mouthOpen: 0.85, pupil: 0.56, look: [0.3, 0.1], brows: { ang: 0.2, height: 0.03 } },
        0.35,
      );
    } else if (sec < 42.0) {
      // Beat 5c & 6: Peeking from inside Gift Box with wide terrified eyes -> relieved peek
      const happy = sec >= 39.5;
      dewPose = ricStandV2(
        frame,
        [-1.35, -0.36, 2.15],
        0.32,
        happy
          ? { eyes: "open", lid: 0.15, mouth: "smile", mouthOpen: 0.72, look: [0.5, 0.05], brows: { ang: 0.06, height: 0.015 } }
          : { eyes: "O", mouth: "o", mouthOpen: 0.35, pupil: 0.56, look: [0.5, 0.05], brows: { ang: 0.24, height: 0.035 } },
        { headTurn: 0.20 },
      );
      dewPose.handR = [-0.98, 0.96, 2.40];
      dewPose.handL = [-1.72, 0.96, 2.30];
      dewSweat = !happy;
    } else if (sec < 48.0) {
      // Beat 7: Emerge & give Pip thumbs-up (42-44s) -> freeze looking up at Santa's sleigh (44-48s)
      const seesSanta = sec >= 44.5;
      dewPose = ricStandV2(
        frame,
        [-1.35, seesSanta ? -0.18 : -0.12, 2.15],
        0.25,
        seesSanta
          ? { eyes: "O", mouth: "o", mouthOpen: 0.95, pupil: 0.54, look: [0.15, 0.55], brows: { ang: 0.26, height: 0.04 } }
          : { eyes: "arc", mouth: "laugh", mouthOpen: 1.15, look: [0.55, 0.05], brows: { ang: 0.1, height: 0.02 } },
        { headTurn: seesSanta ? 0.05 : 0.28 },
      );
      if (!seesSanta) {
        dewPose.handR = [-0.72, 1.55, 2.32];
        dewPose.gripR = "fist";
      } else {
        dewPose.handR = [-0.92, 1.15, 2.40];
        dewPose.handL = [-1.76, 1.15, 2.36];
      }
      dewSweat = seesSanta;
    } else {
      // Beat 8: Silent scream in horror as Santa lifts & tilts the gift box!
      dewPose = ricStandV2(
        frame,
        [-1.35, -0.08 + boxY, 2.15],
        0.22,
        {
          eyes: "O",
          mouth: "o",
          mouthOpen: 1.25,
          pupil: 0.46,
          look: [0.15, 0.12],
          brows: { ang: 0.34, height: 0.048 },
          flush: 0.26,
        },
        { headTurn: 0.12 },
      );
      dewPose.handR = [-0.98, 1.08 + boxY, 2.42];
      dewPose.handL = [-1.72, 1.08 + boxY, 2.38];
      dewSweat = true;
    }

    dynamicLayer.add(buildToonRicV2(dewPose, { ...CAST_STYLES.dew, lighting: dewLighting, sweat: dewSweat }));
    if (showBell) {
      const bell = buildBrassBell();
      bell.position.set(...bellPos);
      bell.rotation.z = bellRotZ;
      bell.scale.setScalar(1.38);
      dynamicLayer.add(bell);
    }

    // Snow burst when Dew lands at 15.0s
    if (sec >= 14.9 && sec <= 16.0) {
      dynamicLayer.add(buildSnowBurst(-1.05, 0, -1.4, windowU(sec, 14.9, 16.0), 1.25));
    }

    // =========================================================================
    // 3. CONTINUOUS ARTICULATED REINDEER (0s -> 54s)
    // =========================================================================
    let deerX = 0;
    let deerY = 0;
    let deerZ = -14.5;
    let deerRotY = 0;
    let deerGait: ReindeerGait = "gallop";
    let deerPhase = sec * 11.8;
    let deerPose: "charge" | "hover" | "freeze" | "rage" | "lunge" = "charge";
    let deerNoseGlow = 1.45;
    let deerHeadTilt = 0;
    let deerHeadPitch = 0;
    let snowPuffIntensity = 0;
    let nostrilSteam = 0;

    if (sec < 7.0) {
      // Beat 1: Gallop behind Dew & lunge at the end
      const u = smoothstep(sec / 7.0);
      deerX = lerp(0.15, -0.35, u);
      deerZ = lerp(-14.8, -5.2, u);
      deerRotY = lerp(0.05, -0.15, u);
      deerGait = "gallop";
      deerPhase = sec * 12.0;
      deerNoseGlow = 1.55 + 0.25 * Math.sin(sec * 8);
      snowPuffIntensity = 1.0;
      nostrilSteam = sec >= 4.0 ? 0.85 : 0.3;
    } else if (sec < 9.5) {
      // Beat 2a: Trots to tree & takes off smoothly
      const u = smoothstep(windowU(sec, 7.0, 9.5));
      deerX = lerp(-0.35, 0.45, u);
      deerY = lerp(0, 1.85, clamp01((u - 0.35) / 0.65));
      deerZ = lerp(-5.2, -3.2, u);
      deerRotY = lerp(-0.15, -1.42, u);
      deerGait = u < 0.4 ? "trot" : "hover_paddle";
      deerPhase = sec * 9.5;
      deerNoseGlow = 1.55;
    } else if (sec < 18.2) {
      // Beat 2b -> 3b: Hovers eye-to-eye with Dew, then follows Dew down slightly in mid-air
      const riseU = smoothstep(windowU(sec, 9.5, 11.2));
      const dropU = smoothstep(windowU(sec, 14.2, 16.5));
      deerX = lerp(0.45, 0.25, dropU);
      deerY = lerp(1.85, 3.25, riseU) - dropU * 1.45 + Math.sin(sec * 4.5) * 0.10;
      deerZ = lerp(-3.2, -1.45, dropU);
      deerRotY = lerp(-1.42, -0.68, dropU);
      deerGait = "hover_paddle";
      deerPhase = sec * 9.2;
      deerPose = "hover";
      deerNoseGlow = 1.50;
    } else if (sec < 21.0) {
      // Beat 3c: Pauses mid-air & tilts head left then right in confusion!
      deerX = 0.25;
      deerY = 1.80 + Math.sin(sec * 3.2) * 0.08;
      deerZ = -1.45;
      deerRotY = -0.68;
      deerGait = "hover_paddle";
      deerPhase = sec * 4.8; // slower drift
      deerPose = "freeze";
      deerHeadTilt = Math.sin((sec - 18.2) * 2.4) * 0.24;
      deerNoseGlow = lerp(1.4, 1.05, windowU(sec, 18.2, 21.0));
    } else if (sec < 23.4) {
      // Beat 4a: Folds front legs & descends toward Dew, landing in snow cloud at 23.4s
      const landU = smoothstep(windowU(sec, 21.0, 23.4));
      deerX = lerp(0.25, 0.05, landU);
      deerY = lerp(1.80, 0, landU);
      deerZ = lerp(-1.45, -0.95, landU);
      deerRotY = -0.68;
      deerGait = landU < 0.85 ? "hover_paddle" : "skid_stop";
      deerPhase = sec * 7.5;
      deerNoseGlow = lerp(1.05, 1.85, landU);
    } else if (sec < 25.4) {
      // Beat 4b: Lands & sniffs Dew's jacket aggressively
      const u = smoothstep(windowU(sec, 23.4, 25.4));
      deerX = lerp(0.05, -0.15, u);
      deerZ = lerp(-0.95, -1.05, u);
      deerRotY = -0.78;
      deerGait = u < 0.5 ? "walk" : "idle";
      deerPhase = sec * 5.8;
      deerHeadPitch = 0.25 + Math.sin(sec * 16) * 0.08;
      deerNoseGlow = lerp(1.85, 2.6, u);
    } else if (sec < 28.0) {
      // Beat 4c: Raises head, fiery red nose, nostril steam, hooves scrape snow!
      deerX = -0.15;
      deerZ = -1.05;
      deerRotY = -0.78;
      deerGait = "rage_paw";
      deerPhase = sec * 10.0;
      deerPose = "rage";
      deerNoseGlow = 3.2 + 0.9 * Math.sin(sec * 16);
      snowPuffIntensity = 0.85;
      nostrilSteam = 1.0;
    } else if (sec < 32.2) {
      // Beat 5a: Charges toward the Gift Box!
      const u = smoothstep(windowU(sec, 28.0, 32.2));
      deerX = lerp(-0.15, 0.05, u);
      deerZ = lerp(-1.05, 1.75, u);
      deerRotY = lerp(-0.78, -0.45, u);
      deerGait = "gallop";
      deerPhase = sec * 12.2;
      deerNoseGlow = 1.85;
      snowPuffIntensity = 0.95;
    } else if (sec < 35.0) {
      // Beat 5b: Slows to a walk, sniffs ribbon & walks around Gift Box without damaging it
      const u = smoothstep(windowU(sec, 32.2, 35.0));
      deerX = lerp(0.05, 0.25, u);
      deerZ = lerp(1.75, 2.45, u);
      deerRotY = lerp(-0.45, 0.35, u);
      deerGait = "walk";
      deerPhase = sec * 5.2;
      deerHeadTilt = Math.sin(sec * 2.5) * 0.16;
      deerNoseGlow = 1.35;
    } else if (sec < 38.8) {
      // Beat 6a: Turns toward Pip & watches carrot from the left without blocking Pip
      const u = smoothstep(windowU(sec, 35.0, 38.8));
      deerX = lerp(0.25, -0.35, u);
      deerZ = lerp(2.45, 2.15, u);
      deerRotY = lerp(0.35, 1.85, u);
      deerGait = u < 0.6 ? "walk" : "idle";
      deerPhase = sec * 4.5;
      deerNoseGlow = 1.25;
    } else if (sec < 42.5) {
      // Beat 6b: Powerful leap & flies airborne after the carrot between snowy trees!
      const u = smoothstep(windowU(sec, 38.8, 42.5));
      deerX = lerp(-0.35, 1.25, u);
      deerY = Math.sin(u * Math.PI * 0.75) * 2.65;
      deerZ = lerp(1.85, -5.8, u);
      deerRotY = lerp(1.95, 2.95, clamp01(u * 1.6));
      deerGait = "hover_paddle";
      deerPhase = sec * 11.5;
      deerPose = "lunge";
      deerNoseGlow = 1.3;
    } else {
      // Distant in background clearing as Santa arrives
      deerX = 1.25;
      deerY = 0;
      deerZ = -5.8;
      deerRotY = 0.25;
      deerGait = "idle";
      deerPhase = sec * 2.0;
      deerNoseGlow = 1.05;
    }

    const deerWrap = new THREE.Group();
    const deer = buildReindeer({
      pose: deerPose,
      noseGlow: deerNoseGlow,
      gait: deerGait,
      gaitPhase: deerPhase,
      headTilt: deerHeadTilt,
      headPitch: deerHeadPitch,
    });
    deerWrap.add(deer);
    deerWrap.position.set(deerX, deerY, deerZ);
    deerWrap.rotation.y = deerRotY;
    deerWrap.scale.setScalar(1.16);
    dynamicLayer.add(deerWrap);

    if (snowPuffIntensity > 0.05 && deerY < 0.15) {
      dynamicLayer.add(buildSnowPuffs(sec, deerX, deerZ, snowPuffIntensity));
    }
    if (nostrilSteam > 0.05) {
      dynamicLayer.add(buildNostrilSteam(sec, deerX, deerY, deerZ, deerRotY, nostrilSteam));
    }
    // Circular snow cloud when Reindeer lands at 23.4s
    if (sec >= 23.3 && sec <= 24.6) {
      dynamicLayer.add(buildSnowBurst(deerX, 0, deerZ, windowU(sec, 23.3, 24.6), 1.65));
    }

    // =========================================================================
    // 4. PIP & CARROT DECOY + FOREHEAD FACEPALM IN OUTRO
    // =========================================================================
    if (sec >= 34.0) {
      const slideIn = smoothstep(windowU(sec, 34.5, 36.0));
      const pipX = lerp(2.65, 1.55, slideIn);
      const pipZ = lerp(2.0, 1.25, slideIn);
      const facepalm = sec >= 50.5;
      const pointSky = sec >= 44.2 && sec < 48.0;

      const pipPose = ricStandV2(
        frame,
        [pipX, 0, pipZ],
        -0.62,
        facepalm
          ? { eyes: "O", mouth: "o", mouthOpen: 0.95, pupil: 0.52, look: [-0.4, 0.05], brows: { ang: 0.25, height: 0.035 } }
          : pointSky
            ? { eyes: "O", mouth: "o", mouthOpen: 0.9, pupil: 0.56, look: [-0.2, 0.55], brows: { ang: 0.22, height: 0.03 } }
            : { eyes: "open", lid: 0.2, mouth: "smirk", mouthOpen: 0.65, look: [-0.35, 0.05], brows: { ang: -0.1, height: 0.01 } },
        { headTurn: -0.14 },
      );

      if (sec >= 35.8 && sec < 39.2) {
        const flipU = windowU(sec, 35.8, 37.2);
        const throwU = smoothstep(windowU(sec, 37.2, 39.0));
        pipPose.handR = [
          lerp(1.12, 0.92, throwU),
          1.78 + Math.sin(flipU * Math.PI) * 0.32 + throwU * 0.45,
          lerp(1.42, 0.85, throwU),
        ];
      } else if (pointSky) {
        pipPose.handL = [1.05, 2.48, 1.02];
        pipPose.gripL = "point";
      } else if (facepalm) {
        pipPose.handR = [pipX - 0.12, 2.35, pipZ + 0.18];
      }
      dynamicLayer.add(buildToonRicV2(pipPose, CAST_STYLES.pip));

      // Carrot prop: flips in Pip's hand -> spins across clearing!
      if (sec >= 35.0 && sec < 43.0) {
        const carrot = buildCarrot();
        if (sec < 37.6) {
          const flipAir = sec >= 35.9 && sec <= 37.1 ? Math.sin(windowU(sec, 35.9, 37.1) * Math.PI) * 0.85 : 0;
          carrot.position.set(pipPose.handR[0], pipPose.handR[1] + flipAir, pipPose.handR[2] + 0.04);
          carrot.rotation.z = 0.5 + flipAir * 6.0;
        } else {
          const fly = windowU(sec, 37.6, 41.2);
          carrot.position.set(
            lerp(0.95, 1.35, fly),
            lerp(2.15, 0.25, fly) + Math.sin(fly * Math.PI) * 1.55,
            lerp(0.85, -5.8, fly),
          );
          carrot.rotation.z = fly * 10.5;
        }
        carrot.scale.setScalar(1.42);
        dynamicLayer.add(carrot);
      }
    }

    // =========================================================================
    // 5. SANTA & SLEIGH CLIMAX (44s -> 54s)
    // =========================================================================
    if (sec >= 44.0) {
      if (sec < 49.2) {
        const u = smoothstep(windowU(sec, 44.5, 49.2));
        const sleigh = buildUpgradedSantaSleigh(frame, true);
        sleigh.position.set(lerp(-2.5, -0.35, u), lerp(7.8, 0.45, u), lerp(-10.5, -1.8, u));
        sleigh.rotation.y = lerp(0.42, 0.14, u);
        sleigh.rotation.z = lerp(-0.18, 0.0, u);
        sleigh.scale.setScalar(1.12);
        dynamicLayer.add(sleigh);
      } else {
        const sleigh = buildUpgradedSantaSleigh(frame, false);
        sleigh.position.set(-0.35, 0.45, -1.8);
        sleigh.rotation.y = 0.14;
        sleigh.scale.setScalar(1.12);
        dynamicLayer.add(sleigh);

        let santaPose: RicPoseV2;
        if (sec < 51.2) {
          santaPose = ricWalkV2(
            frame,
            [-0.20, 0, -0.9],
            [-0.22, 0, 1.75],
            49.2 * FPS,
            2.0 * FPS,
            { eyes: "arc", mouth: "laugh", mouthOpen: 1.15, look: [-0.45, -0.2], brows: null },
            { headTurn: -0.14 },
          );
        } else {
          const reach = smoothstep(windowU(sec, 51.2, 53.0));
          santaPose = ricStandV2(
            frame,
            [-0.22, 0, 1.75],
            -0.52,
            { eyes: "arc", mouth: "laugh", mouthOpen: 1.2, look: [-0.45, -0.24], brows: null },
            { headTurn: -0.14 },
          );
          santaPose.lean = [lerp(0, 0.22, reach), 0];
          santaPose.handL = [lerp(-0.62, -0.95, reach), lerp(1.75, 1.18 + boxY, reach), lerp(1.95, 2.18, reach)];
          santaPose.handR = [lerp(0.28, -0.52, reach), lerp(1.85, 1.22 + boxY, reach), lerp(1.85, 2.10, reach)];
          santaPose.gripL = "open";
          santaPose.gripR = "open";
        }
        dynamicLayer.add(buildToonRicV2(santaPose, CAST_STYLES.santa));
      }
      // Sleigh landing snow spray at 49.0s
      if (sec >= 48.8 && sec <= 50.0) {
        dynamicLayer.add(buildSnowBurst(-0.35, 0, -1.8, windowU(sec, 48.8, 50.0), 1.85));
      }
    }

    // =========================================================================
    // 6. ONE-SHOT CONTINUOUS CAMERA & RAGE TINT
    // =========================================================================
    const c = sampleContinuousCamera(sec);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
    cam.position.copy(c.pos);
    cam.lookAt(c.look);
    cam.rotateZ(c.roll);

    let redTint = 0.04;
    if (sec < 7.0) {
      redTint = 0.06 + 0.06 * (sec / 7.0);
    } else if (sec >= 23.0 && sec < 28.5) {
      const rampIn = smoothstep(windowU(sec, 23.0, 25.5));
      const rampOut = 1.0 - smoothstep(windowU(sec, 27.4, 28.5));
      redTint = 0.08 + 0.82 * rampIn * rampOut;
    }

    renderer.render(scene, cam);
    return redTint;
  }

  async function postBlob(url: string, canvas: HTMLCanvasElement, mime = "image/png", quality = 0.94) {
    const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), mime, quality));
    await fetch(url, { method: "POST", body: blob });
  }

  if (mode === "approval") {
    for (const s of APPROVAL_SAMPLES) {
      const redTint = renderAt(s.sec);
      const finalCanvas = compositeFrame(renderer.domElement, s.sec, redTint);
      await postBlob(`/save/frame_${s.id}.png`, finalCanvas, "image/png");
    }
    await fetch("/done", { method: "POST", body: JSON.stringify({ mode: "approval", count: APPROVAL_SAMPLES.length }) });
  } else {
    for (let f = 0; f < TOTAL_FRAMES; f++) {
      const sec = f / FPS;
      const redTint = renderAt(sec);
      const finalCanvas = compositeFrame(renderer.domElement, sec, redTint);
      const name = String(f).padStart(5, "0") + ".jpg";
      await postBlob(`/save/${name}`, finalCanvas, "image/jpeg", 0.92);
    }
    await fetch("/done", { method: "POST", body: JSON.stringify({ mode: "film", count: TOTAL_FRAMES }) });
  }
}

run().catch(async (err) => {
  await fetch("/error", { method: "POST", body: String(err?.stack || err) });
});
