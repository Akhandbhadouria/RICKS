# Storytelling engine: how every short holds attention

Purpose: the story method every new topic goes through, measured on six Rick's Clips Shorts (`teardowns/ricksclips-style/teardown.md`:
the beat table with timestamps) and built on four retention techniques: **Stakes, the Big Question, the Head Fake, the Re-Hook**.
It covers both the script AND the picture: every technique has a camera/acting/world rule in §4, and two checkers measure it
(§6). Read this file in step 1 (idea and script) and step 2 (production sheet). Where `script.md` gives a number, this file's
numbers (measured on the six) win.

Write ORIGINAL stories: learn the shape, never the lines, characters or topics of the reference. Every fact is checked (§5).
Don't force one template: §3 gives three story shapes; pick the one the topic wants.

## 0. The first seven seconds (the channel's own numbers, 2026-12-27; wins over everything below)
The owner had the channel audited (vidIQ) and approved these rules. The two hits (spider in the bed, 33,116 views, 87 % watched; tent
hideout, 16,581, 84 %) have the trouble in line 1 or 2 and never stop to explain. The weak ones (Dracula, 1,104; the reindeer, 1,009
after one day) use line 2 for a "You see, …" explanation. Five videos are a pattern, not proof: compare again after three Shorts made this way.
1. **The danger is in the picture within the first second.** No empty place, no title card, no arrival. `first_second` in
   `story.json`, `OPENING.threat` in `layout.ts`.
2. **The first thing goes wrong in line 1 or 2, by about 6 s, never after 7.** "But as soon as you fall asleep, one climbs straight
   up." `first_trouble` in `story.json`, `OPENING.trouble` in `layout.ts`.
3. **Line 2 never explains.** "You see," is optional now and comes from line 3 on, when the viewer already wants the reason.
4. **Length 150-245 words.** The best Short has 162. Do not fill up a story that is finished.
5. **The idea passes two questions before a script is written** (`idea` in `story.json`):
   - *Personal:* is it a fear from the viewer's own life (my bed, my tent, my home, my family)? A famous monster or place alone is not.
   - *Specific:* is the threat exact (a 7-meter crocodile, eleven missing delivery boys), not just "a crocodile"? True numbers only.
   An idea with one "no" is changed or dropped. Show both answers in the idea table.
6. **No question to the viewer inside the video:** the twist stays the last thing. The question goes into the pinned comment
   (`comment_question` in `youtube.json`), easy to answer in two words: "Would you sleep here?"

## 1. The four techniques (what each one must do)

### Stakes: someone to root for, something to lose, a clock
- **Who:** one nameless hero ("he", "the new guy", "one quiet engineer"), introduced by WHAT HE DOES, not by a description.
  The underdog: doubted, out-ranked, or alone.
