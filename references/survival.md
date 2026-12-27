# Survival episodes: the playbook (approved on croc_swamp and dracula_castle, 2026-12-17)

Use this for every "how to survive / escape X" short: an animal, a creature, a legend's villain, a strange person, nature.
It sits on top of the normal flow (SKILL.md steps 0-9) and changes what is DEFAULT for this kind of short. Everything here
was approved by the channel owner; the two finished episodes are the worked examples:

| example | threat | what to copy from it |
|---|---|---|
| `shorts/croc_swamp` | a realistic animal (kit/real/croc.ts), a tide | the ATTACK WINDOW (attack.ts): approach → stare → false calm → burst → fight → the hero's move → splash back; continuous tracking through it; fear acting; fx; fear.ts |
| `shorts/dracula_castle` | a legend's villain (public domain, the user's own design), a castle | night/day story clock, impossible poses (a character turned over in sets.ts), interiors open on one side, entering rooms through windows, gothic score |

Start a new episode from the closest one: `node scripts/new_short.mjs <name> --from croc_swamp` (or `--from dracula_castle`),
then replace the script, the beat sheet, the story clock, the world, the cast and the attack beats.

## 1. The story (the "Stranded" formula, from the three reference transcripts)
- Hook, one line: "If you're stranded in [place], [the obvious danger] isn't the worst part" / "If you spend a night in…".
  Second person, present tense, no names, no backstory.
- **The first seven seconds** (storytelling.md §0, 2026-12-27) win over the two examples: the threat is in the picture within 1 s and the
  first thing goes wrong in line 1 or 2. Both examples explain in line 2 ("You see, …"); do not copy that. Prefer a danger in the
  viewer's own life (bed, tent, home) over a famous monster, and make it exact (7 meters, not "huge").
- The loop, 6-9 times: "So you [build / do a concrete, visible thing]. But [it fails]." Each "but" comes from one of three
  sources, mixed: the threat gets smarter; nature hits (tide, rain, cold, sun, wind); the hero's own fix causes the next
  problem. Every fix is a physical object the set shows, so the world changes every few seconds.
- A plant: one fix in the middle that looks minor (the fire on a slab, the bedsheet rope) is used at the climax.
- "That night…": the threat's big move. A false calm right before it.
- The way out is a REAL, checkable mechanism (the tide drains to the sea; a vampire can't cross running water in the 1897
  novel; fladry flags stop wolves), told after "Well," at ~60-70 %, with 2 sources each in story.json.
- The ending pays off a word of the hook ("the tide is finally on your side"). 150-245 words, `checkers/script_check.py`.
- Topics: check YouTube saturation first (avoid what many channels already did). Villains: public domain (Dracula, the
  Minotaur, the Headless Horseman, Medusa, folklore) or invented. NEVER a studio's character (no Joker, Thanos, Pennywise…):
  copyright strikes. A design the USER supplies as an image is theirs: follow it (the Count's cape, widow's peak and fangs).

## 2. Characters and acting
- The hero keeps the series' face and build; the CLOTHES follow the story (an explorer in the swamp, an 1890s traveller in the
  castle). The villain follows the user's reference or the source text (kit options: hair "widow", outfit "vampire",
  `vampire: true` = cape lined red with a standing collar, pointed ears, fangs).
- Fear is the default acting in danger (kit/film/threat.ts): `F_NERVOUS` (watching), `F_TERROR` (scream), `F_FOCUS` (red-faced
  effort), `facePant` (after). Bodies from points (`poseFromPoints`): thrown down onto the back, crab-crawl backwards, kneel
  and shove, climb, dive aside; `tremble` 0..1 on everything scared; `flinch(F, hits)` 2 frames after each strike.
- The rule from the reference: the hero's body reacts 2-3 frames AFTER the threat's move, and every reaction answers it.
- Impossible poses (crawling head-first down a wall, lying in a box) = a character built in sets.ts and turned over as a group
  (dracula_castle/sets.ts `countSpecial`); flatten it against walls (scale z 0.5) and drop the cape so the limbs read.

