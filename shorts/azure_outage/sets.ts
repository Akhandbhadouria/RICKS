// azure_outage · THE SETS: every place on ONE world (kit/land.ts), all visible at once — the camera flies between them.
// West → east: the cloud team's office (open front, a roof over its back half, the wall map of servers), your workbench with
// the first computer and the tiny cloud, the server hall (open air, rows of racks, a robot host agent on each rack, the
// deployment belt with its lever, the gantry arm on rails), the clock and the cable on poles, and the town (website billboard,
// database warehouse, airport check-in and a plane). Generic, invented designs: no real company's logos or colours.
// Every moving part is a pure function of the frame from layout.ts.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { paintedWood, paintedStone, paintedMetal } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand, treeBelt } from "../../kit/land";
import {
  LAND, PAD, MAINLAND, OFFICE, MAP, SOCKET, ROUTER, BENCH, TINY_CLOUD, RACK, RACKS, MY_RACK, ROWS, HALL, BELT, LEVER, GANTRY, BILLBOARD, WAREHOUSE,
  TERMINAL, DESK, PLANE, CLOCK, CABLE, CABLE_GAP, robotAt, rampF, wordOf,
  mapDarkAt, tinyCloudAt, filesAt, smokeAt, rackUpAt, robotInAt, failAt, fails, siteDownAt, dbDownAt, checkinDownAt, beltPos, leverAngle,
  hatchAt, fixMineAt, gantryX, clockHours, cableBreakAt, SPUTTER_F, JUNK_F, RESTART_F, MY_ROBOT_F, MARK, GANTRY_F0, GANTRY_F1,
} from "./layout";

const M = (c: string) => worldMat(c);
const glow = (c: string) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

// ---------------- the wall map: painted continents with server dots that go dark, redrawn when the count changes ----------------
const MAP_DOTS = (() => { const R = rnd(17), d: [number, number][] = [];
  const blobs: [number, number, number, number][] = [[0.2, 0.33, 0.12, 0.14], [0.27, 0.7, 0.06, 0.15], [0.5, 0.3, 0.07, 0.09], [0.53, 0.62, 0.07, 0.17], [0.72, 0.34, 0.15, 0.13], [0.84, 0.74, 0.06, 0.06]];
  for (const [x, y, rx, ry] of blobs) for (let i = 0; i < 9; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.8; d.push([x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]); }
  return { blobs, d }; })();
function makeWallMap() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 380; const g = c.getContext("2d")!;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  let last = -1;
  const draw = (dark: number) => {
    const n = Math.round(dark * MAP_DOTS.d.length); if (n === last) return; last = n;
    g.fillStyle = "#16324a"; g.fillRect(0, 0, 1024, 380);
    g.strokeStyle = "rgba(120,180,220,0.18)"; g.lineWidth = 2; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 380); g.stroke(); }
    for (let y = 0; y < 380; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    g.fillStyle = "#2f6a62"; for (const [x, y, rx, ry] of MAP_DOTS.blobs) { g.beginPath(); g.ellipse(x * 1024, y * 380, rx * 1024, ry * 380, 0, 0, 7); g.fill(); }
    // the dots go dark in a fixed order (west to east, a wave)
    const order = MAP_DOTS.d.map((p, i) => [p[0] + 0.15 * Math.sin(i * 3.1), i] as [number, number]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const off = new Set(order.slice(0, n));
    MAP_DOTS.d.forEach(([x, y], i) => { const on = !off.has(i);
      if (on) { g.fillStyle = "rgba(120,255,150,0.25)"; g.beginPath(); g.arc(x * 1024, y * 380, 15, 0, 7); g.fill(); }
      g.fillStyle = on ? "#7dff9a" : "#d13b3b"; g.beginPath(); g.arc(x * 1024, y * 380, on ? 7 : 6, 0, 7); g.fill(); });
    t.needsUpdate = true;
  };
  draw(0);
  return { tex: t, draw };
}