- **What's at risk:** concrete and visible: a city, a ship, his job, a crowd under the tower. Bigger than money.
- **The clock:** sunrise attack, "every hour they drift…", "one more nudge". Urgency in one clause.
- **When:** on the table by 30 % (four of six by 14 %); the best one puts it INSIDE the hook ("…because down the hill, an army is
  marching straight for his fort", cart 0:00-0:05.7). Raise it once more past the middle (toilet 0:28.8, cart 0:34.2).
- **Picture:** show the threat and the hero in one frame (the hero's face to camera with the danger behind him; the crowd under
  the overhang); the authority looks down on him (higher in frame, or the camera low behind the hero).

### The Big Question: enough context to make the viewer ask, then delay the answer
- The hook contains a contradiction (he did X, which should cause Y, yet Z) so the viewer asks "how/why?" without being told to.
- Give the rule of the world once the first trouble is there (line 3 or later, §0) so the question becomes sharp, not confused.
- Hold the answer to 58-75 % of the video (median 71 %). Optionally say the viewer's question aloud RIGHT before the answer, 2-9
  words ("But why?", "So what's in there?"); then "You see," or "Well," opens the answer.
- **Picture:** the secret is in plain sight but unreadable (wrapped tubes, a shell, a fake bark; the ice shown as "stars"); the
  view that explains it (cutaway, macro, x-ray) appears only on the answer's words. Never pre-show the answer: no cutaway, no
  label, no animation that gives it away (the `WITHHELD` and `SECRETS` checks).

### The Head Fake: lead to the expected outcome, then a logical surprise
- Set up the obvious expectation with a beat the viewer believes: a sensible fix, a search, a test ("20 rounds into the trunk").
- Deliver the opposite, logically: the fix backfires; the search finds nothing; "Then, nothing happens."
- It must make sense in hindsight (the answer explains it). Lands at 29-71 % (measured), always before the answer. One or two per
  video; a "nothing happens" beat right before the answer is the strongest (3 of 6).
- **Picture:** commit to the false direction with the camera (follow the hero toward the obvious place; frame the bullet hits as a
  win for the doubters), then turn it with ONE move: a whip, a reveal pull-back, the object reacting the wrong way. The crowd
  reacts 2-6 frames after the turn.

### The Re-Hook: every closed gap opens a new one
- When a question is answered, the same sentence or the next opens another: he reached the vault (why?) → he can't spend it (then
  why take it?) → he hides it (will they find it?) → they don't (where did it go?).
- An explicit line is allowed once ("But it gets weirder."). Escalate: each new question has higher stakes or is stranger.
- Longest stretch with no turn: ≤ 11 s outside the mechanism block (measured 6.3-10.8 s, median 7.9).
- **Picture:** each re-hook is a pattern interrupt: a new scale (macro → aerial), a new place reached by a flight, a face to
  camera, a world reaction (a sign starts counting, frost spreads, the rigs rise out of the lawn).

## 2. The beat vocabulary (what `kit/film/story.ts` calls them)
`hook · context · stakes · attempt · mock · headfake · rehook · question · reveal · mechanism · payoff`. A short declares its
beats in `layout.ts` (`STORY = storyBeats(wordOf, [...])`, one per turn, on the word where it lands) and its beat sheet in
`story.json` (by line; what each beat shows and hides; the facts with sources).

## 3. Three story shapes (pick one per topic; don't force the same one)
| shape | when | order (typical %) | reference |
|---|---|---|---|
| **A. The absurd plan** | a hero does something that looks stupid and wins by a mechanism | hook act (0) → context (6) → doubters/failed fixes (13-45) → the act (25-35) → head fake "nothing happens" (40-70) → question (≈70) → answer (58-75) → payoff image (85-95) | cart, samurai, tree, spike |
| **B. The innocent mistake** | someone breaks a rule and a strange consequence follows | "If you X, Y" (0) → the rule (6) → the mocker breaks it (13-22) → strange effect, misread on purpose (29-35) → stakes escalate (40-50) → question (54) → answer (58) → payoff (91) | toilet |
| **C. The wrong direction** | the act looks like it goes the wrong way | hook: act + its contradiction (0-7) → "But why?" (13) → the logic of why it can't work (14-30) → he does it anyway (32) → mockery (40) → the trap that should catch him (55-70) → answer reveals a hidden ally/mechanism (75) → payoff (95) | tunnel |
Inside any shape: 4-9 sentences start with So/But/Then/And/Yet/Still; one mocker line of ≤ 10 words before 55 %; 0-4 character
lines; the last line is an image or a consequence that pays off a word or number of the hook, no moral.

## 4. The visual rules (applied in the production sheet, the camera keys and the acting)
1. **One named thing → one camera key on its word** (`wordOf`), and the action is SEEN whole on its word (±1 f). The SYNC check
   counts a key within ±8 f of every story beat.
2. **Hook in 3 s:** frame 0 is the hero's face or the act; the act completes on its verbs; then the camera pulls back to
   the whole place (the reference does this in a single take: tree 0:03.8-0:04.9).
