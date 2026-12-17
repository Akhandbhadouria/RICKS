// prisoner_escape · THE ACTING: pure frame-driven character poses, expressions, walks, and props.
import { actingKit, beats, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import {
  PRISONER, WARDEN, GUARD, TECH,
  T_NEUTRAL, T_SURPRISED, T_HAPPY, T_SERIOUS, T_CONFUSED, T_ANGRY, T_SLEEP, T_THINKING,
} from "./cast";
import { toonDrop } from "../../kit/character/toon/build_toon";
import {
  PLACES, D_SCALE, SENT, FRAMES, wordOf, camAt,
  GUARD_PATROL, WARDEN_RUSH, WARDEN_BACK,
} from "./layout";
export type { Actor, Prop };

const { D, at, camTurn, towards, stance, walker, actor } = actingKit({ places: PLACES, dScale: D_SCALE, camAt });

// Beats mapped to sentence indices [startSentence, endSentence)
const BEAT_S: Record<string, [number, number]> = {
  hook: [0, 1],
  morning: [1, 2],
  cameras: [2, 3],
  search: [3, 6],
  wardenWatch: [6, 8],
  monitorEmpty: [8, 9],
  wardenRush: [9, 10],
  recordings: [10, 14],
  reveal: [14, 17],
};

const GROUPS = [
  { beats: ["hook", "morning", "cameras", "search"], on: [0, SENT[6] + 15] as [number, number] },
  { beats: ["wardenWatch", "monitorEmpty", "wardenRush"], on: [SENT[6] - 18, SENT[10] + 18] as [number, number] },
  { beats: ["recordings"], on: [SENT[10] - 15, SENT[14] + 15] as [number, number] },
  { beats: ["reveal"], on: [SENT[14] - 15, FRAMES + 5] as [number, number] },
];

export const { beat, liveBeats } = beats([...SENT, FRAMES + 3], BEAT_S, GROUPS);

/** Helper to pose the prisoner genuinely lying down horizontally on the bed, head on pillow, under the blanket */
function sleepingPrisoner(F: number) {
  const breath = Math.sin(F * 0.12) * 0.012;
  const hips = at("cell", -1.25, 0.80 + breath * 0.5, -0.34);
  return actor("prisoner", {
    hips,
    turn: 0.20,
    lean: [0, -1.25], // lying back horizontally along -z onto the mattress & pillow
    nod: 0.90,        // face angled upward/toward camera so closed sleeping eyes read cleanly
    head: { turn: 0.10, tilt: -0.08, dy: 0 },
    face: T_SLEEP,
    handsWorld: true,
    // Hands resting naturally on/near the folded white blanket cuff
    handR: at("cell", -1.00, 1.05 + breath, -0.78),
    handL: at("cell", -1.48, 1.03 + breath, -0.80),
    elbowPoleR: [1, -0.25, 0.2],
    elbowPoleL: [-1, -0.25, 0.2],
    // Legs stretched horizontally toward the foot of the bed (tucked under draped blanket)
    footR: { p: at("cell", -1.12, 0.85, 0.26), heading: 0.15 },
    footL: { p: at("cell", -1.38, 0.85, 0.24), heading: -0.15 },
    kneePoleR: [0.1, 1, 0],
    kneePoleL: [-0.1, 1, 0],
  }, PRISONER.style, D(PLACES.cell[1] + 0.84));
}

export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  const A: Actor[] = [], props: Prop[] = [];
  const active = new Set(liveBeats(F).map((b) => b.id));

  // 1. HOOK (sentence 0): Prisoner standing inside Cell 04, Guard patrolling past outside
  if (active.has("hook") && F < SENT[1] - 4) {
    const pPris = at("cell", -0.2, 0.16, 0.7);
    const esc = wordOf(0, "escaped");
    A.push(actor("prisoner", stance({
      p: pPris, turn: camTurn(F, pPris) * 0.7, f: F,
      face: faceChange(T_NEUTRAL, T_SERIOUS, ramp(F, esc, esc + 12)),
      handR: [0.22, 0.32, 0.22], handL: [-0.22, 0.32, 0.22],
    }), PRISONER.style, pPris[1]));

    // Guard walking past with flashlight
    if (F < GUARD_PATROL.f1) {
      const gPose = walker(F, [D(GUARD_PATROL.from[0]), D(GUARD_PATROL.from[1]), D(GUARD_PATROL.from[2])],
        [D(GUARD_PATROL.to[0]), D(GUARD_PATROL.to[1]), D(GUARD_PATROL.to[2])], GUARD_PATROL.f0, GUARD_PATROL.steps, T_CONFUSED);
      A.push(actor("guard", gPose, GUARD.style, D(PLACES.cell[1])));
      props.push({ kind: "torch", a: [gPose.handR[0] * D_SCALE, (gPose.handR[1] - toonDrop(GUARD.style) + 0.08) * D_SCALE, gPose.handR[2] * D_SCALE] });
    } else {
      const gp = at("cell", 1.1, 0, 2.5);
      const st = stance({ p: gp, turn: towards([gp[0], gp[2]], [pPris[0], pPris[2]]), f: F, face: T_CONFUSED, handR: [0.28, 0.52, 0.25] });
      A.push(actor("guard", st, GUARD.style, gp[1]));
      props.push({ kind: "torch", a: [st.handR[0] * D_SCALE, (st.handR[1] - toonDrop(GUARD.style) + 0.08) * D_SCALE, st.handR[2] * D_SCALE] });
    }
  }

  // 2. MORNING & CAMERAS (sentences 1-2): Prisoner sleeping peacefully in Cell 04; Guard puzzled in Control Room
  if ((active.has("morning") || active.has("cameras")) && F >= SENT[1] - 4 && F < SENT[3] - 4) {
    A.push(sleepingPrisoner(F));
    if (F >= SENT[2] - 12) {
      const gp = at("control", -0.8, 0.16, 1.15);
      const mon = at("control", 0, 1.5, -1.1);
      const emp = wordOf(2, "empty");
      A.push(actor("guard", {
        ...stance({
          p: gp, turn: towards([gp[0], gp[2]], [mon[0], mon[2]]) * 0.65, f: F,
          face: faceChange(T_CONFUSED, T_SURPRISED, ramp(F, emp - 4, emp + 6)),
          handR: [0.32, 0.65, 0.25],
        }),
        fx: F >= emp ? "question" : null,
      }, GUARD.style, gp[1]));
    }
  }

  // 3. SEARCH (sentences 3-5): Guard actively inspecting walls, floor, ceiling, locks; Prisoner calm & unbothered
  if (active.has("search") && F >= SENT[3] - 4 && F < SENT[6] - 4) {
    const pPris = at("cell", -0.5, 0.16, 0.5);
    A.push(actor("prisoner", stance({
      p: pPris, turn: camTurn(F, pPris) * 0.75, f: F,
      face: T_NEUTRAL,
      handR: [0.16, 0.28, 0.2], handL: [-0.16, 0.28, 0.2],
    }), PRISONER.style, pPris[1]));

    const ceilF = wordOf(3, "ceiling"), lockF = wordOf(4, "locks");
    const gx = 0.8 + 0.75 * ramp(F, lockF - 18, lockF + 6);
    const gz = 0.1 + 1.0 * ramp(F, lockF - 18, lockF + 6);
    const gp = at("cell", gx, 0.16, gz);
    const lookUp = ramp(F, ceilF - 8, ceilF + 6) * (1 - ramp(F, SENT[4], SENT[4] + 10));
    const st = stance({
      p: gp, turn: camTurn(F, gp) * 0.5 - 0.3 * lookUp, f: F,
      face: faceChange(T_THINKING, T_CONFUSED, ramp(F, SENT[4], SENT[4] + 15)),
      handR: [0.35, 0.55 + 0.45 * lookUp, 0.3],
      head: { tilt: -0.28 * lookUp, dy: 0 },
    });
    A.push(actor("guard", { ...st, fx: F >= SENT[4] + 8 && F < SENT[5] ? "question" : null }, GUARD.style, gp[1]));
    props.push({ kind: "torch", a: [st.handR[0] * D_SCALE, (st.handR[1] - toonDrop(GUARD.style) + 0.08) * D_SCALE, st.handR[2] * D_SCALE] });
  }

  // 4. WARDEN WATCHES + MIDNIGHT BED + MONITOR EMPTY (sentences 6-8)
  if ((active.has("wardenWatch") || active.has("monitorEmpty")) && F >= SENT[6] - 4 && F < WARDEN_RUSH.f0) {
    // Prisoner climbs into bed on sentence 7
    const bedF = wordOf(7, "bed");
    if (F < bedF) {
      const k = ramp(F, SENT[7] - 4, bedF);
      const pPris = at("cell", -0.4 - 0.85 * k, 0.16 + 0.09 * k, 0.5 - 0.85 * k);
      A.push(actor("prisoner", stance({ p: pPris, turn: -0.5 * k + 0.2, f: F, face: T_NEUTRAL }), PRISONER.style, pPris[1]));
    } else {
      A.push(sleepingPrisoner(F));
    }

    // Warden watching from corridor (s6-7), then at Control Room monitor (s8)
    if (F < SENT[8] - 12) {
      const wp = at("corridor", 0, 0.14, 1.0);
      A.push(actor("warden", stance({
        p: wp, turn: towards([wp[0], wp[2]], [at("cell", 0, 0, 0)[0], at("cell", 0, 0, 0)[2]]) * 0.55, f: F,
        face: T_SERIOUS, handR: [0.22, 0.42, 0.24],
      }), WARDEN.style, wp[1]));
    } else {
      const wp = at("control", -0.55, 0.16, 1.15);
      const mon = at("control", 0, 1.5, -1.1);
      const emp = wordOf(8, "empty");
      A.push(actor("warden", {
        ...stance({
          p: wp, turn: towards([wp[0], wp[2]], [mon[0], mon[2]]) * 0.6, f: F,
          face: faceChange(T_SERIOUS, T_SURPRISED, ramp(F, emp - 4, emp + 5)),
          handR: [0.35, 0.72 * ramp(F, emp, emp + 8), 0.25],
          handL: [-0.35, 0.72 * ramp(F, emp, emp + 8), 0.25],
        }),
        fx: F >= emp ? "pop" : null,
      }, WARDEN.style, wp[1]));
    }
  }

  // 5. WARDEN RUSHES INSIDE CELL 04 (sentence 9)
  if (active.has("wardenRush") && F >= WARDEN_RUSH.f0 && F < SENT[10] - 2) {
    A.push(sleepingPrisoner(F));
    if (F < WARDEN_RUSH.f1) {
      A.push(actor("warden", walker(F,
        [D(WARDEN_RUSH.from[0]), D(WARDEN_RUSH.from[1]), D(WARDEN_RUSH.from[2])],
        [D(WARDEN_RUSH.to[0]), D(WARDEN_RUSH.to[1]), D(WARDEN_RUSH.to[2])],
        WARDEN_RUSH.f0, WARDEN_RUSH.steps, T_SURPRISED), WARDEN.style, D(PLACES.cell[1])));
    } else {
      const wp = at("cell", 1.1, 0.16, 1.4);
      const slp = wordOf(9, "sleeping");
      A.push(actor("warden", {
        ...stance({
          p: wp, turn: towards([wp[0], wp[2]], [at("cell", -1.25, 0, -0.35)[0], at("cell", -1.25, 0, -0.35)[2]]) * 0.75, f: F,
          face: faceChange(T_SURPRISED, T_CONFUSED, ramp(F, slp, slp + 10)),
          handR: [0.35, 0.65, 0.22], handL: [-0.35, 0.65, 0.22],
        }),
        fx: "question",
      }, WARDEN.style, wp[1]));
    }
  }

  // 6. RECORDINGS & REALIZATION (sentences 10-13)
  if (active.has("recordings") && F >= SENT[10] - 2 && F < SENT[14] - 6) {
    A.push(sleepingPrisoner(F));
    const rep = wordOf(11, "repeating"), manip = wordOf(13, "manipulating");
    if (F < WARDEN_BACK.f1 && F >= WARDEN_BACK.f0) {
      A.push(actor("warden", walker(F,
        [D(WARDEN_BACK.from[0]), D(WARDEN_BACK.from[1]), D(WARDEN_BACK.from[2])],
        [D(WARDEN_BACK.to[0]), D(WARDEN_BACK.to[1]), D(WARDEN_BACK.to[2])],
        WARDEN_BACK.f0, WARDEN_BACK.steps, T_CONFUSED), WARDEN.style, D(PLACES.control[1])));
    } else {
      const wp = at("control", -0.3, 0.16, 1.05);
      const mon = at("control", 0, 1.5, -1.1);
      const face = F < rep
        ? T_CONFUSED
        : faceChange(faceChange(T_CONFUSED, T_SURPRISED, ramp(F, rep - 4, rep + 6)), T_ANGRY, ramp(F, manip, manip + 12));
      A.push(actor("warden", {
        ...stance({
          p: wp, turn: F >= SENT[12] ? camTurn(F, wp) * 0.7 : towards([wp[0], wp[2]], [mon[0], mon[2]]) * 0.55, f: F,
          face,
          handR: [0.3, 0.55 + 0.25 * ramp(F, rep, rep + 8), 0.28],
        }),
        gripR: F >= rep ? "point" : "open",
        fx: F >= rep && F < manip ? "pop" : null,
      }, WARDEN.style, wp[1]));
    }
  }

  // 7. PLOT TWIST REVEAL & PAYOFF (sentences 14-16): Technician exposed at Escape Corner, Prisoner innocent in Cell 04
  if (active.has("reveal") && F >= SENT[14] - 6) {
    // Prisoner calm and innocent in Cell 04
    const pPris = at("cell", -0.2, 0.16, 0.6);
    A.push(actor("prisoner", stance({
      p: pPris, turn: camTurn(F, pPris) * 0.75, f: F,
      face: T_NEUTRAL,
      handR: [0.18, 0.3, 0.18], handL: [-0.18, 0.3, 0.18],
    }), PRISONER.style, pPris[1]));

    // Warden pointing accusingly from Control Room
    const wp = at("control", 1.2, 0.16, 1.0);
    const tp = at("escape", -0.4, 0.14, 0.6);
    A.push(actor("warden", {
      ...stance({
        p: wp, turn: towards([wp[0], wp[2]], [tp[0], tp[2]]), f: F,
        face: T_ANGRY, handR: [0.42, 0.78, 0.32],
      }),
      gripR: "point",
    }, WARDEN.style, wp[1]));

    // Security Technician revealed with getaway plans — sly grin turning to caught/shocked on "criminal"!
    const crim = wordOf(16, "real");
    const tFace = faceChange(T_HAPPY, T_SURPRISED, ramp(F, crim - 4, crim + 6));
    const handsUp = ramp(F, crim - 2, crim + 10);
    const tSt = stance({
      p: tp, turn: camTurn(F, tp) * 0.75, f: F,
      face: tFace,
      handR: [0.35, 0.45 + 0.55 * handsUp, 0.25],
      handL: [-0.35, 0.45 + 0.55 * handsUp, 0.25],
    });
    A.push(actor("tech", { ...tSt, fx: F >= crim ? "pop" : null }, TECH.style, tp[1]));
    if (handsUp < 0.5) {
      props.push({ kind: "plans", a: [tSt.handR[0] * D_SCALE, (tSt.handR[1] - toonDrop(TECH.style) + 0.08) * D_SCALE, tSt.handR[2] * D_SCALE] });
    }
  }

  return { actors: A, props };
}