// ---------------- the office: open front (+z), half walls on the sides, a roof over the back half ----------------
function buildOffice() {
  const g = new THREE.Group(), B = new Builder(), { x0, x1, z0, z1, h, floor } = OFFICE, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2;
  const wall = paintedStone({ base: "#e6dfd2", metres: 3, cracks: 0, seed: 5 }), trim = M("#4d6a86"), wood = paintedWood({ base: "#c99a64", width: 0.3, metres: 1.8, seed: 7 });
  B.box(w + 0.4, floor, d + 0.2, paintedWood({ base: "#a8835c", width: 0.4, metres: 2.4, seed: 3 }), cx, LAND + floor / 2, (z0 + z1) / 2);   // the floor
  B.box(w, h, 0.25, wall, cx, LAND + floor + h / 2, z0);                                                                                     // back wall
  for (const sx of [x0, x1]) B.box(0.25, h, 3.2, wall, sx, LAND + floor + h / 2, z0 + 1.6);                                               // half side walls
  B.box(w + 0.9, 0.3, 3.9, M("#6f7f8e"), cx, LAND + floor + h + 0.15, z0 + 1.7);                                                             // the roof (back half)
  B.box(w + 1.0, 0.12, 0.2, trim, cx, LAND + floor + h + 0.36, z0 + 3.62);
  for (const sx of [x0 + 0.15, x1 - 0.15]) B.box(0.18, h, 0.18, trim, sx, LAND + floor + h / 2, z0 + 3.55);                              // posts under the roof's edge
  // two desks with monitors and chairs; a plant; a water cooler
  for (const dx of [cx - 3.2, cx + 3.2]) {
    B.box(1.8, 0.07, 0.85, wood, dx, LAND + floor + 0.74, -4.6); for (const [lx, lz] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) B.box(0.06, 0.72, 0.06, M("#3b3f46"), dx + lx, LAND + floor + 0.37, -4.6 + lz);
    B.box(0.7, 0.45, 0.05, M("#22262d"), dx, LAND + floor + 1.08, -4.85); B.box(0.62, 0.37, 0.02, glow("#5fb4e6"), dx, LAND + floor + 1.08, -4.82);
    B.box(0.08, 0.2, 0.08, M("#22262d"), dx, LAND + floor + 0.85, -4.85); B.box(0.5, 0.03, 0.18, M("#e8e6e0"), dx, LAND + floor + 0.79, -4.4);
    B.box(0.5, 0.08, 0.5, M("#3a5f8a"), dx, LAND + floor + 0.48, -3.85); B.box(0.5, 0.55, 0.08, M("#3a5f8a"), dx, LAND + floor + 0.78, -3.6); B.cyl(0.04, 0.44, M("#2b2f35"), dx, LAND + floor + 0.22, -3.85);
  }
  B.cyl(0.22, 0.4, M("#b0623c"), x1 - 0.7, LAND + floor + 0.2, z0 + 0.6, [0, 0, 0], 12, 0.17); B.ball(0.42, M("#4f9a4a"), x1 - 0.7, LAND + floor + 0.78, z0 + 0.6, [1, 1.2, 1]);
  B.box(0.36, 1.0, 0.36, M("#e4e8ec"), x1 - 1.6, LAND + floor + 0.5, z0 + 0.45); B.cyl(0.17, 0.42, M("#8cc8f0"), x1 - 1.6, LAND + floor + 1.21, z0 + 0.45, [0, 0, 0], 12);
  // the desk lamp on the left desk (lit: the power is on) and its cable down to the socket
  B.cyl(0.12, 0.03, M("#2b2f35"), cx - 3.9, LAND + floor + 0.79, -4.9); B.cyl(0.015, 0.4, M("#2b2f35"), cx - 3.9, LAND + floor + 0.99, -4.9);
  B.cyl(0.13, 0.16, M("#e9b23a"), cx - 3.85, LAND + floor + 1.2, -4.82, [0.5, 0, 0], 12, 0.05); B.ball(0.05, glow("#fff2b0"), cx - 3.85, LAND + floor + 1.13, -4.76);
  // the socket and the router on the back wall
  B.box(0.18, 0.18, 0.04, M("#f2f2ee"), SOCKET.x, SOCKET.y, SOCKET.z); B.box(0.11, 0.08, 0.06, M("#2b2f35"), SOCKET.x, SOCKET.y, SOCKET.z + 0.04);
  B.box(0.42, 0.1, 0.24, M("#2e3440"), ROUTER.x, ROUTER.y, ROUTER.z + 0.1); for (const sx of [-0.14, 0.14]) B.cyl(0.012, 0.26, M("#2e3440"), ROUTER.x + sx, ROUTER.y + 0.18, ROUTER.z + 0.06);
  g.add(B.done());
  // the cables (a sagging tube from the plug to the lamp, and from the router down the wall)
  const tube = (pts: THREE.Vector3[], r = 0.018) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 6), M("#24272c")); m.castShadow = true; g.add(m); return m; };
  tube([new THREE.Vector3(SOCKET.x, SOCKET.y, SOCKET.z + 0.08), new THREE.Vector3(SOCKET.x + 0.4, LAND + floor + 0.05, SOCKET.z + 0.5), new THREE.Vector3(cx - 3.95, LAND + floor + 0.05, -4.7), new THREE.Vector3(cx - 3.9, LAND + floor + 0.8, -4.95)]);
  tube([new THREE.Vector3(ROUTER.x - 0.15, ROUTER.y - 0.02, ROUTER.z + 0.2), new THREE.Vector3(ROUTER.x - 0.2, LAND + floor + 0.4, ROUTER.z + 0.12), new THREE.Vector3(ROUTER.x - 0.1, LAND + floor + 0.03, ROUTER.z + 0.3)]);
  const routerLed = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), glow("#5dff8a")); routerLed.position.set(ROUTER.x + 0.12, ROUTER.y + 0.01, ROUTER.z + 0.23); g.add(routerLed);
  // the wall map (lit screen) in a dark frame
  const wm = makeWallMap();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(MAP.w + 0.22, MAP.h + 0.22, 0.1), M("#1d232b")); frame.position.set(MAP.x, MAP.y, MAP.z); g.add(frame);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), new THREE.MeshBasicMaterial({ map: wm.tex, toneMapped: false })); screen.position.set(MAP.x, MAP.y, MAP.z + 0.06); screen.userData.noInk = true; g.add(screen);
  const sg = sign("CLOUD TEAM", 3.2, 0.55, "#f4f1e8", "#2b4d6e"); sg.position.set((x0 + x1) / 2, LAND + floor + h + 0.62, z0 + 3.66); g.add(sg);
  inkOutline(g, { width: 0.025, min: 2, max: 6 });
  return { g, wm };
}

