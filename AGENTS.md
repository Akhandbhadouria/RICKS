# Instructions for any AI agent working in this folder

This folder makes animated videos for the YouTube channel @plottwist2407. Before anything else, read these three files completely, in this order:

1. `SKILL.md`: how the kit works and the production flow.
2. `references/owner-preferences.md`: what the owner has already decided. It wins over older text elsewhere.
3. `references/channel-workflow.md`: the stages and approvals.

Then read each reference when you reach its step: `storytelling.md` and `script.md` (script), `story_examples.md` (complete scripts and why they work), `metadata.md` (title, tags, thumbnail), `survival.md` (how to survive / escape), `character_sheet.md` (people), `environment.md` (places, with the keyword techniques), `camera_and_cuts.md`, `acting_and_poses.md`, `sound_and_subtitles.md`, `known_errors.md`, `youtube_upload.md`.

- **Places and backgrounds:** before you write `sets.ts`, read `references/environment.md` to the end (not only the first lines: the keyword table is section 3). Build every place with `world.place(plan("<id>"), {...})` of one `RealWorld` (`kit/real/world.ts`). Never outline or flat-paint the world. Never model trees, clouds, ground, water or planets from plain spheres, boxes and cones; `kit/env` has them. `"own"` in `env.json` is the exception and the checks refuse it as a label. `ALL ENVIRONMENT CHECKS PASS` and `ALL LOOK CHECKS PASS` in `checks.ts` come before any frame is shown to the owner.
- **No kind of story named in the request? Ask one question first:** engineering and inventions, vehicles and machines, survival and problem-solving, what-if scenarios, science and unexpected discoveries, or funny experimental stories (`references/storytelling.md` §0A). Then the story standard applies by itself; the owner does not repeat it.
- First time on this computer: follow `INSTALL.md` (`sh scripts/setup.sh`).
- New video: `node scripts/new_short.mjs <name>`. **Every video looks like `shorts/holey_fence/`** (the owner's choice, 2026-12-27): real world, only people drawn, people who live, main character in the red check shirt. The template has it built in; read "THE LOOK" in `SKILL.md` and do not change `Film.tsx`.
- Where a file says "use the yt-package / yt-seo skill" and you have no skills, read `vendor/youtube-agent-skill/skills/<skill>/SKILL.md` and follow it.
- Where a file says "subagent" and you have none, do that review yourself as a separate last pass.
- Never upload, publish, commit, push or delete without the owner's clear yes. Never write a key or token into this folder.
- Deliver three files per video, nothing else: `youtube_metadata.txt` first, then `final_english_video.mp4`, then `hindi_audio_track.mp3`. Delete that video's test frames and drafts at the end.
- Only one agent works on a video at a time.
