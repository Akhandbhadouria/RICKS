# leaning_tower · story evaluation (references/storytelling.md §7)

Video: `out/leaning_tower_en.mp4` (v2), 65.5 s, 1080x1920, 30 fps, 0 cuts. v1 kept as `out/leaning_tower_en_v1.mp4`.
Numbers are from `npx tsx shorts/leaning_tower/checks.ts` (ALL FILM CHECKS PASS, ALL STORY CHECKS PASS); the looks are from
a contact sheet of the render, and stills after the fixes.

| | Score v1 | Score v2 | Evidence | Fix made |
|---|---|---|---|---|
| Hook | 4 | 4 | Engineer digging at the tower's foot, to camera, on frame 0; the contradiction ("saved a falling tower by digging a hole under it") is said by 3.8 s (refs: 3.6-4.0 s, 5.7 s when the stakes are in it). | - |
| Stakes | 4 | 4 | "One more nudge…" at 7.7 s (12 %): the tower shudders over tiny tourists. Thousands of tons over people, a yearly clock. Weak spot: the tourists are small in the dive from the top. | - |
| Curiosity gap | 4 | 5 | The question is set up by the hook and asked aloud at 64 % ("But why dig under the side that's fine?"); answered at 65 %. v1 lost the asker: the camera sat behind an anchor block. | Anchors cleared after the lurch; close-up keyed on "why" as well as "fine". |
| Head fake | 4 | 4 | Two: the freeze makes it lurch (44 %, the expected fix makes it worse) and he walks past the sinking side (57 %), then the rigs rise on the high side. Both are true to the history (the 1995 freeze lurch; under-excavation of the north side). | - |
| Re-hooks | 4 | 4 | Longest stretch without a turn 7.7 s (limit 11); turns every 4-8 s. | - |
| Pace | 4 | 4 | 3.61 words/s while talking, 235 words, pauses trimmed; 5 of 19 sentences ≤ 8 words after the re-voice. | Two punch sentences ("It works." / "He drills under the high side.") |
| Visual sync | 3 | 4 | 18/18 beats have a camera key within ±8 f of their word; secrets: the rigs show on "drills" (f+1), the augers push in on "his slanted drills", the cutaway opens on "You see". v1 had empty frames on "It works…the ugly pile", "quiet engineer", "safe for centuries", and the augers spun round a cone (Euler-order bug). | Keys on "town", two-shot on "engineer", push-in on "centuries", a two-shot on "stops"; augers spin on their own axis and are thicker. |
| Payoff | 3 | 3 | He stops on purpose (94 %) and the tourist strikes the "holding it up" pose with the leaning tower behind her on the last words, which pays off the hook's framing. Still weak: her raised hand doesn't visibly touch the tower in the frame. | Framed closer (v1 too small). Next fix: line her palm up with the tower edge on "up". |

**Weakest now:** the payoff pose (3). The fix is a camera and pose change on the last 20 frames, so it needs no new voice or sound.

**Still open:**
- The stakes dive shows tiny tourists.
- The Hindi dub has not been made (the daily TTS quota).
- The section is simplified: one clay layer, three augers (the real job used 41). `story.json` says so.
