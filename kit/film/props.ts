// KIT · HAND PROPS: small objects the characters hold (world metres). Built once per kind and pooled: a prop is shown,
// placed at the hand (a), and aimed at b (two-handed) or turned to the camera. Add a kind here, never in a short.
import * as THREE from "three";
import { worldMat } from "../light";
import type { Prop } from "./acting";

export function makeProp(kind: string): THREE.Group {
  const g = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: "#d9e0e8", roughness: 0.25, metalness: 0.7 }), wood = worldMat("#6b4426"), dark = worldMat("#2d3038", { shine: 0.5 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => { const me = new THREE.Mesh(geo, m); me.position.set(...p); me.rotation.set(...r); me.castShadow = true; g.add(me); return me; };
  switch (kind) {
    case "blade": add(new THREE.BoxGeometry(0.24, 0.035, 0.008), steel, [0.08, 0, 0.03]); add(new THREE.BoxGeometry(0.09, 0.04, 0.03), wood, [-0.06, 0, 0.03]); break;
    case "spoon": add(new THREE.BoxGeometry(0.02, 0.17, 0.01), steel, [0, 0.07, 0.03]); add(new THREE.SphereGeometry(0.035, 12, 8), steel, [0, 0.17, 0.03]).scale.set(1, 1.4, 0.4); break;
    case "knife": add(new THREE.BoxGeometry(0.03, 0.16, 0.006), steel, [0, 0.13, 0.02]); add(new THREE.BoxGeometry(0.035, 0.1, 0.025), wood, [0, 0.01, 0.02]); break;
    case "rifle": add(new THREE.BoxGeometry(0.06, 0.08, 0.5), wood, [0, 0, -0.15]); add(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 8), dark, [0, 0.03, 0.45], [Math.PI / 2, 0, 0]); break;
    case "cup": add(new THREE.CylinderGeometry(0.045, 0.038, 0.1, 16), worldMat("#efe7d6"), [0, 0.05, 0.03]); break;
    case "bottle": add(new THREE.CylinderGeometry(0.035, 0.04, 0.2, 14), new THREE.MeshStandardMaterial({ color: "#4f8f5a", roughness: 0.2, metalness: 0.1 }), [0, 0.1, 0.03]); break;
    case "book": add(new THREE.BoxGeometry(0.16, 0.22, 0.04), worldMat("#b8433a"), [0, 0.1, 0.03]); break;
    case "coin": add(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 20), new THREE.MeshStandardMaterial({ color: "#e8b84a", roughness: 0.3, metalness: 0.8 }), [0, 0.03, 0.03], [Math.PI / 2, 0, 0]); break;
    case "torch": add(new THREE.CylinderGeometry(0.03, 0.025, 0.22, 10), dark, [0, 0.08, 0.03]); add(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff2b0" }), [0, 0.2, 0.03]); break;
    case "bread": add(new THREE.CapsuleGeometry(0.07, 0.18, 6, 12), worldMat("#d79a4e"), [0, 0.02, 0.03], [0, 0, Math.PI / 2]); break;
    // two-handed tools point along +z toward b (the blade / the bit), held at a
    case "axe": add(new THREE.CylinderGeometry(0.02, 0.022, 0.8, 8), wood, [0, 0, 0.22], [Math.PI / 2, 0, 0]); add(new THREE.BoxGeometry(0.035, 0.17, 0.13), steel, [0, 0.07, 0.6]); break;
    case "shovel": add(new THREE.CylinderGeometry(0.018, 0.018, 1.05, 8), wood, [0, 0, 0.3], [Math.PI / 2, 0, 0]); add(new THREE.BoxGeometry(0.2, 0.02, 0.26), steel, [0, 0, 0.92]);
      add(new THREE.BoxGeometry(0.14, 0.03, 0.03), dark, [0, 0, -0.22]); break;
    case "drill": add(new THREE.BoxGeometry(0.12, 0.16, 0.26), worldMat("#e0a422"), [0, 0.02, 0.05]); add(new THREE.BoxGeometry(0.05, 0.14, 0.06), dark, [0, -0.1, -0.02]);
      add(new THREE.CylinderGeometry(0.012, 0.02, 0.34, 8), steel, [0, 0.02, 0.35], [Math.PI / 2, 0, 0]); break;
    case "plans": add(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), worldMat("#e9ecf2"), [0, 0, 0.12], [0, 0, Math.PI / 2]);
      add(new THREE.CylinderGeometry(0.037, 0.037, 0.03, 12), worldMat("#3b5f8a"), [0, 0, 0.12], [0, 0, Math.PI / 2]); break;
    case "binoculars": for (const sx of [-1, 1]) { add(new THREE.CylinderGeometry(0.03, 0.035, 0.13, 12), dark, [sx * 0.04, 0, 0.06], [Math.PI / 2, 0, 0]); add(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 12), steel, [sx * 0.04, 0, 0.128], [Math.PI / 2, 0, 0]); } add(new THREE.BoxGeometry(0.05, 0.03, 0.04), dark, [0, 0, 0.05]); break;
    case "camera": add(new THREE.BoxGeometry(0.14, 0.09, 0.05), dark, [0, 0, 0.03]); add(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), dark, [0, 0, 0.07], [Math.PI / 2, 0, 0]); break;
    // added for rickenbacker (2026-12-16): survival-at-sea props
    case "orange": add(new THREE.SphereGeometry(0.045, 16, 12), worldMat("#f07a12"), [0, 0.04, 0.03]); add(new THREE.CylinderGeometry(0.005, 0.005, 0.012, 6), worldMat("#5d7a2a"), [0, 0.088, 0.03]); break;
    case "slice": add(new THREE.SphereGeometry(0.045, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), worldMat("#f6a43a"), [0, 0.01, 0.03], [Math.PI / 2, 0, 0]).scale.set(1, 1, 0.25); break;
    case "flaregun": add(new THREE.CylinderGeometry(0.026, 0.026, 0.2, 14), dark, [0, 0.06, 0.1], [Math.PI / 2, 0, 0]); add(new THREE.BoxGeometry(0.035, 0.11, 0.045), wood, [0, 0, 0.01], [-0.35, 0, 0]); break;
    case "fish": add(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshStandardMaterial({ color: "#7fa6b8", roughness: 0.3, metalness: 0.5 }), [0, -0.12, 0.03]).scale.set(0.55, 2.2, 0.35);
      add(new THREE.ConeGeometry(0.05, 0.07, 3), worldMat("#5d8496"), [0, -0.27, 0.03], [Math.PI, 0, 0]).scale.set(1, 1, 0.3); break;
    case "gull": { const white = worldMat("#f6f4ee"), grey = worldMat("#a9b0b8"); add(new THREE.SphereGeometry(0.07, 14, 10), white, [0, 0.03, 0.03]).scale.set(1, 0.85, 1.6);
      add(new THREE.SphereGeometry(0.045, 12, 8), white, [0, 0.1, 0.12]); add(new THREE.ConeGeometry(0.012, 0.05, 6), worldMat("#e8b33a"), [0, 0.095, 0.18], [Math.PI / 2, 0, 0]);
      for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.16, 0.012, 0.09), grey, [sx * 0.1, 0.05, 0.0], [0, 0, sx * -0.5]); break; }
    // added for daadi_achaar (2026-12-17): desi household props
    case "chappal": add(new THREE.BoxGeometry(0.11, 0.025, 0.27), worldMat("#8a5a34"), [0, 0, 0.06]).scale.set(1, 1, 1);
      add(new THREE.BoxGeometry(0.1, 0.012, 0.02), worldMat("#c0392b"), [0, 0.022, 0.1]); add(new THREE.BoxGeometry(0.012, 0.012, 0.09), worldMat("#c0392b"), [0, 0.022, 0.06]); break;
    case "belan": add(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 14), worldMat("#d8a564"), [0, 0, 0.1], [Math.PI / 2, 0, 0]);
      for (const z of [-0.1, 0.3]) add(new THREE.CylinderGeometry(0.014, 0.016, 0.07, 10), worldMat("#b9834a"), [0, 0, z], [Math.PI / 2, 0, 0]); break;
    case "jar": add(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 18), new THREE.MeshStandardMaterial({ color: "#e8d6a8", roughness: 0.35 }), [0, 0.08, 0.03]);
      add(new THREE.CylinderGeometry(0.066, 0.066, 0.1, 18), worldMat("#c0521e"), [0, 0.06, 0.03]); add(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 18), worldMat("#b8433a"), [0, 0.18, 0.03]); break;
    case "needles": add(new THREE.CylinderGeometry(0.005, 0.005, 0.3, 6), steel, [0.03, 0.12, 0.03], [0, 0, 0.3]); add(new THREE.CylinderGeometry(0.005, 0.005, 0.3, 6), steel, [-0.03, 0.12, 0.03], [0, 0, -0.3]);
      add(new THREE.SphereGeometry(0.06, 14, 10), worldMat("#c94b6b"), [0, -0.02, 0.05]); add(new THREE.BoxGeometry(0.14, 0.09, 0.02), worldMat("#c94b6b"), [0, 0.06, 0.03]); break;
    case "needle": add(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6), steel, [0, 0, 0.12], [Math.PI / 2, 0, 0]); add(new THREE.SphereGeometry(0.012, 8, 6), worldMat("#c94b6b"), [0, 0, -0.05]); break;
    case "phone": add(new THREE.BoxGeometry(0.075, 0.15, 0.012), dark, [0, 0.06, 0.03]); add(new THREE.BoxGeometry(0.066, 0.13, 0.002), new THREE.MeshBasicMaterial({ color: "#7fc3ff" }), [0, 0.06, 0.037]); break;
    case "chaddi": add(new THREE.BoxGeometry(0.26, 0.07, 0.02), worldMat("#e04f8a"), [0, 0.0, 0.03]); for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.1, 0.12, 0.02), worldMat("#e04f8a"), [sx * 0.07, -0.08, 0.03], [0, 0, sx * 0.25]);
      for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.016, 8, 6), worldMat("#fff4c2"), [-0.09 + i * 0.06, -0.04 + 0.03 * (i % 2), 0.042]).scale.set(1, 1, 0.3); break;
    // added for sample_lady (2026-12-18): food samples
    case "sample": add(new THREE.CylinderGeometry(0.03, 0.025, 0.04, 12), worldMat("#f4f1ea"), [0, 0.02, 0.03]); add(new THREE.BoxGeometry(0.05, 0.012, 0.05), worldMat("#e8a23a"), [0, 0.045, 0.03]).rotation.y = 0.6; break;
    case "pizza": add(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 24), worldMat("#e8a23a"), [0, 0, 0.2]); add(new THREE.CylinderGeometry(0.27, 0.27, 0.012, 24), worldMat("#d9472b"), [0, 0.015, 0.2]);
      for (let i = 0; i < 7; i++) { const a = i * 0.9; add(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 10), worldMat("#a8322a"), [Math.cos(a) * 0.16, 0.022, 0.2 + Math.sin(a) * 0.16]); } break;
    case "pie": add(new THREE.CylinderGeometry(0.16, 0.13, 0.06, 20), worldMat("#d9a35a"), [0, 0.03, 0.06]); add(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 20), worldMat("#b8522a"), [0, 0.065, 0.06]); break;
    case "shirt": add(new THREE.BoxGeometry(0.42, 0.34, 0.012), worldMat("#7d8a4e"), [0, -0.12, 0.03]); break;
    case "medkit": add(new THREE.BoxGeometry(0.22, 0.14, 0.1), worldMat("#e9e4d6"), [0, 0.07, 0.03]); add(new THREE.BoxGeometry(0.1, 0.03, 0.102), worldMat("#c22a2a"), [0, 0.07, 0.03]); add(new THREE.BoxGeometry(0.03, 0.1, 0.102), worldMat("#c22a2a"), [0, 0.07, 0.03]); break;
    case "envelope": add(new THREE.BoxGeometry(0.22, 0.12, 0.01), worldMat("#efe6cf"), [0, 0.04, 0.03]); add(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 12), worldMat("#a8282a"), [0, 0.04, 0.04], [Math.PI / 2, 0, 0]); break;
    case "octant": { const brass = new THREE.MeshStandardMaterial({ color: "#c9a13e", metalness: 0.85, roughness: 0.3 }); add(new THREE.TorusGeometry(0.13, 0.008, 6, 20, Math.PI / 4), brass, [0, -0.05, 0.03], [0, 0, Math.PI * 0.375]);
      add(new THREE.BoxGeometry(0.012, 0.14, 0.008), brass, [-0.03, 0.02, 0.03], [0, 0, 0.4]); add(new THREE.BoxGeometry(0.012, 0.14, 0.008), brass, [0.03, 0.02, 0.03], [0, 0, -0.4]);
      add(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 10), dark, [0, 0.09, 0.03], [0, 0, Math.PI / 2]); add(new THREE.BoxGeometry(0.03, 0.03, 0.006), new THREE.MeshStandardMaterial({ color: "#bfe0ff", metalness: 0.6, roughness: 0.1 }), [0, 0.04, 0.035]); break; }
    case "handset": add(new THREE.BoxGeometry(0.04, 0.2, 0.04), worldMat("#1e1e22"), [0, 0.02, 0.03]); add(new THREE.SphereGeometry(0.035, 10, 8), worldMat("#1e1e22"), [0, 0.12, 0.05]); add(new THREE.SphereGeometry(0.035, 10, 8), worldMat("#1e1e22"), [0, -0.08, 0.05]); break;
    case "medal": add(new THREE.BoxGeometry(0.05, 0.08, 0.006), worldMat("#3a6fb0"), [0, 0.05, 0.03]); add(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 5), new THREE.MeshStandardMaterial({ color: "#e8c050", metalness: 0.85, roughness: 0.25 }), [0, -0.02, 0.035], [Math.PI / 2, 0, 0]); break;
    default: add(new THREE.BoxGeometry(0.08, 0.08, 0.08), worldMat("#c9a46a"), [0, 0.04, 0.03]);
  }
  return g;
}

/** a pool of props by kind: place(props, camera) every frame; unused ones hide */
export class PropPool {
  private pool = new Map<string, THREE.Group>();
  constructor(private parent: THREE.Object3D, private make: (kind: string) => THREE.Group = makeProp) {}
  place(props: Prop[], cam: THREE.Camera) {
    const used = new Set<string>(), count: Record<string, number> = {};
    props.forEach((p) => { const i = (count[p.kind] = (count[p.kind] ?? 0) + 1), key = `${p.kind}${i}`; used.add(key);
      let m = this.pool.get(key); if (!m) { m = this.make(p.kind); this.pool.set(key, m); this.parent.add(m); }
      m.visible = true; m.position.set(...p.a);
      if (p.b) m.lookAt(new THREE.Vector3(...p.b)); else { m.rotation.set(0, 0, 0); m.lookAt(cam.position.x, m.position.y, cam.position.z); } });
    this.pool.forEach((m, k) => { if (!used.has(k)) m.visible = false; });
  }
}