// ---------------- the workbench: a table, the first computer, the tiny cloud (with a bolt in its belly) ----------------
function buildBench() {
  const g = new THREE.Group(), B = new Builder(), wood = paintedWood({ base: "#b98552", width: 0.25, metres: 1.6, nails: true, seed: 21 });
  B.box(1.7, 0.08, 0.85, wood, 0, BENCH.h, 0); for (const [x, z] of [[-0.78, -0.36], [0.78, -0.36], [-0.78, 0.36], [0.78, 0.36]]) B.box(0.08, BENCH.h, 0.08, wood, x, BENCH.h / 2, z);
  B.box(0.24, 0.48, 0.5, M("#d9dde2"), 0.5, BENCH.h + 0.28, -0.05); B.box(0.02, 0.06, 0.02, glow("#5dff8a"), 0.62, BENCH.h + 0.44, 0.21);           // the tower
  B.box(0.62, 0.42, 0.05, M("#2a2e35"), -0.12, BENCH.h + 0.38, -0.12); B.box(0.08, 0.16, 0.08, M("#2a2e35"), -0.12, BENCH.h + 0.12, -0.14);
  B.box(0.5, 0.025, 0.17, M("#e8e6e0"), -0.12, BENCH.h + 0.055, 0.18);
  g.add(B.done());
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.35), glow("#7fc6ee")); screen.position.set(-0.12, BENCH.h + 0.38, -0.09); screen.userData.noInk = true; g.add(screen);
  // the network cable from the tower to a post at the bench's side
  const pts = [new THREE.Vector3(0.5, BENCH.h + 0.1, -0.3), new THREE.Vector3(0.7, 0.05, -0.5), new THREE.Vector3(1.4, 0.05, -0.6), new THREE.Vector3(1.6, 0.9, -0.6)];
  const cab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.018, 6), M("#2f6fb0")); g.add(cab);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), M("#6b7686")); post.position.set(1.6, 0.5, -0.6); g.add(post);
  inkOutline(g, { width: 0.015, min: 1, max: 4 });
  g.position.set(BENCH.x, LAND, BENCH.z);
  // the tiny cloud: painted white puffs, a bolt in its belly (line 17)
  const cloud = new THREE.Group(), CB = new Builder(), white = M("#fbfbf8");
  for (const [x, y, z, r] of [[0, 0, 0, 0.42], [0.4, -0.08, 0.05, 0.32], [-0.42, -0.06, 0, 0.34], [0.18, 0.22, -0.05, 0.3], [-0.2, 0.18, 0.08, 0.28], [0.65, -0.16, 0, 0.2], [-0.68, -0.14, 0.04, 0.2]])
    CB.ball(r, white, x, y, z, [1, 0.82, 0.9]);
  CB.cyl(0.05, 0.12, M("#9aa3ad"), 0, -0.4, 0, [0, 0, 0], 6); CB.cyl(0.08, 0.04, M("#9aa3ad"), 0, -0.46, 0, [0, 0, 0], 6);
  cloud.add(CB.done(false)); inkOutline(cloud, { width: 0.02, min: 2, max: 5 }); cloud.position.set(...TINY_CLOUD);
  return { g, cloud };
}

// ---------------- a rack (one server cabinet) and its robot host agent ----------------
const RACK_BODY = paintedMetal("#5f6d80"), RACK_DOOR = paintedMetal("#4a5668");
const LED_OK = glow("#57f08a"), LED_BAD = glow("#ff4d4d"), LED_OFF = M("#1b1f25"), BLUE = glow("#58b8ff");
type RackObj = { g: THREE.Group; leds: THREE.Mesh[]; robot: THREE.Group; head: THREE.Group; eyes: THREE.Mesh[]; ant: THREE.Mesh; hatch: THREE.Mesh };
const EYE_ON = glow("#e8fbff"), EYE_OFF = M("#2a2f36"), ANT_OK = glow("#5dff8a"), ANT_BAD = glow("#ff4040");
function buildRack(): RackObj {
  const g = new THREE.Group(), B = new Builder();
  B.box(RACK.w, RACK.h, RACK.d, RACK_BODY, 0, RACK.h / 2, 0, 0.03);
  B.box(RACK.w - 0.1, RACK.h - 0.12, 0.03, RACK_DOOR, 0, RACK.h / 2, RACK.d / 2 + 0.01);
  for (let i = 0; i < 6; i++) B.box(RACK.w - 0.2, 0.025, 0.02, M("#4c5766"), 0, 0.18 + i * 0.2, RACK.d / 2 + 0.03);    // server slots
  B.box(0.06, 0.32, 0.03, M("#c9ced6"), RACK.w / 2 - 0.12, RACK.h / 2, RACK.d / 2 + 0.035);                                  // handle
  g.add(B.done());
  const leds: THREE.Mesh[] = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.02), LED_OK); l.position.set(-RACK.w / 2 + 0.16, 0.24 + i * 0.2, RACK.d / 2 + 0.045); l.userData.noInk = true; g.add(l); leds.push(l); }
  // the robot: a boxy little caretaker on the rack's top front, two glowing eyes, an antenna with a light; a hatch on its back
  const robot = new THREE.Group(), RB = new Builder(), body = M("#f0b43c"), dark = M("#3a3f47");
  RB.box(0.34, 0.24, 0.26, body, 0, 0.12, 0, 0.05); RB.box(0.06, 0.06, 0.06, dark, -0.12, 0.0, 0.1); RB.box(0.06, 0.06, 0.06, dark, 0.12, 0.0, 0.1);   // body, feet
  RB.box(0.08, 0.14, 0.06, body, -0.21, 0.13, 0.0, 0.03); RB.box(0.08, 0.14, 0.06, body, 0.21, 0.13, 0.0, 0.03);                                       // arms
  robot.add(RB.done());
  const head = new THREE.Group(), HB = new Builder(); HB.box(0.3, 0.22, 0.24, M("#f4f1ea"), 0, 0.11, 0, 0.06); HB.box(0.24, 0.12, 0.02, M("#1f252d"), 0, 0.12, 0.12); head.add(HB.done());
  const eyes = [-0.06, 0.06].map((x) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), EYE_ON); e.position.set(x, 0.125, 0.135); e.userData.noInk = true; head.add(e); return e; });
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), dark); stalk.position.set(0, 0.29, 0); head.add(stalk);
  const ant = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), ANT_OK); ant.position.set(0, 0.37, 0); ant.userData.noInk = true; head.add(ant);
  head.position.y = 0.24; robot.add(head);
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.02), M("#d99a2a")); hatch.position.set(0, 0.11, 0.135); robot.add(hatch);
  inkOutline(robot, { width: 0.008, min: 1, max: 3 });
  robot.position.set(0, RACK.h, RACK.d / 2 - 0.16); g.add(robot);
  inkOutline(g, { width: 0.014, min: 1, max: 3 });
  return { g, leds, robot, head, eyes, ant, hatch };
}

