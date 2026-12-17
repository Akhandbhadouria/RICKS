// rickenbacker · THE SETS (SET.md): set A, three WWII inflatable rafts tied together in the open Pacific. No land in view.
// Everything moves as a pure function of F: the rafts ride the same waves the kit's sea paints (layout.seaH).
import * as THREE from "three";
import { Vegetation } from "../../kit/anime3d";
import { inkOutline } from "../../kit/ink";
import { ropeMat, catenary } from "../../kit/rope";
import { satin } from "../../kit/town/palette";
import { RAFTS, raftAt, seaH, type RaftSpec, PLACES, SENT, wordOf, EV, FLARES, SINK, finAt, planeAt, flareAt, gullAt, inRaft } from "./layout";
import { haloTex } from "../../kit/film/lights";
import { mountField } from "./sets_field";
import { mountMemory } from "./sets_memory";
import { mountEnd } from "./sets_end";

/** painted rubber: yellow-orange with darker glued seams across the tube, a few patches and a faint cloth weave (canvas texture) */
const rubberTex = (seed: number) => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 128; const g = c.getContext("2d")!;
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  g.fillStyle = "#f2b625"; g.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? "255,220,120" : "200,130,20"},0.10)`; g.fillRect(rnd() * 1024, rnd() * 128, 3 + rnd() * 10, 1 + rnd() * 2); }
  // a light band along the top of the tube (sun-faded) and a darker one underneath (wet)
  const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, "rgba(255,236,170,0.35)"); v.addColorStop(0.45, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(150,80,10,0.35)");
  g.fillStyle = v; g.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 12; i++) { const x = (i + 0.5) * (1024 / 12); g.fillStyle = "rgba(170,100,10,0.55)"; g.fillRect(x - 3, 0, 6, 128); g.fillStyle = "rgba(255,230,150,0.4)"; g.fillRect(x + 3, 0, 2, 128); }
  for (let i = 0; i < 3; i++) { const x = rnd() * 1000, y = 20 + rnd() * 60; g.fillStyle = "#e39a1a"; g.beginPath(); g.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "rgba(120,60,0,0.6)"; g.lineWidth = 2; g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
/** canvas floor: grey-blue rubberised cloth with a stitched seam down the middle */
const floorTex = () => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#8c8a78"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) { g.fillStyle = y % 8 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)"; g.fillRect(0, y, 256, 2); }
  g.strokeStyle = "rgba(40,50,60,0.5)"; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

/** one raft, built in its own frame (x along its length, y up, z across); the tube's lowest point sits at y = 0 */
const buildRaft = (r: RaftSpec, seed: number) => {
  const g = new THREE.Group(), N = 64, pts: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; // a superellipse: straighter sides, rounded ends (like a real raft)
    const cx = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.8), sz = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.8);
    pts.push(new THREE.Vector3(cx * r.a, r.r, sz * r.b)); }
  const path = new THREE.CatmullRomCurve3(pts, true, "centripetal");
  const tex = rubberTex(seed); tex.repeat.set(1, 1);
  const rubber = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0, envMapIntensity: 0.8 });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 160, r.r, 20, true), rubber); tube.castShadow = tube.receiveShadow = true; g.add(tube);
  // the floor: a flat sheet a little above the tube's bottom, sagging slightly (it holds men and water)
  const shape = new THREE.Shape(); pts.forEach((p, i) => (i ? shape.lineTo(p.x * 0.98, p.z * 0.98) : shape.moveTo(p.x * 0.98, p.z * 0.98)));
  const fg = new THREE.ShapeGeometry(shape, 24); fg.rotateX(Math.PI / 2);
  { const P = fg.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / r.a, w = P.getZ(i) / r.b; P.setY(i, 0.11 - 0.03 * Math.max(0, 1 - u * u - w * w)); } fg.computeVertexNormals(); }
  const fm = floorTex(); fm.wrapS = fm.wrapT = THREE.RepeatWrapping; fm.repeat.set(r.a, r.b);
  const floor = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: fm, roughness: 0.85, side: THREE.DoubleSide })); floor.receiveShadow = true; g.add(floor);
  // the lifeline: a rope in loops round the outside of the tube, held by small patches every ~0.5 m
  const rope = ropeMat("#d9c79a", { pitch: 0.03 }), loops: THREE.Vector3[] = [], M = Math.round(path.getLength() / 0.5);
  for (let i = 0; i <= M * 8; i++) { const u = (i / (M * 8)) % 1, p = path.getPointAt(u), n = new THREE.Vector3(p.x / r.a, 0, p.z / r.b).normalize();
    const k = (i % 8) / 8, sag = Math.sin(k * Math.PI); loops.push(p.clone().addScaledVector(n, r.r * (1.02 + 0.25 * sag)).add(new THREE.Vector3(0, -0.02 - 0.12 * sag, 0))); }
  const lifeline = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loops, true), loops.length * 2, 0.016, 6, true), rope); lifeline.castShadow = true; lifeline.userData.noInk = true; g.add(lifeline);
  const patch = satin("#d8901a");
  for (let i = 0; i < M; i++) { const u = i / M, p = path.getPointAt(u), n = new THREE.Vector3(p.x / r.a, 0, p.z / r.b).normalize();
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.02), patch); m.position.copy(p).addScaledVector(n, r.r * 0.98); m.position.y -= 0.02; m.lookAt(m.position.clone().add(n)); g.add(m); }
  // the inflation valve (brass) on one side and a hand grab at each end
  const brass = new THREE.MeshStandardMaterial({ color: "#c9a13e", metalness: 0.7, roughness: 0.35 });
  { const p = path.getPointAt(0.22), v = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.06, 12), brass); v.position.copy(p); v.position.y += r.r * 0.98; g.add(v); }
  inkOutline(g, { width: 0.012, min: 1.5, max: 4, filter: (m) => !m.userData.noInk });
  return { g, path };
};

/** the props that live in the rafts (SET.md A): oranges, knife, flare pistol, fishing line, two paddles. Shown in place here; the
 *  acting moves them into hands on their words later */
const buildProps = (r: RaftSpec) => {
  const g = new THREE.Group(), orange = new THREE.MeshStandardMaterial({ color: "#f07a12", roughness: 0.62 });
  const peel = (() => { let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280); const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!; x.fillStyle = "#f07a12"; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? "255,170,60" : "190,80,0"},0.35)`; x.fillRect(rnd() * 128, rnd() * 128, 2, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  orange.map = peel;
  const oranges: THREE.Group[] = [];
  for (const [x, z] of [[0.0, 0.1], [0.08, -0.02], [-0.06, -0.1], [0.06, 0.12]] as const) { const og = new THREE.Group(), o = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 14), orange); o.position.set(x * r.a, 0.135, z); o.castShadow = true; og.add(o);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 6), new THREE.MeshStandardMaterial({ color: "#5d7a2a" })); st.position.set(x * r.a, 0.182, z); og.add(st); g.add(og); oranges.push(og); }
  let gun!: THREE.Group, knife!: THREE.Group, line!: THREE.Mesh;
  // the flare pistol: a short fat barrel, a grip, a trigger guard (dark steel + wood)
  const steel = new THREE.MeshStandardMaterial({ color: "#3a3f46", metalness: 0.75, roughness: 0.4 }), wood = new THREE.MeshStandardMaterial({ color: "#7a4a26", roughness: 0.7 });
  { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.2, 16), steel); b.rotation.z = Math.PI / 2; b.position.set(0.06, 0.04, 0); p.add(b);
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.03), wood); gr.position.set(-0.05, -0.02, 0); gr.rotation.z = -0.35; p.add(gr);
    const tg = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 14, Math.PI), steel); tg.position.set(-0.01, 0.0, 0); tg.rotation.z = Math.PI; p.add(tg);
    p.position.set(-0.45 * r.a, 0.13, 0.18); p.rotation.y = 0.6; p.traverse((m) => ((m as THREE.Mesh).castShadow = true)); g.add(p); gun = p; }
  // the knife: steel blade, wooden handle
  { const k = new THREE.Group(); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.004, 0.025), new THREE.MeshStandardMaterial({ color: "#c8ced6", metalness: 0.9, roughness: 0.2 })); bl.position.x = 0.07; k.add(bl);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 10), wood); h.rotation.z = Math.PI / 2; h.position.x = -0.05; k.add(h); k.position.set(0.15 * r.a, 0.118, -0.25); k.rotation.y = 1.9; g.add(k); knife = k; }
  // the fishing line: a small coil of white line with a hook
  { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 120; i++) { const a = i * 0.32, rr = 0.07 - i * 0.00025; pts.push(new THREE.Vector3(Math.cos(a) * rr, 0.115 + (i % 30) * 0.0003, Math.sin(a) * rr)); }
    const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.0025, 5), new THREE.MeshStandardMaterial({ color: "#f2f0e8", roughness: 0.6 })); c.position.set(-0.1 * r.a, 0, -0.28); c.userData.noInk = true; g.add(c); line = c; }
  // two aluminium paddles laid along the side
  const alu = new THREE.MeshStandardMaterial({ color: "#a9b3bd", metalness: 0.8, roughness: 0.35 });
  for (const side of [1, -1]) { const p = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 10), alu); sh.rotation.z = Math.PI / 2; p.add(sh);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.14), alu); bl.position.x = 0.55; p.add(bl); p.position.set(-0.05, 0.16, side * r.b * 0.72); p.rotation.y = side * 0.05; p.rotation.x = side * 0.25; g.add(p); }
  inkOutline(g, { width: 0.006, min: 1.2, max: 3, filter: (m) => !m.userData.noInk });
  return { g, oranges, gun, knife, line };
};
/** a glowing dot with a halo (flares, sparks) */
const glow = (col: string, size: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: col, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true })); s.scale.setScalar(size); return s; };
/** the shark fin: a curved dark triangle, half in the water */
const buildFin = () => { const s = new THREE.Shape(); s.moveTo(-0.3, 0); s.quadraticCurveTo(-0.05, 0.2, 0.12, 0.62); s.quadraticCurveTo(0.12, 0.3, 0.3, 0); s.lineTo(-0.3, 0);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: "#4a5866", roughness: 0.45 }));
  m.geometry.translate(0, -0.08, -0.025); const g = new THREE.Group(); g.add(m); inkOutline(g, { width: 0.01, min: 1.5, max: 4 }); return g; };
