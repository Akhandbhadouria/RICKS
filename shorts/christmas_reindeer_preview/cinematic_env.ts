// Cinematic Christmas Alpine Village Environment, PBR Procedural Textures,
// Volumetric Lighting, GPU Snow Particles & Stylized 3D Storytelling Props
import * as THREE from "three";
import { buildRealisticReindeer, type ReindeerOpts } from "./realistic_reindeer";
export type { ReindeerOpts };

// --- 1. PROCEDURAL PBR TEXTURES (ALBEDO + BUMP/NORMAL + ROUGHNESS) ---

function makeCobblePBR(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const S = 1024;
  const cCol = document.createElement("canvas");
  const cBump = document.createElement("canvas");
  const cRough = document.createElement("canvas");
  cCol.width = cCol.height = cBump.width = cBump.height = cRough.width = cRough.height = S;

  const gC = cCol.getContext("2d")!;
  const gB = cBump.getContext("2d")!;
  const gR = cRough.getContext("2d")!;

  // Frosty snow-packed mortar base
  gC.fillStyle = "#bcc9dc";
  gC.fillRect(0, 0, S, S);
  gB.fillStyle = "#1c1c1c";
  gB.fillRect(0, 0, S, S);
  gR.fillStyle = "#d8d8d8"; // snowy mortar is rougher
  gR.fillRect(0, 0, S, S);

  let seed = 48271;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const rows = 16;
  const cols = 10;
  const rh = S / rows;
  const cw = S / cols;

  for (let r = 0; r < rows; r++) {
    const offX = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const jitterX = (rand() - 0.5) * 8;
      const jitterY = (rand() - 0.5) * 4;
      const x = c * cw + offX + jitterX + 5;
      const y = r * rh + jitterY + 5;
      const w = cw - 10 + (rand() - 0.5) * 4;
      const h = rh - 10 + (rand() - 0.5) * 3;
      const rad = 11;

      const shade = 68 + Math.floor(rand() * 34);
      const blueTint = 14 + Math.floor(rand() * 14);
      const warmTint = rand() > 0.72 ? 12 : 0;

      const drawRounded = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, rad);
      };

      // Albedo with beveled stone highlight & subtle edge wear
      const grad = gC.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, `rgb(${shade + 22 + warmTint}, ${shade + 24 + warmTint}, ${shade + 32 + blueTint})`);
      grad.addColorStop(0.65, `rgb(${shade + warmTint}, ${shade + 4}, ${shade + 14 + blueTint})`);
      grad.addColorStop(1, `rgb(${shade - 18}, ${shade - 16}, ${shade - 6 + blueTint})`);
      gC.fillStyle = grad;
      drawRounded(gC);
      gC.fill();

      // Subtle frosted edge wear
      gC.strokeStyle = "rgba(225, 236, 250, 0.35)";
      gC.lineWidth = 2;
      drawRounded(gC);
      gC.stroke();

      // Bump height (beveled raised stone)
      const bg = gB.createRadialGradient(x + w * 0.45, y + h * 0.45, 4, x + w * 0.5, y + h * 0.5, w * 0.65);
      bg.addColorStop(0, "#ffffff");
      bg.addColorStop(0.75, "#c8c8c8");
      bg.addColorStop(1, "#555555");
      gB.fillStyle = bg;
      drawRounded(gB);
      gB.fill();

      // Roughness (glossy damp/icy cobble tops so lanterns reflect!)
      const roughVal = 55 + Math.floor(rand() * 55);
      gR.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      drawRounded(gR);
      gR.fill();
    }
  }

  const wrap = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 14);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  return {
    map: wrap(cCol, true),
    bumpMap: wrap(cBump, false),
    roughnessMap: wrap(cRough, false),
  };
}

