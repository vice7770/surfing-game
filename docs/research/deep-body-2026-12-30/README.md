# The drawn surfer in deep and steep turns (30 December 2026)

Drawing only: no force, no point of the ride and no camera reads any of it. Two faults, two switches, both off as they come.

| Fault | Switch | Today | New |
| --- | --- | --- | --- |
| A point behind the rear shoulder in the turn at the top | part of `topBody=on` | with `topBody` the rear upper arm stood 60 to 72 degrees behind the chest (five surfers, one ride) | 39 to 44 on all five and on three rides |
| The rear hand and the rear knee under the water in the deep low turn | `deepBody=on` | fingertips 14 to 21 cm under in the middle of such a turn, 20 to 27 at the deepest | 4 to 5 cm, 7 at the deepest |

**What is not solved:** the rear knee. On the women it is out of the water in nearly every picture, on the men in Crouch it hardly gets better (see "The knee").

## Where the numbers come from
All are from the bench: rides kept step by step (60 a second) with the water as the page draws it, drawn again without a page (`tools/`).
- **The turn at the top:** three kept rides of one Medium wave (turn-top7-3, -4, -5), 10.9 to 11.3 s after the stand. No ride on Big with this turn was at hand.
- **The deep low turn:** 27 rides on 6 waves of the Canyon, Big and Medium, regular and goofy, in Mid, Crouch and Low, a plain hand on the stick. "A turn that holds" is a picture with the body 40 degrees over or more, weight on the feet and the hips at least 20 cm over the water: 332 pictures on 7 rides in Low, 144 to 151 on 4 in Crouch.
- Depths are along the water's own normal; the palm is measured at the root of the middle finger. Minus is over the water.

## 1. The shoulder
**Which joint:** the rear shoulder. The collar bone is at rest; the upper arm alone went 60 to 72 degrees behind the chest. A person's arm goes about 60 back past the hip and about 45 back from out at the side (AAOS joint ranges, from memory, not looked up again). The front arm is never behind the chest.

**Why:** clip 53's rear arm was set in the world, while the ride's own twist turned the chest to another side under it.

**The cure:** the rear arm goes round with the chest (`withChest` in `lipTurn.ts`). Behind it stands a limit as a guard (`TOP_BODY.behind`, `withinShoulder` in `HumanoidRig.ts`).

**A second fault that came with it:** the arm now passes the hip and the knee, and the step that keeps a hand out of the body pushed it away in one picture: the elbow snapped, 15.5 rad/s. The push now begins sooner and is followed softly there (`TOP_BODY.wide`, `push`).

| 15 pairs of ride and surfer | rear arm behind the chest | fastest elbow, rad/s | rear palm from the middle of a leg, nearest |
| --- | --- | --- | --- |
| before the softer push | 39 to 45 degrees | 2.4 to 15.5 | 2.2 cm |
| now | 39 to 44 degrees | 3.7 to 10.6 | 6.3 cm |

## 2. The hand
**Which hand:** always the rear one, regular and goofy, as clip 52 shows it. Nothing chooses it: whichever drawn hand is under the water is lifted. The front hand moved by 2.2 cm at most (surfers 1 and 5, all rides).

Low, turns that hold, cm under the water (middle, deepest):

| Surfer | palm today | palm new | fingertips today | fingertips new | elbow today | elbow new |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 9, 15 | -1, 0 | 15, 20 | 4, 6 | -21, -13 | -31, -22 |
| 2 | 9, 14 | -1, 0 | 14, 20 | 4, 6 | -21, -14 | -31, -23 |
| 3 | 14, 21 | -1, 0 | 21, 27 | 5, 7 | -23, -14 | -37, -25 |
| 4 | 14, 20 | -1, 0 | 20, 27 | 5, 7 | -21, -13 | -36, -24 |
| 5 | 13, 20 | -1, 0 | 20, 26 | 5, 7 | -23, -14 | -36, -25 |

