// dracula_castle · THE DANGER SOUND (kit/sound/fear.ts → audio/fear_mix.py): the hero's background gasps and screams, a gothic
// organ that thickens night by night, a stab on every scare, a swell to the drop, a warm chord at sunrise.
import type { FearSpec } from "../../kit/sound/fear";
import { wordOf as W, SENT, DROP, SPLASH } from "./layout";
const sunrise = W(18, "sunrise");
export const FEAR: FearSpec = {
  creature: [],
  vocals: [{ clip: "gasp", f: W(3, "freeze") - 2, db: 1 }, { clip: "scream", f: W(10, "open") + 2, db: 2, cut: 1.0 }, { clip: "gasp", f: W(12, "climbs") + 4, db: 0 },
    { clip: "scream", f: DROP + 2, db: 4 }, { clip: "pant", f: SPLASH + 30, db: 1, cut: 2.2 }],
  score: { style: "gothic", drone: [[0, 0.6], [SENT[2], 0.6], [SENT[3], 0.9], [SENT[8], 0.9], [SENT[9], 0.35], [W(12, "night"), 1.0], [sunrise - 30, 1.2], [sunrise + 30, 0]],
    swell: [W(12, "climbs"), DROP], resolve: sunrise,
    stabs: [[W(3, "freeze"), 0.8], [W(4, "lizard"), 0.6], [W(6, "smiles"), 0.5], [W(10, "open"), 1.0], [W(12, "climbs"), 0.7], [DROP, 0.9], [W(16, "edge"), 0.6]] },
};
