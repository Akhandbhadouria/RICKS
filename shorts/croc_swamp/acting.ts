// croc_swamp · THE ACTING: one hero ("you"), a PURE function of the frame. Each sentence has a mark (the bank, platform 1,
// platform 2, the raft) and one complete action on its words; faces change on the words that cause them (anger flushes red,
// per the natural-acting rule), breathing and blinks always run. Between marks the hero moves while the camera is in flight.
import { actingKit, beats, type Actor, type Prop } from "../../kit/film/acting";
import { faceChange, ramp } from "../../kit/character/motion";
import type { Face } from "../../kit/character/skeleton";
import type { ToonPose } from "../../kit/character/toon/build_toon";
import { toonDrop } from "../../kit/character/toon/build_toon";
import { HERO } from "./cast";
import { T_NEUTRAL, T_SURPRISED, T_HAPPY, T_LOOK_UP, T_SAD } from "./cast";
import { T_ANGRY, T_CONFUSED, T_EXCITED, T_THINKING, T_SERIOUS } from "../../kit/character/toon/faces";
import { D_SCALE, SENT, FRAMES, camAt, BANK, ON_P1, ON_P2, SLAB, BIRD, heroOnRaft, raftAt, crocAt, wordOf, type V3 } from "./layout";
export type { Actor, Prop };
const { D, camTurn, towards, stance, actor } = actingKit({ places: { swamp: [0, 0, 0] }, dScale: D_SCALE, camAt });
const W = wordOf, HS = HERO.style;
const fc = (a: Face, b: Face, k: number) => faceChange(a, b, Math.min(1, Math.max(0, k)));
const red = (f: Face, k: number): Face => ({ ...f, flush: k });
const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * 0.35, a[2] + (b[2] - a[2]) * k];
const DP = (m: V3): V3 => [D(m[0]), D(m[1]), D(m[2])];
/** heading toward a world point (metres) from a mark */
const look = (from: V3, to: V3) => towards([from[0], from[2]], [to[0], to[2]]);

// the beats: when the hero is on stage (the camera's aerials leave him tiny or out of frame, declared in checks.ts)
const BEAT_S: Record<string, [number, number]> = { bank: [0, 2], p1: [2, 3], p2: [3, 6], raft: [6, 8], up: [8, 9], cage: [9, 10], p2b: [10, 16], ride: [16, 20] };
const GROUPS = Object.keys(BEAT_S).map((k) => ({ beats: [k], on: [Math.max(0, SENT[BEAT_S[k][0]] - 2), (BEAT_S[k][1] < SENT.length ? SENT[BEAT_S[k][1]] : FRAMES) + 2] as [number, number] }));
export const { beat, liveBeats } = beats([...SENT, FRAMES + 3], BEAT_S, GROUPS);

type Out = { pose: ToonPose; at: V3; prop?: Prop };
const hold = (st: ReturnType<typeof stance>, extra: Partial<ToonPose> = {}): ToonPose => ({ ...st, ...extra });

