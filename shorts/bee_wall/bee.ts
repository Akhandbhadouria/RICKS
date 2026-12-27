// bee_wall · THE HONEYBEE (Apis mellifera), worker and queen, for the real world of this film: nothing outlined, nothing flat. A chitin abdomen of overlapping rings with amber and black bands,
// a furry thorax and head (single hairs), long compound eyes, elbowed antennae, six jointed legs, pollen on a worker's hind legs, four veined glassy wings.
//   const b = new Bee({ queen: true, size: 0.02 }); root.add(b.group);  every frame: b.update(F, { fly: 0..1 })
// Model space: z = forward, y = up, one unit = the length of a worker. The queen is longer, with a pointed amber abdomen and wings that reach only half of it.
import * as THREE from "three";
const { sin, cos, PI, abs, max, min, pow, floor } = Math, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), sm = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** a skin over rings along a path: at(t) = centre, half width, half height, colour */
function skin(rings: number, sides: number, at: (t: number, a: number) => { p: THREE.Vector3; c: THREE.Color }) {
  const pos: number[] = [], col: number[] = [], ix: number[] = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= sides; j++) { const { p, c } = at(i / rings, (j / sides) * 2 * PI); pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/** a jointed leg or antenna: a tube whose thickness changes from joint to joint */
function limb(points: THREE.Vector3[], r: number[], c0: string, c1: string) {
  const path = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.12), f = path.computeFrenetFrames(60), a = new THREE.Color(c0), b = new THREE.Color(c1), n = r.length - 1;
  return skin(60, 10, (t, q) => { const i = min(n - 1, floor(t * n)), k = t * n - i, w = r[i] + (r[i + 1] - r[i]) * sm(0, 1, k), knot = 1 + 0.22 * Math.exp(-pow(min(k, 1 - k) / 0.07, 2)), e = t > 0.995 || t < 0.005 ? 0.2 : 1, j = Math.round(t * 60), p = path.getPoint(t);
    return { p: p.addScaledVector(f.normals[j], cos(q) * w * knot * e).addScaledVector(f.binormals[j], sin(q) * w * knot * e), c: a.clone().lerp(b, t) }; });
}
/** single hairs standing on a body: thin triangles bent backwards */
function fur(n: number, seed: number, on: (u: number, v: number) => { p: THREE.Vector3; n: THREE.Vector3 }, len: number, tones: string[], thick = 0.0022) {
  const q = rnd(seed), pos: number[] = [], col: number[] = [], cs = tones.map((t) => new THREE.Color(t));
  for (let i = 0; i < n; i++) { const { p, n: d } = on(q(), q()), l = len * (0.6 + 0.7 * q()), dir = d.clone().add(V((q() - 0.5) * 0.7, (q() - 0.5) * 0.7, (q() - 0.5) * 0.7 - 0.25)).normalize(), side = V(q() - 0.5, q() - 0.5, q() - 0.5).cross(dir).normalize().multiplyScalar(thick), tip = p.clone().addScaledVector(dir, l), c = cs[floor(q() * cs.length)], k = 0.55 + 0.25 * q();
    for (const [w, s] of [[p.clone().add(side), k], [p.clone().sub(side), k], [tip, 1.15]] as const) { pos.push(w.x, w.y, w.z); col.push(c.r * s, c.g * s, c.b * s); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
/** the wing's veins, drawn once; x along the wing, y across */
let VEINS: THREE.CanvasTexture | null = null;
function veins() {
  if (VEINS) return VEINS; const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d")!; g.fillStyle = "rgba(226,206,170,.20)"; g.fillRect(0, 0, 1024, 512); g.lineCap = "round"; g.strokeStyle = "rgba(74,42,20,.95)";
  const line = (w: number, ...p: number[]) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
  line(13, 0, 236, 330, 70, 800, 82); line(8, 0, 250, 330, 130, 640, 120); line(7, 0, 262, 260, 240, 520, 250); line(6, 0, 280, 240, 350, 470, 396); line(6, 520, 250, 700, 232, 860, 270); line(5, 640, 120, 760, 190, 860, 180);
  line(5, 330, 118, 350, 190, 322, 246); line(5, 520, 122, 560, 180, 520, 250); line(5, 640, 120, 680, 180, 650, 240); line(5, 400, 246, 440, 320, 420, 372); line(5, 520, 250, 590, 330, 640, 400); line(4, 760, 190, 770, 230, 750, 244);
  VEINS = new THREE.CanvasTexture(c); VEINS.colorSpace = THREE.SRGBColorSpace; VEINS.anisotropy = 16; return VEINS;
}
function wing(L: number, W: number) {
  const s = new THREE.Shape(); s.moveTo(0, 0.02 * W); s.bezierCurveTo(0.30 * L, 0.42 * W, 0.70 * L, 0.46 * W, 0.93 * L, 0.30 * W); s.bezierCurveTo(1.02 * L, 0.16 * W, 0.98 * L, -0.16 * W, 0.80 * L, -0.40 * W); s.bezierCurveTo(0.60 * L, -0.60 * W, 0.30 * L, -0.42 * W, 0, -0.03 * W);
  const g = new THREE.ShapeGeometry(s, 40), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / L, y = p.getY(i) / W; uv.setXY(i, x, 0.55 + y * 0.95); p.setZ(i, 0.05 * L * x * x + 0.012 * L * sin(y * 14) * x); } g.computeVertexNormals(); return g;
}

export class Bee {
  readonly group = new THREE.Group(); private wings: { g: THREE.Group; side: number; hind: boolean }[] = [];
  constructor(o: { queen?: boolean; /** length of a worker in metres; the queen is longer at the same number */ size?: number } = {}) {
    const Q = !!o.queen, body = new THREE.Group(); this.group.add(body); this.group.scale.setScalar(o.size ?? 0.015);
    const chitin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.3, side: THREE.DoubleSide }), hair = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
    const add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D = body) => { const x = new THREE.Mesh(g, m); to.add(x); return x; };
    // the abdomen: six rings that overlap toward the tail, each amber in front and dark at its hind edge
    const AL = Q ? 0.92 : 0.54, R = Q ? 0.150 : 0.165, amber = new THREE.Color(Q ? "#c4711f" : "#d08a22"), dark = new THREE.Color(Q ? "#4a2110" : "#1d120c"), pale = new THREE.Color("#ecd49a"), belly = new THREE.Color(Q ? "#d79a4e" : "#a8752f");
    const N = 6, half = (t: number) => R * pow(sin(PI * pow(min(1, t * 0.985 + 0.015), Q ? 0.62 : 0.72)), Q ? 0.62 : 0.56) * (Q ? 1 - 0.22 * t : 1), mid = (t: number) => V(0, 0.005 - (Q ? 0.10 : 0.13) * t * t, -0.155 - AL * t);
    const ab = (t: number, a: number) => { const f = (t * N) % 1, r = half(t) * (1 + 0.05 * f - 0.05 * sm(0.93, 1, f)), up = cos(a), c = amber.clone(); c.lerp(dark, sm(Q ? 0.70 : 0.42, Q ? 0.86 : 0.58, f) * (Q ? 0.75 : 1)); if (!Q) c.lerp(pale, 0.75 * sm(0.10, 0.02, f) * sm(0.02, 0.10, t)); c.lerp(dark, sm(0.80, 0.97, t) * (Q ? 0.45 : 0.9)); c.lerp(belly, 0.7 * sm(-0.35, -0.8, up));
      return { p: mid(t).add(V(sin(a) * r, up * r * 0.94, 0)), c }; };
    add(skin(220, 48, ab), chitin);
    // thorax and head: chitin below, fur above
    const tho = (th: number, a: number) => V(sin(th) * cos(a) * 0.152, sin(th) * sin(a) * 0.145 + 0.012, cos(th) * 0.165), black = new THREE.Color("#2a1a10");
    add(skin(40, 40, (t, a) => ({ p: tho(t * PI, a), c: black })), chitin);
    const HZ = 0.245, hd = (th: number, a: number) => { const y = sin(th) * sin(a), x = sin(th) * cos(a), w = 0.128 * (1 - 0.30 * sm(0.1, -1, y)); return V(x * w, y * 0.118 - 0.022, HZ + cos(th) * 0.070); };
    add(skin(40, 40, (t, a) => ({ p: hd(t * PI, a), c: black })), chitin);
    const tones = Q ? ["#8a5a2a", "#a87838", "#6a4220"] : ["#c79a4e", "#e0bd78", "#a5762f", "#8a5e2a"], O = V(0, 0.012, 0), OH = V(0, -0.022, HZ);
    add(fur(Q ? 11000 : 17000, 7, (u, v) => { const p = tho(Math.acos(1 - 2 * u), v * 2 * PI); return { p, n: p.clone().sub(O).normalize() }; }, Q ? 0.040 : 0.062, tones), hair);
    add(fur(Q ? 3200 : 5000, 11, (u, v) => { let a = v * 2 * PI; if (abs(cos(a)) > 0.8) a += 0.8; const p = hd(Math.acos(1 - 2 * u), a); return { p, n: p.clone().sub(OH).normalize() }; }, Q ? 0.022 : 0.034, tones), hair);
    add(fur(Q ? 2600 : 6000, 13, (u, v) => { const t = Q ? 0.01 + u * u * 0.30 : u < 0.6 ? 0.02 + u * 0.25 : 0.03 + (u - 0.6) * 2.1, a = v * 2 * PI, p = ab(t, a).p; return { p, n: p.clone().sub(mid(t)).normalize().add(V(0, 0, -1.3)).normalize() }; }, Q ? 0.016 : 0.034, tones, 0.0016), hair);
    // eyes, three small eyes on top, jaws, antennae
    const eye = new THREE.MeshPhysicalMaterial({ color: "#150d0c", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color("#7a5236") }), E = new THREE.SphereGeometry(1, 36, 28);
    for (const m of [1, -1]) { const e = add(E, eye); e.scale.set(0.034, 0.080, 0.052); e.position.set(m * 0.098, 0.002, HZ + 0.012); e.rotation.set(0.1, m * 0.35, m * 0.20);
      const o3 = add(E, eye); o3.scale.setScalar(0.010); o3.position.set(m * 0.020, 0.098, HZ + 0.030);
      add(limb([V(m * 0.022, 0.004, HZ + 0.066), V(m * 0.045, 0.060, HZ + 0.115), V(m * 0.066, 0.108, HZ + 0.140), V(m * 0.090, 0.085, HZ + 0.215), V(m * 0.108, 0.030, HZ + 0.285)], [0.0095, 0.0085, 0.0100, 0.0105, 0.0090], "#2a1a12", "#5a3a22"), chitin);
      add(limb([V(m * 0.045, -0.112, HZ + 0.030), V(m * 0.034, -0.142, HZ + 0.052), V(m * 0.006, -0.158, HZ + 0.060)], [0.016, 0.014, 0.006], "#5a3218", "#8a5526"), chitin); }
    // legs: hip, thigh, shin, foot; a worker's hind shin carries the pollen
    const lc = Q ? ["#8a4a1c", "#b8712e"] : ["#22150e", "#4a2e1a"];
    for (const m of [1, -1]) { const leg = (z: number, x: number, zf: number, up: number, r: number) => limb([V(m * 0.055, -0.095, z), V(m * x * 0.55, -0.075 + up, z + zf * 0.35), V(m * x * 0.95, -0.165, z + zf * 0.72), V(m * x * 1.05, -0.262, z + zf * 0.90), V(m * x * 1.14, -0.272, z + zf * 1.18)], [0.020 * r, 0.026 * r, 0.021 * r, 0.014 * r, 0.008], lc[0], lc[1]);
      add(leg(0.085, 0.215, 0.185, 0, 0.9), chitin); add(leg(-0.010, 0.275, 0.010, 0.01, 1), chitin); add(leg(-0.095, 0.250, -0.270, 0.03, 1.35), chitin);
      if (!Q) { const c = [new THREE.Color("#e08a12"), new THREE.Color("#f3b52e")], q = rnd(m > 0 ? 5 : 6), lump = Array.from({ length: 7 }, () => [q() * 6, q() * 6, q() * 6]);
        const g = skin(30, 30, (t, a) => { const th = t * PI, d = V(sin(th) * cos(a), sin(th) * sin(a), cos(th)), k = 1 + 0.10 * lump.reduce((s, l) => s + sin(d.x * 5 + l[0]) * sin(d.y * 5 + l[1]) * sin(d.z * 5 + l[2]), 0); return { p: V(d.x * 0.036 * k, d.y * 0.052 * k, d.z * 0.044 * k), c: c[0].clone().lerp(c[1], min(1, max(0, 0.5 + (k - 1) * 3))) }; });
        const p = add(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); p.position.set(m * 0.258, -0.190, -0.310); } }
    // wings: long fore wing over a short hind wing
    const glass = new THREE.MeshPhysicalMaterial({ map: veins(), transparent: true, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.1, iridescence: 0.7, iridescenceIOR: 1.35, side: THREE.DoubleSide, depthWrite: false });
    for (const side of [1, -1]) for (const hind of [false, true]) { const g = new THREE.Group(), w = add(wing(hind ? 0.42 : 0.60, hind ? 0.16 : 0.21), glass, g); w.rotation.x = PI / 2; if (side < 0) g.scale.x = -1; const pivot = new THREE.Group(); pivot.position.set(side * 0.085, hind ? 0.105 : 0.120, hind ? -0.055 : 0.015); pivot.add(g); body.add(pivot); this.wings.push({ g: pivot, side, hind }); }
    this.group.traverse((x) => { x.userData.noInk = x.userData.vqSkip = true; const m = x as THREE.Mesh; if (m.isMesh) m.castShadow = m.material !== glass; }); this.update(0);
  }
  /** fly 0 = wings folded over the back, 1 = beating (a blur of strokes, wide open) */
  update(F: number, o: { fly?: number } = {}) { const k = o.fly ?? 0; for (const w of this.wings) { const back = (w.hind ? 1.22 : 1.12) * (1 - k) + (w.hind ? 0.42 : 0.10) * k, beat = k * (0.25 + 0.85 * sin(F * 2.7 + (w.hind ? 0.3 : 0))); w.g.rotation.set(0, w.side * back, w.side * (0.10 * (1 - k) + beat), "YZX"); } }
}
