---
name: cartoon-shorts-kit
description: Create cartoon Shorts and animated stories for @plottwist2407 with bean characters designed for each story (role-appropriate outfits, hairstyles and accessories), character and frame approvals, continuous 3D camera, English narration, synchronized Hindi MP3, cleanup and YouTube SEO. Use for cartoon shorts kit requests, scripts and story production.
---

# Cartoon shorts for @plottwist2407

## Required workflow for every new story
Read [the owner's preferences](references/owner-preferences.md) and [channel workflow](references/channel-workflow.md) first. It takes precedence over older examples and templates. Leave finished projects unchanged.
1. Design the people of **this** story: `npx tsx scripts/cast_short.ts <name>` reads the narration, makes the one called "you" the channel's fixed main character (`kit/character/lead/lead.ts`, never restyled) and gives everyone else hair, clothes, colours and accessories for their role, gender and scene ([wardrobe](references/wardrobe.jpg); requested by the channel owner on 2026-12-26). Supporting people never repeat the look of the last films. Ren, Dew and Pip (`references/bean-cast.png`) stay available when the user asks for them by name. Show the complete character contact sheet and **wait for approval**.
2. Show numbered frame contact sheets for the entire narration and **wait for separate approval**.
3. Only then produce English narration and the full video.
4. Make the synchronized Gemini Hindi MP3 for manual upload.
5. Verify and clean episode-specific temporary files, including every test frame, sheet and draft. Only `youtube_metadata.txt`, `final_english_video.mp4` and `hindi_audio_track.mp3` belong in `out/<name>/final/`, and only these three are delivered.
6. The YouTube metadata comes first: right after the script is approved, write `youtube.json` with yt-package and yt-seo and run `python3 scripts/youtube_txt.py <name>`. Upload the English video once, only when authorized.

The short is a small fable about something real: a hook that tells what someone did, one big exaggeration, an ending that
loops into the first frame. **Every topic goes through the storytelling engine (`references/storytelling.md`) without being
asked:** Stakes, the Big Question, the Head Fake and the Re-Hook, measured on six Rick's Clips Shorts
(`teardowns/ricksclips-style/teardown.md`), applied to the script AND to the camera, acting and world, and measured by two
checkers (`checkers/script_check.py` on the text, `storyChecks` in every short's `checks.ts`). The characters are 3D beans (`kit/character/bean`) and
the world is built in code with three.js and turned into video by Remotion, frame by frame.

## THE LOOK of every new short (the owner's yes, 2026-12-27)

For realism revisions use **Fix → Render → Compare → Improve → Lock**. Preserve the original frames, character rig, timing and camera. Compare matched stills at identical resolution from before the event, peak action, contact and recovery. Inspect the full frame and the contact crop. Check for sliding props, clipped glass, stretched flow, excessive foam and repeated textures. Re-render affected samples after corrections. Lock the tested code and reference frames only after the environment scan and film checks pass. A technical lock leaves the owner's preview approval pending.

For upscale waterfront homes, use coordinated masonry, reveals, metal flashings, curtains, inhabited interiors and warm practical lights. Keep wear proportional to maintenance. See `references/environment.md` section 3 and `shorts/flood_house/{finish,flow,pump}.ts` for tested examples. Refit world coordinates, water levels, reach and timing to the new scene.

Reference film: `shorts/holey_fence/`. The owner called it perfect and wants every video in the same structure, texture, colours, objects and movement. The template has it built in; whichever agent works here, the result must look the same.

- **Only people are drawn.** The world is real: `quality: "real"`, `hours: ["alpine", "night"]`, `sea: false`, `RealWorld` (`kit/real/world.ts`), own objects from `pbr(...)` and `surface(...)` with rounded, worn edges. No outline, no flat paint on the world.
- **People live**: keys on words (`kit/film/people.ts`) and `withLife` (`kit/character/life.ts`). See the last section of `references/acting_and_poses.md`.
- **Main character**: always the same, open red check shirt, white PLOT TWIST 2407 tee, blue jeans, black hair ([picture](references/channel-lead.png)). Tell the story to "you" and the casting puts him in.
- **One continuous camera**, captions at the bottom (`captionBottom: 150`), music by mood plus an effect for every action.
- `Film.tsx` of the template is the picture setting: change nothing in it. `checks.ts` must say `ALL LOOK CHECKS PASS`.
- Before frame approval put your frames beside frames of `holey_fence`. Wait for the owner's yes before voice and full render. Judge 10-20 s with sound before the full render.
- Finished films keep their own look (`cinema`, `vq1`, `v1`). `kit/cinema/` belongs to them.

## THE BENCHMARK for camera and storytelling (no need for the user to ask again)
`shorts/alcatraz/` (63.4 s, accepted by the user) remains a reference for storytelling and camera. For picture, acting and sound the reference is `shorts/holey_fence/`.
New shorts draw their cast as beans (`characters: "bean"` in the FilmSpec, set by the template and by `new_short.mjs`). The template supplies motion and scene scaffolding.
**For any new topic: `node scripts/new_short.mjs <name>`, then replace the story. Never start from `examples/pirate_ship/`.**
What every new short inherits without being told:
| | the benchmark way | where it lives |
|---|---|---|
| Camera | ONE continuous camera, 0 cuts. Every place on one connected map; the camera flies between sets. One key per thing the narration names, on that word's frame; monotone spline (no overshoot), eased yaw/pitch aim that settles on each subject; handheld drift ~1 cm on the ground, more when high; roll ±0.5° | `kit/camera_path.ts`, `kit/film/direct.ts` (`shot.*`, `follow`, `filmCamera`, `clock`) |
| Direction | hook close-up on frame 0 → pull back on the place's word; reveals pull back so the whole thing is in frame on its word; leave small sets by craning up, enter through their open side; moving subjects followed with keys from the same function that moves them; end on an aerial pull-back | rules 1-8 at the top of `kit/film/direct.ts` |
| Scene loop | day→night blend, fog/shadow reach/near plane that follow camera height (no jumps), sea with drift and shore foam, a floating actor riding the waves, prop pool | `kit/film/Short.tsx` (a short only gives a `FilmSpec`) |
| Picture | **`real` (since 2026-12-27)**: photographic light, contact shadows, restrained bloom, background focus. Finished films keep their pins. | `kit/film/quality.ts`, `kit/film/lights.ts` (`alpine`) |
| World | **`RealWorld` (since 2026-12-27)**: real sky, mountains, snow, conifers and leaf trees, houses, sea, vapour; nothing outlined; own objects from `pbr` and `surface`. The painted land (`kit/land.ts`, `kit/anime3d.ts`, `kit/set_dressing.ts`) is only for older films | `kit/real/world.ts`, `kit/real/pbr.ts`, `kit/real/land.ts`, `shorts/_template/sets.ts` |
| Environments | **automatic since 2026-12-26**: every place of the narration is planned (`env.json`) and built with displaced ground, PBR surfaces, natural placement, layers, weather and light in the air; rooms come furnished | `references/environment.md`, `kit/env/` |
| Characters | People designed per story: 32 roles (student, college, teacher, doctor, nurse, business, police, chef, farmer, builder, pilot, elder, kid, …) for girls and boys, 19 hairstyles, 22 garments, 11 hats, 11 accessories; one frozen look per person for the whole film; painted faces with nine moods, ink outline, rim light, planted feet. | `scripts/cast_short.ts` → `shorts/<name>/cast.json`, `kit/character/bean/casting.ts`, `look.ts` |
| Acting | keys on words, a new act every 1 to 1.5 s, walking and climbing with planted steps, then `withLife` so that nobody freezes | `kit/film/people.ts`, `kit/film/acts.ts`, `kit/character/life.ts`; turns, sitting, jumps: `Performer` in `kit/character/bean/moves.ts` |
| Graphics | captions: **ONE word at a time (default since 2026-12-15, Rick's Clips measured)**, heavy white uppercase, dark stroke, a 4-frame pop, ~70 % height; finished shorts pin `captionWords: 4` (the older ≤ 4-word chunks, spoken word yellow); painted signs are the only other text | `kit/film/Captions.tsx`, `kit/film/sign.ts` |
| Sound | effects computed from the animation's own frame numbers, a composed score with a mood per part of the story; frame 0 lands on a sound; 48 kHz, −14 LUFS | `shorts/<name>/sfx.ts` → `scripts/export_cues.ts` → `audio/foley.py` → `audio/film_mix.py` (`moods.json`); earshot where it is installed |
| Emotion sounds | **since 2026-12-15**: laughs, giggles, gasps, sighs, grunts read off the characters' own faces (no hand keys): the gasp peaks 1 f after the face pops, the laugh starts on the first laughing frame and stops with it, the sigh 4 f after the face falls; levelled 10-24 LU under the narration by face size, panned to the face; off-screen faces stay silent; a crowd gets one voice. The body moves with its own sound (mouth and shoulders on every "ha", jolt on the gasp, sink on the sigh). 20 AST-verified clips (male A / female F; `export VOICES` in cast.ts) | `scripts/emotion_cues.ts` → `vox_cues.json` → `sfx_earshot.py --vox`; film: `withVox` (`kit/sound/`) |
| Real machines & nature | **since 2026-12-15** (ghost_army): any machine the story names is a realistic Sculta-modelled mesh with weathered PBR paint, rubber, steel and glass (dust, mud, chips in the shader), never a box-and-cylinder cartoon; open country gets a dense forest, natural meadow with worn earth, mud under vehicles, boulders and a natural shore (no bare green lawn). Characters stay toon. | `kit/real/real3d.ts` (`realModel`, `forest`, `meadow`, `mud`, `naturalShore`), `kit/real/vehicles.ts` (`realVehicle`), `scripts/glb2json.mjs`, `references/real_vehicles.md` |
| Town | streets and villages of `RealWorld` bring real houses; the pastel town (`kit/town/`) belongs to older films | `kit/real/world.ts` (`house`) |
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
  facePant), trembling, reactions 2-3 frames after each strike. Carry the camera through the attack using the same continuous spline. Place keys on impacts and check every transition.
- **Realistic threats** next to the bean hero (kit/real/croc.ts: scales, wet skin, teeth, eyeshine, a bending spine); physical
  effects (kit/film/fx.ts: splash, ripples, splinters, dust, embers, steam); leaves that sway.
- **Fear sound** (`shorts/<name>/fear.ts` → `scripts/export_fear.ts` → `audio/fear_mix.py`): the creature's hiss / bellow /
  snaps; the hero's scream / gasp / yell / pant IN THE BACKGROUND (8 % slower, ducked 16 dB under every narrator word — they
  never cover the narration); a low score with a stab on every attack. The Hindi dub: `fear_mix.py <name> --lang hi`.
- **Subtitles at the very bottom** (`captionBottom: 150`). Frames first: a stills sheet (one frame per key line) is approved
  before the voice and the render. Before any long render `npx tsx scripts/pose_scan.ts <name>`; after it
  `sh scripts/black_scan.sh out/<name>/final/final_english_video.mp4` (no camera inside a wall).

## SURVIVAL COMEDY, TWO LANGUAGES (since 2026-12-17: `shorts/zombie_dhaba`, `daadi_achaar`, `black_friday`)
"How to survive X" comedy: an over-the-top enemy with ONE rule ("granny never misses", "Debbie always gets the last TV"), escalation, a
head fake, and a twist that turns the enemy's own rule against them; gaalis uncensored when the user asks. Same fear engine and
attack window as the survival episodes (continuous tracking throughout). Apply the same two approvals, English film and synchronized Hindi audio.
- Kit pieces added: 10 zombie types (`zombie:` classic · decayed · radiation · mutant · fire · frozen · swamp · infected · armored · boss,
  `torn`), outfits `saree`, `vest`, `hazmat`, `firefighter`, `puffer`, `biohoodie`, `skirtLen`/`skirtFlare` (saree, shorts, towel),
  `glasses: false`, the glasses `glint` face ("assassin mode"), props chappal · belan · jar · needles · needle · phone · chaddi; fear_mix
  creatures `groan` · `crowd` and in-world music (`music: [{ kind: "dj" | "ring", … }]`).
- Library effects that are voices (`crowd/cheer`, `scream/person`) break the no-voice-effects rule: build crowds from many footsteps.

## Working rules (they save usage and rounds)
1. Read only the reference for the step you are in. Never read the whole kit or the same file twice.
2. Files over ~300 lines: `grep -n` and line ranges, never the whole file.
3. Start every short with `node scripts/new_short.mjs <name>` (a copy of `shorts/_template/`, same depth so `../../kit/`
   imports work) and change only that short's files. A technique that a short invents and that any short could use goes into
   `kit/` (and this file), so the next short gets it for free; the benchmark must still pass `npm run benchmark:checks` after.
4. Never open a frame at full resolution: make a contact sheet ~800 px wide and look at it once; crop only the detail you judge.
5. Measure before looking: run the checkers first; look at the image when a number fails or for the final review.
6. Logs go to a file; show only `tail -5` plus `grep -iE "error|warn"`. Nothing that prints more than ~40 lines.
7. Tests at 540x960 (`--scale=0.5`). One English video render plus a Hindi audio mix.
8. One review pass at the end, no QA loops. Fix what is serious, re-render only if needed, deliver.
9. The only plan document is the production sheet (`references/production_sheet.md`).
10. Keep work files and contact sheets outside `out/<name>/final/`. Follow the three-file delivery rule above.

## One builds, one judges · notes become tests
- **Never judge your own work.** After each piece (the set still, each block of shots, the final cut), a separate reviewer
  looks at it: a subagent with a fresh context in Claude Code, or a second model if the user has one. It compares the
  picture with the spec, the production sheet and the measured targets in `references/`, and sends back ONE list of fixes.
  The builder fixes that list; at most two rounds per piece.
- **Every note from the user becomes a test.** Write it as a numbered rule in `shorts/<name>/RULES.md` and, wherever it can
  be measured, as a check in that short's `checks.ts` that prints PASS or FAIL. Run every check before you call anything
  finished, and never say "done" on a FAIL.

## Review points
Get the complete cast approved first, then the full frame sheets. Bundle set stills into the latter. Other previews and checks are internal. Respect any additional reviews the user requests.

## What is in the folder
| Path | What for |
|---|---|
| `references/storytelling.md` | **the storytelling engine**: Stakes, Big Question, Head Fake, Re-Hook; three story shapes; visual rules; the process for a new topic; the checks; the evaluation |
| `references/story_examples.md` | six complete scripts with metadata and why each works |
| `references/metadata.md` | title, description, tags, thumbnail, vidIQ with few credits |
| `references/script.md` | idea recipe, script formula, the G checklist |
| `teardowns/ricksclips-style/teardown.md` | the six reference Shorts analysed beat by beat with timestamps (the evidence behind storytelling.md) |
| `references/production_sheet.md` | one row per sentence: action, face, camera, transition |
| `references/environment.md`, `kit/env/`, `scripts/env_short.ts`, `checkers/env_frames.py` | **3D places and backgrounds, automatic for every new short**: reading the script, 32 kinds of place (sky, space, open sea and launch pad included), surfaces, plants, weather, light in the air, props, validation in frames |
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
| `kit/character/bean/` | THE DEFAULT CHARACTERS (since 2026-12-26, ported from NoCodeHack's animation-engine, Apache-2.0): `casting.ts` (roles, script reading, uniqueness: `castFromScript`, `design`, `castProblems`), `look.ts` (hair, garments, hats, accessories), `beanStyle({ skin, body, clothes, hair, hat, ratio, look })`, `REN`, `DEW`, `PIP`; faces `B_NEUTRAL`… `B_SQUINT`; `Performer` (walk, run, turn, sit, stand, jump, crouch, hand cues, look); `BeanStage` for custom three.js films; `BeanCastSheet.tsx`; checks: `npx tsx kit/character/bean/test/bean_checks.ts` and `role_checks.ts` |
| `kit/character/lead/` | THE MAIN CHARACTER, the same in every video: `lead.ts` (his own face and hair; from the neck down the regular bean body with drawn clothes, `MAIN` in `kit/character/bean/casting.ts`: open red check shirt, white PLOT TWIST 2407 tee, blue jeans), drawn by `BeanStage` for style `LEAD` or a `cast.json` person with `bean.main`; sheet: `node kit/character/bean/test/cloth_sheet.mjs nineties` |
| `kit/character/toon/` | the characters of earlier shorts (toon and ric rigs, and the Spider Bed vector lead in `vector/`): kept so those films re-render unchanged; not for new shorts |
| `kit/character/head_ref.ts`, `expressions.ts`, `build.ts` | the older flat CARD characters (the Alcatraz short uses them: `characters: "card"`); only when the user asks for that look |
| `kit/film/` | the benchmark's film: `Short.tsx` (frame loop), `direct.ts` (shot vocabulary, follow keys, `filmCamera`, `clock`), `acting.ts`, `lights.ts`, `props.ts`, `Captions.tsx`, `CastSheet.tsx`, `sign.ts` |
| `kit/land.ts` | `buildLand(spec)`: the whole painted mainland from numbers; `treeBelt()` |
| `shorts/toon_demo/` | the approved 20 s character demo: turnaround, nine expressions, six outfits, run / push / cheer, pose blends at every switch |
| `shorts/holey_fence/` | THE REFERENCE FILM for look, acting and sound (73 s, the owner's "perfect", 2026-12-27) |
| `shorts/alcatraz/` | the benchmark for camera and storytelling: 63 s, one connected world, no cuts |
| `shorts/_template/` | the starter every new short is copied from (33 s, passes all checks); `scripts/new_short.mjs` copies it |
| `examples/pirate_ship/` | the original 10 s shot with cuts (kept for the `npm run check` self-test; not a starting point) |
| `checkers/` | `film_checks.ts` (the benchmark checks), `camera_check.ts`, `contacts.ts` (no render needed); `flaw_scan.py`, `hit_scan.py`, `cam_dump.cjs` (on renders) |
| `scripts/` | `new_short.mjs`, `frames.mjs` (chosen frames), `cast_sheet.mjs`, `story_sheet.py` (numbered sheets), `render_film.mjs`, `assemble.sh`, `stills.mjs` (older films), `export_cues.ts`, `emotion_cues.ts`, `fetch_assets.mjs` |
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
- **The story standard** (`storytelling.md` §0A, the owner's order of 2026-12-28) comes first and applies by itself: ask for the category when the request names
  none (six choices), hook + twist inside 5 s, setup, escalation with one middle twist, a final reveal that keeps the hook's promise, machines and nature acting on
  screen. Complete examples with the reasons: `references/story_examples.md`.
- **The first seconds** (`storytelling.md` §0): danger in the picture within 1 s, the first trouble in line 1 or 2 (by 5 s), line 2 never explains. The idea must be personal and specific before a script is written.
- Idea: a real mechanism with a spectacular or ridiculous side. Present 3-5 candidates in a table (mechanism, paradox hook, stakes,
  head fake, reveal view, payoff image, story shape A/B/C). Check every fact the voice will say in 2 independent sources (search);
  if a fact does not hold, drop it or change idea. Original stories only: the reference's shape, never its lines or topics.
- Script: hook "He + past-tense verb" or "If you X, Y", 150-245 words, the four techniques (stakes by 30 %, the big question held to
  58-75 %, a head fake at 29-71 %, a turn at least every 11 s), one big exaggeration, an image ending that pays off the hook.
- Beat sheet: `shorts/<name>/story.json` (copy of `shorts/_template/story.json`): stakes, big_question, head_fake, rehooks,
  mechanism, mocker, facts with sources, and per line what is shown, the camera, and what must stay hidden.
- `python3 -I checkers/script_check.py shorts/<name>` must end in SCRIPT PASSES before the script goes to the user.
- Mostly narrator: 0-4 short lines from characters, never a conversation.
- **Prepare the script and estimated timing.** Script into `shorts/<name>/voice_en.txt`, one sentence per line. Then `.venv/bin/python -I audio/make_timing.py shorts/<name>`
  (estimated timing) so the camera and acting can be built before any voice exists.
- After frame approval only. **English narrator = Gemini "Enzo"** (`en-us-enzo`, a deep West Coast storyteller; the channel's voice):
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

### Step 3. The set, with an internal test still → `references/environment.md` (first), `references/look_and_light.md`
- **Every place follows `references/environment.md` without being asked.** `npx tsx scripts/env_short.ts <name>` reads the narration and writes `env.json` (places, weather, hour, named things, techniques); build each one with `kit/env` as `shorts/_template/sets.ts` does, render stills, run `checkers/env_frames.py`. Read that file to the end first; `"own"` in `env.json` is only for what the kit does not have, and the checks refuse it as a label. It never touches the characters.
- Write the set's level spec first: every part with its detail, materials, lights and living elements. Then build it complete, once. Never build a basic version to improve later.
- `world.place` brings plants, props and stones; add what the story names, modelled and worn. Judge stills with the `real` picture, beside frames of `holey_fence`.
- All places on ONE map (`layout.ts` `PLACES`), in one `RealWorld`, every set visible all the time, open on the sides the camera
  enters from (colonnades, open fronts, roofs the camera can rise out of). Build sets like `shorts/_template/sets.ts` and
  `shorts/holey_fence/sets.ts`: `Builder`, `pbr`, `surface`, `sign`, `real`.
- Light: hours `["alpine", "night"]` with `storm` and `dawn` of `RealWorld`: a strong low warm sun with long crisp shadows, a cool fill. Night is cool and readable, never black. Light comes from sources you can see.
- Put everything in `layout.ts` as numbers (marks, sizes, timing, camera): the scene and the checkers read the same numbers.
- Check the set internally and include it in the frame sheets after cast approval.

### Step 4. The characters → `references/character_sheet.md`, `references/character_techniques.md`
- Complete the cast before making story frames. Run `npx tsx scripts/cast_short.ts <name>` after the narration is written. It reads the text: roles ("your teacher", "two students"), gender ("she calls", "policewoman"), and the scene (winter, beach, rain, wild, school, office). Read its list critically: put a missing person, a wrong guess or a trait the story names in `cast_add.json` (`[{ "id", "role", "gender", "set" }]`) and run it again with `--redo <id>`. A role that is not in `ROLES` gets a new entry in `casting.ts` with its own clothes, for girls and boys. Render the sheet (`CastSheet`, all pages), show the full cast and wait for approval.
- One look per person for the whole film: use `who(id)` from `cast.ts` everywhere and never build a style inside `acting.ts`. Never tie gender or glasses to a role: the script decides, otherwise the casting varies them. Skin is the same for all: the main character's warm skin on face and limbs (`WARM` in `kit/character/bean/mesh.ts`).
- Unit: D = one head width. The characters hang from the set in a group scaled to `D_SCALE` = **0.56** (a bean is 3.35 D ≈ 1.88 m tall, face 1.6 m up, hips 1.35 D). A hand is drawn exactly at its target, so props sit at `handR`/`handL` with no offset. Seat height: hips = seat top + 0.012 D (`Performer.sit` does it).
- Arms and legs keep their length: a target out of reach pulls the hips down or stops the hand. Keep a walking step under 1.4 D (0.78 m); longer steps are run automatically.
- To see the skeleton: the `PirateShipSkeleton` composition, the `skeleton` prop, or `setSkeletonDebug(true)` from `kit/character/debug.ts`.

### Step 5. Animation → `references/acting_and_poses.md`
- A pose is a pure function of the frame (`shorts/_template/acting.ts`): same frame in, same pose out. Beats and windows
  (`beats(SENT, BEAT_S, GROUPS)`): open a group's window 20-40 f before the camera arrives and close it after it leaves.
- Start from the template's `acting.ts` (`peopleKit` + `withLife`). For a special beat with `actingKit` keep `motion: "bean"`. `stance` and `walker` (with its running and wave arguments) cover simple beats; use a `Performer` with `perform(p, F, face, floor)` for any chain of actions, so one footprint list carries the whole beat and no foot can slide between them.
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
  entry for every opening the camera flies through. Then the stills loop: `scripts/frames.mjs` at every key and between keys,
  look at the sheet, fix the biggest fault, repeat until nothing is clipped, empty, behind a head or through a wall.
- Moving in almost every frame, but slowly; slow pushes towards a face.
- Fisheye only on purpose (vertical field ≤ 112°); roll ≤ 18°.

### Step 7. Checkers, before any long render → `references/known_errors.md`
- `npm run check` measures the camera (cuts, still frames, roll, field, pace) and every contact (hand ≤ 1 cm from its object and never 3 mm inside, planted feet that do not slide, ≥ 3 cm of air between bodies and props). Fix the numbers and run it again until every line says PASS.
- Every character is placed in every section where its place is on screen. Nothing vanishes: it leaves, falls or flies out of frame. Anything laid over a surface sits ≥ 4 cm above it (or it flickers). Marks on faces are checked on 1080 crops.
- After a test render WITHOUT captions (they change on every word and would count as pops; see the `PirateShipNoCaptions`
  composition): `python checkers/flaw_scan.py video.mp4 outdir --meta flaw_meta.json` (flicker and pops). Look at every
  sheet; intended events (a blink, a step) go in the meta file as `planned`, like `examples/pirate_ship/flaw_meta.json`. If your scene logs collisions, `checkers/hit_scan.py` with `cam_dump.cjs` lists the ones the lens sees.

### Step 8. After frame approval — render, sound and delivery → `references/sound_and_subtitles.md`
- First measure the cost: render 10 frames at 540x960, multiply, and tell the user the total before the full render.
- Picture: `node scripts/render_film.mjs <name>` (silent chunks in `out/<name>/render`, resumable, only the skies and textures of `public/` are bundled). Sound: `sfx.ts` → `npx tsx scripts/export_cues.ts <name>` → `.venv312/bin/python -I audio/foley.py <name>` → `.venv312/bin/python -I audio/film_mix.py <name> <voice 48 kHz.wav> out/<name>/mix_en.wav` (moods per sentence in `moods.json`). Join: `sh scripts/assemble.sh <name>`.
- The owner often records both voices. Resample to 48 kHz before mixing (24 kHz read as 48 kHz plays at double speed). Fit the Hindi takes to the English clock with `audio/dub_fit.py`, then the same mix.
- **Transcribe the finished mp4 and mp3** (whisper) and compare with the script before delivery.
- Keep caption-free tests only as temporary QA inputs.
- Where earshot is installed: `sfx.ts` (like `shorts/_template/sfx.ts`) → `npx tsx scripts/export_cues.ts <name>` → `npx tsx scripts/emotion_cues.ts <name>` (emotion vocals from the faces; re-run after any acting or camera change) →
  `.venv312/bin/python -I audio/sfx_earshot.py --cues shorts/<name>/sfx_cues.json --voice public/<name>/voice_en.wav --out out/<name>/<name>_mix.wav --vox shorts/<name>/vox_cues.json`,
  then copy the mix to `public/<name>/mix_en.wav` and set `audio` in the `FilmSpec`. Cue times come from the animation code (frame / 30), never typed by hand. `audio/sound.py` mixes the voice untouched, effects on their frames, music about 20 LU under the voice. Effects come from earshot (`audio/sfx_earshot.py`: a cue sheet in TS like `shorts/alcatraz/sfx.ts` → JSON → earshot design ids rendered, cached, faded, mixed; `earshot sounds --search WORDS` finds ids; prefer ids to words) or from the user's own CC0 library (`audio/sfxlib.py`); no effect that sounds like a voice. Cover impacts, actions, footsteps (events = step count), camera flights (whooshes sized to the move) and an ambience bed per place.
- One review pass: a contact sheet of the whole video, `flaw_scan.py`, the loop strip (last 12 frames + first 6), the loudness. Fix what is serious, once.
- Story evaluation (`references/storytelling.md` §7): score hook, stakes, curiosity gaps, head fake, re-hooks, pace, visual sync and
  payoff 1-5 in `shorts/<name>/EVAL.md`; fix anything under 4 once before delivery.
- Verify the English film and continue to the Hindi mix.

### Step 8b. Hindi audio, verification and cleanup
Use `audio/dub.py <name> --lang hi --voice hi-in-storyteller-1 --no-mix` on the final sentence clock. Fix overlong lines and mix the same timed effects and music under Hindi. Encode with `ffmpeg -i <mix_hi.wav> -ar 48000 -c:a libmp3lame -b:a 256k out/<name>/final/hindi_audio_track.mp3`. Follow the channel workflow for verification and cleanup before upload.

### Step 9. SEO metadata and the YouTube upload → `references/youtube_upload.md`
- The YouTube skills are installed in this project (`.claude/skills/yt-*`, from github.com/jakeschincariol/youtube-agent-skill, MIT;
  pristine copy in `vendor/youtube-agent-skill`). They read the channel voice in `~/.claude/youtube/voice.md`.
- Prefer actual @plottwist2407 history when the global profile belongs to another channel. Follow the channel workflow for ten titles, three queries, description, thumbnail and tags. Set Entertainment (24), private by default. Use `shorts/<name>/youtube.json` with the final English file path.
- `python3 scripts/youtube_meta.py <name>` lints it (YouTube limits, the query test, the title linter). Must say OK.
- `.venv/bin/python scripts/youtube_upload.py <name>` is a dry run that prints exactly what would be sent.
- Verify @plottwist2407 and the upload receipt status. With episode authorization run `.venv/bin/python scripts/youtube_upload.py <name> --yes` once, respecting user visibility settings. Otherwise show metadata and request authorization. Leave Hindi for manual upload.


## Long-form 16:9 (since 2026-12-17, `shorts/rickenbacker/`, 5:09)
The same kit makes a 5-minute 1920x1080 film: `WIDTH/HEIGHT` in the short's `layout.ts`, ~1,070 words at `--wps 3.45`, one continuous camera across 8 sets placed up to ~1.3 km apart on one map (the sky domes follow the camera). Machines added to `kit/real` (b17, kingfisher, ptboat, spad, dc3, racer: `gen_*.py` in `kit/real/models/`) and props (orange, slice, flaregun, fish, gull, shirt, medkit, envelope, octant, medal, handset) in `kit/film/props.ts`. The 60 s script rules in `script_check.py` (word count, hook length, subscribe) do not fit long-form: read its FAILs, do not chase them. No #Shorts in the description.

## Rules that are never broken
- Check the bean cast from front, profile and back. Check foot plants, wrist contacts, blinks and expressions at the action peaks. Use toon characters or flat cards only when requested.
- Characters and foreground sharp (the `real` depth of field blurs only what is behind the focus). Varied colour, no sepia cast; no purple or dirty-pink cast on walls and skies.
- Word-by-word subtitles always on. No on-screen text except signs that belong to the world. No call to action.
- Music very low; no sound effect that sounds like a voice.
- What the user approved is not touched again. At most two rounds per piece, and only for serious faults.
- Study a style by measuring it; never copy another channel's scripts, characters, shots, frames, voices or sounds.
- Every short uses the storytelling engine (`references/storytelling.md`); every fact the voice says has 2 sources in `story.json`.
- The answer is never shown before its word: not by the camera (`SECRETS`), not by the animation (`WITHHELD`).
