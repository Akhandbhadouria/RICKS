// KIT · THE DEFAULT CHARACTER (approved 2026-12-13): 3D TOON after docs/toon_reference.webp:
// a big round peach head with a thick black outline, a swooping dark-brown hair mass in chunks, small black lidded eyes with a
// highlight, thick brows, a simple mouth; a jacket torso (clothes painted around it + 3D collar, sleeves, coat tails, gear),
// black stick limbs, black mitten gloves, chunky sneakers. Driven by the SAME Pose3 as the card characters (kit/character),
// so the acting tools (stance, walker, faceChange, the expression set) work unchanged.
// Proportions (head widths D, measured on the board's main model): head 1.0 · torso 1.0 · legs 1.0 + shoes 0.15 · total ≈ 3.1.
import * as THREE from "three";
import { ik2, type Pose3, type Face, type V3 } from "../skeleton";
import { setShapeMode, hash01, outline3, mat2, illustrate, outline2, headGeo2, faceCap2, torsoGeo2, torsoR2, contactShadow, finishCloth, addCostume, bodyBuild, type Build, buildHat, buildHair2, stroke, ink2, type Costume, type ToonHat, type Pattern, type Hair2 } from "./look2";
import { V5, V5_ENV_LIGHTING, RIG_V6, buildToonV5, type V5EnvPreset, type V5Lighting, type V5Mustache, type V5Hat } from "./look5";
/** v2: one clean white face for the whole cast (the user's choice; the scene's light tints it) */
export const FACE_TONE = "#F7F5F0";
export type { Costume, ToonHat } from "./look2";
export { V5, V5_ENV_LIGHTING, type V5EnvPreset, type V5Lighting, type V5Mustache, type V5Hat } from "./look5";

// ---------------- styles ----------------
export type Hair = "swoop" | "short" | "spiky" | "bob" | "bun" | "curly" | "ponytail" | "long" | "pigtails" | "receding" | "bald" | "none" | "widow";
export type Outfit = "jacket" | "hoodie" | "explorer" | "engineer" | "scientist" | "historical" | "futuristic" | "sheriff" | "miner" | "tycoon" | "railway" | "shirt" | "pinshirt" | "sweater" | "dress" | "prisoner" | "warden" | "guard" | "tech" | "soldier" | "vampire" | "hazmat" | "firefighter" | "puffer" | "biohoodie" | "saree" | "vest";
export type Shoe = "sneaker" | "redSneaker" | "boot" | "dress" | "tech";
export type Gear = "hardhat" | "goggles" | "glasses" | "visor" | "backpack" | "cape" | "coat" | "hood" | "toolbelt";
/** look: "v5" (approved 2026-12-14 v5.3: organic pebble-oval head, cool porcelain skin, flat 2D pill torso, slim stick limbs,
 *  L-bend feet, C-mitten hands, environment-aware cel-glow + chin AO; kit/character/toon/look5.ts), "v3", "v2", or "v1". */
/** "v6" = v5 + the tent_hideout R&D upgrades (iter17, approved 2026-12-15): same-hue cloth shadows with a crisp terminator and sheen,
 *  rounder fuller heads, thicker ink, features lower and tighter, flat white faces, bold redrawn hoodie/pinshirt/dress, key light from the sun. */
export type ToonLook = "v1" | "v2" | "v3" | "v5" | "v6" | "ric";
export interface ToonStyle { vectorPreview?: boolean; skin?: string; skinColor?: string; hair?: Hair; hairColor?: string; mustache?: V5Mustache; outfit?: Outfit; shoe?: Shoe; gear?: Gear[]; glasses?: boolean; sweat?: boolean; intenseEyes?: boolean; /** v5/v6: a girl's look: lashes + blush */ lashes?: boolean; /** v6: cape lined red with a standing collar, pointed ears, fangs (look5.ts) */ vampire?: boolean; /** v6 zombie types (look5.ts) */ zombie?: "classic" | "decayed" | "radiation" | "mutant" | "fire" | "frozen" | "swamp" | "infected" | "armored" | "boss"; torn?: boolean; skirtLen?: number; skirtFlare?: number; /** v5/v6: a flared skirt in this colour */ skirt?: string; /** v6: the dress outfit's colour */ dressColor?: string; /** v5/v6: a hair bow in this colour */ hairBow?: string; width?: number; pants?: string | null; seed?: number; /** v2: this character's own build (default: from its seed) */ build?: Build;
  look?: ToonLook; hat?: V5Hat | null; hatColor?: string; costume?: Costume; env?: V5EnvPreset; lighting?: V5Lighting; lightDir?: V3; night?: number }
export let DEFAULT_LOOK: ToonLook = "ric";
export const setDefaultLook = (l: ToonLook) => { DEFAULT_LOOK = l; };
/** keep a finished short on the look it was made with: every actor style without a look gets this one */
export const pinLook = <A extends { style: unknown }, R extends { actors: A[] }>(look: ToonLook, castAt: (F: number) => R) => (F: number): R => {
  const r = castAt(F); return { ...r, actors: r.actors.map((a) => ({ ...a, style: { look, ...(a.style as object) } })) }; };
/** pose extras the toon rig understands (all optional). handsWorld: the hand targets are exact world contacts (a hand on a
 *  rail, a rope, a rock) — by default they are moved down with the body (TOON.drop) so poses written for the card rig fit. */
export type ToonPose = Pose3 & { gripR?: "fist" | "point" | "open"; gripL?: "fist" | "point" | "open"; nod?: number; fx?: "pop" | "question" | null; brow?: number; handsWorld?: boolean };

// measured on the board: ≈ 2.4 heads tall (hair included): head 1.12 D wide, torso 0.95, legs 0.92 + chunky shoes
export const TOON = { headR: 0.56, torso: 0.95, upperArm: 0.4, forearm: 0.36, thigh: 0.46, shin: 0.46, limb: 0.05, ankleUp: 0.15, drop: 0.23, shoulderH: 0.8, shoulderX: 0.37, hipX: 0.15, width: 1.08, shoe: 1.25 };
/** look v3: the body sits only 0.05 D lower than the pose (v2: 0.23), on 1.1 D legs: props in a v3 hand use toonDrop(style) */
export const TOON3 = { drop: 0.05, thigh: 0.55, shin: 0.55 };
export const toonDrop = (s?: { look?: ToonLook }) => { const l = s?.look ?? DEFAULT_LOOK; return l === "ric" || l === "v5" || l === "v6" ? V5.drop : l === "v3" ? TOON3.drop : TOON.drop; };
export const SKINS = { peach: "#F2C9A6", light: "#F7D9C0", tan: "#D9A47A", brown: "#9C6A48", deep: "#6E4630" };

// ---------------- shared materials / geometry ----------------
const matCache = new Map<string, THREE.Material>();
const mat = (c: string, rough = 0.6, extra: Partial<THREE.MeshStandardMaterialParameters> = {}, key = "") => {
  const k = c + rough + key; let m = matCache.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0, ...extra }); matCache.set(k, m); }
  return m;
};
const INKC = "#141012";
/** inverted-hull ink: back faces pushed out along the normal in VIEW space, so the line is the same width on every part
 *  whatever its scale (0.011 m ≈ 0.022 D at the kit's D_SCALE 0.5) */
const outlineMat = (() => { let m: THREE.ShaderMaterial | null = null; return () => {
  if (m) return m; m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uInk: { value: 0.024 }, uCol: { value: new THREE.Color(INKC) } }, fragmentShader: "",
    vertexShader: "uniform float uInk; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uInk * (1.0 + 0.004 * -mv.z); gl_Position = projectionMatrix * mv; }" });
  m.fragmentShader = "uniform vec3 uCol;\nvoid main(){ gl_FragColor = vec4(uCol,1.0);\n#include <colorspace_fragment>\n}"; return m; }; })();
const G = {
  sphere: new THREE.SphereGeometry(1, 32, 22), cyl: new THREE.CylinderGeometry(1, 1, 1, 12, 1), ball: new THREE.SphereGeometry(1, 14, 10),
  torus: new THREE.TorusGeometry(1, 0.22, 10, 28),
};
/** a hair lock: a teardrop with its round root at the origin and its point along +y (length 1 + root radius 0.5) */
const LOCK = (() => { const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) { const y = -0.5 + (0.5 * i) / 8; pts.push(new THREE.Vector2(Math.max(0.001, Math.sqrt(Math.max(0, 0.25 - y * y))), y)); }   // round root
  for (let i = 1; i <= 14; i++) { const y = i / 14; pts.push(new THREE.Vector2(Math.max(0.001, 0.5 * Math.pow(1 - y, 0.75)), y * 0.85)); }                          // tapering to the point
  const g = new THREE.LatheGeometry(pts, 18); g.computeVertexNormals(); return g; })();
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const Y = new THREE.Vector3(0, 1, 0);

