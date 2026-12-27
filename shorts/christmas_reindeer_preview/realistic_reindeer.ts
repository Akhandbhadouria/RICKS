// Cinematic Photorealistic PBR Reindeer (Rangifer tarandus)
// Anatomically accurate caribou silhouette, 1024x1024 directional fur PBR maps (albedo/bump/roughness + sheen SSS),
// layered 3D winter neck ruff tufts, organic multi-branching spline antlers, lifelike eyes, nostrils & cloven hooves.
import * as THREE from "three";

export type ReindeerGait =
  | "walk"
  | "trot"
  | "gallop"
  | "hover_paddle"
  | "skid_stop"
  | "rage_paw"
  | "idle";

export interface ReindeerOpts {
  pose: "charge" | "hover" | "freeze" | "rage" | "lunge";
  noseGlow?: number; // subtle warm magical glow (0 = natural dark nose, 1.0 = warm Rudolph glow, 2.5 = intense)
  gait?: ReindeerGait;
  gaitPhase?: number; // continuous phase in radians for real articulated leg motion
  headTurn?: number;  // yaw in radians
  headTilt?: number;  // roll in radians
  headPitch?: number; // extra pitch in radians
}

// --- 1. PROCEDURAL PBR TEXTURES (DIRECTIONAL FUR, ANTLER BONE, WORN LEATHER) ---

interface FurPBR {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const furCache = new Map<string, FurPBR>();

function makeFurPBR(
  key: string,
  baseHex: string,
  darkHex: string,
  midHex: string,
  frostHex: string,
  strandCount = 34000,
): FurPBR {
  const cached = furCache.get(key);
  if (cached) return cached;

  const S = 1024;
  const cCol = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cCol.width = cCol.height = cBump.width = cBump.height = cRough.width = cRough.height = S;

  const gC = cCol.getContext("2d")!;
  const gB = cBump.getContext("2d")!;
  const gR = cRough.getContext("2d")!;

  // Rich mottled undercoat base
  const bg = gC.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, darkHex);
  bg.addColorStop(0.5, baseHex);
  bg.addColorStop(1, darkHex);
  gC.fillStyle = bg;
  gC.fillRect(0, 0, S, S);

  gB.fillStyle = "#555555";
  gB.fillRect(0, 0, S, S);

  // High natural matte roughness (0.84 - 0.96) — eliminates plastic shine completely
  gR.fillStyle = "#e2e2e2";
  gR.fillRect(0, 0, S, S);