function makeSnowBumpTex(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#888888";
  g.fillRect(0, 0, S, S);
  let seed = 918273;
  for (let i = 0; i < 6500; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const x = ((seed >>> 16) & 511);
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const y = ((seed >>> 16) & 511);
    const v = 110 + (seed & 127);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(x, y, 3, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 8);
  return t;
}

function makeWallPBR(baseHex: string): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const S = 512;
  const c = document.createElement("canvas");
  const b = document.createElement("canvas");
  c.width = c.height = b.width = b.height = S;
  const g = c.getContext("2d")!;
  const gb = b.getContext("2d")!;
  g.fillStyle = baseHex;
  g.fillRect(0, 0, S, S);
  gb.fillStyle = "#808080";
  gb.fillRect(0, 0, S, S);

  // Subtle plaster/stone grain + lower snow-line weathering
  let s = 3311;
  for (let i = 0; i < 4000; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = (s >>> 16) & 511;
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = (s >>> 16) & 511;
    g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(20,14,30,0.06)";
    g.fillRect(x, y, 4, 4);
    gb.fillStyle = i % 2 === 0 ? "#9c9c9c" : "#646464";
    gb.fillRect(x, y, 4, 4);
  }
  const wg = g.createLinearGradient(0, S * 0.72, 0, S);
  wg.addColorStop(0, "rgba(28, 34, 52, 0)");
  wg.addColorStop(1, "rgba(22, 26, 42, 0.34)");
  g.fillStyle = wg;
  g.fillRect(0, 0, S, S);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b);
  return { map, bumpMap };
}

function makeGlowSpriteTex(innerHex: string, midHex: string): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rg = g.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2);
  rg.addColorStop(0, innerHex);
  rg.addColorStop(0.28, midHex);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// --- 2. ALPINE CHRISTMAS VILLAGE BUILDER ---

export interface ChristmasWorld {
  group: THREE.Group;
  snowPoints: THREE.Points;
  lanternLights: THREE.PointLight[];
}

function buildCottage(
  w: number,
  h: number,
  d: number,
  wallHex: string,
  roofHex: string,
  snowBump: THREE.CanvasTexture,
): THREE.Group {
  const g = new THREE.Group();
  const { map, bumpMap } = makeWallPBR(wallHex);

  // Main stucco/stone cottage body
  const wallMat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.04,
    roughness: 0.82,
    metalness: 0.04,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Dark oak timber framing beams (beveled architectural storytelling)
  const timberMat = new THREE.MeshStandardMaterial({
    color: "#3b2416",
    roughness: 0.78,
    metalness: 0.05,
  });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.18), timberMat);
      post.position.set(sx * (w / 2 - 0.04), h / 2, sz * (d / 2 - 0.04));
      post.castShadow = true;
      g.add(post);
    }
  }
  const midBeam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.16, d + 0.12), timberMat);
  midBeam.position.y = h * 0.54;
  g.add(midBeam);

  // Steep pitched roof + thick sculpted snow cap
  const roofH = w * 0.52;
  const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.78, roofH, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.72 });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = h + roofH / 2 - 0.08;
  roof.castShadow = true;
  g.add(roof);

  const snowMat = new THREE.MeshStandardMaterial({
    color: "#eef5ff",
    bumpMap: snowBump,
    bumpScale: 0.03,
    roughness: 0.62,
    metalness: 0.05,
  });
  const snowRoof = new THREE.Mesh(roofGeo, snowMat);
  snowRoof.scale.set(1.03, 0.96, 1.03);
  snowRoof.position.y = h + roofH / 2 + 0.06;
  snowRoof.receiveShadow = true;
  g.add(snowRoof);

  // Brick chimney + snow rim
  const chim = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 1.4, 0.65),
    new THREE.MeshStandardMaterial({ color: "#7a3428", roughness: 0.88 }),
  );
  chim.position.set(w * 0.25, h + roofH * 0.62, -d * 0.15);
  chim.castShadow = true;
  g.add(chim);
  const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.76), snowMat);
  chimSnow.position.set(w * 0.25, h + roofH * 0.62 + 0.72, -d * 0.15);
  g.add(chimSnow);

  // Warm glowing mullioned windows (emissive amber inviting bounce)
  const winMat = new THREE.MeshStandardMaterial({
    color: "#ffd98c",
    emissive: "#ff9e2c",
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });
  for (const wx of [-w * 0.24, w * 0.24]) {
    for (const wy of [h * 0.34, h * 0.74]) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.08), winMat);
      pane.position.set(wx, wy, d / 2 + 0.01);
      g.add(pane);
      // Cross mullions
      const mV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.12), timberMat);
      mV.position.set(wx, wy, d / 2 + 0.03);
      g.add(mV);
      const mH = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.06, 0.12), timberMat);
      mH.position.set(wx, wy, d / 2 + 0.03);
      g.add(mH);
      // Snow-covered sill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.22), snowMat);
      sill.position.set(wx, wy - 0.46, d / 2 + 0.08);
      g.add(sill);
    }
  }

  // Festive Christmas wreath on cottage front
  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.085, 10, 22),
    new THREE.MeshStandardMaterial({ color: "#1d6b34", roughness: 0.75 }),
  );
  wreath.position.set(0, h * 0.34, d / 2 + 0.06);
  g.add(wreath);
  const bow = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshStandardMaterial({ color: "#d62222", roughness: 0.45 }),
  );
  bow.position.set(0, h * 0.34 - 0.24, d / 2 + 0.11);
  g.add(bow);

  return g;
}

