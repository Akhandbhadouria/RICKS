// KIT · A REALISTIC SALTWATER CROCODILE (approved 2026-12-17 on the croc_attack_test experiment; first used in croc_swamp).
// A 4.6 m animal on a bending spine: the body is one deforming mesh (36 rings × 28 points) rebuilt every frame along the spine,
// so it curves, twists and bulges with the legs; painted scales (dorsal keeled scutes, pebbled flanks, pale belly plates) with a
// bump map and a wet clearcoat; a parametric head (broad saltie snout, wavy jaw line, irregular interlocking teeth, pale mouth
// lining, raised eye sockets, nostril bulb); slit-pupil eyes with night eyeshine; four two-segment legs with webbed, clawed feet;
// rows of keeled osteoderms that follow the spine. Everything is a pure function of the pose passed to update().
import * as THREE from "three";

type V3 = [number, number, number];
const PI = Math.PI;
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
let SD = 7; const rnd = () => { SD = (SD * 16807) % 2147483647; return (SD - 1) / 2147483646; };

// ---------------------------------------------------------------- painted skins (canvas), shared
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, bump: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"), b = document.createElement("canvas"); c.width = b.width = w; c.height = b.height = h;
  const g = c.getContext("2d")!, gb = b.getContext("2d")!; draw(g, gb);
  const t = new THREE.CanvasTexture(c), tb = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace;
  for (const x of [t, tb]) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; }
  return { map: t, bump: tb };
};
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return "#" + c.getHexString(); };
/** the body skin: x = around the body (0.25 dorsal, 0.75 belly), y = along it */
function bodySkin() {
  SD = 11;
  return canvasTex(1024, 1024, (g, b) => {
    const W = 1024, H = 1024;
    const band = (x: number) => { const a = ((x / W) * 2 * PI); return Math.sin(a); }; // +1 dorsal, -1 belly
    g.fillStyle = "#3e4530"; g.fillRect(0, 0, W, H); b.fillStyle = "#000"; b.fillRect(0, 0, W, H);
    const rows = 34, rh = H / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      for (let x = 0; x < W;) {
        const s = band(x + 8), dorsal = s > 0.55, belly = s < -0.45;
        const w = dorsal ? 46 + rnd() * 10 : belly ? 38 : 20 + rnd() * 6, hh = dorsal ? rh - 3 : belly ? rh - 4 : rh * 0.62;
        const yy = y + (dorsal || belly ? 1.5 : (x / 20) % 2 < 1 ? 0 : rh * 0.38);
        const base = dorsal ? "#353c2a" : belly ? "#a9a27e" : s > 0 ? "#4d5737" : "#636244";
        let k = 0.86 + rnd() * 0.28; if (!belly && rnd() < 0.12) k *= 0.55;   // dark blotches (the saltie's mottling)
        g.fillStyle = shade(base, k); g.beginPath(); g.roundRect(x + 1.5, yy + 1.5, w - 3, hh - 3, dorsal ? 6 : belly ? 4 : 8); g.fill();
        // keel / highlight on the upper edge, seam shadow on the lower
        g.fillStyle = "rgba(255,255,230,0.10)"; g.fillRect(x + 4, yy + 3, w - 8, 2);
        if (dorsal) { g.fillStyle = "rgba(20,22,14,0.55)"; g.fillRect(x + w / 2 - 2, yy + 3, 4, hh - 6); }
        const gr = b.createRadialGradient(x + w / 2, yy + hh / 2, 1, x + w / 2, yy + hh / 2, Math.max(w, hh) * 0.6);
        gr.addColorStop(0, dorsal ? "#ffffff" : "#d8d8d8"); gr.addColorStop(1, "#303030"); b.fillStyle = gr; b.beginPath(); b.roundRect(x + 1.5, yy + 1.5, w - 3, hh - 3, 6); b.fill();
        x += w;
      }
    }
    // wet streaks and mud specks
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? "30,26,18" : "210,210,190"},${0.08 + rnd() * 0.1})`; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 10, 1 + rnd() * 3); }
  });
}
/** the head skin: small irregular bony plates, paler along the jaws */
function headSkin() {
  SD = 23;
  return canvasTex(512, 512, (g, b) => {
    g.fillStyle = "#4a5337"; g.fillRect(0, 0, 512, 512); b.fillStyle = "#222"; b.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1500; i++) { const x = rnd() * 512, y = rnd() * 512, r = 4 + rnd() * 9, pale = y > 380;
      g.fillStyle = shade(pale ? "#bdb68a" : "#4f5a3a", 0.75 + rnd() * 0.45); g.beginPath(); g.ellipse(x, y, r, r * (0.6 + rnd() * 0.5), rnd() * PI, 0, 2 * PI); g.fill();
      b.fillStyle = `rgb(${150 + rnd() * 100 | 0},${150 + rnd() * 100 | 0},${150 + rnd() * 100 | 0})`; b.beginPath(); b.ellipse(x, y, r * 0.8, r * 0.55, rnd() * PI, 0, 2 * PI); b.fill(); }
    for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(20,18,12,0.5)"; g.beginPath(); g.arc(rnd() * 512, rnd() * 380, 1.5 + rnd() * 2, 0, 2 * PI); g.fill(); } // sensory pits
  });
}
function eyeTex() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "#d9c24a"); gr.addColorStop(0.55, "#9a9a2e"); gr.addColorStop(0.85, "#5a6224"); gr.addColorStop(1, "#2a2c16");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(60,50,10,${0.2 + Math.random() * 0.3})`; const a = Math.random() * 2 * PI; g.beginPath(); g.moveTo(64 + Math.cos(a) * 14, 64 + Math.sin(a) * 14); g.lineTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); g.stroke(); }
  g.fillStyle = "#050505"; g.beginPath(); g.ellipse(64, 64, 7, 50, 0, 0, 2 * PI); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ---------------------------------------------------------------- the body profile (s = 0 neck … 1 tail tip; metres)
