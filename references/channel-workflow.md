# Channel production for @plottwist2407

Apply to each new story, including survival stories and shorts based on another project. Existing episodes stay unchanged, including the ones already in work before 2026-12-26: they keep the Spider Bed human ([his reference](channel-lead-old.png), `kit/character/toon/vector/`). The user can override a choice for a particular episode.

## 0. Story

Request without a kind of story: ask which of the six categories (`storytelling.md` §0A), then 3 ideas, then the script to the standard, `script_check.py` until SCRIPT PASSES, and show it in Hinglish with its scores. **Wait for approval.**

## 1. Cast approval

Identify every character in the script, including creatures, antagonists, and crowd variants. Run `npx tsx scripts/cast_short.ts <name>`: the one called "you" becomes the channel's fixed main character ([his picture](channel-lead.png), see owner-preferences.md) and every other human is designed for this story, with clothes for the profession or role, a hairstyle for the gender and age, and layers for the scene. Only the main character returns in every video. Ren, Dew and Pip (`references/bean-cast.png`) stay available when the user asks for them by name. Style of every human: bean body, large round head, painted face, thin dark limbs, ink outline and a bright rim on the light's edge, as in [the wardrobe](wardrobe.jpg).

Compare the people side by side: outfit, hairstyle and colours must differ (everybody has the main character's warm skin), `castProblems` measures it and the short's `checks.ts` fails when two look alike. Students of one school and officers of one force share their colours and differ in garment, hair and accessories. The look is frozen in `cast.json` for the whole film. For creatures use distinct anatomy, markings and scale. List each person's outfit, hair and accessories in the production sheet. A palette swap alone fails review.

Show one labeled contact sheet covering the complete cast with full bodies, alternate angles and relevant expressions. Include the actual designs used in the film. **Stop and wait for explicit cast approval.** Apply feedback and resubmit the sheet before making story frames.

## 2. Frame approval

Build the places first, following [environments](environment.md): run `npx tsx scripts/env_short.ts <name>`, correct `env.json`, build every place with `world.place` of `RealWorld` in the look of `shorts/holey_fence/`, and check the stills with `checkers/env_frames.py`. This is part of every new story; the owner does not have to ask for it.

Use estimated English narration timing. Create numbered contact sheets for the entire story with timestamps and matching narration. Cover each sentence and meaningful change in action, emotion, prop contact, camera direction and environmental event. Verify one continuous camera, natural motion, depth and expressions. Show the sheets and **wait for explicit frame approval**. Revise and resubmit affected sheets when needed. Approval of one stage never approves the next.

## 3. English film

After frame approval generate the English narration with Gemini Enzo. Often the owner records the voice instead: ask at frame approval. Align actual words and retime motion, focus, captions, music, Earshot effects and reactions. Run internal motion and lighting checks before the full 1080×1920, 30 fps render. Return to the relevant approval if the design or depicted action changes materially. Keep all intermediate files outside the final folder.

`kit/film/Short.tsx` draws the cast by itself when the FilmSpec says `characters: "bean"` (the template and the generator set it). A custom three.js film uses the generated `channel.ts`: create `const cast = new BeanStage(scene, gl)` once after the lights, and every frame call `cast.frame(camera, D_SCALE, [{ id, style: who("hero").style, pose: perform(hero, F, face, floor), ground: floor }])` before the studio post function. It lights the beans from the scene's shadow-casting sun, casts their shadows and grounds their feet. Use this same path for frames and final output. Supply the story's own timed faces, blinks and gaze. Check the face, hair, clothing, occlusion and foot contacts under the story lights.

## 4. Hindi dub

Use Gemini `hi-in-storyteller-1` and conversational Hindi aligned to the final English sentence and action cues. Keep original music and effects, remove English speech, verify the final line and listen through the mix. Encode a standalone stereo MP3 with FFmpeg at 48 kHz and 256 kbps for the user's manual YouTube Studio dub. No additional video or automated Hindi upload.

## 5. Verify and clean

Only these three regular files belong in `out/<name>/final/`, and only these are given to the owner:

- `youtube_metadata.txt` (made first, see section 6)
- `final_english_video.mp4`
- `hindi_audio_track.mp3`

Verify both with ffprobe and full decode. Check English video and audio, Hindi-only narration, synchronization through the ending, matching duration within MP3 padding, loudness, missing or frozen frames and visual quality. After passing, remove only this episode's known disposable temporary files, intermediate renders, verified redundant copies and regenerable local caches. Keep source code, scripts, unique recordings, reusable assets, approved references, timing, metadata, upload records and credentials outside final. Never sweep other episodes, shared caches, or unknown files. Recheck the folder and playback after cleanup.

## 6. YouTube

**Make this right after the script is approved, before the cast and the video** (the owner's order since 2026-12-26): fill `shorts/<name>/youtube.json`, lint it, then `python3 scripts/youtube_txt.py <name>` writes the copy-paste file. Run it again if the metadata changes.

Follow [the metadata framework](metadata.md). Use the project yt-package and yt-seo skills with this channel's own history. No hashtag in the title. Write `comment_question`, the pinned comment (an easy question such as "Would you sleep here?"); the owner posts and pins it. Score ten accurate titles, pair the best with complementary thumbnail words, and cover three relevant queries in the title and first two description lines. Use concise tags and #Shorts. Save metadata in `shorts/<name>/youtube.json`. Point file to `out/<name>/final/final_english_video.mp4`. Lint and dry-run before uploading. Verify the account is @plottwist2407, check existing upload receipts, and upload the English video once. Use private visibility unless the user specifies otherwise. If the episode already has explicit upload authorization, use it without asking twice. Otherwise get authorization for that episode. Record the returned ID and link outside final. On ambiguous network failure check the channel before retrying.
