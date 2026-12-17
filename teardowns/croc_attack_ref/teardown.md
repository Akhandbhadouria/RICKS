# Teardown: daysalive3d "stranded in a crashed plane surrounded by raptors" (Instagram, 64.6 s)
Scope (user's brief): the attack and survival sequences, i.e. the tension between the animal and the character.
Measured with reverse-video (measure.py, listen.py, strips). Tags: (measured) measures.json · (heard) listen.json · (seen t) frame/strip · (inferred).

## The format (same family as our "Stranded" series)
"You're stranded in X surrounded by Y. So you… But…" chain, 244 words, 229 wpm, 18 sentences (measured). Semi-realistic 3D
humans and animals, one-word captions (100 % single word, held 0.23 s) (measured). It is our series' format; what differs is
how the THREAT is staged and shot.

## Numbers that matter for the attack
| | reference | our croc_swamp v1 |
|---|---|---|
| Cuts | 40 cuts, 37.1/min, mean shot 1.58 s, Q4 shots shorter (1.35 s) (measured) | 0 cuts (kit rule) |
| Camera | handheld push/pull 80 %, handheld 12 % (measured): it never stops moving, small drift | spline camera, 1 cm drift |
| Face on screen | 59 % of the time, mostly wide/medium (measured) | close-ups + wides |
| Impacts | 15 "punch impact" calls, mostly on attacks (heard) | soft generic hits |
| Music | only 6 % of the time (heard): the attacks are carried by impacts + voice, music only under 3 short stretches | very low bed |
| Look at the climax | night, cold blue, dark frames 5 % (measured) | bright night blue |

## How an attack is staged (seen)
1. **The animal enters from OUTSIDE the frame, close** (strip 0:36.6): the man crouches calmly at the suitcase; a raptor
   comes in from behind-right in ~0.25 s (f16-f20); on f20-f22 he throws himself back, f24-f27 he is on the ground on his butt,
   one arm up as a shield, while it runs past within ~1 m. Reaction lag: 2-3 frames after the animal appears.
2. **Burst through a barrier, inches away** (strip 0:19.8): standing man, a head smashes through a window ~1.5 m away
   (f11-f13), shards; he flinches (arms up, body twists away) within 3-4 f; the head thrashes in the hole, jaws open.
3. **Claws reaching through a gap** (0:06.2): the man pulls back as claws reach between the seats; he kicks at them.
4. **The watcher** (0:43.1-0:44.7): an extreme close-up of the predator's EYE, then its claw on the latch: the animal studies
   him. The threat is shown thinking before it attacks.
5. **Night climax** (0:49.8-0:54.9): claw lifts the latch (ECU), door swings, the pack pours in; the man's face in shock,
   mouth open, close-up.
6. **Every reaction is physical**: arms up, weight thrown away from the animal, falling, scrambling; never standing still.

## The formula for an attack beat (new words, not theirs)
calm task → a cue (a sound, a ripple, an eye) → the animal fills the frame from outside within 0.2-0.3 s → impact sound on the
contact frame → the hero's body reacts 2-3 f later (flinch, fall) → a second motion of the animal (thrash, snap) → the hero's
escape move → a beat of false calm → a new attack from a new direction.

## Recreate plan (Remotion + three.js kit)
- Animal: a realistic model in the toon world (as the kit already does with machines): scales, wet sheen, a spine that bends.
- Camera: keep handheld drift but larger at attacks (impact shake 2-4 cm, roll 1°, decaying in ~10 f); allow a few hard cuts on
  attack frames in the experiment (the kit's one-take rule is a clash: the user decides).
- Sound: impacts on every contact frame, hiss/growl before, screams 2-3 f after, heartbeat under the buildup, music short.
- Clashes with our rules: cuts (kit: 0 cuts); realistic animal next to toon hero (kit already mixes real machines + toons).
