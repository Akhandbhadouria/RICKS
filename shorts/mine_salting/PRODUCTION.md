# Production Sheet — *The Needle That Sold Worthless Dirt* (`mine_salting`)

- **Total length:** 1723 frames (`57.43 s` at `30 fps`), `1080×1920`
- **Sentences (`SENT`):** `[0, 98, 196, 255, 313, 353, 550, 596, 688, 740, 844, 893, 954, 1118, 1251, 1375, 1487, 1612]`

## 1. Shot-by-Shot Table

| # | Function | Anchor (frame) | What is seen | Camera (`fov`, move) | Place / Hero | Transition | Pose & Face | World / Living | Sound cue |
|---|---|---|---|---|---|---|---|---|---|
| 0 | hook | "stabbed" (f7) | Swindler stabs locked canvas ore bag with glass syringe full of gold liquid | 87.7° push -> 76° macro on needle/bag | Shack (afternoon) / Ore bag + syringe | — (starts moving f0) | Swindler lean-in, `smug` | Dust motes + swinging lantern | f0 needlejab + liquid squirt |
| 1 | context | "stamps" (f131) | Inspector slams heavy brass wax seal onto sample sack | 87.7° low angle 0.4×, whip pan | Shack (afternoon) / Brass seal | hard cut f98 | Inspector stomp, `serious` -> `smug` | Wax puff + hanging lamp | f131 heavy wax stamp thud |
| 2 | mockery | "laughs" (f215) | Inspector laughs and taps his tamper-proof padlock | 82° push on face | Shack (afternoon) / Padlock | continuous pan | Inspector `laugh`, hand tap | Swindler peeks from doorway | f215 lock clink |
| 3 | boast | "Nobody" (f255) | Inspector boasts `"Nobody sneaks a single speck past me"` | 78° tight push | Shack (afternoon) / Padlock | continuous | Inspector `talk` + `smug` | Lantern sway + dust | f260 chest thump |
| 4 | turn | "locks" (f320) | Inspector slams shack door shut; lock clicks | 92° pull back | Shack (afternoon) / Door | hard cut f353 (night) | Inspector `walk` out | Door slam dust puff | f320 door slam + bolt click |
| 5 | secret | "creeps" (f385) | Midnight: Swindler creeps in with box of 12 glass needles | 87.7° slow creep arc | Shack (night) / Box of 12 needles | 6f fade -> night f353 | Swindler crouch `walk`, `nervous` -> `smug` | Moonlight shafts + motes + lantern | f385 creak floorboard |
| 6 | action | "slips" (f550) | Macro: needle slips cleanly through woven canvas cloth | 100° macro through foreground | Shack (night) / Canvas + needle | hard cut f550 | Swindler hand steady | Floating dust in beam | f555 fabric pierce |
| 7 | false alarm | "pulls" (f603) | Pulls needle out; canvas looks completely dry and untouched | 85° slow push | Shack (night) / Dry canvas | continuous | Swindler `thinking` | Lantern flicker ±4% | f605 glass clink |
| 8 | dip | "flake" (f707) | Close on dry grey rock & clean sack; zero flakes on top | 78° slow drift | Shack (night) / Ore sack | hard cut f740 (dawn) | Swindler `smug` grin | Moth / dust drift | f710 quiet hum |
| 9 | escalate | "ships" (f755) | Dawn: Inspector loads all 12 sealed bags onto assay wagon | 90° wide -> pan | Wagon (dawn) / 12 sealed bags | hard cut f740 | Inspector `walk`, `proud` | Dawn clouds + chimney smoke | f755 crate thud |
| 10 | escalate | "suspects" (f860) | Inspector pats the `"CITY ASSAY LAB"` crate | 84° push | Wagon (dawn) / Crate sign | continuous | Inspector `smug` | Wagon lantern sway | f865 wood pat |
| 11 | question | "liquid" (f914) | Tight on glowing clear vial: `"But how can clear liquid fake a gold mine?"` | 76° tight push | Lab Bench / Glass vial | hard cut f893 | — (object macro) | Liquid shimmer | f914 glass chime |
| 12 | mechanism | "dissolves" (f1023) | Cutaway: gold nugget drops into acid beaker, dissolves into yellow soup | 95° top-down | Lab Cutaway / Acid beaker | hard cut f954 | — (cutaway) | Bubbles rising in beaker | f1023 acid fizz |
| 13 | mechanism | "soaks" (f1163) | Macro X-ray: 3 yellow drops soak deep into porous grey gravel | 102° macro | Bag Cutaway / Gravel pores | hard cut f1118 | — (cutaway) | Expanding yellow stain | f1163 liquid drop |
| 14 | mechanism | "bakes" (f1272) | Brick assay furnace roars; liquid bakes back into pure solid gold beads | 88° push into furnace | Furnace / Brick kiln | hard cut f1251 | — (cutaway) | Roaring flame + rising embers | f1272 furnace roar + gold ding |
| 15 | tension | "weighs" (f1453) | Assayer cracks brass seal and places shining gold bead on scale | 80° slow push (near-still) | Assay Lab (afternoon) / Brass scale | hard cut f1375 | Assayer `thinking` | Dust motes + scale needle | f1418 wax crack + f1453 scale clink |
| 16 | climax (EXAG.) | "blinds" (f1499) | Readout slams MAX, blinding monocle; Buyer dumps mountain of cash | 104° whip + shake | Assay Lab / Cash mountain | continuous | Assayer `shocked`, Buyer `excited` | Cash stack burst + light flash | f1499 ding + f1546 cash thud |
| 17 | ending + loop | "bag" (f1705) | Swindler pockets cash; Inspector hugs tamper-proof bag (matches f0 framing) | 87.7° push matching f0 | Shack/Lab -> Bag | hard cut f1660 -> dead cut f1723 | Swindler `smug`, Inspector `proud` | Dust motes | f1622 coin jingle, dead cut f1723 |

## 2. Places & Set Spec (`sets.ts`, `lights.ts`, `world.ts`)

1. **Shack (`afternoon` & `night`)**: Timber walls (`paintedWood`), plank floor with joints, heavy workbench, shelves with ore jars, hanging oil lantern, barred window (moonlight shafts at night), doorway, `"SAMPLES"` & `"TAMPER-PROOF"` signs.
2. **Dawn Wagon (`dawn`)**: Cobble/dirt yard, timber shipping wagon with `"CITY ASSAY LAB"` & `"12 BAGS"` signs, stacked canvas sacks, swaying lantern, dawn sky.
3. **Lab Cutaway (`insert`)**: Dark slate lab bench, glass acid beaker with bubbling yellow liquid, cross-section gravel bed showing pores absorbing yellow droplets, brick assay furnace (`"1100°C"`) with glowing coals, roaring fire, and rising embers.
4. **Assay Lab (`afternoon`)**: Warm oak counter, brass balance scale with moving needle, `"GOLD ASSAY"` & `"SOLD"` signs, towering green cash stacks, bright window light.

## 3. Cast (`cast.ts`)
- **Swindler (`swindler`)**: Dark coat, vest, flat cap, sly moustache, holds glass syringe / needle box / cash sack.
- **Inspector (`inspector`)**: Tan uniform, pith/brim hat, thick eyebrows, holds brass wax seal / padlock / hugs bag.
- **Assayer (`assayer`)**: White lab apron, round glasses / monocle, holds magnifying glass / gold bead.
- **Buyer (`buyer`)**: Top hat, burgundy suit, gold watch chain, dumps cash stacks.
