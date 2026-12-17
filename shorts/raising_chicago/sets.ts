// raising_chicago · THE SETS: 1850s Chicago on ONE world (kit/land.ts), all visible at once — the camera flies between them.
// A mud street along x with the buildings' fronts on z = FRONT; the lake (the kit's sea) beyond the street on +z; the river on
// the east running into the lake. Every moving part (planks, wagon, sewer, fill, screws, the lift, the river) is a pure
// function of the frame from layout.ts.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedStone } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand, treeBelt } from "../../kit/land";
import {
  SENT, leverAt, wagonX, WAGON_Z, LAND, MAINLAND, FRONT, TRENCH_Z, STREET_X0, STREET_X1, STREET_Z1, RAISE, HOTEL, TREMONT, RIVAL, RIVER, SEWER,
  plankDropAt, plankSinkAt, sewerLaidAt, fillAt, screwsInAt, liftAt, tiltAt, crackAt, foundationAt, flowAt, outfallAt, wordOf,
} from "./layout";

const M = (c: string) => worldMat(c);
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

// ---------------- textures drawn once ----------------
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
/** brick: one repeat = 1.2 m wide, 0.6 m tall (8 courses) */
const brickTex = (base: string, seed: number) => canvasTex(512, 256, (g) => {
  const R = rnd(seed), b = new THREE.Color(base);
  g.fillStyle = "#cdb9a0"; g.fillRect(0, 0, 512, 256);   // mortar
  const bw = 512 / 6, bh = 256 / 8;
  for (let r = 0; r < 8; r++) for (let i = -1; i < 7; i++) {
    const x = i * bw + (r % 2 ? bw / 2 : 0), k = 0.86 + 0.24 * R(), c = b.clone().multiplyScalar(k);
    g.fillStyle = `#${c.getHexString()}`; g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
    g.fillStyle = "rgba(255,240,220,0.10)"; g.fillRect(x + 3, r * bh + 3, bw - 6, 4);
  }
});
/** mud: dark brown with puddles and wheel ruts */
const mudTex = () => canvasTex(1024, 1024, (g) => {
  const R = rnd(7); g.fillStyle = "#6e5236"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = R() < 0.5 ? "rgba(40,26,14,0.18)" : "rgba(150,118,80,0.14)"; g.beginPath(); g.ellipse(R() * 1024, R() * 1024, 10 + 40 * R(), 6 + 20 * R(), R() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { const x = R() * 1024, y = R() * 1024, rx = 40 + 70 * R(), ry = 18 + 30 * R();
    g.fillStyle = "#4a3624"; g.beginPath(); g.ellipse(x, y, rx + 8, ry + 6, 0, 0, 7); g.fill();
    g.fillStyle = "#5d6d6a"; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(230,240,235,0.35)"; g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.35, ry * 0.18, 0, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(35,22,12,0.45)"; g.lineWidth = 9;
  for (const y of [300, 360, 640, 700]) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + 10 * Math.sin(x * 0.02 + y)); g.stroke(); }
});
/** a screw thread (diagonal bands) */
const threadTex = () => canvasTex(128, 128, (g) => {
  g.fillStyle = "#5d636c"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#2c3036"; g.lineWidth = 12;
  for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 42); g.lineTo(128, i * 42 + 42); g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 4;
  for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 42 + 12); g.lineTo(128, i * 42 + 54); g.stroke(); }
});
/** river water with flow chevrons (pointing +v) */
const riverTex = () => canvasTex(256, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "#3d7f9a"); gr.addColorStop(0.5, "#4f97b2"); gr.addColorStop(1, "#3d7f9a");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = "rgba(235,250,255,0.55)"; g.lineWidth = 10; g.lineCap = "round";
  for (const y of [80, 336]) { g.beginPath(); g.moveTo(60, y + 50); g.lineTo(128, y); g.lineTo(196, y + 50); g.stroke(); }
  g.strokeStyle = "rgba(235,250,255,0.22)"; g.lineWidth = 4;
  for (let i = 0; i < 12; i++) { const x = 20 + (i * 53) % 220, y = (i * 97) % 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 40); g.stroke(); }
});

/** a box whose UVs are in metres / tile (so a repeating texture keeps its scale on every face) */
const uvBox = (w: number, h: number, d: number, tu: number, tv: number) => {
  const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv as THREE.BufferAttribute;
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / tu, uv.getY(i) * dims[f][1] / tv); }
  return geo;
};

