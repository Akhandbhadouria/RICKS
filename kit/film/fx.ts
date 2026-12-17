// KIT · PHYSICAL EFFECTS (approved 2026-12-17 on croc_attack_test) as pure functions of the frame: splashes (droplets on ballistic arcs + spray puffs),
// expanding ripple rings on the water, fire embers, wood splinters, bubbles, steam and wood dust. Each event is seeded, so the
// same frame always draws the same particles (Remotion renders frames in any order).
import * as THREE from "three";
type V3 = [number, number, number];
/** one effect event: what, where, how many particles, how strong */
export type FxEv = { f: number; kind: "splash" | "ripples" | "embers" | "splinters" | "bubbles" | "steam" | "dust"; p: V3; n: number; power: number };

const G = -9.8;
const hsh = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const softTex = (rgb: string) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0, `rgba(${rgb},0.95)`); g.addColorStop(0.5, `rgba(${rgb},0.45)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

export function buildFx(root: THREE.Object3D, events: FxEv[], water: number) {
  const g = new THREE.Group(); g.userData.noInk = true; g.userData.vqSkip = true; root.add(g);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  // droplets
  const drop = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshStandardMaterial({ color: "#dfeee8", roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85 }), 900);
  // spray / steam / dust puffs (sprites pooled)
  const puff = (tex: THREE.Texture, n: number, blend = THREE.NormalBlending) => Array.from({ length: n }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: blend })); sp.visible = false; g.add(sp); return sp; });
  const sprays = puff(softTex("235,245,240"), 60), steams = puff(softTex("225,225,225"), 30), dusts = puff(softTex("150,120,85"), 60);
  // embers (additive), splinters, bubbles
  const ember = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 5, 4), new THREE.MeshBasicMaterial({ color: "#ffb040", toneMapped: false, transparent: true, blending: THREE.AdditiveBlending }), 200);
  const splinter = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#9a7a50", roughness: 0.9 }), 200);
  const bubble = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: "#cfe3da", roughness: 0.05, transparent: true, opacity: 0.7 }), 120);
  // ripple rings (on the water)
  const ringMat = () => new THREE.MeshBasicMaterial({ color: "#e8f2ee", transparent: true, depthWrite: false, opacity: 0 });
  const rings = Array.from({ length: 80 }, () => { const r = new THREE.Mesh(new THREE.RingGeometry(0.975, 1, 64), ringMat()); r.rotation.x = -Math.PI / 2; r.visible = false; g.add(r); return r; });
  for (const im of [drop, ember, splinter, bubble]) { im.frustumCulled = false; im.count = 0; g.add(im); }
  splinter.castShadow = true;

  return { g, update(F: number) {
    let nd = 0, ne = 0, nsp = 0, nb = 0, ir = 0, isp = 0, ist = 0, idu = 0;
    for (const sp of [...sprays, ...steams, ...dusts]) sp.visible = false; for (const r of rings) r.visible = false;
    for (let k = 0; k < events.length; k++) { const ev = events[k], age = (F - ev.f) / 30; if (age < 0 || age > 3) continue; const seed = k * 1000, [x0, y0, z0] = ev.p as V3;
      if (ev.kind === "splash") {
        for (let i = 0; i < ev.n && nd < 900; i++) { const a = hsh(seed + i) * 2 * Math.PI, sp = (0.6 + 2.2 * hsh(seed + i + 0.3)) * ev.power, up = (2.2 + 4.5 * hsh(seed + i + 0.7)) * ev.power, delay = hsh(seed + i + 0.9) * 0.12, t = age - delay;
          if (t < 0) continue; const y = y0 + up * t + 0.5 * G * t * t; if (y < water - 0.02 || t > 1.6) continue;
          const r = 0.006 + 0.013 * hsh(seed + i + 0.5); m4.compose(p.set(x0 + Math.cos(a) * sp * t, y, z0 + Math.sin(a) * sp * t), q.identity(), s.set(r, r * (1 + 2 * Math.abs(up + G * t) * 0.03), r)); drop.setMatrixAt(nd++, m4); }
        for (let i = 0; i < 10 && isp < sprays.length; i++) { const t = age - i * 0.02; if (t < 0 || t > 1.1) continue; const sp = sprays[isp++], a = hsh(seed + 50 + i) * 6.28, r = 0.3 + 0.9 * t * ev.power;
          sp.visible = true; sp.position.set(x0 + Math.cos(a) * r * 0.6, y0 + 0.2 + (1.4 * t - 0.9 * t * t) * ev.power * 1.4, z0 + Math.sin(a) * r * 0.6); sp.scale.setScalar(0.15 + 0.35 * t * ev.power); (sp.material as THREE.SpriteMaterial).opacity = 0.35 * (1 - t / 1.1); }
      }
      if (ev.kind === "ripples") for (let i = 0; i < ev.n && ir < rings.length; i++) { const t = age - i * 0.16; if (t < 0 || t > 2.6) continue; const r = rings[ir++], R = 0.25 + 1.5 * t * ev.power;
        r.visible = true; r.position.set(x0, water + 0.03, z0); r.scale.set(R, R, 1); (r.material as THREE.MeshBasicMaterial).opacity = 0.22 * ev.power * (1 - t / 2.6) * Math.min(1, t * 6); }
      if (ev.kind === "embers") for (let i = 0; i < ev.n && ne < 200; i++) { const t = age - hsh(seed + i) * 0.1; if (t < 0 || t > 1.8) continue; const a = hsh(seed + i + 0.2) * 6.28, sp = (0.5 + 1.8 * hsh(seed + i + 0.4)) * ev.power, up = (0.8 + 2.4 * hsh(seed + i + 0.6)) * ev.power;
        const y = y0 + up * t - 1.2 * t * t, r = 0.012 * (1 - t / 1.8) + 0.004; m4.compose(p.set(x0 + Math.cos(a) * sp * t + 0.1 * Math.sin(t * 9 + i), y, z0 + Math.sin(a) * sp * t), q.identity(), s.setScalar(r)); ember.setMatrixAt(ne++, m4); }
      if (ev.kind === "splinters") for (let i = 0; i < ev.n && nsp < 200; i++) { const t = age; if (t > 2.2) continue; const a = hsh(seed + i) * 6.28, sp = (0.8 + 1.6 * hsh(seed + i + 0.3)) * ev.power, up = (1.2 + 2.5 * hsh(seed + i + 0.6)) * ev.power;
        let y = y0 + up * t + 0.5 * G * t * t; const xx = x0 + Math.cos(a) * sp * t, zz = z0 + Math.sin(a) * sp * t; if (y < water) y = water - 0.02;
        m4.compose(p.set(xx, y, zz), q.setFromEuler(e.set(t * 14 * hsh(seed + i + 0.1), t * 11, t * 9)), s.set(0.015, 0.012, 0.07 + 0.08 * hsh(seed + i + 0.8))); splinter.setMatrixAt(nsp++, m4); }
      if (ev.kind === "bubbles") for (let i = 0; i < ev.n && nb < 120; i++) { const t = age - hsh(seed + i) * 2; if (t < 0 || t > 0.5) continue; const r = 0.02 + 0.04 * hsh(seed + i + 0.4) * (1 - t * 1.6);
        m4.compose(p.set(x0 + (hsh(seed + i + 0.1) - 0.5) * 1.4, water + 0.01, z0 + (hsh(seed + i + 0.2) - 0.5) * 1.4), q.identity(), s.set(r, r * 0.6, r)); bubble.setMatrixAt(nb++, m4); }
      if (ev.kind === "steam" || ev.kind === "dust") { const pool = ev.kind === "steam" ? steams : dusts; for (let i = 0; i < ev.n; i++) { const t = age - i * 0.03; if (t < 0 || t > (ev.kind === "steam" ? 2.4 : 1.2)) continue;
        const idx = ev.kind === "steam" ? ist++ : idu++; if (idx >= pool.length) break; const sp = pool[idx], a = hsh(seed + i) * 6.28, life = ev.kind === "steam" ? 2.4 : 1.2;
        sp.visible = true; sp.position.set(x0 + Math.cos(a) * 0.4 * t, y0 + (ev.kind === "steam" ? 0.9 : 0.35) * t, z0 + Math.sin(a) * 0.4 * t); sp.scale.setScalar((0.15 + 0.45 * t) * ev.power); (sp.material as THREE.SpriteMaterial).opacity = (ev.kind === "steam" ? 0.32 : 0.4) * (1 - t / life); } }
    }
    drop.count = nd; ember.count = ne; splinter.count = nsp; bubble.count = nb;
    for (const im of [drop, ember, splinter, bubble]) im.instanceMatrix.needsUpdate = true;
  } };
}
