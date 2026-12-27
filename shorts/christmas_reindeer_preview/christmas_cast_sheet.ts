// Studio Cast Sheet Renderer — "Agar Santa Ka Reindeer Peeche Pad Jaye To Kaise Bache?"
// Renders 5 full-body winter-costumed cast portraits (540x900 each) in the snowy Christmas village
// featuring the upgraded photorealistic PBR reindeer and Santa's long, flowing, layered white beard.
import * as THREE from "three";
import {
  buildToonRicV2,
  ricStandV2,
  type RicV2Style,
} from "../../kit/character/toon/ric/v2";
import type { V5Lighting } from "../../kit/character/toon/look5";
import {
  buildChristmasVillage,
  buildReindeer,
  buildBrassBell,
  buildCarrot,
} from "./cinematic_env";

const W = 540;
const H = 900;

const logEl = document.getElementById("log")!;
function log(msg: string) {
  logEl.textContent += `\n${msg}`;
}

// Balanced warm-lantern + cool-moonlight studio lighting for crisp costume & skin readability
const CAST_LIGHT: V5Lighting = {
  dir: [-0.42, 0.68, 0.60],
  keyCol: "#ffecd0",
  shadowCol: "#435888",
  shadowAmt: 0.48,
  rimAmt: 0.58,
  specAmt: 0.44,
};

// Script-driven dynamic winter wardrobe — NO fixed dress!
export const CHRISTMAS_CAST_STYLES: Record<"dew" | "pip" | "ren" | "santa", RicV2Style> = {
  dew: {
    preset: "dew",
    lighting: CAST_LIGHT,
    outfitSpec: {
      style: "winter_parka",
      main: "#1c5e42",   // Forest-Green Quilted Winter Parka
      deep: "#0f3b28",
      trim: "#f2c14e",   // Warm Gold Zipper & Pocket Trim
      accent: "#f7ecd5", // Cream Sherpa Hem
      scarf: "#c9282d",  // Cozy Crimson Knit Scarf
    },
    winterCap: {
      style: "beanie",
      color: "#c9282d",     // Crimson-Red Ribbed Winter Beanie
      cuffColor: "#f7ecd5", // Cream Ribbed Cuff
      pomColor: "#ffffff",  // Snowy White Pom-Pom
    },
    cuffColor: "#f7ecd5",
  },
  pip: {
    preset: "pip",
    lighting: CAST_LIGHT,
    outfitSpec: {
      style: "winter_sweater",
      main: "#d98c1e",   // Mustard-Gold Nordic Fair-Isle Knit Sweater
      deep: "#8c4a0e",
      trim: "#1b7c8a",   // Teal Diamond Snowflake Band
      accent: "#faf1dc", // Cream Knit Trim
      scarf: "#1d3b6b",  // Deep Navy Winter Muffler
    },
    winterCap: {
      style: "beanie",
      color: "#1b7c8a",     // Teal-Blue Ribbed Winter Beanie
      cuffColor: "#faf1dc", // Cream Ribbed Cuff
      pomColor: "#f2c14e",  // Mustard Pom-Pom
    },
    cuffColor: "#faf1dc",
  },
  ren: {
    preset: "ren",
    lighting: CAST_LIGHT,
    outfitSpec: {
      style: "winter_duffle",
      main: "#7d1f3c",   // Burgundy-Maroon Winter Duffle Coat
      deep: "#4a0e21",
      trim: "#e6a825",   // Warm Mustard Trim
      accent: "#f5e7cf", // Cream Fleece Hem & Toggle Loops
      scarf: "#e6a825",  // Mustard Knit Scarf
    },
    winterCap: {
      style: "beanie",
      color: "#24345c",     // Charcoal-Navy Ribbed Winter Beanie
      cuffColor: "#f5e7cf", // Cream Ribbed Cuff
      pomColor: "#b82d4c",  // Burgundy Pom-Pom
    },
    cuffColor: "#f5e7cf",
  },
  santa: {
    headRatio: 1.08,
    skinColor: "#f3c7a8",
    hairColor: "#f4f3ef",
    santaBeard: true,
    width: 1.12,
    lighting: CAST_LIGHT,
    outfitSpec: {
      style: "santa_coat",
      main: "#c91c24",   // Classic Crimson Velvet Santa Suit
      deep: "#870e14",
      trim: "#ffffff",   // Plush White Fur Trim & Cuffs
      accent: "#ffffff",
    },
    winterCap: {
      style: "santa_hat",
      color: "#c91c24",     // Classic Fur-Trimmed Santa Hat
      cuffColor: "#ffffff", // Fluffy White Fur Band & Pom-Pom
    },
    cuffColor: "#ffffff",
  },
};

