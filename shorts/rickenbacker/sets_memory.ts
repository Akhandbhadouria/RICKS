// rickenbacker · SET D, Eddie's past (lines 1-11): a second island west of Hickam. A brick race oval with a grandstand (1916),
// a WWI grass strip with Eddie's biplane and the enemy fighters in the sky, a pine forest with the 1941 airliner wreck at
// night, and a hospital room with the radio and the water jug.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { worldMat } from "../../kit/light";
import { inkOutline } from "../../kit/ink";
import { sign } from "../../kit/film/sign";
import { buildLand } from "../../kit/land";
import { scatterDressing, halo } from "../../kit/set_dressing";
import { realVehicle } from "../../kit/real/vehicles";
import { meadow, forest } from "../../kit/real/real3d";
import { haloTex } from "../../kit/film/lights";
import { WALLS, TRIM, satin, wall, paint } from "../../kit/town/palette";
import { MEM_H, MEM_LAND, TRACK, STRIP, CRASH, HOSP, EVD, ENEMY_HIT, BED, RADIO, JUG0, carAt, spadAt, enemyAt } from "./layout";

const M = (c: string) => worldMat(c);
/** paint every mesh of a real model whose material is `name` in a new colour (a clone, so the shared cache stays) */
const recolor = (g: THREE.Object3D, name: string, col: string) => g.traverse((m) => { const me = m as THREE.Mesh; if (me.isMesh && me.name === name) { me.material = (me.material as THREE.MeshStandardMaterial).clone(); (me.material as THREE.MeshStandardMaterial).color.set(col); } });
const brickTex = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "#8a4a34"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < 256; x += 32) { const v = 120 + ((x * 7 + y * 13) % 40); g.fillStyle = `rgb(${v + 30},${v - 40},${v - 60})`; g.fillRect(x + 1, y + 1, 30, 14); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const puff = (c: string) => new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: c, transparent: true, depthWrite: false, opacity: 0 }));