// ---------------- the town: billboard, warehouse, terminal with check-in desk, plane ----------------
function screenSign(text: string, w: number, h: number, bg: string, fg: string) {
  const t = canvasTex(512, Math.round(512 * h / w), (g) => { g.fillStyle = bg; g.fillRect(0, 0, 512, 512); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    let fs = 512 * h / w * 0.42; g.font = `900 ${fs}px Arial Black, Arial`; while (g.measureText(text).width > 440) { fs *= 0.92; g.font = `900 ${fs}px Arial Black, Arial`; }
    g.fillText(text, 256, 256 * h / w); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true })); m.userData.noInk = true; return m;
}
function buildTown() {
  const g = new THREE.Group(), B = new Builder(), steel = paintedMetal("#5b6573"), wall = paintedStone({ base: "#d8cdb8", metres: 3, cracks: 2, seed: 33 });
  // the billboard on two legs: a screen that shows a shop, then a loading wheel
  const bb = BILLBOARD; for (const sx of [-bb.w / 2 + 0.6, bb.w / 2 - 0.6]) B.box(0.22, bb.y, 0.22, steel, bb.x + sx, LAND + bb.y / 2, bb.z);
  B.box(bb.w + 0.3, bb.h + 0.3, 0.25, M("#2a2f36"), bb.x, LAND + bb.y + bb.h / 2, bb.z);
  // the warehouse: a big shed with a roll-up shutter and a sign
  const wh = WAREHOUSE; B.box(wh.w, wh.h, wh.d, wall, wh.x, LAND + wh.h / 2, wh.z);
  B.box(wh.w + 0.5, 0.35, wh.d + 0.5, M("#7b4a3a"), wh.x, LAND + wh.h + 0.17, wh.z); B.box(3.6, 3.0, 0.1, M("#2b2d33"), wh.x, LAND + 1.5, wh.z + wh.d / 2 + 0.02);
  for (let i = 0; i < 3; i++) B.box(0.9, 0.9, 0.9, paintedWood({ base: "#c79a5a", width: 0.2, metres: 1, seed: 40 + i }), wh.x - 1.1 + i * 1.1, LAND + 0.45, wh.z + wh.d / 2 - 1.2);
  // the terminal: a long low building with a glass front and a canopy over the check-in desk
  const te = TERMINAL; B.box(te.w, te.h, te.d, paintedStone({ base: "#e8ecef", metres: 3, cracks: 0, seed: 52 }), te.x, LAND + te.h / 2, te.z);
  B.box(te.w - 1.2, 2.2, 0.08, M("#6fa7c9"), te.x, LAND + 1.6, te.z + te.d / 2 + 0.02); for (let i = 0; i <= 6; i++) B.box(0.08, 2.3, 0.12, M("#e8ecef"), te.x - (te.w - 1.2) / 2 + i * (te.w - 1.2) / 6, LAND + 1.6, te.z + te.d / 2 + 0.05);
  B.box(6.4, 0.18, 3.4, M("#2f6f9a"), DESK.x, LAND + 3.1, te.z + te.d / 2 + 1.6); for (const sx of [-3, 3]) B.box(0.14, 3.0, 0.14, steel, DESK.x + sx, LAND + 1.5, te.z + te.d / 2 + 3.1);
  B.box(3.2, 1.05, 0.7, M("#d9d4c8"), DESK.x, LAND + 0.52, DESK.z); B.box(3.3, 0.06, 0.8, M("#9a8a70"), DESK.x, LAND + 1.07, DESK.z);
  for (const sx of [-0.9, 0.9]) { B.box(0.42, 0.3, 0.04, M("#22262d"), DESK.x + sx, LAND + 1.3, DESK.z - 0.1); }
  // queue posts and a rope line
  for (let i = 0; i < 5; i++) { B.cyl(0.04, 0.9, steel, DESK.x - 1.0, LAND + 0.45, DESK.z + 1.0 + i * 0.95); B.ball(0.07, steel, DESK.x - 1.0, LAND + 0.92, DESK.z + 1.0 + i * 0.95); }
  // the plane: fuselage, wings, tail, engines, wheels
  const P = PLANE, white = M("#f4f4f2"), blue = M("#2f6f9a");
  B.cyl(1.0, 11, white, P.x, LAND + 2.0, P.z, [0, 0, Math.PI / 2], 20); B.ball(1.0, white, P.x + 5.5, LAND + 2.0, P.z, [1.6, 1, 1]); B.ball(1.0, white, P.x - 5.5, LAND + 2.1, P.z, [1.4, 0.8, 0.8]);
  B.box(3.0, 0.16, 13, white, P.x + 0.4, LAND + 1.7, P.z); B.box(1.6, 2.4, 0.16, blue, P.x - 5.6, LAND + 3.4, P.z, 0.05); B.box(1.4, 0.12, 4.6, white, P.x - 5.6, LAND + 2.3, P.z);
  for (const sz of [-3.2, 3.2]) B.cyl(0.42, 1.6, M("#c9ced6"), P.x + 0.9, LAND + 1.25, P.z + sz, [0, 0, Math.PI / 2], 14);
  for (const [x, z] of [[P.x + 4, 0], [P.x - 0.4, -1.2], [P.x - 0.4, 1.2]]) { B.cyl(0.05, 0.8, M("#3a3f47"), x, LAND + 0.6, P.z + z); B.cyl(0.26, 0.2, M("#24272c"), x, LAND + 0.26, P.z + z, [Math.PI / 2, 0, 0], 12); }
  for (let i = 0; i < 9; i++) B.box(0.3, 0.26, 0.05, M("#3b5f80"), P.x + 3.6 - i * 0.9, LAND + 2.35, P.z + 0.99);
  g.add(B.done());
  const shutter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.0, 0.08), paintedMetal("#8b96a3")); shutter.position.set(wh.x, LAND + 1.5, wh.z + wh.d / 2 + 0.08); g.add(shutter);
  const s1 = sign("DATABASE", 4.2, 0.8, "#f4ead2", "#3a2a1e"); s1.position.set(wh.x, LAND + 3.75, wh.z + wh.d / 2 + 0.05); g.add(s1);
  const s2 = sign("AIRPORT", 4.6, 0.85, "#f4f4f2", "#1f4e7a"); s2.position.set(te.x, LAND + te.h + 0.6, te.z + te.d / 2 - 0.4); g.add(s2);
  const s3 = sign("CHECK-IN", 2.6, 0.55, "#2f6f9a", "#ffffff"); s3.position.set(DESK.x, LAND + 2.75, te.z + te.d / 2 + 3.25); g.add(s3);
  const s4 = sign("DATA CENTER", 4.4, 0.75, "#f1efe8", "#27415e"); s4.position.set((HALL.x0 + HALL.x1) / 2, LAND + GANTRY.y + 0.62, GANTRY.z1); g.add(s4);
  // the billboard's two screens (shop / loading) and the check-in monitors (ok / error)
  const shop = screenSign("SHOP ONLINE", bb.w, bb.h, "#3aa6d9", "#ffffff"); shop.position.set(bb.x, LAND + bb.y + bb.h / 2, bb.z + 0.14); g.add(shop);
  const load = screenSign("LOADING...", bb.w, bb.h, "#e9e6df", "#5a6270"); load.position.set(bb.x, LAND + bb.y + bb.h / 2, bb.z + 0.145); g.add(load);
  const wheel = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.32, 24, 1, 0, Math.PI * 1.5), new THREE.MeshBasicMaterial({ color: "#5a6270", toneMapped: false, side: THREE.DoubleSide }));
  wheel.position.set(bb.x, LAND + bb.y + bb.h * 0.28, bb.z + 0.16); wheel.userData.noInk = true; g.add(wheel);
  const monOk = [-0.9, 0.9].map((sx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), glow("#7fd0ff")); m.position.set(DESK.x + sx, LAND + 1.3, DESK.z - 0.075); m.rotation.y = Math.PI; m.userData.noInk = true; g.add(m); return m; });
  const monFront = [-0.9, 0.9].map((sx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), glow("#7fd0ff")); m.position.set(DESK.x + sx, LAND + 1.3, DESK.z - 0.075); m.userData.noInk = true; g.add(m); return m; });
  inkOutline(g, { width: 0.03, min: 2, max: 6 });
  return { g, shutter, shop, load, wheel, mons: [...monOk, ...monFront] };
}

