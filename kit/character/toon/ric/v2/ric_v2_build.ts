// Isolated R&D: Upgraded Ric v2 Character Builder (buildToonRicV2)
// Drop-in compatible with ToonPose / ToonStyle + optional NoCodeHack presets (dew, pip, ren).
// Zero modifications to production kit/ files.
import * as THREE from "three";
import type { Pose3, V3 } from "../../../skeleton";
import { contactShadow, buildHat, mat2 } from "../../look2";
import { V5, V5_ENV_LIGHTING, type V5Lighting, type V5StyleInput } from "../../look5";
import {
  RIC_PRESETS,
  getDewCurlGeoV2,
  getPipBeanieGeosV2,
  getRenBangGeoV2,
  getSideLocksGeoV2,
  getSkullV2,
  getSweptHairGeoV2,
  getTorsoV2,
  ricJointV2,
  stitchHemV2,
  type RicPresetName,
  type SolvedLimbV2,
} from "./ric_v2_model";
import {
  getCalligraphicOutlineV2,
  makeRicV2CelMat,
  makeStickLimbMatV2,
} from "./ric_v2_shader";
import { getFaceTexV2 } from "./ric_v2_face";
import { buildSantaBeardV2, buildSantaHatV2 } from "./ric_v2_beard";
import type { RicPoseV2 } from "./ric_v2_motion";

export interface RicOutfitSpec {
  style: "winter_parka" | "winter_sweater" | "winter_duffle" | "santa_coat";
  main: string;
  deep: string;
  trim: string;
  scarf?: string;
  accent?: string;
}

export interface RicWinterCap {
  style?: "beanie" | "santa_hat";
  color: string;
  cuffColor?: string;
  pomColor?: string;
}

export type RicV2Style = V5StyleInput & {
  preset?: RicPresetName;
  headRatio?: number;
  sleeveColor?: string;
  cuffColor?: string;
  beanieColor?: string;
  outfitSpec?: RicOutfitSpec;
  winterCap?: RicWinterCap;
  santaBeard?: boolean;
};

export interface RicV2Metrics {
  hips: THREE.Vector3;
  headCenter: THREE.Vector3;
  shR: THREE.Vector3;
  shL: THREE.Vector3;
  hpR: THREE.Vector3;
  hpL: THREE.Vector3;
  armR: SolvedLimbV2;
  armL: SolvedLimbV2;
  legR: SolvedLimbV2;
  legL: SolvedLimbV2;
  heelR: THREE.Vector3;
  toeR: THREE.Vector3;
  heelL: THREE.Vector3;
  toeL: THREE.Vector3;
  sitting: boolean;
  seatH?: number;
}

const Y = new THREE.Vector3(0, 1, 0);
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const G = {
  sphere: new THREE.SphereGeometry(1, 24, 18),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14, 1),
  cone: new THREE.ConeGeometry(1, 1, 12),
};

const solidTexCache = new Map<string, THREE.CanvasTexture>();
function solidTex(hex: string): THREE.CanvasTexture {
  const cached = solidTexCache.get(hex);
  if (cached) return cached;
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!;
  g.fillStyle = hex;
  g.fillRect(0, 0, 16, 16);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  solidTexCache.set(hex, t);
  return t;
}

const headBaseCache = new Map<string, THREE.CanvasTexture>();
function headBaseTexV2(hasHat: boolean, skinColor: string): THREE.CanvasTexture {
  const k = `${hasHat ? "h" : "b"}_${skinColor}`;
  const cached = headBaseCache.get(k);
  if (cached) return cached;
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;

  // 1. Even, natural warm base tone
  g.fillStyle = skinColor;
  g.fillRect(0, 0, S, S);

  // 2. Soft anatomical tonal balance (warm mid-face, gentle golden-neutral forehead, subtle jaw warmth)
  const midWarm = g.createRadialGradient(S * 0.5, S * 0.56, S * 0.04, S * 0.5, S * 0.56, S * 0.42);
  midWarm.addColorStop(0, "rgba(232, 148, 118, 0.11)");
  midWarm.addColorStop(0.65, "rgba(222, 142, 112, 0.04)");
  midWarm.addColorStop(1, "rgba(222, 142, 112, 0)");
  g.fillStyle = midWarm;
  g.fillRect(0, 0, S, S);

  const foreTone = g.createLinearGradient(0, S * 0.08, 0, S * 0.42);
  foreTone.addColorStop(0, "rgba(176, 136, 108, 0.09)");
  foreTone.addColorStop(1, "rgba(176, 136, 108, 0)");
  g.fillStyle = foreTone;
  g.fillRect(0, 0, S, S);

  const jawTone = g.createLinearGradient(0, S * 0.72, 0, S);
  jawTone.addColorStop(0, "rgba(165, 118, 96, 0)");
  jawTone.addColorStop(1, "rgba(150, 104, 86, 0.14)");
  g.fillStyle = jawTone;
  g.fillRect(0, 0, S, S);

  // 3. Fine organic skin micro-texture (deterministic subtle pore/grain noise — avoids plastic smoothing)
  const img = g.getImageData(0, 0, S, S);
  const d = img.data;
  let seed = 133791;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n1 = ((seed >>> 16) & 255) / 255 - 0.5;
    const delta = n1 * 7.5;
    d[i] = Math.max(0, Math.min(255, d[i] + delta * 1.05));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + delta * 0.92));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + delta * 0.85));
  }
  g.putImageData(img, 0, 0);

  if (hasHat) {
    const hatAO = g.createLinearGradient(0, S * 0.12, 0, S * 0.40);
    hatAO.addColorStop(0, "rgba(96, 72, 68, 0.24)");
    hatAO.addColorStop(1, "rgba(96, 72, 68, 0)");
    g.fillStyle = hatAO;
    g.fillRect(0, 0, S, S * 0.42);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  headBaseCache.set(k, t);
  return t;
}

const hairTexCache = new Map<string, THREE.CanvasTexture>();
function getHairTexV2(hex: string): THREE.CanvasTexture {
  const cached = hairTexCache.get(hex);
  if (cached) return cached;
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;

  const base = new THREE.Color(hex);
  const dark = base.clone().multiplyScalar(0.68);
  const light = base.clone().lerp(new THREE.Color("#ffffff"), 0.22);

  const bg = g.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, `#${light.getHexString()}`);
  bg.addColorStop(0.55, `#${base.getHexString()}`);
  bg.addColorStop(1, `#${dark.getHexString()}`);
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);

  for (let x = 0; x < S; x += 6) {
    const wave = Math.sin(x * 0.17) * 0.5 + 0.5;
    g.strokeStyle =
      wave > 0.5
        ? `rgba(255,255,255,${0.045 + wave * 0.055})`
        : `rgba(12,6,22,${0.12 + (1 - wave) * 0.10})`;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + 4, S * 0.35, x - 4, S * 0.7, x, S);
    g.stroke();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 4;
  hairTexCache.set(hex, t);
  return t;
}