3. **Stakes in frame:** the threat is in frame within the first second (§0); the threat and the hero in one composition at least once before 30 %.
4. **The doubter on screen:** a close-up face for the mocker line; the hero's calm face after it.
5. **Head fake with the camera:** commit, then turn with ONE purposeful move (a whip declared as a sweep, a crane, a pull-back),
   never a cut.
6. **Hide the answer:** the secret is buried, wrapped or out of frame until its word. Declare it in `SECRETS` (a point in the
   world: the camera may not frame it readably before `from`) and `WITHHELD` (a state the animation may not show early).
7. **Reveal = a new scale:** a ground cutaway (`buildLand({ cutaway })` + `land.cut(k)`), a macro, an x-ray, a dive inside.
   Open it ON "You see,"/"Well," and keep it while the mechanism is told (12-20 s, the one place a long hold is right).
8. **Re-hooks are pattern interrupts:** each one changes scale, place or the world (something appears, rises, counts, freezes).
9. **Continuous and smooth:** 0 cuts (the approved benchmark). Long takes are the reference's strength too (35.8 s in the most
   viewed one). Flights between places, whips only as declared sweeps.
10. **Callback framing:** repeat one composition from early in the video at the payoff (the side view before/after; the face to
    camera with the world behind) so the ending reads as the answer to the hook.
11. **Payoff on the last word:** the final image completes on the last word and the video ends there.

## 5. The process for a new topic (do it every time, without being asked)
1. **Idea table (3-5 candidates):** for each, the two answers of §0 (personal, specific), the first two lines, the mechanism in one sentence, the paradox hook, the stakes, the head fake, the
   reveal view, the payoff image, and the shape (A/B/C). Reject one without a real, checkable mechanism.
2. **Fact check before writing:** every claim the voice will say, with 2 independent sources (`story.json` `facts`). If a fact
   doesn't hold in two sources, drop it or soften it. Name simplifications in `story.json` `simplified` (e.g. one engineer stands
   for a team). Numbers and outcomes must be true; only who/when/the mocker are invented.
3. **Write the script** (`voice_en.txt`, one sentence per line, 150-245 words) in the chosen shape, then the beat sheet
   (`story.json`: stakes, big_question, head_fake, rehooks, mechanism, mocker, facts, beats with show/camera/hide).
4. `python3 -I checkers/script_check.py shorts/<name>` until SCRIPT PASSES (text stage, before any voice).
5. Voice → timing → `STORY`, `SECRETS`, `WITHHELD` and the camera keys in `layout.ts`.
6. `npx tsx shorts/<name>/checks.ts` runs the film checks AND `storyChecks` (timed stage) until both say ALL … PASS.
7. Evaluate after the render (§7) and fix the weakest element once.

## 6. The checks
| stage | command | measures |
|---|---|---|
| text | `checkers/script_check.py` | words, hook shape/length, the first trouble, line 2 without an explanation, the idea, connectors, the question aloud, no moral; stakes/big question/head fake/re-hooks/mechanism/mocker from `story.json`; 2 sources per fact; a beat sheet with show/camera/hide |
| timed + camera | `checkers/story_checks.ts` (`storyChecks`, from the short's `checks.ts`) | words and pace, hook end time, the threat in frame within 1 s, the first trouble by 7 s (`OPENING`), stakes by %, first turn, longest gap without a turn, head fake window, answer ≥ 55 %, payoff ≥ 84 %, loop word, a camera key on every beat, no secret framed early, no withheld state shown early |
Limits are in `REF` (story_checks.ts), each with the measured range it comes from.

## 7. Evaluation after the render (score 1-5 each, fix anything under 4 once)
Hook (act visible in 1.3 s, contradiction clear) · Stakes (who, what, clock, shown) · Curiosity gaps (the big question is felt by
~4 s and held to ≥ 58 %) · Head fake (believable, logical in hindsight) · Re-hooks (no stretch > 11 s without a turn) · Pace
(3.4-4.0 words/s, no dead air) · Visual sync (every named thing on its word) · Payoff (an image, lands on the last word, pays off
the hook). Write the scores and the fix in `shorts/<name>/EVAL.md`.
