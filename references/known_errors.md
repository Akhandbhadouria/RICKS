# Known errors (symptom → cause → fix)

Purpose: every row came from a real failure; read it when setting up a project and again at review.

## Environment and render
| Symptom | Cause | Fix |
|---|---|---|
| The EffectComposer draws nothing | newer library versions | use the exact versions pinned in the kit's `package.json`; `npm install --legacy-peer-deps` |
| Black screen or WebGL error on a machine without GPU | Chromium without GPU | `--gl=swangle` (WebGL on the CPU). If there is no WebGL at all, it cannot render on that machine: tell the user |
| The render never finishes | one minute of 1080x1920 video on the CPU is very slow | first time 10 frames at 540x960 (`--frames=0-9`), compute s/frame × total × 1.3 before launching; if it does not fit, tell the user the number |
| Disk full | every bundle copies `public/` to the temp folder | keep only what the video uses in `public/`; delete old bundles at the end |
| Two languages rendered at once: one dies with SIGTERM | both bundle at the same time | one language, then the other, never in parallel |
| Remotion writes a silent audio track | render without audio | when muxing: `-map 0:v:0 -map 1:a:0` |
| `tsc` breaks on draft files | stray `.ts` files inside `out/` | name drafts `.txt` |
| `ENOSPC: no space left on device` while bundling | every `bundle()` leaves a `remotion-webpack-bundle-*` copy (with `public/`) in the system temp folder | `scripts/stills.mjs` now deletes its own; for old ones, with no render running: `find "$TMPDIR" -maxdepth 1 -name 'remotion-webpack-bundle-*' -mmin +60 -exec rm -rf {} +` |
| `Frame NaN is not finite` from `stills.mjs` | zsh does not split `$FRAMES` into words | `${=FRAMES}` in zsh, or type the frame numbers |
| earshot `KnobError: pitch 1 (1 Hz)` | a cue's `pitch` is a note in Hz, not a ratio | use `rate` (playback speed ratio) to make a sound higher or faster |
| Gemini one-take reads slowly (raw < 2.6 words/s) and `voice_prep --wps 3.6` says tempo > 1.2 | the voice is sped up too much and sounds rushed | fit at `--wps 3.45` (the story checker's PACE floor is 3.4) |
| A Hindi retake fixes the long lines and breaks others | a changed script is a new one-take request that re-paces every line | when only a line or two overrun and an earlier line left slack: same text, `audio/dub.py … --lead 5:0.85,6:0.85` (no request) |

## Engine
| Symptom | Cause | Fix |
|---|---|---|
| A second-language render crashes on one frame with `createLinearGradient non-finite` | a retimed cut gives fractional frames (`canon(f)`); an array indexed with a decimal gives `undefined` → NaN | `Math.floor` on every index by frame, phase or step |
| Black squares | NaN in an effect or in the sound | find the division or the index; never a zero-length fade or tail |
| One frame with a big black square (snow train, f14 and f47) | one NaN pixel of a fabric material, spread by bloom and blur; `blackdetect` misses it because only part of the frame is black | fixed in kit: the guard pass after `RenderPass` in `kit/film/postfx.ts`. Still scan the finished film for solid near-black areas, not only for black frames |
| Blotches on a varnish or lacquer layer | `polygonOffset` −1/−1 loses the depth test | `polygonOffset` −2/−24 |
| Ink lines flicker on cars and smooth objects | crease lines on noisy normals | only silhouette and depth-jump lines, smoothed normals, minimum roughness on the specular |
| "The lamp flickers" | animated intensity by default | fixed lights; only flames flicker ±4 % |
| First frame of a cross-fade burnt to white | the fade's start | check the frames of every transition |
| Huge flares and blotches at the edge | shiny props within 2 m of the lens | move the camera away; the foreground frames, it never sweeps |
| A hit lands on another word | the hit's word is not in `words_<lang>.json` | list the beats whose word was not found; fix the word or the beat |

## Image
| Symptom | Cause | Fix |
|---|---|---|
| A still is one flat dark colour | the camera is INSIDE a box (a post, a rail, a sign) | print `camAt(f).pos` and compare with the set's numbers; move the key or the part. Keep ≥ 0.5 m from every post a key sits near |
| A dark slab fills a third of a fly-through | a sign or board on posts seen edge-on / from behind | mount signs high on a structure facing the camera path, not on posts beside it |
| A moving machine (gantry, crane) sweeps through the camera | it starts or ends where the camera waits | run it away from the camera's keys; park it at the far end |
| A faint dark blur just outside a close-up head (quality `vq1`) | the background depth of field gathers the thick ink into the blurred background | known limit of `vq1`; invisible at phone size. If a still shows it clearly, push the camera's focus `Q.focus` further or use `quality: "v1"` for that short |
| A new short looks bare or flat next to its stills from before | it was built for the `v1` picture | dress every stop with `kit/set_dressing.ts`; judge stills with the default `vq1` |
| A strip flickering in a corner or on the floor | two faces on the same plane (z-fighting) | walls 6 mm shorter, slabs 1 cm above the floor, decals at 3-4 mm |
| Sky or a cut wall visible inside an interior | the set was closed only for the first camera key | check the whole camera path |
| Empty or model-kit background | everything dressed the same, or nothing | dress what each shot's camera sees; ≥ 2 living things per shot |
| Copy-paste panels | the same piece unvaried | ±5 % value, ±3° hue, rotation and scale from a fixed seed |
| Texture looks like dirt | strong texture on smooth painted surfaces | calm smooth surfaces; strong texture only on wood, rock and joints |
| Milky glass | glass with roughness or haze | clear, ~4 % haze; what is behind stays visible |
| Sepia or single-colour image | warm light without a cool counterpoint | colour families (`look_and_light.md` §1): no family > 80 % in a wide shot |
| Black or purple night | no visible sources; badly tinted fill | ≥ 2 sources in frame (≥ 3 outdoors), cool and warm; black ≤ 3 % |
| Dull or over-tinted face | the card receives all the light of the place | raise the character's tint/shade gain; a limited coloured light near the face |
| Sign washed out by the light | text with a lit material | emissive text |
| Twinkling motes | many, small and fast | few, big and slow |
| Blur in the centre ("zombies") | aperture or depth blur on | depth blur off; everything sharp |
| Flicker or one-frame pops in the final video | a piece appears, vanishes or blinks | `checkers/flaw_scan.py` on the render; look at every sheet |
| A character inside a set piece | stage positions or paths collide | debug render with HIT logging + `checkers/cam_dump.cjs` + `checkers/hit_scan.py` |

## Characters
| Symptom | Cause | Fix |
|---|---|---|
| Hand passing through an object or the face | pose reused with another object or distance | change the pose, the placement or the object size |
| An object "in the hand" floats | not attached to the hand | 0 px gap, thumb in front, with its shadow |
| Seated character floats or sinks into the seat | different seat height | seat at 0.30 × the character |
| Small, unreadable characters on a phone | camera far or lens too tight | `fov` 85-88°, camera at chest height and close, head at 45 % of the height |
| Features shifted or deformed | look offset out of range | feature offset ≤ 0.2 D |
| "Meaningless" gestures | a pose added just for variety | every pose comes from a row of the production sheet |
| Extras reappear or collide | repeated paths | one pass per scene, ≤ 1.3 m/s, ≥ 0.3 m clearance |

## Process
| Symptom | Cause | Fix |
|---|---|---|
| A wrong shot accepted | nobody looked | nothing counts until it is seen on the contact sheet |
| Rounds on the same piece | changes nobody asked for | what is approved is not touched; at most 2 rounds and only for a serious fault |
| The end does not close the loop | the last shot was planned without looking at f0 | last row of the sheet = same subject, centre, size and speed as f0 |
| Fixing what no longer failed | outdated review list | confirm the fault is still there before touching it |
| Effort spent on reading | whole guides, logs or images | grep sections, `tail` logs, look at ~800 px sheets and full-res crops |
| Vehicles look like plastic toys | boxes and cylinders in one smooth colour, satin from the vq1 pass | `kit/real` (Sculta model, weathered PBR, `vqSkip`), see `references/real_vehicles.md` |
| The frames look like a green screen | bare `buildLand` lawn, a few trees, neon grass | `forest()` three deep behind every set, `meadow()` with worn earth, boulders, `mud()` under vehicles, `naturalShore()` |
| A glb from Sculta reads as garbage numbers | Float32Array made from a pooled Buffer's whole `.buffer` | slice at `byteOffset` (glb2json and `realModel` already do) |
| A prop the script names never shows (the fish at the window) | it sits inside another mesh (the hull wall), or the camera key frames it for 1 frame and flies on | project it with the camera (`v.project(cam)` over a few frames in `npx tsx -e`); keep it ≥ 0.3 m outside any shell; use `follow(a, b, (f) => propAt(f), offset, fov, step)` for the whole line, not one `shot.at` |
| The pilot's head hides inside a cockpit / tower | the floor is set from the model's real inside floor, but the toon is 1.45 m tall | put the floor so the head sits at the window's height; aim `head()` keys at the same height |
| Underwater looks like a flat blue box | scene fog is set for air | override fog in the world's `update(F, night, cam)` when cam y < water (near ~1.5, far ~30), a BackSide shell cylinder, light shafts, a fill light at night (`shorts/turtle/sets.ts`) |
| Dub: HTTP 429 "daily quota used up" | free tier: 10 requests/day for `gemini-3.8-flash-tts` | add `--model gemini-3.8-flash-lite-tts` (own quota, same voices); takes are cached, so later re-runs cost nothing |
| Sky turns black far from the origin (sets 1 km away) | sky domes stayed at the world origin | fixed in kit: `scene.userData.skyDomes` follow the camera (`lights.ts` + `Short.tsx`) |
| earshot fails on a long ambience bed | earshot renders at most 120 s in one sound | split beds over 110 s into 100 s pieces that overlap 1.5 s (see `shorts/rickenbacker/sfx.ts`) |
| Full render times out on a long film | heavy multi-set world, 120 s per-frame limit | `--concurrency=3 --timeout=300000`; a 5-min 1080p film takes ~5-7 h on an M-series Mac |
| "Frame NaN" from a stills loop in the shell | frame numbers passed through a shell variable | pass literal frame numbers to `scripts/stills.mjs` |
| A house or wall swallows the interior set | outer shell boxed at the room's centre | put the outer box behind the room (z − d/2 − 3) and keep the open side toward the camera |
| Camera inside a character's head on a close-up | close-up key at the subject's own position | key from `shot.*` with an offset, then check the still; `allowEmpty` only for real inserts |
| Hindi dub far too long on a long-form film (lines run into each other) | calm storyteller --style + literal translation | ~25 % shorter Hindi lines + a "fast, punchy" --style (rickenbacker: 488 s → 286 s take) |
| Objects vanish / "Unexpected export" / a SyntaxError after a small edit | an inline `// comment` inserted before more code on the same line swallowed it (hit 5 times) | put comments on their own line or use `/* */`; typecheck right after every scripted edit |
| A mid-flight still shows a wall, a shelf or a hat | the spline passes through a set piece or an actor between two keys | key positions in the open (aisles, between posts); render the in-between frames, not only the keys |
| Quota error from Gemini TTS ("10 requests per day") | free tier of `gemini-3.8-flash-tts` used up | `--model gemini-3.8-flash-lite-tts` (its own quota) |
| `CAST CHECKS FAIL` in checks.ts | cast.json was copied from another short, or the narration changed after it was made | `npx tsx scripts/cast_short.ts <name>`; people already there keep their look |
| `ENVIRONMENT CHECKS FAIL` in checks.ts | env.json was copied, the narration visits a new place, or a planned place is not built | `npx tsx scripts/env_short.ts <name>`, then `plan("<id>")` in sets.ts, or an `"own"` set that uses the kit (`references/environment.md` section 2) |
| Trees, clouds or ground look like plastic balls and boxes | the agent modelled them itself and labelled the places `"own"` to pass the check | `env.place(plan("<id>"), ...)`; sky, space, sea and launchpad exist since 2026-12-27; the check now refuses a label |
| `a "sea" place needs the film's water` | the film is inland | `sea: {}` in the FilmSpec (Film.tsx) |
| One frame flashes slightly at regular distances in a render | the first frame of each render tab was lit before the HDR skies had loaded | fixed for films with `kit/env` (`scene.userData.settle` in `kit/film/Short.tsx`); older films keep their look |
| Rain falls inside a room, or a floor is wet | one Environment has one weather | `outside: (F) => 0 or 1` in `new Environment`, `outdoors: false` in `surface` |
| The cast has a person nobody sees, or one is missing | the script reader takes "the manager" as a person and skips "scientists say" | put it right in `cast_add.json`, or delete the entry from cast.json |
| Bean colours look washed out or too dark | the material was told the wrong tone curve | with a custom post chain pass `aces: true` (ACES afterwards) or `false` to `BeanStage.frame` |
| The narrator speaks at double speed in the finished film | the recording is 24 kHz and the mixer read it as 48 kHz; the level meters look normal | `ffmpeg -i voice.wav -ar 48000 -ac 1 out.wav` first (`shorts/holey_fence/mix.py` now refuses another rate); always transcribe the finished mp4 and compare the line times with the recording |
| `No module named earshot` | the venv points to a folder that is no longer on this computer | `shorts/holey_fence/foley.py` makes the effects without it (`"own/..."` ids) and reuses saved takes from other shorts |
