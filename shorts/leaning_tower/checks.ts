// leaning_tower · CHECKS WITHOUT RENDERING: the film checks (0 cuts, speed, framing, openings) and the story checks
// (references/storytelling.md: hook, stakes, turns, head fake, answer, payoff, a camera key on every beat, secrets hidden).
//   npx tsx shorts/leaning_tower/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt } from "./acting";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  allowEmpty: [
    [wordOf(1, "see") - 10, wordOf(2, "stone") + 10],   // the tower itself is the subject: the side view and the dive from its top
    [wordOf(3, "engineer") + 10, wordOf(4, "lead") - 8], // the flight from the square to the north lawn
    [wordOf(4, "seesaw") - 20, wordOf(4, "seesaw") + 30], // the lean easing back, seen whole
    [wordOf(6, "freeze") - 20, wordOf(6, "instead") + 10], // the frost and the cables
    [wordOf(7, "tips") - 20, wordOf(7, "tips") + 25],     // the lurch, low on the south side
    [wordOf(12, "see") - 10, wordOf(15, "centuries") + 20], // the cutaway, the side view, the crane
  ], openings: [] });
console.log(r.lines.join("\n"));
const st = storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT });
console.log(st.lines.join("\n"));
process.exitCode = r.pass && st.pass ? 0 : 1;