// ---------------- textures: clothes around the torso (u 0.5 = front, 0.25 = character's right), face decal ----------------
type Paint = (r: (u0: number, u1: number, v0: number, v1: number, c: string) => void, g: CanvasRenderingContext2D) => void;
const OUTFITS: Partial<Record<Outfit, { paint: Paint; glow?: Paint; sleeve: string; pants: string | null; shoe: Shoe; gear?: Gear[]; costume?: Costume; hat?: ToonHat }>> = {
  jacket: { sleeve: "#24426B", pants: null, shoe: "sneaker", paint: (r) => {
    r(0, 1, 0.3, 1, "#24426B"); r(0.445, 0.555, 0.32, 1, "#F1EEE8"); r(0.437, 0.447, 0.3, 0.97, "#F2B01E"); r(0.553, 0.563, 0.3, 0.97, "#F2B01E");
    r(0, 1, 0.3, 0.315, "#F2B01E"); r(0.6, 0.635, 0.72, 0.78, "#F2B01E"); r(0.605, 0.63, 0.735, 0.765, "#24426B"); r(0.585, 0.65, 0.45, 0.46, "#1b3354");
    r(0, 1, 0.235, 0.3, "#1C1C20"); r(0.475, 0.525, 0.23, 0.305, "#E9B323"); r(0.487, 0.513, 0.25, 0.285, "#1C1C20"); r(0, 1, 0, 0.235, "#2E4A75"); r(0.495, 0.505, 0, 0.12, "#25406a"); } },
  hoodie: { sleeve: "#C8322E", pants: "#6B6E6A", shoe: "redSneaker", gear: ["hood"], paint: (r) => {
    r(0, 1, 0.26, 1, "#C8322E"); r(0, 1, 0.26, 0.31, "#A82824"); r(0.41, 0.59, 0.34, 0.5, "#B22B27"); r(0.475, 0.482, 0.72, 0.9, "#F4F0E8"); r(0.518, 0.525, 0.72, 0.9, "#F4F0E8");
    r(0.597, 0.627, 0.74, 0.77, "#F4F0E8"); r(0, 1, 0, 0.26, "#6B6E6A"); } },
  explorer: { sleeve: "#B88A55", pants: "#6E6A55", shoe: "boot", gear: ["goggles", "backpack"], paint: (r) => {
    r(0, 1, 0.28, 1, "#B88A55"); r(0.455, 0.545, 0.3, 1, "#6F7448"); r(0.37, 0.43, 0.6, 0.72, "#9E7444"); r(0.57, 0.63, 0.6, 0.72, "#9E7444"); r(0.37, 0.43, 0.7, 0.72, "#7d5a33"); r(0.57, 0.63, 0.7, 0.72, "#7d5a33");
    r(0.3, 0.33, 0.3, 1, "#5a4128"); r(0.67, 0.7, 0.3, 1, "#5a4128"); r(0, 1, 0.22, 0.28, "#4E3620"); r(0.48, 0.52, 0.215, 0.285, "#C9A040"); r(0, 1, 0, 0.22, "#6E6A55"); } },
  engineer: { sleeve: "#2B3F66", pants: "#3A5A8A", shoe: "boot", gear: ["hardhat", "toolbelt"], paint: (r) => {
    r(0, 1, 0.28, 1, "#2B3F66"); r(0, 0.46, 0.3, 0.93, "#F07A1E"); r(0.54, 1, 0.3, 0.93, "#F07A1E"); r(0, 0.46, 0.47, 0.51, "#E8E6B0"); r(0.54, 1, 0.47, 0.51, "#E8E6B0");
    r(0, 0.46, 0.66, 0.7, "#E8E6B0"); r(0.54, 1, 0.66, 0.7, "#E8E6B0"); r(0.2, 0.26, 0.3, 0.93, "#F07A1E"); r(0, 1, 0.22, 0.29, "#6B4423"); r(0.48, 0.52, 0.215, 0.295, "#C9A040"); r(0, 1, 0, 0.22, "#3A5A8A"); } },
  scientist: { sleeve: "#F3F3F0", pants: "#2A2A30", shoe: "dress", gear: ["glasses", "coat"], paint: (r) => {
    r(0, 1, 0, 1, "#F3F3F0"); r(0.465, 0.535, 0.5, 1, "#2B3F66"); r(0.492, 0.508, 0.55, 0.96, "#8E2B2B"); r(0.458, 0.466, 0.3, 1, "#cfcfca"); r(0.534, 0.542, 0.3, 1, "#cfcfca");
    r(0.6, 0.64, 0.7, 0.74, "#d9d9d4"); r(0.36, 0.42, 0.33, 0.43, "#e2e2dd"); r(0.58, 0.64, 0.33, 0.43, "#e2e2dd"); } },
  historical: { sleeve: "#8A5530", pants: "#3B2A20", shoe: "boot", gear: ["cape"], paint: (r) => {
    r(0, 1, 0, 1, "#8A5530"); r(0.47, 0.53, 0.3, 0.88, "#3E2A1E"); for (let i = 0; i < 5; i++) { r(0.445, 0.455, 0.36 + i * 0.11, 0.38 + i * 0.11, "#E2B64A"); r(0.545, 0.555, 0.36 + i * 0.11, 0.38 + i * 0.11, "#E2B64A"); }
    r(0, 1, 0.86, 1, "#B8302A"); r(0, 1, 0.26, 0.31, "#2B1D15"); r(0.48, 0.52, 0.255, 0.315, "#D9A845"); } },
  futuristic: { sleeve: "#1A1C22", pants: "#1A1C22", shoe: "tech", gear: ["visor"], paint: (r) => { r(0, 1, 0, 1, "#1A1C22"); r(0.3, 0.7, 0.35, 0.8, "#22252d"); },
    glow: (r) => { r(0, 1, 0, 1, "#000000"); r(0.493, 0.507, 0.25, 0.95, "#39D4FF"); r(0.38, 0.62, 0.62, 0.635, "#39D4FF"); r(0.3, 0.31, 0.2, 0.9, "#39D4FF"); r(0.69, 0.7, 0.2, 0.9, "#39D4FF"); r(0, 1, 0.3, 0.31, "#2aa6cc"); } },
  // ---- role outfits (v2 details; they also render in v1 as painted cloth) ----
  /** a lawman: teal shirt, an open leather vest, a star badge, a bandana, a cowboy hat */
  sheriff: { sleeve: "#3E8C86", pants: "#4B4F63", shoe: "boot", hat: "cowboy", costume: { buttons: "#ece6d4", nButtons: 3, buttonFrom: 0.42, buttonTo: 0.74, belt: "#4a2f1c", buckle: "#c9ccd2", badge: "#e2b84a", scarf: "#a8322a", stitch: true }, paint: (r) => {
    r(0, 1, 0.2, 1, "#3E8C86"); r(0, 0.445, 0.26, 0.95, "#8A5A33"); r(0.555, 1, 0.26, 0.95, "#8A5A33"); r(0.43, 0.445, 0.26, 0.95, "#6d4526"); r(0.555, 0.57, 0.26, 0.95, "#6d4526");
    r(0, 1, 0.26, 0.29, "#6d4526"); r(0, 1, 0, 0.2, "#4B4F63"); } },
  /** a prospector: a plaid work shirt, suspenders, a chest pocket, a lamp hat */
  miner: { sleeve: "#A8402E", pants: "#5C4A3A", shoe: "boot", hat: "miner", costume: { buttons: "#e9e3d3", nButtons: 4, buttonFrom: 0.36, buttonTo: 0.8, suspenders: "#B98F4E", chestPocket: "#93382a", pattern: "plaid", patternColor: "#5e1f16", stitch: true }, paint: (r) => {
    r(0, 1, 0.22, 1, "#A8402E"); r(0.494, 0.506, 0.3, 0.9, "#93382a"); r(0, 1, 0, 0.22, "#5C4A3A"); } },
  /** a tycoon: a pinstriped charcoal coat over a white shirt and a green waistcoat, a watch chain, a buttonhole flower, a bowler */
  tycoon: { sleeve: "#2B2B33", pants: "#2B2B33", shoe: "dress", hat: "bowler", costume: { buttons: "#d8b24a", nButtons: 3, buttonFrom: 0.36, buttonTo: 0.56, lapels: "#22222a", tie: "#7a1f2a", chain: "#e0b84a", flower: "#c0283a", pattern: "pinstripe", patternColor: "#55556a", stitch: true }, paint: (r) => {
    r(0, 1, 0, 1, "#2B2B33"); r(0.425, 0.575, 0.3, 1, "#2F5A44"); r(0.46, 0.54, 0.6, 1, "#F1EEE6"); r(0, 1, 0, 0.2, "#26262d"); } },
  /** a railway hand: a checked shirt, denim overalls with a bib and straps, a neckerchief, a striped cap */
  /** a 1940s GI (added for ghost_army, 2026-12-15): olive field jacket, two flapped chest pockets, a webbing belt with a brass
   *  buckle, a shoulder patch on the left sleeve side; wear it with hat: "helmet" (look5.ts) */
  soldier: { sleeve: "#6E7B43", pants: "#5E6A3A", shoe: "boot", paint: (r) => {
    r(0, 1, 0.24, 1, "#6E7B43"); r(0.497, 0.503, 0.3, 0.95, "#56602f"); r(0, 1, 0.9, 1, "#7d8a50");
    r(0.37, 0.46, 0.6, 0.74, "#7f8c52"); r(0.54, 0.63, 0.6, 0.74, "#7f8c52"); r(0.37, 0.46, 0.7, 0.74, "#56602f"); r(0.54, 0.63, 0.7, 0.74, "#56602f");
    for (let i = 0; i < 4; i++) r(0.493, 0.507, 0.36 + i * 0.14, 0.39 + i * 0.14, "#3d4422");
    r(0.655, 0.765, 0.7, 0.88, "#2F5DA8"); r(0.68, 0.74, 0.74, 0.84, "#F2F0E6"); r(0.697, 0.723, 0.755, 0.825, "#C8302C");
    r(0, 1, 0.24, 0.3, "#C2AE78"); r(0.475, 0.525, 0.23, 0.31, "#D9B24A"); r(0.487, 0.513, 0.25, 0.29, "#8a6a22"); r(0, 1, 0, 0.24, "#5E6A3A"); } },
  railway: { sleeve: "#B9A27A", pants: "#3F5F8F", shoe: "boot", hat: "railcap", costume: { suspenders: "#3F5F8F", pockets: "#36527c", pocketH: 0.3, scarf: "#c0392b", pattern: "check", patternColor: "#9c8660", stitch: true }, paint: (r) => {
    r(0, 1, 0, 1, "#B9A27A"); r(0, 1, 0, 0.48, "#3F5F8F"); r(0.4, 0.6, 0.48, 0.84, "#3F5F8F"); r(0.43, 0.57, 0.62, 0.74, "#36527c"); } },
  // ---- everyday outfits in the reference frames' design language (plain colour, a white collar, a few clean details) ----
  /** a white button shirt, a red tie, a chest pocket, navy trousers, dark shoes */
  shirt: { sleeve: "#F1F0EA", pants: "#27324F", shoe: "dress", costume: { collar: "#FFFFFF", tie: "#C2272D", chestPocket: "#E4E2DA", buttons: "#CFCDC4", nButtons: 4, buttonFrom: 0.26, buttonTo: 0.66, stitch: true }, paint: (r) => {
    r(0, 1, 0.2, 1, "#F1F0EA"); r(0.497, 0.503, 0.2, 0.86, "#DAD8D0"); r(0, 1, 0, 0.2, "#27324F"); } },
  /** a pinstriped work shirt with a white collar, a chest pocket and a button placket, dark trousers, white shoes */
  pinshirt: { sleeve: "#E7852F", pants: "#262B40", shoe: "sneaker", costume: { collar: "#FBFAF5", chestPocket: "#D9772A", buttons: "#FBFAF5", nButtons: 5, buttonFrom: 0.24, buttonTo: 0.7, pattern: "pinstripe", patternColor: "#BE6420", stitch: true }, paint: (r) => {
    r(0, 1, 0.2, 1, "#E7852F"); r(0, 1, 0, 0.2, "#262B40"); } },
  /** a plain knit sweater with one bright band across the middle, dark trousers, white shoes */
  sweater: { sleeve: "#2F9A98", pants: "#262B40", shoe: "sneaker", costume: { band: "#F1C232", bandH: 0.42, stitch: true }, paint: (r) => {
    r(0, 1, 0.2, 1, "#2F9A98"); r(0, 1, 0.95, 1, "#2A8A88"); r(0, 1, 0, 0.2, "#262B40"); } },
  /** a simple dress: a sash at the waist and a band at the hem (the skirt is the coat gear) */
  dress: { sleeve: "#8A68C2", pants: "#2E2A3A", shoe: "dress", gear: ["coat"], costume: { band: "#E9B935", bandH: 0.36, stitch: true }, paint: (r) => {
    r(0, 1, 0, 1, "#8A68C2"); } },
};
/** v2 details for the original outfits (painted detail stays; these add the 3D parts and the stitching) */
const COSTUME2: Partial<Record<Outfit, Costume>> = {
  jacket: { stitch: true }, hoodie: { stitch: true },
  explorer: { belt: "#4E3620", buckle: "#C9A040", stitch: true },
  engineer: { belt: "#6B4423", buckle: "#C9A040", chestPocket: "#2B3F66", stitch: true },
  scientist: { pockets: "#ecece8", chestPocket: "#ecece8", stitch: true },
  historical: { buttons: "#E2B64A", buttonRows: 2, nButtons: 5, buttonFrom: 0.36, buttonTo: 0.8, stitch: true },
};
/** a role → a full costume (outfit, hat, hair, shoes): pass overrides for the character's own colours */
export const ROLES = {
  clerk: { outfit: "shirt", hair: "spiky", hairColor: "#1d1b22" }, shopkeeper: { outfit: "pinshirt", hair: "bob", hairColor: "#2a2830" },
  neighbour: { outfit: "sweater", hair: "curly", hairColor: "#2a2830" }, kid: { outfit: "dress", hair: "bun", hairColor: "#2a2830" },
  sheriff: { outfit: "sheriff", hair: "short", hairColor: "#3a2a1e" }, miner: { outfit: "miner", hair: "curly", hairColor: "#2B211D" },
  tycoon: { outfit: "tycoon", hair: "short", hairColor: "#9a9aa2" }, railway: { outfit: "railway", hair: "short", hairColor: "#5a3a22" },
  engineer: { outfit: "engineer", hair: "swoop" }, mayor: { outfit: "historical", hair: "short", hairColor: "#4a3a30", width: 1.12 },
  scientist: { outfit: "scientist", hair: "bob" }, explorer: { outfit: "explorer", hair: "spiky" }, tourist: { outfit: "hoodie", hair: "spiky" },
} as const satisfies Record<string, ToonStyle>;
export const roleStyle = (role: keyof typeof ROLES, o: ToonStyle = {}): ToonStyle => ({ ...(ROLES[role] as ToonStyle), ...o });
const texCache = new Map<string, THREE.Texture>();
const paintTex = (key: string, p: Paint, fabric = true, finish?: (g: CanvasRenderingContext2D) => void) => {
  let t = texCache.get(key); if (t) return t;
  const Z = finish ? 2 : 1;   // v2 cloth (it has a finish pass) paints at 2048 x 1024: sharper stitching, buttons, patterns
  const c = document.createElement("canvas"); c.width = 1024 * Z; c.height = 512 * Z; const g = c.getContext("2d")!; g.scale(Z, Z);
  const r = (u0: number, u1: number, v0: number, v1: number, col: string) => { g.fillStyle = col; g.fillRect(u0 * 1024, (1 - v1) * 512, (u1 - u0) * 1024, (v1 - v0) * 512); };
  p(r, g); g.setTransform(1, 0, 0, 1, 0, 0); finish?.(g); g.scale(Z, Z);
  if (fabric) { let s = 9; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 9000 * (finish ? 2 : 1); i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)"; g.fillRect(rnd() * 1024, rnd() * 512, finish ? 1 : 2, finish ? 1 : 2); } }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t); return t;
};

