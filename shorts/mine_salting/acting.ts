// Mine Salting · THE ACTING: pure functions of frame F (in D = 0.5 m units).
import { local, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, talk, blinkAt, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { SWINDLER, INSPECTOR, ASSAYER, BUYER, FACE_LAUGH, FACE_SMUG, FACE_SHOCK, FACE_NERVOUS } from "./cast";
import { m2D, D_SCALE, BENCH, BAG_AT, sceneCam } from "./layout";
import { WORDS } from "./timing";

export const HAND_R = 0.08 * D_SCALE;
const D2 = (x: number, z: number): [number, number] => [m2D(x), m2D(z)];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const INSPECTOR_WORDS = WORDS.filter((w) => w.s === 3);

type Stance = {
  at: [number, number];
  turn: number;
  weight?: 1 | -1;
  open?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  handR: V3;
  handL: V3;
  handRAt?: V3;
  handLAt?: V3;
  elbowR?: V3;
  elbowL?: V3;
  face: Face;
};

export function stance(o: Stance): Pose3 {
  const g = o.turn;
  const w = o.weight ?? 1;
  const c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w };
  const free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, 0.12, 0.22), heading: g + 0.55 * w, toe: 0.45 };
  const kneeA = dl(g, 0.9 * w, 0, 0.45);
  const kneeB = dl(g, -0.25 * w, 0, 1);
  return {
    hips: c,
    turn: g,
    lean: o.lean,
    bend: o.bend,
    head: o.head,
    footR: w > 0 ? support : free,
    footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB,
    kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR),
    handL: o.handLAt ?? local(c, g, ...o.handL),
    elbowPoleR: o.elbowR,
    elbowPoleL: o.elbowL,
    face: o.face,
  };
}

const speaking = (base: Face, f: number, words: { t: string; f0: number; f1: number }[]): Face => {
  const s = talk(f, words);
  return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base;
};

function camD(f: number): [number, number] {
  const c = sceneCam(f).pos;
  return [m2D(c[0]), m2D(c[2])];
}

// ---------- 1. SWINDLER ----------
const SW_SHACK = D2(-0.52, 0.38);
const SW_NIGHT_FROM = D2(-1.45, 1.15);
const SW_NIGHT_TO = D2(-0.48, 0.42);
const SW_NIGHT_HEADING = towards(SW_NIGHT_FROM, SW_NIGHT_TO);
const SW_NIGHT_STEPS = 5;
const SW_NIGHT_STRIDE = (Math.hypot(SW_NIGHT_TO[0] - SW_NIGHT_FROM[0], SW_NIGHT_TO[1] - SW_NIGHT_FROM[1]) - 0.06) / (SW_NIGHT_STEPS - 1);
const SW_WALK: StepPlan = { f0: 360, origin: SW_NIGHT_FROM, heading: SW_NIGHT_HEADING, L: SW_NIGHT_STRIDE, width: 0.16, steps: SW_NIGHT_STEPS, height: 1.15, drop: 0.12 };
const SW_WALK_END = 360 + Math.ceil(SW_NIGHT_STEPS * 10.6);

const SW_LAB = D2(-0.85, 0.45);

export function swindlerVisible(f: number): boolean {
  return f < 98 || (f >= 353 && f < 740) || f >= 1560;
}

