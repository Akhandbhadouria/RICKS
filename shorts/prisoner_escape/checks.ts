// prisoner_escape · CHECKS WITHOUT RENDERING (checkers/film_checks.ts + story_checks.ts)
//   npx tsx shorts/prisoner_escape/checks.ts
import { filmChecks } from "../../checkers/film_checks";
import { storyChecks } from "../../checkers/story_checks";
import {
  wordOf, SENT, camAt, CAM_KEYS, FRAMES, WIDTH, HEIGHT, SWEEPS, D_SCALE,
  STORY, SECRETS, WITHHELD, WORDS,
} from "./layout";
import { castAt } from "./acting";

const r = filmChecks({
  frames: FRAMES, width: WIDTH, height: HEIGHT, camAt, keys: CAM_KEYS, sweeps: SWEEPS, castAt, dScale: D_SCALE,
  // Close-ups on the CCTV security monitor itself (the monitor is the visual subject during these short beats)
  allowEmpty: [
    [wordOf(2, "cameras") - 10, wordOf(2, "empty") + 20],
    [wordOf(8, "empty") - 10, wordOf(8, "monitor") + 20],
    [wordOf(11, "same") - 10, wordOf(11, "repeating") + 25],
  ],
  openings: [],
});
console.log(r.lines.join("\n"));

const st = storyChecks({
  beats: STORY, secrets: SECRETS, withheld: WITHHELD, words: WORDS, sent: SENT,
  frames: FRAMES, camAt, keys: CAM_KEYS, width: WIDTH, height: HEIGHT,
});
console.log(st.lines.join("\n"));

process.exitCode = r.pass && st.pass ? 0 : 1;