function buildStreetLamp(
  x: number,
  z: number,
  warmGlowTex: THREE.CanvasTexture,
  lightsOut: THREE.PointLight[],
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const ironMat = new THREE.MeshStandardMaterial({
    color: "#1b202b",
    roughness: 0.42,
    metalness: 0.78,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.65, 10), ironMat);
  base.position.y = 0.325;
  base.castShadow = true;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 3.6, 10), ironMat);
  pole.position.y = 2.1;
  pole.castShadow = true;
  g.add(pole);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.28, 6), ironMat);
  cap.position.y = 4.22;
  g.add(cap);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.14, 0.44, 6),
    new THREE.MeshStandardMaterial({
      color: "#fff4d2",
      emissive: "#ffb347",
      emissiveIntensity: 3.2,
      roughness: 0.15,
    }),
  );
  glass.position.y = 3.92;
  g.add(glass);

  // Additive volumetric light cone (god ray effect)
  const coneMat = new THREE.MeshBasicMaterial({
    color: "#ffbe66",
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.85, 3.85, 24, 1, true), coneMat);
  cone.position.y = 1.95;
  g.add(cone);

  // Glowing bloom halo sprite
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmGlowTex,
      color: "#ffcc77",
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  halo.position.y = 3.92;
  halo.scale.set(2.4, 2.4, 1);
  g.add(halo);

  // Real warm bounce point light
  const pt = new THREE.PointLight("#ffaa44", 12, 13, 1.7);
  pt.position.set(0, 3.7, 0);
  g.add(pt);
  lightsOut.push(pt);

  return g;
}

function buildPineTree(scale: number, snowBump: THREE.CanvasTexture, withLights = true): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 1.1, 8),
    new THREE.MeshStandardMaterial({ color: "#4a2e1b", roughness: 0.9 }),
  );
  trunk.position.y = 0.55;
  trunk.castShadow = true;
  g.add(trunk);

  const pineMat = new THREE.MeshStandardMaterial({ color: "#154734", roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({
    color: "#eef5ff",
    bumpMap: snowBump,
    bumpScale: 0.025,
    roughness: 0.65,
  });

  const tiers = [
    { y: 1.55, r: 1.35, h: 1.65 },
    { y: 2.55, r: 1.05, h: 1.45 },
    { y: 3.45, r: 0.74, h: 1.25 },
  ];
  const bulbColors = ["#ffda66", "#ff4d4d", "#4de1ff", "#ffd166"];

  tiers.forEach((t, idx) => {
    const foliage = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 12), pineMat);
    foliage.position.y = t.y;
    foliage.castShadow = true;
    foliage.receiveShadow = true;
    g.add(foliage);

    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.96, t.h * 0.52, 12), snowMat);
    snowCap.position.y = t.y + t.h * 0.26;
    g.add(snowCap);

    if (withLights) {
      const count = 6 - idx;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + idx * 0.8;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 8, 8),
          new THREE.MeshStandardMaterial({
            color: bulbColors[(i + idx) % bulbColors.length],
            emissive: bulbColors[(i + idx) % bulbColors.length],
            emissiveIntensity: 2.0,
          }),
        );
        orb.position.set(Math.cos(ang) * t.r * 0.72, t.y - t.h * 0.25, Math.sin(ang) * t.r * 0.72);
        g.add(orb);
      }
    }
  });

  g.scale.setScalar(scale);
  return g;
}

