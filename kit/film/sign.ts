// KIT · PAINTED SIGN: a wooden board with words. Signs that belong to the world are the only text allowed on screen besides captions.
import * as THREE from "three";
import { worldMat } from "../light";
const M = (c: string) => worldMat(c);
/** a painted sign with words (signs that belong to the world are the only text allowed on screen) */
export const sign = (text: string, w: number, h: number, bg = "#f1e4c4", fg = "#2a1a12") => {
  const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(10, 10, c.width - 20, c.height - 20);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; let fs = c.height * 0.62; g.font = `900 ${fs}px Arial Black, Arial`;
  while (g.measureText(text).width > c.width * 0.84) { fs *= 0.92; g.font = `900 ${fs}px Arial Black, Arial`; }
  g.fillText(text, c.width / 2, c.height / 2 + fs * 0.04);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), [M("#5a3a22"), M("#5a3a22"), M("#5a3a22"), M("#5a3a22"), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), M("#5a3a22")]);
  m.castShadow = true; return m;
};