  // Deterministic PRNG
  let seed = 139751 + key.length * 997;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed >>> 8) / 16777216;
  };

  // Soft organic coat blotches / tonal variation
  for (let i = 0; i < 180; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const r = 30 + rand() * 85;
    const gr = gC.createRadialGradient(x, y, 2, x, y, r);
    gr.addColorStop(0, rand() > 0.45 ? "rgba(32, 22, 16, 0.14)" : "rgba(225, 212, 194, 0.11)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    gC.fillStyle = gr;
    gC.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Thousands of fine layered directional fur strands (undercoat -> midcoat -> frosty guard hairs)
  const palette = [darkHex, baseHex, midHex, midHex, frostHex];
  gC.lineCap = "round";
  gB.lineCap = "round";

  for (let i = 0; i < strandCount; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const len = 14 + rand() * 28;
    const angle = (rand() - 0.5) * 0.28 + Math.sin((x / S) * Math.PI * 4) * 0.12;
    const dx = Math.sin(angle) * len;
    const dy = Math.cos(angle) * len;
    const w = 0.8 + rand() * 1.9;

    const pIdx = Math.min(palette.length - 1, Math.floor(Math.pow(rand(), 1.15) * palette.length));
    gC.strokeStyle = palette[pIdx];
    gC.globalAlpha = 0.35 + rand() * 0.55;
    gC.lineWidth = w;
    gC.beginPath();
    gC.moveTo(x, y);
    gC.quadraticCurveTo(x + dx * 0.5 + (rand() - 0.5) * 3, y + dy * 0.5, x + dx, y + dy);
    gC.stroke();

    // Matching micro-strand height in bump map
    const bVal = 95 + Math.floor(rand() * 155);
    gB.strokeStyle = `rgb(${bVal},${bVal},${bVal})`;
    gB.globalAlpha = 0.5;
    gB.lineWidth = w * 0.9;
    gB.beginPath();
    gB.moveTo(x, y);
    gB.lineTo(x + dx, y + dy);
    gB.stroke();

    if (i % 5 === 0) {
      const rVal = 212 + Math.floor(rand() * 38);
      gR.strokeStyle = `rgb(${rVal},${rVal},${rVal})`;
      gR.lineWidth = w;
      gR.beginPath();
      gR.moveTo(x, y);
      gR.lineTo(x + dx, y + dy);
      gR.stroke();
    }
  }
  gC.globalAlpha = 1;
  gB.globalAlpha = 1;

  const wrap = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const out: FurPBR = {
    map: wrap(cCol, true),
    bumpMap: wrap(cBump, false),
    roughnessMap: wrap(cRough, false),
  };
  furCache.set(key, out);
  return out;
}

let cachedAntlerTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;
function makeAntlerPBR() {
  if (cachedAntlerTex) return cachedAntlerTex;
  const S = 512;
  const c = document.createElement("canvas");
  const b = document.createElement("canvas");
  c.width = c.height = b.width = b.height = S;
  const gC = c.getContext("2d")!;
  const gB = b.getContext("2d")!;

  // Organic bone gradient: darker weathered burr at base -> warm taupe bone -> pale ivory tips
  const gr = gC.createLinearGradient(0, S, 0, 0);
  gr.addColorStop(0, "#5c4d3e");
  gr.addColorStop(0.28, "#8c7b68");
  gr.addColorStop(0.75, "#b8a892");
  gr.addColorStop(1, "#dfd6c5");
  gC.fillStyle = gr;
  gC.fillRect(0, 0, S, S);

  gB.fillStyle = "#7a7a7a";
  gB.fillRect(0, 0, S, S);

  let s = 44211;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s >>> 8) / 16777216;
  };
  // Longitudinal bone vascular grooves & rough pearling ridges
  for (let i = 0; i < 420; i++) {
    const x = rand() * S;
    const w = 1 + rand() * 3.2;
    gC.strokeStyle = rand() > 0.5 ? "rgba(48, 36, 26, 0.28)" : "rgba(235, 226, 210, 0.22)";
    gC.lineWidth = w;
    gC.beginPath();
    gC.moveTo(x, 0);
    gC.bezierCurveTo(x + (rand() - 0.5) * 18, S * 0.33, x + (rand() - 0.5) * 18, S * 0.66, x, S);
    gC.stroke();

    const bv = rand() > 0.5 ? 165 : 70;
    gB.strokeStyle = `rgb(${bv},${bv},${bv})`;
    gB.lineWidth = w;
    gB.beginPath();
    gB.moveTo(x, 0);
    gB.lineTo(x, S);
    gB.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b);
  cachedAntlerTex = { map, bumpMap };
  return cachedAntlerTex;
}

function makeGlowTex(inner: string, mid: string): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rg = g.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2);
  rg.addColorStop(0, inner);
  rg.addColorStop(0.32, mid);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// --- 2. ORGANIC TAPERED SPLINE TUBE HELPER (ANTLERS, FUR TUFTS, MUSCULAR NECK) ---

