---
name: cartoon-shorts-kit
description: Make vertical 55-70 s story shorts (1080x1920, 30 fps) of 3D toon characters (big round heads, bold outlines, stick limbs) inside a detailed painted 3D world, with narration, word-by-word subtitles, very quiet music and sound effects on the frame, rendered with three.js inside Remotion. Every story goes through a retention engine (stakes, a big question answered late, a head fake, re-hooks every few seconds) applied to the script and the camera alike, with checkers for both. Use it when the user asks for a cartoon short or vertical video with cartoon characters in a 3D world, a history or science fable told as a short, an idea or a script for one, a better hook or story structure for one, or says "use the cartoon shorts kit".
---

# Cartoon shorts: 3D toon characters in a painted 3D world

The short is a small fable about something real: a hook that tells what someone did, one big exaggeration, an ending that
loops into the first frame. **Every topic goes through the storytelling engine (`references/storytelling.md`) without being
asked:** Stakes, the Big Question, the Head Fake and the Re-Hook, measured on six Rick's Clips Shorts
(`teardowns/ricksclips-style/teardown.md`), applied to the script AND to the camera, acting and world, and measured by two
checkers (`checkers/script_check.py` on the text, `storyChecks` in every short's `checks.ts`). The characters are 3D toons (approved style, `docs/toon_reference.webp`) on a shared skeleton;
the world is built in code with three.js and turned into video by Remotion, frame by frame.

## THE BENCHMARK: every new short starts from it (no need for the user to ask again)
`shorts/alcatraz/` (63.4 s, accepted by the user) is the quality bar. Its direction, animation, look, characters, graphics
and sound live in the kit as defaults, and `shorts/_template/` is a small working short built from exactly the same pieces.
**For any new topic: `node scripts/new_short.mjs <name>`, then replace the story. Never start from `examples/pirate_ship/`.**
What every new short inherits without being told:
| | the benchmark way | where it lives |
|---|---|---|
| Camera | ONE continuous camera, 0 cuts. Every place on one connected map; the camera flies between sets. One key per thing the narration names, on that word's frame; monotone spline (no overshoot), eased yaw/pitch aim that settles on each subject; handheld drift ~1 cm on the ground, more when high; roll ±0.5° | `kit/camera_path.ts`, `kit/film/direct.ts` (`shot.*`, `follow`, `filmCamera`, `clock`) |
| Direction | hook close-up on frame 0 → pull back on the place's word; reveals pull back so the whole thing is in frame on its word; leave small sets by craning up, enter through their open side; moving subjects followed with keys from the same function that moves them; end on an aerial pull-back | rules 1-8 at the top of `kit/film/direct.ts` |
| Scene loop | day→night blend, fog/shadow reach/near plane that follow camera height (no jumps), sea with drift and shore foam, a floating actor riding the waves, prop pool | `kit/film/Short.tsx` (a short only gives a `FilmSpec`) |
| Picture | **quality `vq1`, the DEFAULT since 2026-12-15** (tent_hideout R&D iter17): post chain = colour grade (saturation + vibrance, S-curve, cool shadows / warm highlights, indigo vignette) + ambient occlusion + bloom on visible light sources + depth of field BEHIND the focus only (characters and foreground sharp) + a soft glow; warmer key, saturated sky fill, warm ground bounce; grass repainted with soft cloud-shadow patches; satin small props; a sky rim on set pieces. Finished shorts pin `quality: "v1"` (the look before, with the CSS vignette) so they re-render unchanged; the benchmark is pinned too. Its R&D "big grey → sandstone" recolour was left out (it would repaint metal and concrete). | `kit/film/quality.ts`, `kit/film/postfx.ts`; `FilmSpec.quality` |
| World | painted grass plateau with cliff and shore rocks, roads, hills, poles with sagging wires, anime-painted trees/bushes that turn to camera and sway, painted cumulus; afternoon / night / dawn light presets with HDRI skies; **dressing on every place the camera stops at** (grass tufts, flowers, pebbles; sculpted chiselled rocks in warm painted stone; halos + point lights as light pools for lamps and fires), kept off marks and walks (see `shorts/_template/sets.ts`) | `kit/land.ts`, `kit/anime3d.ts`, `kit/film/lights.ts`, `kit/set_dressing.ts` (`scatterDressing`, `rock`, `rockGeo`, `warmStone`, `halo`) |
| Characters | **3D toon, look v6: the DEFAULT, approved 2026-12-15** = the v5.3 design (2026-12-14: organic pebble-oval head, zero neck, flat pill torso narrower than the head, slim stick limbs, L-bend stick feet, mitten hands, cool porcelain skin) + the tent_hideout R&D upgrades (iter17, `experiments/tent_hideout_vq/REPORT.md`, scored 74.0 vs 71.3): cloth shadows a deeper shade of the SAME hue with a crisp terminator, a soft sheen and a darker hem; rounder fuller heads; thicker ink; eyes, brows and mouth lower and tighter; flat white faces (little gloss); bold redrawn hoodie / pinshirt / dress (collar, buttons, pockets, belt, drawstrings, sash); the key light from the scene sun's side, biased toward the camera (`kit/film/Short.tsx` passes it). Every character its own head and build from its `seed`. Props in hands use `toonDrop()` (same as v5). `D_SCALE` 0.6. **Older looks** only when asked or to keep a finished short unchanged: `pinLook("v5", castAt)` (azure_outage, raising_chicago, prisoner_escape), `pinLook("v2", …)` (tent_hideout), `pinLook("v1", …)` (leaning_tower, toon_demo); v3 still exists. | `kit/character/toon/` (`look5.ts`: v5 + `RigOpts`, `RIG_V6`; `build_toon.ts` with `DEFAULT_LOOK = "v6"`, `look2.ts`, `faces.ts`, `ToonCastSheet.tsx`, `test/`); drawn by `kit/film/Short.tsx` (`characters: "toon"`, the default) |
| Acting | beats in time windows (not shots), `stance` with weight shift/breath/blinks, planted-feet `walker`, `camTurn`, place-local metres | `kit/film/acting.ts` (`actingKit`, `beats`) |
| Graphics | captions: **ONE word at a time (default since 2026-12-15, Rick's Clips measured)**, heavy white uppercase, dark stroke, a 4-frame pop, ~70 % height; finished shorts pin `captionWords: 4` (the older ≤ 4-word chunks, spoken word yellow); painted signs are the only other text | `kit/film/Captions.tsx`, `kit/film/sign.ts` |
| Sound | earshot effects computed from the animation's own frame numbers: impacts, actions, steps, whooshes sized to camera moves, ambience beds; frame 0 lands on a sound | `shorts/<name>/sfx.ts` → `scripts/export_cues.ts` → `audio/sfx_earshot.py` |
| Emotion sounds | **since 2026-12-15**: laughs, giggles, gasps, sighs, grunts read off the characters' own faces (no hand keys): the gasp peaks 1 f after the face pops, the laugh starts on the first laughing frame and stops with it, the sigh 4 f after the face falls; levelled 10-24 LU under the narration by face size, panned to the face; off-screen faces stay silent; a crowd gets one voice. The body moves with its own sound (mouth and shoulders on every "ha", jolt on the gasp, sink on the sigh). 20 AST-verified clips (male A / female F; `export VOICES` in cast.ts) | `scripts/emotion_cues.ts` → `vox_cues.json` → `sfx_earshot.py --vox`; film: `withVox` (`kit/sound/`) |
| Real machines & nature | **since 2026-12-15** (ghost_army): any machine the story names is a realistic Sculta-modelled mesh with weathered PBR paint, rubber, steel and glass (dust, mud, chips in the shader), never a box-and-cylinder cartoon; open country gets a dense forest, natural meadow with worn earth, mud under vehicles, boulders and a natural shore (no bare green lawn). Characters stay toon. | `kit/real/real3d.ts` (`realModel`, `forest`, `meadow`, `mud`, `naturalShore`), `kit/real/vehicles.ts` (`realVehicle`), `scripts/glb2json.mjs`, `references/real_vehicles.md` |
| Town | **since 2026-12-15**: bright pastel buildings (blue, cream, white, yellow, mint, coral accents, white trim; never brown or muddy: `muddy()` flags it), painted render / clapboard / satin doors / glossy glass; modern 2020s buildings (`cubeHouse`, `gableHouse`, `townhouse`, `flats`, `streetKit`); period shapes only when the story needs them, repainted in the palette. Day scenes use hours `["sunny", "night"]`: front sun on the facades, soft shadows, sky reflections, tuned for vq1 (≈ 1 % clipped) | `kit/town/palette.ts`, `kit/town/modern.ts`, `kit/film/lights.ts` (`sunny`) |
| Story | the four retention techniques and three story shapes; beats on words (`STORY`), the hidden answer (`SECRETS`, `WITHHELD`), a ground `cutaway` for reveals; `script_check.py` (text) + `storyChecks` (timed, camera) | `references/storytelling.md`, `kit/film/story.ts`, `checkers/story_checks.ts`, `checkers/script_check.py`, `kit/land.ts` `cutaway` |
| Checks | `filmChecks`: 0 cuts · speed ≤ 2 m/f (+0.03 per metre of height) and ≤ 7 °/f outside declared sweeps · no stretch ≥ 45 f with actors on stage but none in the 9:16 frame · ≥ 0.6 m under / 0.9 m beside every opening the camera crosses | `checkers/film_checks.ts`, `shorts/<name>/checks.ts` |
The benchmark's measured numbers (match or beat them): 0 cuts · still frames 0 % · median 37.6 px/f on screen · fov 44-62° ·
roll ≤ 0.5° · ~50 camera keys for 22 sentences (one per named thing) · framing gaps only during flights (< 45 f) · 74 sound
cues, no silence > 4 s · −14 LUFS, true peak ≤ −1.5 dBTP · flaw_scan: no events besides caption changes and planned moves.
Re-check the bar any time: `npm run benchmark:checks` (must end in `ALL FILM CHECKS PASS`).

**Be honest with the user.** This is not a magic button. The first short made with this kit will look like the example scene,
not like a channel's thirtieth video. The checkers only WARN: they measure and say PASS or FAIL, they never fix anything.
If something fails, show the failing line and the number; never invent a fix you have not tested.

## SURVIVAL EPISODES: danger, fear and tension are the default (approved 2026-12-17) → `references/survival.md`
Any "how to survive / escape X" short (an animal, a creature, a legend's villain, a strange person, nature) is made like the
two approved episodes, without the user asking again:
- **Start from the closest finished episode**: `node scripts/new_short.mjs <name> --from croc_swamp` (animal / creature) or
  `--from dracula_castle` (legend / villain), then replace the script, beat sheet, story clock, world, cast and attack beats.
- **Story**: the "Stranded" escalation (So you… But…), a plant used at the climax, a real mechanism as the way out (2 sources).
  Villains: public domain or invented, never a studio's character; a design the user sends as an image is followed exactly.
- **The attack window** (kit/film/threat.ts): slow approach and a stare (eye close-up), the hero nervous → false calm → the
  threat bursts in from outside the frame, a near miss within ~0.3 m → the fight (snaps, thrash) while the hero is thrown
  down, crawls, climbs, runs → the hero's planted move → the threat falls back. Fear faces (F_NERVOUS / F_TERROR / F_FOCUS red /
  facePant), trembling, reactions 2-3 frames after each strike. Hard cuts every 1-1.6 s + impact shake ONLY inside the window
  (`attackCamera`, `hookedCamera`; declare it in checks.ts sweeps); the one-take camera everywhere else.
- **Realistic threats** next to the toon hero (kit/real/croc.ts: scales, wet skin, teeth, eyeshine, a bending spine); physical
  effects (kit/film/fx.ts: splash, ripples, splinters, dust, embers, steam); leaves that sway.
- **Fear sound** (`shorts/<name>/fear.ts` → `scripts/export_fear.ts` → `audio/fear_mix.py`): the creature's hiss / bellow /
  snaps; the hero's scream / gasp / yell / pant IN THE BACKGROUND (8 % slower, ducked 16 dB under every narrator word — they
  never cover the narration); a low score with a stab on every attack. The Hindi dub: `fear_mix.py <name> --lang hi`.
- **Subtitles at the very bottom** (`captionBottom: 150`). Frames first: a stills sheet (one frame per key line) is approved
  before the voice and the render. Before any long render `npx tsx scripts/pose_scan.ts <name>`; after it
  `sh scripts/black_scan.sh out/<name>/<name>_en.mp4` (no camera inside a wall).

## Working rules (they save usage and rounds)
1. Read only the reference for the step you are in. Never read the whole kit or the same file twice.
2. Files over ~300 lines: `grep -n` and line ranges, never the whole file.
3. Start every short with `node scripts/new_short.mjs <name>` (a copy of `shorts/_template/`, same depth so `../../kit/`
   imports work) and change only that short's files. A technique that a short invents and that any short could use goes into
   `kit/` (and this file), so the next short gets it for free; the benchmark must still pass `npm run benchmark:checks` after.
4. Never open a frame at full resolution: make a contact sheet ~800 px wide and look at it once; crop only the detail you judge.
5. Measure before looking: run the checkers first; look at the image when a number fails or for the final review.
6. Logs go to a file; show only `tail -5` plus `grep -iE "error|warn"`. Nothing that prints more than ~40 lines.
7. Tests at 540x960 (`--scale=0.5`). One final render per language.
8. One review pass at the end, no QA loops. Fix what is serious, re-render only if needed, deliver.
9. The only plan document is the production sheet (`references/production_sheet.md`).
10. Every output goes in the short's own folder: `out/<name>/` holds the finished files (`<name>_en.mp4`, `<name>_mix.wav`,
    `<name>_mix_hi.wav`, `<name>_dual.mp4`, `thumb/`) and `out/<name>/stills/<test>/` every test still and contact sheet. Nothing loose in `out/`.

