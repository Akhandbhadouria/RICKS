// Mine Salting · THE FOUR SETS: shack, wagon yard, lab cutaway, assay lab.
// Built with kit/builder, kit/painted_wood, kit/rope, kit/ink. Every interior is closed; signs are emissive English canvas textures.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal, paintedStone, flatPaint } from "../../kit/painted_wood";
import { Ropes, ropeMat } from "../../kit/rope";
import { BENCH, BAG_AT, BAG_R, BAG_H } from "./layout";

function signMat(text: string, bg: string, fg: string, border = "#2c1a0e"): THREE.MeshStandardMaterial {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 160);
  g.strokeStyle = border;
  g.lineWidth = 14;
  g.strokeRect(8, 8, 496, 144);
  g.fillStyle = fg;
  g.font = "900 58px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 84);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color("#ffffff"),
    emissiveMap: tex,
    emissiveIntensity: 0.38,
    roughness: 0.7,
  });
}

function buildOreBag(bagMat: THREE.Material, sealMat: THREE.Material, cordMat: THREE.Material, scale = 1): THREE.Group {
  const b = new Builder();
  b.cyl(BAG_R * scale, BAG_H * 0.72 * scale, bagMat, 0, BAG_H * 0.36 * scale, 0, [0, 0, 0], 18, BAG_R * 0.65 * scale);
  b.ball(BAG_R * 0.92 * scale, bagMat, 0, BAG_H * 0.24 * scale, 0, [1, 0.85, 1]);
  // Tied neck & flared top
  b.cyl(BAG_R * 0.34 * scale, BAG_H * 0.22 * scale, bagMat, 0, BAG_H * 0.80 * scale, 0, [0, 0, 0], 14, BAG_R * 0.54 * scale);
  b.cyl(BAG_R * 0.37 * scale, 0.045 * scale, cordMat, 0, BAG_H * 0.70 * scale, 0, [0, 0, 0], 14);
  // Heavy red wax seal clearly visible on front (+Z)
  b.cyl(0.075 * scale, 0.03 * scale, sealMat, 0, BAG_H * 0.42 * scale, BAG_R * 0.84 * scale, [Math.PI / 2, 0, 0], 16);
  return b.done();
}

function buildSyringe(glassMat: THREE.Material, goldLiqMat: THREE.Material, metalMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const b = new Builder();
  // Scaled hero syringe: needle tip at x = 0, glass barrel + glowing gold liquid extending to -X
  b.cyl(0.006, 0.20, metalMat, -0.10, 0, 0, [0, 0, Math.PI / 2], 10);
  b.cyl(0.036, 0.26, glassMat, -0.33, 0, 0, [0, 0, Math.PI / 2], 14);
  b.cyl(0.028, 0.19, goldLiqMat, -0.30, 0, 0, [0, 0, Math.PI / 2], 12);
  b.cyl(0.012, 0.18, metalMat, -0.55, 0, 0, [0, 0, Math.PI / 2], 10);
  b.cyl(0.042, 0.018, metalMat, -0.64, 0, 0, [0, 0, Math.PI / 2], 12);
  g.add(b.done());
  return g;
}