function postProcess(src: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const g = out.getContext("2d")!;
  g.drawImage(src, 0, 0, W, H);

  const bloom = document.createElement("canvas");
  bloom.width = W / 4;
  bloom.height = H / 4;
  const bg = bloom.getContext("2d")!;
  bg.filter = "blur(8px) brightness(1.12) contrast(1.36)";
  bg.drawImage(src, 0, 0, bloom.width, bloom.height);

  g.save();
  g.globalCompositeOperation = "screen";
  g.globalAlpha = 0.16;
  g.drawImage(bloom, 0, 0, W, H);
  g.restore();

  const vig = g.createRadialGradient(W * 0.5, H * 0.45, W * 0.36, W * 0.5, H * 0.5, H * 0.7);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(4,8,20,0.34)");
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
  scene.background = new THREE.Color("#0d1830");
  scene.fog = new THREE.FogExp2("#162646", 0.022);

  scene.add(new THREE.HemisphereLight("#c2dcff", "#4a3526", 1.15));

  const moonKey = new THREE.DirectionalLight("#dcecff", 1.85);
  moonKey.position.set(-7, 15, 11);
  moonKey.castShadow = true;
  moonKey.shadow.mapSize.set(2048, 2048);
  moonKey.shadow.bias = -0.0005;
  scene.add(moonKey);

  const warmFill = new THREE.DirectionalLight("#ffc87d", 1.05);
  warmFill.position.set(7, 7, 10);
  scene.add(warmFill);

  const rimBack = new THREE.DirectionalLight("#9cc6ff", 0.85);
  rimBack.position.set(2, 9, -8);
  scene.add(rimBack);

  const world = buildChristmasVillage();
  scene.add(world.group);

  const stage = new THREE.Group();
  scene.add(stage);

  const clearStage = () => {
    while (stage.children.length > 0) stage.remove(stage.children[0]);
  };

  const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 100);
  cam.position.set(0, 1.72, 6.25);
  cam.lookAt(0, 1.62, 0);

  // 1. DEW — Hero / Survivor (Forest Parka + Red Scarf + Crimson Knit Cap + Brass Bell)
  clearStage();
  {
    const pose = ricStandV2(
      0,
      [0, 0, 0],
      0.16,
      { eyes: "open", lid: 0.34, mouth: "smile", mouthOpen: 0.72, look: [0.1, 0.04], brows: { ang: -0.10, height: 0.005 } },
      { headTurn: -0.08 },
    );
    pose.handR = [0.56, 2.02, 0.38];
    pose.gripR = "fist";
    const dew = buildToonRicV2(pose, CHRISTMAS_CAST_STYLES.dew);
    stage.add(dew);

    const bell = buildBrassBell();
    bell.position.set(0.56, 1.88, 0.42);
    bell.rotation.z = -0.24;
    bell.scale.setScalar(1.32);
    stage.add(bell);

    renderer.render(scene, cam);
    await saveCanvas(postProcess(renderer.domElement), "cast_01_dew.png");
  }

  // 2. PIP — Clever Sidekick (Nordic Knit Sweater + Navy Scarf + Teal Knit Cap + Carrot)
  clearStage();
  {
    const pose = ricStandV2(
      10,
      [0, 0, 0],
      -0.14,
      { eyes: "open", lid: 0, mouth: "laugh", mouthOpen: 1.1, look: [0, 0.05], brows: { ang: 0.10, height: 0.018 } },
      { headTurn: 0.08 },
    );
    pose.handR = [0.58, 1.98, 0.36];
    pose.gripR = "fist";
    const pip = buildToonRicV2(pose, CHRISTMAS_CAST_STYLES.pip);
    stage.add(pip);

    const carrot = buildCarrot();
    carrot.position.set(0.58, 1.96, 0.40);
    carrot.rotation.z = -0.45;
    carrot.scale.setScalar(1.38);
    stage.add(carrot);

    renderer.render(scene, cam);
    await saveCanvas(postProcess(renderer.domElement), "cast_02_pip.png");
  }

  // 3. REN — Shocked Bystander (Burgundy Duffle Coat + Mustard Scarf + Navy Knit Cap)
  clearStage();
  {
    const pose = ricStandV2(
      20,
      [0, 0, 0],
      -0.12,
      { eyes: "O", mouth: "o", mouthOpen: 0.95, pupil: 0.62, look: [0.15, 0.35], brows: { ang: 0.22, height: 0.038 } },
      { headTurn: 0.06 },
    );
    pose.handL = [-0.56, 2.38, 0.28];
    pose.gripL = "point";
    const ren = buildToonRicV2(pose, { ...CHRISTMAS_CAST_STYLES.ren, sweat: true });
    stage.add(ren);

    renderer.render(scene, cam);
    await saveCanvas(postProcess(renderer.domElement), "cast_03_ren.png");
  }

  // 4. REALISTIC PBR REINDEER — Full-Body Portrait + Close-Up Inspection
  clearStage();
  {
    const deer = buildReindeer({ pose: "freeze", noseGlow: 0.85 });
    deer.position.set(-0.08, 0.0, 0.15);
    deer.rotation.y = 0.68;
    deer.scale.setScalar(1.02);
    stage.add(deer);

    cam.position.set(0.05, 1.65, 7.25);
    cam.lookAt(0.02, 1.60, 0.10);
    renderer.render(scene, cam);
    await saveCanvas(postProcess(renderer.domElement), "cast_04_reindeer.png");

    // Close-up of head, fur strands, lifelike eyes, nostrils, and antlers
    cam.position.set(0.45, 2.28, 3.35);
    cam.lookAt(0.28, 2.15, 0.55);
    renderer.render(scene, cam);
    await saveCanvas(postProcess(renderer.domElement), "closeup_reindeer.png");
  }

  // 5. SANTA CLAUS — Long, Thick, Flowing Layered White Beard & Full Moustache
  clearStage();
  {
    const pose = ricStandV2(
      30,
      [0, 0, 0],
      0.10,
      { eyes: "arc", mouth: "laugh", mouthOpen: 1.15, look: [0, 0.04], brows: null },
      { headTurn: -0.04 },
    );
    pose.handR = [0.64, 1.98, 0.32];
    pose.handL = [-0.64, 1.98, 0.32];
    pose.gripR = "open";
    pose.gripL = "open";
    const santa = buildToonRicV2(pose, CHRISTMAS_CAST_STYLES.santa);
    stage.add(santa);

    cam.position.set(0, 1.80, 6.55);
    cam.lookAt(0, 1.72, 0);
    renderer.render(scene, cam);
    await saveCanvas(postProcess(renderer.domElement), "cast_05_santa.png");

    // Close-up of Santa's upgraded plush slouched hat & flowing layered white beard
    cam.position.set(0.10, 2.38, 3.85);
    cam.lookAt(0.08, 2.28, 0.12);
    renderer.render(scene, cam);
    await saveCanvas(postProcess(renderer.domElement), "closeup_santa.png");
  }

  log("All 5 winter cast portraits + 2 realism close-ups rendered!");
  await fetch("/done", { method: "POST" });
}

run().catch((err) => {
  log("ERROR: " + String(err?.stack || err));
});