## One builds, one judges · notes become tests
- **Never judge your own work.** After each piece (the set still, each block of shots, the final cut), a separate reviewer
  looks at it: a subagent with a fresh context in Claude Code, or a second model if the user has one. It compares the
  picture with the spec, the production sheet and the measured targets in `references/`, and sends back ONE list of fixes.
  The builder fixes that list; at most two rounds per piece.
- **Every note from the user becomes a test.** Write it as a numbered rule in `shorts/<name>/RULES.md` and, wherever it can
  be measured, as a check in that short's `checks.ts` that prints PASS or FAIL. Run every check before you call anything
  finished, and never say "done" on a FAIL.

## The four stops with the user (and no more)
1. **Idea** (end of step 1). 2. **Script + voice** (end of step 1): the user approves the script and records the voice.
3. **The set still** (end of step 3): one still of the set, approved before anything is animated.
4. **The final video** (step 8). 5. **The upload** (step 9): title, description, tags and privacy approved, then the upload itself.
Between stops, decide with the references and keep going.

## What is in the folder
| Path | What for |
|---|---|
| `references/storytelling.md` | **the storytelling engine**: Stakes, Big Question, Head Fake, Re-Hook; three story shapes; visual rules; the process for a new topic; the checks; the evaluation |
| `references/script.md` | idea recipe, script formula, the G checklist |
| `teardowns/ricksclips-style/teardown.md` | the six reference Shorts analysed beat by beat with timestamps (the evidence behind storytelling.md) |
| `references/production_sheet.md` | one row per sentence: action, face, camera, transition |
| `references/look_and_light.md` | measured look targets, light per place, ink, set detail |
| `references/character_sheet.md` | the measured character: proportions in head widths, line, colour, shading, movement |
| `references/character_techniques.md` | face shade that follows the light, clothes on a cylinder, skeleton with planted feet |
| `references/acting_and_poses.md` | poses, faces, emotions, chain reactions, the big exaggeration |
| `references/camera_and_cuts.md` | lens, movement, hook, transitions, loop |
| `references/sound_and_subtitles.md` | voice, word timings, sound, subtitles, languages, delivery |
| `references/known_errors.md` | symptom → cause → fix |
| `kit/character/` | the character system (`build.ts`, `skeleton.ts`, `motion.ts`, `paint.ts`, `hats.ts`, `props3.ts`, `debug.ts`) |
| `kit/` | set toolkit: `light.ts`, `sea.ts`, `ink.ts`, `painted_wood.ts`, `materials.ts`, `builder.ts`, `rope.ts`, `cloth.ts` |
| `kit/camera_path.ts` | ONE continuous camera: keys on words, monotone spline for position, eased yaw/pitch aim that lands on each key's subject |
| `kit/anime/`, `kit/anime3d.ts` | the anime-scenes painting engine (trees, bushes, cumulus; MIT) and its 3D bridge: `Vegetation` cards that turn to the camera and sway, painted ground shadows, `grassTexture`, `utilityPole` + `wires` |
| `kit/character/toon/` | THE DEFAULT CHARACTERS: `buildToon(pose, style)` (same `Pose3` as the card rig, plus `gripR/L` fist·point·open, `nod`, `fx`, `brow`, `handsWorld`), `faces.ts` (`T_NEUTRAL`… `T_SERIOUS`, `T_SAD`, `T_LOOK_UP`, `EXPRS`), `ToonCastSheet.tsx` |
| `kit/character/head_ref.ts`, `expressions.ts`, `build.ts` | the older flat CARD characters (the Alcatraz short uses them: `characters: "card"`); only when the user asks for that look |
| `kit/film/` | the benchmark's film: `Short.tsx` (frame loop), `direct.ts` (shot vocabulary, follow keys, `filmCamera`, `clock`), `acting.ts`, `lights.ts`, `props.ts`, `Captions.tsx`, `CastSheet.tsx`, `sign.ts` |
| `kit/land.ts` | `buildLand(spec)`: the whole painted mainland from numbers; `treeBelt()` |
| `shorts/toon_demo/` | the approved 20 s character demo: turnaround, nine expressions, six outfits, run / push / cheer, pose blends at every switch |
| `shorts/alcatraz/` | THE BENCHMARK: 63 s, one connected world, no cuts, earshot sound effects |
| `shorts/_template/` | the starter every new short is copied from (33 s, passes all checks); `scripts/new_short.mjs` copies it |
| `examples/pirate_ship/` | the original 10 s shot with cuts (kept for the `npm run check` self-test; not a starting point) |
| `checkers/` | `film_checks.ts` (the benchmark checks), `camera_check.ts`, `contacts.ts` (no render needed); `flaw_scan.py`, `hit_scan.py`, `cam_dump.cjs` (on renders) |
| `scripts/` | `new_short.mjs`, `stills.mjs` (chosen frames + contact sheet, one bundle), `export_cues.ts`, `emotion_cues.ts`, `fetch_assets.mjs` |
| `kit/real/`, `references/real_vehicles.md` | realistic vehicles (Sculta models → `scripts/glb2json.mjs` → `realModel`) and the natural world (`forest`, `meadow`, `mud`, `naturalShore`) |
| `kit/town/`, `kit/sound/` | pastel palette + modern buildings; the emotion-sound engine (`emotion_sfx.ts`), body sync (`vox_sync.ts`), clip library (`vox_lib.json`, clips in `public/vox/`) |
| `references/survival.md`, `kit/film/threat.ts`, `kit/film/fx.ts`, `kit/real/croc.ts`, `kit/sound/fear.ts`, `audio/fear_mix.py`, `public/vox/fear/` | survival episodes: the playbook, threat staging + fear acting + attack camera, physical effects, the realistic croc, the fear-sound spec and mixer, the hero's scream/gasp/yell/pant clips |
| `scripts/pose_scan.ts`, `scripts/black_scan.sh` | broken poses before a render; black frames (camera inside a wall) after it |
| `audio/` | `make_voice.py` (free Kokoro voice), `voice_prep.py`, `make_timing.py` (→ `timing.ts`; `--estimate` before a voice exists), `sfx_earshot.py`, `sound.py`, `sfxlib.py`, `loudness.py` |

