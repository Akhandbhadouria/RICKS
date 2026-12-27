// High-Resolution (1080x1920) Cinematic Christmas Frame Generator
// Uses the production upgraded Ric v2 character system (kit/character/toon/ric/v2)
// inside the PBR + volumetric + GPU-snow Alpine Christmas Village.
import * as THREE from "three";
import {
  buildToonRicV2,
  ricRunV2,
  ricStandV2,
  type RicPoseV2,
} from "../../kit/character/toon/ric/v2";
import type { V5Lighting } from "../../kit/character/toon/look5";
import {
  buildChristmasVillage,
  buildReindeer,
  buildGiftBox,
  buildBrassBell,
  buildCarrot,
  buildSantaSleigh,
} from "./cinematic_env";

const W = 1080;
const H = 1920;

const logEl = document.getElementById("log")!;
function log(msg: string) {
  logEl.textContent += `\n${msg}`;
}

// Valid V5Lighting — color-temperature matched for the moonlit + golden-lantern Christmas street
const CHRISTMAS_CHAR_LIGHT: V5Lighting = {
  dir: [-0.48, 0.72, 0.50],
  keyCol: "#ffe6bd",    // warm golden streetlamp key
  shadowCol: "#3f5382", // cool winter moonlight shadow bounce
  shadowAmt: 0.52,
  rimAmt: 0.62,
  specAmt: 0.44,
};

// Valid V5Lighting — dramatic red-nose bounce light for the Rage confrontation
const RAGE_CHAR_LIGHT: V5Lighting = {
  dir: [-0.55, 0.35, 0.76],
  keyCol: "#ff8c69",    // intense red-nose bounce key
  shadowCol: "#35426b", // deep cold night shadow
  shadowAmt: 0.56,
  rimAmt: 0.68,
  specAmt: 0.48,
};

// Lightweight cinematic post-processing: controlled warm highlight bloom + subtle filmic vignette
function postProcessFrame(srcCanvas: HTMLCanvasElement, redTint = 0): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const g = out.getContext("2d")!;

  g.drawImage(srcCanvas, 0, 0, W, H);

  // Subtle controlled bloom pass (soft glow around lanterns, moon, red nose & golden highlights)
  const bloom = document.createElement("canvas");
  bloom.width = W / 4;
  bloom.height = H / 4;
  const bg = bloom.getContext("2d")!;
  bg.filter = "blur(10px) brightness(1.16) contrast(1.42)";
  bg.drawImage(srcCanvas, 0, 0, bloom.width, bloom.height);

  g.save();
  g.globalCompositeOperation = "screen";
  g.globalAlpha = 0.22;
  g.drawImage(bloom, 0, 0, W, H);
  g.restore();

  if (redTint > 0) {
    const rg = g.createRadialGradient(W * 0.46, H * 0.60, W * 0.08, W * 0.5, H * 0.55, W * 0.85);
    rg.addColorStop(0, `rgba(255, 50, 30, ${0.18 * redTint})`);
    rg.addColorStop(1, "rgba(255, 20, 10, 0)");
    g.save();
    g.globalCompositeOperation = "screen";
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
    g.restore();
  }

  // Subtle cinematic edge vignette
  const vig = g.createRadialGradient(W * 0.5, H * 0.46, W * 0.34, W * 0.5, H * 0.5, H * 0.68);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(0.72, "rgba(4,8,20,0.12)");
  vig.addColorStop(1, "rgba(4,8,20,0.46)");
  g.fillStyle = vig;
  g.fillRect(0, 0, W, H);

  return out;
}

async function saveCanvas(canvas: HTMLCanvasElement, filename: string) {
  const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), "image/png"));
  await fetch(`/save/${filename}`, { method: "POST", body: blob });
  log(`Saved ${filename}`);
}