/** the distant search plane: a dark silhouette (a speck at 700+ m; set B's real B-17 model replaces it if it ever comes close) */
const buildSpeck = () => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: "#3d4656", fog: false });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.5, 20, 8), m); body.rotation.z = Math.PI / 2; g.add(body);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 32), m); g.add(wing); const tail = new THREE.Mesh(new THREE.BoxGeometry(2.5, 4, 0.3), m); tail.position.set(-9, 2, 0); g.add(tail);
  const ht = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.25, 10), m); ht.position.set(-9, 0.5, 0); g.add(ht); return g; };
/** the gull in flight (before it lands; once on his head the hand-prop gull takes over) */
const buildFlyingGull = () => { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: "#f6f4ee", roughness: 0.6 }), gr = new THREE.MeshStandardMaterial({ color: "#a9b0b8", roughness: 0.6 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), w); b.scale.set(1, 0.85, 1.7); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), w); h.position.set(0, 0.05, 0.13); g.add(h);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 6), new THREE.MeshStandardMaterial({ color: "#e8b33a" })); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.045, 0.19); g.add(beak);
  const wings = [1, -1].map((sx) => { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.12), gr); m.position.x = sx * 0.21; p.add(m); p.position.x = sx * 0.04; g.add(p); return p; });
  inkOutline(g, { width: 0.008, min: 1.2, max: 3 }); return { g, wings }; };