// ---------------- buildings ----------------
type BSpec = { w: number; d: number; h: number; floors: number };
/** a brick block with windows on the front and the sides, a cornice, a ground-floor door and a sign */
function brickBlock(s: BSpec, brick: string, trim: string, label: string, seed: number) {
  const g = new THREE.Group(), B = new Builder(), tex = brickTex(brick, seed);
  const wall = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 });
  const body = new THREE.Mesh(uvBox(s.w, s.h, s.d, 1.2, 0.6), wall); body.position.y = s.h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const trimM = M(trim), glass = M("#2c3f5c"), sill = M("#e8dcc4"), lite = M("#f3c86a");
  // sill beam (where the screws push), string courses, cornice
  B.box(s.w + 0.12, 0.34, s.d + 0.12, paintedWood({ base: "#6b4a2e", width: 0.3, metres: 1.5 }), 0, 0.17, 0);
  const fh = (s.h - 0.9) / s.floors;
  for (let k = 1; k < s.floors; k++) B.box(s.w + 0.1, 0.12, s.d + 0.1, sill, 0, k * fh + 0.2, 0);
  B.box(s.w + 0.7, 0.45, s.d + 0.7, trimM, 0, s.h + 0.12, 0); B.box(s.w + 0.4, 0.25, s.d + 0.4, sill, 0, s.h - 0.22, 0);
  // windows: the ground floor gets the door in the middle of the front
  const R = rnd(seed + 3);
  const win = (x: number, y: number, z: number, ry: number) => {
    const ww = 0.95, wh = Math.min(1.7, fh * 0.55), lit = R() < 0.18;
    B.at([x, y, z], [0, ry, 0], 1, () => {
      B.box(ww + 0.22, wh + 0.22, 0.1, sill, 0, 0, 0.0); B.box(ww, wh, 0.12, lit ? lite : glass, 0, 0, 0.02);
      B.box(0.06, wh, 0.14, sill, 0, 0, 0.03); B.box(ww, 0.06, 0.14, sill, 0, wh * 0.15, 0.03);
      B.box(ww + 0.36, 0.12, 0.24, sill, 0, -wh / 2 - 0.12, 0.08); B.box(ww + 0.3, 0.16, 0.16, trimM, 0, wh / 2 + 0.16, 0.06);
    });
  };
  for (let k = 0; k < s.floors; k++) {
    const y = 0.45 + k * fh + fh * 0.5, nx = Math.max(2, Math.floor(s.w / 2.2)), nz = Math.max(2, Math.floor(s.d / 2.4));
    for (let i = 0; i < nx; i++) { const x = -s.w / 2 + (s.w / nx) * (i + 0.5); if (k === 0 && Math.abs(x) < 1.6) continue; win(x, y, s.d / 2 + 0.03, 0); }
    for (let i = 0; i < nz; i++) { const z = -s.d / 2 + (s.d / nz) * (i + 0.5); win(s.w / 2 + 0.03, y, z, Math.PI / 2); win(-s.w / 2 - 0.03, y, z, -Math.PI / 2); }
  }
  // the door: a dark double door under a fanlight, two steps, a little canopy
  B.box(1.9, 2.5, 0.12, M("#3a2416"), 0, 1.6, s.d / 2 + 0.05); B.box(0.05, 2.4, 0.14, M("#20140c"), 0, 1.6, s.d / 2 + 0.07);
  B.box(0.1, 0.1, 0.1, M("#e2b84a"), 0.25, 1.5, s.d / 2 + 0.13); B.box(0.1, 0.1, 0.1, M("#e2b84a"), -0.25, 1.5, s.d / 2 + 0.13);
  B.box(2.3, 0.55, 0.1, lite, 0, 3.1, s.d / 2 + 0.05); B.box(2.6, 0.12, 0.9, trimM, 0, 3.5, s.d / 2 + 0.45);
  B.box(2.4, 0.2, 0.5, paintedStone({ base: "#b8ab95", metres: 2, seed }), 0, 0.1, s.d / 2 + 0.25);
  g.add(B.done());
  // needle beams: timbers pushed through the wall base for the screws to lift on (shown with the screws)
  const needles = new THREE.Group(), NB = new Builder(), nw = paintedWood({ base: "#6e4a2a", width: 0.2, metres: 1.2, seed: seed + 5 });
  for (let i = 0; i < Math.floor(s.w / 1.0); i++) NB.box(0.26, 0.24, 1.2, nw, -s.w / 2 + (i + 0.5) * (s.w / Math.floor(s.w / 1.0)), 1.02, s.d / 2 + 0.2);
  for (const sx of [-1, 1]) for (let i = 0; i < Math.floor(s.d / 1.2); i++) NB.box(1.2, 0.24, 0.26, nw, sx * (s.w / 2 + 0.2), 1.02, -s.d / 2 + (i + 0.5) * (s.d / Math.floor(s.d / 1.2)));
  needles.add(NB.done()); needles.visible = false; needles.name = "needles"; g.add(needles);
  if (label === "GRAND HOTEL") { const BB = new Builder(), iron = M("#2e2a2c"), fy = 0.45 + fh;
    BB.box(2.8, 0.14, 1.1, paintedStone({ base: "#c9bda6", metres: 1.5, seed }), -3.5, fy, s.d / 2 + 0.55);
    BB.box(2.8, 0.06, 0.06, iron, -3.5, fy + 1.0, s.d / 2 + 1.07); for (let i = 0; i <= 12; i++) BB.box(0.035, 0.95, 0.035, iron, -4.9 + i * (2.8 / 12), fy + 0.52, s.d / 2 + 1.07);
    for (const sx of [-1, 1]) BB.box(0.06, 0.06, 1.1, iron, -3.5 + sx * 1.4, fy + 1.0, s.d / 2 + 0.55);
    g.add(BB.done()); }
  const sg = sign(label, Math.min(s.w * 0.7, 8.5), 1.1, "#f3e6c8", "#3a1f12"); sg.position.set(0, s.h - 1.1, s.d / 2 + 0.25); g.add(sg);
  inkOutline(g, { width: 0.03, min: 2, max: 6 });
  return g;
}
/** a wooden false-front shop (they stay at the old street level) */
function woodShop(w: number, h: number, d: number, base: string, label: string, seed: number) {
  const g = new THREE.Group(), B = new Builder(), plank = paintedWood({ base, width: 0.2, vertical: true, metres: 1.8, nails: true, seed });
  B.box(w, h, d, plank, 0, h / 2, 0); B.box(w + 0.4, 1.2, 0.2, plank, 0, h + 0.5, d / 2 - 0.1);
  B.box(1.1, 2.1, 0.08, M("#3d2818"), -w / 4, 1.05, d / 2 + 0.02); B.box(1.6, 1.3, 0.08, M("#2c3f5c"), w / 5, 1.7, d / 2 + 0.02);
  B.box(1.8, 0.1, 0.12, M("#f0e6d2"), w / 5, 1.0, d / 2 + 0.06);
  for (let i = 0; i < 5; i++) B.box(w / 5, 0.05, 1.0, M(i % 2 ? "#f4efe4" : "#3e7d5a"), -w / 2 + w / 10 + (i * w) / 5, 2.6, d / 2 + 0.48, 0, [0.4, 0, 0]);
  g.add(B.done()); const sg = sign(label, w * 0.8, 0.7); sg.position.set(0, h + 0.5, d / 2 + 0.03); g.add(sg);
  inkOutline(g, { width: 0.025, min: 2, max: 6 });
  return g;
}