export function swindlerPose(f: number): Pose3 {
  const breath = Math.sin(f * 0.08) * 0.02;
  // Hook (f0..98): leans in holding syringe toward the bag
  if (f < 98) {
    const turn = towards(SW_SHACK, camD(45)) - 0.15;
    const jab = ramp(f, 0, 16);
    const bagTarget: V3 = [m2D(BAG_AT[0] + 0.16), m2D(BAG_AT[1] + 0.28), m2D(BAG_AT[2] + 0.14)];
    const face = { ...FACE_SMUG, blink: blinkAt(f, [32, 80]) };
    return stance({
      at: SW_SHACK,
      turn,
      weight: 1,
      lean: [0.05 * jab, 0.08 * jab + breath],
      head: { turn: 0.12, tilt: -0.05 },
      handR: [0.55, 0.45, 0.2],
      handRAt: mix3(local([SW_SHACK[0], 1.21, SW_SHACK[1]], turn, 0.65, 0.55, 0.35), bagTarget, jab),
      handL: [-0.48, 0.38, 0.12],
      elbowR: dl(turn, 1, -0.2, -0.3),
      elbowL: dl(turn, -1, -0.2, -0.3),
      face,
    });
  }
  // Midnight creep (f353..740)
  if (f < 740) {
    const w = stepWalk(SW_WALK, f);
    const faceTurn = towards(SW_NIGHT_TO, camD(520));
    const turn = mix(SW_NIGHT_HEADING, faceTurn, ramp(f, SW_WALK_END - 4, SW_WALK_END + 10));
    const sw = 0.25 * w.forwardR;
    const inject = ramp(f, 550, 575) * (1 - ramp(f, 600, 628));
    const bagTarget: V3 = [m2D(BAG_AT[0] + 0.16), m2D(BAG_AT[1] + 0.28), m2D(BAG_AT[2] + 0.14)];
    const handR = mix3(local(w.hips, turn, 0.5, 0.32, 0.14 - sw), bagTarget, inject);
    const handL = local(w.hips, turn, -0.48, 0.35, 0.22 + sw);
    const faceBase = faceChange(FACE_NERVOUS, FACE_SMUG, ramp(f, 660, 676));
    const face = { ...faceBase, blink: Math.max(faceBase.blink ?? 0, blinkAt(f, [410, 515, 650])) };
    return {
      hips: w.hips,
      turn,
      lean: [0, 0.08 * w.env + breath],
      footR: w.footR,
      footL: w.footL,
      handR,
      handL,
      elbowPoleR: dl(turn, 1, -0.3, -0.4),
      elbowPoleL: dl(turn, -1, -0.3, -0.4),
      kneePoleR: dl(turn, 0.2, 0, 1),
      kneePoleL: dl(turn, -0.2, 0, 1),
      head: { turn: 0.15, tilt: -0.04 },
      face,
    };
  }
  // Ending payoff (f1560..1723)
  const turn = towards(SW_LAB, camD(1620));
  const grab = ramp(f, 1590, 1625);
  return stance({
    at: SW_LAB,
    turn,
    weight: -1,
    lean: [-0.04, 0.03 + breath],
    head: { turn: -0.1, tilt: 0.04 },
    handR: [0.5 + 0.25 * grab, 0.35 + 0.35 * grab, 0.25],
    handL: [-0.45, 0.4, 0.2],
    elbowR: dl(turn, 1, -0.2, -0.3),
    elbowL: dl(turn, -1, -0.2, -0.3),
    face: { ...FACE_SMUG, blink: blinkAt(f, [1585, 1680]) },
  });
}

// ---------- 2. INSPECTOR ----------
const IN_SHACK = D2(-0.55, 0.45);
const IN_WAGON = D2(-0.65, 1.05);
const IN_LAB = D2(0.05, 0.42);

export function inspectorVisible(f: number): boolean {
  return (f >= 98 && f < 353) || (f >= 740 && f < 893) || f >= 1660;
}

