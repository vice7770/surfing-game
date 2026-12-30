# The High stance, the release (`?highStance=on`)

**Verdict, 30 December: not good enough, it stays out of the test.** None of 93 climbs came to 15 degrees of bend within 0.45 s of the letting go, about one in three did before the nose was highest, and most of those went on to a locked knee. It costs no falls. The numbers are at the end.

30 December 2026, branch `claude/high-stance`, from `claude/turn-force`. Off by default. Gap G18 of `docs/research/movement-gaps.md`.

**What real surfers do.** On the climb the legs are nearly straight, 10 to 15 degrees of bend at the knee, and the body is light on the board; then they bend again. In 57 turns at the top read from the owner's clips the legs are longest about 0.46 s after the deepest crouch and 0.14 s before the nose is highest.

**What the game does without it.** Read from stored rides of the turn's builder (Compress and Crouch let go in the turn, four waves): Compress reaches the riding stance (42 degrees at the knee) after 0.57 to 0.62 s and goes 4 cm past it at most, 26 degrees after a second; Crouch reaches it after 0.35 to 0.52 s and goes no further. No climb comes to 15 degrees. Two reasons: the aim past the riding stance is 4 cm and exists for Compress only (`EXTENSION_TALL`), and it is a second movement that begins once the first is over.

## What was built

`HighStance` in `src/physics/highStance.ts`, told by `AttachedRider.prepareLeg` on every step. There is no button of its own: it is what the legs do as the player lets a stance go.

1. **It starts** as a stance is let go quickly (`StanceHand`, as for the push of the low turn: a button or a key, not a trigger eased off) on the climb: the water under the board slopes by 6 degrees and more, and either the stick is still turning the board up it or the board points no steeper down than about 37 degrees. From 10 m/s through the water on there is no push: the legs come up by their own law and go on past the riding stance from 5 cm short of it.
2. **One movement**: 0.45 s from Compress's depth to 5.5 cm past the riding stance (12 degrees at the knee, about 15 under load), less for a shorter way, quickest in the middle. Near the limit of the knees it waits, as the push of the low turn does.
3. **Never while the lean is still deep.** Over 35 degrees it waits up to 1.5 s for the surfer to come up; then the letting go is forgotten. Long legs on a deep lean never came over (`turn-force/README.md`, section 18).
4. **It ends by itself**: as the stick goes to the other side, as the board comes over the top (0.25 less up the slope than at its most), as the slope is left behind, or after 0.8 s. The legs give back to the riding stance in 0.3 s. If the stick goes over before the riding stance is reached, nothing goes past it.
5. **A stance pressed takes over at once.**

## The same to the last digit with the switch off

100 rides on five waves (Medium 1: 1, 3, 4; Big 1: 1, 5; stances let go and held in the turn), 32,416 stored rows: all the same as `claude/turn-force` at 710ccb423, from which this branch comes. That was ridden before the form for a fast board (the second commit) went in; with the switch off nothing of either is made.

## What it does

Big 1 wave 5 and Medium 1 wave 4; Compress and Crouch, full and three quarters of the stick, let go with the nose 65 or 55 degrees below the line of the wave; then the stick thrown over with the nose at 35 below, or back to the middle with the stance, or half kept and then thrown over. A trunk of its own for each letting go, the same moment with and without the switch. Speed through the water at the letting go: 9.4 to 10.3 m/s on Medium (15 of 24 a side under 10), 10.3 to 12.6 on Big.

| | on today's game (45 pairs) | with `turnForce=on` (48 pairs) |
|---|---|---|
| 15 degrees of bend within 0.45 s | 0 | 0 |
| 15 degrees before the nose is highest | 13 (without 0) | 16 (without 0) |
| 15 degrees at all | 14 (0) | 21 (4) |
| after, s, middle (least to most) | 0.84 (0.57 to 1.70) | 0.90 (0.70 to 2.38) |
| the riding stance reached after, s, middle | 0.67 | 0.77 |
| a knee gone under 5 degrees of bend | **14 (0)** | **16 (1)** |
| down within 2 s | 5 (5) | 6 (6) |

- **What stops it is the way to the riding stance.** On a board of 10 m/s the legs come up no faster than the feet can spare, 0.7 to 0.8 s; from there to nearly straight takes only 0.1 s more. The 0.45 s of the clips would need a push at that speed, and every push tried there threw the surfer (`turn-force/README.md`, section 16).
- **The locked knee is a fault**: the aim is 55 mm past the riding stance, two bones of 0.45 m are straight at 60, and the legs run on to 69 to 73 mm in the middle and 89 at the most, with 0.6 to 0.7 body weights on the board. The leg has no stop of its own there, so it gets longer than it is. Without the switch that happened once in 48 climbs.
- **Not ridden**: boards slower than 9.4 m/s at the letting go, where the push itself has more to say, and more than these two waves.

**Before it is tried again**: a stop at the end of the way that holds without load, and hands that let the stance go later, on the climb, once the board is under 10 m/s.
