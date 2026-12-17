// Ready realistic vehicles (Sculta models in kit/real/models, 1940s, original designs), facing +z, base on y = 0.
//   import { realVehicle } from "../../kit/real/vehicles";  root.add(realVehicle("tank"));
// tank 7 × 2.7 m (turret top 2.4 m) · dozer 4.2 × 2.8 m (deck 0.98 m) · truck 7.2 × 2.8 m with three loudspeaker horns (cab at +z)
// added for rickenbacker (2026-12-16): b17 heavy bomber 22.6 × 31.6 m (gear down; hide part "gear_steel"/"rubber" in flight) ·
// kingfisher Navy floatplane 10.3 × 10.9 m (waterline y = 0) · ptboat 24 × 6.3 m (waterline y = 0, lamp glows) · spad WWI biplane
// 6.3 × 8.1 m · dc3 airliner 19.7 × 29 m · racer 1916 race car 4.2 m. Aircraft and boats: nose / bow at +z after the turn.
import TANK from "./models/tank.json";
import DOZER from "./models/dozer.json";
import TRUCK from "./models/truck.json";
import B17 from "./models/b17.json";
import KINGFISHER from "./models/kingfisher.json";
import PTBOAT from "./models/ptboat.json";
import SPAD from "./models/spad.json";
import DC3 from "./models/dc3.json";
import RACER from "./models/racer.json";
import { realModel, type RealPart } from "./real3d";

const MODELS = { tank: TANK as RealPart[], dozer: DOZER as RealPart[], truck: TRUCK as RealPart[], b17: B17 as RealPart[], kingfisher: KINGFISHER as RealPart[],
  ptboat: PTBOAT as RealPart[], spad: SPAD as RealPart[], dc3: DC3 as RealPart[], racer: RACER as RealPart[] };
export const realVehicle = (kind: keyof typeof MODELS) => realModel(MODELS[kind], { turn: kind === "truck" ? 0 : -Math.PI / 2 });
