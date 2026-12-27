// The two props the story hangs on: the stolen carrot and the cocoa flask. Metres in D (the hero's head = 1), grip at the origin, up = +y.
import * as T from "three";
const inked = (g: T.BufferGeometry, color: string, line = 0.016) => { const o = new T.Group(), m = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: 0.6 })); m.castShadow = true; const h = g.clone(), p = h.getAttribute("position"), n = h.getAttribute("normal"); for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * line, p.getY(i) + n.getY(i) * line, p.getZ(i) + n.getZ(i) * line); o.add(m, new T.Mesh(h, new T.MeshBasicMaterial({ color: "#24152b", side: T.BackSide }))); return o; };
const lathe = (p: number[][]) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 28);
export function carrot() {
  const g = new T.Group(); g.add(inked(lathe([[0.001, -0.42], [0.03, -0.38], [0.07, -0.2], [0.1, 0], [0.125, 0.16], [0.11, 0.22], [0.05, 0.245], [0.001, 0.25]]), "#f28a1e"));
  for (const [y, a] of [[-0.18, 0.4], [-0.02, 2.2], [0.1, 0.9]]) { const r = 0.073 + (y + 0.2) * 0.13, k = new T.Mesh(new T.TorusGeometry(r + 0.004, 0.006, 6, 20, 1.3), new T.MeshBasicMaterial({ color: "#b4560f" })); k.rotation.set(Math.PI / 2, 0, a); k.position.y = y; g.add(k); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, c = new T.CatmullRomCurve3([[0, 0.23, 0], [Math.cos(a) * 0.05, 0.36, Math.sin(a) * 0.05], [Math.cos(a) * 0.13, 0.48 + 0.04 * (i % 2), Math.sin(a) * 0.13]].map((v) => new T.Vector3(...(v as [number, number, number])))); g.add(inked(new T.TubeGeometry(c, 10, 0.026, 8), i % 2 ? "#4f9a3c" : "#3d8433", 0.012)); }
  return g;
}
export function flask() {
  const g = new T.Group(); g.add(inked(lathe([[0.001, -0.3], [0.12, -0.3], [0.13, -0.28], [0.13, 0.18], [0.09, 0.25], [0.001, 0.25]]), "#2f7f86"), inked(lathe([[0.001, 0.24], [0.1, 0.24], [0.1, 0.38], [0.001, 0.38]]), "#d8d3c8")); const b = new T.Mesh(lathe([[0.133, -0.1], [0.133, 0.02]]), new T.MeshStandardMaterial({ color: "#f4e3be", side: T.DoubleSide })); g.add(b); return g;
}
