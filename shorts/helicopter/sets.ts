// helicopter · THE SETS: the mesa peak, the boulder field and the meadow helipad on ONE world (kit/land.ts), and the machine
// that grows a part on every word that names it. Everything moves as a pure function of F (layout.ts: craftAt, parts, rotorAngle).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand, treeBelt } from "../../kit/land";
import { grassTexture } from "../../kit/anime3d";
import { scatterDressing, rock, warmStone, halo } from "../../kit/set_dressing";
import { TRIM, satin } from "../../kit/town/palette";
import { PLACES, LAND, MAINLAND, MESA, RIG, T, craftAt, parts, rotorAngle, rotorSpeed, fanAngle, engineOn, goatAt, seedAt, SEEDS, rampF } from "./layout";

const M = (c: string) => worldMat(c);
const ink = (g: THREE.Object3D, w = 0.012) => inkOutline(g, { width: w, min: 1, max: 4 });
const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** a part that grows with a small overshoot (0 → 1.08 → 1) */
const pop = (k: number) => k <= 0 ? 0.0001 : k >= 1 ? 1 : k + 0.25 * Math.sin(Math.PI * k) * k;

// ---------------- the machine ----------------
const WOOD = "#c98d52", WOOD_DK = "#9c6a3b", CHAIR = "#4f9fb0", ENGINE = "#d9574a", METAL = "#9aa6b2", DARK = "#33393f";
function buildMachine() {
  const root = new THREE.Group(); root.rotation.order = "YXZ";
  // the chair: four legs, a seat, a back, a footrest board
  const chair = new THREE.Group(); { const B = new Builder(), c = satin(CHAIR), w = satin(TRIM.white);
    for (const [x, z] of [[0.26, 0.24], [-0.26, 0.24], [0.26, -0.26], [-0.26, -0.26]]) B.cyl(0.032, 0.56, c, x, 0.28, z, [0, 0, 0], 10);
    B.box(0.64, 0.07, 0.6, c, 0, 0.58, 0, 0.02); B.box(0.6, 0.62, 0.06, c, 0, 0.92, -0.29, 0.02); B.box(0.66, 0.06, 0.1, w, 0, 1.24, -0.29, 0.02);
    for (const x of [-0.18, 0, 0.18]) B.box(0.05, 0.5, 0.03, w, x, 0.9, -0.25, 0.01);
    B.box(0.5, 0.04, 0.26, M(WOOD), 0, 0.14, 0.42, 0.01); B.box(0.04, 0.04, 0.24, c, 0.24, 0.14, 0.31, 0.01); B.box(0.04, 0.04, 0.24, c, -0.24, 0.14, 0.31, 0.01);
    chair.add(B.done()); ink(chair); root.add(chair); }
  // the engine: a red lawnmower block behind the chair, fins, an exhaust pipe, a fuel cap; it shakes while it runs
  const engine = new THREE.Group(); engine.position.set(0, 0.72, -0.62); { const B = new Builder(), r = satin(ENGINE), m = M(METAL), d = M(DARK);
    B.box(0.5, 0.42, 0.42, r, 0, 0, 0, 0.04); for (let i = 0; i < 5; i++) B.box(0.54, 0.025, 0.36, m, 0, 0.24 + i * 0.045, 0, 0.005);
    B.cyl(0.05, 0.36, d, 0.2, 0.08, -0.24, [0.6, 0, 0], 10); B.cyl(0.06, 0.08, d, 0.2, 0.22, -0.37, [0.6, 0, 0], 10);
    B.cyl(0.06, 0.05, M(TRIM.sun), -0.14, 0.24, 0.1, [0, 0, 0], 12); B.box(0.12, 0.3, 0.12, m, 0, -0.32, 0.18, 0.01);
    B.cyl(0.11, 0.05, d, 0.27, 0.0, 0, [0, 0, Math.PI / 2], 16);
    engine.add(B.done()); ink(engine); root.add(engine); }
  // the mast and hub (they arrive with the plank)
  const mast = new THREE.Group(); { const B = new Builder(), m = M(METAL);
    B.cyl(0.045, RIG.mastY - 0.95, m, 0, (RIG.mastY + 0.95) / 2, -0.45, [0, 0, 0], 12); B.cyl(0.09, 0.12, M(DARK), 0, RIG.mastY - 0.04, -0.45, [0, 0, 0], 14);
    mast.add(B.done()); ink(mast); root.add(mast); }
  // the rotor: the flat plank, carved into two tilted blades (each half pitches about its long axis), and a soft disc when it spins
  const rotor = new THREE.Group(); rotor.position.set(0, RIG.mastY + 0.04, -0.45); rotor.rotation.order = "XYZ";
  const spin = new THREE.Group(); rotor.add(spin);
  const halves: THREE.Group[] = [], tips: THREE.Object3D[] = [];
  for (const s of [1, -1]) { const h = new THREE.Group(); h.rotation.y = s > 0 ? 0 : Math.PI; spin.add(h); halves.push(h);
    const B = new Builder(), wd = M(WOOD); B.box(RIG.blade, 0.05, 0.3, wd, RIG.blade / 2 + 0.05, 0, 0, 0.012); B.box(0.12, 0.06, 0.32, M(WOOD_DK), 0.14, 0, 0, 0.01);
    const blade = B.done(); h.add(blade); const tB = new Builder(); tB.box(0.34, 0.056, 0.31, satin(TRIM.red), RIG.blade - 0.12, 0, 0, 0.01); const t = tB.done(); h.add(t); tips.push(t); ink(h, 0.01); }
  { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 16), satin(TRIM.navy)); spin.add(cap); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(RIG.blade + 0.05, 48), new THREE.MeshBasicMaterial({ color: "#f4f1e8", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  disc.rotation.x = -Math.PI / 2; disc.userData.noInk = true; rotor.add(disc); root.add(rotor);
  // the long tail: a boom that grows backward from the chair, a fin, and the small sideways fan
  const tail = new THREE.Group(); tail.position.set(0, RIG.tailY, -0.84); { const B = new Builder(), m = satin(TRIM.sun), w = satin(TRIM.white);
    B.cyl(0.075, RIG.tail - 0.84, m, 0, 0, -(RIG.tail - 0.84) / 2, [Math.PI / 2, 0, 0], 14, 0.05);
    B.box(0.04, 0.55, 0.36, w, 0, 0.24, -(RIG.tail - 0.84) + 0.1, 0.01); B.box(0.06, 0.06, 0.4, M(DARK), 0, -0.02, 0.12, 0.01);
    tail.add(B.done()); ink(tail); root.add(tail); }
  const fan = new THREE.Group(); fan.position.set(0.1, 0, -(RIG.tail - 0.84) + 0.08); fan.rotation.order = "ZYX"; tail.add(fan);
  const fanSpin = new THREE.Group(); fan.add(fanSpin); { const B = new Builder(), w = M(WOOD), r = satin(TRIM.red);
    B.box(0.04, 0.9, 0.11, w, 0.03, 0, 0, 0.01); B.box(0.045, 0.12, 0.115, r, 0.03, 0.42, 0, 0.005); B.box(0.045, 0.12, 0.115, r, 0.03, -0.42, 0, 0.005);
    B.cyl(0.06, 0.08, M(DARK), 0.03, 0, 0, [0, 0, Math.PI / 2], 12); fanSpin.add(B.done()); ink(fanSpin, 0.008); }
  // the stick (the cyclic): from the front of the seat to the pilot's right hand
  const stick = new THREE.Group(); stick.position.set(-0.17, 0.56, 0.3); { const B = new Builder();
    B.cyl(0.022, 0.42, M(DARK), 0, 0.21, 0, [0, 0, 0], 10); B.cyl(0.04, 0.1, satin(TRIM.red), 0, 0.44, 0, [0, 0, 0], 12); stick.add(B.done()); ink(stick, 0.008); root.add(stick); }
  // the skids: two long tubes on struts
  const skids = new THREE.Group(); { const B = new Builder(), m = M(METAL), y = 0.085 - RIG.skidLift;
    for (const x of [0.46, -0.46]) { B.cyl(0.04, 2.3, m, x, y, 0.05, [Math.PI / 2, 0, 0], 12); B.cyl(0.04, 0.3, m, x, y + 0.06, 1.24, [Math.PI / 2 + 0.6, 0, 0], 12);
      for (const z of [0.24, -0.26]) B.cyl(0.026, RIG.skidLift + 0.02, m, x * 0.78, y + (RIG.skidLift) / 2, z, [0, 0, x > 0 ? 0.5 : -0.5], 8); }
    B.box(0.9, 0.04, 0.04, m, 0, 0.0, 0.24, 0.005); B.box(0.9, 0.04, 0.04, m, 0, 0.0, -0.26, 0.005);
    skids.add(B.done()); ink(skids, 0.01); root.add(skids); }
  // the rescue kit: an outrigger with a rope ladder (unrolls down), a searchlight under the seat
  const arm = new THREE.Group(); { const B = new Builder(); B.cyl(0.03, 0.42, M(METAL), 0.5, 1.12, 0.1, [0, 0, Math.PI / 2], 8); B.cyl(0.03, 0.62, M(METAL), 0.3, 0.84, 0.1, [0, 0, 0.75], 8); arm.add(B.done()); ink(arm, 0.008); root.add(arm); }
  const ladder = new THREE.Group(); ladder.position.set(0.7, 1.12, 0.1); { const B = new Builder(), rope = M("#e6d7b0"), rung = M(WOOD), L = 1.12 + RIG.skidLift - 0.04;
    for (const z of [0.17, -0.17]) B.cyl(0.014, L, rope, 0, -L / 2, z, [0, 0, 0], 6);
    for (let i = 0; i < 6; i++) B.box(0.05, 0.04, 0.4, rung, 0, -0.14 - i * (L - 0.2) / 5.4, 0, 0.008);
    ladder.add(B.done()); ink(ladder, 0.008); root.add(ladder); }
  const lamp = new THREE.Group(); lamp.position.set(0, 0.36, 0.42); lamp.rotation.x = 0.5; { const B = new Builder();
    B.cyl(0.11, 0.18, M(DARK), 0, 0, 0, [Math.PI / 2, 0, 0], 16); B.box(0.04, 0.2, 0.04, M(DARK), 0, 0.12, -0.04, 0.005); lamp.add(B.done()); ink(lamp, 0.008); root.add(lamp); }
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.095, 20), new THREE.MeshBasicMaterial({ color: "#9aa3ad", toneMapped: false })); lens.position.z = 0.092; lens.userData.noInk = true; lamp.add(lens);
  const glow = halo("#fff1c0", 0.9); glow.position.z = 0.16; lamp.add(glow);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff4cc", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  cone.rotation.x = -Math.PI / 2; cone.position.z = 1.7; cone.userData.noInk = true; lamp.add(cone);
  const spot = new THREE.SpotLight("#fff1c8", 0, 14, 0.42, 0.5, 1.2); spot.position.set(0, 0, 0.1); spot.target.position.set(0, 0, 3); lamp.add(spot, spot.target);
  // smoke puffs from the exhaust when the engine coughs and stops
  const smokeMat = new THREE.MeshStandardMaterial({ color: "#5a5e66", roughness: 1, transparent: true, opacity: 0 });
  const puffs = [0, 1, 2, 3, 4].map(() => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), smokeMat.clone()); s.userData.noInk = true; root.add(s); return s; });

  const update = (F: number) => {
    const c = craftAt(F), P = parts(F);
    root.position.set(...c.p); root.rotation.set(c.pitch, c.yaw, c.roll);
    const run = engineOn(F); engine.position.set(0.008 * run * Math.sin(F * 2.1), 0.72 + 0.006 * run * Math.sin(F * 3.3), -0.62);
    const ps = pop(P.plank); mast.scale.set(1, ps, 1); mast.visible = rotor.visible = P.plank > 0.001; rotor.scale.setScalar(Math.max(0.0001, ps));
    spin.rotation.y = -rotorAngle(F); rotor.rotation.x = c.disc - c.pitch;
    const pitch = 0.3 * P.carve; halves.forEach((h, i) => { h.rotation.x = pitch; h.scale.set(1, 1, 1 - 0.28 * P.carve); }); tips.forEach((t) => (t.visible = P.carve > 0.5));
    (disc.material as THREE.MeshBasicMaterial).opacity = 0.16 * clamp((rotorSpeed(F) - 0.3) / 0.2) * (1 - rampF(F, T.rocks - 12, T.rocks) * (1 - rampF(F, T.without - 10, T.without + 10)));
    tail.visible = P.tail > 0.001; tail.scale.set(1, 1, Math.max(0.0001, pop(P.tail))); fan.visible = P.fan > 0.001; fan.scale.setScalar(Math.max(0.0001, pop(P.fan))); fanSpin.rotation.x = fanAngle(F);
    stick.visible = P.stick > 0.001; stick.scale.setScalar(Math.max(0.0001, pop(P.stick))); stick.rotation.x = 0.35 * rampF(F, T.lean - 4, T.lean + 6) * (1 - rampF(F, T.rocks - 10, T.rocks + 4)) + 0.25 * Math.sin(Math.PI * rampF(F, T.tilts - 6, T.lean - 6));
    skids.visible = P.skids > 0.001; skids.scale.set(Math.max(0.0001, pop(P.skids)), 1, Math.max(0.0001, pop(P.skids)));
    arm.visible = ladder.visible = P.ladder > 0.001; ladder.scale.set(1, Math.max(0.0001, P.ladder), 1); ladder.rotation.z = 0.06 * Math.sin(F * 0.07) * P.ladder;
    lamp.visible = F >= T.light - 12; lamp.scale.setScalar(Math.max(0.0001, pop(rampF(F, T.light - 12, T.light - 2))));
    const on = P.light; (lens.material as THREE.MeshBasicMaterial).color.set(on > 0.5 ? "#fffbe8" : "#9aa3ad"); glow.visible = on > 0.01; glow.material.opacity = on;
    (cone.material as THREE.MeshBasicMaterial).opacity = 0.11 * on; spot.intensity = 30 * on;
    puffs.forEach((s, i) => { const f0 = T.stops - 4 + i * 5, t = F - f0, k = clamp(t / 40); s.visible = t > 0 && t < 40;
      s.position.set(0.22 + 0.15 * Math.sin(i * 2.1), 1.0 + 0.9 * k, -0.95 - 0.4 * k); s.scale.setScalar(0.5 + 1.8 * k); (s.material as THREE.MeshStandardMaterial).opacity = 0.75 * (1 - k); });
  };
  return { g: root, update };
}

