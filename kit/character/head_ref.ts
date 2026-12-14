// KIT · REFERENCE HEAD: the head outline and face layout measured on docs/face_reference.png (the character-design reference).
// Measured with a script on the picture: the skin's outline as a radius per angle (Fourier fit, max error 0.5 % of the radius),
// the outline's ink width, and the eyes, pupils, brows and mouth, all in D (1 D = head width; +y is DOWN on the face canvas).
// The silhouette always faces the camera (it is a card), so it is the same from the front, the side and the back.

/** radius of the skin outline at angle a (rad, counter-clockwise from +x, y UP), in units of the head half-width; max ≈ 1.06 */
const C: [number, number][] = [[1.0223, 0], [0.0014, -0.0011], [-0.0064, -0.0227], [0.0071, 0.0176], [-0.0258, -0.0156], [0.0052, -0.0029], [-0.0039, -0.0006]];
const RAW = (a: number) => C.reduce((s, [c, d], k) => s + c * Math.cos(k * a) + d * Math.sin(k * a), 0);
/** normalised so the skin is exactly 1 D wide (half-width 0.5 D at headR 0.5) */
const NORM = (() => { let l = 0, r = 0; for (let i = 0; i < 720; i++) { const a = (i / 720) * Math.PI * 2, x = RAW(a) * Math.cos(a); l = Math.min(l, x); r = Math.max(r, x); } return 2 / (r - l); })();
export const refHeadR = (a: number) => RAW(a) * NORM;

/** outline ink width (D): 0.049 measured, up to ~0.09 at the lower right (the drawing's heavier side) */
export const refInkWidth = (a: number) => { const lowRight = Math.max(0, Math.cos(a + 0.8)) * Math.max(0, -Math.sin(a)); return 0.048 + 0.03 * lowRight; };

/** face layout (D, from the head centre; +y down) */
export const REF_FACE = {
  // measured on the reference (fractions of head width: eye whites 0.28 wide, centres 0.365 apart, mouth 0.34 wide, heavy
  // rings and brows) and divided by the face layer's 0.75 scale on the head, then checked on the CastSheet render
  eyeSep: 0.47, eyeY: -0.01, eyeRX: 0.19, eyeRY: 0.235, eyeInk: 0.04,
  pupilR: 0.08, pupilDX: 0.06, pupilDY: 0.04,
  browDY: -0.37, browHalf: 0.17, browArc: 0.055, browInk: 0.05,
  mouthY: 0.31, mouthHalf: 0.26, mouthDepth: 0.13,
};

/** traces the head outline (skin) as a canvas path, in D around (0,0), canvas y down */
export function refHeadPath(x: CanvasRenderingContext2D, scale = 1) {
  x.beginPath();
  for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2, r = 0.5 * refHeadR(a) * scale; const px = r * Math.cos(a), py = -r * Math.sin(a); if (i) x.lineTo(px, py); else x.moveTo(px, py); }
  x.closePath();
}
