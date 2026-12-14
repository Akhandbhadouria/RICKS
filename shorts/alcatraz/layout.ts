// Alcatraz short · LAYOUT: ONE connected world and ONE continuous camera.
// The sets stand side by side on a stretch of coast (shed → cell → cell block → yard → mess hall), the island lies across the
// bay, and the camera never cuts: it is a single path through keyframes anchored to the narration's words (kit/camera_path.ts).
// Pure numbers and functions, read by the scene and by checks.ts alike. World in metres; characters in D (1 D = D_SCALE m).
import { WORDS, SENT, TOTAL } from "./timing";
import { type CamKey } from "../../kit/camera_path";
import { filmCamera } from "../../kit/film/direct";
import { ramp } from "../../kit/character/motion";
export { WORDS, SENT };

export const FPS = 30, FRAMES = TOTAL, WIDTH = 1080, HEIGHT = 1920, D_SCALE = 0.5;
export type V3 = [number, number, number];

/** the land is a plateau 1.6 m above the sea; the island sits in the bay at sea level */
export const LAND = 1.6;
export const PLACES = {
  shed: [0, LAND, 0] as V3, cell: [24, LAND, 0] as V3, block: [62, LAND, 0] as V3, yard: [62, LAND, 36] as V3, dining: [92, LAND, 0] as V3, island: [40, 0, 430] as V3,
};
export type Place = keyof typeof PLACES;
/** the mainland plateau (world x/z bounds); beyond it the coast drops to the sea */
export const MAINLAND = { x: [-160, 260] as [number, number], z: [-420, 66] as [number, number] };

// ---------- the sets' measured marks (m, place-local) ----------
export const SHED = { w: 2.6, d: 2.2, h: 2.4, win: { x: [-0.38, 0.38] as [number, number], y: [1.18, 1.62] as [number, number] } };
export const CELL = { half: 1.6, h: 3.0, t: 0.3, win: { x: [-0.45, 0.45] as [number, number], y: [1.35, 2.15] as [number, number] }, bars: [-0.27, -0.09, 0.09, 0.27], hole: [0.85, 0.62] as [number, number] };
/** cell block: two rows of cells back to back along x, shared back wall at z = 0, fronts (bars) at z = ±depth; the hall is open on +z; the gun gallery hangs on the −z wall */
export const BLOCK = { cells: 10, cw: 2.0, depth: 2.2, tier: 2.7, tiers: 2, hall: [17, 10] as [number, number], wallH: 10, gallery: { y: 4.4, z: -8.2, x: [-6, 6] as [number, number] }, hole: [1.0, 0.75] as [number, number] };
/** the yard: its tall wall is on the far (+z) side, toward the sea */
export const YARD = { wallZ: 9, wallH: 4.2, wallT: 0.8, half: 22 };
export const DINING = { half: [9, 5.5] as [number, number], h: 4.6, table: { y: 0.95, len: 12, w: 1.0 } };
export const ISLAND = { r: 70, top: 22 };
/** the city across the bay (island-local), behind the island as seen from the mainland */
export const CITY = { z: 1100, x: [-500, 500] as [number, number] };

// ---------- timing helpers (frames of the narration) ----------
export const wordF = (s: number, n = 0) => { const w = WORDS.filter((x) => x.s === s); return w[Math.min(n, w.length - 1)].f0; };
export const wordOf = (s: number, text: string) => { const w = WORDS.find((x) => x.s === s && x.t.toLowerCase().replace(/[^a-z]/g, "").startsWith(text)); return w ? w.f0 : SENT[s]; };
const S = (s: number) => SENT[s];

/** who acts where and when (the acting reads these); characters stay on screen ±ACT_PAD frames around their act, so the camera can arrive and leave */
export const ACTS = [
  { id: "shed", place: "shed", f0: 0, f1: S(2) },
  { id: "cell", place: "cell", f0: S(2) - 3, f1: S(7) },
  { id: "block", place: "block", f0: S(7) - 3, f1: S(10) },
  { id: "rush", place: "yard", f0: S(10) - 3, f1: S(11) },
  { id: "gallery", place: "block", f0: S(11) - 3, f1: S(13) },
  { id: "dining", place: "dining", f0: S(13) - 3, f1: S(15) },
  { id: "wall", place: "yard", f0: S(15) - 3, f1: S(16) },
  { id: "swim", place: "island", f0: S(19) - 3, f1: S(20) },
] as const;
export type Act = (typeof ACTS)[number];
export const ACT_PAD = 45;
/** night falls over the bay while the narrator gets to the searchlight */
export const nightAt = (F: number) => { const a = wordOf(19, "dragged"), b = wordOf(20, "searchlight"); const t = Math.min(1, Math.max(0, (F - a) / (b - a))); return t * t * (3 - 2 * t); };