export function buildChristmasVillage(): ChristmasWorld {
  const group = new THREE.Group();
  const lanternLights: THREE.PointLight[] = [];
  const cobble = makeCobblePBR();
  const snowBump = makeSnowBumpTex();
  const warmGlow = makeGlowSpriteTex("rgba(255,244,210,1)", "rgba(255,170,68,0.45)");
  const moonGlow = makeGlowSpriteTex("rgba(235,246,255,1)", "rgba(130,180,255,0.35)");

  // 1. Starry winter night sky dome with twilight horizon gradient
  const skyC = document.createElement("canvas");
  skyC.width = 512;
  skyC.height = 512;
  const sg = skyC.getContext("2d")!;
  const skyGrad = sg.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0, "#050a18");
  skyGrad.addColorStop(0.45, "#0d1c3a");
  skyGrad.addColorStop(0.78, "#1d3560");
  skyGrad.addColorStop(1, "#2f4b78");
  sg.fillStyle = skyGrad;
  sg.fillRect(0, 0, 512, 512);
  let sSeed = 777;
  for (let i = 0; i < 240; i++) {
    sSeed = (sSeed * 1664525 + 1013904223) >>> 0;
    const x = (sSeed >>> 16) & 511;
    sSeed = (sSeed * 1664525 + 1013904223) >>> 0;
    const y = ((sSeed >>> 16) & 255);
    const sz = i % 7 === 0 ? 2.4 : 1.3;
    sg.fillStyle = `rgba(235, 245, 255, ${0.45 + (i % 5) * 0.12})`;
    sg.fillRect(x, y, sz, sz);
  }
  const skyTex = new THREE.CanvasTexture(skyC);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(65, 32, 20),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }),
  );
  group.add(skyDome);

  // Full moon + volumetric halo
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 24, 24),
    new THREE.MeshBasicMaterial({ color: "#eef6ff", fog: false }),
  );
  moon.position.set(-10, 21, -36);
  group.add(moon);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: moonGlow,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  moonHalo.position.copy(moon.position);
  moonHalo.scale.set(16, 16, 1);
  group.add(moonHalo);

  // Distant snowy Alpine mountain range silhouettes (parallax depth)
  const mtMat = new THREE.MeshStandardMaterial({
    color: "#1a2b4c",
    roughness: 0.9,
  });
  for (const [mx, mz, mr, mh] of [
    [-18, -34, 14, 16],
    [-4, -38, 16, 20],
    [12, -35, 15, 18],
    [24, -32, 12, 14],
  ]) {
    const mt = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 6), mtMat);
    mt.position.set(mx, mh / 2 - 1, mz);
    group.add(mt);
  }

  // 2. Beveled PBR Cobblestone Street + Snow Banks + Glossy Icy Puddles
  const streetMat = new THREE.MeshStandardMaterial({
    map: cobble.map,
    bumpMap: cobble.bumpMap,
    bumpScale: 0.08,
    roughnessMap: cobble.roughnessMap,
    roughness: 0.62,
    metalness: 0.14,
  });
  const street = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 46), streetMat);
  street.rotation.x = -Math.PI / 2;
  street.receiveShadow = true;
  group.add(street);

  // Icy glossy puddles catching warm lantern & moonlight reflections
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: "#223b5c",
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
    transparent: true,
    opacity: 0.78,
  });
  for (const [px, pz, rx, rz] of [
    [-0.9, 1.4, 1.35, 2.1],
    [1.1, -3.2, 1.15, 1.7],
    [-0.4, -7.8, 1.5, 2.2],
  ]) {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 24), iceMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.scale.set(rx, rz, 1);
    puddle.position.set(px, 0.008, pz);
    puddle.receiveShadow = true;
    group.add(puddle);
  }

  // Sculpted snowdrifts lining both sides of the street
  const snowGroundMat = new THREE.MeshStandardMaterial({
    color: "#dbe8f8",
    bumpMap: snowBump,
    bumpScale: 0.04,
    roughness: 0.68,
    metalness: 0.04,
  });
  for (const sx of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(22, 0.28, 48), snowGroundMat);
    bank.position.set(sx * 14.8, 0.12, -2);
    bank.receiveShadow = true;
    group.add(bank);
    // Soft snow mounds along curb edge
    for (let z = -16; z <= 8; z += 4.2) {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), snowGroundMat);
      mound.scale.set(1.2, 0.34, 1.8);
      mound.position.set(sx * 4.15, 0.06, z);
      mound.receiveShadow = true;
      group.add(mound);
    }
  }

  // 3. Alpine Cottages lining the village street
  const cottages: Array<[number, number, number, number, number, number, string, string]> = [
    [-7.4, -2.5, Math.PI / 2, 4.4, 3.8, 4.2, "#e8dcc8", "#4d2323"],
    [7.4, -4.5, -Math.PI / 2, 4.6, 4.0, 4.4, "#dce2eb", "#243b55"],
    [-7.6, -10.5, Math.PI / 2, 4.8, 4.2, 4.4, "#efe3cf", "#3b2c4a"],
    [7.6, -12.0, -Math.PI / 2, 4.4, 3.9, 4.2, "#e6d8c5", "#542727"],
    [0.0, -18.5, 0, 5.8, 4.6, 4.5, "#f0e6d2", "#324966"],
  ];
  for (const [cx, cz, ry, w, h, d, wc, rc] of cottages) {
    const house = buildCottage(w, h, d, wc, rc, snowBump);
    house.position.set(cx, 0, cz);
    house.rotation.y = ry;
    group.add(house);
  }

  // 4. Wrought-Iron Streetlamps with Volumetric Light Cones & Warm Bounce
  group.add(buildStreetLamp(-3.4, 1.5, warmGlow, lanternLights));
  group.add(buildStreetLamp(3.4, -2.8, warmGlow, lanternLights));
  group.add(buildStreetLamp(-3.4, -8.5, warmGlow, lanternLights));
  group.add(buildStreetLamp(3.4, -12.5, warmGlow, lanternLights));

  // 5. Snow-Dusted Christmas Pine Trees with Fairy Lights
  const trees: Array<[number, number, number]> = [
    [-4.8, 3.4, 1.1],
    [4.9, 1.6, 1.15],
    [-4.6, -6.4, 1.25],
    [4.7, -8.4, 1.05],
    [-5.2, -14.8, 1.35],
    [5.2, -15.4, 1.2],
  ];
  for (const [tx, tz, sc] of trees) {
    const tree = buildPineTree(sc, snowBump, true);
    tree.position.set(tx, 0, tz);
    group.add(tree);
  }

  // 6. GPU Snowfall Particle System (soft circular bokeh flakes)
  const snowCount = 1400;
  const pos = new Float32Array(snowCount * 3);
  let pSeed = 99911;
  for (let i = 0; i < snowCount; i++) {
    pSeed = (pSeed * 1664525 + 1013904223) >>> 0;
    const rx = ((pSeed >>> 16) / 65535 - 0.5) * 26;
    pSeed = (pSeed * 1664525 + 1013904223) >>> 0;
    const ry = ((pSeed >>> 16) / 65535) * 14 + 0.3;
    pSeed = (pSeed * 1664525 + 1013904223) >>> 0;
    const rz = ((pSeed >>> 16) / 65535 - 0.5) * 32 - 3;
    pos[i * 3] = rx;
    pos[i * 3 + 1] = ry;
    pos[i * 3 + 2] = rz;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const flakeTex = makeGlowSpriteTex("rgba(255,255,255,0.95)", "rgba(220,238,255,0.45)");
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      map: flakeTex,
      size: 0.24,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  group.add(snowPoints);

  return { group, snowPoints, lanternLights };
}