// ---------------- the goat (a white toon goat with curled horns, a beard and painted eyes) ----------------
function buildGoat() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const W = M("#f4f1ea"), Gy = M("#d8d2c6"), H = M("#8a7a64"), K = M("#2b2b30");
  { const B = new Builder(); const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.5, 6, 14), W); torso.rotation.x = Math.PI / 2; torso.position.y = 0.62; torso.castShadow = true; body.add(torso);
    B.box(0.06, 0.16, 0.06, Gy, 0, 0.84, -0.42, 0.02, [0.6, 0, 0]); body.add(B.done()); }
  const legs: THREE.Group[] = [];
  for (const [x, z] of [[0.13, 0.3], [-0.13, 0.3], [0.13, -0.28], [-0.13, -0.28]]) { const l = new THREE.Group(); l.position.set(x, 0.52, z); const B = new Builder();
    B.cyl(0.045, 0.48, Gy, 0, -0.24, 0, [0, 0, 0], 8); B.cyl(0.05, 0.06, K, 0, -0.49, 0, [0, 0, 0], 8); l.add(B.done()); body.add(l); legs.push(l); }
  const head = new THREE.Group(); head.position.set(0, 0.86, 0.46); body.add(head);
  { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), W); sk.scale.set(0.95, 1, 1.15); head.add(sk);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), W); snout.position.set(0, -0.08, 0.17); snout.scale.set(1, 0.85, 1.1); head.add(snout);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M("#e89aa0")); nose.position.set(0, -0.05, 0.29); head.add(nose);
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8), Gy); beard.position.set(0, -0.22, 0.17); beard.rotation.x = Math.PI; head.add(beard);
    for (const s of [1, -1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), W); ear.scale.set(1.8, 0.5, 0.8); ear.position.set(0.2 * s, 0.04, -0.02); ear.rotation.z = -0.4 * s; head.add(ear);
      const hornG = new THREE.TorusGeometry(0.09, 0.025, 8, 14, Math.PI * 1.1), horn = new THREE.Mesh(hornG, H); horn.position.set(0.08 * s, 0.15, -0.06); horn.rotation.set(0, Math.PI / 2, 0.4 * s); head.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), M("#ffffff")); eye.position.set(0.1 * s, 0.05, 0.13); head.add(eye);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), K); pup.position.set(0.11 * s, 0.05, 0.17); head.add(pup); } }
  ink(g, 0.012);
  const update = (F: number) => { const s = goatAt(F); g.position.set(...s.p); g.rotation.y = s.yaw;
    legs.forEach((l, i) => (l.rotation.x = 0.45 * s.walk * Math.sin(F * 0.6 + (i % 2 === (i < 2 ? 0 : 1) ? 0 : Math.PI))));
    body.position.y = 0.025 * s.walk * Math.abs(Math.sin(F * 0.6));
    const shake = rampF(F, T.wont, T.wont + 6) * (1 - rampF(F, T.wont + 30, T.wont + 40)), graze = 1 - rampF(F, T.goat - 36, T.goat - 26);
    head.rotation.set(0.6 * graze + 0.12 * Math.sin(F * 0.05) * graze - 0.25 * s.refuse, 0.5 * shake * Math.sin(F * 0.7), 0); head.position.y = 0.86 - 0.3 * graze; };
  return { g, update };
}

