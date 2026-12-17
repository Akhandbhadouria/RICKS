// croc_swamp · THE DANGER SOUND (kit/sound/fear.ts → audio/fear_mix.py): the croc's voice, the hero's background screams,
// the score. All on the attack beats (attack.ts) and the story clock.
import type { FearSpec } from "../../kit/sound/fear";
import { AB, ATT0, ATT1 } from "./attack";
import { wordOf as W } from "./layout";
export const FEAR: FearSpec = {
  creature: [
    { kind: "hiss", f: W(5, "crocodile") + 4, dur: 0.9, db: -20, pan: 0.4 }, { kind: "bellow", f: W(7, "bumps"), dur: 0.9, db: -14 },
    { kind: "hiss", f: AB.hiss - 2, dur: 1.3, db: -14, pan: 0.3 }, { kind: "bellow", f: AB.burst + 1, dur: 1.2, db: -11 },
    ...[AB.snap1, ...AB.snaps].map((f) => ({ kind: "snap" as const, f, db: -10, pan: 0.15 })),
    { kind: "bellow", f: AB.onDeck + 4, dur: 1.6, db: -14, pan: 0.2 }, { kind: "hiss", f: AB.shove + 3, dur: 1.0, db: -11, pan: 0.2 },
    { kind: "hiss", f: W(18, "crocodile") + 6, dur: 0.8, db: -22, pan: -0.3 },
  ],
  vocals: [{ clip: "gasp", f: AB.notice + 2, db: -1 }, { clip: "scream", f: AB.burst + 3, db: 3 }, { clip: "yell", f: AB.yell - 4, db: 1 }, { clip: "pant", f: AB.calm, db: 3, cut: 2.0 }],
  score: { style: "dark", drone: [[0, 0], [ATT0 - 1, 0], [ATT0, 0.1], [AB.burst, 0.8], [ATT1, 0.8], [ATT1 + 45, 0]], rise: [ATT0, AB.burst], tremolo: [AB.stare, AB.burst],
    pulses: [{ f0: AB.onDeck, f1: AB.slide, bpm: 150 }], stabs: [[AB.burst, 1], [AB.snap1, 0.5], [AB.onDeck, 0.6], [AB.shove, 0.8], [W(5, "crocodile") - 4, 0.35], [W(7, "bumps"), 0.4]] },
};
