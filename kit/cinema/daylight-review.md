# Daylight review for 2.5D stories

1. Inspect the set, camera, shader and actual renderer that writes the approval images. Archive the last reviewed frames, timing data and sources before editing. Compare the same frame numbers, poses and camera positions.
2. Match materials to the location. In Beach Whistle, see [tide.ts](../../shorts/beach_whistle/tide.ts) for displaced terrain with a protected contact area, shoreline colour blending, animated water normals, grazing reflections, instanced foam and wind-driven palm silhouettes. Use a fixed seed and time in seconds. Keep roughness high on cloth and sand. Keep the outline and face palette intact.
3. Call daylight once after the character cards are built. Use unique geometry per card. The depth and AO passes must discard the same transparent texels as the visible shader. Inspect hair, gaps between limbs, hands over props, contact shadows and focus at near and far distances. Calibrate the preset against the actual set. Keep phone text sharp.
4. Compare exposure and clipping with the control and inspect paired sheets. Record the rendering time and watch for frame-dependent noise. Use a continuous 10–20 second action test across challenging contacts and camera moves. Check entry, anticipation, impact, recovery, foot placement and silhouettes. Request an independent review, fix defects and repeat. Clearly label estimated narration timing until a recorded track is aligned.
5. Share the corrected sheets, comparison and test with the user for approval. Preserve the same rendering path and scene-specific materials when integrating the final animation. Separate test footage from the final video.

Beach Whistle commands from the kit root

```sh
node shorts/beach_whistle/review.mjs
node shorts/beach_whistle/review.mjs --motion
(cd review/beach_whistle && ../../.venv312/bin/python sheets.py)
(cd review/beach_whistle/cinema && ../../../.venv312/bin/python compare.py && ../../../.venv312/bin/python strip.py)
```

The comparison expects the archived frames at `cinema/baseline/frames` and the active render at `../frames` relative to the cinema directory. The review clock uses 30 fps for 315 frames. The castle test uses the story beat estimates from 14.0 to 24.5 seconds. The 40 approval images remain the individual keyed poses.