async function run() {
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
  scene.fog = new THREE.FogExp2("#142342", 0.025);

  const hemi = new THREE.HemisphereLight("#9ec5ff", "#38281e", 0.95);
  scene.add(hemi);

  const moonKey = new THREE.DirectionalLight("#c9e0ff", 1.85);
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

  const warmFill = new THREE.DirectionalLight("#ffbd70", 0.72);
  warmFill.position.set(8, 7, 10);
  scene.add(warmFill);

  const world = buildChristmasVillage();
  scene.add(world.group);

  const dynamicLayer = new THREE.Group();
  scene.add(dynamicLayer);

  const clearDynamic = () => {
    while (dynamicLayer.children.length > 0) {
      dynamicLayer.remove(dynamicLayer.children[0]);
    }
  };

  const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 120);

  // =========================================================================
  // FRAME 1 — HOOK: Midnight Reindeer Chase (Low-Angle Dynamic Tracking Shot)
  // =========================================================================
  clearDynamic();
  {
    const runPose: RicPoseV2 = ricRunV2(
      17,
      [0.32, 0, -0.8],
      [0.45, 0, 3.6],
      0,
      4,
      {
        eyes: "O",
        mouth: "o",
        mouthOpen: 1.05,
        pupil: 0.6,
        look: [-0.45, 0.1],
        brows: { ang: 0.22, height: 0.04 },
      },
      { faceTurn: 0.14 },
    );
    runPose.head = { turn: -0.22, tilt: -0.08 };

    const dew = buildToonRicV2(runPose, {
      preset: "dew",
      lighting: CHRISTMAS_CHAR_LIGHT,
      sweat: true,
    });
    dynamicLayer.add(dew);

    const deer = buildReindeer({ pose: "charge", noseGlow: 1.65 });
    deer.position.set(-0.72, 0, -1.65);
    deer.rotation.y = 0.26;
    deer.scale.setScalar(1.22);
    dynamicLayer.add(deer);

    cam.fov = 42;
    cam.updateProjectionMatrix();
    cam.position.set(1.45, 1.55, 7.05);
    cam.lookAt(-0.05, 1.55, -0.35);
    renderer.render(scene, cam);
    await saveCanvas(postProcessFrame(renderer.domElement, 0.10), "frame_01_chase.png");
  }

  // =========================================================================
  // FRAME 2 — MISTAKE #1: Hovering Reindeer Eye-to-Eye (Upward Parallax Shot)
  // =========================================================================
  clearDynamic();
  {
    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 3.4, 12),
      new THREE.MeshStandardMaterial({ color: "#4a2c1a", roughness: 0.85 }),
    );
    branch.rotation.z = Math.PI / 2 - 0.06;
    branch.position.set(-1.35, 3.35, -1.2);
    branch.castShadow = true;
    dynamicLayer.add(branch);

    const perchPose = ricStandV2(
      12,
      [-0.95, 3.48, -1.2],
      1.05,
      {
        eyes: "O",
        mouth: "o",
        mouthOpen: 1.0,
        pupil: 0.58,
        look: [0.55, 0.05],
        brows: { ang: 0.20, height: 0.04 },
      },
      { headTurn: 0.16 },
    );
    perchPose.lean = [-0.12, -0.06];
    perchPose.handR = [-0.45, 4.95, -0.85];
    perchPose.handL = [-1.35, 4.90, -1.45];

    const dew = buildToonRicV2(perchPose, {
      preset: "dew",
      lighting: CHRISTMAS_CHAR_LIGHT,
      sweat: true,
    });
    dynamicLayer.add(dew);

    const deer = buildReindeer({ pose: "hover", noseGlow: 1.55 });
    deer.position.set(1.15, 3.85, -1.15);
    deer.rotation.y = -1.42;
    deer.scale.setScalar(1.20);
    dynamicLayer.add(deer);

    cam.fov = 44;
    cam.updateProjectionMatrix();
    cam.position.set(0.05, 2.55, 6.45);
    cam.lookAt(0.0, 4.55, -1.2);
    renderer.render(scene, cam);
    await saveCanvas(postProcessFrame(renderer.domElement, 0.08), "frame_02_hover.png");
  }

  // =========================================================================
  // FRAME 3 — TRICK #1: The "HO HO HO" Bell Bluff (Cinematic Medium Close-Up)
  // =========================================================================
  clearDynamic();
  {
    const bellPose = ricStandV2(
      18,
      [-0.45, 0, 1.35],
      0.32,
      {
        eyes: "open",
        lid: 0.44,
        mouth: "smile",
        mouthOpen: 0.78,
        look: [0.35, 0.04],
        brows: { ang: -0.16, height: -0.01 },
      },
      { headTurn: -0.16, wave: 0.0 },
    );
    bellPose.handR = [-0.02, 2.18, 1.72];
    bellPose.gripR = "fist";
    bellPose.head = { turn: -0.16, tilt: 0.07 };

    const dew = buildToonRicV2(bellPose, {
      preset: "dew",
      lighting: CHRISTMAS_CHAR_LIGHT,
    });
    dynamicLayer.add(dew);

    const bell = buildBrassBell();
    bell.position.set(bellPose.handR[0], bellPose.handR[1] - 0.14, bellPose.handR[2] + 0.04);
    bell.rotation.z = -0.32;
    bell.scale.setScalar(1.38);
    dynamicLayer.add(bell);

    const deer = buildReindeer({ pose: "freeze", noseGlow: 0.95 });
    deer.position.set(0.90, 0, -2.15);
    deer.rotation.y = -0.45;
    deer.scale.setScalar(1.18);
    dynamicLayer.add(deer);

    cam.fov = 38;
    cam.updateProjectionMatrix();
    cam.position.set(-0.22, 2.02, 5.95);
    cam.lookAt(0.05, 1.88, 0.25);
    renderer.render(scene, cam);
    await saveCanvas(postProcessFrame(renderer.domElement, 0), "frame_03_bell.png");
  }

  // =========================================================================
  // FRAME 4 — ESCALATION: Red-Nose Rage (Dramatic Low-Angle Bounce & Bloom)
  // =========================================================================
  clearDynamic();
  {
    const recoilPose = ricStandV2(
      24,
      [0.78, 0, 1.45],
      -0.48,
      {
        eyes: "O",
        mouth: "o",
        mouthOpen: 1.1,
        pupil: 0.56,
        look: [-0.55, -0.05],
        brows: { ang: 0.34, height: 0.035 },
        flush: 0.25,
      },
      { headTurn: -0.12 },
    );
    recoilPose.lean = [-0.14, 0.08];
    recoilPose.handR = [0.32, 1.85, 1.65];
    recoilPose.handL = [1.05, 1.78, 1.72];
    recoilPose.gripR = "open";
    recoilPose.gripL = "open";

    const dew = buildToonRicV2(recoilPose, {
      preset: "dew",
      lighting: RAGE_CHAR_LIGHT,
      sweat: true,
    });
    dynamicLayer.add(dew);

    const deer = buildReindeer({ pose: "rage", noseGlow: 2.95 });
    deer.position.set(-0.92, 0, 0.45);
    deer.rotation.y = 0.85;
    deer.scale.setScalar(1.32);
    dynamicLayer.add(deer);

    cam.fov = 40;
    cam.updateProjectionMatrix();
    cam.position.set(0.12, 1.45, 6.25);
    cam.lookAt(-0.02, 1.75, 0.85);
    renderer.render(scene, cam);
    await saveCanvas(postProcessFrame(renderer.domElement, 0.90), "frame_04_rage.png");
  }

  // =========================================================================
  // FRAME 5 — TRICK #2: Gift-Box Disguise & Carrot Decoy (Mid-Wide Storytelling)
  // =========================================================================
  clearDynamic();
  {
    const box = buildGiftBox();
    box.position.set(-1.02, 0, 1.05);
    box.rotation.y = 0.25;
    dynamicLayer.add(box);

    const hidePose = ricStandV2(
      30,
      [-1.02, -0.42, 1.05],
      0.42,
      {
        eyes: "open",
        lid: 0.36,
        mouth: "smirk",
        look: [0.55, 0.05],
        brows: { ang: -0.12, height: -0.008 },
      },
      { headTurn: 0.25 },
    );
    hidePose.handR = [-0.62, 0.98, 1.35];
    hidePose.handL = [-1.38, 0.98, 1.25];

    const dew = buildToonRicV2(hidePose, {
      preset: "dew",
      lighting: CHRISTMAS_CHAR_LIGHT,
    });
    dynamicLayer.add(dew);

    const pipPose = ricStandV2(
      30,
      [1.38, 0, 0.25],
      -0.65,
      {
        eyes: "open",
        lid: 0,
        mouth: "laugh",
        mouthOpen: 1.15,
        look: [-0.35, 0.05],
        brows: { ang: 0.10, height: 0.018 },
      },
      { headTurn: -0.1 },
    );
    pipPose.handR = [0.88, 1.75, 0.55];
    pipPose.handL = [1.68, 1.32, 0.15];

    const pip = buildToonRicV2(pipPose, {
      preset: "pip",
      lighting: CHRISTMAS_CHAR_LIGHT,
    });
    dynamicLayer.add(pip);

    const carrot = buildCarrot();
    carrot.position.set(0.85, 1.72, 0.58);
    carrot.rotation.z = 0.62;
    carrot.scale.setScalar(1.4);
    dynamicLayer.add(carrot);

    const deer = buildReindeer({ pose: "lunge", noseGlow: 1.35 });
    deer.position.set(0.30, 0, -2.95);
    deer.rotation.y = 1.25;
    deer.scale.setScalar(1.22);
    dynamicLayer.add(deer);

    cam.fov = 43;
    cam.updateProjectionMatrix();
    cam.position.set(0.12, 1.92, 7.35);
    cam.lookAt(0.05, 1.50, -0.35);
    renderer.render(scene, cam);
    await saveCanvas(postProcessFrame(renderer.domElement, 0.05), "frame_05_disguise.png");
  }

  // =========================================================================
  // FRAME 6 — IRONIC TWIST: Santa's Sleigh Descending Behind (Heroic Wide)
  // =========================================================================
  clearDynamic();
  {
    const box = buildGiftBox();
    box.position.set(-0.72, 0, 1.15);
    box.rotation.y = 0.18;
    dynamicLayer.add(box);

    const winPose = ricStandV2(
      40,
      [-0.72, -0.35, 1.15],
      0.10,
      {
        eyes: "arc",
        mouth: "laugh",
        mouthOpen: 1.25,
        look: [0, 0.08],
        brows: { ang: 0.12, height: 0.02 },
      },
      { headTurn: 0.0 },
    );
    winPose.handR = [-0.18, 1.55, 1.32];
    winPose.handL = [-1.25, 1.55, 1.32];
    winPose.gripR = "open";
    winPose.gripL = "open";

    const dew = buildToonRicV2(winPose, {
      preset: "dew",
      lighting: CHRISTMAS_CHAR_LIGHT,
    });
    dynamicLayer.add(dew);

    const renPose = ricStandV2(
      40,
      [1.22, 0, 0.55],
      -0.35,
      {
        eyes: "O",
        mouth: "o",
        mouthOpen: 1.0,
        pupil: 0.6,
        look: [-0.25, 0.55],
        brows: { ang: 0.22, height: 0.04 },
      },
      { headTurn: -0.15, pointR: 0.0 },
    );
    renPose.handL = [0.65, 2.38, 0.45];
    renPose.gripL = "point";

    const ren = buildToonRicV2(renPose, {
      preset: "ren",
      lighting: CHRISTMAS_CHAR_LIGHT,
      sweat: true,
    });
    dynamicLayer.add(ren);

    const sleigh = buildSantaSleigh();
    sleigh.position.set(-0.35, 5.25, -5.85);
    sleigh.rotation.y = 0.25;
    sleigh.rotation.z = -0.14;
    sleigh.scale.setScalar(1.32);
    dynamicLayer.add(sleigh);

    cam.fov = 44;
    cam.updateProjectionMatrix();
    cam.position.set(0.15, 1.70, 7.10);
    cam.lookAt(0.05, 2.45, -1.2);
    renderer.render(scene, cam);
    await saveCanvas(postProcessFrame(renderer.domElement, 0.06), "frame_06_twist.png");
  }

  log("All 6 high-res cinematic frames rendered!");
  await fetch("/done", { method: "POST" });
}

run().catch((err) => {
  log("ERROR: " + String(err?.stack || err));
});