## 3. The threat and the attack window
- Real animals are realistic models next to the bean hero (kit/real/croc.ts: a bending spine, scales, wet skin, teeth,
  slit-pupil eyes with eyeshine, clawed legs). Another animal: build it the same way (spine of rings + rigid head + legs),
  check it on a turnaround in daylight first (croc_attack_test `CrocModel`).
- The attack window (croc_swamp/attack.ts) is ONE module with the beats on the narration's words (`AB`), the threat's pose,
  the hero's pose, the slab/prop, the fx events and the camera targets. Use the same `filmCamera` path throughout. Translate any inherited attack shots into timed keys on that path.
- Stage it like the reference (threat.ts header): slow approach and a stare (eye close-up) → false calm → the burst from
  OUTSIDE the frame in ~0.25 s, a near miss within ~0.3 m of the face → the fight (snaps, thrash, the platform tips, splinters)
  → the hero's planted move → the threat recoils / falls back. Track the action in one take and keep the hero and threat in frame at contact. Check continuity through the attack.
- Effects (kit/film/fx.ts, events on frames): splash (droplets + spray), ripples, splinters, dust, embers, steam, bubbles.
  Leaves sway in the wind (croc_swamp/sets.ts `WIND`).

## 4. Sound
- Effects: the usual sfx.ts cue sheet (earshot ids: splash/big, hurt/thud, slapstick/crack, wolf/howl, cloth/tear,
  stream/river, heart/beat, whoosh/fast…). The threat's own voice is synthesized in fear_mix (hiss, bellow, snap).
- `shorts/<name>/fear.ts` (kit/sound/fear.ts): the hero's vocals (public/vox/fear: scream, gasp, yell, pant), the creature,
  the score (dark or gothic: drone keys, rise, tremolo, pulses, swell, stabs on every attack, a resolve chord).
- THE VOCAL RULE (the user's): screams and gasps never cover the narrator. fear_mix slows them ~8 % (lower), softens them and
  ducks them 16 dB under every narrator word; they come up only in the gaps.
- `npx tsx scripts/export_cues.ts <n> && npx tsx scripts/emotion_cues.ts <n>` → `sfx_earshot.py … --vox` (the base mix) →
  `npx tsx scripts/export_fear.ts <n> && .venv312/bin/python -I audio/fear_mix.py <n>` → out/<n>/<n>_final.wav and
  public/<n>/mix_en.wav (set `audio` in the FilmSpec). The dub: `audio/dub.py … ` then `fear_mix.py <n> --lang hi`.

## 5. Picture rules learned on these two episodes
- Subtitles at the very bottom (`captionBottom: 150`, the template's default).
- The set shows what the script names (a mangrove swamp with prop roots, a castle on a cliff over a gorge, huge peaks).
- The camera never passes through a wall: rooms are open on one side (a loggia) or entered through a window; craning out of a
  roofless room and over walls. After every render run `sh scripts/black_scan.sh out/<n>/final/final_english_video.mp4` (must say PASS).
- Before every long render: `npx tsx scripts/pose_scan.ts <n>` (a single bad number stops Remotion mid-render).
- Characters on walls/water: keep the camera on the side the character faces; never behind a cape.
- After cast approval, stills review: one frame per key line (18-20), fix, re-render the failing ones, then the user approves the sheet BEFORE the
  voice and the full render (the user's order: frames first, then the video).

## 6. Delivery
Follow [channel workflow](channel-workflow.md) for the recurring lead, both approval stops, English MP4, Hindi MP3, cleanup and YouTube upload.
- English: Gemini "Enzo" one take (`audio/make_voice_gemini.py <dir> --one-take`); Hindi dub: hi-in-storyteller-1
  (`audio/dub.py`, punchy style, `--lead` / `--tmax` to fit long lines without a new request). Free tier: 10 requests/day;
  an empty answer is retried once automatically (audio/gemini_tts.py).
- Title: "How to Survive / Escape X" with an exact X ("a 7-Meter Crocodile Swamp"), no hashtag in the title; tags + a short keyword description; upload private, only on the user's yes.