export const CROC_L = 3.85;   // body from the neck to the tail tip (the head adds ~0.75 m: 4.6 m in all)
const N = 36, M = 28;
const width = (s: number) => s < 0.05 ? 0.22 + (s / 0.05) * 0.06 : s < 0.28 ? 0.28 + 0.14 * Math.sin(((s - 0.05) / 0.23) * PI * 0.5) : s < 0.4 ? 0.42 - ((s - 0.28) / 0.12) * 0.09 : 0.33 * Math.pow(1 - (s - 0.4) / 0.6, 1.15) + 0.012;
const topH = (s: number) => width(s) * (s < 0.4 ? 0.62 : 0.62 + (s - 0.4) * 0.9);
const botH = (s: number) => width(s) * (s < 0.4 ? 0.42 : 0.42 + (s - 0.4) * 0.6);

export type CrocPose = {
  /** the neck point (where the head joins), world metres */ neck: V3;
  /** heading of the head (rad, 0 = +z) and the neck's pitch (up +) */ yaw: number; pitch: number;
  /** extra head yaw / pitch / roll on the neck (the thrash) */ headYaw?: number; headPitch?: number; headRoll?: number;
  /** jaw opening 0..1 (1 ≈ 55°) */ jaw: number;
  /** per-joint bend along the spine: yaw (side) and pitch (up), radians per joint */ bendYaw: (i: number) => number; bendPitch: (i: number) => number;
  /** legs: tuck (swimming), walk (sprawling gait at phase), or reach (front feet to world points) */ legs: "tuck" | "walk" | "reach"; phase?: number; reachL?: V3; reachR?: V3;
  /** 0..1 body breathing / tension (muscles bulge) */ tense?: number;
  /** eyeshine 0..1 (night, lit by the fire) */ shine?: number;
};