export function inspectorPose(f: number): Pose3 {
  const breath = Math.sin(f * 0.09) * 0.02;
  // Shack afternoon: stamps seal, laughs, boasts (f98..353)
  if (f < 353) {
    const turn = towards(IN_SHACK, camD(220));
    const stamp = Math.sin(Math.PI * ramp(f, 120, 142));
    const laugh = ramp(f, 205, 222) * (1 - ramp(f, 248, 255));
    const boast = f >= 255 && f < 313;
    const faceBase = faceChange(INSPECTOR.face, FACE_LAUGH, laugh);
    const face = speaking({ ...faceBase, blink: Math.max(faceBase.blink ?? 0, blinkAt(f, [160, 290])) }, f, INSPECTOR_WORDS);
    return stance({
      at: IN_SHACK,
      turn,
      weight: 1,
      lean: [0, -0.04 + 0.08 * stamp + breath],
      head: { turn: 0.1, tilt: boast ? 0.08 * Math.sin(f * 0.6) : 0 },
      handR: [0.52, 0.48 - 0.25 * stamp + (boast ? 0.35 : 0), 0.25 + 0.2 * stamp],
      handL: [-0.5, 0.38, 0.15],
      elbowR: dl(turn, 1, -0.2, -0.3),
      elbowL: dl(turn, -1, -0.2, -0.3),
      face,
    });
  }
  // Dawn wagon (f740..893)
  if (f < 893) {
    const turn = towards(IN_WAGON, camD(820));
    const pat = Math.sin(Math.PI * ramp(f, 848, 875));
    return stance({
      at: IN_WAGON,
      turn,
      weight: -1,
      lean: [0, 0.03 + breath],
      head: { turn: 0.15, tilt: 0.02 },
      handR: [0.55, 0.45 + 0.25 * pat, 0.22],
      handL: [-0.48, 0.35, 0.15],
      elbowR: dl(turn, 1, -0.2, -0.3),
      elbowL: dl(turn, -1, -0.2, -0.3),
      face: { ...FACE_SMUG, blink: blinkAt(f, [780, 860]) },
    });
  }
  // Ending loop: hugs the tamper-proof bag (f1660..1723)
  const turn = towards(IN_LAB, camD(1690));
  return stance({
    at: IN_LAB,
    turn,
    weight: 1,
    lean: [0, 0.06 + breath],
    head: { turn: -0.05, tilt: 0.05 },
    handR: [0.42, 0.62, 0.38],
    handL: [-0.42, 0.62, 0.38],
    elbowR: dl(turn, 1, -0.2, -0.3),
    elbowL: dl(turn, -1, -0.2, -0.3),
    face: { ...FACE_SMUG, blink: blinkAt(f, [1695]) },
  });
}

// ---------- 3. ASSAYER ----------
const AS_LAB = D2(-0.48, 0.42);

export function assayerVisible(f: number): boolean {
  return f >= 1375 && f < 1660;
}

export function assayerPose(f: number): Pose3 {
  const breath = Math.sin(f * 0.08) * 0.015;
  const turn = towards(AS_LAB, camD(1460));
  const shock = ramp(f, 1495, 1512);
  const face = faceChange(ASSAYER.face, FACE_SHOCK, shock);
  return stance({
    at: AS_LAB,
    turn,
    weight: 1,
    lean: [0, -0.06 * shock + breath],
    head: { turn: 0.08, tilt: -0.08 * shock },
    handR: [0.48 + 0.2 * shock, 0.55 + 0.45 * shock, 0.25],
    handL: [-0.48, 0.45 + 0.35 * shock, 0.22],
    elbowR: dl(turn, 1, -0.2, -0.3),
    elbowL: dl(turn, -1, -0.2, -0.3),
    face: { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [1410, 1575])) },
  });
}

// ---------- 4. BUYER ----------
const BU_LAB = D2(0.75, 0.45);

export function buyerVisible(f: number): boolean {
  return f >= 1520 && f < 1660;
}

export function buyerPose(f: number): Pose3 {
  const breath = Math.sin(f * 0.09) * 0.02;
  const turn = towards(BU_LAB, camD(1580));
  const dump = ramp(f, 1530, 1565);
  return stance({
    at: BU_LAB,
    turn,
    weight: -1,
    lean: [0, 0.05 * dump + breath],
    head: { turn: -0.15, tilt: 0.04 },
    handR: [0.55, 0.55 + 0.35 * dump, 0.3],
    handL: [-0.55, 0.55 + 0.35 * dump, 0.3],
    elbowR: dl(turn, 1, -0.2, -0.3),
    elbowL: dl(turn, -1, -0.2, -0.3),
    face: { ...FACE_LAUGH, blink: blinkAt(f, [1590]) },
  });
}

export const POSES = [
  { id: "swindler", visible: swindlerVisible, pose: swindlerPose, style: SWINDLER.style },
  { id: "inspector", visible: inspectorVisible, pose: inspectorPose, style: INSPECTOR.style },
  { id: "assayer", visible: assayerVisible, pose: assayerPose, style: ASSAYER.style },
  { id: "buyer", visible: buyerVisible, pose: buyerPose, style: BUYER.style },
];