/** the face decal (canvas 512 = 1 D square in front of the head, y up). Reads the kit's Face so every expression constant works. */
const faceCache = new Map<string, THREE.CanvasTexture>();
function faceTexture(f: Face & { brow?: number }, skin: string, v2 = false, v3 = false) {
  const key = JSON.stringify([v2, v3, f.eyes, f.lid, f.blink, f.mouth, f.mouthScale, f.mouthTilt, f.mouthX, f.mouthOpen, f.brows, f.look, f.pupil, f.brow, skin].map((x) => typeof x === "number" ? Math.round(x * 40) / 40 : x));
  let t = faceCache.get(key); if (t) return t;
  if (faceCache.size > 400) { faceCache.forEach((x) => x.dispose()); faceCache.clear(); }
  const S = v2 ? 1024 : 512, c = document.createElement("canvas"); c.width = c.height = S;   // v2: 1024, crisper ink edges
  const g = c.getContext("2d")!;
  // units: 1 = the head diameter (the board's face: eyes 0.3 apart just above the middle, brows heavy, mouth small and low)
  const X = (x: number) => S / 2 + x * S, Yc = (y: number) => S / 2 - y * S, L = (d: number) => d * S;
  const ink = "#16110f", brow = "#33241c", mouthIn = "#6b1d22", tongue = "#e0626a";
  const look = f.look ?? [0, 0], blink = f.blink ?? 0, eyeY = (v3 ? 0.0 : 0.035) - (f.eyesY ?? 0), sep = v3 ? 0.172 : 0.16, lx = look[0] * 0.022, ly = -look[1] * 0.018;
  const shock = (f.pupil ?? 1) < 0.8 || f.eyes === "O";
  for (const side of [-1, 1]) {
    const cx = side * sep + lx, cy = eyeY + ly;
    g.save(); g.translate(X(cx), Yc(cy));
    if (f.eyes === "arc" || (f.eyes === "chevron")) {                        // happy closed / squeezed
      g.strokeStyle = ink; g.lineWidth = L(0.028); g.lineCap = "round"; g.beginPath();
      if (f.eyes === "arc") g.arc(0, L(0.02), L(0.055), Math.PI * 1.15, Math.PI * 1.85); else { g.moveTo(-side * L(0.05), -L(0.035)); g.lineTo(side * L(0.04), 0); g.lineTo(-side * L(0.05), L(0.035)); }
      g.stroke();
    } else if (f.eyes === "line" || blink > 0.85) { g.strokeStyle = ink; g.lineWidth = L(0.026); g.lineCap = "round"; g.beginPath(); g.moveTo(-L(0.05), 0); g.lineTo(L(0.05), 0); g.stroke(); }
    else {
      const rx = L(shock ? 0.058 : v3 ? 0.052 : v2 ? 0.046 : 0.08), ry = L(shock ? 0.074 : v3 ? 0.078 : v2 ? 0.058 : 0.094) * (1 - 0.85 * blink);   // v2: small dot eyes
      if (v3 && !shock) {   // v3 (docs/char_refs/ref_23_face.webp): a white oval with a thick ink rim, a black pupil low in the eye, the lid a bold line
        const ex = L(0.095), ey = L(0.082), lid = Math.min(1, Math.max(f.eyes === "moon" ? 0.45 : f.lid ?? 0.32, blink)), ang = (f.brows?.ang ?? 0) * 0.9, ly2 = -ey + 2 * ey * lid;
        g.save(); g.beginPath(); g.ellipse(0, 0, ex, ey, 0, 0, Math.PI * 2); g.clip();
        g.fillStyle = "#ffffff"; g.fillRect(-ex, -ey, 2 * ex, 2 * ey);
        g.fillStyle = ink; g.beginPath(); g.arc(look[0] * L(0.035), ey * 0.42 - look[1] * L(0.02), L(0.038), 0, Math.PI * 2); g.fill();
        if (lid > 0.02) { g.save(); g.rotate(side * ang); g.fillStyle = skin; g.fillRect(-ex * 2, -ey * 2, ex * 4, ey * 2 + ly2); g.restore(); }
        g.restore(); g.strokeStyle = ink; g.lineWidth = L(0.017); g.beginPath(); g.ellipse(0, 0, ex, ey, 0, 0, Math.PI * 2); g.stroke();
        if (lid > 0.02) { g.save(); g.beginPath(); g.ellipse(0, 0, ex * 1.12, ey * 1.4, 0, 0, Math.PI * 2); g.clip(); g.rotate(side * ang); g.lineWidth = L(0.02); g.beginPath(); g.moveTo(-ex * 1.1, ly2); g.quadraticCurveTo(0, ly2 - L(0.006), ex * 1.1, ly2); g.stroke(); g.restore(); }
      } else if (v2 && shock) {      // v2 shock: a big white eye with an ink rim and a small pupil that follows the look
        const sx = L(0.085), sy = L(0.105) * (1 - 0.85 * blink); g.fillStyle = "#fbf8f2"; g.beginPath(); g.ellipse(0, 0, sx, sy, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = ink; g.lineWidth = L(0.016); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(look[0] * L(0.03), -look[1] * L(0.03), L(0.03), 0, Math.PI * 2); g.fill(); } else {
      // the lid: a flat (or angry/sad slanted) cut across the top of the eye
      const lid = f.eyes === "moon" ? Math.max(0.45, f.lid ?? 0.45) : (f.lid ?? (shock ? 0 : 0.3)), ang = (f.brows?.ang ?? 0) * 0.9;
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.save(); g.clip();
      if (v2) {   // one clean ink shape: the ellipse cut flat by the lid, no skin painted over it (no ghost rim, no lid line)
        if (lid > 0.02) { g.rotate(side * ang); g.beginPath(); g.rect(-rx * 2, -ry + ry * 2 * lid, rx * 4, ry * 4); g.rotate(-side * ang); g.clip(); }
        g.fillStyle = ink; g.fillRect(-rx * 2, -ry * 2, rx * 4, ry * 4);
        if (v3 && lid > 0.05) { g.restore(); g.save(); g.rotate(side * ang); g.strokeStyle = ink; g.lineWidth = L(0.022); g.lineCap = "round"; g.beginPath(); g.moveTo(-rx * 1.35, -ry + ry * 2 * lid); g.lineTo(rx * 1.35, -ry + ry * 2 * lid); g.stroke(); g.restore(); g.save(); }   // v3: the lid as a bold line
      } else g.fillStyle = ink, g.fillRect(-rx, -ry, rx * 2, ry * 2);
      if (lid > 0.02 && !v2) { g.fillStyle = skin; g.save(); g.rotate(side * ang); g.fillRect(-rx * 2, -ry * 1.3, rx * 4, ry * (0.3 + 2 * lid)); g.restore();
        g.strokeStyle = ink; g.lineWidth = L(0.016); g.save(); g.rotate(side * ang); g.beginPath(); g.moveTo(-rx * 1.3, -ry + ry * 2 * lid - ry * 0.0); g.lineTo(rx * 1.3, -ry + ry * 2 * lid); g.stroke(); g.restore(); }
      g.restore();
      if (lid < 0.55 && !v2) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(rx * 0.35, -ry * 0.3 + ry * lid * 0.9, L(0.016), 0, Math.PI * 2); g.fill(); }
      }
    }
    g.restore();
    // brows: thick rounded bars; ang < 0 = angry (inner end down), > 0 = worried; brow (extra) = skew for "confused"
    const b = f.brows; if (b !== null) { const bk = v3 ? 1.5 : 1, ang = ((b?.ang ?? 0) + (f.brow ?? 0) * side * 0.5) * bk, hy = ((b?.height ?? 0) * 1.6 + (f.brow ?? 0) * side * 0.03) * bk;   // v3: brows travel further
      g.save(); g.translate(X(side * (v3 ? 0.172 : 0.165) + lx * 0.5), Yc((v3 ? 0.17 : 0.195) + hy + (v2 ? 0.01 : 0))); g.rotate(-side * ang * (v2 ? 1.3 : 1));
      if (v2) {   // a short, bold, rounded ink bar, gently arched (angled by the expression)
        const bl = v3 ? 0.09 : 0.065, cv = v3 ? 0.012 : 0.022; g.strokeStyle = ink; g.lineWidth = L(v3 ? 0.05 : 0.04); g.lineCap = "round"; g.beginPath(); g.moveTo(-L(bl), L(0.008)); g.quadraticCurveTo(0, -L(cv), L(bl), L(0.008)); g.stroke();
      } else { g.strokeStyle = brow; g.lineWidth = L(0.06); g.lineCap = "round"; g.beginPath(); g.moveTo(-L(0.085), L(0.01)); g.quadraticCurveTo(0, -L(0.024), L(0.085), L(0.01)); g.stroke(); }
      g.restore(); }
  }
  // mouth
  const ms = f.mouthScale ?? 1, mx = (f.mouthX ?? 0) + 0.025, my = v3 ? -0.215 : -0.17, open = f.mouthOpen ?? 0, w = (v3 ? 0.1 : 0.095) * ms;
  g.save(); g.translate(X(mx), Yc(my)); g.rotate(-(f.mouthTilt ?? 0) * 0.6); g.lineCap = "round"; g.lineJoin = "round";
  const D = (h: number) => { g.beginPath(); g.moveTo(-L(w), -L(0.01)); g.quadraticCurveTo(0, -L(0.03), L(w), -L(0.01)); g.quadraticCurveTo(L(w * 0.9), L(h), 0, L(h)); g.quadraticCurveTo(-L(w * 0.9), L(h), -L(w), -L(0.01)); g.closePath(); };
  const fillMouth = (h: number) => { D(h); g.fillStyle = mouthIn; g.fill(); g.save(); D(h); g.clip(); g.fillStyle = tongue; g.beginPath(); g.ellipse(0, L(h) * 1.05, L(w * 0.6), L(h * 0.5), 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ffffff"; g.fillRect(-L(w), -L(0.04), L(2 * w), L(0.035)); g.restore(); D(h); g.strokeStyle = ink; g.lineWidth = L(0.018); g.stroke(); };
  switch (f.mouth) {
    case "dsmile": case "smile": case "smirk": if (open > 0.3) fillMouth(0.05 + 0.06 * Math.min(1.6, open)); else { g.strokeStyle = ink; g.lineWidth = L(0.024); g.beginPath(); g.moveTo(-L(w), -L(0.01)); g.quadraticCurveTo(0, L(0.05 + 0.02 * open), L(w), -L(0.012)); g.stroke(); } break;
    case "laugh": if (v3) { const ww = L(w * 1.35), hh = L(0.11); g.beginPath(); g.moveTo(-ww, -L(0.01)); g.lineTo(ww, -L(0.01)); g.quadraticCurveTo(ww * 0.95, hh, 0, hh); g.quadraticCurveTo(-ww * 0.95, hh, -ww, -L(0.01)); g.closePath();
        g.fillStyle = mouthIn; g.fill(); g.save(); g.clip(); g.fillStyle = "#ffffff"; g.fillRect(-ww, -L(0.02), 2 * ww, hh * 0.62); g.strokeStyle = ink; g.lineWidth = L(0.008);
        for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * ww / 4, -L(0.02)); g.lineTo(i * ww / 4, hh * 0.6); g.stroke(); } g.beginPath(); g.moveTo(-ww, hh * 0.32); g.lineTo(ww, hh * 0.32); g.stroke(); g.restore();
        g.beginPath(); g.moveTo(-ww, -L(0.01)); g.lineTo(ww, -L(0.01)); g.quadraticCurveTo(ww * 0.95, hh, 0, hh); g.quadraticCurveTo(-ww * 0.95, hh, -ww, -L(0.01)); g.closePath(); g.strokeStyle = ink; g.lineWidth = L(0.02); g.stroke(); break; }
      fillMouth(0.13); break;
    case "dfrown": g.strokeStyle = ink; g.lineWidth = L(0.024); g.beginPath(); g.moveTo(-L(w * 0.8), L(0.02)); g.quadraticCurveTo(0, -L(0.03), L(w * 0.8), L(0.02)); g.stroke(); break;
    case "dopen": case "o": { const r = 0.026 + 0.03 * Math.min(1.4, open || 0.6); g.fillStyle = mouthIn; g.beginPath(); g.ellipse(0, 0, L(r * 0.8), L(r), 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = ink; g.lineWidth = L(0.016); g.stroke(); break; }
    case "wavy": g.strokeStyle = ink; g.lineWidth = L(0.022); g.beginPath(); for (let i = 0; i <= 12; i++) { const x = -w + (2 * w * i) / 12, y = 0.012 * Math.sin(i * 1.3); i ? g.lineTo(L(x), L(y)) : g.moveTo(L(x), L(y)); } g.stroke(); break;
    case "teeth": g.fillStyle = "#fff"; g.fillRect(-L(w), -L(0.025), L(2 * w), L(0.05)); g.strokeStyle = ink; g.lineWidth = L(0.016); g.strokeRect(-L(w), -L(0.025), L(2 * w), L(0.05)); g.beginPath(); g.moveTo(-L(w), 0); g.lineTo(L(w), 0); g.stroke(); break;
    default: g.strokeStyle = ink; g.lineWidth = L(v3 ? 0.03 : 0.024); g.beginPath(); g.moveTo(-L(w * (v3 ? 0.8 : 0.7)), 0); g.lineTo(L(w * (v3 ? 0.8 : 0.7)), 0); g.stroke();
  }
  g.restore();
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; faceCache.set(key, t); return t;
}
/** the face cap: the front of the head sphere with planar UVs (x, y → u, v) */
const faceCap = (() => { let geo: THREE.BufferGeometry | null = null; return () => {
  if (geo) return geo; geo = new THREE.SphereGeometry(TOON.headR * 1.004, 48, 36, Math.PI / 2 - 1.25, 2.5, 0.25, Math.PI - 0.5);
  const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * TOON.headR), 0.5 + p.getY(i) / (2 * TOON.headR)); uv.needsUpdate = true; return geo; }; })();
