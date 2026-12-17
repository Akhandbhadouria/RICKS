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

## World
- `forest(xRange, zRange, n, keep)` → tree entries for `buildLand({ trees })`: 100-150 trees three deep behind each set, groves at the sides,
  a few along banks; `keep(x, z)` keeps every set, mark, road and camera pass clear.
- `meadow(land, worn)` after `buildLand`: less neon grass, dry and lush patches, bare earth at up to 8 working spots.
- `naturalShore(land, root, edge, out, skip)`: sculpted boulders at the water's edge instead of the smooth shore balls.
- Boulder clusters (one big rock + two small, half sunk) at forest edges; ~70 extra bushes; low mounds in `hills` to break the flat ground.
