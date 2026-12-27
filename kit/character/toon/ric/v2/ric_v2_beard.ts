// Organic Multi-Layered 3D Santa Beard, Full Long Moustache & Bushy Eyebrows
// Uses 1024x1024 procedural hair-strand PBR maps (albedo + bump + soft velvet sheen)
// and 30+ tapered S-curled spline locks for lush, fluffy, non-plastic volume.
import * as THREE from "three";

let cachedBeardPBR: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;

function makeBeardHairPBR() {
  if (cachedBeardPBR) return cachedBeardPBR;

  const S = 1024;
  const c = document.createElement("canvas");
  const b = document.createElement("canvas");
  c.width = c.height = b.width = b.height = S;
  const g = c.getContext("2d")!;
  const gb = b.getContext("2d")!;

  // Soft snow-white to cool silver-shadow base gradient (adds natural depth from root to curl tip)
  const bg = g.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, "#eef2f8");
  bg.addColorStop(0.28, "#fdfcf9");
  bg.addColorStop(0.75, "#f3f5f9");
  bg.addColorStop(1, "#cfd7e6");
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);

  gb.fillStyle = "#6c6c6c";
  gb.fillRect(0, 0, S, S);

  let seed = 77319;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed >>> 8) / 16777216;
  };

  // Thousands of fine wavy individual beard hair strands along lock flow (V axis)
  const tones = ["#ffffff", "#faf8f4", "#e4eaf4", "#c6d0e2", "#a5b2c9"];
  g.lineCap = "round";
  gb.lineCap = "round";

  for (let i = 0; i < 16000; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const len = 36 + rand() * 88;
    const wave = (rand() - 0.5) * 14;
    const w = 0.8 + rand() * 2.0;
    const tone = tones[Math.floor(rand() * tones.length)];

    g.strokeStyle = tone;
    g.globalAlpha = 0.36 + rand() * 0.54;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + wave, y + len * 0.35, x - wave, y + len * 0.7, x + wave * 0.4, y + len);
    g.stroke();

    const bv = 100 + Math.floor(rand() * 145);
    gb.strokeStyle = `rgb(${bv},${bv},${bv})`;
    gb.globalAlpha = 0.55;
    gb.lineWidth = w;
    gb.beginPath();
    gb.moveTo(x, y);
    gb.bezierCurveTo(x + wave, y + len * 0.35, x - wave, y + len * 0.7, x + wave * 0.4, y + len);
    gb.stroke();
  }
  g.globalAlpha = 1;
  gb.globalAlpha = 1;

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;

  cachedBeardPBR = { map, bumpMap };
  return cachedBeardPBR;
}

