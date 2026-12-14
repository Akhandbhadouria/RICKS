// KIT · STORY BEATS: the script's retention structure as data that the camera, the acting and the checker all read.
// A short declares its beats in shorts/<name>/story.ts (one entry per turn of the story, on the word where it lands) and its
// SECRETS (the thing the payoff reveals: where it sits in the world and the frame it may first be understood).
// checkers/story_checks.ts then measures the script and the camera against the reference channel (references/storytelling.md).
//
//   import { storyBeats } from "../../kit/film/story";
//   export const STORY = storyBeats(wordOf, [
//     { kind: "hook",     s: 0, word: "hole",    note: "the absurd act, seen whole" },
//     { kind: "stakes",   s: 1, word: "collapse", note: "what is lost if he fails" },
//     ...
//   ]);
//
// KINDS (references/storytelling.md §2 says what each one must do):
//   hook       the absurd action or claim, frame 0; shows WHAT, hides WHY
//   stakes     a character we root for + what is at risk + a clock (urgency)
//   context    the one rule of the world the viewer needs ("You see, …")
//   attempt    an obvious fix that fails (builds the pattern a head fake breaks)
//   mock       a witness laughs / doubts / forbids
//   headfake   the story points at the expected outcome, then a logical surprise turns it
//   rehook     a curiosity gap closes and a new one opens in the same breath
//   question   the viewer's question, said aloud right before the answer ("But how…?")
//   reveal     the secret is shown (visual) — the frame the SECRET may first be read
//   mechanism  the real science, from inside (cutaway, x-ray, path)
//   payoff     the last image: a measurement, a consequence, or the hook's claim proven; no moral
export type BeatKind = "hook" | "stakes" | "context" | "attempt" | "mock" | "headfake" | "rehook" | "question" | "reveal" | "mechanism" | "payoff";
export type BeatSpec = { kind: BeatKind; s: number; word: string; nth?: number; note: string;
  /** what the picture does on this word (production sheet column): camera move, expression, world reaction */ visual?: string };
export type Beat = BeatSpec & { f: number };
export type V3 = [number, number, number];
/** The thing the payoff explains. Before `from` it must not be readable on screen: outside the 9:16 frame, or smaller than
 *  `minPx` px tall, unless the frame range is declared in `disguised` (shown but misread: the ice "stars", the fake tree). */
export type Secret = { name: string; at: V3; radius: number; from: number; disguised?: [number, number][]; minPx?: number;
  /** before this frame the thing does not exist yet or is buried (not built, under the ground): the camera may look there */ visibleFrom?: number };
/** An answer the ANIMATION could give away (the tower straightening, the cutaway opening, the ice turning into "stars"):
 *  `shown(F)` must stay false before `from` (the answer's word). */
export type Withheld = { name: string; shown: (F: number) => boolean; from: number };

/** resolve each beat's word to its frame with the short's narration clock (layout.ts `wordOf`) */
export const storyBeats = (wordOf: (s: number, w: string, nth?: number) => number, specs: BeatSpec[]): Beat[] =>
  specs.map((b) => ({ ...b, f: wordOf(b.s, b.word, b.nth ?? 0) })).sort((a, b) => a.f - b.f);

/** the turning beats: each one changes what the viewer expects (used for the "longest stretch without a turn" measure) */
export const TURNS: BeatKind[] = ["hook", "stakes", "attempt", "mock", "headfake", "rehook", "question", "reveal", "payoff"];
