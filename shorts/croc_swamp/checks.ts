// croc_swamp · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/croc_swamp/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE, STORY, SECRETS, WITHHELD, WORDS } from "./layout";
import { castAt } from "./acting";
import "./attack";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: [...SWEEPS, { f0: SENT[12] - 16, f1: SENT[14] + 2 }], castAt, dScale: D_SCALE,
  // intended empty frames: the tide climbing the trunk (1), the croc waiting (5), the bird (8), the maze from above (10),
  // the croc's lunge and sinking (12-13), the drained swamp from above (14-15), the croc on the mud (18), the aerial at sea (19)
  allowEmpty: [[SENT[1], SENT[2] + 10], [wordOf(5, "crocodile") - 10, SENT[6]], [SENT[8] - 10, SENT[9] + 10], [SENT[10] - 20, SENT[11] + 10],
    [SENT[12] - 4, SENT[14]], [SENT[14] - 10, SENT[16] + 10], [SENT[18] - 10, SENT[19]], [wordOf(19, "sea"), FRAMES]], openings: [] });   // the attack's hard cuts sit inside its declared window (sweeps): attack.ts, like the approved experiment
console.log(r.lines.join("\n"));
// the story checks (checkers/story_checks.ts): run as soon as the short declares its beats in layout.ts
const st = STORY.length ? storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT })
  : { lines: ["STORY: no beats declared yet (the template's toy story); a real short declares STORY in layout.ts"], pass: true };
console.log(st.lines.join("\n"));
process.exitCode = r.pass && st.pass ? 0 : 1;
