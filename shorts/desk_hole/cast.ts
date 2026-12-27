// desk_hole · THE CAST
// 01 Lead: recurring Spider Bed human lead (channelLead / vector artwork)
// 02-06 Supporting humans: each has a distinct outfit, hairstyle AND skin tone
// 07 Science Skeleton: classroom prop/decoy (bare + dressed in teacher's sweater & glasses)
import * as THREE from "three";
import { type ToonStyle } from "../../kit/character/toon/build_toon";
import {
  T_NEUTRAL,
  T_SURPRISED,
  T_HAPPY,
  T_ANGRY,
  T_SERIOUS,
  T_CONFUSED,
  T_EXCITED,
  T_LOOK_UP,
  T_SAD,
} from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";

export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_ANGRY, T_SERIOUS, T_CONFUSED, T_EXCITED, T_LOOK_UP, T_SAD };

/** Emotion-sound voices: "A" male, "F" female, null = silent */
export const VOICES: Record<string, "A" | "F" | null> = {
  student: "A",
  teacher: "F",
  principal: "A",
  maya: "F",
  leo: "A",
  sam: "A",
};

export type ToonMember = {
  id: string;
  label: string;
  role: string;
  traits: string;
  style: ToonStyle;
  face: Face;
};

/** 02 Math Teacher: teal knit sweater w/ yellow band + dark slate skirt + glasses, auburn bun, warm tan skin */
export const TEACHER: ToonMember = {
  id: "teacher",
  label: "02  Math Teacher",
  role: "Antagonist",
  traits: "Teal sweater + slate skirt + glasses · Auburn bun · Warm tan skin",
  style: {
    look: "ric",
    seed: 12,
    skinColor: "#E0AE86",
    hair: "bun",
    hairColor: "#8E3B2E",
    outfit: "sweater",
    skirt: "#2C3042",
    skirtLen: 0.44,
    skirtFlare: 0.14,
    glasses: true,
    lashes: true,
    shoe: "dress",
    hat: null,
  },
  face: T_SERIOUS,
};

/** 03 Principal: pinstriped charcoal suit + white shirt & red tie, receding grey hair + thick mustache, deep brown skin */
export const PRINCIPAL: ToonMember = {
  id: "principal",
  label: "03  Principal",
  role: "Authority",
  traits: "Charcoal pinstripe suit + red tie · Receding grey hair + thick mustache · Deep brown skin",
  style: {
    look: "ric",
    seed: 23,
    skinColor: "#7D5037",
    hair: "receding",
    hairColor: "#7A7E88",
    mustache: "thick",
    outfit: "tycoon",
    shoe: "dress",
    hat: null,
    glasses: false,
    width: 1.08,
  },
  face: T_CONFUSED,
};

/** 04 Classmate A (Maya): lavender dress, jet-black pigtails, warm medium brown skin */
export const MAYA: ToonMember = {
  id: "maya",
  label: "04  Classmate A (Maya)",
  role: "Student",
  traits: "Lavender dress · Jet-black pigtails · Medium brown skin",
  style: {
    look: "ric",
    seed: 34,
    skinColor: "#B27A52",
    hair: "pigtails",
    hairColor: "#1B1A22",
    outfit: "dress",
    dressColor: "#8E5EC2",
    lashes: true,
    shoe: "dress",
    hat: null,
    glasses: false,
  },
  face: T_SURPRISED,
};

/** 05 Classmate B (Leo): orange pinstriped shirt + navy trousers, golden-blonde curly hair, warm peach skin */
export const LEO: ToonMember = {
  id: "leo",
  label: "05  Classmate B (Leo)",
  role: "Student",
  traits: "Orange pinstripe shirt + navy pants · Golden-blonde curls · Warm peach skin",
  style: {
    look: "ric",
    seed: 45,
    skinColor: "#F2C59F",
    hair: "curly",
    hairColor: "#D8A648",
    outfit: "pinshirt",
    shoe: "sneaker",
    hat: null,
    glasses: false,
  },
  face: T_SURPRISED,
};