// ---------------- jackscrews ----------------
const SCREW_PITCH = 0.06; // m of rise per turn (drawn coarser than a real 1860 screw so the thread reads)
type Screw = { g: THREE.Group; rod: THREE.Mesh; lever: THREE.Group; x: number; z: number; out: THREE.Vector3 };
function makeScrews(side: "front" | "east" | "west", s: BSpec, thread: THREE.MeshStandardMaterial, list: Screw[]) {
  const n = side === "front" ? Math.floor(s.w / 1.0) : Math.floor(s.d / 1.2);
  const crib = paintedWood({ base: "#7a5634", width: 0.16, metres: 1.4 }), iron = M("#41464e");
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = side === "front" ? -s.w / 2 + t * s.w : (side === "east" ? s.w / 2 + 0.38 : -s.w / 2 - 0.38),
      z = side === "front" ? s.d / 2 + 0.38 : -s.d / 2 + t * s.d;
    const g = new THREE.Group(), B = new Builder();
    B.box(0.5, 0.18, 0.5, crib, 0, 0.09, 0); B.box(0.36, 0.14, 0.36, iron, 0, 0.25, 0);   // timber crib + iron base
    g.add(B.done());
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1, 14), thread); rod.castShadow = true; g.add(rod);
    const lever = new THREE.Group(), LB = new Builder();
    LB.box(0.22, 0.16, 0.22, iron, 0, 0, 0); LB.cyl(0.03, 1.5, M("#2b2f35"), 0, 0, 0, [0, 0, Math.PI / 2], 8);
    lever.add(LB.done()); g.add(lever);
    inkOutline(g, { width: 0.012, min: 1, max: 3 });
    const out = side === "front" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(side === "east" ? 1 : -1, 0, 0);
    list.push({ g, rod, lever, x, z, out });
  }
}

