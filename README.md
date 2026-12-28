# cartoon-shorts-kit

Animated vertical story Shorts (1080x1920, 30 fps), made by an AI agent from a transcript or an idea.
Drawn cartoon people live in a realistic 3D world, filmed by one continuous camera. Everything is built in code with
**three.js** and turned into video by **Remotion** on your own computer.

![Three frames of a finished video: drawn people in a realistic snowy world](docs/look.jpg)

You get three files per video: the YouTube metadata, the English video and a matching Hindi audio track.

## Quick start

**1. Install these first:** [Node.js 20+](https://nodejs.org), [ffmpeg](https://ffmpeg.org) (with ffprobe),
[uv](https://docs.astral.sh/uv/) and git. Keep at least 8 GB of disk free, more when you render.
macOS or Linux; on Windows use WSL2 (Ubuntu).

**2. Get the project and set it up (once):**
```bash
git clone https://github.com/Akhandbhadouria/RICKS.git
cd RICKS
sh scripts/setup.sh
```
The last line should start with `== done`. A note about a Gemini key is fine if you record the voice yourself.

**3. Open the folder in your AI agent** (Claude Code, Codex, Gemini CLI, Cursor ...). It has to be able to run commands
on this computer.

**4. Copy one of the two prompts,** fill in the `[ ]` parts and paste it:

| You have | Prompt |
|---|---|
| a transcript, your own or somebody else's | [prompts/1_transcript_se_video.md](prompts/1_transcript_se_video.md) |
| no topic yet, you want ideas first | [prompts/2_ideas_se_video.md](prompts/2_ideas_se_video.md) |

The prompts are in Hinglish. From somebody else's transcript the agent learns only the structure; the story, people and lines are new.

**Later, to get the newest version:** `git pull`, then `sh scripts/setup.sh` again.

## How a video is made
The agent stops and waits for your yes at every step marked **stop**.

| Step | What you get |
|---|---|
| 1. Ideas (when you have no topic) | story ideas with hook, twist, real science and an honest score. **Stop:** you pick one |
| 2. Script | English and Hindi, line by line, with sources and what is invented. **Stop** |
| 3. Metadata and characters | the title, description and tags; a sheet with every person of the story. **Stop** |
| 4. Frames | numbered pictures of the whole story, after all checks pass. **Stop** |
| 5. Voice | the script with emotions. **Stop:** you record it in English and Hindi |
| 6. Film | animation timed to your voice, sound effects, music, captions, render and final checks |

The result is in `out/<name>/final/`:
`youtube_metadata.txt`, `final_english_video.mp4` and `hindi_audio_track.mp3`. Nothing is uploaded without your yes.

## Where the rules are
The prompts are short on purpose: the quality comes from these files, and the agent reads them at each step.
To change how videos look or feel, edit the file, not the prompt.

| File in `references/` | What it decides |
|---|---|
| [owner-preferences.md](references/owner-preferences.md) | what the channel owner has decided; it wins over the others |
| [channel-workflow.md](references/channel-workflow.md) | the stages and approvals |
| [storytelling.md](references/storytelling.md), [script.md](references/script.md), [story_examples.md](references/story_examples.md) | hook, twist, pace, language, complete example scripts |
| [survival.md](references/survival.md) | "how to survive / escape" stories |
| [metadata.md](references/metadata.md) | title, description, tags, thumbnail |
| [character_sheet.md](references/character_sheet.md), [acting_and_poses.md](references/acting_and_poses.md) | people, clothes, poses, movement |
| [environment.md](references/environment.md) | places, light, weather, water: every technique with its keywords |
| [real_vehicles.md](references/real_vehicles.md) | cars, trucks and machines that do not look like toys |
| [camera_and_cuts.md](references/camera_and_cuts.md) | framing and camera moves |
| [sound_and_subtitles.md](references/sound_and_subtitles.md) | voice, effects, music, captions |
| [known_errors.md](references/known_errors.md) | mistakes that happened before, and their fixes |

## What is in the folder
| Folder | What it holds |
|---|---|
| `prompts/` | the two prompts to paste into your agent |
| `AGENTS.md`, `SKILL.md` | what every agent reads first (`CLAUDE.md` and `GEMINI.md` lead there) |
| `references/` | the rules above |
| `kit/` | the engine: characters, real world, places, camera, film, sound |
| `shorts/_template/` | the starting point of every new video |
| `shorts/<name>/` | the code and script of one video |
| `scripts/` | setup, new project, cast sheet, frames, metadata, packaging |
| `checkers/` | measure story, camera, contacts, places and picture, and say PASS or FAIL |
| `audio/` | voice timing, effects, mix, loudness, Hindi track |

Not on GitHub, because they are large, private or made again by the setup: finished videos (`out/`), voice recordings, sound caches,
downloaded skies and textures, keys. **Back up your finished videos and recordings yourself.**

## Useful commands
Your agent runs these; you rarely need them.

| Command | What it does |
|---|---|
| `node scripts/new_short.mjs <name>` | starts a new video from the template |
| `python3 -I checkers/script_check.py shorts/<name>` | checks the script |
| `npx tsx shorts/<name>/checks.ts` | checks film, story, people, places and look |
| `node scripts/cast_sheet.mjs <name>` | draws the character sheet |
| `python3 scripts/youtube_txt.py <name>` | writes the metadata file |

## If something goes wrong
| You see | Do this |
|---|---|
| `MISSING: ...` during setup | install the program it names, open a new terminal and run `sh scripts/setup.sh` again |
| `FAIL: ...` during setup | give that line to your agent and ask it to find the cause |
| the disk is full, or a render stops with `ENOSPC` | when nothing is rendering, delete `node_modules/.cache`. It can grow to several GB and is made again |
| a render is very slow or the computer runs out of memory | close other programs and render one video at a time |
| the agent ignores the rules | tell it: "Read AGENTS.md first" |

More about installation, keys and optional parts: [INSTALL.md](INSTALL.md).

## Honest limits
- Not a one-click video maker. You approve the script, people and frames, and good pictures take a few rounds.
- The checks measure numbers. They cannot tell whether a story is exciting or a sound is pleasant: watch and listen before you publish.
- A full render takes a while and uses your own computer.
- The rules and the main character belong to one channel, @plottwist2407. For your own channel, change `references/owner-preferences.md`
  and make your own lead.

## Licence and credits
MIT ([LICENSE](LICENSE)). It started from Mr omi's free MIT skill **Claude Animated Shorts** ([LICENSE-mr-omi](LICENSE-mr-omi)). Thank you!
The bean characters come from NoCodeHack's animation-engine. Skies and textures are CC0 from [Poly Haven](https://polyhaven.com).
**Remotion has its own licence**: free for individuals and small companies, paid for larger ones. Details: [NOTICE.md](NOTICE.md).
