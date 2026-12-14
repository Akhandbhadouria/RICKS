# Face reference analysis (ref_23_face.webp, measured 2026-12-14)

Measured by pixel analysis (the white face fill as one region, the dark ink as another). Units: the face fill's widest width
(453 px in the 804×696 frame) = 1.0.

| Part | Measured | Look v3 uses |
|---|---|---|
| Head outline | ~21 px ink at the chin, ~18 px at the sides = 4-4.5 % of width | thick inverted-hull ink (`outline3`) |
| Head width by height | 0.85 under the hat brim · 0.97 at the eyes · **0.99 widest at the cheeks, just below the eyes** · 0.95 · 0.90 half way to the chin · 0.80 · 0.58 near the bottom | `headShape3`: cheek bulge below the eye line, superellipse squaring toward a broad rounded chin |
| Chin to body | outline ends, then **~28 px (6 %) of background**, then the body's own outline: the head floats, no neck | head centre = torso top + (jaw + 0.14) R |
| Face fill | flat white (#F4F2F1), no gradient across the face | `flatLit` material: the light's colour, no N·L |
| Eyes | 95 px wide (0.21), 86 px tall (0.19) with ink; centres 151 px apart (0.33); white oval, thick ink rim, black pupil low in the eye, the lid a bold line across at ~40 % | white oval, pupil low, lid line, `sep` 0.172 |
| Eye height | eye centre 0.40 of the width above the chin bottom | eyes at the decal centre |
| Brows | 95 px wide (0.21), 22-26 px thick (0.05), nearly straight, rounded ends, ~80 px (0.17) above the eye centre | bar 0.18 wide, 0.05 thick, 0.17 above |
| Mouth | a straight line 73 px wide (0.16), 13 px thick (0.03), ~100 px (0.22) below the eye centre | line 0.16 wide, 0.03 thick, 0.215 below |
| Nose, ears | none (two small brown hair patches show at the sides, under the hat) | none |