/** the swimmer's path (island-local metres): dragged out by the current, shared by the acting and the camera that follows him */
export const SWIM = { f0: SENT[19] - 3, f1: SENT[20] - 3 };
export const swimAt = (F: number): [number, number] => { const k = Math.pow(ramp(F, SWIM.f0, SWIM.f1), 1.6); return [51 + 23 * k, -63 - 5 * k]; };
const follow = (f: number, off: V3, fov: number) => { const [x, z] = swimAt(f); return K(f, "island", [x + off[0], off[1], z + off[2]], [x, 0.45, z], fov); };

// ---------- THE CAMERA: one path, keyframes on the words ----------
const add = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
/** key at frame f, in a place's local metres */
const K = (f: number, pl: Place, pos: V3, target: V3, fov: number): CamKey => ({ f, pos: add(PLACES[pl], pos), target: add(PLACES[pl], target), fov });

export const CAM_KEYS: CamKey[] = [
  // "If you lock a criminal in a wooden shed" — his face at the barred window, then the shed whole
  K(0, "shed", [1.1, 1.15, 2.9], [0, 1.4, 1.0], 50),
  K(wordOf(0, "shed"), "shed", [2.5, 1.7, 5.4], [0, 1.3, 0.5], 50),
  // "But he just kicks down the wall" — swing left for the kick, push in on the grin
  K(wordOf(1, "kicks"), "shed", [-1.6, 1.3, 5.2], [0, 1.0, 0.8], 52),
  K(wordOf(1, "wall") + 6, "shed", [-0.7, 1.2, 4.4], [0, 1.15, 0.7], 50),
  // "So you rebuild it from stone…" — truck right along the coast to the stone cell, over its door of bars, onto the window
  K(wordOf(2, "stone"), "cell", [0.5, 2.4, 5.0], [0.1, 1.4, -0.6], 56),
  K(wordOf(2, "window"), "cell", [0.3, 3.5, 2.8], [0, 1.6, -1.3], 50),
  K(wordOf(3, "cell") + 4, "cell", [0.6, 3.6, 1.45], [0.1, 1.3, -0.6], 56),
  // "But he cuts through the bars with a smuggled blade" — down inside, close on the sawing hand
  K(wordOf(4, "bars"), "cell", [1.25, 2.75, 1.3], [-0.15, 1.45, -1.2], 50),
  K(wordOf(4, "blade") + 8, "cell", [1.15, 2.6, 1.05], [-0.15, 1.55, -1.3], 46),
  // "So you make the bars from super hard steel" — the steel bars; "But he digs through the back of his cell" — down to the hole
  K(wordOf(5, "steel"), "cell", [-1.1, 2.65, 1.2], [0.0, 1.55, -1.3], 48),
  K(wordOf(6, "through"), "cell", [-1.05, 1.6, -0.3], [0.5, 1.2, -1.0], 60),
  K(wordOf(6, "instead"), "cell", [-0.5, 1.3, 0.6], [0.7, 0.75, -1.2], 60),
  // "So you build the cells back to back, in the middle of a huge hall…" — rise out of the cell, fly over the hall's corner, sink in
  K(wordOf(7, "build"), "cell", [0, 5.0, 0.6], [38, 4, 0], 58),
  K(wordOf(7, "back") + 10, "block", [-17, 8.6, 16], [0, 2, 0], 62),
  K(wordOf(7, "hall"), "block", [-12, 7.4, 9.2], [0, 1.5, -1], 62),
  K(wordOf(7, "wall") + 4, "block", [-3, 3.6, 7.0], [1, 1.2, 0], 58),
  // "Dig through, and you're still inside" — straight into the next cell, where he pops out of the hole
  K(wordOf(8, "through"), "block", [2.0, 2.2, 5.8], [1, 1.2, 0.6], 54),
  K(wordOf(8, "inside") + 4, "block", [1.6, 1.5, 3.4], [1, 1.25, 0.8], 48),
  // "This is a cell block." — pull back
  K(wordOf(9, "block") + 4, "block", [4, 3.4, 7.6], [0, 2, 0], 58),
  // "But a hundred prisoners in the yard can rush the guards" — out of the hall, whip round to the crowd charging
  K(wordOf(10, "yard"), "yard", [1.8, 1.4, -11], [-0.4, 1.3, -1], 60),
  K(wordOf(10, "guards") + 6, "yard", [2.3, 1.0, -9.4], [-0.6, 1.4, -2.5], 58),
  // "So you put the guards in a steel cage above the cells, with rifles…" — back into the hall, over the cells, onto the gun gallery
  K(wordOf(11, "cage"), "block", [5, 7.4, 6], [0, 5.5, -8.6], 56),
  K(wordOf(11, "rifles"), "block", [3, 7.0, -2.8], [0, 5.4, -8.6], 48),
  K(wordOf(12, "gun"), "block", [1.4, 6.4, -4.3], [0.2, 5.4, -8.6], 44),
  // "But at dinner, every prisoner is holding a knife" — out of the hall's open front and next door into the mess hall
  K(wordOf(13, "dinner") + 2, "dining", [-4, 3.0, 11], [-2, 1.4, 0], 58),
  K(wordOf(13, "every"), "dining", [-5.5, 1.9, 4.4], [-3, 1.3, -0.6], 56),
  K(wordOf(13, "knife") + 2, "dining", [-0.5, 1.7, 3.4], [0.5, 1.5, -0.6], 52),
  // "So you hide tear gas in the dining hall ceiling, and count every spoon after every meal"
  K(wordOf(14, "gas"), "dining", [2.0, 1.5, 3.2], [3.0, 4.3, -0.5], 58),
  K(wordOf(14, "ceiling"), "dining", [2.6, 1.6, 3.0], [3.8, 4.2, -1.0], 56),
  K(wordOf(14, "spoon"), "dining", [3.4, 1.75, 2.4], [4.6, 1.2, 0.1], 46),
  K(wordOf(14, "after") + 10, "dining", [3.6, 1.8, 2.8], [4.6, 1.25, 0.1], 48),
  // "But someone still climbs the wall and runs" — out of the mess hall, over the yard's side wall, low under the big wall, looking up at him
  K(wordOf(15, "but"), "dining", [2.5, 3.2, 8.5], [3, 1.5, 0], 56),
  K(wordOf(15, "but") + 30, "yard", [14, 8, -6], [-2, 4.5, 9], 56),
  K(wordOf(15, "runs") + 6, "yard", [-1.5, 2.0, 2.5], [0.5, 4.8, 9], 54),
  // "So you move the whole prison onto a rock in a freezing bay" — crane up over the wall and fly out across the bay to the island
  K(wordOf(16, "move") + 4, "yard", [-6, 9, 11], [-20, 10, 300], 54),
  K(wordOf(16, "bay") + 10, "island", [-60, 38, -190], [0, 16, 0], 48),
  // "And that water is not there to keep boats out. It's there to keep prisoners in." — down to the waterline
  K(wordOf(17, "out"), "island", [-20, 3.0, -118], [0, 12, 0], 54),
  K(wordOf(18, "keep"), "island", [10, 2.0, -100], [0, 11, 0], 52),
  // "It's so cold, and the current is so strong, that anyone who swims for it gets dragged out to sea"
  follow(wordOf(19, "cold") + 10, [-2.6, 1.3, -3.4], 54),
  follow(wordOf(19, "cold") + 34, [-2.7, 1.35, -3.5], 53),
  follow(wordOf(19, "cold") + 58, [-2.8, 1.4, -3.6], 52),
  follow(wordOf(19, "swims"), [-3.0, 1.5, -3.8], 50),
  follow(wordOf(19, "swims") + 24, [-3.8, 1.9, -5.0], 50),
  follow(wordOf(19, "sea"), [-5.0, 2.4, -6.5], 50),
  // "Add metal detectors, a searchlight sweeping the water, and a view of a city you'll never reach." — up over the island at dusk
  K(wordOf(20, "searchlight"), "island", [-4, 60, -55], [0, 14, 150], 56),
  K(wordOf(20, "never"), "island", [4, 56, -20], [40, 6, 500], 50),
  // "Congratulations. You have built Alcatraz." — pull back to the whole island, the city glowing behind
  K(wordOf(21, "congratulations") + 8, "island", [-30, 52, -100], [0, 16, 0], 52),
  K(FRAMES - 1, "island", [-80, 44, -170], [0, 15, 0], 50),
];
/** fast flights the checker allows (the camera crosses the bay) */
export const SWEEPS = [{ f0: wordOf(16, "move") + 4, f1: wordOf(16, "bay") + 10 }];

/** the camera at frame F: one smooth path through the keys, plus a breath of handheld drift (more when high up) */
export const camAt = filmCamera(CAM_KEYS, FPS);