- **Crouch:** the palm is 12 to 18 cm under at the deepest today and 3 cm over it new, the fingertips 15 to 23 and 1 to 2.
- **Mid:** never under (the nearest fingertip 8 cm over on the women, 1 cm on the men; 51 to 54 pictures on two rides): the men's fingers move by under 1 cm.
- **On the heel side** (goofy, four rides over 40 degrees) the nearest fingertip of either hand is 11 cm or more over the water: the hands don't change.
- **Against the ride's own hand,** the one that brakes: it lies at the surface. The drawn palm was 15 to 20 cm off it in the middle and is 4 cm off now (11 to 14 at the most).
- **The note of 19 to 49 cm:** for the men's fingertips 20 to 27 is right. More than that (28 to 75) was seen only in the last tenths of a second before a fall, with the hips at the water. The low turns of turn-top7-3 and -5 stay at 30 to 41 degrees and 7 cm for the palm.
- **A body that goes in is left alone:** the switch fades out as the hips come from 20 to 5 cm over the water.

## 3. The knee
The rear knee is turned about the line from hip to ankle by 35 degrees at most; hip and foot stay (they moved by 0.003 mm).

| Turns that hold, cm under (middle, deepest) | today | new |
| --- | --- | --- |
| Low, surfers 1 and 2 | 1, 10 to 11 | -7, -5 |
| Low, surfers 3 to 5 | -3 to -2, 8 | -7, 1 to 6 |
| Crouch, all five | -8 to -2, 6 to 9 | -8 to -4, 3 to 9 |

Pictures over 40 degrees with the rear knee under the water:

| | today | new |
| --- | --- | --- |
| Low, surfer 1 | 214 of 557 | 4 |
| Low, surfer 5 | 136 of 598 | 31 |
| Crouch, surfer 1 | 54 of 156 | 1 |
| Crouch, surfer 5 | 26 of 156 | 24 |

It doesn't come free where it hangs nearly straight under that line (one goofy ride in Crouch above all): turning gains nothing there. That needs the hips or the feet, which are the ride's.

## 4. The front foot at the top: no fault
In the pictures of the turn at the top the front foot looks as if it stood on its heel with the toes 30 to 40 degrees up, today and new. It doesn't. The board is on its edge there (the deck 49 to 83 degrees over) and its deck faces the camera (23 to 38 degrees off square): a foot flat on it points at the sky.

Measured on all five surfers at the four moments (turn-top7-5, `feet.ts`):

| | today | `topBody=on` |
| --- | --- | --- |
| toes against the deck, both feet | 0 degrees | 0 degrees |
| ball of the foot off its place on the deck | 0.0 cm | 0.0 cm |
| sole rolled to a side | 0 degrees | 0 degrees |
| front heel up | 0 to 4.0 cm | 1.7 to 5.5 cm |
| rear heel up | 4.1 to 7.8 cm | 4.7 to 9.0 cm |
| front shin leaning in over the big toe | 40 to 70 degrees | 19 to 38 degrees |

- The place itself is on the drawn board: 6.9 cm in the board's frame, the drawn deck 6.8 (front foot).
- **The heels** come up by the rig's own rule: past 35 degrees of bend at the ankle (`maxDorsiflexion` in `stagePoses.ts`) the foot turns about its ball, by 45 at the most. So a heel is up only where the ankle's range ends. Nothing was changed.
- **What stays past a real ankle:** the rear heel is at 43 to 45 degrees from 11.03 s on and its shin still stands 50 to 59 degrees over the toes; the front shin leans in further than the 20 to 30 a real ankle gives (general knowledge, not looked up). `topBody` halves the second and leaves the first as it is. Both come from where the ride has the hips and the feet.

## In the running game
The deep low turn was drawn in the page too, from the ride's stored hand (b2s-r-low, Big, Low held, 9.6 to 7.6 m/s): at the four moments the page's own board is 46, 48, 46 and 35 degrees over, the body 43, 47, 47 and 40, and the page's ride is 0 mm from the bench's. The hand, the elbow and the knee are there as in the tables. The tables themselves are from the bench.

**Clothes:** all five surfers were drawn in the page in both turns, four moments each (the women in the long-sleeved top and shorts, the men in shorts), and looked at: closed everywhere. Other outfits were not looked at.

