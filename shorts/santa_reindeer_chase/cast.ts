// Finalized Script-Driven Winter Cast & Upgraded Santa Sleigh
// Uses the approved winter wardrobe (NO fixed dress), winter knit caps,
// photorealistic PBR reindeer, and Santa's long flowing beard + plush slouched velvet cap.
import * as THREE from "three";
import {
  buildToonRicV2,
  ricStandV2,
  type RicV2Style,
} from "../../kit/character/toon/ric/v2";
import type { V5Lighting } from "../../kit/character/toon/look5";

export const CHRISTMAS_CHAR_LIGHT: V5Lighting = {
  dir: [-0.46, 0.70, 0.54],
  keyCol: "#ffe8c2",    // warm golden lantern key
  shadowCol: "#3f5484", // cool winter moonlight bounce
  shadowAmt: 0.50,
  rimAmt: 0.62,
  specAmt: 0.44,
};

export const RAGE_CHAR_LIGHT: V5Lighting = {
  dir: [-0.55, 0.35, 0.76],
  keyCol: "#ff8c69",    // intense red-nose bounce key
  shadowCol: "#35426b", // cold night shadow
  shadowAmt: 0.55,
  rimAmt: 0.68,
  specAmt: 0.48,
};

export const CAST_STYLES: Record<"dew" | "pip" | "ren" | "santa", RicV2Style> = {
  dew: {
    preset: "dew",
    lighting: CHRISTMAS_CHAR_LIGHT,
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
    lighting: CHRISTMAS_CHAR_LIGHT,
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
    lighting: CHRISTMAS_CHAR_LIGHT,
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
    lighting: CHRISTMAS_CHAR_LIGHT,
    outfitSpec: {
      style: "santa_coat",
      main: "#c91c24",   // Classic Crimson Velvet Santa Suit
      deep: "#870e14",
      trim: "#ffffff",   // Plush White Fur Trim & Cuffs
      accent: "#ffffff",
    },
    winterCap: {
      style: "santa_hat",
      color: "#c91c24",     // Upgraded Plush Slouched Crimson Velvet Santa Cap
      cuffColor: "#ffffff", // Cloud-like Shearling Fur Brim & Tufted Pom-Pom
    },
    cuffColor: "#ffffff",
  },
};

function makeMagicGlowTex(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rg = g.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2);
  rg.addColorStop(0, "rgba(255,248,205,1)");
  rg.addColorStop(0.32, "rgba(255,205,85,0.48)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Upgraded Gilded Velvet Santa Sleigh featuring the REAL upgraded buildToonRicV2 Santa!
export function buildUpgradedSantaSleigh(frame: number, includeSanta = true): THREE.Group {
  const g = new THREE.Group();

  const redVelvet = new THREE.MeshPhysicalMaterial({
    color: "#a8121e",
    roughness: 0.45,
    metalness: 0.08,
    sheen: 0.75,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color("#ff7b82"),
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#ffd24d",
    roughness: 0.22,
    metalness: 0.88,
  });
  const sackMat = new THREE.MeshStandardMaterial({
    color: "#6e4222",
    roughness: 0.88,
  });

  // Curved sleigh hull + gilded rail trim
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.88, 1.48), redVelvet);
  hull.castShadow = true;
  g.add(hull);

  const rail = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.12, 1.56), goldMat);
  rail.position.y = 0.44;
  g.add(rail);

  // Curved front dashboard
  const dash = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.88, 16, 1, false, 0, Math.PI), redVelvet);
  dash.rotation.y = Math.PI / 2;
  dash.position.set(1.22, 0.04, 0);
  g.add(dash);

  // Gold runners + struts
  for (const sz of [-0.66, 0.66]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.09), goldMat);
    runner.position.set(0.18, -0.68, sz);
    g.add(runner);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 8, 16, Math.PI * 1.1), goldMat);
    curl.position.set(1.72, -0.44, sz);
    curl.rotation.z = -0.35;
    g.add(curl);
    for (const sx of [-0.85, 0.85]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 8), goldMat);
      strut.position.set(sx, -0.50, sz);
      g.add(strut);
    }
  }

  // Toy sack behind Santa
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 14), sackMat);
  sack.scale.set(1.05, 1.15, 0.96);
  sack.position.set(-0.78, 0.78, 0);
  g.add(sack);

  if (includeSanta) {
    // Real upgraded Santa (buildToonRicV2 with flowing white beard & plush velvet cap!)
    const santaPose = ricStandV2(
      frame,
      [0.25, -0.25, 0],
      0.45,
      { eyes: "arc", mouth: "laugh", mouthOpen: 1.15, look: [0.1, -0.15], brows: null },
      { headTurn: 0.12 },
    );
    santaPose.handR = [0.85, 1.55, 0.42];
    santaPose.handL = [0.15, 1.62, -0.48];
    santaPose.gripR = "open";
    santaPose.gripL = "open";
    const santa = buildToonRicV2(santaPose, CAST_STYLES.santa);
    santa.scale.setScalar(0.84);
    g.add(santa);
  }

  // Golden magic dust glow under the sleigh
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeMagicGlowTex(),
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.set(0, -0.35, 0);
  glow.scale.set(8.2, 4.8, 1);
  g.add(glow);

  return g;
}