// --- 3. HERO CHRISTMAS STORYTELLING PROPS ---

export function buildReindeer(opts: ReindeerOpts): THREE.Group {
  return buildRealisticReindeer(opts);
}

function _legacyBuildReindeerUnused(opts: ReindeerOpts): THREE.Group {
  const g = new THREE.Group();
  const glow = opts.noseGlow ?? 1.2;

  const furMat = new THREE.MeshStandardMaterial({ color: "#7a4422", roughness: 0.72, metalness: 0.04 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: "#c99a6b", roughness: 0.78 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: "#1d1410", roughness: 0.38, metalness: 0.15 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: "#e6d2b5", roughness: 0.55 });
  const harnessMat = new THREE.MeshStandardMaterial({ color: "#c91c1c", roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#f5c542", roughness: 0.22, metalness: 0.85 });

  // Torso
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.92, 12, 20), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 1.18, 0);
  body.castShadow = true;
  g.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), bellyMat);
  belly.scale.set(0.92, 0.78, 1.45);
  belly.position.set(0, 1.06, 0.02);
  g.add(belly);

  // Red & gold leather harness collar + jingle bells
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.065, 10, 24), harnessMat);
  collar.position.set(0, 1.24, 0.46);
  collar.rotation.x = 0.35;
  g.add(collar);
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.42;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), goldMat);
    bell.position.set(Math.sin(a) * 0.44, 1.15 - Math.cos(a) * 0.12, 0.56);
    g.add(bell);
  }

  // Neck & Head group (animated per pose)
  const headG = new THREE.Group();
  headG.position.set(0, 1.46, 0.56);
  if (opts.pose === "rage") headG.rotation.x = 0.28;
  else if (opts.pose === "charge") headG.rotation.x = 0.14;
  else if (opts.pose === "freeze") headG.rotation.z = 0.16;
  g.add(headG);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.28, 0.62, 14), furMat);
  neck.position.set(0, 0.18, 0.08);
  neck.rotation.x = 0.35;
  neck.castShadow = true;
  headG.add(neck);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), furMat);
  skull.scale.set(0.95, 0.92, 1.25);
  skull.position.set(0, 0.52, 0.26);
  skull.castShadow = true;
  headG.add(skull);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), bellyMat);
  snout.scale.set(0.92, 0.78, 1.18);
  snout.position.set(0, 0.44, 0.56);
  headG.add(snout);

  // Iconic glowing crimson nose + volumetric bloom halo + real bounce light
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 16, 16),
    new THREE.MeshStandardMaterial({
      color: "#ff2a2a",
      emissive: "#ff1a1a",
      emissiveIntensity: 2.2 * glow,
      roughness: 0.18,
    }),
  );
  nose.position.set(0, 0.47, 0.78);
  headG.add(nose);

  const redGlowTex = makeGlowSpriteTex("rgba(255,140,120,1)", "rgba(255,30,20,0.55)");
  const noseHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: redGlowTex,
      transparent: true,
      opacity: Math.min(1, 0.55 * glow),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  noseHalo.position.copy(nose.position);
  noseHalo.scale.set(0.9 * glow, 0.9 * glow, 1);
  headG.add(noseHalo);

  const noseLight = new THREE.PointLight("#ff3322", 6 * glow, 8, 1.6);
  noseLight.position.set(0, 0.48, 0.95);
  headG.add(noseLight);

  // Expressive eyes & angry/confused brows
  const eyeW = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const pupilM = new THREE.MeshBasicMaterial({ color: "#150e1c" });
  const browM = new THREE.MeshStandardMaterial({ color: "#2b160c", roughness: 0.8 });
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), eyeW);
    e.position.set(s * 0.16, 0.58, 0.48);
    headG.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), pupilM);
    p.position.set(s * 0.16, 0.58, 0.555);
    headG.add(p);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.05), browM);
    brow.position.set(s * 0.16, 0.69, 0.52);
    brow.rotation.z = opts.pose === "freeze" ? s * 0.25 : -s * 0.36;
    headG.add(brow);

    // Sculpted ears
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 8), furMat);
    ear.position.set(s * 0.28, 0.72, 0.16);
    ear.rotation.z = -s * 0.85;
    headG.add(ear);

    // Branching ivory antlers
    const mainAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.042, 0.78, 8), antlerMat);
    mainAnt.position.set(s * 0.22, 1.02, 0.16);
    mainAnt.rotation.z = -s * 0.42;
    mainAnt.rotation.x = -0.18;
    mainAnt.castShadow = true;
    headG.add(mainAnt);

    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.36, 8), antlerMat);
    tine1.position.set(s * 0.34, 1.12, 0.26);
    tine1.rotation.z = -s * 0.15;
    tine1.rotation.x = 0.55;
    headG.add(tine1);

    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.34, 8), antlerMat);
    tine2.position.set(s * 0.42, 1.24, 0.10);
    tine2.rotation.z = -s * 0.85;
    headG.add(tine2);
  }

  // 4 Dynamic Legs + Hooves
  const legAngles: Record<ReindeerOpts["pose"], [number, number, number, number]> = {
    charge: [-0.65, 0.55, 0.62, -0.52],
    hover: [-0.35, -0.55, 0.28, 0.45],
    freeze: [0.08, -0.08, -0.05, 0.05],
    rage: [-0.52, 0.18, 0.15, -0.15],
    lunge: [-0.72, -0.48, 0.58, 0.42],
  };
  const angs = legAngles[opts.pose];
  const legCoords: Array<[number, number, number]> = [
    [-0.22, 0.42, angs[0]],
    [0.22, 0.42, angs[1]],
    [-0.22, -0.42, angs[2]],
    [0.22, -0.42, angs[3]],
  ];
  for (const [lx, lz, rx] of legCoords) {
    const legG = new THREE.Group();
    legG.position.set(lx, 0.98, lz);
    legG.rotation.x = rx;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.94, 10), furMat);
    leg.position.y = -0.45;
    leg.castShadow = true;
    legG.add(leg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.14, 10), hoofMat);
    hoof.position.y = -0.94;
    legG.add(hoof);
    g.add(legG);
  }

  // Tail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bellyMat);
  tail.position.set(0, 1.32, -0.68);
  g.add(tail);

  return g;
}

