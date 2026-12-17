// prisoner_escape · THE CAST: 4 distinct v5.3 2.5D characters (cool light porcelain skin #f0e2d8, pill torso, stick limbs).
import { type ToonStyle } from "../../kit/character/toon/build_toon";
import {
  T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS, T_CONFUSED, T_ANGRY, T_THINKING,
} from "../../kit/character/toon/faces";
import type { Face } from "../../kit/character/skeleton";

export { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD, T_SERIOUS, T_CONFUSED, T_ANGRY, T_THINKING };
/** Peaceful sleeping expression (closed line eyes, gentle neutral mouth) */
export const T_SLEEP: Face = { eyes: "line", mouth: "dsmile", mouthScale: 0.7, brows: { ang: 0.08, height: 0.005 } };

export type ToonMember = { style: ToonStyle; face: Face };

/** The Prisoner: bald, orange pinstriped pill jumpsuit ("04"), cool light skin */
export const PRISONER: ToonMember = {
  style: {
    outfit: "prisoner", hair: "bald", mustache: "none", hat: "none", glasses: false, seed: 11,
  },
  face: T_NEUTRAL,
};

/** The Prison Warden: receding grey hair, thick walrus mustache, khaki warden uniform */
export const WARDEN: ToonMember = {
  style: {
    outfit: "warden", hair: "receding", hairColor: "#7c818a", mustache: "thick", hat: "none", glasses: false, seed: 23,
  },
  face: T_SERIOUS,
};

/** The Prison Guard: officer cap, handlebar mustache, navy guard uniform with diagonal sash */
export const GUARD: ToonMember = {
  style: {
    outfit: "guard", hair: "spiky", hairColor: "#3e271a", mustache: "handlebar", hat: "officer", glasses: false, seed: 37,
  },
  face: T_SERIOUS,
};

/** The Security Technician (the real culprit): swoop hair, glasses, pencil mustache, hi-vis tech uniform */
export const TECH: ToonMember = {
  style: {
    outfit: "tech", hair: "swoop", hairColor: "#241f29", mustache: "pencil", hat: "none", glasses: true, seed: 49,
  },
  face: T_SERIOUS,
};
