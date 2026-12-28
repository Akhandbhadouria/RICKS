# Environments: how every place is made

Purpose: the permanent rules for 3D places and backgrounds, and the owner's keywords for them (section 3). **Read and follow this file whenever a short needs a place, a set, a background or a new look for one. Nobody has to ask for environment quality.** The channel owner requested this on 2026-12-26.

**Scope.** Only the world: ground, buildings, rooms, nature, light in the air, weather. Character design, looks, rig, animation, expressions and movement (`kit/character/`) are never changed from here. Finished shorts stay as they are.

**The look is fixed (the owner's yes, 2026-12-27: "this one is perfect, make every video like this"). Reference film: `shorts/holey_fence/`.** Only people are drawn. Everything else (ground, machines, buildings, plants, weather, the thing in a hand) looks like the real thing: real proportions, real materials, no black outline. `RealWorld` (`kit/real/world.ts`) does this for every kind of place; it is `kit/env` with photographic sky, light, mountains, trees and vapour. Films made before that day keep the older drawn world.

The goal: each background is a designed 3D space with a foreground, a middle and a far layer, real surfaces and a reason for every object. It is never a flat picture or a green plane with things on it.

## 1. The workflow (automatic, for every new short)

1. **Read the scene.** `npx tsx scripts/env_short.ts <name>` reads `voice_en.txt` and writes `env.json`: each place, indoors or outdoors, weather, hour, mood, the things the text names, and the techniques worth using there. Read it against the script and correct it by hand; the reader knows words, not meaning ("the town had a storm *last year*" becomes a stormy village). Places you corrected are kept on the next run (`--redo <id>` or `--redo all` starts over).
2. **Select.** Use the techniques listed for the place. Do not add the rest: section 3 says when each one helps and when it hurts.
3. **Build** each place in `sets.ts` with `world.place(plan("<id>"), {...})` (section 2). Add the story's own objects by hand: what the narration names must be there and readable. For what `kit/env` really does not have, see "Own sets" in section 2.
4. **Look and improve.** Render stills of every place from the film's real camera (`node scripts/frames.mjs <name> out/<name>/frames 0.4 <frames>`) and put them beside frames of `holey_fence`. Look for: an empty or flat area, the same tree or patch repeating, no foreground, clutter behind a face, an object that stands in a wall or in the air, a hard edge between ground and land.
5. **Validate** in rendered frames: `.venv/bin/python checkers/env_frames.py <stills or video>`. It measures empty area, clipped and crushed pixels, contrast, layers, and flicker between neighbouring frames (video only). A marked frame is a question, not a verdict: a close-up against the sky may be right.
6. **Optimise** only if a frame takes much longer than before (section 5).
7. `checks.ts` ends in `ALL LOOK CHECKS PASS`, `NO VISIBLE JUMPS` and `NOBODY STANDS LIKE A STATUE` (`checkers/real_checks.ts`: quality "real", `RealWorld`, `withLife`, no outline and no flat paint on the world), and in `ALL ENVIRONMENT CHECKS PASS`: every place the narration visits is planned and really built, and the plan is not left over from another short. All of this comes before any frame is shown to the owner. Do not edit the checks, and do not label a place to get past it.

## 2. Building a place

The template (`shorts/_template/sets.ts`) is a working example.

```ts
const world = new RealWorld(root, { weather: field.weather, storm: stormAt, dawn: dawnAt });   // ONE per film (kit/real/world.ts)
const clear = keepClear([{ path: [[3, 2], [13, -8]], r: 1 }, { at: [20, -14], r: 4 }]);         // where people walk and stand
world.place(plan("meadow"), { at: [0, 0, 0], x: [-26, 40], z: [-30, 18], clear });              // the land, mountains and trees to the horizon come with it
world.place(plan("classroom"), { at: [60, 0, 0], stage: 1.4 });                                 // a furnished room, open toward +z (`turn` rotates it)
world.puffs((F) => steam([x, y, z], F, { size: 5 })).breath(P.breathers);                       // chimney, cup, powder, dust; breath in the cold
const mug = world.held(buildMug(), (F) => ({ bean: "hero", hand: "R", yaw }));                  // a real thing in a drawn hand
world.g.add(real(myHouse));                                                                     // the story's own objects
// every frame:
world.update(F, night, cam);
```

- **The story's own objects** are modelled, never boxes with a colour: `Builder` parts with rounded edges (the worn bright edge comes from the bevel), `pbr(kind, {...})` for paint iron steel blade brass rust timber stone rock snow rope rubber glass enamel cloth, `surface(kind)` for walls and ground. Give timber the direction of its grain (`axis`). Boards, bricks, tiles and stones are single pieces, no two alike. The bakery and the tower in the template show how.
- **More tools:** `railway(world.g, {...})`, `massif`, `boulderGeo`, `spruces` (`kit/real/land.ts`), `leafTrees`, `house`, `steam` (`kit/real/world.ts`), a steam locomotive (`kit/real/loco.ts`), `lampGlow`.
- **`storm`** (0..1 per frame) makes sky, fog and powder heavy; **`dawn`** (0..1) gives the warm morning. Hours are `["alpine", "night"]`: a strong low sun from the front, long shadows.
- **`world.keep(clear)`** before the first frame: more flat ground without trees, for a railway or a yard outside the place.

- **`clear`** is the most important input. The ground is exactly flat there (feet stay planted), it becomes the worn path, and nothing grows on it. Put every mark, walk and low camera pass in it.
- **`hole`** cuts the place's ground out: roads, water, a floor, a set with its own ground.
- **Own sets.** `"own": { "set": "buildCove", "why": "a cove inside a glass bottle, kit/env has none" }` in `env.json`: `set` is a top-level function in the sets, and it must use `surface(...)` or `pbr(...)`, something else of the kit (plants, props, air, light, decals, clouds) and every technique `env.json` claims for it. At least one place of the film is built by `world.place`. A place that the reader misread or that is only talked about gets `"notShown": "<why>"` instead.
- **Never from plain shapes:** trees, bushes, clouds, ground, water, rocks and planets made of spheres, boxes and cones look like plastic toys (`balloon_rocket`, 2026-12-27). Use `world.place`, `massif`, `plants`, `clouds`, `ground`, `water`, `peaks`, `space`.
- **Open places** (`kit/env/open.ts`), stacked over one map so that one camera can rise through them:
  - `world.place(plan("sky"), { at: [0, 130, 0], clear })`: lit cumulus around the subject and a closed layer below it. `clear` is where the subject flies; `y`, `size`, `density`, `deck: false` change it.
  - `world.place(plan("space"), { at: [0, 400, 0] })`: stars, Milky Way and the Earth with land, clouds and a glowing edge. It fades in as the camera climbs; `when: (F) => 0..1` sets it by frame. `planet: { dir, size }` moves the Earth, `planet: null` is deep space.
  - `world.place(plan("sea"), { at: [200, 0, 0] })`: open water to the horizon with clouds, islands and rocks. The film needs `sea: {}` in its `FilmSpec`.
  - `world.clouds({ at, x, y, z })` puts the same clouds over any other place.
- Outdoor kinds: forest jungle meadow farm park yard street village desert beach snowfield mountain swamp graveyard ruins launchpad (gantry, table with its top 0.5 m up, tanks, floodlights; the rocket is the short's own). Streets and villages bring ground, lamps, dressing and real houses around the free ground (`house()`; `noTown: true` leaves them out); a beach has the sea behind it (toward -z). The houses the story is about are modelled in `sets.ts`.
- Rooms: home bedroom kitchen classroom clinic office shop library lab cell workshop hall cave. Things the script names are placed first (`NAMED` in `kit/env/props.ts`).
- Single pieces: `world.prop`, `.water`, `.mirror`, `.decal`, `.air`, `.mist`, `.shaft`, `.lamp`, `.lightning(frame)`, and `surface(kind, {...})` for any material of your own set.
- Weather belongs to the whole film: rain on the street also wets every other `surface` that is outdoors. For a film that goes inside, pass `outside: (F) => 0 | 1` so no rain falls in the room. Two different weathers in one film are not supported; pick the one the story needs most.

## 3. The techniques

| Technique (keywords) | What it does | In the engine | Use it | Leave it out |
|---|---|---|---|---|
| **Geometry** | | | | |
| Detailed geometry, geometry variation | no two plants, rocks or props alike | seeded shapes in `nature.ts`, `props.ts` | always | |
| Displacement | real height in the ground, mountains, cave walls | `ground({ relief })`, `peaks` | open country | streets, floors, under feet |
| Normal / bump mapping | small relief that light picks up | `surface` (computed from the same height as the colour) | always | |
| Bevels | edges catch a line of light | `Builder` rounded boxes | always | |
| **Materials** | | | | |
| PBR: albedo, roughness, metallic | 24 surfaces that answer to light differently | `surface(kind)` | always | faces, painted signs |
| Procedural texturing | no image files, no visible tile: triplanar plus two larger noise scales | `RECIPES` | always | |
| Texture blending | grass into soil, plaster off brick | `over`, `where: patches, low, up, path` | paths, old walls | new, clean places |
| Edge wear, weathering | age and use | `grime`, `wear` | cell, workshop, ruins, street | clinic, lab |
| Texture resolution | 512 px over 0.5-4 m, mipmaps, anisotropy 16 | `maps` | always | |
| **Depth and composition** | | | | |
| Foreground, middle, far layers; parallax | the camera move shows depth | plants near the path, props, trees, mountains, groves | always | |
| Foreground occlusion | something near crosses the edge of the frame | plants beside the camera path | wide and medium shots | in front of a face |
| Atmospheric perspective | distance fades into the sky's colour | fog of `RealWorld`, `haze` | outdoors | small rooms |
| A view through the window | depth for the price of one picture | `room` cuts it above low furniture | rooms with a back wall in frame | cave, shop |
| **Procedural placement** | | | | |
| Poisson disk, density maps, alpha masks | natural spacing: thick patches, gaps, never a grid | `poisson`, `patches`, `keepClear` | plants, props, trees | rows that people made (desks, graves) |
| Context-aware, environmental storytelling | the place tells who lives here | `env.json` things, `NAMED`, room tables | always | objects that raise a question the story does not answer |
| **Light** | | | | |
| Global illumination | bounce light | hemisphere fill, HDR sky, warmer and dimmer sky light indoors | always | |
| Ambient occlusion, soft shadows, HDR environment, shadow bias | contact and softness | `real` preset, `kit/light.ts` | always (already on) | |
| Volumetric light | beams through a window or leaves; follow the real sun | `shaft` | daylight in rooms, forest, cave | rain, night, bright white rooms |
| Context-aware light | overcast weakens the sun, lamps grow at night | `update`, `lamp`, `veil` | always | |
| **Effects** | | | | |
| Particles | dust, pollen, rain, snow, leaves, embers, fireflies, ash, sand | `air` | one kind per place | more than two kinds |
| Wind field, turbulence | gusts travel through the grass | `WIND` | plants, storms | |
| Decals | cracks, stains, footprints, tyre marks | `decal` | where something happened | everywhere |
| Fresnel, flow maps | water that runs and reflects at a low angle | `water` | streams, ponds | |
| Flood wave, head difference, delayed run-up | one connected height field across a breach, animated flow vectors and wave normals | `shorts/flood_house/flow.ts` extends `world.water` | compare before, breach, advancing crest and settled level | overlapping river and floor planes |
| Depth attenuation, screen-space refraction, Fresnel, planar reflection | sample scene colour and depth, reject foreground leaks, perturb the reflected view | `flood_house/flow.ts` colour pass | wet streets and floodwater close to camera | duplicate reflection passes during AO and DOF |
| Rain ripples, turbulence, contact foam | time-shift drop rings and restrict foam to the moving front and submerged edges | `flood_house/flow.ts` | active rain or breaking water | uniform white foam or unbounded flow UV stretch |
| Colour absorption by depth (Beer-Lambert), turquoise shallows | red light dies first, so shallow water is clear and turquoise and deep water blue-green; the bed shows through at the edge | in the water's shader, per metre of water: `exp(-depth * vec3(1.05, .27, .20)) * exp(-depth * .16)`, over a dark blue-green `(.018, .118, .150)`; the bed comes from the refraction pass | sea, lake, beach, any clear water near the camera | muddy flood water |
| Foam lace, torn foam, breaking crest foam | a fine net of bubbles that tears open where there is little of it, thick white only on the crest and at the shore | two layers of cell noise (F2 - F1), about 6 and 17 cells per metre, bent by slow noise, times a per-vertex `foam` 0..1; rough (0.85) where white, glossy (0.07) where clear | waves, shoreline, splashes, wakes | still ponds; an even white band |
| Layered wavelets, normals that fade with distance | sharp small crests and wide troughs; no shimmer far away | six octaves of ridged noise, each running its own way; an octave fades out before it is smaller than a pixel, then roughness rises instead | open water, always | |
| Wet shoreline | sand or ground turns darker and glossier where the last wave reached | darker colour and lower roughness by height above the water, with a soft uneven edge | beach, river bank, puddles | dry places |
| Running bond, displacement, normal mapping, bump mapping, contact AO | use metre-scale UVs across panels, tessellate, sample height separately from the normal map | `flood_house/finish.ts` and `sets.ts` | masonry, poured concrete, window reveals | stretched UVs, applying height as colour |
| Volumetric cloud sampling, HDR environment, wet pavement | integrate cloud density along the view and fade rain, direct light and fog together | `flood_house/finish.ts` with RealSky | storm clearing into sunlight | rain inside a room |
| Centrifugal pump, volute, induction motor, hose coupling | model the fluid path, support, cooling fins, fasteners and drive state | `flood_house/pump.ts` | hero equipment | control hidden by a rail or unreachable by the hand |
| Planar reflections | wet street, polished floor | `mirror` | rain in town, clinic, hall, shop | grass, soil; more than one in view |
| Lit clouds | cumulus with a dark base, bright top and torn edges, lit by the real sun | `clouds`, `place` of a sky or sea | sky, sea, any wide shot that looks up | rooms |
| Star field, procedural planet, atmosphere glow | space with an Earth that turns | `place` of a space | above the air | |
| Weather | clear cloudy rain storm snow fog wind sandstorm | `new RealWorld(root, { weather })` | when the text says it | as decoration |
| **Camera and picture** | | | | |
| Environment-aware framing, perspective, easing | one continuous camera | `kit/film/direct.ts` | always | |
| Depth of field | background only, never the face | `real` | always (already on) | |
| ACES, colour grading, colour temperature, bloom | one finished picture | `kit/film/quality.ts` | always (already on) | |
| **The real world (learned from the owner's four reference films, 2026-12-27; `holey_fence` is made with them)** | | | | |
| Selective ink, material contrast | drawn people stand out because nothing else has a line | `RealWorld` (no outline anywhere), people from `kit/character/bean` | always | never outline the world |
| Hard-surface modelling: lathe, extrusion, greebles | smooth turned bodies, rivets, hinges, pipes, springs, true proportions | `Builder`, `kit/real/loco.ts` as the example | machines, tools, buildings | things far away |
| Automotive & street realism | curved extruded body profiles with wheel-well cutouts, treaded tires + alloy rims + brake calipers, transparent physical glass, multi-part engines, raised concrete curbs, lane markings, storm drains, 2-post lift & mechanic tool chest | `kit/real/auto.ts`, `kit/real/road.ts`, upgraded `house()` in `kit/real/world.ts` | vehicles, urban streets, workshops | open wilderness |
| Vehicle close-up detail | lofted hood, pressed sheet metal, tires that bulge, lamps with a bowl and fluted glass, a complete inside | the recipe with numbers: `real_vehicles.md`, "Detail recipe" | every vehicle or machine the story is about | traffic far away |
| Clear coat, roughness variation, environment map | glossy paint that mirrors the sky and is dull where it is worn | `pbr("paint")`, `RealSky.bake` (automatic) | painted things, glass, metal | cloth, soil |
| Curvature-based edge wear, chipping, rust streaks, height-based grime | bright edges, chips down to primer and steel, dirt that climbs from the ground | `pbr` options `wear`, `dirt`, `dirtY` | everything that has been used | evenly over a whole surface (it looks like camouflage) |
| Wood grain with cracks, rail profile, contact polish | grey split timber, a rusty rail with a shining head | `pbr("timber", { axis })`, `railway` | fences, sleepers, houses | |
| Instanced scatter | thousands of single stones | `railway`, `plants`, `boulderGeo` | tracks, slopes, shores | |
| Ridged multifractal, domain warp, slope masking | cliffs with real ridges, snow only on the ledges | `massif`, `pbr("rock", { snow, scale })`; `far: "alps"` | behind open country | streets, deserts |
| Bough geometry, single leaves, grove noise | conifers made of boughs, leaf trees with dark insides and bright tops, irregular groves | `spruces`, `leafTrees` (automatic) | outdoors | |
| Sastrugi, strata, sparkle, blue shade | wind-cut ripples, layers in a cut face, glittering snow | `pbr("snow")`, a snowy place | snow | |
| Sky gradient, cirrus, key/fill ratio, warm and cool contrast | deep blue sky, streaked cloud, low warm sun, cool shadows | `RealSky`, hour `"alpine"` | always | |
| Volumetric-looking vapour, noise erosion, self-shadowing | steam, smoke and powder with a lit and a shaded side and torn edges | `world.puffs`, `steam`, `Vapour` | engines, chimneys, cups, storms | across a face |
| Contact shadow | dark where things touch | quality `"real"` (already on) | always | |
| Natural greens | olive, not neon | `tint` of the place (automatic) | grass, trees | |
| **Speed** | | | | |
| Instancing, frustum culling, LOD | thousands of plants in a few draw calls; far ones thin out and shrink, they never pop | `plants` (14 m chunks) | always | |
| Cached procedural assets | a surface is computed once per render tab | `maps`, `plain` | always | |
| Adaptive shadows | the shadow area follows the camera height | `light.fit` | always (already on) | |

Three techniques have an equivalent here, because the renderer draws frames in any order and in several tabs at once:
- **TAA** needs the previous frame, so it would give wrong pictures. Instead: 4× MSAA, mipmaps, anisotropic filtering, and motion that depends only on the frame number.
- **Texture atlases:** each surface packs colour + height and normal + roughness + metal into two textures, and `Builder` merges everything of one material into one mesh.
- **Global illumination** is approximated with sky fill, bounce colour and occlusion. There is no ray tracing.

## 4. Rules that keep it correct

- Everything is a pure function of the frame. No `Math.random`, no clock, no state carried from the last frame.
- See-through meshes from `air.ts` hide themselves from the depth and occlusion passes. A new one must do the same, or it leaves a hard shape in the focus blur.
- Indoors pass `outdoors: false` to `surface`, or the room gets wet and snowed on.
- Leave air around the faces: no busy pattern, beam, pole, tree or bright lamp directly behind a head.
- The sun must reach the side of an object that the story shows. Look at every hero object once in a close still before going on.
- Weather and hour must stay the same as in the narration for the whole visit.
- A kind of place that is missing: add a line to `OUTDOOR` or `ROOMS` in `kit/env/index.ts` (and to `AROUND` in `kit/real/world.ts` for the land around it) and its words to `WORDS` in `kit/env/plan.ts`; then every later short has it. Run `npx tsx kit/env/test/env_checks.ts`.

## 5. Speed

Measured on the Mac (M1, 1080×1920, one tab): forest 292 ms per frame, the same shot with only the bare land 299 ms, stormy village with reflections 343 ms, furnished room 253 ms. The start of each render tab takes several seconds longer, 5-25 s in all on a busy machine (surfaces and plants are computed), so always render with `--timeout=120000`; the default 30 s can run out. If a place is slow: lower `density`, shorten `x`/`z` to what the camera sees, use one `mirror` with a smaller `px`, then fewer kinds of plants. Never lower the picture preset for one place.