export function buildGiftBox(): THREE.Group {
  const g = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: "#c91c2b", roughness: 0.36, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#f7cf4d", roughness: 0.22, metalness: 0.85 });

  // Open-top festive gift box so character can pop out of it!
  const wallT = 0.08;
  const S = 1.05;
  const H = 0.95;
  const sides: Array<[number, number, number, number, number, number]> = [
    [0, H / 2, S / 2, S, H, wallT],
    [0, H / 2, -S / 2, S, H, wallT],
    [S / 2, H / 2, 0, wallT, H, S],
    [-S / 2, H / 2, 0, wallT, H, S],
  ];
  for (const [x, y, z, w, h, d] of sides) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  // Metallic gold ribbons wrapping the box
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, H + 0.02, S + 0.06), goldMat);
  rib1.position.y = H / 2;
  g.add(rib1);
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(S + 0.06, H + 0.02, 0.18), goldMat);
  rib2.position.y = H / 2;
  g.add(rib2);

  // Tilted lid resting beside/behind the box
  const lid = new THREE.Mesh(new THREE.BoxGeometry(S + 0.1, 0.14, S + 0.1), boxMat);
  lid.position.set(0.68, 0.52, -0.15);
  lid.rotation.z = -1.15;
  lid.castShadow = true;
  g.add(lid);
  const bow1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 16), goldMat);
  bow1.position.set(0.84, 0.62, -0.15);
  g.add(bow1);

  return g;
}

