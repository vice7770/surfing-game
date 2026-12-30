# The High stance, the release (`?highStance=on`)

30 December 2026, branch `claude/high-stance`, from `claude/turn-force`. Off by default. Gap G18 of `docs/research/movement-gaps.md`.

**What real surfers do.** On the climb the legs are nearly straight, 10 to 15 degrees of bend at the knee, and the body is light on the board; then they bend again. In 57 turns at the top read from the owner's clips the legs are longest about 0.46 s after the deepest crouch and 0.14 s before the nose is highest.

**What the game does without it.** Read from stored rides of the turn's builder (Compress and Crouch let go in the turn, four waves): Compress reaches the riding stance (42 degrees at the knee) after 0.57 to 0.62 s and goes 4 cm past it at most, 26 degrees after a second; Crouch reaches it after 0.35 to 0.52 s and goes no further. No climb comes to 15 degrees. Two reasons: the aim past the riding stance is 4 cm and exists for Compress only (`EXTENSION_TALL`), and it is a second movement that begins once the first is over.

## What was built

`HighStance` in `src/physics/highStance.ts`, told by `AttachedRider.prepareLeg` on every step. There is no button of its own: it is what the legs do as the player lets a stance go.

1. **It starts** as a stance is let go quickly (`StanceHand`, as for the push of the low turn: a button or a key, not a trigger eased off) on the climb: the water under the board slopes by 6 degrees and more, and either the stick is still turning the board up it or the board points no steeper down than about 37 degrees. Under 10 m/s through the water.
2. **One movement**: 0.45 s from Compress's depth to 5.5 cm past the riding stance (12 degrees at the knee, about 15 under load), less for a shorter way, quickest in the middle. Near the limit of the knees it waits, as the push of the low turn does.
3. **Never while the lean is still deep.** Over 35 degrees it waits up to half a second for the surfer to come up; then the letting go is forgotten. Long legs on a deep lean never came over (`turn-force/README.md`, section 18).
4. **It ends by itself**: as the stick goes to the other side, as the board comes over the top (0.25 less up the slope than at its most), as the slope is left behind, or after 0.8 s. The legs give back to the riding stance in 0.3 s. If the stick goes over before the riding stance is reached, nothing goes past it.
5. **A stance pressed takes over at once.**

## The same to the last digit with the switch off

100 rides on five waves (Medium 1: 1, 3, 4; Big 1: 1, 5; stances let go and held in the turn), 32,416 stored rows: all the same as `claude/turn-force` at 710ccb423, from which this branch comes.

## What it does

Being ridden. Until that stands here the switch is not ready for the owner's test.