## The flow

### Step 0. Environment (always first)
- **Work in the user's working copy, never inside the skills folder.** The working copy is a folder with this kit's
  `package.json`, `kit/` and `examples/` (the README calls it `my-shorts`). If the current folder is not one, ask the user
  where to make it, copy this skill folder there (without `node_modules/`, `public/` and `out/`) and run the setup in it.
- Setup, once per working copy: `npm install`, `npm run fetch-assets` (free CC0 skies and one texture), `npm run typecheck`
  (must say nothing) and `npm run check` (must end in `RESULT: PASS`). On Windows PowerShell type `npm.cmd` / `npx.cmd`
  if `npm` is blocked ("running scripts is disabled").
- Each short lives in `shorts/<name>/`, made by `node scripts/new_short.mjs <name>`. Its commands:
  `npx remotion studio shorts/<name>/index.ts` · checks `npx tsx shorts/<name>/checks.ts` ·
  stills `node scripts/stills.mjs <name> out/<name>/stills/s 0.35 f1 f2 …` (then look at `out/<name>/stills/s/sheet.jpg`).
- Sound needs `.venv312` (Python 3.12) with earshot installed editable and `kokoro-onnx` for the free voice (models in `models/`).
- The first render downloads Remotion's browser (Chrome Headless Shell, ~125 MB) once. If it cannot: `npx remotion browser ensure`.
- Sound and video checks need Python 3 with `numpy scipy pillow` and `ffmpeg` on the PATH.
- If this environment cannot render (no Node, no browser), say so plainly: idea, script, production sheet and code can still be done here; the render runs on the user's computer.