// ---------------- the world ----------------
export const mountSets = (root: THREE.Group) => {
  const [px, py, pz] = PLACES.peak, R = PLACES.rocks, PD = PLACES.pad;
  const world = buildLand({ bounds: MAINLAND, height: LAND, shore: "none", roads: [{ a: [PD[0] - 30, PD[2] + 12], b: [PD[0] + 40, PD[2] + 14], w: 3 }],
    // the big mountains behind (the pilot is high up), and green shoulders
    hills: [[-170, -520, 260, 170, 170, "#8ea7b5"], [90, -620, 340, 220, 190, "#9ab2c1"], [330, -500, 250, 160, 160, "#8fa8b4"], [-90, -150, 90, 26, 60, "#7fb65a"], [170, -130, 90, 24, 60, "#80b75c"]],
    trees: [["pine", 2, -16, -14, 11], ["pine", 4, -11, -22, 13], ["pine", 6, 14, -26, 12], ["spread", 3, PD[0] - 8, PD[2] + 7, 9], ["spread", 5, PD[0] + 9, PD[2] - 8, 10], ["oak", 7, R[0] + 9, R[2] - 12, 9],
      ["linden", 1, PD[0] + 16, PD[2] + 4, 10], ...treeBelt([-60, -55], [140, -60], 18, ["pine", "pine", "oak", "spread", "poplar"])],
    bushes: [[1, R[0] - 5, R[2] + 5, 1.1], [2, R[0] + 6, R[2] + 4, 1.0, true], [3, PD[0] - 5, PD[2] - 5, 1.2], [4, -12, 8, 1.1], [5, 14, 9, 1.0]],
    clouds: [[-260, 250, -800, 500, 3], [180, 290, -1000, 620, 5], [520, 230, -760, 460, 8]] });
  root.add(world.g);
  // the mesa peak: a chiselled stone drum, boulders round its foot, a grass cap the machine stands on
  { const g = new THREE.Group(); g.position.set(px, LAND, pz); root.add(g);
    const st = warmStone(17, "#b9a184", 10), drum = new THREE.Mesh(new THREE.CylinderGeometry(MESA.r, MESA.rBase, MESA.h - 0.3, 11, 4), st);
    { const pos = drum.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), n = 1 + 0.07 * Math.sin(a * 5 + y * 0.9) + 0.04 * Math.sin(a * 11 - y * 1.7);
      if (Math.abs(y) < (MESA.h - 0.3) / 2 - 0.01) pos.setXYZ(i, x * n, y, z * n); } drum.geometry.computeVertexNormals(); }
    drum.position.y = (MESA.h - 0.3) / 2; drum.castShadow = drum.receiveShadow = true; g.add(drum);
    const capTex = grassTexture({ metres: 4, seed: 9 }), cap = new THREE.Mesh(new THREE.CylinderGeometry(MESA.r + 0.25, MESA.r + 0.05, 0.4, 28), new THREE.MeshStandardMaterial({ map: capTex, color: "#ffffff", roughness: 0.95 }));
    cap.position.y = MESA.h - 0.2; cap.receiveShadow = true; g.add(cap);
    for (let i = 0; i < 16; i++) { const a = i * 0.41 * Math.PI, rr = MESA.rBase + 0.6 + (i % 3) * 0.9, s = 1.2 + (i % 4) * 0.7; const k = rock(30 + i, [s * 1.3, s, s * 1.1]); k.position.set(Math.cos(a) * rr, s * 0.4, Math.sin(a) * rr); g.add(k); }
    for (let i = 0; i < 6; i++) { const a = 0.6 + i * 1.05, s = 0.9 + (i % 3) * 0.4; const k = rock(60 + i, [s * 1.4, s, s]); k.position.set(Math.cos(a) * (MESA.r + 0.6), MESA.h * (0.35 + 0.1 * (i % 3)), Math.sin(a) * (MESA.r + 0.6)); g.add(k); }
    for (const [x, z, s] of [[-4.6, -2.2, 0.55], [4.9, -1.6, 0.4], [-2.4, 4.4, 0.35], [2.6, -4.7, 0.5]] as const) { const k = rock(80 + x, [s * 1.3, s, s]); k.position.set(x, MESA.h + s * 0.3, z); g.add(k); }
    const top = new THREE.Group(); top.position.y = MESA.h; g.add(top);
    scatterDressing(top, { x: [-6, 6], z: [-6, 6], tufts: 160, flowers: 60, pebbles: 30, seed: 5, free: (x, z) => { const r = Math.hypot(x, z); return r < MESA.r - 0.5 && r > 2.4 && Math.hypot(x + 3.6, z - 4.4) > 0.8; } });
    // the sign at the edge (painted, part of the world): there is no runway up here
    const post = new THREE.Group(); post.position.set(-3.6, MESA.h, 4.4); post.rotation.y = 0.3; g.add(post);
    { const B = new Builder(); B.cyl(0.06, 1.5, M("#8a6440"), 0, 0.75, 0, [0, 0, 0.05], 8); post.add(B.done()); const s = sign("NO RUNWAY", 1.4, 0.42); s.position.set(0, 1.25, 0.07); s.rotation.z = -0.06; post.add(s); ink(post, 0.012); } }
  // the boulder field: big rocks round a small clearing; one low rock under the chair's left legs (it tips on it)
  { const g = new THREE.Group(); g.position.set(R[0], LAND, R[2]); root.add(g);
    const big: [number, number, number][] = [[-3.6, -1.4, 1.6], [3.6, -2.6, 1.3], [0.6, -4.4, 1.8], [-2.6, -3.8, 1.0], [5.2, -0.8, 0.9], [-5.4, 0.2, 1.2], [7.5, -3.4, 1.6], [-7.4, -2.6, 1.4], [10, 7, 1.2], [-10, 8, 1.1]];
    big.forEach(([x, z, s], i) => { const k = rock(100 + i, [s * 1.3, s, s * 1.15]); k.position.set(x, s * 0.42, z); g.add(k); });
    const lo = rock(121, [0.42, 0.26, 0.38]); lo.position.set(-0.08, 0.08, -0.52); g.add(lo); }
  // the meadow helipad: a white disc with a yellow ring and an H, lit by nothing but the sun
  { const g = new THREE.Group(); g.position.set(PD[0], LAND, PD[2]); root.add(g);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.5, 0.06, 40), M("#e9e6dd")); pad.position.y = 0.0; pad.receiveShadow = true; g.add(pad);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.05, 48), M(TRIM.sun)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.035; g.add(ring);
    const B = new Builder(), y = M(TRIM.sun); B.box(0.36, 0.01, 2.6, y, -0.85, 0.034, 0, 0); B.box(0.36, 0.01, 2.6, y, 0.85, 0.034, 0, 0); B.box(1.4, 0.01, 0.34, y, 0, 0.034, 0, 0); const H = B.done(); H.rotation.y = 0.9; g.add(H);
    ink(pad, 0.012); }
  // dressing everywhere the camera stops, kept off the clearing, the pad and the road
  { const dress = new THREE.Group(); dress.position.y = LAND; root.add(dress);
    scatterDressing(dress, { x: [-25, 90], z: [-45, 25], tufts: 2600, flowers: 1100, pebbles: 380, free: (x, z) => Math.hypot(x - px, z - pz) > MESA.rBase + 1.2 && Math.hypot(x - R[0], z - R[2]) > 2.2
      && Math.hypot(x - PD[0], z - PD[2]) > 4 && Math.abs(z - (PD[2] + 13)) > 2.2 }); }

  const machine = buildMachine(), goat = buildGoat(); root.add(machine.g, goat.g);
  // the downwash: rings of flattened grass and dust under the machine while it is near the ground with the rotor turning
  const wash = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.15, 40), new THREE.MeshBasicMaterial({ color: "#f3efe2", transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.noInk = true; root.add(m); return m; });
  // maple seeds: a ball and one wing, spinning down
  const seeds = SEEDS.map(() => { const s = new THREE.Group(), w = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.11), new THREE.MeshStandardMaterial({ color: "#c98a3a", roughness: 0.8, side: THREE.DoubleSide }));
    w.position.x = 0.17; w.rotation.x = -0.35; const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), M("#8a5a2a")); s.add(w, b); s.scale.setScalar(1.6); ink(s, 0.008); root.add(s); return s; });
  const ground = (x: number, z: number) => Math.hypot(x - px, z - pz) < MESA.r ? py : LAND;
  return { update: (F: number, night: number, cam: THREE.Camera) => {
    world.update(F, night, cam); machine.update(F); goat.update(F);
    const c = craftAt(F), gy = ground(c.p[0], c.p[2]), hgt = c.p[1] - gy, near = clamp(1 - hgt / 6) * clamp((rotorSpeed(F) - 0.25) / 0.2) * (hgt > 0.25 || (F > T.down - 6 && F < T.up + 4) ? 1 : 0.35);
    wash.forEach((m, i) => { const ph = ((F * 0.035 + i / 3) % 1); m.position.set(c.p[0], gy + 0.05 + i * 0.005, c.p[2]); m.scale.setScalar(1 + 3.2 * ph); (m.material as THREE.MeshBasicMaterial).opacity = 0.32 * near * (1 - ph); });
    seeds.forEach((s, i) => { const k = seedAt(i, F); s.visible = k.on && k.p[1] > LAND + 0.1; s.position.set(...k.p); s.rotation.set(0, k.spin, 0); });
  } };
};