export const mountSets = (root: THREE.Group) => {
  const field = mountField(root), memory = mountMemory(root), endSets = mountEnd(root);
  // painted cumulus all round the horizon, 500-1400 m out (open sea: no land anywhere)
  const V = new Vegetation(root);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + 0.2 * Math.sin(i * 3.1), d = 650 + 420 * ((i * 37) % 10) / 10;
    V.cloud(30 + i, [PLACES.rafts[0] + Math.cos(a) * d, 120 + 60 * ((i * 13) % 5) / 5, PLACES.rafts[2] + Math.sin(a) * d], 260 + 140 * ((i * 7) % 4) / 4); }
  const kit = buildProps(RAFTS[0]), SENT23 = SENT[23], SENT30 = SENT[30], SENT34 = SENT[34], SENT36 = SENT[36], wordOfOr = { taken: wordOf(30, "oranges") };
  const rafts = RAFTS.map((r, i) => { const b = buildRaft(r, 3 + i); if (r.id === "eddie") b.g.add(kit.g); root.add(b.g); return { r, ...b }; });
  // the tow ropes (line 36): they lie slack under the water until "rope", then pull tight; each is cut when its raft leaves
  const towMat = ropeMat("#cdb98a", { pitch: 0.03 }), tows: THREE.Mesh[] = [[0, 1], [0, 2]].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), towMat); m.castShadow = true; root.add(m); return m; });
  const end = (k: number, sgn: number, F: number) => { const { r } = rafts[k], p = raftAt(r, F); return new THREE.Vector3(p.pos[0] + Math.cos(p.yaw) * (r.a + r.r * 0.9) * sgn, p.pos[1] + r.r * 1.6, p.pos[2] - Math.sin(p.yaw) * (r.a + r.r * 0.9) * sgn); };
  const fin = buildFin(); root.add(fin);
  const speck = buildSpeck(); root.add(speck);
  const flares = FLARES.map(() => { const s = glow("#ff4a2a", 3.2); root.add(s); return s; });
  const trails = FLARES.map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: "#f3efe8", transparent: true, opacity: 0.55, depthWrite: false })); root.add(m); return m; });
  const gull = buildFlyingGull(); root.add(gull.g);
  // where the bomber sank: a churning foam patch and rising bubbles (lines 23-29)
  const swirl = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshBasicMaterial({ color: "#f4fbff", transparent: true, opacity: 0.0, depthWrite: false }));
  swirl.rotation.x = -Math.PI / 2; root.add(swirl);
  const bubbles = Array.from({ length: 26 }, (_, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.08 + 0.05 * ((i * 7) % 5) / 5, 10, 8), new THREE.MeshStandardMaterial({ color: "#e6f7ff", roughness: 0.1, transparent: true, opacity: 0.8 })); root.add(b); return b; });
  // the medical kit that sinks when the pilot's raft flips (line 84)
  const med = new THREE.Group(); { const a = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.2), new THREE.MeshStandardMaterial({ color: "#e9e4d6", roughness: 0.7 }));
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.202), new THREE.MeshStandardMaterial({ color: "#c22a2a" })), c2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.202), c1.material); med.add(a, c1, c2); inkOutline(med, { width: 0.008 }); root.add(med); }
  // two fish jump on "fish" and "Two"
  const fish = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), new THREE.MeshStandardMaterial({ color: "#7fa6b8", roughness: 0.3, metalness: 0.5 })); m.scale.set(0.5, 0.6, 2.4); root.add(m); return m; });
  // rain: streaks in a box that follows the camera (lines 79-84)
  const RN = 1400, rainGeo = new THREE.BufferGeometry(), rp = new Float32Array(RN * 6); rainGeo.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: "#cfe0ff", transparent: true, opacity: 0.55, depthWrite: false })); rain.frustumCulled = false; root.add(rain);
  const RS = Array.from({ length: RN }, (_, i) => [((i * 7919) % 1000) / 1000, ((i * 104729) % 1000) / 1000, ((i * 1299709) % 1000) / 1000]);
  const ramp = (F: number, a: number, b: number) => Math.max(0, Math.min(1, (F - a) / (b - a)));
  return { update: (F: number, night: number, cam: THREE.Camera) => {
    const t = F / 30;
    for (const { r, g } of rafts) { const p = raftAt(r, F); g.position.set(...p.pos); g.rotation.set(0, 0, 0); g.rotateY(p.yaw); g.rotateZ(p.pitch); g.rotateX(-p.roll); }
    // the ropes: slack and sunk before "rope"; cut on "loose" (small raft) and when the second raft drifts (105)
    const tight = ramp(F, EV.tie - 10, EV.tie + 14);
    [[0, 1, 1, -1, EV.drift2], [0, -1, 2, 1, EV.loose]].forEach(([a, sa, b, sb, cut], i) => { const A = end(a, sa, F); let B = end(b, sb, F);
      if (F >= cut) { const k = Math.min(1, (F - cut) / 20); B = A.clone().lerp(B, 0.35 * (1 - k)).add(new THREE.Vector3(0.6, -0.6 * k, 0.4)); }
      const pts = catenary([A.x, A.y, A.z], [B.x, B.y, B.z], 0.06 + 0.5 * (1 - tight), 14).map((p) => { p.y = Math.max(p.y, Math.min(seaH(p.x, p.z, t) + 0.05, p.y + 0.6 * tight)); return p; });
      tows[i].geometry.dispose(); tows[i].geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.02, 6); });
    // the floor props: the oranges go one by one, the knife / gun / line leave the floor while a hand holds them
    const nOr = F < wordOfOr.taken ? 4 : F < EV.night1[1] ? 3 : F < EV.mean ? 2 : F < EV.orangeGone - 20 ? 1 : 0;
    kit.oranges.forEach((o, i) => (o.visible = i < nOr));
    kit.knife.visible = !(F >= SENT34 && F < SENT36);
    kit.gun.visible = !(F >= EV.plane[0] + 40 && F < EV.mean - 20);
    kit.line.visible = !(F >= EV.hook - 30 && F < EV.storm[0]);
    // the shark fin, circling (night) then gone under
    { const on = F >= EV.shark[0] && F < EV.shark[1]; fin.visible = on; if (on) { const p = finAt(F), p2 = finAt(F + 1); fin.position.set(p[0], seaH(p[0], p[2], t) - 0.25 * (1 - ramp(F, EV.shark[0], EV.shark[0] + 20)) - 0.4 * ramp(F, EV.shark[1] - 20, EV.shark[1]), p[2]); fin.rotation.y = Math.atan2(p2[0] - p[0], p2[2] - p[2]) - Math.PI / 2; } }
    // the plane far away
    { const on = F >= EV.plane[0] && F < EV.plane[1]; speck.visible = on; if (on) { const p = planeAt(F); speck.position.set(...p); speck.rotation.y = -0.09; } }
    // flares: a red burning ball and a white smoke trail behind it
    FLARES.forEach((f0, i) => { const p = flareAt(f0, F), s = flares[i], tr = trails[i]; s.visible = tr.visible = !!p; if (!p) return;
      const hand = inRaft("eddie", -0.62, 1.1, 0.3, F); s.position.set(hand[0] + p[0], p[1], hand[2] + p[2]); s.scale.setScalar(2.2 + 1.2 * Math.sin(F * 1.7 + i));
      const pts: THREE.Vector3[] = []; for (let k = 0; k <= 12; k++) { const q = flareAt(f0, F - k * 4); if (!q) break; pts.push(new THREE.Vector3(hand[0] + q[0], q[1], hand[2] + q[2])); }
      if (pts.length > 1) { tr.geometry.dispose(); tr.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.12, 5); } else tr.visible = false; });
    // the gull in flight, until it lands on his head
    { const on = F >= EV.gullIn - 200 && F < EV.gullLand; gull.g.visible = on; if (on) { const p = gullAt(F), q = gullAt(F + 1); gull.g.position.set(...p); gull.g.lookAt(q[0], q[1], q[2]);
      const flap = F > EV.gullLand - 25 ? 0.9 * Math.sin(F * 1.1) : 0.35 * Math.sin(F * 0.4); gull.wings[0].rotation.z = flap; gull.wings[1].rotation.z = -flap; } }
    // the bomber's grave: foam and bubbles fade out after the tail goes under
    { const k = 1 - ramp(F, EV.sink + 60, SENT30 + 120), on = F >= EV.sink - 10 && k > 0; swirl.visible = on; (swirl.material as THREE.MeshBasicMaterial).opacity = 0.65 * k * ramp(F, EV.sink - 10, EV.sink + 20);
      swirl.position.set(SINK[0], seaH(SINK[0], SINK[2], t) + 0.03, SINK[2]);
      bubbles.forEach((b, i) => { b.visible = on; const ph = ((F * 0.02 + i * 0.137) % 1), a = i * 2.4; b.position.set(SINK[0] + Math.cos(a) * 1.8 * ((i % 5) / 5), seaH(SINK[0], SINK[2], t) - 0.3 + ph * 0.5, SINK[2] + Math.sin(a) * 1.8 * ((i % 7) / 7)); b.scale.setScalar(k * (1 - ph)); }); }
    // the medical kit: tips out on "flips", floats, sinks on "kit"
    { const on = F >= EV.flip && F < EV.kit + 90; med.visible = on; if (on) { const p = inRaft("cherry", 0.2, 0, -1.1, EV.flip), s = ramp(F, EV.kit - 10, EV.kit + 80); med.position.set(p[0] + 0.3 * ramp(F, EV.flip, EV.flip + 20), seaH(p[0], p[2], t) - 0.05 - 1.6 * s, p[2] - 0.5 * ramp(F, EV.flip, EV.flip + 20)); med.rotation.set(0.4 * s, 0.6, 0.3 * Math.sin(F * 0.1) + s); } }
    // fish jumps beside Eddie's raft
    [EV.fish1, EV.fish2].forEach((f0, i) => { const k = (F - f0 + 8) / 22, m = fish[i]; m.visible = k > 0 && k < 1; if (!m.visible) return; const base = inRaft("eddie", 0.4 + i * 0.5, 0, -1.4 - i * 0.3, f0);
      m.position.set(base[0], seaH(base[0], base[2], t) + 0.9 * Math.sin(Math.PI * k), base[2] - 0.6 * k); m.rotation.set(-1.2 + 2.4 * k, 0.3, 0); });
    // rain around the camera
    { const k = ramp(F, EV.rain - 10, EV.rain + 20) * (1 - ramp(F, EV.storm[1] - 40, EV.storm[1])); rain.visible = k > 0;
      if (k > 0) { const c = cam.position, n = Math.round(RN * k); for (let i = 0; i < RN; i++) { const [a, b, d] = RS[i], fall = ((b + t * 1.9) % 1), x = c.x + (a - 0.5) * 24, z = c.z + (d - 0.5) * 24, y = c.y + 9 - fall * 18, o = i * 6;
        if (i >= n) { rp.fill(0, o, o + 6); continue; } rp[o] = x; rp[o + 1] = y; rp[o + 2] = z; rp[o + 3] = x + 0.05; rp[o + 4] = y - 0.55; rp[o + 5] = z + 0.02; } rainGeo.attributes.position.needsUpdate = true; } }
    field.update(F, night, cam); memory.update(F, night, cam); endSets.update(F);
    V.update(F, cam, { tint: "#" + new THREE.Color("#ffffff").lerp(new THREE.Color("#7f95d8"), night).getHexString() });
  } };
};