export function buildRealCroc() {
  const g = new THREE.Group(); g.userData.vqSkip = true;
  const skin = bodySkin(), hs = headSkin();
  const bodyMat = new THREE.MeshPhysicalMaterial({ map: skin.map, bumpMap: skin.bump, bumpScale: 2.2, roughness: 0.42, clearcoat: 0.65, clearcoatRoughness: 0.28, metalness: 0 });
  const headMat = new THREE.MeshPhysicalMaterial({ map: hs.map, bumpMap: hs.bump, bumpScale: 1.6, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: "#e2c39a", roughness: 0.55, side: THREE.DoubleSide });
  const toothMat = new THREE.MeshPhysicalMaterial({ color: "#f3ecd6", roughness: 0.3, clearcoat: 0.5, emissive: "#3a352a", emissiveIntensity: 0.25 });
  const clawMat = new THREE.MeshStandardMaterial({ color: "#2b2620", roughness: 0.4 });

  // ---- the body: rings along the spine
  const pos = new Float32Array(N * M * 3), uv = new Float32Array(N * M * 2), idx: number[] = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { uv[(i * M + j) * 2] = j / (M - 1); uv[(i * M + j) * 2 + 1] = (i / (N - 1)) * CROC_L / 2.1; }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + 1, c = a + M, d = c + 1; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const body = new THREE.Mesh(geo, bodyMat); body.castShadow = body.receiveShadow = true; body.frustumCulled = false; g.add(body);
  // a cap over the neck ring (hidden inside the head) and the tail tip are closed by the taper

  // ---- osteoderms (keeled scutes) along the back
  const ridgeGeo = new THREE.ConeGeometry(0.032, 0.045, 4); ridgeGeo.rotateY(PI / 4); ridgeGeo.scale(0.6, 1, 1.4);
  const ridgeN = 12 * 4 + 12 * 2 + 10, ridges = new THREE.InstancedMesh(ridgeGeo, new THREE.MeshPhysicalMaterial({ color: "#3f4630", roughness: 0.5, clearcoat: 0.5 }), ridgeN);
  ridges.castShadow = true; ridges.frustumCulled = false; g.add(ridges);

  // ---- the head (built in a local frame: +z forward, +y up, the hinge at the origin)
  const LH = 0.7, head = new THREE.Group(), upper = new THREE.Group(), lower = new THREE.Group(); g.add(head); head.add(upper, lower);
  const hw = (t: number) => 0.235 * Math.pow(1 - t * 0.66, 0.8) * (t < 0.08 ? 0.92 + t : 1) + (t > 0.86 ? 0.02 * Math.sin(((t - 0.86) / 0.14) * PI) : 0) + 0.008 * Math.sin(t * PI * 5) * (t > 0.3 ? 1 : 0);  // broad saltie snout, wavy jaw line
  const ht = (t: number) => 0.2 * Math.pow(1 - t * 0.6, 1.3) + (t > 0.9 ? 0.02 : 0);
  const shell = (top: boolean, depth: (t: number) => number) => {
    const U = 26, V = 16, p: number[] = [], q: number[] = [], ix: number[] = [];
    for (let i = 0; i <= U; i++) { const t = i / U; for (let j = 0; j <= V; j++) { const a = (j / V) * PI, x = Math.cos(a) * hw(t), y = (top ? 1 : -1) * Math.pow(Math.sin(a), 0.75) * depth(t);
      // eye sockets: two bumps on the cranium
      const eb = top ? 0.045 * Math.exp(-(((t - 0.16) / 0.07) ** 2) - (((Math.abs(x) - 0.1) / 0.045) ** 2)) : 0;
      p.push(x, y + eb, t * LH - 0.04); q.push(j / V, top ? t : 1 - t * 0.3); } }
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + 1, c = a + V + 1, d = c + 1; if (top) ix.push(a, b, c, b, d, c); else ix.push(a, c, b, b, c, d); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); gg.setAttribute("uv", new THREE.Float32BufferAttribute(q, 2)); gg.setIndex(ix); gg.computeVertexNormals(); return gg;
  };
  const up = new THREE.Mesh(shell(true, ht), headMat); up.castShadow = true; upper.add(up);
  const palate = new THREE.Mesh(new THREE.ShapeGeometry(jawShape(hw, LH)), mouthMat); palate.rotation.x = PI / 2; palate.position.y = -0.004; upper.add(palate);
  const lo = new THREE.Mesh(shell(false, (t) => 0.11 * (1 - t * 0.55)), headMat); lo.castShadow = true; lower.add(lo);
  const tongue = new THREE.Mesh(new THREE.ShapeGeometry(jawShape((t) => hw(t) * 0.92, LH)), mouthMat); tongue.rotation.x = PI / 2; tongue.position.y = 0.004; lower.add(tongue);
  // teeth: irregular, interlocking; the upper ones point down outside, the lower ones up (the 4th lower tooth shows)
  SD = 77;
  for (const [jaw, sgn] of [[upper, -1], [lower, 1]] as const) for (const side of [-1, 1]) for (let t = 0.12; t < 0.97; t += 0.05 + rnd() * 0.012) {
    const big = Math.abs(t - (sgn < 0 ? 0.55 : 0.88)) < 0.035 || Math.abs(t - 0.3) < 0.03, len = (0.036 + rnd() * 0.022) * (big ? 1.6 : 1), cn = new THREE.Mesh(new THREE.ConeGeometry(0.013 * (big ? 1.35 : 1), len, 7), toothMat);
    cn.castShadow = true;
    cn.position.set(side * hw(t) * 0.97, sgn * -len * 0.45 + (sgn < 0 ? 0.002 : -0.002), t * LH - 0.04); cn.rotation.set(sgn < 0 ? PI : 0, 0, side * 0.18 * sgn); jaw.add(cn); }
  // nostrils, the eyes (slit pupils), lids and the eyeshine
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), headMat); n.position.set(s * 0.025, ht(0.96) + 0.004, 0.96 * LH - 0.04); n.scale.set(1, 0.6, 1.2); upper.add(n); }
  const eyeM = new THREE.MeshPhysicalMaterial({ map: eyeTex(), roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 }), shines: THREE.Sprite[] = [];
  const glow = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,190,90,1)"); gr.addColorStop(0.35, "rgba(255,120,40,0.6)"); gr.addColorStop(1, "rgba(255,80,0,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), eyeM); e.position.set(s * 0.1, 0.2, 0.16 * LH - 0.04 + 0.02); e.rotation.set(-0.3, s * 0.9, 0); upper.add(e);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 8, 0, 2 * PI, 0, PI * 0.42), headMat); lid.position.copy(e.position); lid.position.y += 0.004; lid.rotation.x = -0.25; upper.add(lid);
    const sh = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); sh.position.copy(e.position).add(new THREE.Vector3(s * 0.01, 0.01, 0.02)); sh.scale.setScalar(0.09); upper.add(sh); shines.push(sh); }

  // ---- legs: upper and lower limb (scaled cylinders), a webbed foot with four clawed toes
  const limb = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.8, 1, 10), bodyMat); m.castShadow = true; g.add(m); return m; };
  const foot = () => { const f = new THREE.Group(), web = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), bodyMat); web.scale.set(1, 0.25, 1.1); f.add(web);
    for (let k = 0; k < 4; k++) { const a = -0.55 + k * 0.37, toe = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.12, 6), bodyMat); toe.rotation.x = PI / 2; toe.position.set(Math.sin(a) * 0.08, 0, Math.cos(a) * 0.08 + 0.03); toe.rotation.y = a; f.add(toe);
      const cl = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.05, 6), clawMat); cl.rotation.x = PI / 2; cl.position.set(Math.sin(a) * 0.14, -0.005, Math.cos(a) * 0.14 + 0.03); cl.rotation.y = a; f.add(cl); }
    f.traverse((o) => { o.castShadow = true; }); g.add(f); return f; };
  const legs = [0, 1, 2, 3].map(() => ({ a: limb(), b: limb(), f: foot() }));

  const frames: { p: THREE.Vector3; t: THREE.Vector3; u: THREE.Vector3; r: THREE.Vector3 }[] = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), u: new THREE.Vector3(), r: new THREE.Vector3() }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const place = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(r, L, r); };

  function update(P: CrocPose, F: number) {
    // 1) the spine: from the neck backwards, turning a little at every joint
    const ds = CROC_L / (N - 1), fwd = new THREE.Vector3(Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), Math.cos(P.yaw) * Math.cos(P.pitch));
    let back = fwd.clone().negate(), upv = new THREE.Vector3(0, 1, 0); const pt = v3(P.neck);
    for (let i = 0; i < N; i++) {
      if (i > 0) { const qy = new THREE.Quaternion().setFromAxisAngle(upv, P.bendYaw(i)); back.applyQuaternion(qy);
        const right = new THREE.Vector3().crossVectors(back, upv).normalize(), qp = new THREE.Quaternion().setFromAxisAngle(right, P.bendPitch(i)); back.applyQuaternion(qp); upv.applyQuaternion(qp); pt.addScaledVector(back, ds); }
      const fr = frames[i]; fr.p.copy(pt); fr.t.copy(back).negate(); fr.r.crossVectors(fr.t, upv).normalize(); fr.u.crossVectors(fr.r, fr.t).normalize(); upv = fr.u.clone();
    }
    // 2) the body rings (muscles: the flanks bulge with tension and with the legs that push)
    const tense = P.tense ?? 0, breathe = 1 + 0.02 * Math.sin(F * 0.12);
    for (let i = 0; i < N; i++) { const s = i / (N - 1), fr = frames[i], bulge = 1 + tense * 0.07 * Math.exp(-(((s - 0.12) / 0.06) ** 2)) + tense * 0.06 * Math.exp(-(((s - 0.36) / 0.06) ** 2));
      const w = width(s) * bulge * (s < 0.35 ? breathe : 1), tH = topH(s) * bulge, bH = botH(s);
      for (let j = 0; j < M; j++) { const a = (j / (M - 1)) * 2 * PI, ca = Math.cos(a), sa = Math.sin(a);
        const x = Math.sign(ca) * Math.pow(Math.abs(ca), 0.85) * w, y = sa > 0 ? Math.pow(sa, 0.8) * tH : -Math.pow(-sa, 1.6) * bH, k = (i * M + j) * 3;
        pos[k] = fr.p.x + fr.r.x * x + fr.u.x * y; pos[k + 1] = fr.p.y + fr.r.y * x + fr.u.y * y; pos[k + 2] = fr.p.z + fr.r.z * x + fr.u.z * y; } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    // 3) the osteoderms
    let n = 0; const put = (i: number, off: number, hgt: number) => { const fr = frames[i], s = i / (N - 1), w = width(s), tH = topH(s);
      const p = fr.p.clone().addScaledVector(fr.r, off * w).addScaledVector(fr.u, tH * Math.sqrt(Math.max(0, 1 - off * off)) * 0.96);
      const basis = new THREE.Matrix4().makeBasis(fr.r.clone().negate(), fr.u, fr.t); q.setFromRotationMatrix(basis); sc.set(1, hgt, 1); m4.compose(p, q, sc); ridges.setMatrixAt(n++, m4); };
    for (let i = 1; i <= 12; i++) for (const o of [-0.42, -0.16, 0.16, 0.42]) put(i, o, 0.8 + 0.4 * (Math.abs(o) < 0.3 ? 1 : 0));
    for (let i = 13; i <= 24; i++) for (const o of [-0.35, 0.35]) put(i, o, 1.6 - (i - 13) * 0.05);
    for (let i = 25; i <= 34; i++) put(i, 0, 1.2 - (i - 25) * 0.08);
    ridges.count = n; ridges.instanceMatrix.needsUpdate = true;
    // 4) the head on the neck, with its own yaw / pitch / roll; the jaws
    const f0 = frames[0], basis = new THREE.Matrix4().makeBasis(f0.r.clone().negate(), f0.u, f0.t); head.position.copy(f0.p).addScaledVector(f0.u, -0.02).addScaledVector(f0.t, -0.04);
    head.quaternion.setFromRotationMatrix(basis);
    head.rotateY(P.headYaw ?? 0); head.rotateX(-(P.headPitch ?? 0)); head.rotateZ(P.headRoll ?? 0);
    upper.rotation.x = -P.jaw * 0.35; lower.rotation.x = P.jaw * 0.6;
    for (const s of shines) { (s.material as THREE.SpriteMaterial).opacity = P.shine ?? 0; s.visible = (P.shine ?? 0) > 0.02; }
    // 5) legs: shoulders at joint 3, hips at joint 12
    legs.forEach((L, k) => { const front = k < 2, side = k % 2 ? 1 : -1, i = front ? 3 : 12, fr = frames[i], s = i / (N - 1);
      const root = fr.p.clone().addScaledVector(fr.r, side * width(s) * 0.82).addScaledVector(fr.u, -botH(s) * 0.25);
      let tgt: THREE.Vector3;
      if (P.legs === "reach" && front) tgt = v3(side < 0 ? (P.reachL ?? [0, 0, 0]) : (P.reachR ?? [0, 0, 0]));
      else if (P.legs === "walk") { const ph = (P.phase ?? 0) + (front ? 0 : PI) + (side > 0 ? PI : 0), sw = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
        tgt = root.clone().addScaledVector(fr.r, side * 0.42).addScaledVector(fr.t, 0.28 * sw).addScaledVector(fr.u, -0.42 + 0.12 * lift); }
      else tgt = root.clone().addScaledVector(fr.r, side * 0.18).addScaledVector(fr.t, -0.45).addScaledVector(fr.u, -0.05);   // tucked back along the body (swimming)
      const knee = root.clone().lerp(tgt, 0.5).addScaledVector(fr.r, side * 0.16).addScaledVector(fr.u, 0.12);
      place(L.a, root, knee, front ? 0.075 : 0.095); place(L.b, knee, tgt, front ? 0.055 : 0.07);
      L.f.position.copy(tgt); L.f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fr.r.clone().negate(), fr.u, fr.t)); L.f.rotateY(side * 0.5 + (P.legs === "tuck" ? PI * 0.9 : 0)); });
    return frames;
  }
  return { g, update, frames, head, lower };
}

/** the outline of the jaw (the palate / the tongue), in the head's x-z plane */
function jawShape(hw: (t: number) => number, LH: number) {
  const s = new THREE.Shape(), K = 20; s.moveTo(-hw(0) * 0.85, -0.04 + 0.0);
  for (let i = 0; i <= K; i++) { const t = i / K; s.lineTo(-hw(t) * 0.85, t * LH - 0.04); }
  for (let i = K; i >= 0; i--) { const t = i / K; s.lineTo(hw(t) * 0.85, t * LH - 0.04); }
  return s;
}
