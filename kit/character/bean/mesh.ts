// Geometry of the NoCodeHack characters (engine/core.py, engine/characters/__init__.py, Apache-2.0, see NOTICE), ported to TypeScript.
// Same rings, same order, same numbers: test/bean_checks.ts compares every vertex with the Python original.
import { CLOTH, LOCKS, SKIRT, SLOT, dressBody, dressHead, torso, type Look } from "./look";
import { LIMB_CLOTH, RETRO, bodyFold, depth, limbCloth } from "./fabric"; import { lockGrid, strands, HairBuffer, type Flow, type HairStore } from "./strands";
const HEAD_R = [0,0.042343,0.08394,0.123087,0.160778,0.195907,0.228741,0.259698,0.288471,0.315352,0.340652,0.364395,0.386804,0.408319,0.428577,0.4471,0.463858,0.480104,0.493825,0.502662,0.509091,0.512796,0.511276,0.50497,0.497125,0.489633,0.481133,0.471452,0.460436,0.447606,0.432976,0.416743,0.399099,0.379398,0.357473,0.333775,0.30872,0.282694,0.256018,0.227853,0.198155,0.167392,0.135992,0.104425,0.073466,0.045402,0.03073];
export type V = [number, number, number];
export type M3 = [number, number, number, number, number, number, number, number, number];   // row major
const { sin, cos, PI, hypot, max, min, abs, exp } = Math;
export const rot = (a: number): M3 => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)], tilt = (a: number): M3 => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)], roll = (a: number): M3 => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1], I3: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export const mul = (...m: M3[]): M3 => m.reduce((a, b) => { const o = [] as unknown as M3; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; });
export const ap = (m: M3, v: V): V => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export const add3 = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub3 = (a: V, b: V): V => add3(a, b, -1), mul3 = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k], cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V): V => mul3(a, 1 / max(hypot(...a), 1e-10)), mix3 = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const line = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
type Grid = V[][];
const lathe = (r: number[], y: number[], n: number): Grid => { const a = line(0, 2 * PI, n); return r.map((q, i) => a.map((t): V => [q * sin(t), y[i], q * cos(t)])); };
const align = (y0: V): M3 => { const y = unit(y0), x = unit(cross(y, abs(y[2]) < 0.97 ? [0, 0, 1] : [1, 0, 0])), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
function normals(p: Grid, closed = true): Grid { const R = p.length, C = p[0].length; return p.map((row, i) => row.map((_, j) => { const h = j === 0 || (closed && j === C - 1) ? sub3(row[1], closed ? row[C - 2] : row[0]) : j === C - 1 ? sub3(row[j], row[j - 1]) : sub3(row[j + 1], row[j - 1]), d = i === 0 ? sub3(p[1][j], p[0][j]) : i === R - 1 ? sub3(p[i][j], p[i - 1][j]) : sub3(p[i + 1][j], p[i - 1][j]); return unit(cross(h, d)); })); }
const balls = new Map<string, Grid>(); const roundmesh = (n: number, m: number) => { const k = n + "," + m; let g = balls.get(k); if (!g) balls.set(k, g = lathe(line(-PI / 2, PI / 2, m).map(cos), line(-PI / 2, PI / 2, m).map(sin), n)); return g; };

/** interleaved vertex: position 3, normal 3, local paint coordinate 3, material kind, seed */
export class Mesh {
  v: number[] = []; i: number[] = []; count = 0; soles: [V, V][] = []; /** natural hair (strands.ts): set for a person with Look.strands */ cloth = false; hair?: { eye: V; store: HairStore; id: number; out: HairBuffer };
  add(p: Grid, k: number, c = 0, o: { n?: Grid; uv?: Grid; closed?: boolean; flow?: Flow | null; /** -1 deep in a fold .. 1 on a ridge */ fold?: number[][] } = {}) {
    const n = o.n ?? normals(p, o.closed ?? true), R = p.length, C = p[0].length, uv = o.uv ?? p;
    for (let a = 0; a < R; a++) for (let b = 0; b < C; b++) this.v.push(...p[a][b], ...n[a][b], ...uv[a][b], k, o.fold ? c + 0.5 + 0.45 * o.fold[a][b] : c);
    for (let a = 0; a < R - 1; a++) for (let b = 0; b < C - 1; b++) { const q = this.count + a * C + b; this.i.push(q, q + 1, q + C, q + C, q + 1, q + C + 1); }
    this.count += R * C;
    // the ink line is a pushed-out shell (kind 3): wider under the chin, thinner on top
    if (k === 4 || k === 5 || k === 6 || k === 7 || k === 15 || k >= CLOTH && k <= SKIRT || k === LIMB_CLOTH) this.add(p.map((r, a) => r.map((q, b) => add3(q, n[a][b], k === 4 ? 0.037 - 0.016 * n[a][b][1] + 0.012 * n[a][b][0] : k === LOCKS && this.hair ? 0.009 : k === 6 || k === 7 || k === LOCKS ? 0.023 : k === CLOTH || k === SKIRT || k === LIMB_CLOTH ? (this.cloth ? 0.025 : 0.018) : 0.031))), 3, 0, { n });
    if (k === LOCKS && this.hair && o.flow) strands(this.hair.out, p, n, { closed: o.closed, ...o.flow }, this.hair.id++, this.hair.store, this.hair.eye);
  }
  ball(pos: V, size: number | V, k: number, c = 0, R = I3, n = 15, m = 10, flow?: Partial<Flow>) { const s: V = typeof size === "number" ? [size, size, size] : size, q = roundmesh(n, m); this.add(q.map((r) => r.map((v) => add3(ap(R, [v[0] * s[0], v[1] * s[1], v[2] * s[2]]), pos))), k, c, { n: q.map((r) => r.map((v) => ap(R, unit([v[0] / s[0], v[1] / s[1], v[2] / s[2]])))), uv: this.cloth && k === CLOTH ? q.map((r) => r.map((v): V => [v[0] * s[0], v[1] * s[1], v[2] * s[2]])) : q }); if (k === LOCKS && this.hair) { const g = lockGrid(pos, s, R); strands(this.hair.out, g.p, g.n, { root: 0, tip: 8, clumps: 14, least: 0.55, ...flow }, this.hair.id++, this.hair.store, this.hair.eye); } }
  rod(a: V, b: V, r: number, k: number, c = 0, n = 12) { const d = sub3(b, a), A = align(d); this.add(lathe([r, r], [0, hypot(...d)], n).map((w) => w.map((v) => add3(ap(A, v), a))), k, c); }
  /** soft limb: a tube on a parabola through the displaced midpoint */
  leg(a: V, joint: V, b: V, side: number, r = 0.029, k = 8, t0 = 0, t1 = 1, flare = 0) {
    const bend = sub3(joint, mul3(add3(a, b), 0.5)), ang = line(0, 2 * PI, 15), P: Grid = [], N: Grid = [];
    for (const t of line(t0, t1, 17)) { const c = add3(mix3(a, b, t), bend, 4 * t * (1 - t)), axis = unit(add3(sub3(b, a), bend, 4 * (1 - 2 * t))), x = unit(cross(axis, [0, 0, 1])), z = cross(x, axis), n = ang.map((q): V => add3(mul3(x, sin(q)), z, cos(q))); N.push(n); P.push(n.map((q) => add3(c, q, r + flare * (1 - (t - t0) / (t1 - t0))))); }
    this.add(P, k, side, { n: N, uv: P });
  }
  shape(p: V, r: number[], h: number[], k: number, c = 0, R = I3, n = 37, depth = 1, flow?: Flow) { const q = lathe(r, h, n).map((w) => w.map((v): V => [v[0], v[1], v[2] * depth])); this.add(q.map((w) => w.map((v) => add3(ap(R, v), p))), k, c, { uv: q, flow }); }
}

export const STYLES = ["curl", "knit", "swept", "plain"] as const; export type Style = typeof STYLES[number];
export const WHO: Record<Style, number> = { curl: 13, knit: 14, swept: 15, plain: 16 };
export interface BeanSpec { name: string; style: Style; skin: string; body: string; clothes: string; hair: string; hat: string; cheek: string; eyes: string; mouth: string; ratio: number; /** hair, outfit and accessories (look.ts); without it the bean is one of the four reference silhouettes */ look?: Look; /** THE CHANNEL'S MAIN CHARACTER: BeanStage draws the 3D figure of kit/character/lead/lead.ts in this outfit (a key of OUTFITS); the other fields only describe him, so that nobody else is dressed like him */ main?: "nineties" | "hoodie"; /** body and clothes only: lead.ts puts the main character's own head on it */ headless?: boolean; /** smaller than a grown-up (a child 0.7): BeanStage scales the figure about the world's origin, so write this person's poses in units of dScale * size (their own peopleKit). Missing = 1, drawn exactly as before */ size?: number; /** not a human (a monster, an alien): multiplies the warm skin of face and limbs, so the figure keeps everybody's soft shading. Missing = [1, 1, 1], drawn exactly as before */ tint?: [number, number, number]; /** "scary": a ghost's face (hollow uneven eyes, torn grin full of teeth) and claws instead of the everyday face */ face?: "scary" }
/** THE SKIN of every bean (the owner's choice, 2026-12-26): a white face that turns lavender below and on the shaded side, dark brown arms and legs.
 *  material.ts paints it when `skin` is exactly this; any other colour (a ghost, an alien) keeps the older shading */
export const PAPER = "#ffffff", /** the owner's warm skin (2026-12-26), the main character's: face, arms, hands and legs, shaded #FEF3B6 to #FDCF9E in material.ts */ WARM = "#fcd6a3", BLUSH = "#fea4a8";
const base: BeanSpec = { name: "", style: "plain", skin: PAPER, body: "#287d99", clothes: "#fff0ca", hair: "#301c30", hat: "#246776", cheek: BLUSH, eyes: "#251533", mouth: "#271425", ratio: 1.05 };
export const spec = (o: Partial<BeanSpec>): BeanSpec => ({ ...base, ...o });
export const dew = spec({ name: "Dew", style: "curl", body: "#207a98", clothes: "#ff993f", ratio: 1.08 }), pip = spec({ name: "Pip", style: "knit", body: "#b94634", clothes: "#fff2cf", hat: "#34898b", ratio: 1.07 }), ren = spec({ name: "Ren", style: "swept", body: "#344d79", clothes: "#ffbd4f", hair: "#301b2a", ratio: 1.06 });

const HY = line(0, PI, 47).map((a) => -0.508 * cos(a)), SKULL = lathe(HEAD_R, HY, 73).map((r) => r.map((v): V => [v[0], v[1], v[2] * 0.974])), SKULL_UV = SKULL.map((r) => r.map((v): V => [v[0] / 0.51, v[1] / 0.47, v[2] / 0.49])), CHEEK = HY.map((y) => exp(-(((y + 0.208) / 0.154) ** 2)));
/** the head is resculpted for the lens: the receding cheek is pushed out in a turned view, fading to nothing from the front */
function skull(m: Mesh, head: V, H: M3, who: number, s: BeanSpec, eye: V) {
  const e = unit(sub3(eye, head)), view: V = [H[0] * e[0] + H[3] * e[1] + H[6] * e[2], H[1] * e[0] + H[4] * e[1] + H[7] * e[2], H[2] * e[0] + H[5] * e[1] + H[8] * e[2]], ac = unit([view[2], 0, -view[0]]), turn = -view[0];
  m.add(SKULL.map((r, i) => r.map((q) => { const side = q[0] * ac[0] + q[1] * ac[1] + q[2] * ac[2], b = CHEEK[i] * (0.023 * turn + 0.011 * side + 0.034 * side * turn ** 2) + 0.007 * sin(8 * q[1] + who) * abs(side); return add3(ap(H, [(q[0] + b * ac[0]) * 0.962 * s.ratio / 1.05, (q[1] + b * ac[1] + 0.019 * q[0] * sin(who * 2 + 0.6)) * 0.935, (q[2] + b * ac[2]) * 0.962]), head); })), 4, 0, { uv: SKULL_UV });
}
const HAIR = (() => { const a = line(0, 2 * PI, 81), L = a.map((t) => Math.acos((0.295 + 0.026 * cos(4 * t - 0.8) - 0.305 * (1 - cos(t)) - 0.12 * exp(-(((cos(t) - 0.34) / 0.14) ** 2))) / 0.53)); const q: Grid = line(0, 1, 16).map((u) => a.map((t, j): V => [0.546 * sin(u * L[j]) * sin(t), 0.535 * cos(u * L[j]), 0.525 * sin(u * L[j]) * cos(t)])).reverse(); return [q[0].map((v) => mul3(v, 0.865)), ...q]; })();

/** joint positions and frames of a bean. Hands and feet are world points, in the order right (-1), left (+1) */
export interface BeanPose { hip: V; B: M3; H: M3; feet: { ankle: V; toe: V; knee?: V }[]; hands: V[]; elbows?: V[]; eye: V; hair?: number; hem?: number }
const stores = new WeakMap<BeanSpec, HairStore>();
export function buildBean(s: BeanSpec, p: BeanPose) {
  const m = new Mesh(), L = s.look, who = L ? 0 : WHO[s.style], { hip, B, H } = p, w = L?.build ?? 0.36, body = (x: number, y: number, z: number) => add3(ap(B, [x, y, z]), hip), head = body(0, 1.49, 0.082), h = (x: number, y: number, z: number) => add3(ap(H, [x, y, z]), head);
  if (L?.strands) { let store = stores.get(s); if (!store) { stores.set(s, store = new Map()); // the strands are drawn in one fixed pose, so every render tab gets the same hair
    buildBean(s, { hip: [0, 1.4, 0], B: I3, H: I3, feet: [-1, 1].map((d) => ({ ankle: [d * 0.17, 0.04, 0] as V, toe: [d * 0.2, 0.04, 0.2] as V })), hands: [[-0.5, 1.46, 0.1], [0.5, 1.46, 0.1]], eye: [0, 2.5, 9] }); }
    m.hair = { eye: p.eye, store, id: 1, out: new HairBuffer() }; }
  if (L?.fabric) { m.cloth = true; const Y = [0, 0.003, 0.026, 0.067, ...Array.from({ length: 34 }, (_, i) => 0.09 + i * 0.0273), 1.02, 1.06, 1.1, 1.136], A = line(0, 2 * PI, 73), uv = Y.map((y) => A.map((t): V => [torso(y) * w * sin(t), y, torso(y) * w * cos(t) * 0.84])), fold = Y.map((y) => A.map((t) => bodyFold(L, t, y)));
    m.add(Y.map((y, i) => A.map((t, j) => { const r = torso(y) * w + fold[i][j]; return body(r * sin(t), y, r * cos(t) * 0.84); })), 5, 0, { uv, fold: fold.map((r) => r.map((d) => depth(d, 0.008))) }); }
  else m.shape(hip, [0.009, 0.54, 0.78, 0.953, 1.056, 1.01, 0.934, 0.87, 0.61, 0.001].map((r) => r * w), [0, 0.003, 0.026, 0.067, 0.25, 0.53, 0.9, 1.02, 1.1, 1.136], 5, 0, B, 33, 0.84);
  if (!s.headless) skull(m, head, H, L ? 15 : who, s, p.eye);
  if (L) { const thighs = [-1, 1].map((d) => body(d * 0.144, 0.06, 0)), F = { head, H, hip, B, w, ratio: s.ratio, hair: p.hair ?? 0, hem: p.hem ?? 0, thighs, knees: p.feet.map((f, i) => f.knee ?? mix3(thighs[i], f.ankle, 0.5)), ankles: p.feet.map((f) => f.ankle) }; if (!s.headless) dressHead(m, L, F); dressBody(m, L, F); }
  if (who === 13) { let prev = h(0, 0.448, 0); for (const a of line(0, 1.6 * PI, 24)) { const tip = h(0.095 - 0.094 * cos(a) * exp(-0.15 * a), 0.574 + 0.087 * sin(a) * exp(-0.12 * a), 0); m.rod(prev, tip, 0.022, 17, 0, 9); m.ball(tip, 0.022, 17, 0, I3, 8, 6); prev = tip; } }
  if (who === 14) { m.shape(head, [0.01, 0.5, 0.477, 0.39, 0.29, 0.145, 0.01], [0.199, 0.2, 0.323, 0.445, 0.501, 0.534, 0.54], 6, 0, H, 49); m.shape(head, [0.01, 0.51, 0.51, 0.499, 0.01], [0.171, 0.171, 0.229, 0.311, 0.311], 7, 0, H, 49); }
  if (who === 15) { m.add(HAIR.map((r) => r.map((v) => add3(ap(H, v), head))), 6, 0, { uv: HAIR }); for (const d of [-1, 1]) m.ball(h(d * 0.185 + 0.041, 0.349 - 0.031 * d, 0.24), [0.277 - 0.046 * d, 0.129, 0.222], 6, 0, mul(H, roll(-d * 0.364)), 33, 17); }
  /** trousers, shorts, sleeves: with fabric a tube with folds that turns with the body */
  const slim = !!L?.fabric && RETRO.includes(L.top) ? 0.72 : 1, wear = (a: V, j: V, b: V, d: number, slot: number, r: number, t0: number, t1: number, flare: number, arm: boolean) => { if (!L?.fabric) return m.leg(a, j, b, slot, r, CLOTH, t0, t1, flare); const q = limbCloth(a, j, b, r * slim, t0, t1, flare, B, { arm, side: d }); m.add(q.P, LIMB_CLOTH, slot, { uv: q.uv, fold: q.fold }); };
  [-1, 1].forEach((d, i) => {
    const f = p.feet[i], thigh = body(d * 0.144, 0.06, 0), toe = f.toe; m.leg(f.ankle, f.knee ?? mix3(thigh, f.ankle, 0.5), thigh, d); if (L) { m.rod(f.ankle, toe, 0.041, CLOTH, SLOT.shoes, 11); m.ball(toe, 0.041, CLOTH, SLOT.shoes, I3, 11, 9); m.ball(f.ankle, 0.041, CLOTH, SLOT.shoes, I3, 11, 9); if (L.bottom === "trousers") wear(f.ankle, f.knee ?? mix3(thigh, f.ankle, 0.5), thigh, d, SLOT.bottom, 0.06, 0.06, 1, 0.012, false); if (L.bottom === "shorts") wear(f.ankle, f.knee ?? mix3(thigh, f.ankle, 0.5), thigh, d, SLOT.bottom, 0.08, 0.62, 1, 0.02, false); }
    else { m.rod(f.ankle, toe, 0.041, 8, d); m.ball(toe, 0.041, 8, d, I3, 9, 7); } m.soles.push([add3(f.ankle, [0, -0.041, 0]), add3(toe, [0, -0.041, 0])]);
    const sh = body(min(0.39, w * 0.92) * d, 0.872, 0.034), hand = p.hands[i], arm = unit(sub3(hand, sh)); const elbow = p.elbows?.[i] ?? add3(mul3(add3(sh, hand), 0.5), ap(B, [0.108 * d, hand[1] > hip[1] + 0.3 ? -0.18 : -0.02, -0.127])); m.leg(sh, elbow, hand, d, 0.032);
    if (L && L.sleeves !== "none") { wear(sh, elbow, hand, d, SLOT.sleeve, L.sleeves === "long" ? 0.05 : 0.072, 0, L.sleeves === "long" ? (L.fabric ? 0.9 : 0.86) : 0.36, L.sleeves === "long" ? 0.012 : -0.014, true); m.ball(sh, L.sleeves === "long" ? 0.066 : 0.064, CLOTH, SLOT.sleeve, B, 11, 9); }
    if (s.face === "scary") for (const a of [-0.55, -0.2, 0.15, 0.5]) { const dir = unit(add3(add3(arm, [B[0], B[3], B[6]], a), [B[2], B[5], B[8]], 0.25)); const l = 0.3 - 0.12 * abs(a), tip = add3(hand, dir, l); m.rod(hand, tip, 0.021, 8, 2, 9); m.ball(add3(hand, dir, l * 0.62), 0.027, 8, 2, I3, 9, 7); m.shape(tip, [0.023, 0.019, 0.001], [-0.012, 0.03, 0.13], 17, 0, align(dir), 9); }
    m.ball(hand, 0.083, 8, 2); m.ball(add3(add3(hand, [B[0], B[3], B[6]], -0.064 * d), [B[2], B[5], B[8]], 0.039), 0.042, 8, 2, I3, 10, 7); if (!L) m.ball(add3(hand, arm, -0.072), [0.071, 0.024, 0.071], 11, 1, align(arm), 12, 7); else if (L.sleeves === "long" && slim === 1) m.ball(add3(hand, arm, -0.082), [0.07, 0.026, 0.07], CLOTH, SLOT.inner, align(arm), 13, 7);
  });
  return { mesh: m, head };
}
/** the reference's own knee: midpoint pushed forward, more when the leg is slack */
export const softKnee = (thigh: V, ankle: V, A: M3, d: number, L = 1.36): V => add3(mul3(add3(thigh, ankle), 0.5), ap(A, [0.033 * d, 0, 0.081 + max(0, L - hypot(...sub3(thigh, ankle))) * 0.59]));