function buildDustMotes(count: number, box: [number, number, number]): { mesh: THREE.InstancedMesh; update: (t: number) => void } {
  const geo = new THREE.SphereGeometry(0.012, 6, 6);
  const mat = new THREE.MeshBasicMaterial({ color: "#fff2c6", transparent: true, opacity: 0.55 });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const seeds = Array.from({ length: count }, (_, i) => ({
    x: (((i * 73) % 100) / 100 - 0.5) * box[0],
    y: 0.3 + (((i * 41) % 100) / 100) * box[1],
    z: (((i * 97) % 100) / 100 - 0.5) * box[2],
    sp: 0.4 + ((i * 19) % 10) * 0.08,
    ph: i * 1.3,
  }));
  const dummy = new THREE.Object3D();
  return {
    mesh,
    update: (t: number) => {
      seeds.forEach((s, i) => {
        dummy.position.set(
          s.x + Math.sin(t * s.sp + s.ph) * 0.12,
          s.y + Math.cos(t * s.sp * 0.8 + s.ph) * 0.1,
          s.z + Math.sin(t * s.sp * 0.6 + s.ph) * 0.08
        );
        dummy.scale.setScalar(0.7 + 0.4 * Math.sin(t * 2 + s.ph));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export type Sets = ReturnType<typeof buildSets>;

export function buildSets() {
  const woodDark = paintedWood({ base: "#5e3d26", grain: 1, seed: 11 });
  const woodWarm = paintedWood({ base: "#8c5b34", grain: 1, seed: 22 });
  const woodFloor = paintedWood({ base: "#6e4c30", grain: 1, seed: 33 });
  const slateWall = paintedStone({ base: "#4d5c6e", cracks: 0.25, seed: 44 });
  const brickMat = paintedStone({ base: "#9c4732", cracks: 0.35, seed: 55 });
  const canvasMat = flatPaint("#d8c8a8", 0.9);
  const canvasStainMat = flatPaint("#e8c848", 0.85);
  const brassMat = paintedMetal("#d4a238", { rough: 0.28, metal: 0.85 });
  const ironMat = paintedMetal("#424a54", { rough: 0.45, metal: 0.7 });
  const goldMat = paintedMetal("#ffd23a", { rough: 0.2, metal: 0.9 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#d8f4ff", transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.1 });
  const goldLiqMat = new THREE.MeshStandardMaterial({ color: "#ffcf33", emissive: "#e09a10", emissiveIntensity: 0.55, transparent: true, opacity: 0.82, roughness: 0.15 });
  const cashMat = flatPaint("#3e8f4e", 0.75);
  const waxRedMat = flatPaint("#b82c2c", 0.5);
  const flameMat = new THREE.MeshBasicMaterial({ color: "#ffaa33" });

  // ================= 1. SHACK =================
  const shack = new THREE.Group();
  {
    const b = new Builder();
    // Closed wooden room (5.6 m wide x 3.4 m high x 4.8 m deep)
    b.box(5.6, 0.12, 4.8, woodFloor, 0, -0.06, 0, 0.01);
    b.box(5.6, 0.12, 4.8, woodDark, 0, 3.36, 0, 0.01);
    // Back wall, side walls, front wall behind camera
    b.box(5.6, 3.4, 0.18, woodDark, 0, 1.7, -2.35, 0.01);
    b.box(0.18, 3.4, 4.8, woodWarm, -2.75, 1.7, 0, 0.01);
    b.box(0.18, 3.4, 4.8, woodWarm, 2.75, 1.7, 0, 0.01);
    b.box(5.6, 3.4, 0.18, woodDark, 0, 1.7, 2.35, 0.01);
    // Timber beams
    for (let x = -2.0; x <= 2.0; x += 1.0) b.box(0.16, 0.22, 4.6, woodDark, x, 3.2, 0, 0.02);
    // Barred window on left wall
    b.box(0.24, 1.1, 1.1, woodDark, -2.68, 1.85, -0.4, 0.02);
    for (let z = -0.75; z <= -0.05; z += 0.23) b.cyl(0.02, 1.0, ironMat, -2.62, 1.85, z, [0, 0, 0], 8);
    // Workbench
    b.box(BENCH.w, 0.08, BENCH.d, woodWarm, BENCH.x, BENCH.h - 0.04, BENCH.z, 0.02);
    for (const dx of [-0.8, 0.8]) for (const dz of [-0.32, 0.32]) {
      b.box(0.1, BENCH.h - 0.08, 0.1, woodDark, BENCH.x + dx, (BENCH.h - 0.08) / 2, BENCH.z + dz, 0.01);
    }
    // Crates & ore shelves
    b.box(0.65, 0.55, 0.55, woodWarm, -1.65, 0.275, -1.5, 0.02);
    b.box(0.55, 0.45, 0.45, woodDark, 1.55, 0.225, -1.6, 0.02);
    b.box(1.5, 0.06, 0.32, woodWarm, -1.3, 1.75, -2.1, 0.01);
    // Needle box on bench
    b.box(0.32, 0.08, 0.22, woodDark, 0.52, BENCH.h + 0.04, BENCH.z + 0.08, 0.01);
    // Padlock on bench edge
    b.box(0.11, 0.13, 0.05, brassMat, -0.45, BENCH.h + 0.065, BENCH.z + 0.18, 0.01);
    // Colourful shelf jars & mining map (breaks up wood brown -> avoids sepia cast)
    b.cyl(0.07, 0.22, flatPaint("#2a8fa8", 0.35), -1.55, 1.89, -2.08, [0, 0, 0], 12);
    b.cyl(0.06, 0.18, flatPaint("#3e8f4e", 0.35), -1.28, 1.87, -2.08, [0, 0, 0], 12);
    b.cyl(0.065, 0.20, flatPaint("#d94b3d", 0.35), -1.02, 1.88, -2.08, [0, 0, 0], 12);
    b.box(0.75, 0.55, 0.03, signMat("CLAIM MAP", "#dce9f5", "#1b3a5c", "#3a6ea5"), 1.35, 1.85, -2.23, 0.01);
    // Signs
    b.box(0.95, 0.3, 0.04, signMat("SAMPLES", "#f4e6c4", "#2a180d"), 0, 2.25, -2.23, 0.01);
    b.box(1.05, 0.3, 0.04, signMat("TAMPER-PROOF", "#22344d", "#ffd23a"), -1.4, 2.35, -2.23, 0.01);
    shack.add(b.done());
  }
  const shackBag = buildOreBag(canvasMat, waxRedMat, ironMat, 1.0);
  shackBag.position.set(...BAG_AT);
  shack.add(shackBag);

  const shackSyringe = buildSyringe(glassMat, goldLiqMat, ironMat);
  shackSyringe.position.set(BAG_AT[0] + 0.16, BAG_AT[1] + 0.26, BAG_AT[2] + 0.14);
  shackSyringe.rotation.set(0, 2.75, 0.28);
  shack.add(shackSyringe);

  // Hanging lantern (swings & flickers) + cool window fill light
  const shackLantern = new THREE.Group();
  shackLantern.position.set(0.35, 3.1, -0.45);
  {
    const lb = new Builder();
    lb.cyl(0.015, 0.75, ironMat, 0, -0.375, 0, [0, 0, 0], 8);
    lb.cyl(0.11, 0.22, brassMat, 0, -0.82, 0, [0, 0, 0], 12);
    lb.ball(0.05, flameMat, 0, -0.82, 0);
    shackLantern.add(lb.done());
  }
  const shackLamp = new THREE.PointLight("#ffe0a8", 7.5, 9.0, 1.2);
  shackLamp.position.set(0, -0.82, 0);
  shackLantern.add(shackLamp);
  shack.add(shackLantern);

  const shackWindowFill = new THREE.PointLight("#8ab8ff", 3.2, 8.0, 1.2);
  shackWindowFill.position.set(-2.1, 1.85, -0.4);
  shack.add(shackWindowFill);

  const shackMotes = buildDustMotes(45, [3.6, 2.2, 3.2]);
  shack.add(shackMotes.mesh);

  // ================= 2. WAGON YARD (DAWN) =================
  const wagon = new THREE.Group();
  {
    const b = new Builder();
    // Dirt ground + stone border
    b.box(24, 0.1, 24, paintedStone({ base: "#7a6650", cracks: 0.2, seed: 7 }), 0, -0.05, 0, 0);
    // Wooden wagon bed & wheels
    b.box(2.4, 0.14, 1.35, woodWarm, 0, 0.72, -0.2, 0.02);
    b.box(2.4, 0.45, 0.1, woodDark, 0, 0.98, -0.85, 0.02);
    b.box(2.4, 0.45, 0.1, woodDark, 0, 0.98, 0.45, 0.02);
    for (const wx of [-0.85, 0.85]) for (const wz of [-0.95, 0.55]) {
      b.cyl(0.38, 0.1, woodDark, wx, 0.38, wz, [Math.PI / 2, 0, 0], 16);
      b.cyl(0.1, 0.14, ironMat, wx, 0.38, wz, [Math.PI / 2, 0, 0], 10);
    }
    // Signs
    b.box(1.35, 0.36, 0.05, signMat("CITY ASSAY LAB", "#f4e6c4", "#1d2b44"), 0, 1.0, 0.52, 0.01);
    b.box(0.75, 0.24, 0.05, signMat("12 BAGS", "#b82c2c", "#ffffff"), 0.85, 1.02, -0.15, 0.01);
    wagon.add(b.done());
    for (let i = 0; i < 6; i++) {
      const bag = buildOreBag(canvasMat, waxRedMat, ironMat, 0.78);
      bag.position.set(-0.6 + (i % 3) * 0.45, 0.79 + Math.floor(i / 3) * 0.36, -0.2 + ((i % 2) - 0.5) * 0.32);
      wagon.add(bag);
    }
  }
  const wagonMotes = buildDustMotes(35, [5, 2.5, 4]);
  wagon.add(wagonMotes.mesh);

  // ================= 3. CUTAWAY (VIAL / ACID / GRAVEL / FURNACE) =================
  const cutaway = new THREE.Group();
  {
    const b = new Builder();
    // Dark slate cutaway room
    b.box(6.0, 0.1, 5.0, slateWall, 0, -0.05, 0, 0);
    b.box(6.0, 3.6, 0.2, slateWall, 0, 1.8, -2.4, 0);
    b.box(2.2, 0.12, 1.1, woodDark, 0, BENCH.h - 0.06, BENCH.z, 0.02);
    // Signs
    b.box(0.85, 0.28, 0.04, signMat("ACID", "#283645", "#ffcf33"), -0.85, 1.7, -2.2, 0.01);
    b.box(0.85, 0.28, 0.04, signMat("1100°C", "#782618", "#ffe082"), 0.85, 1.7, -2.2, 0.01);
    cutaway.add(b.done());
  }
  // Sub-elements inside cutaway toggled by frame:
  const cutVial = new THREE.Group();
  {
    const b = new Builder();
    b.cyl(0.14, 0.46, glassMat, 0, BENCH.h + 0.25, BENCH.z, [0, 0, 0], 18);
    b.cyl(0.12, 0.34, goldLiqMat, 0, BENCH.h + 0.19, BENCH.z, [0, 0, 0], 16);
    b.cyl(0.09, 0.08, woodDark, 0, BENCH.h + 0.5, BENCH.z, [0, 0, 0], 14);
    cutVial.add(b.done());
  }
  cutaway.add(cutVial);

  const cutGravel = new THREE.Group();
  {
    const b = new Builder();
    const rockMat = flatPaint("#7c828a", 0.9);
    for (let i = 0; i < 18; i++) {
      const rx = ((i % 6) - 2.5) * 0.14, rz = (Math.floor(i / 6) - 1) * 0.14;
      b.ball(0.085, i % 3 === 0 ? canvasStainMat : rockMat, rx, BENCH.h + 0.08, BENCH.z + rz, [1.2, 0.75, 1.1]);
    }
    cutGravel.add(b.done());
  }
  cutaway.add(cutGravel);

  const cutFurnace = new THREE.Group();
  {
    const b = new Builder();
    b.box(1.1, 0.95, 0.85, brickMat, 0, BENCH.h + 0.475, BENCH.z, 0.03);
    b.box(0.55, 0.45, 0.15, flameMat, 0, BENCH.h + 0.32, BENCH.z + 0.38, 0.02);
    b.ball(0.09, goldMat, 0, BENCH.h + 0.25, BENCH.z + 0.42, [1.3, 0.9, 1]);
    cutFurnace.add(b.done());
  }
  const furnaceLamp = new THREE.PointLight("#ff7b24", 3.5, 5.0);
  furnaceLamp.position.set(0, BENCH.h + 0.4, BENCH.z + 0.6);
  cutFurnace.add(furnaceLamp);
  cutaway.add(cutFurnace);

  // ================= 4. ASSAY LAB =================
  const lab = new THREE.Group();
  {
    const b = new Builder();
    b.box(6.0, 0.12, 5.0, woodFloor, 0, -0.06, 0, 0);
    b.box(6.0, 3.5, 0.18, paintedStone({ base: "#e6dcc8", cracks: 0.1, seed: 88 }), 0, 1.75, -2.35, 0);
    b.box(0.18, 3.5, 5.0, woodWarm, -2.85, 1.75, 0, 0);
    b.box(0.18, 3.5, 5.0, woodWarm, 2.85, 1.75, 0, 0);
    b.box(6.0, 3.5, 0.18, woodDark, 0, 1.75, 2.35, 0);
    b.box(6.0, 0.12, 5.0, woodDark, 0, 3.45, 0, 0);
    // Counter
    b.box(2.2, 0.1, 0.95, woodWarm, 0, BENCH.h - 0.05, BENCH.z, 0.02);
    b.box(2.1, BENCH.h - 0.1, 0.85, woodDark, 0, (BENCH.h - 0.1) / 2, BENCH.z, 0.01);
    // Brass balance scale
    b.cyl(0.14, 0.04, brassMat, 0, BENCH.h + 0.02, BENCH.z, [0, 0, 0], 16);
    b.cyl(0.025, 0.48, brassMat, 0, BENCH.h + 0.26, BENCH.z, [0, 0, 0], 10);
    b.box(0.54, 0.03, 0.03, brassMat, 0, BENCH.h + 0.48, BENCH.z, 0.01);
    b.ball(0.055, goldMat, -0.24, BENCH.h + 0.34, BENCH.z);
    // Signs
    b.box(1.15, 0.32, 0.04, signMat("GOLD ASSAY", "#1e3a2f", "#ffd23a"), 0, 2.25, -2.23, 0.01);
    b.box(0.85, 0.28, 0.04, signMat("SOLD", "#b82c2c", "#ffffff"), 1.25, 2.05, -2.23, 0.01);
    lab.add(b.done());
  }
  // Mountain of cash (visible in climax f1530+)
  const cashPile = new THREE.Group();
  {
    const b = new Builder();
    for (let i = 0; i < 24; i++) {
      const col = i % 4, row = Math.floor(i / 4);
      b.box(0.22, 0.07, 0.12, cashMat, 0.45 + (col - 1.5) * 0.18, BENCH.h + 0.035 + row * 0.072, BENCH.z + ((i % 3) - 1) * 0.12, 0.01, [0, (i * 0.4) % 1, 0]);
    }
    cashPile.add(b.done());
  }
  lab.add(cashPile);

  const labBag = buildOreBag(canvasMat, waxRedMat, ironMat, 1.0);
  labBag.position.set(-0.62, BENCH.h, BENCH.z);
  lab.add(labBag);

  const labMotes = buildDustMotes(35, [4.2, 2.4, 3.6]);
  lab.add(labMotes.mesh);

  const root = new THREE.Group();
  root.add(shack, wagon, cutaway, lab);

  return {
    root,
    shack,
    wagon,
    cutaway,
    lab,
    shackSyringe,
    shackBag,
    shackLantern,
    shackLamp,
    cutVial,
    cutGravel,
    cutFurnace,
    furnaceLamp,
    cashPile,
    update: (F: number) => {
      const t = F / 30;
      shack.visible = F < 740;
      wagon.visible = F >= 740 && F < 893;
      cutaway.visible = F >= 893 && F < 1375;
      lab.visible = F >= 1375;

      // Living motion in every place
      shackMotes.update(t);
      wagonMotes.update(t);
      labMotes.update(t);
      shackLantern.rotation.z = Math.sin(t * 1.4) * 0.05;
      shackLamp.intensity = (F >= 353 ? 5.2 : 7.5) * (1 + 0.04 * Math.sin(t * 17));

      // Hook syringe motion (f0..98) & midnight syringe (f550..640)
      if (F < 98) {
        const k = Math.min(1, F / 16);
        shackSyringe.visible = true;
        shackSyringe.position.set(BAG_AT[0] + 0.30 - 0.14 * k, BAG_AT[1] + 0.28 - 0.02 * k, BAG_AT[2] + 0.14);
      } else if (F >= 550 && F < 640) {
        const k = F < 596 ? Math.min(1, (F - 550) / 18) : 1 - Math.min(1, (F - 596) / 22);
        shackSyringe.visible = true;
        shackSyringe.position.set(BAG_AT[0] + 0.30 - 0.14 * k, BAG_AT[1] + 0.28 - 0.02 * k, BAG_AT[2] + 0.14);
      } else {
        shackSyringe.visible = false;
      }

      // Cutaway sub-stages
      cutVial.visible = F >= 893 && F < 1118;
      cutGravel.visible = F >= 1118 && F < 1251;
      cutFurnace.visible = F >= 1251 && F < 1375;
      furnaceLamp.intensity = 3.4 * (1 + 0.04 * Math.sin(t * 21));

      // Cash mountain pops in at climax (f1535+)
      cashPile.visible = F >= 1535;
    },
  };
}