const torsoGeo = (() => { const c = new Map<number, THREE.BufferGeometry>(); return (w: number) => {
  let g = c.get(w); if (g) return g;
  const prof: [number, number][] = [[0.001, -0.02], [0.2, 0], [0.31, 0.05], [0.355, 0.12], [0.37, 0.3], [0.38, 0.55], [0.4, 0.75], [0.41, 0.85], [0.375, 0.93], [0.28, 0.985], [0.1, 1.01], [0.001, 1.02]];
  g = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r * w, h * TOON.torso)), 48, Math.PI, Math.PI * 2); g.scale(1, 1, 0.82); g.computeVertexNormals();
  // u along the lathe goes around; v by height (0 bottom → 1 top)
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, Math.min(1, Math.max(0, p.getY(i) / (1.01 * TOON.torso)))); uv.needsUpdate = true;
  c.set(w, g); return g; }; })();

/** v3: a flat-lit matte fill (the scene's light colour, no shading across the part): faces, hair */
const flatCache = new Map<string, THREE.MeshStandardMaterial>();
const flatMat = (c: string) => { let m = flatCache.get(c); if (!m) { m = illustrate(new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, envMapIntensity: 0 }), 0, 1, 0.9, 0, true); flatCache.set(c, m); } return m; };
// ---------------- the builder ----------------
export function buildToon(pose: ToonPose, sty: ToonStyle): THREE.Group {
  const look = sty.look ?? DEFAULT_LOOK;
  if (look === "ric" || look === "v5" || look === "v6") {
    const oDef = OUTFITS[sty.outfit ?? "jacket"];
    const v5Sty = { ...sty, hat: sty.hat === undefined ? (oDef?.hat ?? null) : sty.hat, gear: [...(oDef?.gear ?? []), ...(sty.gear ?? [])].filter((g) => !(g === "glasses" && sty.glasses === false)) };   // glasses: false drops an outfit's glasses
    const root = buildToonV5(pose, v5Sty, oDef?.paint, look === "ric" ? { ...RIG_V6, ric: true } : look === "v6" ? RIG_V6 : {});
    if (pose.fx) fxSprite(look === "ric" ? root.getObjectByName("ricHead")! : root, pose.fx);
    return root;
  }
  const v2 = look !== "v1", L3 = look === "v3", seed0 = sty.seed ?? 1; setShapeMode(L3);
  /** v3 (docs/char_refs/): a round head about 30 % of the height, a broad bean body as tall as the head, long thin legs */
  const HR = L3 ? 0.46 : TOON.headR;
  /** v2: soft matte everywhere (cloth, gloves, shoes, hats, buttons): no plastic shine */
  const CEL = L3 ? 1 : 0, M: typeof mat = v2 ? (c, rough = 0.86, extra = {}, key = "") => mat2(c, Math.max(0.82, rough), { ...extra, metalness: 0 }, key, false, CEL) : mat;   // v3: matte + cel
  const T = TOON, root = new THREE.Group(), out = L3 ? outline3() : v2 ? outline2() : outlineMat();
  const O = OUTFITS[sty.outfit ?? "jacket"] ?? OUTFITS.jacket!, skin = L3 ? "#FCFCFA" : v2 ? FACE_TONE : sty.skin ?? SKINS.peach, hairC = sty.hairColor ?? "#2B211D", gear = new Set([...(O.gear ?? []), ...(sty.gear ?? [])]);
  const pants = sty.pants === undefined ? O.pants : sty.pants, shoe = sty.shoe ?? O.shoe;
  const bv = v2 ? bodyBuild(sty.seed ?? 1, sty.build) : { tall: 1, girth: 1, head: 1 };   // v2: every character its own proportions
  const w = (sty.width ?? 1) * TOON.width * (L3 ? 0.84 * bv.girth : v2 ? 0.86 * bv.girth : 1), TK = 1, TH = TOON.torso * bv.tall * TK, SH = TOON.shoulderH * bv.tall * TK;
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = root, ink = false) => {
    const me = new THREE.Mesh(geo, m); me.castShadow = true; parent.add(me);
    if (ink) { const o = new THREE.Mesh(geo, out); o.castShadow = false; me.add(o); } return me; };
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, ends = true) => {
    const d = b.clone().sub(a), L = d.length(); const me = add(G.cyl, m); me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(Y, d.normalize()); me.scale.set(r, L, r);
    if (ends) { const e = add(G.ball, m); e.position.copy(b); e.scale.setScalar(r); } return me; };
  // --- skeleton (toon lengths; the body sits T.drop lower than the card rig so the shorter legs reach the floor) ---
  const down = new THREE.Vector3(0, -(L3 ? TOON3.drop : T.drop), 0), hips = v3(pose.hips).add(down);   // v3: hips higher, longer legs
  const [ax, az] = pose.lean ?? [0, 0], dir = new THREE.Vector3(Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az) * Math.cos(ax)).normalize();
  const g = pose.turn, front = new THREE.Vector3(Math.sin(g), 0, Math.cos(g)), right = new THREE.Vector3(-Math.cos(g), 0, Math.sin(g));
  const along = (h: number) => hips.clone().addScaledVector(dir, h);
  const shX = v2 ? torsoR2(SH / TH) * w * 0.9 : T.shoulderX * w;   // v2: the arms leave the narrow shoulders
  const shR = along(SH).addScaledVector(right, shX), shL = along(SH).addScaledVector(right, -shX);
  const hpR = along(0.06).addScaledVector(right, T.hipX * w), hpL = along(0.06).addScaledVector(right, -T.hipX * w);
  const dn = new THREE.Vector3(0, -0.4, 0);
  const pER = pose.elbowPoleR ? v3(pose.elbowPoleR) : front.clone().multiplyScalar(-0.7).addScaledVector(right, 0.6).add(dn);
  const pEL = pose.elbowPoleL ? v3(pose.elbowPoleL) : front.clone().multiplyScalar(-0.7).addScaledVector(right, -0.6).add(dn);
  const pKR = pose.kneePoleR ? v3(pose.kneePoleR) : front.clone().addScaledVector(right, 0.3), pKL = pose.kneePoleL ? v3(pose.kneePoleL) : front.clone().addScaledVector(right, -0.3);
  // v2: a shorter or taller body carries its hands with its shoulders (same gesture, scaled), unless the hands hold a world point
  const armK = v2 && !pose.handsWorld ? Math.min(1, 0.6 + 0.4 * bv.tall * TK) : 1, shD = dir.clone().multiplyScalar(SH - T.shoulderH);
  const hand0 = (h: V3) => { const p = v3(h).add(down).add(shD); return armK < 1 ? along(SH).lerp(p, armK) : p; };
  const hR = pose.handsWorld ? v3(pose.handR) : hand0(pose.handR), hL = pose.handsWorld ? v3(pose.handL) : hand0(pose.handL);
  const aK = v2 ? Math.min(1, 0.6 + 0.4 * bv.tall * (L3 ? 1 : TK)) : 1;   // short bodies: shorter arms
  const aR = ik2(shR, hR, T.upperArm * aK, T.forearm * aK, pER), aL = ik2(shL, hL, T.upperArm * aK, T.forearm * aK, pEL);
  const ank = (f: Pose3["footR"]) => v3(f.p).add(new THREE.Vector3(0, T.ankleUp - 0.034, 0));
  const thigh = L3 ? TOON3.thigh : T.thigh, shin = L3 ? TOON3.shin : T.shin;
  const lR = ik2(hpR, ank(pose.footR), thigh, shin, pKR), lL = ik2(hpL, ank(pose.footL), thigh, shin, pKL);

  // --- torso: painted clothes + 3D collar ---
  const oKey = sty.outfit ?? "jacket", costume: Costume | null = v2 ? { ...(COSTUME2[oKey] ?? {}), ...(O.costume ?? {}), ...(sty.costume ?? {}) } : null;
  const rawHat = sty.hat === undefined ? O.hat ?? null : sty.hat;
  const hat: ToonHat | null = v2 && rawHat && rawHat !== "officer" && rawHat !== "helmet" && rawHat !== "tricorn" && rawHat !== "none" ? rawHat : null;
  const pat: Pattern = costume?.pattern ?? null;
  const cover: Paint = (rr, gg) => { O.paint(rr, gg); if (!L3) return; const Zc = gg.canvas.width / 1024, px = gg.getImageData(Math.round(0.25 * 1024 * Zc), Math.round(512 * 0.68 * Zc), 1, 1).data; rr(0, 1, 0, 0.21, `rgb(${px[0]},${px[1]},${px[2]})`); rr(0, 1, 0, 0.018, `rgba(0,0,0,0.25)`); };
  const tex = v2 ? paintTex(`${oKey}|v2|${L3}|${pat}|${costume?.patternColor}|${!!costume?.stitch}`, cover, true, (gg) => finishCloth(gg, O.sleeve, pat, costume?.patternColor, !!costume?.stitch)) : paintTex(oKey, O.paint);
  const torsoP: THREE.MeshStandardMaterialParameters = { map: tex, roughness: v2 ? 0.88 : 0.72, vertexColors: v2,
    ...(O.glow ? { emissive: new THREE.Color("#ffffff"), emissiveMap: paintTex(oKey + "glow", O.glow, false), emissiveIntensity: 1.6 } : {}) };
  const torsoM = v2 ? illustrate(new THREE.MeshStandardMaterial(torsoP), 0.6, 1, 0.75, CEL) : new THREE.MeshStandardMaterial(torsoP);
  const torsoQ = new THREE.Quaternion().setFromUnitVectors(Y, dir).multiply(new THREE.Quaternion().setFromAxisAngle(Y, g));
  const torso = add(v2 ? torsoGeo2(w, TH) : torsoGeo(w), torsoM, root, true); torso.position.copy(hips); torso.quaternion.copy(torsoQ); (torso.material as THREE.Material).userData.own = true;
  const torsoFrame = new THREE.Group(); torsoFrame.position.copy(hips); torsoFrame.quaternion.copy(torsoQ); root.add(torsoFrame);
  const sleeveM = M(O.sleeve, 0.72);
  if (!L3 && sty.outfit !== "futuristic" && sty.outfit !== "hoodie") { const col = add(G.torus, sleeveM, torsoFrame, true); col.position.set(0, v2 ? 0.93 : 0.9, -0.02); col.rotation.x = Math.PI / 2 - 0.25; if (v2) col.scale.set(0.18 * w, 0.2, 0.18); else col.scale.set(0.27 * w, 0.24, 0.27); }
  if (gear.has("hood")) { const hd = add(G.torus, M("#B22B27", 0.75), torsoFrame, true); hd.position.set(0, 0.92, -0.1); hd.rotation.x = Math.PI / 2 - 0.5; hd.scale.set(0.3 * w, 0.27, 0.45); }
  if (gear.has("backpack")) { const bp = add(G.sphere, M("#7A5530", 0.8), torsoFrame, true); bp.position.set(0, 0.58, -0.36); bp.scale.set(0.3 * w, 0.34, 0.15);
    const fl = add(G.sphere, M("#5E4024", 0.8), torsoFrame); fl.position.set(0, 0.7, -0.47); fl.scale.set(0.22, 0.12, 0.06); }
  if (gear.has("toolbelt")) for (const s of [-1, 1]) { const p = add(G.sphere, M("#6B4423", 0.8), torsoFrame, true); p.position.set(s * 0.3 * w, 0.18, 0.2); p.scale.set(0.1, 0.12, 0.08); }
  if (costume) addCostume(torsoFrame, costume, w, TH, add, M);
  const tails = gear.has("coat") ? (v2 && sty.outfit !== "scientist" ? O.sleeve : "#F3F3F0") : sty.outfit === "historical" ? "#8A5530" : null;   // v2: a coat's tails match the coat
  if (tails) { const sk = new THREE.LatheGeometry([new THREE.Vector2(0.39 * w, 0.3), new THREE.Vector2(0.42 * w, 0.0), new THREE.Vector2(0.47 * w, -0.42)], 32, Math.PI + 0.35, Math.PI * 2 - 0.7);
    sk.scale(1, 1, 0.86); const m = add(sk, M(tails, 0.75, { side: THREE.DoubleSide }, "ds"), torsoFrame, true); m.userData.geo = true; }
  if (gear.has("cape")) { const cg = new THREE.PlaneGeometry(0.95 * w, 1.3, 6, 8), p = cg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = (0.65 - y) / 1.3; p.setZ(i, -0.36 - 0.25 * x * x - 0.18 * k + 0.12 * k * (pose.coat ?? 0) * Math.sin(x * 3)); p.setX(i, x * (1 + 0.25 * k)); }
    cg.computeVertexNormals(); const m = add(cg, M("#B8302A", 0.75, { side: THREE.DoubleSide }, "ds"), torsoFrame, true); m.position.y = 0.32; m.userData.geo = true; }

  // --- arms: sleeves over the upper arm, black stick forearms, mitten gloves ---
  const black = v2 ? ink2("#1b1b1f") : M("#1b1b1f", 0.55), glove = L3 ? ink2("#1d1a22") : v2 ? mat2(skin, 1, {}, "", false) : M("#141417", 0.45);   // v2: bare round hands in the skin tone
  for (const [sh, a, grip, s] of [[shR, aR, pose.gripR, 1], [shL, aL, pose.gripL, -1]] as const) {
    if (v2) {   // one smooth thin stroke shoulder → elbow → wrist; a short sleeve over the top of it; no joints
      // the shirt wraps the shoulder: a cap of the sleeve cloth sunk into the torso, so no gap or seam shows where the arm leaves
      const cap = add(G.sphere, L3 ? M(O.sleeve, 1) : ink2(O.sleeve), root, true); cap.position.copy(sh).lerp(along(SH), L3 ? 0.3 : 0.18); cap.scale.setScalar(L3 ? 0.042 : 0.062);
      stroke([sh, a.joint, a.tip.clone().lerp(a.joint, 0.06)], L3 ? 0.021 : 0.038, L3 ? black : ink2(O.sleeve), add, root);   // v3: a thin dark stick arm   // the sleeve runs to the wrist
    } else {
      const sr = 0.085, ar = T.limb;
      const sl = add(G.ball, sleeveM, root, true); sl.position.copy(sh); sl.scale.setScalar(0.12);
      const mid = sh.clone().lerp(a.joint, 0.8); limb(sh, mid, sr, sleeveM, false); const cuff = add(G.ball, sleeveM); cuff.position.copy(mid); cuff.scale.setScalar(sr);
      limb(mid, a.joint, ar, black); limb(a.joint, a.tip, ar, black); }
    const fd = a.tip.clone().sub(a.joint).normalize(), hand = new THREE.Group(); hand.position.copy(a.tip); hand.quaternion.setFromUnitVectors(Y, fd); root.add(hand);
    const k = L3 ? 0.4 : v2 ? 0.56 : 1;   // v2: small round hands; v3: small dark hands
    const palm = add(v2 ? G.sphere : G.ball, glove, hand, true); if (v2) { palm.scale.setScalar(0.1 * k); palm.position.y = 0.035; } else { palm.scale.set(0.1 * k, 0.11 * k, 0.085 * k); palm.position.y = 0.06 * k; }
    const th = add(G.ball, glove, hand); th.scale.setScalar(0.045 * k); th.position.set(-s * 0.08 * k, 0.06 * k, 0.04 * k);
    if (grip === "point") { const fi = add(G.cyl, glove, hand); fi.scale.set(0.032 * k, 0.16 * k, 0.032 * k); fi.position.set(0, 0.2 * k, 0); const tip = add(G.ball, glove, hand); tip.scale.setScalar(0.032 * k); tip.position.set(0, 0.28 * k, 0); }
    if (grip === "open") palm.scale.set(0.11 * k, 0.13 * k, 0.06 * k);
  }
  // --- legs and shoes ---
  const pantsM = v2 ? ink2(pants ?? "#27324F") : pants ? M(pants, 0.78) : null;   // v2: legs are trousers (navy when none)   // v2: strokes stay flat (no rim streak down the leg)
  for (const [hp, l, foot] of [[hpR, lR, pose.footR], [hpL, lL, pose.footL]] as const) {
    const lr = T.limb;
    if (!v2) { if (pantsM) { limb(hp, l.joint, 0.085, pantsM); limb(l.joint, l.tip, 0.078, pantsM); } else { limb(hp, l.joint, lr, black); limb(l.joint, l.tip, lr, black); } }
    if (v2) {   // one smooth stroke hip → knee → ankle → heel, then an L foot: a small rounded shoe pointing forward
      const gy = foot.p[1] - 0.034, fw = new THREE.Vector3(Math.sin(foot.heading), 0, Math.cos(foot.heading));
      const heel = new THREE.Vector3(l.tip.x, gy + 0.05, l.tip.z).addScaledVector(fw, -0.02),   // straight under the ankle: no kink
        toe = heel.clone().addScaledVector(fw, 0.22).add(new THREE.Vector3(0, 0.12 * (foot.toe ?? 0), 0));
      const shoeC = shoe === "boot" ? "#4a3020" : shoe === "dress" ? "#1c1c24" : shoe === "tech" ? "#2a6f88" : shoe === "redSneaker" ? "#b02a26" : "#F4F3EF";   // dress shoes: dark rounded   // sneakers: plain white
      if (L3) {   // v3: a thin dark stick leg, bent at the heel into a short stick foot pointing forward
        const r3 = 0.024, ft = heel.clone().addScaledVector(fw, 0.16); ft.y = gy + 0.028 + 0.1 * (foot.toe ?? 0); const hl = heel.clone(); hl.y = gy + 0.03;
        stroke([hp, l.joint, hl], r3, black, add, root); stroke([hl, ft], r3 * 1.15, black, add, root); continue; }
      stroke([hp, l.joint, heel], 0.056, pantsM ?? black, add, root);   // straight, fairly thick trouser legs
      // an L foot: a low, long rounded shoe from the heel forward (flat and wide from the front, a clear L from the side)
      const shoe2 = add(G.sphere, M(shoeC, 1), root, true), mid = heel.clone().lerp(toe, 0.42); mid.y = gy + 0.042;
      shoe2.position.copy(mid); shoe2.rotation.set(-(foot.toe ?? 0) * 0.5, foot.heading, 0, "YXZ"); shoe2.scale.set(0.078, 0.052, 0.14); continue; }
    const sh = new THREE.Group(); sh.position.set(foot.p[0], foot.p[1] - 0.034, foot.p[2]); sh.rotation.y = foot.heading; sh.scale.setScalar(T.shoe); root.add(sh);
    const tilt = new THREE.Group(); tilt.rotation.x = -(foot.toe ?? 0) * 0.6; sh.add(tilt);
    const S = (c: string, sx: number, sy: number, sz: number, x: number, y: number, z: number, ink = true, m?: THREE.Material) => { const me = add(G.sphere, m ?? M(c, 0.55), tilt, ink); me.scale.set(sx, sy, sz); me.position.set(x, y, z); return me; };
    if (shoe === "boot") { S("#3a2a1e", 0.15, 0.05, 0.27, 0, 0.045, 0.09); S("#6B4423", 0.13, 0.17, 0.2, 0, 0.14, 0.02); S("#6B4423", 0.12, 0.09, 0.13, 0, 0.09, 0.17); }
    else if (shoe === "dress") { S("#121214", 0.13, 0.045, 0.25, 0, 0.04, 0.09); S("#1d1d22", 0.12, 0.09, 0.2, 0, 0.09, 0.07, true, M("#1d1d22", 0.3)); }
    else if (shoe === "tech") { S("#39D4FF", 0.15, 0.045, 0.27, 0, 0.04, 0.09, true, M("#39D4FF", 0.4, { emissive: new THREE.Color("#39D4FF"), emissiveIntensity: 1.2 }, "glow")); S("#16171c", 0.13, 0.13, 0.22, 0, 0.12, 0.05); }
    else { const up = shoe === "redSneaker" ? "#C8322E" : "#24426B";
      S("#F4F2EE", 0.155, 0.055, 0.29, 0, 0.05, 0.1); S(up, 0.13, 0.11, 0.22, 0, 0.12, 0.04); S("#F4F2EE", 0.125, 0.08, 0.12, 0, 0.085, 0.2);
      S("#F4F2EE", 0.07, 0.035, 0.09, 0, 0.21, 0.07, false); S("#F4F2EE", 0.08, 0.05, 0.06, 0, 0.19, -0.1, false); }
  }

  // --- head: skin sphere + face decal + hair + headgear ---
  const head = new THREE.Group(), hc = pose.head ?? {};
  head.position.copy(along(L3 ? TH * 1.01 + HR * (0.86 + 0.05 * hash01(seed0, 7) + 0.14) * bv.head : v2 ? TH + 0.44 * bv.head : T.torso + 0.36)).add(   // v2: the head sits higher, so the chin shows above the shoulders
    new THREE.Vector3(hc.dx ?? 0, hc.dy ?? 0, 0));
  head.rotation.set(0, 0, 0); head.rotateY(g + (hc.turn ?? 0)); head.rotateX(-(pose.nod ?? 0)); head.rotateZ(hc.tilt ?? 0); root.add(head); if (v2) head.scale.setScalar(bv.head);
  const seed = sty.seed ?? 1;
  if (v2) { add(headGeo2(HR, seed), L3 ? flatMat(skin) : mat2(skin, 0.8, {}, "", true, CEL), head, true); }
  else { const skull = add(G.sphere, M(skin, 0.62), head, true); skull.scale.set(T.headR, T.headR * 0.98, T.headR * 0.96); }
  const faceP: THREE.MeshStandardMaterialParameters = { map: faceTexture({ ...pose.face, brow: pose.brow } as Face & { brow?: number }, skin, v2, L3), transparent: true, roughness: v2 ? 0.8 : 0.62, polygonOffset: true, polygonOffsetFactor: v2 ? -0.5 : -2, polygonOffsetUnits: v2 ? -2 : 0, depthWrite: false, vertexColors: v2 };   // v2: a small offset, so the face never shows through the hair at grazing angles
  const faceM = L3 ? illustrate(new THREE.MeshStandardMaterial({ ...faceP, roughness: 1, vertexColors: false }), 0, 1, 0.9, 0, true) : v2 ? illustrate(new THREE.MeshStandardMaterial({ ...faceP, roughness: 1 }), 0.6, 1.6, 0.93, CEL) : new THREE.MeshStandardMaterial(faceP);   // v2: the same soft, matte light as the skull
  if (v2) faceM.envMapIntensity = 0.06;
  faceM.userData.own = true; const fc = new THREE.Mesh(v2 ? faceCap2(HR, seed) : faceCap(), faceM); if (!v2) fc.scale.set(1, 0.98, 0.96); head.add(fc);
  if (!v2) for (const s of [-1, 1]) { const ear = add(G.sphere, M(skin, 0.62), head, true); ear.scale.set(v2 ? 0.045 : 0.055, v2 ? 0.085 : 0.1, v2 ? 0.065 : 0.075); ear.position.set(s * (v2 ? 0.545 : 0.55), -0.03, -0.02); }
  const top = new THREE.Group(); top.scale.setScalar((HR / 0.5) * (v2 ? 1.04 : 1)); head.add(top); if (v2) { const h = sty.hair ?? "swoop", h2: Hair2 = hat ? "short" : h === "bob" ? "bob" : h === "bun" ? "bun" : h === "ponytail" ? "ponytail" : h === "curly" ? "curly" : h === "spiky" ? "spiky" : h === "none" || h === "bald" ? "none" : "short";
    buildHair2(head, h2, hairC, HR, seed, add, (c, rr) => (L3 ? flatMat(c) : mat2(c, rr, {}, "", false, CEL)), L3); }   // v2: one flat matte cap, a soft zigzag hairline
  else buildHair(top, hat ? "short" : sty.hair ?? "swoop", hairC, add, seed, M);
  if (hat) buildHat(top, hat, sty.hatColor, add, mat2);
  if (gear.has("hardhat")) { const hh = new THREE.Group(); hh.position.set(0, 0.12, -0.01); hh.rotation.x = -0.12; top.add(hh); const yel = M("#F2C21B", 0.35);
    const dome = add(new THREE.SphereGeometry(0.54, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), yel, hh, true); dome.scale.set(1, 0.85, 1.04);
    const brim = add(G.cyl, yel, hh, true); brim.scale.set(0.6, 0.035, 0.66); brim.position.set(0, 0.0, 0.04); const rid = add(G.sphere, yel, hh); rid.scale.set(0.06, 0.47, 0.5); rid.position.y = 0.0; }
  if (gear.has("goggles")) { const gg = new THREE.Group(); gg.position.set(0, 0.32, 0.27); gg.rotation.x = -0.55; top.add(gg);
    const band = add(G.torus, M("#3b2a1e", 0.7), top); if (v2) band.scale.set(0.37, 0.34, 0.22); else band.scale.set(0.5, 0.5, 0.25); band.position.y = 0.28; band.rotation.x = Math.PI / 2 + 0.25;
    for (const s of [-1, 1]) { const rim = add(G.cyl, M("#5a4128", 0.5), gg, true); rim.scale.set(0.1, 0.07, 0.1); rim.rotation.x = Math.PI / 2; rim.position.x = s * 0.12;
      const lens = add(G.ball, M("#9fc7d8", 0.1, { metalness: 0.3 }, "lens"), gg); lens.scale.set(0.085, 0.085, 0.03); lens.position.set(s * 0.12, 0, 0.04); } }
  if (gear.has("glasses")) { const eyeZ = Math.sqrt(0.25 - 0.15 ** 2 - 0.04 ** 2) * 0.96 + 0.035;
    for (const s of [-1, 1]) { const r = add(G.torus, M("#c9c9cf", 0.3, { metalness: 0.6 }, "m"), top); r.scale.setScalar(0.085); r.position.set(s * 0.15, 0.04, eyeZ - 0.02 * Math.abs(s)); }
    const br = add(G.cyl, M("#c9c9cf", 0.3, { metalness: 0.6 }, "m"), top); br.scale.set(0.012, 0.13, 0.012); br.rotation.z = Math.PI / 2; br.position.set(0, 0.05, eyeZ + 0.01); }
  if (gear.has("visor")) { const vg = new THREE.CylinderGeometry(0.535, 0.535, 0.16, 32, 1, true, -0.95, 1.9); const vm = M("#39D4FF", 0.15, { emissive: new THREE.Color("#1aa8d8"), emissiveIntensity: 0.9, transparent: true, opacity: 0.8, side: THREE.DoubleSide }, "visor");
    const vi = add(vg, vm, top, true); vi.position.y = 0.035; vi.userData.geo = true; }
  if (pose.fx) fxSprite(top, pose.fx);
  if (v2) {   // the ground contact shadow under the feet (soft, grounded in any light)
    const cs = contactShadow(), fr = pose.footR.p, fl = pose.footL.p, spread = Math.hypot(fr[0] - fl[0], fr[2] - fl[2]);
    cs.position.set((fr[0] + fl[0]) / 2, Math.min(fr[1], fl[1]) - 0.034 + 0.004, (fr[2] + fl[2]) / 2); cs.scale.set(0.9 * w + spread * 0.7, 0.55 + spread * 0.5, 1);
    cs.rotation.set(-Math.PI / 2, 0, -Math.atan2(fr[2] - fl[2], fr[0] - fl[0])); root.add(cs); }
  root.userData.toon = true;
  return root;
}