### Step 1. Story and script → `references/storytelling.md` (first), then `references/script.md`
- Idea: a real mechanism with a spectacular or ridiculous side. Present 3-5 candidates in a table (mechanism, paradox hook, stakes,
  head fake, reveal view, payoff image, story shape A/B/C). Check every fact the voice will say in 2 independent sources (search);
  if a fact does not hold, drop it or change idea. Original stories only: the reference's shape, never its lines or topics.
- Script: hook "He + past-tense verb" or "If you X, Y", 200-245 words, the four techniques (stakes by 30 %, the big question held to
  58-75 %, a head fake at 29-71 %, a turn at least every 11 s), one big exaggeration, an image ending that pays off the hook.
- Beat sheet: `shorts/<name>/story.json` (copy of `shorts/_template/story.json`): stakes, big_question, head_fake, rehooks,
  mechanism, mocker, facts with sources, and per line what is shown, the camera, and what must stay hidden.
- `python3 -I checkers/script_check.py shorts/<name>` must end in SCRIPT PASSES before the script goes to the user.
- Mostly narrator: 0-4 short lines from characters, never a conversation.
- **Stops 1 and 2.** Script into `shorts/<name>/voice_en.txt`, one sentence per line. Then `.venv/bin/python -I audio/make_timing.py shorts/<name>`
  (estimated timing) so the camera and acting can be built before any voice exists.
