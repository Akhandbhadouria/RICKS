// kit/town · BRIGHT TOWN PALETTE + EXTERIOR FINISHES, after the user's reference (a sunny hillside of painted
// houses: pastel blue, cream, white, light yellow, mint, with coral / peach / pink accents and WHITE trim; smooth painted render
// with fine hairline cracks and soft weathering, never brown or muddy).
//   wall(c, seed)            smooth painted render (mottling + a few hairline cracks), metres-true UVs expected (1 repeat = 3 m)
//   scored(c, seed)          the same render scored into ashlar blocks (period buildings: Italianate 1850s fronts)
//   clapboard(c, seed)       painted horizontal siding (wooden period shops)
//   glass()                  window glass that REFLECTS the sky (environment light), not a flat navy rectangle
//   muddy(hex)               true for a colour the brief forbids (brown, muddy, dull): the checker runs it over every set colour
import * as THREE from "three";

/** wall colours (the reference's main fields) */
export const WALLS = {
  blue: "#9ccbeb", sky: "#b9def3", cream: "#f3e6c6", white: "#f3f1ea", yellow: "#f8dc84", butter: "#f9e8b0",
  mint: "#b1e2c4", sage: "#c6e1ba", pink: "#f4c0c9", peach: "#fccbad", coral: "#f39a7e", lilac: "#d2c9f0",
} as const;
/** trims, doors, roofs: white trim everywhere; doors and shutters in saturated but light accents */
export const TRIM = { white: "#f1ede3", warmWhite: "#f4efe3", stone: "#e6e1d6", charcoal: "#33393f", navy: "#2f4f72", teal: "#3f8f96", red: "#d9574a", sun: "#f3b63f" } as const;
export const ROOF = { terracotta: "#e07a5a", slate: "#7d8ea0", zinc: "#c9d1d8", sea: "#5aa6b8" } as const;

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const hex = (c: THREE.Color) => `#${c.getHexString()}`;
const tex = (W: number, H: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};

/** soft mottling + hairline cracks + a slightly darker band at the foot (rain splash): painted render, matte */
function render(g: CanvasRenderingContext2D, W: number, H: number, base: string, seed: number, cracks: number) {
  const R = rnd(seed * 7919 + 13), b = new THREE.Color(base);
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 180; i++) { const k = R() < 0.5 ? -1 : 1, c = b.clone().offsetHSL(0, 0, k * (0.012 + 0.02 * R()));
    g.fillStyle = hex(c); g.globalAlpha = 0.35; g.beginPath(); g.ellipse(R() * W, R() * H, 20 + 90 * R(), 12 + 50 * R(), R() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const crack = b.clone().offsetHSL(0, -0.05, -0.16);
  g.strokeStyle = hex(crack); g.lineWidth = 1.6; g.lineCap = "round";
  for (let i = 0; i < cracks; i++) { let x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += (R() - 0.5) * 30; y += 8 + R() * 16; g.lineTo(x, y); } g.globalAlpha = 0.55; g.stroke(); }
  g.globalAlpha = 1;
}
/** smooth painted render; one repeat = 3 m × 3 m */
export const wall = (base: string, seed = 1, cracks = 5) => tex(512, 512, (g) => render(g, 512, 512, base, seed, cracks));
/** render scored into blocks (one repeat = 1.2 m wide × 0.6 m tall, like the shipped brick, so the UVs stay the same) */
export const scored = (base: string, seed = 1) => tex(512, 256, (g) => {
  render(g, 512, 256, base, seed, 2);
  const line = new THREE.Color(base).offsetHSL(0, -0.04, -0.09), hi = new THREE.Color(base).lerp(new THREE.Color("#ffffff"), 0.45);
  for (let r = 0; r < 2; r++) { const y = r * 128;
    g.fillStyle = hex(line); g.fillRect(0, y, 512, 3); g.fillStyle = hex(hi); g.fillRect(0, y + 3, 512, 2);
    for (let i = 0; i < 3; i++) { const x = (i * 512) / 2 + (r % 2 ? 128 : 0); g.fillStyle = hex(line); g.fillRect(x % 512, y, 3, 128); } }
});
/** painted horizontal siding (one repeat = 1.8 m) */
export const clapboard = (base: string, seed = 1) => tex(256, 512, (g) => {
  render(g, 256, 512, base, seed, 1);
  const sh = new THREE.Color(base).offsetHSL(0, -0.03, -0.1), hi = new THREE.Color(base).lerp(new THREE.Color("#ffffff"), 0.5);
  for (let i = 0; i < 12; i++) { const y = (i * 512) / 12; g.fillStyle = hex(sh); g.fillRect(0, y, 256, 4); g.fillStyle = hex(hi); g.fillRect(0, y + 4, 256, 2); }
});
/** a matte painted wall material (no gloss: the sun brings out the colour, not a sheen) */
export const paint = (map: THREE.Texture, rough = 0.86) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0, envMapIntensity: 0.7 });
/** window glass: a light sky-blue tint that mirrors the environment (sky, clouds) and catches a sun highlight */
export const glass = (tint = "#8fb6d6") => new THREE.MeshStandardMaterial({ color: tint, roughness: 0.07, metalness: 0.35, envMapIntensity: 1.5 });
/** painted trim / doors: satin, a soft highlight in the sun */
export const satin = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.48, metalness: 0, envMapIntensity: 0.9 });

/** the brief's rule as a test: brown / muddy / dull = warm hue (15°–50°) that is dark or greyed, or any colour both dark and grey */
export const muddy = (c: string) => {
  const h = { h: 0, s: 0, l: 0 }; new THREE.Color(c).getHSL(h); const deg = h.h * 360;
  return (deg >= 12 && deg <= 50 && (h.l < 0.6 || h.s < 0.3) && h.l < 0.8) || (h.l < 0.45 && h.s < 0.25);
};