export const mountSets = (root: THREE.Group) => {
  const world = buildLand({ bounds: MAINLAND, height: LAND, shore: "+z", roads: [{ a: [-40, 6.5], b: [70, 6.5], w: 4 }],
    hills: [[-60, -150, 120, 34, 60, "#7fb65a"], [40, -190, 150, 46, 70, "#76ad57"], [140, -150, 100, 36, 60, "#80b75c"]],
    poles: { from: [-36, -30], to: [70, -30], step: 14 },
    trees: [["oak", 2, -27, -6, 9], ["linden", 4, -26, -14, 10], ["birch", 1, -6.5, 3.5, 8], ["poplar", 3, 22, -14, 11], ["oak", 6, 29, -16, 9],
      ["linden", 7, 40, -20, 10], ["poplar", 8, 62, -4, 11], ["spread", 9, -32, 2, 9], ...treeBelt([-80, -40], [120, -40], 18)],
    bushes: [[1, -24, -1.2, 1.1], [2, -12.6, -2.8, 1.0], [3, 18.5, -6, 1.2], [4, 30, -2.5, 1.0, true], [5, 51, -3.5, 1.1]],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, -760, 460, 8]] });
  root.add(world.g);
  const G = new THREE.Group(); root.add(G);

  const office = buildOffice(); G.add(office.g);
  const bench = buildBench(); G.add(bench.g, bench.cloud);

  // the hall: a concrete pad with painted lanes, low edge kerbs, light posts at the corners
  const pad = new THREE.Mesh(new THREE.BoxGeometry(HALL.x1 - HALL.x0 + 1.6, 0.1, HALL.z1 - HALL.z0 + 1.2), paintedStone({ base: "#b9bcbf", metres: 4, cracks: 3, seed: 61 }));
  pad.position.set((HALL.x0 + HALL.x1) / 2, LAND + PAD - 0.05, (HALL.z0 + HALL.z1) / 2); pad.receiveShadow = true; G.add(pad);
  { const B = new Builder(), lane = M("#e9d36a");
    B.box(HALL.x1 - HALL.x0, 0.012, 0.1, lane, (HALL.x0 + HALL.x1) / 2, LAND + PAD + 0.006, HALL.z1 - 0.15);
    for (const z of ROWS) B.box(HALL.x1 - HALL.x0, 0.012, 0.06, lane, (HALL.x0 + HALL.x1) / 2, LAND + PAD + 0.006, z + RACK.d / 2 + 0.35);
    // the gantry's two rails on posts
    const steel = paintedMetal("#e0a63a");
    for (const z of [GANTRY.z0, GANTRY.z1]) { B.box(GANTRY.x1 - GANTRY.x0, 0.22, 0.22, steel, (GANTRY.x0 + GANTRY.x1) / 2, LAND + GANTRY.y, z);
      for (let x = GANTRY.x0; x <= GANTRY.x1 + 0.01; x += (GANTRY.x1 - GANTRY.x0) / 4) B.box(0.2, GANTRY.y, 0.2, paintedMetal("#6b7686"), x, LAND + GANTRY.y / 2, z); }
    // the belt: a long frame with rollers, a hopper at the start and a tunnel into the hall at the end
    const frameM = paintedMetal("#4f5966");
    B.box(BELT.x1 - BELT.x0, 0.12, 0.8, M("#2b2f35"), (BELT.x0 + BELT.x1) / 2, LAND + BELT.h, BELT.z);
    for (let x = BELT.x0 + 0.4; x < BELT.x1; x += 1.4) for (const sz of [-0.38, 0.38]) B.box(0.1, BELT.h, 0.1, frameM, x, LAND + BELT.h / 2, BELT.z + sz);
    B.box(1.3, 1.6, 1.3, paintedMetal("#5d8fb8"), BELT.x0, LAND + 1.15, BELT.z); B.box(1.2, 1.4, 1.2, paintedMetal("#5d8fb8"), BELT.x1, LAND + 1.05, BELT.z);
    // the lever's post
    B.box(0.22, LEVER.y - LAND, 0.22, frameM, LEVER.x, (LAND + LEVER.y) / 2, LEVER.z); B.box(0.32, 0.32, 0.32, M("#c0392b"), LEVER.x, LEVER.y, LEVER.z);
    const hb = B.done(); G.add(hb); inkOutline(hb, { width: 0.02, min: 1, max: 4 }); }
  const bs1 = sign("UPDATES", 1.2, 0.36, "#f4f1e8", "#2b4d6e"); bs1.position.set(BELT.x0, LAND + 1.6, BELT.z + 0.68); G.add(bs1);
  // the crates of new software on the belt
  const crates: THREE.Group[] = []; const CR = 1.2, nCr = Math.floor((BELT.x1 - BELT.x0) / CR);
  for (let i = 0; i < nCr; i++) { const c = new THREE.Group(), B = new Builder(); B.box(0.55, 0.45, 0.55, paintedWood({ base: "#c79a5a", width: 0.16, metres: 0.8, seed: 70 + i }), 0, 0.225, 0); B.box(0.4, 0.14, 0.02, BLUE, 0, 0.26, 0.29);
    c.add(B.done()); inkOutline(c, { width: 0.01, min: 1, max: 3 }); G.add(c); crates.push(c); }
  // the lever's handle (rotates about x at the pivot)
  const lever = new THREE.Group(); { const B = new Builder(); B.cyl(0.035, LEVER.len, M("#2b2f35"), 0, LEVER.len / 2, 0); B.ball(0.08, M("#e23b2e"), 0, LEVER.len, 0); lever.add(B.done()); inkOutline(lever, { width: 0.01, min: 1, max: 3 }); }
  lever.position.set(LEVER.x, LEVER.y, LEVER.z); G.add(lever);
  // the gantry bridge (moves along x): a beam across the hall, a trolley, an arm down with a glowing reset head
  const gantry = new THREE.Group(); { const B = new Builder(), steel = paintedMetal("#e0a63a"), gz = (GANTRY.z0 + GANTRY.z1) / 2, L = GANTRY.z1 - GANTRY.z0;
    B.box(0.5, 0.4, L + 0.4, steel, 0, GANTRY.y + 0.3, gz); for (const z of [GANTRY.z0, GANTRY.z1]) B.box(0.8, 0.5, 0.5, paintedMetal("#6b7686"), 0, GANTRY.y + 0.3, z);
    for (const z of ROWS) { B.box(0.3, 1.1, 0.3, paintedMetal("#6b7686"), 0, GANTRY.y - 0.45, z + 0.1); B.box(0.9, 0.12, 0.9, M("#3a3f47"), 0, GANTRY.y - 1.05, z + 0.1); }
    gantry.add(B.done());
    for (const z of ROWS) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.7), glow("#7dff9a")); h.position.set(0, GANTRY.y - 1.13, z + 0.1); h.userData.noInk = true; h.name = "head"; gantry.add(h); }
    inkOutline(gantry, { width: 0.02, min: 1, max: 4 }); }
  G.add(gantry);
  // the racks
  const racks = RACKS.map((r) => { const o = buildRack(); o.g.position.set(r.x, LAND + PAD, r.z); G.add(o.g); return o; });
  // the junk shaken out of your robot (line 11): glowing tangles that fall and fade
  const junk: THREE.Mesh[] = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.TorusKnotGeometry(0.035, 0.01, 30, 5), glow(["#ff6b6b", "#ffd166", "#c77dff"][i % 3])); m.visible = false; m.userData.noInk = true; G.add(m); junk.push(m); }
  // sparks over a failing robot
  const sparks: THREE.Mesh[] = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), glow("#ffe066")); m.visible = false; m.userData.noInk = true; G.add(m); sparks.push(m); }
  // the files flying into the first computer, the smoke when the crowd comes
  const files: THREE.Mesh[] = []; const fileM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), fileM); f.visible = false; G.add(f); files.push(f); }
  const smoke: THREE.Mesh[] = []; const smokeM = new THREE.MeshStandardMaterial({ color: "#8a8f96", roughness: 1, transparent: true, opacity: 0.75 });
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), smokeM); s.visible = false; s.userData.noInk = true; G.add(s); smoke.push(s); }

  // the clock on its post
  const clockG = new THREE.Group(); let hourHand: THREE.Mesh, minHand: THREE.Mesh; { const B = new Builder();
    B.cyl(0.12, CLOCK.y - LAND, paintedMetal("#3f4855"), 0, -(CLOCK.y - LAND) / 2, -0.1); B.cyl(CLOCK.r + 0.1, 0.16, M("#2b2f35"), 0, 0, 0, [Math.PI / 2, 0, 0], 32); clockG.add(B.done());
    const face = new THREE.Mesh(new THREE.CircleGeometry(CLOCK.r, 40), M("#f8f4e8")); face.position.z = 0.085; clockG.add(face);
    const ticks = new Builder(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ticks.box(0.05, i % 3 ? 0.1 : 0.18, 0.01, M("#2b2f35"), Math.sin(a) * (CLOCK.r - 0.12), Math.cos(a) * (CLOCK.r - 0.12), 0.09, 0, [0, 0, -a]); } clockG.add(ticks.done());
    hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.07, CLOCK.r * 0.55, 0.02), M("#1f2328")); hourHand.geometry.translate(0, CLOCK.r * 0.25, 0); hourHand.position.z = 0.1; clockG.add(hourHand);
    minHand = new THREE.Mesh(new THREE.BoxGeometry(0.045, CLOCK.r * 0.85, 0.02), M("#c0392b")); minHand.geometry.translate(0, CLOCK.r * 0.38, 0); minHand.position.z = 0.115; clockG.add(minHand);
    inkOutline(clockG, { width: 0.015, min: 1, max: 4 }); }
  clockG.position.set(CLOCK.x, CLOCK.y, CLOCK.z); G.add(clockG);
  // the cable to the town on poles; its broken span with sparks on "unreachable"
  const cableM = M("#24272c"), cableLive = glow("#58b8ff");
  { const B = new Builder(); for (const x of [CABLE.x0, CABLE_GAP[0] - 0.6, CABLE_GAP[1] + 0.6, CABLE.x1]) B.box(0.18, CABLE.y, 0.18, paintedWood({ base: "#7a5a3a", width: 0.18, metres: 2, seed: 90 }), x, LAND + CABLE.y / 2, CABLE.z);
    const pb = B.done(); G.add(pb); inkOutline(pb, { width: 0.015, min: 1, max: 3 }); }
  const span = (xa: number, xb: number, m: THREE.Material) => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12, x = xa + (xb - xa) * t; pts.push(new THREE.Vector3(x, LAND + CABLE.y - 0.1 - 0.5 * Math.sin(t * Math.PI) * Math.min(1, (xb - xa) / 5), CABLE.z)); }
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.045, 6), m); G.add(mesh); return mesh; };
  span(CABLE.x0, CABLE_GAP[0] - 0.6, cableM); span(CABLE_GAP[1] + 0.6, CABLE.x1, cableM); span(HALL.x1 - 0.5, CABLE.x0, cableM);
  const gapSpan = span(CABLE_GAP[0] - 0.6, CABLE_GAP[1] + 0.6, cableLive);
  const ends = [CABLE_GAP[0] - 0.55, CABLE_GAP[1] + 0.55].map((x, k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), cableM); m.position.set(x + (k ? 0.1 : -0.1), LAND + CABLE.y - 0.55, CABLE.z); m.rotation.z = k ? 0.25 : -0.25; m.visible = false; G.add(m); return m; });

  const town = buildTown(); G.add(town.g);

  return {
    update: (F: number, night: number, cam: THREE.Camera) => {
      world.update(F, night, cam);
      office.wm.draw(mapDarkAt(F));
      // the tiny cloud puffs up on "tiny"; it bobs
      const tc = tinyCloudAt(F); bench.cloud.visible = tc > 0.01; bench.cloud.scale.setScalar(Math.max(0.01, tc));
      bench.cloud.position.set(TINY_CLOUD[0], TINY_CLOUD[1] + 0.04 * Math.sin(F * 0.06), TINY_CLOUD[2]);
      // the files: six sheets fly in arcs from the customers in front of the bench into the computer's tower
      const fl = filesAt(F); files.forEach((f, i) => { const t = fl * 1.6 - i * 0.12; f.visible = t > 0 && t < 1;
        const a: V = [BENCH.x + 1.5 + (i % 3) * 0.45, LAND + 1.05, BENCH.z + 0.3 + (i % 2) * 0.9], b: V = [BENCH.x + 0.5, LAND + BENCH.h + 0.35, BENCH.z];
        f.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.9 * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t); f.rotation.set(0.3 + t * 3, i, t * 2); f.scale.setScalar(1 - 0.6 * t); });
      // smoke from the overloaded computer
      const sk = smokeAt(F); smoke.forEach((s, i) => { const t = ((F * 0.02 + i / 6) % 1); s.visible = sk > 0.02; s.position.set(BENCH.x + 0.5 + 0.1 * Math.sin(i), LAND + BENCH.h + 0.55 + t * 1.2, BENCH.z - 0.05);
        s.scale.setScalar((0.5 + t) * sk); (s.material as THREE.MeshStandardMaterial).opacity = 0.75; });
      // the racks pop up; the robots arrive; the failure and the recovery
      racks.forEach((o, k) => { const r = RACKS[k], u = rackUpAt(F, r); o.g.visible = u > 0.01; o.g.scale.set(1, Math.max(0.01, u), 1);
        const rin = robotInAt(F, r), fail = failAt(F, r), mine = r.k === MY_RACK.k;
        o.robot.visible = rin > 0.01;
        // yours drops in from your hands (line 5); the others pop up with a little bounce
        const drop = mine ? (1 - rin) * 0.45 : 0, pop = mine ? 1 : Math.min(1, rin * 1.15) - 0.15 * Math.max(0, rin * 1.15 - 1);
        o.robot.scale.setScalar(Math.max(0.01, mine ? 1 : pop)); o.robot.position.set(0, RACK.h + drop, RACK.d / 2 - 0.16);
        // alive: the head bobs and turns a little; failing: shakes, then slumps forward and the eyes go dark
        const sput = mine ? rampF(F, SPUTTER_F - 2, SPUTTER_F + 4) * (1 - fail) * (1 - fixMineAt(F)) : 0, live = 1 - fail;
        o.head.rotation.set(0.75 * fail + 0.06 * Math.sin(F * 0.11 + k) * live, 0.25 * Math.sin(F * 0.05 + k * 1.7) * live + sput * 0.2 * Math.sin(F * 1.9), sput * 0.15 * Math.sin(F * 2.3));
        o.head.position.y = 0.24 - 0.06 * fail; o.robot.rotation.x = 0.35 * fail;
        o.eyes.forEach((e) => (e.material = fail > 0.6 ? EYE_OFF : EYE_ON));
        const red = fail > 0.15 || (sput > 0.3 && Math.floor(F / 3) % 2 === 0); o.ant.material = red ? ANT_BAD : ANT_OK; o.ant.visible = !(fail > 0.85);
        o.leds.forEach((l, i) => (l.material = fail > 0.85 ? LED_OFF : fail > 0.15 ? (i % 2 ? LED_BAD : LED_OFF) : (Math.sin(F * 0.4 + i * 1.3 + k) > -0.6 ? LED_OK : LED_OFF)));
        if (mine) { const h = hatchAt(F); o.hatch.rotation.x = 1.6 * h; o.hatch.position.set(0, 0.11 - 0.06 * h, 0.135 + 0.06 * h); }
      });
      // sparks over your robot while it sputters
      const myR = robotAt(MY_RACK), spOn = F > SPUTTER_F && F < SPUTTER_F + 40;
      sparks.forEach((s, i) => { const t = ((F + i * 5) % 14) / 14; s.visible = spOn; s.position.set(myR[0] + 0.25 * Math.sin(i * 2 + F * 0.3), myR[1] + 0.35 + t * 0.4, myR[2] + 0.1 * Math.cos(i)); });
      // the junk falls out of the open hatch on "state"
      junk.forEach((j, i) => { const t = (F - JUNK_F - i * 3) / 22; j.visible = t > 0 && t < 1;
        j.position.set(myR[0] + 0.15 * Math.sin(i * 1.7) + 0.25 * t * Math.cos(i), myR[1] + 0.1 + 0.3 * t - 1.6 * t * t, myR[2] + 0.2 + 0.35 * t); j.rotation.set(F * 0.2 + i, F * 0.13, 0); });
      // the belt: crates ride in (wrapping inside the hopper → tunnel), stop when the lever is pulled
      const bp = beltPos(F), span0 = BELT.x1 - BELT.x0; crates.forEach((c, i) => { const x = BELT.x0 + ((i * CR + bp) % span0 + span0) % span0;
        c.position.set(x, LAND + BELT.h + 0.06, BELT.z); c.visible = x > BELT.x0 + 0.55 && x < BELT.x1 - 0.55; });
      lever.rotation.x = leverAngle(F);
      // the gantry runs along the hall; its heads glow while it works
      gantry.position.x = gantryX(F); gantry.children.forEach((c) => { if (c.name === "head") c.visible = F > GANTRY_F0 - 4 && F < GANTRY_F1 + 4; });
      // the clock
      const hrs = clockHours(F); hourHand.rotation.z = -(hrs % 12) / 12 * Math.PI * 2; minHand.rotation.z = -(hrs % 1) * Math.PI * 2;
      // the cable: rejoined except on "unreachable"
      const cb = cableBreakAt(F); gapSpan.visible = cb < 0.5; ends.forEach((e) => (e.visible = cb >= 0.5));
      // the town: billboard stalls, warehouse shutter drops, check-in screens go red
      const sd = siteDownAt(F); town.shop.visible = sd < 0.5; town.load.visible = town.wheel.visible = sd >= 0.5; town.wheel.rotation.z = -F * 0.25;
      const db = dbDownAt(F); town.shutter.scale.y = Math.max(0.01, 0.05 + 0.95 * db); town.shutter.position.y = LAND + 3.0 - 1.5 * (0.05 + 0.95 * db);
      const ck = checkinDownAt(F); town.mons.forEach((m) => ((m.material as THREE.MeshBasicMaterial).color.set(ck > 0.5 ? (Math.floor(F / 8) % 2 ? "#ff4d4d" : "#7a1f1f") : "#7fd0ff")));
      void MY_ROBOT_F; void RESTART_F; void MARK;
    },
  };
};
type V = [number, number, number];
void fails; void ROWS;