- Voice: **English narrator = Gemini "Enzo"** (`en-us-enzo`, a deep West Coast storyteller; the channel's voice):
  `python3 -I audio/make_voice_gemini.py shorts/<name> --one-take` → `take_en.wav` (the whole script in ONE request and one
  continuous read, like the reference's ≤ 0.5 s pauses; if the daily quota of `gemini-3.8-flash-tts` is used up, add
  `--model gemini-3.8-flash-lite-tts`, which has its own quota). Prep it with `.venv312/bin/python -I audio/voice_prep.py
  take_en.wav --out public/<name>/voice_en.wav --text shorts/<name>/voice_en.txt --wps 3.6 --words-out shorts/<name>/words_en.json`
  and check that `make_timing.py` reports 0 words not matched (Whisper can skip stretches; voice_prep re-transcribes them). If voice_prep
  reports tempo > 1.2 (a slow read), fit at `--wps 3.45` instead (the PACE floor is 3.4) so the voice does not sound rushed. Words
  "not matched" that are only spellings ("13" vs "13th", "11" vs "eleven") are harmless. Key in `~/.config/cartoon-shorts-kit/gemini_api_key`
  (or `$GEMINI_API_KEY`), never in the project. Else the user's recording, or the free offline Kokoro voice
  (`.venv312/bin/python -I audio/make_voice.py shorts/<name> models`). `audio/voice_prep.py` gives the clean voice and `words_en.json`; run `make_timing.py` again: every key, beat and cue
  is written with `wordOf(sentence, "word")`, so everything moves with the real voice by itself. The word times are the clock of everything.

### Step 2. Production sheet → `references/production_sheet.md` + `references/storytelling.md` §4
- One row per sentence: its story beat, what the character does (one complete action), a face to camera in every beat, something
  happening every second, the camera move on the anchor word, and what the row must HIDE.
- In `layout.ts`: the story clock (every moving part of the world as a function of the frame, anchored with `wordOf`), `STORY`
  (`storyBeats`), `SECRETS` (where the answer sits; not framed before its word) and `WITHHELD` (states the animation may not show
  early). Reveals are a new scale on the answer's word: a ground cutaway (`buildLand({ cutaway })`, `land.cut(k)`), a macro, an x-ray.

### Step 3. The set, with an approved still → `references/look_and_light.md`
- Write the set's level spec first: every part with its detail, materials, lights and living elements. Then build it complete, once. Never build a basic version to improve later.
- Dress it (`kit/set_dressing.ts`): `scatterDressing` over every area the camera sees (with a `free(x, z)` that keeps marks, walks, roads and low camera passes clear), `rock()` instead of squashed balls, and a `halo()` + PointLight for every lamp, window or fire you can see. Judge stills with the `vq1` picture (the default); a set that looked fine flat can look bare once the grade is on.
- All places on ONE map (`layout.ts` `PLACES`), on `buildLand(...)`, every set visible all the time, open on the sides the camera
  enters from (colonnades, open fronts, roofs the camera can rise out of). Build sets like `shorts/_template/sets.ts` and
  `shorts/alcatraz/sets.ts`: `Builder`, `paintedWood/Stone/Metal`, `sign`, `inkOutline`, `Ropes`, `cloth`.
- Light: the presets in `kit/film/lights.ts` (afternoon, night, dawn; `nightAt(F)` blends two): a strong warm key with a crisp shadow, a blue fill, a painted sky over a free HDRI. Neutral tone mapping. Night is blue and bright, never black. Light comes from sources you can see.
- Put everything in `layout.ts` as numbers (marks, sizes, timing, camera): the scene and the checkers read the same numbers.
- Render ONE still at 540x960, look at it, then one at 1080. **Stop 3:** the user approves the still before anything moves.

### Step 4. The characters → `references/character_sheet.md`, `references/character_techniques.md`
- `cast.ts` is data only: each character a `ToonStyle` `{ skin, hair, hairColor, outfit, shoe?, gear?, width?, pants? }` and a resting face from `kit/character/toon/faces.ts`. The lead wears the board look (`outfit: "jacket", hair: "swoop", skin: SKINS.peach`) unless the story needs a costume; vary outfit, hair, skin and gear for the rest of the cast. Invented designs, never another series' characters.
- Dress each character for its role: `roleStyle("sheriff" | "miner" | "tycoon" | "railway" | "engineer" | "mayor" | …, { skin, seed, … })`, or `outfit` + `hat` + `costume` (`{ buttons, belt, pockets, chestPocket, lapels, tie, scarf, badge, chain, flower, suspenders, pattern, stitch }`). A costume is shape and detail, never just a body colour. Give every character its own `seed` (its head's asymmetry).
- Render the `CastSheet` composition (`kit/character/toon/ToonCastSheet.tsx`: page 0 turnaround + cast, page 1 expressions, page 2 a lineup; `light` studio · day · night · lamp) and compare it with `docs/toon_reference.webp` before animating. `kit/character/toon/test/` renders the look under all three lights.
- Unit: D (the skeleton's unit). The characters hang from the set in a group scaled to `D_SCALE` = **0.6** for toons (≈ 1.45 m tall). The toon body sits `toonDrop()` lower than the pose's hips (v6/v5 `V5.drop`, v3 0.05 D, v2 0.23 D); hand targets move down with it, so poses written relative to the hips just work. For an exact contact with an object (a rail, a rock, a rope) set `handsWorld: true` on the pose. Switching between poses of different kinds (walk → run → push → cheer) always blends over 6-8 frames (`blendPose` in `shorts/toon_demo/acting.ts`): never a snap.
- Built in: two-bone IK with planted feet (the kit skeleton), clothes painted around the torso plus 3D collar/sleeves/coat tails/gear, a face decal redrawn from the `Face` (every `faceChange` blend works), view-space ink outline, shoes oriented by the feet.
- To see the skeleton: the `PirateShipSkeleton` composition, the `skeleton` prop, or `setSkeletonDebug(true)` from `kit/character/debug.ts`.

### Step 5. Animation → `references/acting_and_poses.md`
- A pose is a pure function of the frame (`shorts/_template/acting.ts`): same frame in, same pose out. Beats and windows
  (`beats(SENT, BEAT_S, GROUPS)`): open a group's window 20-40 f before the camera arrives and close it after it leaves.
- Tools (`actingKit`): `stance()` (weight on one leg, breath, blinks), `walker()` (planted feet, one step per `STEP_F` = 10.6 f;
  anything that follows a walker — the camera, footstep cues — uses the same `WALK` numbers), `camTurn()`, `talk()` (one mouth shape per syllable from the word times), `blinkAt()`, `faceChange()`, `ramp()`/`mix3()` for gestures.
- Every action: anticipation, strike, settle. Chain reactions: body, then head, then arm, then the object. Breathing and a blink every few seconds: nobody freezes.
- Hands on things: compute the contact point from the object's real shape (a function in `layout.ts`), never by eye.
- The big gag: silence, charge, hit, a wave, and the world reacting. The hero faces the camera; the people it hits are framed at their own height.

### Step 6. Camera → `references/camera_and_cuts.md`
- The camera is a pure function of the frame: `camAt = filmCamera(CAM_KEYS)` in `layout.ts`. Write keys with `shot.closeUp /
  medium / wide / lowAngle / crane / aerial / overShoulder / at` and `follow(...)` at `wordOf(...)` frames; adapt the moves to the
  new script with the rules in `kit/film/direct.ts`, never copy the benchmark's keys.
- Default: NO cuts. Put every place on one connected map (sets side by side, open sides toward the camera path) and fly
  between them with `kit/camera_path.ts`: one key per thing the narration names, on that word's frame (`wordOf`), looking
  at it. Characters live in time windows around their beat, not in shots (`liveBeats`).
  Then measure: `npx tsx shorts/<name>/checks.ts` (`filmChecks` + `storyChecks`) must end in `ALL FILM CHECKS PASS` and
  `ALL STORY CHECKS PASS` (a camera key on every story beat, nothing secret framed early, nothing withheld shown early): 0 cuts (fast flights
  declared as `SWEEPS`), speed, framing (declare intended empty stretches in `allowEmpty` with a reason), and an `openings`
  entry for every opening the camera flies through. Then the stills loop: `scripts/stills.mjs` at every key and between keys,
  look at the sheet, fix the biggest fault, repeat until nothing is clipped, empty, behind a head or through a wall.
- Moving in almost every frame, but slowly; slow pushes towards a face.
- Fisheye only on purpose (vertical field ≤ 112°); roll ≤ 18°.

### Step 7. Checkers, before any long render → `references/known_errors.md`
- `npm run check` measures the camera (cuts, still frames, roll, field, pace) and every contact (hand ≤ 1 cm from its object and never 3 mm inside, planted feet that do not slide, ≥ 3 cm of air between bodies and props). Fix the numbers and run it again until every line says PASS.
- Every character is placed in every section where its place is on screen. Nothing vanishes: it leaves, falls or flies out of frame. Anything laid over a surface sits ≥ 4 cm above it (or it flickers). Marks on faces are checked on 1080 crops.
- After a test render WITHOUT captions (they change on every word and would count as pops; see the `PirateShipNoCaptions`
  composition): `python checkers/flaw_scan.py video.mp4 outdir --meta flaw_meta.json` (flicker and pops). Look at every
  sheet; intended events (a blink, a step) go in the meta file as `planned`, like `examples/pirate_ship/flaw_meta.json`. If your scene logs collisions, `checkers/hit_scan.py` with `cam_dump.cjs` lists the ones the lens sees.

### Step 8. Render, sound and delivery → `references/sound_and_subtitles.md`
- First measure the cost: render 10 frames at 540x960, multiply, and tell the user the total before the full render.
- `npx remotion render <entry> <Composition> out/<name>/<name>_en.mp4 --crf=16 --gl=angle --concurrency=2 --timeout=120000 > logs/render.log 2>&1`
  (`--gl=angle` renders on the graphics card; without it the browser draws in software and a 3D scene can time out. On a
  computer without a graphics card use `--gl=swangle` and `--concurrency=1`.) Rendering in batches: start each batch 5 frames early and drop them (the first frames of each browser tab may come out with a different light).
- Keep one render without subtitles: another language is a new subtitle track over the same frames, never a new render.
- Sound: `sfx.ts` (like `shorts/_template/sfx.ts`) → `npx tsx scripts/export_cues.ts <name>` → `npx tsx scripts/emotion_cues.ts <name>` (emotion vocals from the faces; re-run after any acting or camera change) →
  `.venv312/bin/python -I audio/sfx_earshot.py --cues shorts/<name>/sfx_cues.json --voice public/<name>/voice_en.wav --out out/<name>/<name>_mix.wav --vox shorts/<name>/vox_cues.json`,
  then copy the mix to `public/<name>/mix_en.wav` and set `audio` in the `FilmSpec`. Cue times come from the animation code (frame / 30), never typed by hand. `audio/sound.py` mixes the voice untouched, effects on their frames, music about 20 LU under the voice. Effects come from earshot (`audio/sfx_earshot.py`: a cue sheet in TS like `shorts/alcatraz/sfx.ts` → JSON → earshot design ids rendered, cached, faded, mixed; `earshot sounds --search WORDS` finds ids; prefer ids to words) or from the user's own CC0 library (`audio/sfxlib.py`); no effect that sounds like a voice. Cover impacts, actions, footsteps (events = step count), camera flights (whooshes sized to the move) and an ambience bed per place.
- One review pass: a contact sheet of the whole video, `flaw_scan.py`, the loop strip (last 12 frames + first 6), the loudness. Fix what is serious, once.
- Story evaluation (`references/storytelling.md` §7): score hook, stakes, curiosity gaps, head fake, re-hooks, pace, visual sync and
  payoff 1-5 in `shorts/<name>/EVAL.md`; fix anything under 4 once before delivery.
- **Stop 4:** hand over the files with a three-line summary: what passes and what does not, with numbers. Nothing is uploaded in this step.

### Step 8b. Hindi dub (second audio track) → `references/sound_and_subtitles.md`
- The channel is US-based: English is the video's own audio; Hindi is an extra audio track on the same video.
- `shorts/<name>/voice_hi.txt`: one Hindi line per English line, natural spoken Hindi (तुम register, short words, English loan
  words people say: सेल, स्टील, डिनर), sized to the English slot (≈ 3.5 words/s; check with the table `dub.py` prints).
- `.venv/bin/python -I audio/dub.py <name> --lang hi --voice <chosen voice>` → the whole script spoken in ONE Gemini request (free tier: 10 a day), cut into lines with Whisper (`audio/align_lines.py`, implausible breaks re-cut at pauses; check the pieces by transcribing them), each placed at its
  English sentence start (SENT), sped up ≤ 1.3× only if needed (lines it lists as TOO LONG: shorten and run again — every re-run of a changed script is a new
  one-take request that re-paces ALL lines, so when only a line or two still run long and an earlier line left slack, re-run with the
  same text and `--lead 5:0.85,6:0.85` (start those lines that many seconds early; no new request); takes are
  cached), effects mixed under it as for English → `out/<name>/<name>_mix_hi.wav` and `out/<name>/<name>_dual.mp4` (both tracks).
- The captions stay English (burned in). YouTube: Studio → the video → Languages → Add dub → Hindi → upload `out/<name>/<name>_mix_hi.wav`
  (the Data API cannot add audio tracks). The dual mp4 is for players and other platforms.
- Choosing a voice: `python3 -I audio/voice_samples.py --lang hi --text-file shorts/<name>/voice_hi.txt --out out/_voices/hindi_voices`
  renders a sample in every Hindi-capable voice (114 Hindi library voices + 30 multilingual) with a page to listen
  (`out/_voices/hindi_voices/index.html`). The chosen voice is remembered in memory; ask only once.

### Step 9. SEO metadata and the YouTube upload → `references/youtube_upload.md`
- The YouTube skills are installed in this project (`.claude/skills/yt-*`, from github.com/jakeschincariol/youtube-agent-skill, MIT;
  pristine copy in `vendor/youtube-agent-skill`). They read the channel voice in `~/.claude/youtube/voice.md`.
- Metadata lives in `shorts/<name>/youtube.json` (the template has the fields). Write it with `/yt-package` (ten titles, run
  through `title.py`, keep the best; thumbnail words differ from the title) and `/yt-seo` (first two description lines carry the
  words of the three target `queries`; ≤ 15 tags for spellings and names; `#Shorts`). Never invent a number, date or record; a
  title that names a duration must match the video. Category 27 (Education), `madeForKids` false, `privacyStatus` private.
- **Metadata style = Rick's Clips (@RicksClips3000), measured 2026-12-13 on 35 Shorts**: the title carries everything
  (25-45 chars, Title Case, no emoji, no number needed): `Why <thing> <surprising fact>` · `How <small thing> <big result>` ·
  `The <object> That <did something odd>` · `This <thing> <verb>`. Description = the title again, nothing else. No tags, no
  hashtags. Category Entertainment (24). `"metadata_style": "ricks"` in youtube.json makes the linter check this.
- `python3 scripts/youtube_meta.py <name>` lints it (YouTube limits, the query test, the title linter). Must say OK.
- `.venv/bin/python scripts/youtube_upload.py <name>` is a dry run that prints exactly what would be sent.
- **Stop 5:** show the user the title, description, tags and privacy and ask, naming the video and the channel, whether to upload.
  Only on their yes: `.venv/bin/python scripts/youtube_upload.py <name> --yes` (add `--privacy` / `--publish-at` only as they said).
  It checks the signed-in channel equals `channel` in youtube.json (default `@plottwist2407`), uploads by the official YouTube Data API (resumable, retries), refuses a second upload of the same short, and records the
  id and link in `shorts/<name>/youtube_uploaded.json`. One yes covers one upload. The user's sign-in (`--auth`) is theirs to do.


## Long-form 16:9 (since 2026-12-17, `shorts/rickenbacker/`, 5:09)
The same kit makes a 5-minute 1920x1080 film: `WIDTH/HEIGHT` in the short's `layout.ts`, ~1,070 words at `--wps 3.45`, one continuous camera across 8 sets placed up to ~1.3 km apart on one map (the sky domes follow the camera). Machines added to `kit/real` (b17, kingfisher, ptboat, spad, dc3, racer: `gen_*.py` in `kit/real/models/`) and props (orange, slice, flaregun, fish, gull, shirt, medkit, envelope, octant, medal, handset) in `kit/film/props.ts`. The 60 s script rules in `script_check.py` (word count, hook length, subscribe) do not fit long-form: read its FAILs, do not chase them. No #Shorts in the description.

## Rules that are never broken
- Characters are the approved 3D toons (`kit/character/toon`), seen from any angle (the face turns with the head); outlines thick, colours flat and bold, materials matte (look v6: flat white face, no neck, stick limbs, same-hue cel shadow on clothes, thick ink; no plastic shine). The flat cards only when the user asks for that look.
- Characters and foreground sharp (the `vq1` depth of field blurs only what is behind the focus). Varied colour, no sepia cast; no purple or dirty-pink cast on walls and skies.
- Word-by-word subtitles always on. No on-screen text except signs that belong to the world. No call to action.
- Music very low; no sound effect that sounds like a voice.
- What the user approved is not touched again. At most two rounds per piece, and only for serious faults.
- Study a style by measuring it; never copy another channel's scripts, characters, shots, frames, voices or sounds.
- Every short uses the storytelling engine (`references/storytelling.md`); every fact the voice says has 2 sources in `story.json`.
- The answer is never shown before its word: not by the camera (`SECRETS`), not by the animation (`WITHHELD`).