function hero(id: string, F: number): Out {
  switch (id) {
    // 0-1: on the mud bank; looks round the swamp, spots the croc's eyes, then watches the water climb
    case "bank": { const m = BANK, p = DP(m), cr = W(0, "crocodiles"), tide = W(1, "tide"), sev = W(1, "seven");
      const turn = camTurn(F, p) * 0.7 + (1 - 0.7) * 0 + 0.9 * ramp(F, cr - 8, cr + 4) * (1 - ramp(F, W(0, "worst") - 4, W(0, "worst") + 8)) * (look(m, [10.5, 0, 7]) - camTurn(F, p) * 0.7);
      let face = fc(T_SERIOUS, T_SURPRISED, ramp(F, cr - 4, cr + 3)); face = fc(face, T_SERIOUS, ramp(F, W(0, "worst") - 3, W(0, "worst") + 5));
      face = fc(face, T_LOOK_UP, ramp(F, sev - 6, sev + 4));
      const st = stance({ p, turn, f: F, face, head: { tilt: -0.25 * ramp(F, tide - 4, tide + 6) * (1 - ramp(F, sev - 4, sev + 6)) + 0.2 * ramp(F, sev - 4, sev + 6), dy: 0 },
        handR: [0.42, 0.3 + 0.4 * ramp(F, cr - 4, cr + 4) * (1 - ramp(F, W(0, "worst"), W(0, "worst") + 10)), 0.25], handL: [-0.45, 0.32, 0.15], crouch: 0.06 * ramp(F, cr - 4, cr + 4) });
      return { pose: hold(st), at: m }; }
    // 2: kneels on the new platform lashing sticks; by midnight the water is at his feet: he jumps up, shocked
    case "p1": { const m = ON_P1, p = DP(m), mid = W(2, "midnight"), feet = W(2, "feet"), work = 1 - ramp(F, mid - 6, mid + 4), hit = Math.sin(F * 0.55);
      let face = fc(T_SERIOUS, T_SURPRISED, ramp(F, feet - 6, feet + 2));
      const st = stance({ p, turn: camTurn(F, p) * 0.5 + 0.6, f: F, face, crouch: 0.42 * work, head: { tilt: -0.35 * work - 0.3 * ramp(F, feet - 4, feet + 4), dy: 0 },
        handR: [0.32, 0.05 + work * (0.14 + 0.12 * hit), 0.42], handL: [-0.3, 0.05 + work * 0.1, 0.42 + 0.03 * hit] });
      face = st.face as Face; return { pose: hold(st, { gripR: work > 0.5 ? "fist" : "open" }), at: m }; }
    // 3-5: platform 2. Swats the mosquito cloud (red with anger), kneels to light the fire, stands in the clear smoke, looks down at the croc
    case "p2": { const m = ON_P2, p = DP(m), mq = W(3, "mosquitoes"), lt = W(4, "light"), sk = W(4, "smoke"), cr = W(5, "crocodile");
      const swat = ramp(F, mq - 10, mq) * (1 - ramp(F, lt - 12, lt - 2)), kneel = ramp(F, lt - 6, lt + 6) * (1 - ramp(F, sk - 4, sk + 8)), sx = Math.sin(F * 0.7), sy = Math.cos(F * 0.9);
      let face = fc(T_NEUTRAL, red(T_ANGRY, 0.65), swat); face = fc(face, T_SERIOUS, kneel); face = fc(face, T_HAPPY, ramp(F, sk + 4, sk + 12)); face = fc(face, T_SURPRISED, ramp(F, cr - 4, cr + 4));
      const toSlab = look(m, SLAB), toCroc = look(m, crocAt(F).p), base = camTurn(F, p) * 0.6;
      const turn = base + (toSlab - base) * kneel * 0.8 + (toCroc - base) * ramp(F, cr - 6, cr + 4) * 0.6;
      const st = stance({ p, turn, f: F, face, crouch: 0.4 * kneel, head: { tilt: -0.45 * ramp(F, cr - 6, cr + 4) - 0.2 * kneel, dy: 0 },
        handR: [0.35 + 0.25 * swat * sx, 0.3 + swat * (0.75 + 0.2 * sy) + kneel * -0.1, 0.2 + 0.25 * kneel], handL: [-0.35 - 0.25 * swat * sy, 0.3 + swat * (0.7 + 0.2 * sx), 0.2 + 0.25 * kneel] });
      return { pose: hold(st, { gripR: "open", gripL: "open", fx: swat > 0.5 && F % 40 < 20 ? "pop" : null }), at: m }; }
    // 6-7: on the raft: kneels to lash the logs, stands and shoves off; the bump throws his arms up, he scrambles back up the roots
    case "raft": { const lash = W(6, "lash"), push = W(6, "push"), bump = W(7, "bumps"), back = W(7, "scramble"), r = heroOnRaft(F);
      const climb = sm((F - back + 4) / 22), m = lerp3(r, ON_P1, climb), p = DP(m);
      const kneel = ramp(F, lash - 6, lash + 4) * (1 - ramp(F, push - 8, push)), jolt = ramp(F, bump - 2, bump + 3) * (1 - ramp(F, bump + 18, bump + 30));
      let face = fc(T_SERIOUS, T_EXCITED, ramp(F, push - 4, push + 6)); face = fc(face, T_SURPRISED, ramp(F, bump - 2, bump + 2));
      const turn = climb > 0.05 ? look(m, ON_P1) : camTurn(F, p) * 0.5 + raftAt(F).yaw * 0.5;
      const st = stance({ p, turn, f: F, face, crouch: 0.4 * kneel + 0.15 * jolt, lean: [0, 0.15 * ramp(F, push, push + 10) * (1 - ramp(F, bump - 4, bump))],
        handR: [0.3, 0.1 + 0.9 * jolt + 0.5 * climb, 0.35 + 0.15 * ramp(F, push, push + 12)], handL: [-0.3, 0.1 + 0.85 * jolt + 0.5 * climb, 0.35 + 0.15 * ramp(F, push, push + 12)] });
      return { pose: hold(st, { gripR: "open", gripL: "open", fx: jolt > 0.6 && F < bump + 14 ? "pop" : null }), at: m }; }
    // 8: back on platform 1, glares up at the laughing kookaburra
    case "up": { const m = ON_P1, p = DP(m), l = W(8, "laughs");
      const st = stance({ p, turn: look(m, BIRD) * 0.5 + camTurn(F, p) * 0.5, f: F, face: fc(T_LOOK_UP, red(T_ANGRY, 0.5), ramp(F, l - 2, l + 8)), head: { tilt: 0.45, dy: 0 },
        handR: [0.45, 0.35, 0.1], handL: [-0.12, 0.55 * ramp(F, l, l + 8), 0.35] });
      return { pose: hold(st, { gripL: "fist" }), at: m }; }
    // 9: on the moored raft: fits the cage poles, then strains at the paddle (red in the face); nothing moves
    case "cage": { const m = heroOnRaft(F), p = DP(m), hv = W(9, "heavy"), strain = ramp(F, W(9, "but") - 4, W(9, "but") + 6), pull = Math.sin(F * 0.3);
      const face = fc(T_SERIOUS, red(T_ANGRY, 0.8), strain);
      const st = stance({ p, turn: camTurn(F, p) * 0.6, f: F, face, crouch: 0.12 * strain, lean: [0, -0.12 * strain * (0.6 + 0.4 * pull)],
        handR: [0.25, 0.25 + 0.35 * (1 - strain), 0.4], handL: [-0.2, 0.05, 0.45] });
      const pr: Prop | undefined = strain > 0.05 ? { kind: "shovel", a: [st.handR[0] * D_SCALE, (st.handR[1] - toonDrop()) * D_SCALE, st.handR[2] * D_SCALE], b: [m[0] + 0.8, m[1] - 0.6, m[2] + 1.2] } : undefined;
      void hv; return { pose: hold(st, { gripR: "fist", gripL: "fist" }), at: m, prop: pr }; }
    // 10-15: platform 2. Looks out over the maze, lost (face to camera); the night: backs off from the lunge, shoves the burning slab, sighs
    case "p2b": { const m = ON_P2, p = DP(m), out = W(11, "out"), cr = W(12, "crocodile"), lg = W(12, "lunges"), sh = W(13, "shove"), sk = W(13, "sinks"), wl = W(14, "Well");
      let face = fc(T_CONFUSED, T_SAD, ramp(F, out - 6, out + 4)); face = fc(face, T_SURPRISED, ramp(F, cr - 4, cr + 4)); face = fc(face, red(T_ANGRY, 0.7), ramp(F, sh - 6, sh + 2));
      face = fc(face, T_THINKING, ramp(F, wl - 4, wl + 8));
      const shove = ramp(F, sh - 4, sh + 3) * (1 - ramp(F, sh + 16, sh + 28)), back = ramp(F, lg - 2, lg + 6) * (1 - ramp(F, sh - 8, sh - 2)), cp = crocAt(F).p;
      const turn = F < cr - 6 ? camTurn(F, p) * 0.7 : look(m, cp) * 0.8 + camTurn(F, p) * 0.2;
      const st = stance({ p, turn, f: F, face, crouch: 0.2 * shove, lean: [0, -0.2 * back + 0.25 * shove], head: { tilt: -0.3 * ramp(F, cr - 4, cr + 4) * (1 - ramp(F, wl, wl + 10)), dy: 0 },
        handR: [0.25, 0.25 + 0.35 * back, 0.3 + 0.45 * shove], handL: [-0.25, 0.25 + 0.35 * back, 0.3 + 0.45 * shove] });
      return { pose: hold(st, { gripR: "open", gripL: "open", fx: back > 0.5 ? "pop" : null }), at: m }; }
    // 16-19: dawn: climbs from the roots into the cage, holds the paddle, then lays it down; rides out holding the rail, looks back, beams
    default: { const dn = W(16, "climb"), stop = W(16, "stop"), r = heroOnRaft(F), climb = sm((F - dn + 6) / 20), m = lerp3(ON_P1, r, climb), p = DP(m), bh = W(18, "Behind"), sun = W(19, "sunrise");
      let face = fc(T_SERIOUS, T_THINKING, ramp(F, stop - 6, stop + 4)); face = fc(face, T_EXCITED, ramp(F, W(17, "faster") - 6, W(17, "faster") + 4));
      face = fc(face, T_HAPPY, ramp(F, bh + 10, bh + 24)); face = fc(face, T_HAPPY, ramp(F, sun - 4, sun + 6));
      const yaw = raftAt(F).yaw, lookBack = ramp(F, bh - 6, bh + 6) * (1 - ramp(F, sun - 10, sun + 4));
      const turn = climb < 0.98 ? look(m, r) : yaw * (1 - lookBack) + (yaw + Math.PI * 0.85) * lookBack;
      const paddle = 1 - ramp(F, stop - 2, stop + 12), cheer = ramp(F, W(19, "side") - 14, W(19, "side") - 2);
      const st = stance({ p, turn, f: F, face, crouch: 0.15 * paddle, handR: [0.4, 0.3 + 0.15 * paddle + 0.9 * cheer, 0.3], handL: [-0.4, 0.45 + 0.9 * cheer, 0.25] });
      const pr: Prop | undefined = paddle > 0.02 && climb > 0.9 ? { kind: "shovel", a: [st.handR[0] * D_SCALE, (st.handR[1] - toonDrop()) * D_SCALE, st.handR[2] * D_SCALE], b: [r[0] + 0.7, r[1] - 0.5 * paddle, r[2] + 1.0] } : undefined;
      return { pose: hold(st, { gripR: paddle > 0.1 ? "fist" : "open", gripL: "fist" }), at: m, prop: pr }; }
  }
}

import { attackHero, inAttack } from "./attack";
export function castAt(F: number): { actors: Actor[]; props: Prop[] } {
  // the night attack (attack.ts): fear acting from points (thrown down, crab-crawl, the shove), sweating
  if (inAttack(F)) return { actors: [actor("you", attackHero(F), { ...HS, sweat: true }, D(5.2))], props: [] };
  const live = liveBeats(F); const s = live[live.length - 1]; if (!s) return { actors: [], props: [] };
  const o = hero(s.id, F);
  return { actors: [actor("you", o.pose, HS, D(o.at[1]))], props: o.prop ? [o.prop] : [] };
}
void T_LOOK_UP;
