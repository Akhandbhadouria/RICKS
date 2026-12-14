// KIT · ANIME ASSETS IN 3D: the anime-scenes engine (kit/anime/, MIT, Code Frames) paints trees, bushes and clouds on a canvas;
// this file stands them up in the three.js world as cards that always face the camera around their vertical axis, the same
// way the characters do. Painted light stays painted (no outline: house rule of the anime engine); the scene's light only tints
// them (`tint`), a soft painted shadow lies under each, and they sway in the wind as a whole from the base.
//   const V = new Vegetation(root);  V.tree("oak", 3, [x, y, z], 9);  V.bush("shrub", 2, [x, y, z], 1.4);  V.cloud(7, [x, y, z], 260);
//   every frame: V.update(F, camera, { tint: "#ffffff", wind: 1 })
// Also: utility poles with sagging wires (the anime-poles look, in 3D), and a painted-grass ground texture.
import * as THREE from "three";
import { buildTree, W as TW, H as TH } from "./anime/paintTree2";
import { SPECIES } from "./anime/species";
import { cumulus } from "./anime/clouds";
import { catenary } from "./rope";

/** trunk base inside the tree canvas (paintTree2: canvas 720 × 1280, trunk base at 337, 1066) */
const BASE_U = 337 / TW, BASE_V = 1 - 1066 / TH;
const texCache = new Map<string, THREE.Texture>();
const canvasTex = (key: string, paint: () => HTMLCanvasElement) => {
  let t = texCache.get(key); if (t) return t;
  t = new THREE.CanvasTexture(paint()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; texCache.set(key, t); return t; };

let BLOB: THREE.Texture | null = null;
const blobTex = () => { if (BLOB) return BLOB; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(40,58,104,0.9)"); gr.addColorStop(0.55, "rgba(40,58,104,0.5)"); gr.addColorStop(1, "rgba(40,58,104,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  BLOB = new THREE.CanvasTexture(c); BLOB.colorSpace = THREE.SRGBColorSpace; return BLOB; };

type Card = { mesh: THREE.Mesh; pivot: THREE.Group; sway: number; phase: number; mat: THREE.MeshBasicMaterial; base: THREE.Color };

export class Vegetation {
  group = new THREE.Group(); cards: Card[] = []; clouds: { s: THREE.Sprite; drift: number; x0: number }[] = [];
  constructor(parent: THREE.Object3D) { parent.add(this.group); this.group.userData.noInk = true; }

  private card(tex: THREE.Texture, at: [number, number, number], height: number, sway: number, seed: number, shade = 1) {
    const img = tex.image as HTMLCanvasElement, aspect = img.width / img.height, w = height * aspect;
    const geo = new THREE.PlaneGeometry(w, height); geo.translate((0.5 - BASE_U) * w, (0.5 - BASE_V) * height, 0);
    const base = new THREE.Color().setScalar(shade);
    const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.45, transparent: false, side: THREE.DoubleSide, color: base.clone(), fog: true });
    // a card turns to the camera, so its own shadow would swing as the camera moves: it casts none, and a soft painted
    // ground shadow (fixed, cool, like the anime engine's) sits under it instead
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = false; mesh.receiveShadow = false;
    const pivot = new THREE.Group(); pivot.position.set(...at); pivot.add(mesh); this.group.add(pivot);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -4 }));
    const r = height * (sway > 0.015 ? 0.11 : 0.2); sh.scale.set(r * 2.4, r * 1.5, 1); sh.rotation.x = -Math.PI / 2; sh.position.set(at[0] + r * 0.35, at[1] + 0.02, at[2] - r * 0.25); this.group.add(sh);
    this.cards.push({ mesh, pivot, sway, phase: seed * 1.7, mat, base }); return pivot;
  }
  /** a painted tree of the anime engine's species (oak, linden, poplar, spread, birch, pine, fir, teal, gold, lean…), `height` m tall */
  tree(species: string, seed: number, at: [number, number, number], height: number) {
    const sp = SPECIES[species] ?? SPECIES.oak; return this.card(canvasTex(`t|${species}|${seed}`, () => buildTree(seed, sp)), at, height * 1.45, 0.012, seed);
  }
  /** a bush (species shrub or shrubDry), drawn whole like heavy cloth (never split), `height` m tall */
  bush(species: "shrub" | "shrubDry", seed: number, at: [number, number, number], height: number) {
    return this.card(canvasTex(`b|${species}|${seed}`, () => buildTree(seed, SPECIES[species])), at, height * 5.2, 0.02, seed + 9, 0.96);
  }
  /** a painted cumulus far away: `size` m wide; drifts downwind slowly */
  cloud(seed: number, at: [number, number, number], size: number, tall = 1.1) {
    const tex = canvasTex(`c|${seed}|${tall}`, () => { const c = document.createElement("canvas"); c.width = 1100; c.height = 700; cumulus(c.getContext("2d")!, 550, 640, 1.7, 0, seed, tall, { x: 200, y: -200 }); return c; });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, fog: false, depthWrite: false, transparent: true }));
    s.scale.set(size, size * 700 / 1100, 1); s.position.set(...at); s.renderOrder = -5; this.group.add(s); this.clouds.push({ s, drift: 1.2 + (seed % 5) * 0.3, x0: at[0] }); return s;
  }
  /** turn the cards to the camera (around y), sway them from the base, tint them with the scene light, drift the clouds */
  update(F: number, cam: THREE.Camera, o: { tint?: string; wind?: number } = {}) {
    const t = F / 30, wind = o.wind ?? 1, tint = new THREE.Color(o.tint ?? "#ffffff"), cp = cam.position;
    for (const c of this.cards) {
      const p = c.pivot.position; c.pivot.rotation.set(0, Math.atan2(cp.x - p.x, cp.z - p.z), 0);
      const gust = 0.6 + 0.4 * Math.sin(t * 0.37 + c.phase * 0.2);
      c.mesh.rotation.z = c.sway * wind * gust * (Math.sin(t * 1.3 + c.phase) + 0.35 * Math.sin(t * 2.9 + c.phase * 2.1));
      c.mat.color.copy(c.base).multiply(tint);
    }
    for (const c of this.clouds) { c.s.position.x = c.x0 + c.drift * t; (c.s.material as THREE.SpriteMaterial).color.copy(tint); }
  }
}

