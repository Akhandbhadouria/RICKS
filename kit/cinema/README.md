# Cinematic preview workflow

Use the existing camera and rig. For a custom WebGL renderer call studio(gl, scene, camera, width, height) once after set creation. Call its returned function with the camera-to-subject distance each frame, then composite captions. This replaces the raw gl.render call. Do not stack it on another PostChain. The standard Film renderer already has that chain. For night interiors reuse nightFX and set the renderer tone mapping and exposure from it. Match exposure on test frames before applying the look to other lighting.

Use finish(kind,seed).clone() before changing a material. Clone shared maps before adjusting UVs. Use scatter for small seeded minimum-distance layouts and contact for soft floor grounding. Pass the actual supporting surface height. Use follow on ricHead after pose evaluation. Call pin for planted contacts and grip for prop-local IK targets after both parent transforms are current. Drive them from absolute time. Place objects in the same depth buffer as the character. Keep opacity-based effects out of the occlusion pass.

The approved-frames.jpg and approved-beats.md files are portable references. Run the Spider Bed example only in the original project containing shorts/spider_bed and its audio master. The preview has a hard limit of 590 frames and never invokes the full film renderer.

```sh
node shorts/spider_bed/cinema.mjs control
node shorts/spider_bed/cinema.mjs second
node shorts/spider_bed/cinema.mjs preview
.venv312/bin/python shorts/spider_bed/cinema_check.py
sh shorts/spider_bed/preview.sh
```

The original first and second contact sheets in out/spider_bed/cinema are historical. Running their modes again uses the current code. For a new comparison archive them first. The preview script reads the original audio from spider_bed_en.mp4. Update the beat sheet and mix when dialogue timing changes.

Ground patches are experimental. Run the proof mode to inspect a displaced ground mesh with slope and clearance masks, 545 instanced alpha-tested tufts and deterministic shader wind. Local +Y is up. Ground geometry and planting share the height function. Pass an explicit clearance field for roads, buildings and feet. Review the seam where a patch meets existing land. Use existing Sea and land tools for large sets. The patch is a technical sample and has no production art approval.

Use one advancing frame clock, fixed seeds, 4x multisampling on supported targets and anisotropy. Verify isolated stills match sequential frames. Camera-dependent screen effects need an actual motion test. Do not assume effects like accumulated TAA, velocity blur, volumetrics or planar reflections are enabled. Test these only when motion or reflective surfaces justify their cost.
