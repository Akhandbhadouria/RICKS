# Real-looking vehicles and a natural world (kit/real)

Approved on ghost_army (2026-12-15) after a scored test (experiments/ghost_army_real: iter0 3.4 → iter2 6.8 / 10 on vehicle realism,
geometry, materials, lighting, environment). The toon characters, camera, captions and sound do not change: only machines and ground.

## When
Any machine the story names (tank, truck, bulldozer, plane, boat, car, gun): a box-and-cylinder cartoon machine reads as plastic next to
the vq1 picture. Any open country: the bare `buildLand` lawn reads as a green screen; a forest and natural ground fix it.

## Vehicles
- Ready: `realVehicle("tank" | "dozer" | "truck")` from `kit/real/vehicles.ts`.
- New ones: model in **Sculta** (github.com/wrong-nebula/sculta, GPL-3; npm `sculta-3d`). Install it outside the kit, without its
  install scripts: `mkdir tools/sculta && cd tools/sculta && npm init -y && npm install sculta-3d --ignore-scripts` (it runs local wasm).
  Write a Python generator like `kit/real/models/gen_tank.py` (Sculta-Pipe has no nested comprehensions and no `==`: generate coordinate
  lists in Python as literals). Z up, metres, nose on +x; one named part per material: `| mat("olive_paint", color=(…), metallic=, roughness=)`.
  `tools/sculta/node_modules/.bin/sculta eval --no-strict --scene --out x.glb --render x.png --view iso --size 600 x.sculta`
  (look at the png; every part must say WT=ok), then `node scripts/glb2json.mjs x.glb x.json` and `realModel(json, { turn: -Math.PI / 2 })`.
- Detail that sells it: track loops with grousers, road wheels, sprockets, hatches, rivets, tools, hollow horns (cut a smaller cone), glass.
- Materials weather in the shader (`WEAR` in `kit/real/real3d.ts`, by material name): dust and dried mud from the ground up, faded mottled
  paint, chipped paint; add an entry for a new material name or pass `wear`.
- Under every parked vehicle a `mud()` patch; the vehicles sit IN the ground.

## Detail recipe (so that a vehicle never looks like a toy)
For every vehicle the story is about, modelled with `Builder` + `pbr` in the short's own folder, or in Sculta. Look up the real type first: its
length, width, wheel size, clearance and parts. No brand logo. Numbers below fitted a small old 4x4 (wheel radius 0.42 m); scale them to yours.

| Part (keywords) | How to build it |
|---|---|
| **Lofted body panels**, crowned hood | a skin through cross-sections (half width, top, bottom, corner radius, crown); the hood narrows to the front and arches 2-3 cm. Never one box |
| **Pressed sheet metal**, fenders, mudguards | thin sheet, 15-25 mm, that follows a curve in the side view; a rolled lip on open edges, pressed ribs on flat panels |
| **Panel gaps**, seams, hardware | a dark line of 5-6 mm where the hood meets the body; latches, hinges, louvres, rivets, handles, tow hooks |
| **Wheel-well cutouts** | the arch is cut out of the side panel, about 1.15 x the wheel radius, with a dark inner guard behind it |
| **Paint**: clear coat, weathering | `pbr("paint", { color, under, wear, dirt, dirtY })`: wear about 0.16, dirt about 0.55 that climbs from the ground |
| **Tire**: tread blocks, shoulders, sidewall | a turned profile that is widest at 0.8 of the radius; about 26 lugs cut 4-5 % deep, the two shoulders shifted against each other |
| **Tire bulge, contact patch, deflation** | the rubber below the ground line is pressed flat, the walls bulge outward and the patch grows longer. A tire with full air is pressed a little too: never a perfect circle on the ground |
| **Rim**: hub, wheel nuts, vent holes | a turned dish at 0.6 of the radius, vent holes, five six-sided nuts, a hub cap, a valve. Tire and rim turn together, by distance / radius |
| **Headlamp**: bezel, reflector bowl, bulb, fluted glass | polished ring, a parabolic bowl (roughness about 0.07), a small bulb, a domed clear glass with fine vertical ribs |
| **Tail**: gate, tail lamps, bumper | ribbed gate, hinges, domed red and amber glass in dark housings, a separate bumper on brackets |
| **Inside** | seats with seams, steering wheel, dashboard with gauges, pedals, gear lever, floor mats: the camera sees them in every open or glazed vehicle |
| **Underside** | frame rails, axles, springs, exhaust: visible at low angles |
| **Weight** | the suspension gives way, the body rolls and pitches, wheels sink into sand, snow or mud and push it up at the sides; tracks stay behind; dust, spray or smoke starts at the contact |

Other machines (train, ship, plane, crane): the same rule, with that machine's own real parts.
Test before any frame is shown: a close still from the front corner at wheel height. If it reads as a toy, look first at round tires on the ground, body
panels without a curve, missing gaps, and lamps without depth.

## World
- `forest(xRange, zRange, n, keep)` → tree entries for `buildLand({ trees })`: 100-150 trees three deep behind each set, groves at the sides,
  a few along banks; `keep(x, z)` keeps every set, mark, road and camera pass clear.
- `meadow(land, worn)` after `buildLand`: less neon grass, dry and lush patches, bare earth at up to 8 working spots.
- `naturalShore(land, root, edge, out, skip)`: sculpted boulders at the water's edge instead of the smooth shore balls.
- Boulder clusters (one big rock + two small, half sunk) at forest edges; ~70 extra bushes; low mounds in `hills` to break the flat ground.