/** 06 Classmate C (Sam): crimson hoodie + charcoal pants, espresso bob, light olive skin */
export const SAM: ToonMember = {
  id: "sam",
  label: "06  Classmate C (Sam)",
  role: "Student",
  traits: "Crimson hoodie + dark grey pants · Espresso bob · Light olive skin",
  style: {
    look: "ric",
    seed: 56,
    skinColor: "#DFC39D",
    hair: "bob",
    hairColor: "#3A2820",
    outfit: "hoodie",
    shoe: "redSneaker",
    hat: null,
    glasses: false,
  },
  face: T_SURPRISED,
};

export const SUPPORTING_CAST: ToonMember[] = [TEACHER, PRINCIPAL, MAYA, LEO, SAM];

/** Extra screaming face for the teacher when trapped under the floor tile */
export const F_SCREAM: Face = {
  eyes: "O",
  lid: 0,
  pupil: 0.52,
  mouth: "dopen",
  mouthOpen: 1.5,
  mouthScale: 1.35,
  brows: { ang: -0.45, height: 0.035 },
};

/**
 * 07 Science Skeleton: classroom anatomy model on a wheeled chrome stand.
 * Built in world-metre scale (~1.68 m tall) so it stands cleanly beside the teacher's desk.
 * When `dressed = true`, wears the teacher's teal knit sweater (with yellow band) and round glasses.
 */
