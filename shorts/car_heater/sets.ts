// car_heater · THE SETS: RealWorld (street + workshop), high-fidelity vehicles (kit/real/auto.ts),
// urban roadway + workshop equipment (kit/real/road.ts). Look: shorts/holey_fence (real world, only people drawn).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { keepClear } from "../../kit/env";
import { sign } from "../../kit/film/sign";
import { pbr } from "../../kit/real/pbr";
import { RealWorld, planOf, real, steam } from "../../kit/real/world";
import { buildDetailedHeroCar, buildDetailedTrafficCar, buildDetailedTowTruck } from "../../kit/real/auto";
import { buildRoadway, buildWorkshopGear } from "../../kit/real/road";
import ENV from "./env.json";
import {
  PLACES, LAND, carAt, carYaw, towAt, heaterDial, acDial,
  tempNeedle, hoodOpen, dashCut, steamPower, stormAt, dawnAt, wordOf,
} from "./layout";
import { personAt } from "./acting";

const plan = planOf(ENV);

/** Water bottle held by friend on lines 6-7 */
const buildBottle = () => {
  const g = new THREE.Group(), B = new Builder();
  B.cyl(0.055, 0.22, pbr("glass", { color: "#88d4ff" }), 0, 0.11, 0, [0, 0, 0], 14);
  B.cyl(0.025, 0.05, pbr("paint", { color: "#1d74d4" }), 0, 0.24, 0, [0, 0, 0], 12);
  g.add(B.done());
  return g;
};

export const mountSets = (root: THREE.Group) => {
  const world = new RealWorld(root, { weather: "clear", storm: stormAt, dawn: dawnAt });
  const own = world.g;

  // Flat clear ground along the road (x: -10..50, z: -9..9) and workshop apron
  const clear = keepClear([
    { path: [[-10, 0], [50, 0]], r: 6.2 },
    { at: [PLACES.workshop[0], PLACES.workshop[2]], r: 6.5 },
  ]);
  world.place(plan("street"), { at: PLACES.street, x: [-28, 50], z: [-28, 22], clear });
  world.place(plan("workshop"), { at: PLACES.workshop, stage: 1.4 });

  // Reusable urban roadway (asphalt, raised curbs, sidewalks, lane markings, storm drains, manholes)
  own.add(buildRoadway({ x0: -24, x1: 52, z: 0, width: 7.6 }));
  // Reusable automotive repair workshop equipment (2-post lift, rolling tool chest, spare tires, oil drums, shop light)
  own.add(buildWorkshopGear(PLACES.workshop));

  // Workshop sign
  const wSign = sign("WORKSHOP", 2.4, 0.55, "#f3e5c2", "#261b12");
  wSign.position.set(PLACES.workshop[0], 3.4, PLACES.workshop[2] + 3.2);
  own.add(real(wSign));

  // High-fidelity hero car, traffic ahead, tow truck + SUV, water bottle
  const heroCar = buildDetailedHeroCar({ color: "#1f5a78", openTop: true });
  own.add(heroCar.g);

  const t1 = buildDetailedTrafficCar("#b83b3b"), t2 = buildDetailedTrafficCar("#d4b44a"), t3 = buildDetailedTrafficCar("#4f6d4a");
  t1.position.set(8.5, 0, -1.3);
  t2.position.set(14.5, 0, 1.2);
  t3.position.set(20.0, 0, -1.1);
  own.add(t1, t2, t3);

  const tow = buildDetailedTowTruck();
  own.add(tow);

  const bottle = world.held(buildBottle(), (F) => {
    const f0 = wordOf(6, "bottle"), f1 = wordOf(7, "knocks") + 6;
    if (F < f0 || F > f1) return null;
    const p = personAt("friend", F);
    return p ? { bean: "friend", hand: "R", yaw: p.yaw, off: [0, 0.04, 0.06] } : null;
  });
  void bottle;

  // Hood steam (lines 0-16) and smoking SUV on flatbed (lines 18-19)
  world.puffs((F) => {
    const pwr = steamPower(F);
    if (pwr <= 0.02) return [];
    const c = carAt(F);
    return steam([c[0] + 1.55, 1.05, c[2]], F, { size: 2.2 * pwr, n: 10, a: Math.min(0.65, 0.35 * pwr), wind: 0.4, id: 101 });
  }).puffs((F) => {
    if (F < wordOf(18, "flatbed")) return [];
    const t = towAt(F);
    return steam([t[0] + 2.1, 1.65, t[2]], F, { size: 2.0, n: 8, a: 0.35, wind: 0.6, id: 202 });
  });

  return {
    update: (F: number, night: number, cam: THREE.Camera) => {
      const p = carAt(F);
      heroCar.g.position.set(p[0], p[1], p[2]);
      heroCar.g.rotation.y = carYaw(F) - Math.PI / 2;
      // Rotate wheels proportionally to distance travelled
      const dist = Math.hypot(p[0], p[2]);
      for (const w of heroCar.wheels) w.rotation.z = -dist / 0.34;
      heroCar.hoodPivot.rotation.z = 0.85 * hoodOpen(F);
      const cut = dashCut(F);
      heroCar.dashCover.position.y = cut * 0.45;
      heroCar.dashCover.visible = cut < 0.95;
      heroCar.fanG.rotation.x = F * 0.35 * (0.2 + heaterDial(F));
      heroCar.needle.rotation.x = (tempNeedle(F) - 0.5) * 1.6;
      heroCar.hDial.rotation.x = (heaterDial(F) - 0.5) * 1.8;
      heroCar.aDial.rotation.x = (acDial(F) - 0.5) * 1.8;

      const t = towAt(F);
      tow.position.set(t[0], t[1], t[2]);
      world.update(F, night, cam);
    },
  };
};