/** hair: a skull cap tilted back (hairline high in front, low at the nape) + chunky locks per style */
function buildHair(head: THREE.Group, style: Hair, color: string, add: (g: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Object3D, ink?: boolean) => THREE.Mesh, seed: number, M: typeof mat = mat) {
  if (style === "none" || style === "bald") return;
  const m = M(color, 0.66), hl = M(new THREE.Color(color).lerp(new THREE.Color("#7a5038"), 0.14).getStyle(), 0.58);
  const capFor: Record<Hair, number> = { swoop: 1.3, short: 1.2, spiky: 1.2, bob: 1.75, bun: 1.3, curly: 1.35, ponytail: 1.3, long: 1.75, pigtails: 1.3, receding: 1.2, bald: 0, none: 0, widow: 1.25 };
  const cap = add(new THREE.SphereGeometry(0.535, 40, 20, 0, Math.PI * 2, 0, capFor[style]), m, head, true); cap.rotation.x = -0.42; cap.position.set(0, 0.02, -0.02); cap.userData.geo = true;
  const lock = (x: number, y: number, z: number, sx: number, sy: number, sz: number, rx: number, ry: number, rz: number, mm = m) => { const l = add(G.sphere, mm, head, true); l.scale.set(sx, sy, sz); l.position.set(x, y, z); l.rotation.set(rx, ry, rz); return l; };
  /** a pointed lock from root (x, y, z on the cap) pointing along direction (dx, dy, dz), length len, thickness th */
  const tip = (x: number, y: number, z: number, dx: number, dy: number, dz: number, len: number, th: number, mm = m) => {
    const l = add(LOCK, mm, head, true); l.position.set(x, y, z); l.quaternion.setFromUnitVectors(Y, new THREE.Vector3(dx, dy, dz).normalize()); l.scale.set(th, len, th * 0.75); return l; };
  if (style === "swoop" || style === "ponytail" || style === "bun") {
    // the board's hair: a full rounded mass, high at the front, with pointed locks sweeping to the character's left
    lock(0.0, 0.33, -0.02, 0.47, 0.2, 0.46, -0.25, 0, 0.06);
    // the front swoop: big pointed locks rising off the forehead and sweeping over to the character's left (+x)
    tip(-0.3, 0.4, 0.26, 0.75, 0.45, 0.35, 0.62, 0.34); tip(-0.12, 0.47, 0.24, 0.8, 0.4, 0.3, 0.66, 0.36, hl); tip(0.06, 0.5, 0.17, 0.85, 0.25, 0.2, 0.6, 0.34);
    tip(-0.22, 0.36, 0.38, 0.85, 0.1, 0.45, 0.5, 0.25); tip(0.18, 0.43, 0.3, 0.7, -0.35, 0.45, 0.48, 0.26, hl); tip(0.36, 0.36, 0.2, 0.45, -0.75, 0.35, 0.4, 0.24);
    // crown and back: layered locks lying down toward the nape
    tip(-0.1, 0.5, -0.08, 0.3, 0.5, -0.8, 0.5, 0.32); tip(0.2, 0.46, -0.12, 0.5, 0.3, -0.8, 0.48, 0.3, hl); tip(-0.3, 0.38, -0.15, -0.4, 0.1, -0.85, 0.42, 0.28);
    tip(0.0, 0.3, -0.38, 0.05, -0.7, -0.6, 0.38, 0.3); tip(-0.4, 0.26, 0.02, -0.4, -0.75, 0.1, 0.34, 0.22); tip(0.42, 0.24, -0.02, 0.4, -0.78, 0.05, 0.34, 0.22);
    for (const s of [-1, 1]) lock(s * 0.455, 0.08, 0.12, 0.06, 0.13, 0.08, 0, 0, s * 0.1);
    if (style === "bun") lock(0, 0.5, -0.32, 0.17, 0.17, 0.17, 0, 0, 0);
    if (style === "ponytail") { lock(0, 0.15, -0.55, 0.12, 0.12, 0.12, 0, 0, 0); lock(0, -0.12, -0.62, 0.11, 0.3, 0.12, 0.35, 0, 0); }
  } else if (style === "short") { lock(0.05, 0.4, 0.18, 0.36, 0.13, 0.3, -0.35, 0.2, 0.1); for (const s of [-1, 1]) lock(s * 0.46, 0.07, 0.1, 0.05, 0.11, 0.07, 0, 0, 0); }
  else if (style === "spiky") { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + seed, r = i % 3 === 0 ? 0.12 : 0.3, c = add(new THREE.ConeGeometry(0.1, 0.3, 8), m, head, true);
      c.position.set(Math.sin(a) * r, 0.48, Math.cos(a) * r - 0.05); c.lookAt(head.localToWorld(new THREE.Vector3(Math.sin(a) * 2, 2.6, Math.cos(a) * 2 - 0.4))); c.rotateX(Math.PI / 2); c.userData.geo = true; } }
  else if (style === "bob") { lock(0, 0.36, 0.24, 0.44, 0.13, 0.26, -0.25, 0, 0); for (const s of [-1, 1]) lock(s * 0.42, -0.08, -0.02, 0.17, 0.33, 0.33, 0, 0, s * 0.1); }
  else if (style === "curly") { let s = seed * 97; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, t = 0.2 + rnd() * 1.05; const p = new THREE.Vector3(Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a)).multiplyScalar(0.53);
      p.applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.42); if (p.z > 0.2 && p.y < 0.3) continue; const l = lock(p.x, p.y + 0.02, p.z - 0.02, 0.13, 0.13, 0.13, 0, 0, 0, i % 4 ? m : hl); void l; } }
}