/** a wooden utility pole (anime-poles look): dark grey wood, a cross-arm, three pale insulators; returns the wire attach points */
export function utilityPole(B: { box: Function; cyl: Function }, mats: { wood: THREE.Material; arm: THREE.Material; insul: THREE.Material }, x: number, y: number, z: number, h = 8, yaw = 0) {
  B.cyl(0.13, h, mats.wood, x, y + h / 2, z, [0, 0, 0], 10, 0.1);
  const c = Math.cos(yaw), s = Math.sin(yaw), pts: [number, number, number][] = [];
  B.box(2.0, 0.14, 0.14, mats.arm, x, y + h - 0.5, z, 0.02, [0, yaw, 0]);
  for (const k of [-0.85, 0, 0.85]) { const px = x + k * c, pz = z - k * s; B.cyl(0.05, 0.16, mats.insul, px, y + h - 0.35, pz, [0, 0, 0], 8); pts.push([px, y + h - 0.27, pz]); }
  return pts;
}
/** sagging wires between pole attach points (galloping slowly in the wind is done by the caller re-sampling `sag`) */
export function wires(a: [number, number, number][], b: [number, number, number][], mat: THREE.Material, sag = 0.35) {
  const g = new THREE.Group();
  a.forEach((p, i) => { const pts = catenary(p, b[i], sag, 20); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.012, 4), mat)); });
  g.userData.noInk = true; return g;
}

/** painted grass ground (anime-grass colours as a tiling texture): base green with soft light swells and thousands of tiny blade strokes */
export function grassTexture(o: { base?: string; dark?: string; lite?: string; tip?: string; metres?: number; seed?: number } = {}) {
  return canvasTex(`g|${JSON.stringify(o)}`, () => {
    const N = 1024, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d")!;
    let s = (o.seed ?? 5) * 9301 + 49297; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    g.fillStyle = o.base ?? "#79b552"; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 40; i++) { const x = r() * N, y = r() * N, rad = 60 + r() * 160; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() < 0.5 ? "rgba(255,246,190,0.16)" : "rgba(40,90,40,0.14)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr;
      for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.save(); g.translate(dx, dy); g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); g.restore(); } }
    const cols = [o.dark ?? "#4f8c3a", o.lite ?? "#9ccf62", o.tip ?? "#c8dc7a", "#6aa548"];
    for (let i = 0; i < 26000; i++) { const x = r() * N, y = r() * N, l = 5 + r() * 9, a = -Math.PI / 2 + (r() - 0.5) * 0.9;
      g.strokeStyle = cols[(r() * cols.length) | 0]; g.globalAlpha = 0.55 + 0.4 * r(); g.lineWidth = 1 + r() * 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.4 + 2, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.globalAlpha = 1; return c;
  });
}
