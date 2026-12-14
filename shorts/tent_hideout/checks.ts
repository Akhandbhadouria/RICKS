// tent_hideout · CHECKS WITHOUT RENDERING (checkers/film_checks.ts): 0 cuts, speed, framing, openings. Run after every key change.
//   npx tsx shorts/tent_hideout/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import { SENT, FRAMES, WIDTH, HEIGHT, D_SCALE, STORY, SECRETS, WITHHELD, WORDS, wordOf, P, MOUTH } from "./layout";
import { camAt, CAM_KEYS, SWEEPS } from "./camera";
import { castAt } from "./acting";

const r = filmChecks({ frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // intended empty frames: the drone flies into the waterfall; the drone is the subject (the couple sit just out of frame)
  allowEmpty: [[wordOf(11, "you", 1) + 2, wordOf(12, "Now,")]],
  // the room's mouth behind the waterfall (the trap door is a horizontal hole: kept clear by the keys, checked on stills)
  openings: [{ name: "room mouth", origin: P("cliff", 0, 0, 0), axis: "z", at: 0, span: [-MOUTH.w / 2, MOUTH.w / 2], top: MOUTH.y1 }] });
console.log(r.lines.join("\n"));
// the story checks (checkers/story_checks.ts): run as soon as the short declares its beats in layout.ts
const st = STORY.length ? storyChecks({ beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT, frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT })
  : { lines: ["STORY: no beats declared yet (the template's toy story); a real short declares STORY in layout.ts"], pass: true };
console.log(st.lines.join("\n"));
process.exitCode = r.pass && st.pass ? 0 : 1;