## What it changes and what it doesn't
- **Off:** the same to the last digit, 59,892 pictures (29 rides, two surfers), every joint, against the version before this work.
- **`deepBody` on:** nothing under 25 degrees of lean, all of it from 38; after such a turn the arm comes down again over about a third of a second. 6 of the 27 rides don't change at all.
- **`topBody` on:** changed only where the nose stands over about 14 degrees, where that shape begins.
- **Speeds:** with `deepBody` the fastest shoulder, elbow and knee of a ride rise by at most 1.9, 4.4 and 0.4 rad/s (surfers 1 and 5, all rides, weight on the feet). Looking only at the pictures it changes (surfer 1), it is at most 3.4, 5.0 and 2.1 more, and the elbow stays at 5.8 or less but for the three kept turns at the top, where today's is 9 to 10 already.
- **Price** (bench, surfer1, the fastest of 12 rounds, millionths of a second a picture for the whole drawn body):

| | off | on |
| --- | --- | --- |
| `deepBody`, a ride with a deep turn (two rides) | 90 to 95 | 94 to 97 |
| `deepBody`, only the pictures it changes | 88 to 91 | 95 to 99 |
| `deepBody`, a ride in Mid without one | 92 | 92 |
| `topBody`, turn-top7-5 | 93 | 93 |

In a deep turn it asks for the water's height about 30 times a picture, 42 at the most.

## Numbers and their sources
| Constant | Value | Source |
| --- | --- | --- |
| `DEEP_BODY.lean` | 25 to 38 degrees | bench: the palm first comes to the water between 30 and 40 |
| `over`, `on` | 5 cm, 1 cm | photos P6 and P7: the fingers skim, 8 cm past the palm's middle; half a hand's thickness |
| `folds` | 0.85 of the arm | P5 to P7: the arm goes out over the water a little bent; about 65 degrees at the elbow |
| `turns` | 35 degrees | a bent hip turns 35 to 45 (AAOS, from memory) |
| `elbow`, `knee` | 7 cm | the joint's half thickness and a little |
| `goesIn` | 5 to 20 cm | bench: the hips stay about 30 cm over the water in the deepest turns that hold |
| `band`, `hears`, `lifts`, `beside` | | estimates: against kinks and jumps |
| `TOP_BODY.behind` | 40 degrees, eased over 10 | AAOS, less than the most a person can |
| `TOP_BODY.push`, `wide`, `shoulder` | | estimates, tried on 15 pairs of ride and surfer |

## Tried and left
- **A limit at the shoulder alone:** the whole arm swung into the hip and the elbow went to 27 rad/s.
- **Folding the arm to lift the hand:** the elbow closed to 100 degrees under the shoulder. Now it goes out to the side.
- **Turning the hand's direction at once:** as the hand passed under the shoulder it went round by 176 degrees for 0.9 cm of lift. Now by as much as it is lifted.
- **A knee that keeps the way it went:** it was carried past the lowest place and got up to 6.5 cm deeper.

## Not checked
- Other players' surfers are told no water, so `deepBody` does nothing for them.
- The spray at the hand is as it was.
- The price in the page is not measured: there the water's height is asked of the page's own water, on the bench of a stored table.
- Ridden again on the bench, the three kept turns at the top end 1.6 to 1.7 m away from how they were stored; section 1 uses the stored ones, the notes on their low turns the new ones.

## Drawing the kept turns in a page
The fifth entry of a key in these rides' files is the Snap. The film hand on `main` (`src/dev/surfHand.ts`) reads it as the front pump: the page then rides another ride and falls 11.05 s after the stand instead of 11.75. The film patch of the turn round is needed; with it the page stays within 88 mm of the kept ride up to the last picture (11.2 s after the stand).

## Tools
`record.ts` (a ride with the water round the board), `depth.ts`, `five.ts` (the tables above), `shoulder.ts`, `top.ts` (the turn at the top), `moments.ts` (picture by picture), `change.ts` (with and without), `feet.ts` (both soles on the deck), `price.ts`. They draw through `../draw-top-2026-12-30/tools/lay.ts`.

## Lines of How the Surfer Moves that move when this goes in
`HumanoidRig.ts` 1244 to 1246, 3237 to 3240, 3347 to 3350, 3722 to 3765, 3951 to 3994, 4026 to 4069. `PhysicalMode.ts` 2670 to 2672, 3014 to 3016, 3218 to 3220. `lipTurn.ts` 259 to 267. No sentence of the page becomes untrue: its one word on drawn hands is about the rails in white water.