function makeTaperedSplineGeo(
  pts: THREE.Vector3[],
  rStart: number,
  rMid: number,
  rEnd: number,
  tubularSegs = 20,
  radialSegs = 10,
  ovalX = 1.0,
  ovalY = 1.0,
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
    const u = 1 - t;
    let r = u * u * rStart + 2 * u * t * rMid + t * t * rEnd;
    if (i === tubularSegs) r = Math.max(0.002, r * 0.25);

    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a) * r * ovalX;
      const sa = Math.sin(a) * r * ovalY;
      positions.push(
        p.x + ca * N.x + sa * B.x,
        p.y + ca * N.y + sa * B.y,
        p.z + ca * N.z + sa * B.z,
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
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// --- 3. REALISTIC ANATOMICAL REINDEER BUILDER ---

export function buildRealisticReindeer(opts: ReindeerOpts): THREE.Group {
  const g = new THREE.Group();
  const glow = opts.noseGlow ?? 1.0;

  // High-res procedural PBR fur materials with velvet sheen (SSS rim) & zero plastic gloss
  const coatPBR = makeFurPBR("coat", "#5e4939", "#382a20", "#7c6550", "#b8aa98", 36000);
  const darkPBR = makeFurPBR("dark", "#3e2f24", "#241a14", "#544133", "#8a7a6a", 24000);
  const ruffPBR = makeFurPBR("ruff", "#dfd7c8", "#a89b88", "#efe9dd", "#faf7f0", 30000);
  const antlerPBR = makeAntlerPBR();

  const coatMat = new THREE.MeshPhysicalMaterial({
    map: coatPBR.map,
    bumpMap: coatPBR.bumpMap,
    bumpScale: 0.048,
    roughnessMap: coatPBR.roughnessMap,
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.72,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color("#ded3c3"),
  });

  const darkFurMat = new THREE.MeshPhysicalMaterial({
    map: darkPBR.map,
    bumpMap: darkPBR.bumpMap,
    bumpScale: 0.042,
    roughnessMap: darkPBR.roughnessMap,
    roughness: 0.93,
    metalness: 0.0,
    sheen: 0.52,
    sheenRoughness: 0.74,
    sheenColor: new THREE.Color("#b8a896"),
  });

  const ruffMat = new THREE.MeshPhysicalMaterial({
    map: ruffPBR.map,
    bumpMap: ruffPBR.bumpMap,
    bumpScale: 0.055,
    roughnessMap: ruffPBR.roughnessMap,
    roughness: 0.94,
    metalness: 0.0,
    sheen: 0.85,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color("#fffaf0"),
  });

  const antlerMat = new THREE.MeshStandardMaterial({
    map: antlerPBR.map,
    bumpMap: antlerPBR.bumpMap,
    bumpScale: 0.036,
    roughness: 0.78,
    metalness: 0.02,
  });

  const hoofMat = new THREE.MeshStandardMaterial({
    color: "#221d1a",
    roughness: 0.58,
    metalness: 0.06,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: "#521a18",
    roughness: 0.66,
    metalness: 0.06,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: "#d9a944",
    roughness: 0.34,
    metalness: 0.84,
  });

  // =========================================================================
  // A. ANATOMICAL TORSO (Muscular chest/withers, tapered waist, sloped croup)
  // =========================================================================
  const torsoPts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -0.78),
    new THREE.Vector2(0.24, -0.68), // haunch rear
    new THREE.Vector2(0.35, -0.45), // muscular croup
    new THREE.Vector2(0.33, -0.10), // slight waist tuck
    new THREE.Vector2(0.39, 0.28),  // deep ribcage
    new THREE.Vector2(0.41, 0.52),  // muscular chest/withers
    new THREE.Vector2(0.30, 0.70),  // brisket
    new THREE.Vector2(0.01, 0.79),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 28);
  torsoGeo.rotateX(Math.PI / 2);
  torsoGeo.scale(0.84, 1.06, 1.0); // realistically narrower side-to-side than top-to-bottom!
  const torso = new THREE.Mesh(torsoGeo, coatMat);
  torso.position.set(0, 1.24, -0.02);
  torso.castShadow = true;
  torso.receiveShadow = true;
  g.add(torso);

  // Subtle dorsal shoulder hump (withers) & muscular hindquarters
  const withers = new THREE.Mesh(new THREE.SphereGeometry(0.30, 18, 14), coatMat);
  withers.scale.set(0.86, 0.92, 1.22);
  withers.position.set(0, 1.44, 0.36);
  withers.castShadow = true;
  g.add(withers);

  const croup = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 14), coatMat);
  croup.scale.set(0.90, 0.96, 1.15);
  croup.position.set(0, 1.32, -0.48);
  croup.castShadow = true;
  g.add(croup);

  // Lighter winter belly undercoat
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.30, 16, 14), ruffMat);
  belly.scale.set(0.76, 0.56, 1.75);
  belly.position.set(0, 0.98, 0.04);
  g.add(belly);

  // Short winter white-tufted caribou tail
  const tail = new THREE.Mesh(
    makeTaperedSplineGeo(
      [
        new THREE.Vector3(0, 1.30, -0.76),
        new THREE.Vector3(0, 1.24, -0.90),
        new THREE.Vector3(0, 1.14, -0.96),
      ],
      0.065,
      0.075,
      0.025,
      10,
      8,
    ),
    ruffMat,
  );
  tail.castShadow = true;
  g.add(tail);

  // =========================================================================
  // B. REALISTIC WORN LEATHER HARNESS & BURNISHED BRASS BELLS
  // =========================================================================
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.042, 10, 28), leatherMat);
  collar.scale.set(0.92, 1.16, 1.0);
  collar.position.set(0, 1.32, 0.54);
  collar.rotation.x = 0.42;
  collar.castShadow = true;
  g.add(collar);

  const girthStrap = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.032, 10, 28), leatherMat);
  girthStrap.scale.set(0.88, 1.10, 1.0);
  girthStrap.position.set(0, 1.24, 0.24);
  g.add(girthStrap);

  for (let i = -2; i <= 2; i++) {
    const a = i * 0.40;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 12), brassMat);
    bell.position.set(Math.sin(a) * 0.33, 1.14 - Math.cos(a) * 0.14, 0.64);
    bell.castShadow = true;
    g.add(bell);
  }

  // =========================================================================
  // C. ANATOMICAL NECK, SHAGGY WINTER MANE RUFF & LIFELIKE HEAD
  // =========================================================================
  const headG = new THREE.Group();
  headG.position.set(0, 1.44, 0.54);
  const phase = opts.gaitPhase ?? 0;
  if (opts.pose === "rage") headG.rotation.x = 0.22;
  else if (opts.pose === "charge") headG.rotation.x = 0.10;
  else if (opts.pose === "freeze") headG.rotation.z = 0.14;
  if (opts.gait === "gallop") {
    headG.rotation.x += 0.08 * Math.cos(phase);
  } else if (opts.gait === "trot" || opts.gait === "walk") {
    headG.rotation.x += 0.04 * Math.sin(phase * 2);
  } else if (opts.gait === "rage_paw") {
    headG.rotation.x += 0.06 * Math.sin(phase * 2);
  }
  if (opts.headPitch !== undefined) headG.rotation.x += opts.headPitch;
  if (opts.headTurn !== undefined) headG.rotation.y += opts.headTurn;
  if (opts.headTilt !== undefined) headG.rotation.z += opts.headTilt;
  g.add(headG);

  // Sculpted muscular arched neck
  const neck = new THREE.Mesh(
    makeTaperedSplineGeo(
      [
        new THREE.Vector3(0, -0.08, -0.06),
        new THREE.Vector3(0, 0.24, 0.10),
        new THREE.Vector3(0, 0.54, 0.24),
      ],
      0.28,
      0.21,
      0.16,
      14,
      14,
      0.86,
      1.08,
    ),
    ruffMat,
  );
  neck.castShadow = true;
  headG.add(neck);

  // Dorsal dark-brown crest along back of neck
  const neckBack = new THREE.Mesh(
    makeTaperedSplineGeo(
      [
        new THREE.Vector3(0, -0.04, -0.18),
        new THREE.Vector3(0, 0.28, -0.02),
        new THREE.Vector3(0, 0.56, 0.12),
      ],
      0.19,
      0.15,
      0.11,
      12,
      10,
      0.9,
      0.8,
    ),
    coatMat,
  );
  headG.add(neckBack);

  // Layered 3D Shaggy Winter Throat Mane / Chest Ruff (organic silhouette fur tufts!)
  for (let i = 0; i < 19; i++) {
    const t = i / 18;
    const side = (i % 3 - 1) * 0.10;
    const y0 = 0.44 - t * 0.56;
    const z0 = 0.30 - t * 0.12;
    const len = 0.20 + Math.sin(t * Math.PI) * 0.14;
    const tuft = new THREE.Mesh(
      makeTaperedSplineGeo(
        [
          new THREE.Vector3(side, y0, z0),
          new THREE.Vector3(side * 1.18, y0 - len * 0.55, z0 + 0.08),
          new THREE.Vector3(side * 1.25, y0 - len, z0 + 0.04),
        ],
        0.052,
        0.042,
        0.008,
        8,
        6,
      ),
      i % 4 === 0 ? coatMat : ruffMat,
    );
    tuft.castShadow = true;
    headG.add(tuft);
  }

  // Sculpted cervid skull (cranium + forehead + tapered bridge + muzzle — NOT a ball!)
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), coatMat);
  cranium.scale.set(0.88, 0.94, 1.28);
  cranium.position.set(0, 0.62, 0.28);
  cranium.castShadow = true;
  headG.add(cranium);

  // Tapering nasal bridge & muzzle
  const muzzleBridge = new THREE.Mesh(
    makeTaperedSplineGeo(
      [
        new THREE.Vector3(0, 0.60, 0.36),
        new THREE.Vector3(0, 0.52, 0.60),
        new THREE.Vector3(0, 0.46, 0.80),
      ],
      0.165,
      0.125,
      0.098,
      14,
      14,
      0.86,
      0.92,
    ),
    coatMat,
  );
  muzzleBridge.castShadow = true;
  headG.add(muzzleBridge);

  // Soft frosted winter muzzle & lower jaw
  const muzzleTip = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), ruffMat);
  muzzleTip.scale.set(0.92, 0.82, 1.08);
  muzzleTip.position.set(0, 0.45, 0.82);
  headG.add(muzzleTip);

  const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), ruffMat);
  lowerJaw.scale.set(0.84, 0.62, 1.48);
  lowerJaw.position.set(0, 0.39, 0.68);
  headG.add(lowerJaw);

  // Realistic sculpted dark wet nose pad + recessed nostrils + subtle Rudolph warmth
  const noseColor = glow > 0.35 ? "#7a1d18" : "#241d1a";
  const noseEmissive = glow > 0.35 ? "#c42418" : "#000000";
  const nosePad = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 16, 14),
    new THREE.MeshPhysicalMaterial({
      color: noseColor,
      emissive: noseEmissive,
      emissiveIntensity: glow > 0.35 ? 0.55 * Math.min(2.2, glow) : 0,
      roughness: 0.28,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    }),
  );
  nosePad.scale.set(1.12, 0.78, 0.72);
  nosePad.position.set(0, 0.465, 0.915);
  headG.add(nosePad);

  // Recessed sculpted nostrils
  const nostrilMat = new THREE.MeshStandardMaterial({ color: "#120c0a", roughness: 0.85 });
  for (const s of [-1, 1]) {
    const nos = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), nostrilMat);
    nos.scale.set(0.65, 1.15, 0.5);
    nos.position.set(s * 0.044, 0.468, 0.945);
    nos.rotation.z = s * 0.35;
    headG.add(nos);
  }

  // Subtle warm atmospheric nose glow & bounce light (realistic, not a clown ball)
  if (glow > 0.35) {
    const redGlowTex = makeGlowTex("rgba(255,150,115,0.85)", "rgba(220,45,25,0.32)");
    const noseHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: redGlowTex,
        transparent: true,
        opacity: Math.min(0.75, 0.30 * glow),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    noseHalo.position.set(0, 0.47, 0.96);
    noseHalo.scale.set(0.42 * Math.min(1.8, glow), 0.42 * Math.min(1.8, glow), 1);
    headG.add(noseHalo);

    const noseLight = new THREE.PointLight("#ff5538", 1.15 * glow, 4.5, 2.0);
    noseLight.position.set(0, 0.47, 1.05);
    headG.add(noseLight);
  }

  // Lifelike deep-set cervine eyes (rich dark amber-brown iris, glossy cornea, sculpted eyelids)
  const corneaMat = new THREE.MeshPhysicalMaterial({
    color: "#22140c",
    roughness: 0.04,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });
  const irisMat = new THREE.MeshStandardMaterial({ color: "#4d2c18", roughness: 0.3 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: "#b89c8a", roughness: 0.92 });

  for (const s of [-1, 1]) {
    // Eye socket rim / upper & lower eyelids
    const lidTop = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), darkFurMat);
    lidTop.scale.set(0.85, 0.55, 1.15);
    lidTop.position.set(s * 0.142, 0.655, 0.465);
    lidTop.rotation.y = s * 0.52;
    headG.add(lidTop);

    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 14), corneaMat);
    eyeBall.position.set(s * 0.148, 0.625, 0.475);
    headG.add(eyeBall);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), irisMat);
    iris.position.set(s * 0.156, 0.624, 0.486);
    headG.add(iris);

    // Subtle specular catchlight speck for living sparkle
    const catchlight = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 8, 8),
      new THREE.MeshBasicMaterial({ color: "#fff8eb" }),
    );
    catchlight.position.set(s * 0.172, 0.638, 0.502);
    headG.add(catchlight);

    // Cupped realistic furry ears
    const earG = new THREE.Group();
    earG.position.set(s * 0.17, 0.74, 0.18);
    earG.rotation.z = -s * 0.92;
    earG.rotation.y = s * 0.25;
    earG.rotation.x = -0.22;
    const outerEar = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.25, 10), coatMat);
    outerEar.scale.set(1.0, 1.0, 0.55);
    outerEar.position.y = 0.12;
    outerEar.castShadow = true;
    earG.add(outerEar);
    const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.19, 8), innerEarMat);
    innerEar.scale.set(1.0, 1.0, 0.32);
    innerEar.position.set(0, 0.11, 0.025);
    earG.add(innerEar);
    headG.add(earG);

    // =======================================================================
    // D. ORGANIC MULTI-BRANCHING CARIBOU ANTLERS (Curved Spline Bone)
    // =======================================================================
    const asym = s === 1 ? 1.0 : 0.94;
    // Coronet burr ring at skull base
    const burr = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.012, 8, 12), antlerMat);
    burr.position.set(s * 0.085, 0.78, 0.26);
    burr.rotation.x = Math.PI / 2;
    headG.add(burr);

    // Main sweeping caribou C-beam (sweeps back, out, up, then curves forward!)
    const mainBeam = new THREE.Mesh(
      makeTaperedSplineGeo(
        [
          new THREE.Vector3(s * 0.085, 0.78, 0.26),
          new THREE.Vector3(s * 0.20, 0.98, 0.12),
          new THREE.Vector3(s * 0.34, 1.24, 0.06),
          new THREE.Vector3(s * 0.42 * asym, 1.48, 0.20),
          new THREE.Vector3(s * 0.38 * asym, 1.66, 0.42),
        ],
        0.032,
        0.022,
        0.006,
        24,
        10,
      ),
      antlerMat,
    );
    mainBeam.castShadow = true;
    headG.add(mainBeam);

    // Brow tine (projects forward over the forehead — signature reindeer silhouette!)
    const browTine = new THREE.Mesh(
      makeTaperedSplineGeo(
        [
          new THREE.Vector3(s * 0.12, 0.86, 0.21),
          new THREE.Vector3(s * 0.14, 0.93, 0.42),
          new THREE.Vector3(s * 0.10, 0.98, 0.62),
        ],
        0.020,
        0.015,
        0.005,
        14,
        8,
      ),
      antlerMat,
    );
    browTine.castShadow = true;
    headG.add(browTine);

    // Palmated sub-fork on brow tine
    const browFork = new THREE.Mesh(
      makeTaperedSplineGeo(
        [
          new THREE.Vector3(s * 0.13, 0.94, 0.46),
          new THREE.Vector3(s * 0.19, 1.04, 0.58),
        ],
        0.014,
        0.010,
        0.004,
        10,
        7,
      ),
      antlerMat,
    );
    headG.add(browFork);

    // Mid-beam Bez tine curving forward & upward
    const bezTine = new THREE.Mesh(
      makeTaperedSplineGeo(
        [
          new THREE.Vector3(s * 0.25, 1.07, 0.10),
          new THREE.Vector3(s * 0.32, 1.18, 0.30),
          new THREE.Vector3(s * 0.29, 1.32, 0.46),
        ],
        0.020,
        0.014,
        0.005,
        14,
        8,
      ),
      antlerMat,
    );
    bezTine.castShadow = true;
    headG.add(bezTine);

    // Upper crown tines fanning off the sweeping tip
    const crown1 = new THREE.Mesh(
      makeTaperedSplineGeo(
        [
          new THREE.Vector3(s * 0.38, 1.34, 0.10),
          new THREE.Vector3(s * 0.48, 1.50, 0.02),
          new THREE.Vector3(s * 0.52, 1.66, 0.08),
        ],
        0.018,
        0.012,
        0.004,
        12,
        8,
      ),
      antlerMat,
    );
    crown1.castShadow = true;
    headG.add(crown1);

    const crown2 = new THREE.Mesh(
      makeTaperedSplineGeo(
        [
          new THREE.Vector3(s * 0.41 * asym, 1.50, 0.24),
          new THREE.Vector3(s * 0.47 * asym, 1.66, 0.28),
        ],
        0.015,
        0.010,
        0.004,
        10,
        7,
      ),
      antlerMat,
    );
    headG.add(crown2);
  }

  // =========================================================================
  // E. ARTICULATED 4-SEGMENT ANATOMICAL LEGS & SPLIT CLOVEN HOOVES
  // =========================================================================
  const legPoses: Record<ReindeerOpts["pose"], Array<[number, number]>> = {
    // [upperPitch, lowerPitch] for [FL, FR, BL, BR]
    charge: [[-0.58, 0.48], [0.42, 0.18], [0.54, -0.35], [-0.42, -0.25]],
    hover: [[-0.32, 0.42], [-0.52, 0.56], [0.30, -0.24], [0.46, -0.34]],
    freeze: [[0.06, -0.04], [-0.06, 0.04], [-0.08, 0.10], [0.06, -0.06]],
    rage: [[-0.48, 0.55], [0.16, -0.05], [0.14, -0.10], [-0.14, 0.08]],
    lunge: [[-0.68, 0.42], [-0.46, 0.35], [0.56, -0.32], [0.40, -0.24]],
  };

  let lp: Array<[number, number]> = legPoses[opts.pose];
  let groundPin = false;

  if (opts.gait) {
    const ph = opts.gaitPhase ?? 0;
    const gaitAngles = (
      legPhases: [number, number, number, number],
      uAmpF: number,
      uAmpB: number,
      lBaseF: number,
      lSwingF: number,
      lBaseB: number,
      lSwingB: number,
      uBiasF = 0,
      uBiasB = 0,
    ): Array<[number, number]> => {
      return legPhases.map((off, idx) => {
        const isFront = idx < 2;
        const p = ph + off;
        const sw = Math.max(0, Math.sin(p));
        const uAmp = isFront ? uAmpF : uAmpB;
        const uBias = isFront ? uBiasF : uBiasB;
        const uRot = -uAmp * Math.cos(p) + uBias;
        const lRot = isFront
          ? lBaseF + lSwingF * Math.pow(sw, 0.85)
          : lBaseB + lSwingB * Math.pow(sw, 0.85);
        return [uRot, lRot];
      });
    };

    if (opts.gait === "walk") {
      lp = gaitAngles([0, Math.PI, Math.PI * 1.5, Math.PI * 0.5], 0.36, 0.34, 0.08, 0.62, -0.10, 0.48);
      groundPin = true;
    } else if (opts.gait === "trot") {
      lp = gaitAngles([0, Math.PI, Math.PI, 0], 0.50, 0.48, 0.10, 0.84, -0.14, 0.60);
      g.rotation.z += 0.025 * Math.sin(ph);
      groundPin = true;
    } else if (opts.gait === "gallop") {
      lp = gaitAngles([0, 0.95, 3.15, 4.05], 0.68, 0.64, 0.14, 1.02, -0.20, 0.76, -0.06, 0.08);
      g.rotation.x += 0.085 * Math.sin(ph);
      g.rotation.z += 0.03 * Math.cos(ph);
      groundPin = true;
    } else if (opts.gait === "hover_paddle") {
      lp = gaitAngles([0, Math.PI * 0.9, Math.PI * 1.4, Math.PI * 0.4], 0.38, 0.34, 0.42, 0.52, -0.24, 0.44, -0.32, 0.28);
      g.rotation.x += -0.08 + 0.05 * Math.sin(ph);
      groundPin = false;
    } else if (opts.gait === "skid_stop") {
      lp = [[-0.40, 0.16], [-0.34, 0.12], [0.28, -0.26], [0.22, -0.22]];
      g.rotation.x += -0.06;
      groundPin = true;
    } else if (opts.gait === "rage_paw") {
      const paw = Math.max(0, Math.sin(ph));
      lp = [
        [-0.14, 0.10],
        [-0.24 - 0.52 * paw, 0.18 + 0.78 * paw],
        [0.18, -0.14],
        [-0.10, 0.08],
      ];
      g.rotation.x += 0.04 * paw;
      groundPin = true;
    } else if (opts.gait === "idle") {
      const sway = Math.sin(ph) * 0.045;
      lp = [
        [0.04 + sway, -0.02],
        [-0.04 - sway, 0.03],
        [-0.05 + sway * 0.8, 0.08],
        [0.05 - sway * 0.8, -0.04],
      ];
      groundPin = true;
    }
  }

  const legSpecs: Array<[number, number, number, boolean, [number, number]]> = [
    [-0.21, 1.06, 0.44, true, lp[0]],
    [0.21, 1.06, 0.44, true, lp[1]],
    [-0.22, 1.08, -0.46, false, lp[2]],
    [0.22, 1.08, -0.46, false, lp[3]],
  ];

  let minHoofY = Infinity;
  for (const [lx, ly, lz, isFront, [uRot, lRot]] of legSpecs) {
    const hipG = new THREE.Group();
    hipG.position.set(lx, ly, lz);
    hipG.rotation.x = uRot;

    // Muscular upper leg (shoulder/thigh)
    const upperGeo = new THREE.CylinderGeometry(isFront ? 0.11 : 0.135, 0.068, 0.52, 12);
    const upper = new THREE.Mesh(upperGeo, coatMat);
    upper.position.y = -0.24;
    upper.castShadow = true;
    hipG.add(upper);

    // Distinct knee / hock joint
    const jointG = new THREE.Group();
    jointG.position.set(0, -0.50, isFront ? 0.01 : -0.04);
    jointG.rotation.x = lRot;
    hipG.add(jointG);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), darkFurMat);
    jointG.add(knee);

    // Slender dark-furred lower cannon bone
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.038, 0.48, 10), darkFurMat);
    cannon.position.y = -0.24;
    cannon.castShadow = true;
    jointG.add(cannon);

    // White winter fetlock fur band right above hoof
    const fetlock = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.075, 10), ruffMat);
    fetlock.position.y = -0.46;
    jointG.add(fetlock);

    // Split cloven black keratin hooves (wide Arctic caribou hooves)
    const hoofG = new THREE.Group();
    hoofG.position.set(0, -0.50, 0.012);
    // Keep hoof sole level when planted, slightly flexed during swing
    hoofG.rotation.x = -(uRot + lRot) * 0.42;
    jointG.add(hoofG);

    for (const hs of [-1, 1]) {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.034, 0.095, 8), hoofMat);
      toe.scale.set(0.85, 1.0, 1.35);
      toe.position.set(hs * 0.024, -0.03, 0.006);
      toe.castShadow = true;
      hoofG.add(toe);
    }

    // Track lowest hoof world-Y so planted feet rest cleanly on y=0 without toy-like bouncing
    const hoofY = ly - 0.50 * Math.cos(uRot) - 0.57 * Math.cos(uRot + lRot);
    if (hoofY < minHoofY) minHoofY = hoofY;

    g.add(hipG);
  }

  if (groundPin && Number.isFinite(minHoofY)) {
    g.position.y = -minHoofY;
  }

  return g;
}