/** cartoon effect next to the head: yellow pop lines (surprise, excitement) or a question mark */
const fxTex = new Map<string, THREE.Texture>();
function fxSprite(head: THREE.Object3D, kind: "pop" | "question") {
  let t = fxTex.get(kind);
  if (!t) { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
    if (kind === "pop") { g.strokeStyle = "#F5C518"; g.lineCap = "round"; g.lineWidth = 22; for (const [a, b, cx, cy] of [[60, 200, 120, 40], [130, 210, 200, 100], [40, 120, 60, 30]] as number[][]) { g.beginPath(); g.moveTo(a, b); g.lineTo(cx, cy); g.stroke(); } }
    else { g.fillStyle = "#ffffff"; g.strokeStyle = "#141012"; g.lineWidth = 12; g.font = "900 210px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeText("?", 128, 132); g.fillText("?", 128, 132); }
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; fxTex.set(kind, t); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(0.42); s.position.set(0.55, 0.55, 0.1); s.userData.own = true; head.add(s);
}

/** free what this frame made (shared geometry/materials/textures stay cached) */
export function disposeToon(g: THREE.Object3D) {
  g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh && !(o as THREE.Sprite).isSprite) return;
    if (m.userData.geo) m.geometry.dispose();
    const mm = m.material as THREE.Material; if (mm && mm.userData.own) mm.dispose(); if (o.userData.own) ((o as THREE.Sprite).material as THREE.Material).dispose(); });
}