export const mountSets = (root: THREE.Group) => {
  const world = buildLand({ bounds: MAINLAND, height: LAND, shore: "+z",
    hills: [[-60, -170, 120, 30, 60, "#7fb65a"], [60, -200, 150, 40, 70, "#76ad57"], [150, -160, 100, 32, 60, "#80b75c"]],
    poles: { from: [-44, -16], to: [56, -16], step: 14 },
    trees: [["oak", 2, -10, -16, 9], ["linden", 4, 9, -18, 10], ["poplar", 3, 40, -19, 12], ["birch", 1, -32, -15, 8.5], ["oak", 6, 52, -14, 9],
      ["linden", 7, 80, -4, 10], ["poplar", 8, 78, 18, 11], ...treeBelt([-80, -46], [140, -46], 18)],
    bushes: [[1, -30, 14, 1.1], [2, 48, 15, 1.0, true], [3, 74, 30, 1.2]],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, -760, 460, 8]] });
  root.add(world.g);
  const G = new THREE.Group(); root.add(G);

  // the mud street (the old level) — from the buildings' fronts to beyond the far side
  const mt = mudTex(); mt.repeat.set((STREET_X1 - STREET_X0) / 14, (STREET_Z1 - FRONT) / 14);
  const mud = new THREE.Mesh(new THREE.PlaneGeometry(STREET_X1 - STREET_X0, STREET_Z1 - FRONT + 2), new THREE.MeshStandardMaterial({ map: mt, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -3 }));
  mud.rotation.x = -Math.PI / 2; mud.position.set((STREET_X0 + STREET_X1) / 2, LAND + 0.012, (FRONT + STREET_Z1) / 2 + 1); mud.receiveShadow = true; mud.userData.noInk = true; G.add(mud);

  // the buildings (the hotel and the Tremont House are lifted; the rival's hotel and the shops stay down)
  const hotel = brickBlock(HOTEL, "#a8533a", "#e8dcc4", "GRAND HOTEL", 11), tremont = brickBlock(TREMONT, "#9a5a42", "#efe4cc", "TREMONT HOUSE", 23),
    rival = brickBlock(RIVAL, "#b06a46", "#dcd0b6", "PALACE HOTEL", 31);
  hotel.position.set(HOTEL.x, LAND, FRONT - HOTEL.d / 2); tremont.position.set(TREMONT.x, LAND, FRONT - TREMONT.d / 2); rival.position.set(RIVAL.x, LAND, FRONT - RIVAL.d / 2);
  G.add(hotel, tremont, rival);
  const shops: [number, number, number, string, string][] = [[10.9, 6, 6.5, "#c9a06a", "DRY GOODS"], [-10.2, 5, 6, "#9ab0b8", "BARBER"], [-30, 9, 7, "#b88a58", "SALOON"],
    [-41, 6, 6.5, "#a9b48a", "BANK"], [39.5, 7, 7, "#c8b07a", "HARDWARE"], [50, 7, 6, "#a98f6a", "GROCER"]];
  shops.forEach(([x, w, h, c, l], i) => { const s = woodShop(w, h, 6, c, l, 40 + i); s.position.set(x, LAND, FRONT - 3); G.add(s); });

  // the planks: a walkway across the mud from the far side to your door, dropped on "planks", sinking on line 1
  const plankM = paintedWood({ base: "#b98a58", width: 0.32, metres: 1.6, seed: 5 }), planks: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) for (const sx of [-0.36, 0.36]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 1.25), plankM); p.castShadow = p.receiveShadow = true;
    p.userData.base = [HOTEL.x + sx + (rnd(i * 7 + (sx > 0 ? 1 : 2))() - 0.5) * 0.12, FRONT + 0.9 + i * 1.22, (rnd(i + 9)() - 0.5) * 0.12]; G.add(p); planks.push(p);
  }
  // the wagon: rolls along the street axle-deep, over the planks on line 1; sewage squirts up through the cracks
  const wagon = new THREE.Group(); { const B = new Builder(), wood = paintedWood({ base: "#8e6440", width: 0.22, metres: 1.6, seed: 12 });
    B.box(2.8, 0.5, 1.5, wood, 0, 0.75, 0); B.box(2.8, 0.45, 0.08, wood, 0, 1.2, 0.71); B.box(2.8, 0.45, 0.08, wood, 0, 1.2, -0.71);
    B.box(0.08, 0.45, 1.5, wood, 1.36, 1.2, 0); B.box(0.08, 0.45, 1.5, wood, -1.36, 1.2, 0);
    for (let i = 0; i < 5; i++) B.ball(0.32, M(["#c8a24a", "#b58c3e", "#d6b25a"][i % 3]), -0.9 + i * 0.45, 1.2, (i % 2 ? 0.25 : -0.2), [1, 0.8, 1]);   // sacks
    B.box(1.9, 0.08, 0.08, M("#5a3b22"), 2.3, 0.65, 0.3); B.box(1.9, 0.08, 0.08, M("#5a3b22"), 2.3, 0.65, -0.3);   // shafts
    for (const [x, z] of [[-0.95, 0.82], [0.95, 0.82], [-0.95, -0.82], [0.95, -0.82]]) { B.cyl(0.62, 0.1, M("#6b4a2e"), x, 0.45, z, [Math.PI / 2, 0, 0], 18); B.cyl(0.12, 0.16, M("#3a2a1c"), x, 0.45, z, [Math.PI / 2, 0, 0], 10); }
    wagon.add(B.done()); inkOutline(wagon, { width: 0.02, min: 2, max: 5 }); G.add(wagon); }
  const drops: THREE.Mesh[] = []; const dropM = new THREE.MeshStandardMaterial({ color: "#5a4426", roughness: 0.4 });
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07 + 0.04 * (i % 3), 8, 6), dropM); d.visible = false; G.add(d); drops.push(d); }

  // the sewer: a brick pipe laid ON the street, then buried; its end pours into the river
  const sewerM = new THREE.MeshStandardMaterial({ map: (() => { const t = brickTex("#8a4a34", 77); t.repeat.set(4, 1); return t; })(), roughness: 0.9 });
  const pipeLen = SEWER.x1 - SEWER.x0, pipe = new THREE.Mesh(new THREE.CylinderGeometry(SEWER.r, SEWER.r, pipeLen, 24, 1, true), sewerM);
  pipe.rotation.z = Math.PI / 2; pipe.castShadow = true; G.add(pipe);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(SEWER.r, 0.12, 8, 24), M("#6d3a28")); mouth.rotation.y = Math.PI / 2; mouth.position.set(SEWER.x1, LAND + SEWER.r, SEWER.z); G.add(mouth);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(SEWER.r - 0.05, 24), M("#1a120c")); hole.rotation.y = Math.PI / 2; hole.position.set(SEWER.x1 + 0.01, LAND + SEWER.r, SEWER.z); G.add(hole);
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 1.6, 12, 1, true), new THREE.MeshStandardMaterial({ color: "#6b5a34", roughness: 0.3, transparent: true, opacity: 0.85 }));
  pour.position.set(SEWER.x1 + 0.6, LAND + 0.1, SEWER.z); pour.rotation.z = -0.6; G.add(pour);

  // the street fill: rises from the mud to RAISE; plank-paved top, a timber retaining wall facing the trench
  const fillW = STREET_X1 - STREET_X0, fillD = STREET_Z1 - TRENCH_Z;
  const fill = new THREE.Group(); {
    const top = new THREE.Mesh(new THREE.BoxGeometry(fillW, 1, fillD), [paintedWood({ base: "#7a5636", width: 0.25, vertical: true, metres: 2 }), paintedWood({ base: "#7a5636", width: 0.25, vertical: true, metres: 2 }),
      paintedWood({ base: "#a07a52", width: 0.3, metres: 2.4, nails: true, seed: 3 }), M("#5a4028"), paintedWood({ base: "#7a5636", width: 0.25, vertical: true, metres: 2 }), paintedWood({ base: "#6e4c2e", width: 0.28, vertical: true, metres: 2, nails: true, seed: 8 })]);
    top.castShadow = top.receiveShadow = true; fill.add(top); inkOutline(fill, { width: 0.03, min: 2, max: 5 });
    fill.position.set((STREET_X0 + STREET_X1) / 2, LAND, TRENCH_Z + fillD / 2); G.add(fill); }
  // the ladder down into the trench at your door
  const ladder = new THREE.Group(); { const B = new Builder(), w = paintedWood({ base: "#b68a5a", width: 0.1, metres: 1 });
    for (const x of [-0.25, 0.25]) B.box(0.07, 3.3, 0.07, w, x, 1.65, 0); for (let i = 0; i < 9; i++) B.box(0.5, 0.05, 0.05, w, 0, 0.3 + i * 0.35, 0);
    ladder.add(B.done()); ladder.position.set(HOTEL.x + 1.4, LAND, TRENCH_Z - 0.85); ladder.rotation.x = 0.25; inkOutline(ladder, { width: 0.012, min: 1, max: 3 }); G.add(ladder); }
  // the plank bridge over the trench (once the hotel is up) and the new stone foundation under it
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(4, 0.14, FRONT * -1 + TRENCH_Z + 0.4), paintedWood({ base: "#b08454", width: 0.28, metres: 1.6, seed: 9 }));
  bridge.position.set(HOTEL.x, LAND + RAISE - 0.07, (FRONT + TRENCH_Z) / 2); bridge.castShadow = true; G.add(bridge);
  const stoneM = paintedStone({ base: "#b9ad97", metres: 2.4, cracks: 6, seed: 61 });
  const foundation = new THREE.Mesh(uvBox(HOTEL.w, 1, HOTEL.d, 1.2, 0.6), stoneM); foundation.castShadow = true; G.add(foundation);
  const tFound = new THREE.Mesh(new THREE.BoxGeometry(TREMONT.w, 1, TREMONT.d), stoneM); tFound.castShadow = true; G.add(tFound);
  // the crack on the hotel's front (a zigzag decal near the east corner)
  const crackTex = canvasTex(128, 512, (g) => { g.strokeStyle = "#1f1410"; g.lineWidth = 9; g.lineJoin = "round"; g.beginPath(); g.moveTo(70, 0);
    for (let y = 40, s = 1; y <= 512; y += 40, s = -s) g.lineTo(64 + s * (18 + (y % 3) * 6), y); g.stroke(); });
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 4.5), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  crack.position.set(HOTEL.w / 2 - 1.3, 6.2, HOTEL.d / 2 + 0.06); hotel.add(crack);

  // the jackscrews under the hotel's and the Tremont's walls
  const thread = new THREE.MeshStandardMaterial({ map: threadTex(), roughness: 0.5, metalness: 0.2 }); (thread.map as THREE.Texture).repeat.set(1, 6);
  const screws: Screw[] = [], tScrews: Screw[] = [];
  for (const side of ["front", "east", "west"] as const) { makeScrews(side, HOTEL, thread, screws); makeScrews(side, TREMONT, thread, tScrews); }
  screws.forEach((s) => G.add(s.g)); tScrews.forEach((s) => G.add(s.g));

  // the river: a strip of water on the land running into the lake; chevrons show the flow (two layers that cross-fade on "backward")
  const riverLen = MAINLAND.z[1] - MAINLAND.z[0] + 6;
  const mkRiver = (flip: boolean) => { const t = riverTex(); t.repeat.set(1, riverLen / 18); if (flip) { t.center.set(0.5, 0.5); t.rotation = Math.PI; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(RIVER.w, riverLen), new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.05, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.set(RIVER.x, LAND + (flip ? 0.03 : 0.025), (MAINLAND.z[0] + MAINLAND.z[1]) / 2 + 3); m.userData.noInk = true; G.add(m); return m; };
  const riverA = mkRiver(false), riverB = mkRiver(true);
  { const B = new Builder(), bank = paintedStone({ base: "#8f8270", metres: 3, seed: 71 });
    for (const sx of [-1, 1]) B.box(0.6, 0.35, riverLen, bank, RIVER.x + sx * (RIVER.w / 2 + 0.3), LAND + 0.1, (MAINLAND.z[0] + MAINLAND.z[1]) / 2 + 3);
    const banks = B.done(); G.add(banks); }

  // THE MECHANISM (line 10): a yellow ramp beside screw 3 that wraps into a helix round it — "a screw is just a ramp wrapped round a pole"
  const SX = HOTEL.x - 6.5, SZ = FRONT + 0.38, yel = new THREE.MeshBasicMaterial({ color: "#ffc93c", transparent: true });
  const helixPts: THREE.Vector3[] = []; for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * Math.PI * 2 * 3.5; helixPts.push(new THREE.Vector3(Math.cos(a) * 0.105, 0.36 + t * 0.36, Math.sin(a) * 0.105)); }
  const helixGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 320, 0.016, 8, false), helix = new THREE.Mesh(helixGeo, yel);
  helix.position.set(SX, LAND, SZ); G.add(helix);
  const rampShape = new THREE.Shape(); rampShape.moveTo(0, 0); rampShape.lineTo(0.55, 0); rampShape.lineTo(0.55, 0.36); rampShape.closePath();
  const rampM = new THREE.Mesh(new THREE.ShapeGeometry(rampShape), new THREE.MeshBasicMaterial({ color: "#ffc93c", transparent: true, side: THREE.DoubleSide }));
  rampM.position.set(SX - 0.2, LAND + 0.36, SZ + 0.14); rampM.rotation.y = -Math.PI / 2; G.add(rampM);
  const rampEdge = new THREE.LineSegments(new THREE.EdgesGeometry(rampM.geometry), new THREE.LineBasicMaterial({ color: "#2e1a10", transparent: true })); rampM.add(rampEdge);
  const scrW = wordOf(10, "screw"), rmpW = wordOf(10, "ramp"), poleW = wordOf(10, "pole"), advW = wordOf(11, "advantage");
  const n0 = wordOf(0, "planks"), sq = wordOf(1, "squirt");
  return {
    update: (F: number, night: number, cam: THREE.Camera) => {
      world.update(F, night, cam);
      // planks: fall in from above one after another, then sink and tilt
      const drop = plankDropAt(F), sink = plankSinkAt(F);
      planks.forEach((p, i) => { const b = p.userData.base as number[], k = Math.min(1, Math.max(0, drop * 1.6 - i * 0.05));
        p.visible = F >= n0 - 12; p.position.set(b[0], LAND + 0.05 + (1 - k) * 1.4 - sink * 0.06, b[1]); p.rotation.set((1 - k) * 0.5 + sink * (i % 2 ? 0.05 : -0.04), b[2], sink * (i % 3 - 1) * 0.04); });
      // the wagon: from the west, over the planks on "squirt", then on east; sunk to its axles, rocking
      const wx = wagonX(F); wagon.position.set(wx, LAND - 0.4, WAGON_Z); wagon.rotation.set(0.03 * Math.sin(F * 0.3), 0, 0.02 * Math.sin(F * 0.21));
      wagon.visible = fillAt(F) < 0.2;
      drops.forEach((d, i) => { const t = (F - sq + 6 - (i % 5) * 2) / 18; d.visible = t > 0 && t < 1 && F < sq + 40;
        const ang = i * 2.4, sp = 0.9 + (i % 4) * 0.25; d.position.set(HOTEL.x + Math.cos(ang) * sp * t * 0.9, LAND + 0.1 + sp * 1.6 * t - 3.2 * t * t, WAGON_Z + Math.sin(ang) * sp * t * 0.6); });
      // sewer: laid from the west, buried by the fill
      const laid = sewerLaidAt(F), L = Math.max(0.01, laid * pipeLen); pipe.scale.set(1, L / pipeLen, 1); pipe.position.set(SEWER.x0 + L / 2, LAND + SEWER.r, SEWER.z);
      pipe.visible = laid > 0.002; mouth.visible = hole.visible = laid > 0.98; pour.visible = outfallAt(F) > 0.02; pour.scale.set(1, Math.max(0.01, outfallAt(F)), 1);
      const fh = fillAt(F); fill.visible = fh > 0.01; fill.scale.y = Math.max(0.01, fh); fill.position.y = LAND + fh / 2;
      mud.visible = true; planks.forEach((p) => (p.visible = p.visible && fh < 0.5));
      ladder.visible = fh > RAISE * 0.8 && foundationAt(F) < 0.98;
      // the lift
      const lift = liftAt(F), tilt = tiltAt(F), fnd = foundationAt(F);
      hotel.position.y = LAND + lift; hotel.rotation.z = -tilt; tremont.position.y = LAND + lift;
      (crack.material as THREE.MeshBasicMaterial).opacity = crackAt(F);
      foundation.visible = fnd > 0.01; foundation.scale.y = Math.max(0.01, lift * fnd); foundation.position.set(HOTEL.x, LAND + lift * fnd / 2, FRONT - HOTEL.d / 2);
      tFound.visible = fnd > 0.01; tFound.scale.y = Math.max(0.01, lift * fnd); tFound.position.set(TREMONT.x, LAND + lift * fnd / 2, FRONT - TREMONT.d / 2);
      bridge.visible = F >= SENT[15] - 12;
      // screws: slide in under the walls on "jackscrews", extend with the lift, the levers turn with it; gone once the foundation is in
      const sIn = screwsInAt(F);
      const place = (list: Screw[], b: BSpec, cx: number) => list.forEach((s, i) => {
        const slide = (1 - sIn) * 1.6, h = 0.5 + lift, z0 = FRONT - b.d / 2;
        s.g.visible = sIn > 0.01 && fnd < 0.95; s.g.position.set(cx + s.x + s.out.x * slide, LAND, z0 + s.z + s.out.z * slide);
        s.rod.scale.set(1, h, 1); s.rod.position.y = 0.32 + h / 2; s.lever.position.y = 0.82 + lift;   // the capstan head, pushing on the needle beam's underside
        s.lever.rotation.y = list === screws && s.out.z > 0 ? -Math.PI / 2 + (i % 2 === 0 ? leverAt(F, i) : 0) : (lift / SCREW_PITCH) * Math.PI * 0.5 + i * 0.7;
      });
      place(screws, HOTEL, HOTEL.x); place(tScrews, TREMONT, TREMONT.x);
      for (const b of [hotel, tremont]) { const n = b.getObjectByName("needles"); if (n) n.visible = sIn > 0.5 && fnd < 0.95; }
      (thread.map as THREE.Texture).offset.y = -lift / SCREW_PITCH * 0.25;
      // the mechanism graphic: the ramp appears on "ramp", folds away as the helix draws itself round the screw by "pole"
      const rIn = Math.min(1, Math.max(0, (F - (rmpW - 8)) / 10)), wrap = Math.min(1, Math.max(0, (F - rmpW - 6) / Math.max(10, poleW + 6 - rmpW - 6))), out = Math.min(1, Math.max(0, (F - advW - 10) / 12));
      rampM.visible = rIn > 0 && wrap < 1 && F > scrW - 10; (rampM.material as THREE.MeshBasicMaterial).opacity = rIn * (1 - wrap); (rampEdge.material as THREE.LineBasicMaterial).opacity = rIn * (1 - wrap);
      rampM.scale.set(Math.max(0.01, 1 - wrap), 1, 1);
      helix.visible = wrap > 0 && out < 1; helixGeo.setDrawRange(0, Math.floor(helixGeo.index!.count * wrap / 6) * 6); yel.opacity = 1 - out;
      // the river: chevrons drift toward the lake, then away from it
      const fl = flowAt(F), a = riverA.material as THREE.MeshStandardMaterial, b = riverB.material as THREE.MeshStandardMaterial;
      a.opacity = Math.min(1, Math.max(0, (fl + 1) / 2)) * 0.98 + 0.02; b.opacity = Math.min(1, Math.max(0, (1 - fl) / 2)); riverB.visible = b.opacity > 0.01;
      (a.map as THREE.Texture).offset.y = -F * 0.004; (b.map as THREE.Texture).offset.y = -F * 0.004;
    },
  };
};