export const mountMemory = (root: THREE.Group) => {
  const land = buildLand({ bounds: { x: MEM_LAND.x, z: MEM_LAND.z }, height: MEM_H, shore: "+z",
    trees: [...forest([-900, -560], [-960, -800], 120, (x, z) => Math.hypot(x - CRASH.x, z - CRASH.z) > 22 && Math.hypot(x - HOSP.x, z - HOSP.z) > 30, ["pine", "pine", "fir", "pine", "oak"]),
      ["oak", 3, -480, -1260, 12], ["linden", 5, -360, -1230, 11], ["poplar", 7, -880, -1280, 13], ["oak", 9, -940, -1100, 12]],
    bushes: [[1, -600, -1130, 1.3], [2, -840, -1120, 1.2, true], [3, -470, -1150, 1.4]],
    clouds: [[-1500, 260, -1700, 600, 21], [-700, 300, -1900, 700, 23]] });
  root.add(land.g); meadow(land, [[CRASH.x, CRASH.z, 20], [STRIP.x0 + 30, STRIP.z, 14]]);
  const Y = MEM_H;
  // ---- the brick oval: a ring of brick a hair over the grass, white inner/outer lines, a grandstand with flags and a sign
  { const ring = new THREE.RingGeometry(1, 1 + TRACK.w / TRACK.rz, 96, 1); ring.scale(TRACK.rx, TRACK.rz, 1); ring.rotateX(-Math.PI / 2);
    const bt = brickTex(); bt.repeat.set(40, 4); const m = new THREE.Mesh(ring, new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 }));
    // the ring is elliptical: scale x by rx and z by rz (the inner edge = the centre line minus half a lane)
    m.geometry = new THREE.RingGeometry(TRACK.rz - TRACK.w / 2, TRACK.rz + TRACK.w / 2, 96, 1); m.geometry.rotateX(-Math.PI / 2); m.scale.set(TRACK.rx / TRACK.rz, 1, 1);
    m.position.set(TRACK.x, Y + 0.012, TRACK.z); m.receiveShadow = true; m.userData.noInk = true; root.add(m);
    const B = new Builder(), stand = paint(wall(WALLS.white, 5, 2)), seats = M("#3f5f8a"), red = M("#c0392b");
    const gz = TRACK.z - TRACK.rz - TRACK.w - 12;
    for (let i = 0; i < 6; i++) B.box(110, 1.2, 2.4, i % 2 ? seats : stand, TRACK.x, Y + 0.6 + i * 1.2, gz - i * 2.4, 0.03);
    B.box(116, 0.4, 16, M(TRIM.white), TRACK.x, Y + 12.5, gz - 6); for (let i = 0; i < 9; i++) B.box(0.4, 12.5, 0.4, M(TRIM.white), TRACK.x - 56 + i * 14, Y + 6.25, gz + 1.5);
    for (let i = 0; i < 12; i++) { B.box(0.12, 6, 0.12, M("#d8d2c4"), TRACK.x - 55 + i * 10, Y + 15.5, gz - 6); B.box(1.6, 0.9, 0.04, i % 3 ? red : M("#2f4f8a"), TRACK.x - 54.2 + i * 10, Y + 18, gz - 6); }
    // a fence round the outside of the oval: white posts every 6 m
    for (let a = 0; a < Math.PI * 2; a += 0.06) { const x = TRACK.x + Math.cos(a) * (TRACK.rx + TRACK.w / 2 + 2) * 1, z = TRACK.z + Math.sin(a) * (TRACK.rz + TRACK.w / 2 + 2); B.box(0.18, 1.1, 0.18, M(TRIM.white), x, Y + 0.55, z); }
    const g = B.done(); inkOutline(g, { width: 0.03, min: 1.2, max: 4 }); root.add(g);
    const s = sign("500 MILE RACE", 30, 4); s.position.set(TRACK.x, Y + 14.9, gz + 2.1); root.add(s); }
  // ---- three race cars (Eddie's red #8 leads; the others repainted)
  const cars = [0, 1, 2].map((i) => { const c = realVehicle("racer"); if (i === 1) recolor(c, "racing_red", "#2f5f9a"); if (i === 2) recolor(c, "racing_red", "#e8e2d0"); root.add(c); return c; });
  // ---- the WWI strip: a mowed lighter band, a canvas hangar tent, Eddie's biplane, three enemy biplanes in the sky
  { const st = new THREE.Mesh(new THREE.PlaneGeometry(STRIP.x1 - STRIP.x0, STRIP.w), new THREE.MeshStandardMaterial({ color: "#a9c27a", roughness: 1, transparent: true, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }));
    st.rotation.x = -Math.PI / 2; st.position.set((STRIP.x0 + STRIP.x1) / 2, Y + 0.01, STRIP.z); st.userData.noInk = true; root.add(st);
    const B = new Builder(), canvas = M("#d9cfb4"); B.box(16, 0.2, 12, canvas, STRIP.x0 - 14, Y + 5.2, STRIP.z - 18, 0.05, [0, 0, 0]);
    const tent = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 16, 3, 1, true), new THREE.MeshStandardMaterial({ color: "#d9cfb4", side: THREE.DoubleSide, roughness: 0.9 }));
    tent.rotation.set(0, 0, Math.PI / 2); tent.position.set(STRIP.x0 - 14, Y + 3.3, STRIP.z - 18); tent.scale.set(1, 1, 0.9); root.add(tent); const g = B.done(); root.add(g); inkOutline(tent, { width: 0.03 }); }
  const spad = realVehicle("spad"); root.add(spad);
  const enemies = [0, 1, 2].map(() => { const e = realVehicle("spad"); recolor(e, "fabric_khaki", "#5d6a74"); recolor(e, "insignia_red", "#1a1a1a"); recolor(e, "insignia_blue", "#f0f0f0"); recolor(e, "insignia_white", "#1a1a1a"); root.add(e); return e; });
  const smoke = Array.from({ length: 90 }, () => { const s = puff("#4a4a4e"); root.add(s); return s; });
  const flash = Array.from({ length: 2 }, () => { const s = puff("#ffd27a"); (s.material as THREE.SpriteMaterial).blending = THREE.AdditiveBlending; root.add(s); return s; });
  // ---- the airliner wreck in the forest (night): nose down in a scar of earth, a broken-off wing, smoke and small fires
  const dc3 = realVehicle("dc3"); dc3.position.set(CRASH.x, Y - 1.2, CRASH.z); dc3.rotation.set(0, CRASH.yaw, 0); dc3.rotateX(0.18); dc3.rotateZ(-0.12); root.add(dc3);
  { const scar = new THREE.Mesh(new THREE.PlaneGeometry(14, 40), new THREE.MeshStandardMaterial({ color: "#5a4632", roughness: 1, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
    scar.rotation.set(-Math.PI / 2, 0, CRASH.yaw); scar.position.set(CRASH.x - Math.sin(CRASH.yaw) * 12, Y + 0.02, CRASH.z - Math.cos(CRASH.yaw) * 12); scar.userData.noInk = true; root.add(scar); }
  const fires = [[4, 6], [-5, 14], [2, 18], [-3, 3]].map(([dx, dz], i) => { const h = halo("#ff9a3a", 4 + i); h.position.set(CRASH.x + dx, Y + 1.2, CRASH.z + dz); root.add(h);
    const l = new THREE.PointLight("#ff8a3a", 0, 26, 2); l.position.set(CRASH.x + dx, Y + 2, CRASH.z + dz); root.add(l); return { h, l }; });
  const crashSmoke = Array.from({ length: 24 }, () => { const s = puff("#3d3a3a"); root.add(s); return s; });
  // ---- the hospital: a white two-storey block; the ground-floor room is open on its +z side (the camera's side)
  const radioDial = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: "#ffcf6a", toneMapped: false }));
  const radio = new THREE.Group(), jug = new THREE.Group(), shards: THREE.Mesh[] = [];
  { const B = new Builder(), outer = paint(wall(WALLS.white, 3, 2)), inner = paint(wall("#dfe9e4", 4, 1)), { w, d, h } = HOSP, x = HOSP.x, z = HOSP.z;
    B.box(w + 8, 7.4, d + 4, outer, x, Y + 3.7 + 3.4, z - 2.0, 0.05);                                    // the upper floor and the rest of the block
    B.box(w + 0.4, 0.3, d + 0.4, outer, x, Y + h + 0.15, z);                                              // the room's ceiling
    B.box(0.3, h, d, inner, x - w / 2, Y + h / 2, z); B.box(0.3, h, d, inner, x + w / 2, Y + h / 2, z); B.box(w, h, 0.3, inner, x, Y + h / 2, z - d / 2);
    B.box(w, 0.06, d, M("#cfc6b4"), x, Y + 0.03, z);                                                      // linoleum floor
    B.box(1.6, 1.2, 0.32, M("#bfe3f2"), x + 0.6, Y + 1.7, z - d / 2 + 0.02); B.box(1.8, 0.1, 0.4, M(TRIM.white), x + 0.6, Y + 1.08, z - d / 2 + 0.05);   // the back window
    // the bed: white iron frame, mattress, pillow, a pale blue blanket
    B.box(2.1, 0.5, 1.0, M("#f1efe8"), BED[0], Y + 0.45, BED[2], 0.08); B.box(0.08, 1.1, 1.0, M("#e8e6e0"), BED[0] - 1.05, Y + 0.55, BED[2]); B.box(0.08, 0.8, 1.0, M("#e8e6e0"), BED[0] + 1.05, Y + 0.4, BED[2]);
    B.box(0.55, 0.22, 0.75, M("#ffffff"), BED[0] - 0.75, Y + 0.82, BED[2], 0.08); B.box(1.3, 0.1, 1.02, satin("#9fc4e0"), BED[0] + 0.35, Y + 0.76, BED[2], 0.04);
    // bedside table and the radio's table
    B.box(0.55, 0.75, 0.5, M("#d8c4a0"), JUG0[0], Y + 0.375, JUG0[2], 0.03); B.box(0.9, 0.85, 0.6, M("#d8c4a0"), RADIO[0], Y + 0.425, RADIO[2], 0.03);
    // a ceiling lamp
    B.box(0.05, 0.6, 0.05, M("#55595e"), x, Y + h - 0.3, z - 0.5); B.cyl(0.28, 0.2, M("#f4efe0"), x, Y + h - 0.7, z - 0.5, [0, 0, 0], 16, 0.12);
    const g = B.done(); inkOutline(g, { width: 0.02, min: 1.2, max: 4 }); root.add(g);
    const lamp = halo("#ffe7b0", 2.2); lamp.position.set(x, Y + h - 0.8, z - 0.5); root.add(lamp); const ll = new THREE.PointLight("#ffe2b0", 6, 9, 2); ll.position.set(x, Y + h - 0.9, z - 0.5); root.add(ll);
    // the radio: a walnut cabinet radio with a cloth grille and a glowing dial
    const RB = new Builder(); RB.box(0.55, 0.42, 0.3, M("#6a3f22"), 0, 0.21, 0, 0.06); RB.box(0.36, 0.2, 0.02, M("#c9b48a"), 0, 0.26, 0.152); radio.add(RB.done());
    radioDial.position.set(0, 0.1, 0.152); radio.add(radioDial); radio.position.set(...RADIO); inkOutline(radio, { width: 0.008 }); root.add(radio);
    // the water jug: enamel white with a blue rim
    const JB = new Builder(); JB.cyl(0.075, 0.2, M("#f4f4f0"), 0, 0.1, 0, [0, 0, 0], 16, 0.09); JB.cyl(0.08, 0.03, M("#2f5f9a"), 0, 0.21, 0, [0, 0, 0], 16); JB.box(0.02, 0.12, 0.05, M("#f4f4f0"), 0.09, 0.12, 0);
    jug.add(JB.done()); jug.position.set(...JUG0); inkOutline(jug, { width: 0.006 }); root.add(jug);
    for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.04 + (i % 3) * 0.015), M("#f4f4f0")); s.visible = false; root.add(s); shards.push(s); } }
  const splash = Array.from({ length: 16 }, () => { const s = puff("#cfe8ff"); root.add(s); return s; });
  // set dressing round the strip and the grandstand
  { const dress = new THREE.Group(); dress.position.y = Y; root.add(dress);
    scatterDressing(dress, { x: [-860, -380], z: [-1250, -1100], free: (x, z) => { const ex = (x - TRACK.x) / (TRACK.rx + 12), ez = (z - TRACK.z) / (TRACK.rz + 12); return ex * ex + ez * ez > 1.05 && Math.abs(z - STRIP.z) > STRIP.w / 2 + 2; } }); }

  const ramp = (F: number, a: number, b: number) => Math.max(0, Math.min(1, (F - a) / (b - a)));
  const poseFly = (g: THREE.Object3D, q: { pos: number[]; yaw: number; pitch: number; roll: number }) => { g.position.set(q.pos[0], q.pos[1], q.pos[2]); g.rotation.set(0, 0, 0); g.rotateY(q.yaw); g.rotateX(-q.pitch); g.rotateZ(q.roll); };
  return { update: (F: number, night: number, cam: THREE.Camera) => {
    land.update(F, night, cam);
    cars.forEach((c, i) => { const q = carAt(i, F); c.position.set(...q.pos); c.rotation.set(0, q.yaw, 0); });
    poseFly(spad, spadAt(F));
    enemies.forEach((e, i) => { const q = enemyAt(i, F); poseFly(e, q); e.visible = F < ENEMY_HIT[i] + 115; });
    // smoke trails behind each hit enemy: a puff every 2 frames of its fall, fading
    smoke.forEach((s, j) => { const i = j % 3, k = Math.floor(j / 3), f0 = ENEMY_HIT[i] + k * 3.5, age = F - f0, on = age > 0 && age < 60 && f0 < ENEMY_HIT[i] + 110; s.visible = on; if (!on) return;
      const q = enemyAt(i, f0); s.position.set(q.pos[0], q.pos[1] + age * 0.05, q.pos[2]); s.scale.setScalar(2 + age * 0.12); (s.material as THREE.SpriteMaterial).opacity = 0.7 * (1 - age / 60); });
    // Eddie's guns flash just before each hit
    flash.forEach((s, i) => { const near = ENEMY_HIT.some((h) => F > h - 14 && F < h && (F + i) % 3 === 0); s.visible = near; if (!near) return; const q = spadAt(F);
      s.position.set(q.pos[0] + Math.sin(q.yaw) * 6.5 + (i ? 0.2 : -0.2), q.pos[1] + 1.7, q.pos[2] + Math.cos(q.yaw) * 6.5); s.scale.setScalar(1.4); (s.material as THREE.SpriteMaterial).opacity = 1; });
    // the wreck burns at night
    const burn = ramp(F, EVD.airliner - 60, EVD.airliner);
    fires.forEach(({ h, l }, i) => { h.visible = burn > 0 && F < EVD.radio + 20; h.scale.setScalar((3 + i) * (0.9 + 0.1 * Math.sin(F * 0.7 + i))); l.intensity = burn * (14 + 3 * Math.sin(F * 0.9 + i * 2)); });
    crashSmoke.forEach((s, i) => { const age = ((F + i * 9) % 120) / 120, on = burn > 0 && F < EVD.radio + 20; s.visible = on; if (!on) return;
      s.position.set(CRASH.x + 3 * Math.sin(i), MEM_H + 2 + age * 26, CRASH.z + 8 + 3 * Math.cos(i * 1.3) + age * 6); s.scale.setScalar(4 + age * 12); (s.material as THREE.SpriteMaterial).opacity = 0.55 * (1 - age); });
    // the radio's dial glows; the jug: on the table → in his hand (acting.ts draws it there) → flies → smashes on the radio
    radioDial.visible = F < EVD.hit + 4; radio.rotation.z = F > EVD.hit ? 0.12 * Math.exp(-(F - EVD.hit) / 6) * Math.sin((F - EVD.hit) * 1.4) : 0;
    const grab = EVD.threw - 14, rel = EVD.threw + 6;
    if (F < grab) { jug.visible = true; jug.position.set(...JUG0); jug.rotation.set(0, 0, 0); }
    else if (F < rel) jug.visible = false;
    else if (F < EVD.hit) { const k = (F - rel) / (EVD.hit - rel), a = [BED[0] + 0.1, MEM_H + 1.6, BED[2] + 0.2], b = [RADIO[0], RADIO[1] + 0.3, RADIO[2]];
      jug.visible = true; jug.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 1.0 * Math.sin(Math.PI * k), a[2] + (b[2] - a[2]) * k); jug.rotation.set(k * 7, 0, k * 4); }
    else jug.visible = false;
    shards.forEach((s, i) => { const k = (F - EVD.hit) / 18; s.visible = F >= EVD.hit; if (!s.visible) return; const a = i * 0.9, kk = Math.min(1, k);
      s.position.set(RADIO[0] - 0.2 + Math.cos(a) * 0.6 * kk, Math.max(MEM_H + 0.05, RADIO[1] + 0.35 + 0.5 * kk - 1.6 * kk * kk), RADIO[2] + Math.sin(a) * 0.5 * kk); s.rotation.set(F * 0.3 * (1 - kk), i, 0); });
    splash.forEach((s, i) => { const k = (F - EVD.hit - (i % 4)) / 16, on = k > 0 && k < 1; s.visible = on; if (!on) return; const a = i * 0.8;
      s.position.set(RADIO[0] + Math.cos(a) * 0.5 * k, RADIO[1] + 0.35 + 0.4 * Math.sin(Math.PI * k), RADIO[2] + Math.sin(a) * 0.4 * k); s.scale.setScalar(0.25 + 0.4 * k); (s.material as THREE.SpriteMaterial).opacity = 0.8 * (1 - k); });
  } };
};