export function buildBrassBell(): THREE.Group {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: "#ffd24d", roughness: 0.18, metalness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#4a2314", roughness: 0.65 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 0.22, 10), woodMat);
  handle.position.y = 0.22;
  g.add(handle);
  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 16), goldMat);
  dome.position.y = 0.06;
  g.add(dome);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 10, 20), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.05;
  g.add(rim);
  return g;
}

export function buildCarrot(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.ConeGeometry(0.065, 0.36, 10),
    new THREE.MeshStandardMaterial({ color: "#f26b1d", roughness: 0.55 }),
  );
  body.rotation.x = Math.PI;
  g.add(body);
  const leaf = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.14, 7),
    new THREE.MeshStandardMaterial({ color: "#2d8a3e", roughness: 0.7 }),
  );
  leaf.position.y = 0.22;
  g.add(leaf);
  return g;
}

export function buildSantaSleigh(): THREE.Group {
  const g = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: "#b81422", roughness: 0.32, metalness: 0.15 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#ffd24d", roughness: 0.2, metalness: 0.9 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7 });

  // Sleigh hull & gold runners
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 1.3), redMat);
  g.add(hull);
  for (const sz of [-0.62, 0.62]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.08), goldMat);
    runner.position.set(0.1, -0.62, sz);
    g.add(runner);
  }
  // Santa silhouette in sleigh (iconic red coat + white trim + hat + toy sack)
  const santaBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.55, 10, 14), redMat);
  santaBody.position.set(0.15, 0.75, 0);
  g.add(santaBody);
  const santaHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 14, 14),
    new THREE.MeshStandardMaterial({ color: "#f2cdb0", roughness: 0.6 }),
  );
  santaHead.position.set(0.15, 1.38, 0);
  g.add(santaHead);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 10), whiteMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0.32, 1.18, 0);
  g.add(beard);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.45, 10), redMat);
  hat.position.set(0.1, 1.74, 0);
  hat.rotation.z = 0.25;
  g.add(hat);
  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 12, 12),
    new THREE.MeshStandardMaterial({ color: "#7a4e2b", roughness: 0.85 }),
  );
  sack.position.set(-0.65, 0.75, 0);
  g.add(sack);

  // Golden magic dust glow under sleigh
  const magicTex = makeGlowSpriteTex("rgba(255,246,195,1)", "rgba(255,200,75,0.45)");
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: magicTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(7.5, 4.5, 1);
  g.add(glow);

  return g;
}