export function buildScienceSkeleton(dressed = false): THREE.Group {
  const root = new THREE.Group();
  root.name = dressed ? "ScienceSkeletonDressed" : "ScienceSkeleton";

  const boneMat = new THREE.MeshStandardMaterial({ color: "#EFE8D6", roughness: 0.58, metalness: 0.02 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#1A181C", roughness: 0.7, metalness: 0.05 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: "#A9B2BC", roughness: 0.28, metalness: 0.72 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#26282E", roughness: 0.8 });

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number], rot?: [number, number, number], scl?: [number, number, number]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    if (scl) m.scale.set(...scl);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  // Rolling 5-leg chrome base + central rod
  const hub = add(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 12), chromeMat, [0, 0.07, -0.06]);
  void hub;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), chromeMat, [Math.sin(a) * 0.14, 0.06, -0.06 + Math.cos(a) * 0.14], [Math.PI / 2, 0, -a]);
    add(new THREE.CylinderGeometry(0.026, 0.026, 0.022, 10), wheelMat, [Math.sin(a) * 0.27, 0.026, -0.06 + Math.cos(a) * 0.27], [0, 0, Math.PI / 2]);
  }
  add(new THREE.CylinderGeometry(0.015, 0.015, 1.05, 10), chromeMat, [0, 0.58, -0.06]);

  // Spine vertebrae
  for (let i = 0; i < 11; i++) {
    add(new THREE.CylinderGeometry(0.028, 0.032, 0.042, 10), boneMat, [0, 0.78 + i * 0.056, -0.02]);
  }

  // Pelvis
  add(new THREE.BoxGeometry(0.26, 0.11, 0.13), boneMat, [0, 0.78, 0]);
  for (const s of [-1, 1]) {
    add(new THREE.SphereGeometry(0.072, 12, 10), boneMat, [s * 0.11, 0.8, 0.01], undefined, [0.9, 0.85, 0.7]);
  }

  // Ribcage (unless covered by sweater, still visible at collar/hem)
  for (let i = 0; i < 5; i++) {
    const r = 0.145 - Math.abs(i - 2) * 0.012;
    add(new THREE.TorusGeometry(r, 0.014, 8, 18, Math.PI * 1.65), boneMat, [0, 1.03 + i * 0.058, 0.01], [Math.PI / 2, 0, Math.PI * 0.675]);
  }
  // Sternum & clavicles
  add(new THREE.BoxGeometry(0.035, 0.26, 0.02), boneMat, [0, 1.15, 0.145]);
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 8), boneMat, [0, 1.32, 0.05], [0, 0, Math.PI / 2]);

  // Legs (femur, knee, tibia, foot)
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.02, 0.018, 0.36, 8), boneMat, [s * 0.095, 0.57, 0.01], [0, 0, s * 0.04]);
    add(new THREE.SphereGeometry(0.032, 10, 8), boneMat, [s * 0.09, 0.38, 0.02]);
    add(new THREE.CylinderGeometry(0.017, 0.015, 0.32, 8), boneMat, [s * 0.09, 0.22, 0.01]);
    add(new THREE.BoxGeometry(0.07, 0.03, 0.14), boneMat, [s * 0.09, 0.06, 0.05]);
  }

  // Arms (humerus, elbow, radius/ulna, bony hand)
  for (const s of [-1, 1]) {
    const angle = dressed ? s * 0.14 : s * 0.18;
    add(new THREE.SphereGeometry(0.034, 10, 8), boneMat, [s * 0.19, 1.31, 0]);
    add(new THREE.CylinderGeometry(0.016, 0.014, 0.28, 8), boneMat, [s * 0.21, 1.16, 0], [0, 0, angle]);
    add(new THREE.SphereGeometry(0.026, 10, 8), boneMat, [s * 0.23, 1.01, 0.01]);
    add(new THREE.CylinderGeometry(0.014, 0.012, 0.25, 8), boneMat, [s * 0.24, 0.88, 0.03], [-0.12, 0, s * 0.05]);
    add(new THREE.BoxGeometry(0.055, 0.075, 0.025), boneMat, [s * 0.25, 0.74, 0.05]);
  }

  // Skull (cranium, jaw, dark eye sockets, nose cavity, teeth)
  const skull = new THREE.Group();
  skull.position.set(0, 1.54, 0.02);
  root.add(skull);
  const sAdd = (geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number], scl?: [number, number, number]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    if (scl) m.scale.set(...scl);
    m.castShadow = true;
    skull.add(m);
    return m;
  };
  sAdd(new THREE.SphereGeometry(0.155, 20, 16), boneMat, [0, 0.03, 0], [0.95, 1.05, 1.02]);
  sAdd(new THREE.BoxGeometry(0.14, 0.095, 0.13), boneMat, [0, -0.095, 0.055]);
  for (const s of [-1, 1]) {
    sAdd(new THREE.SphereGeometry(0.042, 12, 10), darkMat, [s * 0.055, 0.015, 0.135], [1.0, 1.1, 0.55]);
  }
  sAdd(new THREE.ConeGeometry(0.022, 0.045, 4), darkMat, [0, -0.035, 0.148]);
  for (let i = -2; i <= 2; i++) {
    sAdd(new THREE.BoxGeometry(0.008, 0.042, 0.015), darkMat, [i * 0.022, -0.105, 0.12]);
  }

  // Dressed state: Teacher's teal sweater + yellow chest band + round glasses!
  if (dressed) {
    const tealMat = new THREE.MeshStandardMaterial({ color: "#2F9A98", roughness: 0.82 });
    const bandMat = new THREE.MeshStandardMaterial({ color: "#F1C232", roughness: 0.8 });
    const rimMat = new THREE.MeshStandardMaterial({ color: "#2B2420", roughness: 0.35, metalness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({ color: "#DDEEFF", roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.45 });

    // Sweater torso & yellow band
    add(new THREE.CylinderGeometry(0.175, 0.195, 0.52, 20), tealMat, [0, 1.11, 0.01], undefined, [1.05, 1, 0.85]);
    add(new THREE.CylinderGeometry(0.184, 0.188, 0.095, 20), bandMat, [0, 1.09, 0.01], undefined, [1.06, 1, 0.86]);
    // Sweater collar
    add(new THREE.TorusGeometry(0.11, 0.032, 10, 20), tealMat, [0, 1.36, 0.01], [Math.PI / 2, 0, 0]);
    // Sweater sleeves draped over bony arms
    for (const s of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.055, 0.046, 0.42, 12), tealMat, [s * 0.215, 1.12, 0.01], [0, 0, s * 0.12]);
    }
    // Teacher's round glasses perched on the skull!
    for (const s of [-1, 1]) {
      sAdd(new THREE.TorusGeometry(0.056, 0.009, 8, 20), rimMat, [s * 0.062, 0.018, 0.158]);
      sAdd(new THREE.CircleGeometry(0.052, 18), glassMat, [s * 0.062, 0.018, 0.157]);
    }
    sAdd(new THREE.BoxGeometry(0.032, 0.01, 0.01), rimMat, [0, 0.022, 0.16]);
  }

  return root;
}