function makeCurledLock(
  pts: THREE.Vector3[],
  rStart: number,
  rMid: number,
  rEnd: number,
  tubularSegs = 20,
  radialSegs = 10,
  ovalX = 1.15,
  ovalY = 0.82,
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
    if (i === 0) r *= 0.6;
    if (i === tubularSegs) r *= 0.14;

    // Subtle organic fluted strand ridges around each lock's cross-section
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const flute = 1 + 0.08 * Math.sin(a * 5 + t * 4.5);
      const ca = Math.cos(a) * r * ovalX * flute;
      const sa = Math.sin(a) * r * ovalY * flute;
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

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export function buildSantaBeardV2(headRatio = 1.08): THREE.Group {
  const root = new THREE.Group();
  const wScale = headRatio / 1.05;
  const { map, bumpMap } = makeBeardHairPBR();

  // Soft fluffy matte white hair material with velvet sheen (zero plastic specular!)
  const beardMat = new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 0.036,
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.78,
    sheenRoughness: 0.56,
    sheenColor: new THREE.Color("#ffffff"),
  });

  // Slightly cooler inner-layer shade for realistic ambient occlusion between hair tiers
  const innerBeardMat = new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale: 0.032,
    color: new THREE.Color("#dce3ef"),
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.55,
    sheenRoughness: 0.64,
    sheenColor: new THREE.Color("#eef3fa"),
  });

  const addLock = (
    pts: THREE.Vector3[],
    r0: number,
    r1: number,
    r2: number,
    mat: THREE.Material = beardMat,
    ox = 1.15,
    oy = 0.85,
  ) => {
    const m = new THREE.Mesh(makeCurledLock(pts, r0, r1, r2, 20, 10, ox, oy), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
  };

  // =========================================================================
  // 1. FULL, LONG, SWEEPING WHITE MOUSTACHE (6 lush curling handlebar locks)
  // =========================================================================
  for (const s of [-1, 1]) {
    // Primary thick sweeping moustache wing
    addLock(
      [
        new THREE.Vector3(s * 0.02, -0.145, 0.505),
        new THREE.Vector3(s * 0.14, -0.155, 0.535),
        new THREE.Vector3(s * 0.28, -0.215, 0.495),
        new THREE.Vector3(s * 0.39, -0.245, 0.405),
        new THREE.Vector3(s * 0.45, -0.195, 0.335),
      ],
      0.064,
      0.088,
      0.024,
      beardMat,
      1.18,
      0.86,
    );

    // Upper plush layering lock for full moustache thickness
    addLock(
      [
        new THREE.Vector3(s * 0.03, -0.122, 0.495),
        new THREE.Vector3(s * 0.16, -0.130, 0.518),
        new THREE.Vector3(s * 0.31, -0.178, 0.465),
        new THREE.Vector3(s * 0.41, -0.165, 0.375),
      ],
      0.046,
      0.064,
      0.018,
      beardMat,
    );

    // Wispy lower-edge curl framing the warm laugh
    addLock(
      [
        new THREE.Vector3(s * 0.08, -0.178, 0.495),
        new THREE.Vector3(s * 0.21, -0.235, 0.485),
        new THREE.Vector3(s * 0.33, -0.295, 0.425),
      ],
      0.042,
      0.052,
      0.015,
      innerBeardMat,
    );
  }

  // =========================================================================
  // 2. SIDEBURNS & CHEEK-FRAMING CURLING LOCKS (6 locks)
  // =========================================================================
  for (const s of [-1, 1]) {
    addLock(
      [
        new THREE.Vector3(s * 0.45, 0.16, 0.18),
        new THREE.Vector3(s * 0.49, -0.02, 0.25),
        new THREE.Vector3(s * 0.46, -0.24, 0.30),
        new THREE.Vector3(s * 0.38, -0.46, 0.34),
      ],
      0.072,
      0.095,
      0.032,
      beardMat,
    );
    addLock(
      [
        new THREE.Vector3(s * 0.41, 0.10, 0.26),
        new THREE.Vector3(s * 0.44, -0.12, 0.34),
        new THREE.Vector3(s * 0.38, -0.36, 0.38),
        new THREE.Vector3(s * 0.30, -0.58, 0.39),
      ],
      0.065,
      0.088,
      0.028,
      innerBeardMat,
    );
    addLock(
      [
        new THREE.Vector3(s * 0.47, 0.08, 0.06),
        new THREE.Vector3(s * 0.51, -0.12, 0.12),
        new THREE.Vector3(s * 0.44, -0.34, 0.18),
      ],
      0.062,
      0.076,
      0.024,
      innerBeardMat,
    );
  }

  // =========================================================================
  // 3. INNER VOLUME UNDER-BEARD (Gives rich fluffy shadow depth behind outer curls)
  // =========================================================================
  const innerSpecs: Array<[number, number, number, number]> = [
    [-0.28, -0.92, 0.34, -0.06],
    [-0.16, -1.04, 0.36, 0.04],
    [0.0, -1.10, 0.37, -0.03],
    [0.16, -1.04, 0.36, -0.04],
    [0.28, -0.92, 0.34, 0.06],
  ];
  for (const [x0, yEnd, zBase, sway] of innerSpecs) {
    addLock(
      [
        new THREE.Vector3(x0, -0.28, zBase),
        new THREE.Vector3(x0 * 1.05 + sway, (yEnd - 0.28) * 0.48, zBase + 0.07),
        new THREE.Vector3(x0 * 0.82 - sway * 0.8, yEnd * 0.82, zBase + 0.05),
        new THREE.Vector3(x0 * 0.65 + sway * 1.2, yEnd, zBase - 0.01),
      ],
      0.092,
      0.118,
      0.030,
      innerBeardMat,
      1.25,
      0.85,
    );
  }

  // =========================================================================
  // 4. OUTER LONG FLOWING CURLED BEARD LOCKS (11 detailed cascading S-curls)
  // =========================================================================
  const outerSpecs: Array<[number, number, number, number, number]> = [
    // [xStart, yEnd, zFront, curlDir, thickness]
    [-0.34, -0.74, 0.39, -0.07, 0.082],
    [-0.26, -0.94, 0.44, 0.06, 0.094],
    [-0.17, -1.08, 0.47, -0.05, 0.102],
    [-0.08, -1.17, 0.49, 0.05, 0.108],
    [0.0, -1.22, 0.51, -0.04, 0.112], // lush longest central flowing curl!
    [0.08, -1.16, 0.49, -0.05, 0.106],
    [0.17, -1.07, 0.47, 0.05, 0.100],
    [0.26, -0.93, 0.44, -0.06, 0.092],
    [0.34, -0.74, 0.39, 0.07, 0.082],
    // Secondary playful front-layer accent curls for organic broken silhouette
    [-0.12, -0.82, 0.52, -0.06, 0.068],
    [0.12, -0.84, 0.52, 0.06, 0.068],
  ];

  for (const [x0, yEnd, zF, curl, rad] of outerSpecs) {
    const yTop = Math.abs(x0) > 0.25 ? -0.24 : -0.34;
    addLock(
      [
        new THREE.Vector3(x0, yTop, zF - 0.06),
        new THREE.Vector3(x0 + curl * 0.8, yTop + (yEnd - yTop) * 0.36, zF + 0.04),
        new THREE.Vector3(x0 * 0.88 - curl * 0.9, yTop + (yEnd - yTop) * 0.72, zF + 0.03),
        new THREE.Vector3(x0 * 0.74 + curl * 1.4, yEnd, zF - 0.03),
      ],
      rad * 0.82,
      rad,
      rad * 0.24,
      beardMat,
      1.18,
      0.86,
    );
  }

  // =========================================================================
  // 5. BUSHY FLUFFY WHITE 3D EYEBROWS
  // =========================================================================
  for (const s of [-1, 1]) {
    addLock(
      [
        new THREE.Vector3(s * 0.06, 0.095, 0.485),
        new THREE.Vector3(s * 0.15, 0.128, 0.475),
        new THREE.Vector3(s * 0.24, 0.102, 0.440),
      ],
      0.032,
      0.042,
      0.014,
      beardMat,
      1.1,
      0.8,
    );
  }

  root.scale.x = wScale;
  return root;
}

