// nine_reindeer · THE FEAR LAYER (kit/sound/fear.ts): low score, the leader's breath, the hero's small background vocals. Frames from layout.ts E.
import type { FearSpec } from "../../kit/sound/fear";
import { E, FRAMES, SENT, wordOf } from "./layout";
export const FEAR: FearSpec = {
  vocals: [{ clip: "gasp", f: E.spotted - 1, db: -2 }, { clip: "pant", f: wordOf(1, "away") + 4, cut: 1.4, db: -4 }, { clip: "gasp", f: E.blue + 8, db: -4 }, { clip: "yell", f: E.shatter + 3, cut: 1.0, db: -2 }, { clip: "gasp", f: E.eight + 8, db: -5 }, { clip: "yell", f: E.fall + 4, cut: 1.1, db: -2 }, { clip: "A_giggle_0", f: wordOf(21, "cream") + 8, db: -4 }],
  creature: [{ kind: "bellow", f: E.run0 + 6, dur: 1.2, db: -23, pan: -0.3 }, { kind: "bellow", f: E.blue + 2, dur: 1.3, db: -22 }, { kind: "bellow", f: E.smell + 24, dur: 1.0, db: -24, pan: -0.3 }, { kind: "bellow", f: E.eight + 4, dur: 1.5, db: -21 }, { kind: "bellow", f: E.ram - 8, dur: 1.3, db: -22 }],
  score: { style: "dark", drone: [[0, 0.45], [E.run0, 0.9], [E.run1, 0.5], [E.blue, 0.9], [E.click[0], 0.7], [E.smell, 1], [E.shatter, 1], [E.santa, 0.9], [E.santa + 12, 0], [E.eight - 8, 0], [E.eight, 1.1], [E.perch, 0.8], [E.hours, 0.4], [E.ram, 1.1], [E.ask, 0.8], [E.salt, 0.1], [SENT[19], 0.15], [E.drop, 0.8], [E.brakes, 0.9], [E.brakes + 6, 0], [FRAMES, 0]],
    tremolo: [E.blue + 6, E.bury], pulses: [{ f0: E.run0, f1: E.run1, bpm: 150 }, { f0: E.out, f1: E.shatter, bpm: 150 }, { f0: E.race, f1: E.perch, bpm: 156 }, { f0: E.ram - 6, f1: E.ask, bpm: 156 }, { f0: E.drop, f1: E.brakes, bpm: 156 }],
    swell: [E.sign, E.brakes], stabs: [[E.spotted, 0.4], [E.blue, 0.5], [E.shatter, 0.5], [E.eight, 0.6], [E.ram, 0.45], [E.fall, 0.4]], resolve: E.dawn },
  level: { score: -23, vocals: -8 },
};