const beanieTexCache = new Map<string, THREE.CanvasTexture>();
function getBeanieTexV2(hex: string, ribCount: number, grooveDark = 0.56): THREE.CanvasTexture {
  const k = `${hex}_${ribCount}_${grooveDark}`;
  const cached = beanieTexCache.get(k);
  if (cached) return cached;
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;

  const base = new THREE.Color(hex);
  const groove = base.clone().multiplyScalar(grooveDark);
  const hi = base.clone().lerp(new THREE.Color("#ffffff"), 0.16);

  g.fillStyle = `#${base.getHexString()}`;
  g.fillRect(0, 0, S, S);

  const step = S / ribCount;
  for (let i = 0; i < ribCount; i++) {
    const x = i * step;
    const rg = g.createLinearGradient(x, 0, x + step, 0);
    rg.addColorStop(0, `#${groove.getHexString()}`);
    rg.addColorStop(0.22, `#${base.getHexString()}`);
    rg.addColorStop(0.55, `#${hi.getHexString()}`);
    rg.addColorStop(0.84, `#${base.getHexString()}`);
    rg.addColorStop(1, `#${groove.getHexString()}`);
    g.fillStyle = rg;
    g.fillRect(x, 0, step + 0.5, S);

    g.fillStyle = "rgba(38, 16, 12, 0.34)";
    g.fillRect(x, 0, 2.2, S);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  beanieTexCache.set(k, t);
  return t;
}

const OUTFIT_COLORS: Record<string, { main: string; deep: string; trim: string; accent: string; cuff: string }> = {
  jacket: { main: "#1b3a7a", deep: "#0f224d", trim: "#f5c542", accent: "#fbf9f4", cuff: "#f5c542" },
  hoodie: { main: "#185bb5", deep: "#0e3978", trim: "#c96d1e", accent: "#fbf9f4", cuff: "#f8eed8" },
  pinshirt: { main: "#631fa0", deep: "#360d5e", trim: "#f7d154", accent: "#fbf9f4", cuff: "#f7d154" },
  prisoner: { main: "#E67424", deep: "#B85212", trim: "#F4A154", accent: "#F5F5F2", cuff: "#f5f5f2" },
  shirt: { main: "#F1F0EA", deep: "#D4D1C6", trim: "#C2272D", accent: "#FFFFFF", cuff: "#ffffff" },
  sweater: { main: "#2F9A98", deep: "#1E6E6C", trim: "#F1C232", accent: "#2A8A88", cuff: "#f1c232" },
  dress: { main: "#8A68C2", deep: "#5B3E94", trim: "#E9B935", accent: "#FBFAF5", cuff: "#e9b935" },
  explorer: { main: "#B88A55", deep: "#876036", trim: "#6F7448", accent: "#4E3620", cuff: "#e8d5b7" },
  engineer: { main: "#2B3F66", deep: "#1A2845", trim: "#F07A1E", accent: "#E8E6B0", cuff: "#f07a1e" },
  historical: { main: "#7c4a28", deep: "#4a2813", trim: "#e2b64a", accent: "#9a2a26", cuff: "#d9a845" },
  vampire: { main: "#1d1924", deep: "#0d0b12", trim: "#d8ab44", accent: "#6e1624", cuff: "#d8ab44" },
};

function drawGoldButton(g: CanvasRenderingContext2D, x: number, y: number, r: number, ink: string) {
  const bg = g.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.12, x, y, r);
  bg.addColorStop(0, "#fff7c2");
  bg.addColorStop(0.45, "#ffd54f");
  bg.addColorStop(1, "#b87c0e");
  g.fillStyle = bg;
  g.strokeStyle = ink;
  g.lineWidth = Math.max(4, r * 0.28);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

function drawRuffledCravat(g: CanvasRenderingContext2D, cx: number, ink: string) {
  g.save();
  const layers = [
    { y0: 0, y1: 235, w: 96, fill: "#ece8f2" },
    { y0: 0, y1: 180, w: 112, fill: "#f7f5fa" },
    { y0: 0, y1: 122, w: 128, fill: "#ffffff" },
  ];
  for (const ly of layers) {
    g.fillStyle = ly.fill;
    g.strokeStyle = ink;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(cx - ly.w, ly.y0);
    g.lineTo(cx + ly.w, ly.y0);
    g.lineTo(cx + ly.w * 0.82, ly.y1 - 24);
    g.quadraticCurveTo(cx + ly.w * 0.35, ly.y1 + 10, cx, ly.y1 - 8);
    g.quadraticCurveTo(cx - ly.w * 0.35, ly.y1 + 10, cx - ly.w * 0.82, ly.y1 - 24);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.strokeStyle = "rgba(96, 84, 128, 0.38)";
  g.lineWidth = 4;
  for (const dx of [-58, -28, 0, 28, 58]) {
    g.beginPath();
    g.moveTo(cx + dx, 8);
    g.lineTo(cx + dx * 0.85, 110);
    g.stroke();
  }
  g.restore();
}

function drawRoyalCoatDetails(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  vestHex: string,
  goldHex: string,
  ink: string,
  withBelt: boolean,
) {
  const cx = 512;

  for (const fx of [180, 290, 734, 844, 1280, 1536, 1790]) {
    const fg = g.createLinearGradient(fx - 38, 0, fx + 38, 0);
    fg.addColorStop(0, "rgba(10, 4, 24, 0)");
    fg.addColorStop(0.5, "rgba(10, 4, 24, 0.22)");
    fg.addColorStop(1, "rgba(10, 4, 24, 0)");
    g.fillStyle = fg;
    g.fillRect(fx - 38, 90, 76, 820);
  }

  g.fillStyle = vestHex;
  g.fillRect(cx - 108, 0, 216, 895);

  for (const lx of [cx - 116, cx + 88]) {
    g.fillStyle = ink;
    g.fillRect(lx - 5, 0, 38, 900);
    const tg = g.createLinearGradient(lx, 0, lx + 28, 0);
    tg.addColorStop(0, "#c88d14");
    tg.addColorStop(0.45, goldHex);
    tg.addColorStop(0.75, "#fff1a8");
    tg.addColorStop(1, "#c88d14");
    g.fillStyle = tg;
    g.fillRect(lx, 0, 28, 900);
  }

  const frogRows = [255, 400, 545, 690];
  for (let i = 0; i < frogRows.length; i++) {
    const y = frogRows[i];
    const barW = 92 + (i % 2) * 14;
    g.fillStyle = ink;
    g.fillRect(cx - 116 - barW - 4, y - 13, barW + 8, 26);
    g.fillStyle = goldHex;
    g.fillRect(cx - 116 - barW, y - 9, barW, 18);
    drawGoldButton(g, cx - 116 - barW - 8, y, 22, ink);

    g.fillStyle = ink;
    g.fillRect(cx + 112, y - 13, barW + 8, 26);
    g.fillStyle = goldHex;
    g.fillRect(cx + 116, y - 9, barW, 18);
    drawGoldButton(g, cx + 116 + barW + 8, y, 22, ink);
  }

  for (const by of [315, 455, 595, 735]) {
    drawGoldButton(g, cx, by, 19, ink);
  }

  g.save();
  g.strokeStyle = ink;
  g.lineWidth = 22;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(cx - 210, 585);
  g.quadraticCurveTo(cx - 105, 695, cx - 22, 608);
  g.stroke();
  g.strokeStyle = goldHex;
  g.lineWidth = 13;
  g.stroke();
  g.restore();

  drawRuffledCravat(g, cx, ink);

  // Back-side tailored seam & gold waist clasp detail (visible on turnaround)
  const bx = 1536;
  g.strokeStyle = "rgba(15, 8, 30, 0.42)";
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(bx, 60);
  g.lineTo(bx, 880);
  g.stroke();
  g.fillStyle = ink;
  g.fillRect(bx - 110, 588, 220, 34);
  g.fillStyle = goldHex;
  g.fillRect(bx - 104, 594, 208, 22);
  drawGoldButton(g, bx - 96, 605, 20, ink);
  drawGoldButton(g, bx + 96, 605, 20, ink);

  if (withBelt) {
    g.fillStyle = ink;
    g.fillRect(0, 748, W, 86);
    const blt = g.createLinearGradient(0, 754, 0, 828);
    blt.addColorStop(0, "#2f2238");
    blt.addColorStop(0.5, "#1d1524");
    blt.addColorStop(1, "#120d17");
    g.fillStyle = blt;
    g.fillRect(0, 756, W, 70);

    g.fillStyle = ink;
    g.fillRect(cx - 58, 742, 116, 98);
    g.fillStyle = goldHex;
    g.fillRect(cx - 50, 750, 100, 82);
    g.fillStyle = "#1d1524";
    g.fillRect(cx - 28, 770, 56, 42);
    g.fillStyle = "#fff3b0";
    g.fillRect(cx - 46, 754, 92, 8);
  }

  g.fillStyle = ink;
  g.fillRect(0, 882, W, 38);
  g.fillStyle = goldHex;
  g.fillRect(0, 890, W, 22);
  void H;
}

function drawScarfWrap(g: CanvasRenderingContext2D, W: number, scarfHex: string, stripeHex: string, ink: string) {
  const cx = 512;
  g.fillStyle = ink;
  g.fillRect(0, 0, W, 152);
  g.fillStyle = scarfHex;
  g.fillRect(0, 8, W, 134);
  g.fillStyle = stripeHex;
  g.fillRect(0, 44, W, 20);
  g.fillRect(0, 88, W, 20);
  const tx = cx + 68;
  g.fillStyle = ink;
  g.fillRect(tx - 8, 120, 128, 340);
  g.fillStyle = scarfHex;
  g.fillRect(tx, 124, 112, 326);
  g.fillStyle = stripeHex;
  g.fillRect(tx, 340, 112, 24);
  g.fillRect(tx, 390, 112, 24);
  g.strokeStyle = ink;
  g.lineWidth = 7;
  for (let fx = tx + 12; fx < tx + 106; fx += 20) {
    g.beginPath();
    g.moveTo(fx, 446);
    g.lineTo(fx, 488);
    g.stroke();
  }
}

const outfitTexCache = new Map<string, THREE.CanvasTexture>();
function getOutfitTexV2(outfit: string, spec?: RicOutfitSpec): THREE.CanvasTexture {
  const key = spec ? JSON.stringify(spec) : outfit;
  const cached = outfitTexCache.get(key);
  if (cached) return cached;

  const W = 2048;
  const H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const ink = "#24142e";
  const pal = spec
    ? { main: spec.main, deep: spec.deep, trim: spec.trim, accent: spec.accent ?? "#fbf9f4", cuff: spec.trim }
    : (OUTFIT_COLORS[outfit] ?? OUTFIT_COLORS.jacket);

  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, pal.main);
  grad.addColorStop(0.75, pal.main);
  grad.addColorStop(1, pal.deep);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  if (spec?.style === "winter_parka") {
    const cx = 512;
    for (const by of [240, 410, 580, 750]) {
      const bg = g.createLinearGradient(0, by - 22, 0, by + 22);
      bg.addColorStop(0, "rgba(0,0,0,0)");
      bg.addColorStop(0.5, "rgba(10,16,32,0.32)");
      bg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = bg;
      g.fillRect(0, by - 22, W, 44);
      g.strokeStyle = ink;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, by);
      g.lineTo(W, by);
      g.stroke();
    }
    g.fillStyle = ink;
    g.fillRect(cx - 26, 120, 52, 790);
    g.fillStyle = pal.trim;
    g.fillRect(cx - 18, 120, 36, 790);
    g.fillStyle = ink;
    g.fillRect(cx - 4, 120, 8, 790);
    for (const px of [cx - 255, cx + 115]) {
      g.fillStyle = pal.deep;
      g.strokeStyle = ink;
      g.lineWidth = 9;
      g.beginPath();
      g.roundRect(px, 595, 140, 140, 22);
      g.fill();
      g.stroke();
      g.fillStyle = pal.trim;
      g.fillRect(px + 12, 608, 116, 18);
    }
    g.fillStyle = ink;
    g.fillRect(0, 868, W, 56);
    g.fillStyle = pal.accent;
    g.fillRect(0, 876, W, 42);
    if (spec.scarf) drawScarfWrap(g, W, spec.scarf, pal.accent, ink);
  } else if (spec?.style === "winter_sweater") {
    g.fillStyle = ink;
    g.fillRect(0, 230, W, 240);
    g.fillStyle = pal.deep;
    g.fillRect(0, 240, W, 220);
    g.fillStyle = pal.accent;
    g.fillRect(0, 256, W, 22);
    g.fillRect(0, 422, W, 22);
    for (let x = 64; x < W; x += 128) {
      g.fillStyle = pal.trim;
      g.beginPath();
      g.moveTo(x, 294);
      g.lineTo(x + 42, 350);
      g.lineTo(x, 406);
      g.lineTo(x - 42, 350);
      g.closePath();
      g.fill();
      g.fillStyle = pal.accent;
      g.beginPath();
      g.arc(x, 350, 14, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = ink;
    g.fillRect(0, 810, W, 110);
    g.fillStyle = pal.deep;
    g.fillRect(0, 818, W, 94);
    g.strokeStyle = "rgba(255,255,255,0.22)";
    g.lineWidth = 6;
    for (let x = 24; x < W; x += 32) {
      g.beginPath();
      g.moveTo(x, 822);
      g.lineTo(x, 908);
      g.stroke();
    }
    if (spec.scarf) drawScarfWrap(g, W, spec.scarf, pal.trim, ink);
  } else if (spec?.style === "winter_duffle") {
    const cx = 512;
    for (const fx of [220, 804, 1340, 1732]) {
      const fg = g.createLinearGradient(fx - 34, 0, fx + 34, 0);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.5, "rgba(15,8,24,0.25)");
      fg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = fg;
      g.fillRect(fx - 34, 100, 68, 790);
    }
    g.strokeStyle = ink;
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(cx, 120);
    g.lineTo(cx, 910);
    g.stroke();
    for (const ty of [295, 455, 615]) {
      g.strokeStyle = ink;
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(cx - 110, ty);
      g.lineTo(cx + 110, ty);
      g.stroke();
      g.strokeStyle = pal.accent;
      g.lineWidth = 7;
      g.stroke();
      g.fillStyle = "#7d4b24";
      g.strokeStyle = ink;
      g.lineWidth = 7;
      g.beginPath();
      g.roundRect(cx - 56, ty - 22, 112, 44, 18);
      g.fill();
      g.stroke();
    }
    g.fillStyle = ink;
    g.fillRect(0, 868, W, 56);
    g.fillStyle = pal.accent;
    g.fillRect(0, 876, W, 42);
    if (spec.scarf) drawScarfWrap(g, W, spec.scarf, pal.trim, ink);
  } else if (spec?.style === "santa_coat") {
    const cx = 512;
    g.fillStyle = ink;
    g.fillRect(cx - 72, 0, 144, 910);
    g.fillStyle = "#ffffff";
    g.fillRect(cx - 62, 0, 124, 910);
    g.fillStyle = ink;
    g.fillRect(0, 0, W, 118);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, 106);
    g.fillStyle = ink;
    g.fillRect(0, 825, W, 105);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 835, W, 92);
    g.fillStyle = ink;
    g.fillRect(0, 620, W, 126);
    g.fillStyle = "#1d1822";
    g.fillRect(0, 632, W, 102);
    g.fillStyle = ink;
    g.fillRect(cx - 88, 608, 176, 150);
    g.fillStyle = "#ffd23f";
    g.fillRect(cx - 76, 620, 152, 126);
    g.fillStyle = "#1d1822";
    g.fillRect(cx - 42, 650, 84, 66);
    g.fillStyle = "#fff5b8";
    g.fillRect(cx - 68, 628, 136, 12);
    for (const by of [250, 415]) drawGoldButton(g, cx, by, 24, ink);
  } else if (outfit === "jacket") {
    drawRoyalCoatDetails(g, W, H, "#0d1e45", pal.trim, ink, true);
  } else if (outfit === "hoodie") {
    const cx = 512;

    for (const fx of [220, 804, 1340, 1732]) {
      const fg = g.createLinearGradient(fx - 34, 0, fx + 34, 0);
      fg.addColorStop(0, "rgba(8, 22, 54, 0)");
      fg.addColorStop(0.5, "rgba(8, 22, 54, 0.24)");
      fg.addColorStop(1, "rgba(8, 22, 54, 0)");
      g.fillStyle = fg;
      g.fillRect(fx - 34, 60, 68, 840);
    }

    g.fillStyle = "#ffffff";
    g.strokeStyle = ink;
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(cx - 118, 0);
    g.lineTo(cx + 118, 0);
    g.lineTo(cx + 68, 420);
    g.lineTo(cx - 68, 420);
    g.closePath();
    g.fill();
    g.stroke();

    g.fillStyle = "#d6281c";
    g.strokeStyle = ink;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(cx - 135, 0);
    g.lineTo(cx + 135, 0);
    g.lineTo(cx + 108, 78);
    g.quadraticCurveTo(cx, 118, cx - 108, 78);
    g.closePath();
    g.fill();
    g.stroke();

    for (const sx of [cx - 182, cx + 126]) {
      g.fillStyle = ink;
      g.fillRect(sx - 6, 0, 68, 445);
      const sg = g.createLinearGradient(sx, 0, sx + 56, 0);
      sg.addColorStop(0, "#9c4e12");
      sg.addColorStop(0.45, "#d47624");
      sg.addColorStop(1, "#8f420d");
      g.fillStyle = sg;
      g.fillRect(sx, 0, 56, 445);

      g.save();
      g.strokeStyle = "#f8eed8";
      g.lineWidth = 5;
      g.setLineDash([18, 12]);
      g.beginPath();
      g.moveTo(sx + 28, 18);
      g.lineTo(sx + 28, 395);
      g.stroke();
      g.restore();

      g.fillStyle = ink;
      g.fillRect(sx - 10, 382, 76, 56);
      g.fillStyle = "#f5c542";
      g.fillRect(sx - 3, 389, 62, 42);
      g.fillStyle = "#fff4b8";
      g.fillRect(sx + 2, 394, 52, 8);
    }

    g.fillStyle = ink;
    g.fillRect(1024, 412, 1024, 64);
    g.fillStyle = "#b85e18";
    g.fillRect(1024, 420, 1024, 48);

    const apX = 240;
    const apW = 544;
    const apY = 420;
    const apH = 510;
    g.fillStyle = ink;
    g.fillRect(apX - 8, apY - 8, apW + 16, apH + 16);

    const apGrad = g.createLinearGradient(apX, apY, apX + apW, apY + apH);
    apGrad.addColorStop(0, "#e28932");
    apGrad.addColorStop(0.45, "#c86c1d");
    apGrad.addColorStop(1, "#853e0c");
    g.fillStyle = apGrad;
    g.fillRect(apX, apY, apW, apH);

    g.save();
    g.strokeStyle = "#f8eed8";
    g.lineWidth = 5;
    g.setLineDash([20, 14]);
    g.strokeRect(apX + 20, apY + 20, apW - 40, apH - 46);
    g.restore();

    g.strokeStyle = ink;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(apX + 46, apY + 95);
    g.lineTo(apX + 190, apY + 95);
    g.stroke();

    for (const by of [515, 625, 735]) {
      const bg = g.createRadialGradient(cx - 8, by - 8, 4, cx, by, 26);
      bg.addColorStop(0, "#78513c");
      bg.addColorStop(0.55, "#462a1d");
      bg.addColorStop(1, "#24140e");
      g.fillStyle = bg;
      g.strokeStyle = ink;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(cx, by, 26, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  } else if (outfit === "pinshirt") {
    drawRoyalCoatDetails(g, W, H, "#3a1163", pal.trim, ink, false);
  } else if (outfit === "historical") {
    // 1890s Victorian double-breasted travelling coat + brass buttons + leather belt + crimson wool scarf
    const cx = 512;
    for (const fx of [185, 305, 720, 840, 1290, 1536, 1785]) {
      const fg = g.createLinearGradient(fx - 34, 0, fx + 34, 0);
      fg.addColorStop(0, "rgba(18, 8, 4, 0)");
      fg.addColorStop(0.5, "rgba(18, 8, 4, 0.24)");
      fg.addColorStop(1, "rgba(18, 8, 4, 0)");
      g.fillStyle = fg;
      g.fillRect(fx - 34, 110, 68, 800);
    }
    g.fillStyle = "#4d2c19";
    g.strokeStyle = ink;
    g.lineWidth = 9;
    g.beginPath();
    g.roundRect(cx - 122, 95, 244, 650, 18);
    g.fill();
    g.stroke();
    g.strokeStyle = ink;
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(cx, 120);
    g.lineTo(cx, 745);
    g.stroke();
    for (let i = 0; i < 5; i++) {
      const by = 225 + i * 112;
      drawGoldButton(g, cx - 76, by, 21, ink);
      drawGoldButton(g, cx + 76, by, 21, ink);
    }
    g.fillStyle = ink;
    g.fillRect(0, 718, W, 92);
    const blt = g.createLinearGradient(0, 726, 0, 802);
    blt.addColorStop(0, "#3a2518");
    blt.addColorStop(0.5, "#24160e");
    blt.addColorStop(1, "#170d08");
    g.fillStyle = blt;
    g.fillRect(0, 726, W, 76);
    g.fillStyle = ink;
    g.fillRect(cx - 60, 710, 120, 108);
    g.fillStyle = pal.trim;
    g.fillRect(cx - 52, 718, 104, 92);
    g.fillStyle = "#24160e";
    g.fillRect(cx - 28, 740, 56, 48);
    g.fillStyle = "#fff4b8";
    g.fillRect(cx - 46, 724, 92, 9);
    const bx = 1536;
    g.strokeStyle = "rgba(20, 10, 6, 0.42)";
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(bx, 120);
    g.lineTo(bx, 890);
    g.stroke();
    drawGoldButton(g, bx - 95, 764, 19, ink);
    drawGoldButton(g, bx + 95, 764, 19, ink);
    drawScarfWrap(g, W, "#9a2a26", "#d6a34a", ink);
  } else if (outfit === "vampire") {
    // 1897 Count Dracula obsidian tailcoat, burgundy velvet waistcoat, gold lapels, white ruffled cravat & ruby brooch
    const cx = 512;
    for (const fx of [180, 295, 730, 845, 1280, 1536, 1790]) {
      const fg = g.createLinearGradient(fx - 36, 0, fx + 36, 0);
      fg.addColorStop(0, "rgba(0, 0, 0, 0)");
      fg.addColorStop(0.5, "rgba(0, 0, 0, 0.34)");
      fg.addColorStop(1, "rgba(0, 0, 0, 0)");
      g.fillStyle = fg;
      g.fillRect(fx - 36, 60, 72, 850);
    }
    const wg = g.createLinearGradient(0, 110, 0, 820);
    wg.addColorStop(0, "#821a2a");
    wg.addColorStop(0.65, "#631220");
    wg.addColorStop(1, "#3d0912");
    g.fillStyle = wg;
    g.strokeStyle = ink;
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(cx - 142, 95);
    g.lineTo(cx + 142, 95);
    g.lineTo(cx + 114, 725);
    g.lineTo(cx, 815);
    g.lineTo(cx - 114, 725);
    g.closePath();
    g.fill();
    g.stroke();
    for (const side of [-1, 1]) {
      g.strokeStyle = ink;
      g.lineWidth = 28;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(cx + side * 140, 85);
      g.lineTo(cx + side * 184, 395);
      g.lineTo(cx + side * 150, 775);
      g.stroke();
      g.strokeStyle = pal.trim;
      g.lineWidth = 16;
      g.stroke();
      g.strokeStyle = "#fff1a8";
      g.lineWidth = 4;
      g.stroke();
    }
    for (const by of [355, 480, 605, 720]) {
      drawGoldButton(g, cx, by, 20, ink);
    }
    drawRuffledCravat(g, cx, ink);
    g.fillStyle = ink;
    g.beginPath();
    g.arc(cx, 96, 46, 0, Math.PI * 2);
    g.fill();
    const bGold = g.createRadialGradient(cx - 10, 84, 6, cx, 96, 38);
    bGold.addColorStop(0, "#fff5b8");
    bGold.addColorStop(0.55, "#e2b64a");
    bGold.addColorStop(1, "#9c6b10");
    g.fillStyle = bGold;
    g.beginPath();
    g.arc(cx, 96, 38, 0, Math.PI * 2);
    g.fill();
    const bGem = g.createRadialGradient(cx - 7, 87, 3, cx, 96, 24);
    bGem.addColorStop(0, "#ff4c58");
    bGem.addColorStop(0.5, "#c0141c");
    bGem.addColorStop(1, "#5e060c");
    g.fillStyle = bGem;
    g.beginPath();
    g.arc(cx, 96, 24, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath();
    g.arc(cx - 8, 86, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = ink;
    g.fillRect(0, 882, W, 38);
    g.fillStyle = pal.trim;
    g.fillRect(0, 890, W, 22);
  } else if (outfit === "prisoner") {
    g.fillStyle = pal.trim;
    for (let x = 32; x < W; x += 64) g.fillRect(x, 0, 14, H);
    g.fillStyle = pal.accent;
    g.beginPath();
    g.moveTo(410, 0);
    g.lineTo(614, 0);
    g.lineTo(512, 165);
    g.closePath();
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 14;
    g.stroke();
    g.fillStyle = "#3a281d";
    g.fillRect(0, 775, W, 92);
  } else {
    g.fillStyle = pal.trim;
    g.fillRect(0, 560, W, 92);
    g.fillStyle = "#262B40";
    g.fillRect(0, 775, W, 249);
  }

  if (!spec || spec.style !== "santa_coat") stitchHemV2(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  outfitTexCache.set(key, t);
  return t;
}

function resolveLightingV2(sty: RicV2Style): V5Lighting {
  if (sty.lighting) return sty.lighting;
  if (sty.env) return V5_ENV_LIGHTING[sty.env];
  const base = (sty.night ?? 0) > 0.5 ? V5_ENV_LIGHTING.moonlit : V5_ENV_LIGHTING.daylight;
  return sty.lightDir ? { ...base, dir: sty.lightDir } : base;
}

function addStickCurveV2(
  pts: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  parent: THREE.Object3D,
) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 16, radius, 12, false);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.userData.geo = true;
  parent.add(m);
  for (const p of [pts[0], pts[pts.length - 1]]) {
    const cap = new THREE.Mesh(G.sphere, mat);
    cap.position.copy(p);
    cap.scale.setScalar(radius);
    parent.add(cap);
  }
}

/**
 * Upgraded Ric v2 Character Builder.
 * Implements all 10 NoCodeHack character upgrades in Three.js while staying 100% compatible
 * with cartoon-shorts-kit Pose3 / ToonPose / ToonStyle.
 */
export function buildToonRicV2(pose: RicPoseV2, rawStyle: RicV2Style = {}): THREE.Group {
  const preset = rawStyle.preset ? RIC_PRESETS[rawStyle.preset] : undefined;
  const sty: RicV2Style = preset
    ? {
        outfit: preset.outfit,
        skinColor: preset.skinColor,
        hairColor: preset.hairColor,
        headRatio: preset.headRatio,
        sleeveColor: preset.sleeveColor,
        cuffColor: preset.cuffColor,
        beanieColor: preset.beanieColor,
        ...rawStyle,
      }
    : rawStyle;

  const root = new THREE.Group();
  const width = Math.max(0.86, Math.min(1.16, sty.width ?? 1));
  const headRatio = sty.headRatio ?? 1.05;
  const outfit = sty.outfit ?? "jacket";
  const outfitPal = sty.outfitSpec
    ? { cuff: sty.outfitSpec.trim }
    : (OUTFIT_COLORS[outfit] ?? OUTFIT_COLORS.jacket);
  const cuffColor = sty.cuffColor ?? outfitPal.cuff;
  const hairC = sty.hairColor ?? "#2d2040";
  const skinColor = sty.skinColor ?? sty.skin ?? "#f2cdb0";
  const light = resolveLightingV2(sty);
  const hasGlasses = !!sty.glasses || !!sty.gear?.includes("glasses");
  const hasHat = (!!sty.hat && sty.hat !== "none") || !!sty.winterCap || preset?.hairStyle === "beanie";

  const add = (
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    parent: THREE.Object3D = root,
    outlinePart?: "head" | "torso" | "hat" | "hair",
  ) => {
    const me = new THREE.Mesh(geo, m);
    me.castShadow = true;
    parent.add(me);
    if (outlinePart) {
      const o = new THREE.Mesh(geo, getCalligraphicOutlineV2(outlinePart));
      o.castShadow = false;
      me.add(o);
    }
    return me;
  };

  // --- 1. SKELETON & UPGRADED CLAMPED LIMB SOLVER ---
  const down = new THREE.Vector3(0, -V5.drop, 0);
  const hips = v3(pose.hips).add(down);
  const [ax, az] = pose.lean ?? [0, 0];
  const dir = new THREE.Vector3(
    Math.sin(ax),
    Math.cos(ax) * Math.cos(az),
    Math.sin(az) * Math.cos(ax),
  ).normalize();
  const g = pose.turn;
  const front = new THREE.Vector3(Math.sin(g), 0, Math.cos(g));
  const right = new THREE.Vector3(-Math.cos(g), 0, Math.sin(g));
  const along = (h: number) => hips.clone().addScaledVector(dir, h);

  const shoulder = along(0.872).addScaledVector(front, 0.034);
  const shR = shoulder.clone().addScaledVector(right, V5.shoulderX * width);
  const shL = shoulder.clone().addScaledVector(right, -V5.shoulderX * width);
  const hpR = along(0.08).addScaledVector(right, V5.hipX);
  const hpL = along(0.08).addScaledVector(right, -V5.hipX);

  const dn = new THREE.Vector3(0, -0.35, 0);
  const pER = pose.elbowPoleR
    ? v3(pose.elbowPoleR)
    : front.clone().multiplyScalar(-0.4).addScaledVector(right, 0.8).add(dn);
  const pEL = pose.elbowPoleL
    ? v3(pose.elbowPoleL)
    : front.clone().multiplyScalar(-0.4).addScaledVector(right, -0.8).add(dn);
  const pKR = pose.kneePoleR
    ? v3(pose.kneePoleR)
    : front.clone().addScaledVector(right, 0.22);
  const pKL = pose.kneePoleL
    ? v3(pose.kneePoleL)
    : front.clone().addScaledVector(right, -0.22);

  const hR = pose.handsWorld ? v3(pose.handR) : v3(pose.handR).add(down);
  const hL = pose.handsWorld ? v3(pose.handL) : v3(pose.handL).add(down);
  const aR = ricJointV2(shR, hR, pER, false, true);
  const aL = ricJointV2(shL, hL, pEL, false, true);

  const ank = (f: Pose3["footR"]) => v3(f.p).add(new THREE.Vector3(0, 0.007, 0));
  // Never clamp planted feet if within anatomical reach; clamp extreme leaps to prevent distortion
  const lR = ricJointV2(hpR, ank(pose.footR), pKR, true, !pose.contacts?.contactR);
  const lL = ricJointV2(hpL, ank(pose.footL), pKL, true, !pose.contacts?.contactL);

  // --- 2. TORSO WITH COLLAR RING, CLOTH MICRO-WEAVE & OPPOSING RIM ---
  const torsoQ = new THREE.Quaternion()
    .setFromUnitVectors(Y, dir)
    .multiply(new THREE.Quaternion().setFromAxisAngle(Y, g));
  const torsoMat = makeRicV2CelMat(getOutfitTexV2(outfit, sty.outfitSpec), light, {
    isHead: false,
    chinAO: true,
    isCloth: true,
    collarRing:
      !sty.outfitSpec?.scarf &&
      sty.outfitSpec?.style !== "santa_coat" &&
      outfit !== "historical" &&
      outfit !== "vampire",
  });
  const torso = add(getTorsoV2(), torsoMat, root, "torso");
  torso.scale.x = width;
  torso.position.copy(hips);
  torso.quaternion.copy(torsoQ);

  // 3D Dracula obsidian velvet cape lined in crimson with flaring high standing collar
  if (sty.vampire) {
    const outM = makeRicV2CelMat(solidTex("#15121a"), light, { isHead: false, isCloth: true });
    const inM = makeRicV2CelMat(solidTex("#b81620"), light, { isHead: false, isCloth: true });
    outM.side = THREE.DoubleSide;
    const flip = (geo: THREE.BufferGeometry) => {
      const f = geo.clone();
      const n = f.attributes.normal as THREE.BufferAttribute;
      for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
      f.scale(0.975, 1, 0.975);
      return f;
    };
    const capePts: THREE.Vector2[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      capePts.push(new THREE.Vector2(V5.torsoW * 1.14 + 0.44 * t + 0.08 * t * t, -1.96 * t));
    }
    const capeGeo = new THREE.LatheGeometry(capePts, 36, Math.PI * 0.46, Math.PI * 1.08);
    const capeIn = flip(capeGeo);
    for (const [geo, m] of [
      [capeGeo, outM],
      [capeIn, inM],
    ] as const) {
      const c = add(geo, m, root);
      c.userData.geo = true;
      c.position.copy(along(V5.torsoH * 0.90));
      c.quaternion.copy(torsoQ);
    }
    const colPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      colPts.push(new THREE.Vector2(0.32 + 0.38 * t, 0.64 * t));
    }
    const colGeo = new THREE.LatheGeometry(colPts, 28, Math.PI * 0.42, Math.PI * 1.16);
    const colIn = flip(colGeo);
    for (const [geo, m] of [
      [colGeo, outM],
      [colIn, inM],
    ] as const) {
      const c = add(geo, m, root);
      c.userData.geo = true;
      c.position.copy(along(V5.torsoH * 0.86));
      c.quaternion.copy(torsoQ);
      c.rotateX(-0.18);
    }
  }

  // --- 3. SHADED L/R STICK ARMS + FOREARM-ALIGNED MITTENS, THUMBS & MATCHING CUFFS ---
  const limbMatR = makeStickLimbMatV2("R", light);
  const limbMatL = makeStickLimbMatV2("L", light);
  const cuffMat = makeRicV2CelMat(solidTex(cuffColor), light, { isHead: false, isCloth: true });

  for (const [side, sh, a, grip, lMat] of [
    [1, shR, aR, pose.gripR, limbMatR],
    [-1, shL, aL, pose.gripL, limbMatL],
  ] as const) {
    addStickCurveV2([sh, a.joint, a.tip], 0.032, lMat, root);

    // Forearm-local orthonormal basis so thumb and cuff always align cleanly even overhead
    const axis = a.tip.clone().sub(a.joint);
    if (axis.lengthSq() < 1e-6) axis.set(0, -1, 0);
    else axis.normalize();
    const refUp = Math.abs(axis.dot(front)) < 0.9 ? front : Y;
    const fRight = new THREE.Vector3().crossVectors(refUp, axis).normalize();
    const fFwd = new THREE.Vector3().crossVectors(axis, fRight).normalize();

    // Wrist cuff matching outfit/sleeve color
    const cuff = add(G.sphere, cuffMat, root);
    cuff.position.copy(a.tip).addScaledVector(axis, -0.070);
    cuff.scale.set(0.070, 0.024, 0.070);
    cuff.quaternion.setFromUnitVectors(Y, axis);

    // Palm mitten (differentiated by fist / point / open)
    const palm = add(G.sphere, lMat, root);
    palm.position.copy(a.tip);
    palm.quaternion.setFromUnitVectors(Y, axis);
    if (grip === "open") {
      palm.scale.set(0.094, 0.088, 0.064);
    } else if (grip === "point") {
      palm.scale.set(0.078, 0.080, 0.076);
      const finger = addStickCurveV2(
        [a.tip, a.tip.clone().addScaledVector(axis, 0.13)],
        0.022,
        lMat,
        root,
      );
      void finger;
    } else {
      palm.scale.setScalar(0.083);
    }

    // Forearm-aligned thumb (points inward & slightly forward relative to forearm)
    const thumb = add(G.sphere, lMat, root);
    thumb.position
      .copy(a.tip)
      .addScaledVector(fRight, -side * 0.058)
      .addScaledVector(fFwd, 0.034)
      .addScaledVector(axis, -0.01);
    thumb.scale.setScalar(0.042);
  }

  // --- 4. SHADED L/R STICK LEGS + HEEL-TO-TOE FEET ---
  const footMetrics: { heelR: THREE.Vector3; toeR: THREE.Vector3; heelL: THREE.Vector3; toeL: THREE.Vector3 } = {
    heelR: new THREE.Vector3(),
    toeR: new THREE.Vector3(),
    heelL: new THREE.Vector3(),
    toeL: new THREE.Vector3(),
  };

  for (const [side, hp, l, foot, lMat] of [
    [1, hpR, lR, pose.footR, limbMatR],
    [-1, hpL, lL, pose.footL, limbMatL],
  ] as const) {
    const fw = new THREE.Vector3(Math.sin(foot.heading), 0, Math.cos(foot.heading));
    const lat = new THREE.Vector3(fw.z, 0, -fw.x);
    const toePitch = foot.toe ?? 0;
    const toe = l.tip
      .clone()
      .addScaledVector(fw, 0.205)
      .addScaledVector(lat, side === 1 ? -0.086 : 0.086)
      .add(new THREE.Vector3(0, 0.09 * toePitch, 0));

    addStickCurveV2([hp, l.joint, l.tip], 0.038, lMat, root);
    addStickCurveV2([l.tip, toe], 0.041, lMat, root);

    if (side === 1) {
      footMetrics.heelR.copy(l.tip);
      footMetrics.toeR.copy(toe);
    } else {
      footMetrics.heelL.copy(l.tip);
      footMetrics.toeL.copy(toe);
    }
  }

  // --- 5. PARAMETERIZED 47-RING HEAD + CALLIGRAPHIC OUTLINE + OPPOSING KICKER RIM ---
  const head = new THREE.Group();
  head.name = "ricHead";
  const hc = pose.head ?? {};
  head.position
    .copy(along(1.49))
    .addScaledVector(front, 0.082)
    .add(new THREE.Vector3(hc.dx ?? 0, hc.dy ?? 0, 0));
  head.rotation.set(0, 0, 0);
  head.rotateY(g + (hc.turn ?? 0));
  head.rotateX(-(pose.nod ?? 0));
  head.rotateZ(hc.tilt ?? 0);
  root.add(head);

  const flushK = Math.round((pose.face?.flush ?? 0) * 10) / 10;
  const finalSkin =
    flushK > 0
      ? "#" + new THREE.Color(skinColor).lerp(new THREE.Color("#e04a42"), 0.55 * flushK).getHexString()
      : skinColor;

  const skullMat = makeRicV2CelMat(headBaseTexV2(hasHat, finalSkin), light, {
    isHead: true,
    chinAO: false,
    isCloth: false,
  });
  add(getSkullV2(false, headRatio), skullMat, head, "head");

  const isVamp = !!(sty.vampire || sty.hair === "widow");
  const faceMat = new THREE.MeshBasicMaterial({
    map: getFaceTexV2(
      { ...pose.face, brow: pose.brow },
      {
        mustache: sty.mustache ?? "none",
        hairColor: hairC,
        glasses: hasGlasses,
        sweat: !!sty.sweat,
        intense: !!sty.intenseEyes,
        lashes: !!sty.lashes,
        vampire: isVamp,
        skinColor: finalSkin,
      },
    ),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
  faceMat.userData.own = true;
  const faceMesh = new THREE.Mesh(getSkullV2(true, headRatio), faceMat);
  head.add(faceMesh);

  // Swept-back pointed grey ears for Count Dracula
  if (isVamp) {
    const earMat = makeRicV2CelMat(solidTex("#aca6a1"), light, { isHead: true });
    const rxScale = headRatio / 1.05;
    for (const s of [-1, 1]) {
      const ear = add(G.cone, earMat, head, "head");
      ear.position.set(s * 0.56 * rxScale, -0.02, -0.03);
      ear.scale.set(0.085, 0.27, 0.055);
      ear.rotation.set(-0.28, 0, -s * 0.82);
    }
  }

  // --- 6. SCULPTED 3D HAIR & DYNAMIC WINTER CAPS / HEADGEAR ---
  const hairMat = makeRicV2CelMat(getHairTexV2(hairC), light, { isHead: false, isHair: true });
  const hairStyle = sty.winterCap
    ? (sty.winterCap.style ?? "beanie")
    : sty.hat === "bowler"
      ? "bowler"
      : sty.hair === "widow"
        ? "widow"
        : (preset?.hairStyle ?? (sty.hair === "bald" || sty.hair === "none" ? null : "swept"));

  if (hairStyle === "beanie") {
    const bColor = sty.winterCap?.color ?? sty.beanieColor ?? "#e03e12";
    const cColor = sty.winterCap?.cuffColor ?? "#f2dfba";
    const pColor = sty.winterCap?.pomColor ?? bColor;
    const beanieDomeMat = makeRicV2CelMat(
      getBeanieTexV2(bColor, 22, 0.56),
      light,
      { isHead: false, isCloth: false, isHat: true },
    );
    const beanieCuffMat = makeRicV2CelMat(
      getBeanieTexV2(cColor, 26, 0.72),
      light,
      { isHead: false, isCloth: false, isHat: true },
    );
    const beaniePomMat = makeRicV2CelMat(
      getBeanieTexV2(pColor, 16, 0.68),
      light,
      { isHead: false, isCloth: false, isHat: true },
    );
    const { dome, cuff } = getPipBeanieGeosV2();
    const dMesh = add(dome, beanieDomeMat, head, "hat");
    dMesh.scale.x = headRatio / 1.05;
    const cMesh = add(cuff, beanieCuffMat, head, "hat");
    cMesh.scale.x = headRatio / 1.05;
    const pom = add(G.sphere, beaniePomMat, head, "hat");
    pom.position.set(0, 0.655, -0.045);
    pom.scale.setScalar(0.122);
    const sideLocks = add(getSideLocksGeoV2(), hairMat, head, "hair");
    sideLocks.scale.x = headRatio / 1.05;
  } else if (hairStyle === "santa_hat") {
    head.add(
      buildSantaHatV2(
        headRatio,
        sty.winterCap?.color ?? "#c91820",
        sty.winterCap?.cuffColor ?? "#ffffff",
      ),
    );
    const sideLocks = add(getSideLocksGeoV2(), hairMat, head, "hair");
    sideLocks.scale.x = headRatio / 1.05;
  } else if (hairStyle === "bowler") {
    // Cel-shaded 1890s Victorian felt bowler hat with rolled brim, satin band & sculpted side hair locks
    const feltCol = sty.hatColor ?? "#4a3526";
    const feltMat = makeRicV2CelMat(solidTex(feltCol), light, { isHead: false, isCloth: true, isHat: true });
    const bandMat = makeRicV2CelMat(solidTex("#241612"), light, { isHead: false, isCloth: true, isHat: true });
    const rx = headRatio / 1.05;
    const crown = add(G.sphere, feltMat, head, "hat");
    crown.position.set(0, 0.42, -0.02);
    crown.scale.set(0.49 * rx, 0.32, 0.44);
    const brim = add(G.cyl, feltMat, head, "hat");
    brim.position.set(0, 0.29, -0.01);
    brim.scale.set(0.64 * rx, 0.048, 0.56);
    brim.rotation.x = -0.06;
    const band = add(G.cyl, bandMat, head);
    band.position.set(0, 0.34, -0.02);
    band.scale.set(0.495 * rx, 0.075, 0.445);
    // Smooth sculpted 1890s sideburns & back hair hugging the skull cleanly beneath the bowler brim
    for (const s of [-1, 1]) {
      const sb = add(G.sphere, hairMat, head, "hair");
      sb.position.set(s * 0.44 * rx, 0.12, -0.06);
      sb.scale.set(0.11 * rx, 0.18, 0.18);
      sb.rotation.z = s * 0.14;
    }
    const backHair = add(G.sphere, hairMat, head, "hair");
    backHair.position.set(0, 0.16, -0.22);
    backHair.scale.set(0.46 * rx, 0.28, 0.34);
  } else if (hairStyle === "widow") {
    // Sculpted slicked-back obsidian vampire hair with dramatic widow's peak forelock
    const rx = headRatio / 1.05;
    const cap = add(getSweptHairGeoV2(), hairMat, head, "hair");
    cap.scale.set(rx, 0.96, 1.02);
    cap.position.set(0, 0.02, -0.04);
    const peak = add(G.cone, hairMat, head, "hair");
    peak.position.set(0, 0.25, 0.35);
    peak.scale.set(0.18 * rx, 0.26, 0.075);
    peak.rotation.set(Math.PI - 0.52, 0, 0);
    for (const s of [-1, 1]) {
      const wing = add(G.sphere, hairMat, head, "hair");
      wing.position.set(s * 0.41 * rx, 0.21, -0.08);
      wing.scale.set(0.17 * rx, 0.22, 0.26);
    }
  } else if (hairStyle !== null) {
    // Sculpted swept hair cap hugging skull cleanly with natural crown volume
    const cap = add(getSweptHairGeoV2(), hairMat, head, "hair");
    cap.scale.x = headRatio / 1.05;

    if (hairStyle === "curl") {
      const q = add(getDewCurlGeoV2(), hairMat, head, "hair");
      q.scale.x = headRatio / 1.05;
    } else if (hairStyle === "bangs" || sty.hair === "swoop") {
      const b = add(getRenBangGeoV2(), hairMat, head, "hair");
      b.scale.x = headRatio / 1.05;
    } else if (sty.hair === "spiky") {
      for (let i = -2; i <= 2; i++) {
        const sp = add(G.cone, hairMat, head, "hair");
        sp.position.set(i * 0.14, 0.50 - Math.abs(i) * 0.03, 0.02);
        sp.scale.set(0.11, 0.22, 0.11);
        sp.rotation.z = -i * 0.24;
      }
    } else if (sty.hair === "bun") {
      const bun = add(G.sphere, hairMat, head, "hair");
      bun.position.set(0, 0.50, -0.22);
      bun.scale.setScalar(0.17);
    }
  }

  if (sty.santaBeard) {
    head.add(buildSantaBeardV2(headRatio));
  }

  if (sty.hat && sty.hat !== "none" && hairStyle !== "beanie" && hairStyle !== "santa_hat" && hairStyle !== "bowler") {
    const hatGroup = new THREE.Group();
    hatGroup.scale.setScalar(1.02);
    hatGroup.position.set(0, 0.08, 0);
    head.add(hatGroup);
    if (sty.hat !== "officer" && sty.hat !== "helmet" && sty.hat !== "tricorn") {
      buildHat(hatGroup, sty.hat, sty.hatColor, (geo, m, p, ink) => add(geo, m, p, ink ? "hat" : undefined), mat2);
    }
  }

  // --- 7. DUAL FOOT-ANCHORED CONTACT SHADOWS (+ SEATED SHADOW) ---
  for (const foot of [pose.footR, pose.footL]) {
    const hAbove = Math.max(0, foot.p[1] - 0.034);
    const fade = Math.max(0.12, 1.0 - hAbove * 0.85);
    const cs = contactShadow();
    cs.position.set(foot.p[0], 0.003, foot.p[2]);
    cs.scale.set(0.42 * (1 + hAbove * 0.35), 0.34 * (1 + hAbove * 0.35), 1);
    const mat = (cs.material as THREE.MeshBasicMaterial).clone();
    mat.opacity = 0.42 * fade;
    mat.userData.own = true;
    cs.material = mat;
    root.add(cs);
  }
  if (pose.sitting) {
    const scs = contactShadow();
    scs.position.set(hips.x, 0.002, hips.z);
    scs.scale.set(0.75, 0.65, 1);
    const mat = (scs.material as THREE.MeshBasicMaterial).clone();
    mat.opacity = 0.28;
    mat.userData.own = true;
    scs.material = mat;
    root.add(scs);
  }

  const headCenter = new THREE.Vector3();
  head.updateMatrixWorld(true);
  head.getWorldPosition(headCenter);

  root.userData.toon = true;
  root.userData.metrics = {
    hips,
    headCenter,
    shR,
    shL,
    hpR,
    hpL,
    armR: aR,
    armL: aL,
    legR: lR,
    legL: lL,
    ...footMetrics,
    sitting: !!pose.sitting,
    seatH: pose.seatH,
  } satisfies RicV2Metrics;

  return root;
}