// =========================================================================
// PLUSH SLOUCHED VELVET SANTA HAT WITH FLUFFY FUR BRIM & TUFTED POM-POM
// =========================================================================
let cachedVelvetPBR: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;

function makeVelvetPBR(baseHex = "#c91820") {
  if (cachedVelvetPBR) return cachedVelvetPBR;
  const S = 512;
  const c = document.createElement("canvas");
  const b = document.createElement("canvas");
  c.width = c.height = b.width = b.height = S;
  const g = c.getContext("2d")!;
  const gb = b.getContext("2d")!;

  const base = new THREE.Color(baseHex);
  const dark = base.clone().multiplyScalar(0.62);
  const bright = base.clone().lerp(new THREE.Color("#ff4d55"), 0.22);

  const gr = g.createLinearGradient(0, 0, 0, S);
  gr.addColorStop(0, `#${dark.getHexString()}`);
  gr.addColorStop(0.35, `#${base.getHexString()}`);
  gr.addColorStop(0.75, `#${bright.getHexString()}`);
  gr.addColorStop(1, `#${dark.getHexString()}`);
  g.fillStyle = gr;
  g.fillRect(0, 0, S, S);

  gb.fillStyle = "#7a7a7a";
  gb.fillRect(0, 0, S, S);

  for (let i = 0; i < 6; i++) {
    const y = (i + 0.5) * (S / 6);
    const fg = g.createLinearGradient(0, y - 28, 0, y + 28);
    fg.addColorStop(0, "rgba(25, 0, 6, 0)");
    fg.addColorStop(0.5, "rgba(25, 0, 6, 0.22)");
    fg.addColorStop(1, "rgba(25, 0, 6, 0)");
    g.fillStyle = fg;
    g.fillRect(0, y - 28, S, 56);
  }

  let s = 91921;
  for (let i = 0; i < 9000; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = (s >>> 16) & 511;
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = (s >>> 16) & 511;
    g.fillStyle = i % 2 === 0 ? "rgba(255,220,220,0.05)" : "rgba(20,0,5,0.07)";
    g.fillRect(x, y, 2, 2);
    gb.fillStyle = i % 2 === 0 ? "#969696" : "#626262";
    gb.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  cachedVelvetPBR = { map, bumpMap };
  return cachedVelvetPBR;
}

export function buildSantaHatV2(
  headRatio = 1.08,
  color = "#c91820",
  cuffColor = "#ffffff",
): THREE.Group {
  const root = new THREE.Group();
  const wScale = headRatio / 1.05;

  const velvet = makeVelvetPBR(color);
  const furPBR = makeBeardHairPBR();

  const velvetMat = new THREE.MeshPhysicalMaterial({
    map: velvet.map,
    bumpMap: velvet.bumpMap,
    bumpScale: 0.025,
    roughness: 0.78,
    metalness: 0.0,
    sheen: 0.88,
    sheenRoughness: 0.44,
    sheenColor: new THREE.Color("#ff858c"),
  });

  const plushFurMat = new THREE.MeshPhysicalMaterial({
    map: furPBR.map,
    bumpMap: furPBR.bumpMap,
    bumpScale: 0.042,
    color: new THREE.Color(cuffColor),
    roughness: 0.90,
    metalness: 0.0,
    sheen: 0.82,
    sheenRoughness: 0.56,
    sheenColor: new THREE.Color("#ffffff"),
  });

  // 1. Snug rounded velvet dome base hugging the upper skull cleanly
  const domeGeo = new THREE.SphereGeometry(0.51, 42, 22, 0, Math.PI * 2, 0, Math.PI * 0.48);
  const dp = domeGeo.attributes.position;
  for (let i = 0; i < dp.count; i++) {
    const x = dp.getX(i);
    const y = dp.getY(i);
    const z = dp.getZ(i);
    const ang = Math.atan2(x, z);
    const fold = 1 + 0.028 * Math.sin(ang * 5 + y * 4);
    dp.setXYZ(i, x * fold * 1.02, y * 0.96 + 0.17, z * fold * 0.99 - 0.02);
  }
  domeGeo.computeVertexNormals();
  const dome = new THREE.Mesh(domeGeo, velvetMat);
  dome.castShadow = true;
  dome.receiveShadow = true;
  root.add(dome);

  // 2. Gracefully curved, slouched & drooping Santa hat tail with organic cloth folds
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.36, -0.02),
    new THREE.Vector3(0.08, 0.68, -0.04),
    new THREE.Vector3(0.32, 0.86, -0.05),
    new THREE.Vector3(0.56, 0.74, -0.02),
    new THREE.Vector3(0.68, 0.46, 0.04),
  ]);
  const tSegs = 28;
  const rSegs = 20;
  const frames = tailCurve.computeFrenetFrames(tSegs, false);
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const radProfile = [0.46, 0.36, 0.24, 0.15, 0.065];
  const sampleRad = (t: number) => {
    const f = t * (radProfile.length - 1);
    const i0 = Math.min(radProfile.length - 2, Math.floor(f));
    const frac = f - i0;
    return radProfile[i0] * (1 - frac) + radProfile[i0 + 1] * frac;
  };

  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    const p = tailCurve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = sampleRad(t);
    const crease = 1 - 0.10 * Math.exp(-(((t - 0.52) / 0.14) ** 2));

    for (let j = 0; j <= rSegs; j++) {
      const a = (j / rSegs) * Math.PI * 2;
      const drape = 1 + 0.06 * Math.sin(a * 4 + t * 6.5);
      const ca = Math.cos(a) * r * crease * drape;
      const sa = Math.sin(a) * r * drape;
      pos.push(
        p.x + ca * N.x + sa * B.x,
        p.y + ca * N.y + sa * B.y,
        p.z + ca * N.z + sa * B.z,
      );
      uvs.push(j / rSegs, t);
    }
  }
  for (let i = 0; i < tSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * (rSegs + 1) + j;
      const b = a + 1;
      const c = a + (rSegs + 1);
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  tailGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  tailGeo.setIndex(idx);
  tailGeo.computeVertexNormals();
  const tailMesh = new THREE.Mesh(tailGeo, velvetMat);
  tailMesh.castShadow = true;
  tailMesh.receiveShadow = true;
  root.add(tailMesh);

  // 3. Plush, cloud-like fluffy white shearling fur brim band (24 overlapping fur puffs)
  const puffGeo = new THREE.SphereGeometry(1, 14, 12);
  const puffCount = 24;
  for (let i = 0; i < puffCount; i++) {
    const a = (i / puffCount) * Math.PI * 2;
    const rx = 0.505;
    const rz = 0.495;
    const px = Math.sin(a) * rx;
    const pz = Math.cos(a) * rz - 0.015;
    const py = 0.195 + Math.cos(a) * 0.042 + (i % 2 === 0 ? 0.014 : -0.012);
    const puff = new THREE.Mesh(puffGeo, plushFurMat);
    const sVar = 0.118 + (i % 3) * 0.016;
    puff.position.set(px, py, pz);
    puff.scale.set(sVar * 1.15, sVar * 0.96, sVar * 1.12);
    puff.rotation.set((i % 4) * 0.4, a, (i % 3) * 0.3);
    puff.castShadow = true;
    puff.receiveShadow = true;
    root.add(puff);
  }

  // 4. Fluffy multi-tuft white fur pom-pom at the drooping tip of the slouched hat
  const pomCenter = new THREE.Vector3(0.70, 0.40, 0.05);
  const pomOffsets: Array<[number, number, number, number]> = [
    [0, 0, 0, 0.115],
    [0.06, 0.04, 0.03, 0.078],
    [-0.06, 0.05, 0.04, 0.075],
    [0.05, -0.05, 0.04, 0.076],
    [-0.05, -0.06, 0.03, 0.074],
    [0.0, 0.07, -0.03, 0.074],
    [0.0, -0.07, -0.03, 0.072],
    [0.07, 0.0, -0.04, 0.074],
    [-0.07, 0.0, -0.04, 0.072],
    [0.02, 0.02, 0.075, 0.074],
    [-0.03, -0.02, 0.072, 0.070],
  ];
  for (const [ox, oy, oz, r] of pomOffsets) {
    const t = new THREE.Mesh(puffGeo, plushFurMat);
    t.position.set(pomCenter.x + ox, pomCenter.y + oy, pomCenter.z + oz);
    t.scale.setScalar(r);
    t.castShadow = true;
    root.add(t);
  }

  root.scale.x = wScale;
  return root;
}
