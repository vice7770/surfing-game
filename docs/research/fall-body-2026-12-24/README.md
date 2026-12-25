# The falling body: `?fallUp=on` and `?fallBody=muscles`

24 and 25 December 2026, for the Canyon. Steps 2 and 3 of the new fall (the design is on `claude/fall-design`). Both switches are off by default; off, the game is the one before.

**`?fallUp=on` never goes into the game alone.** By itself more climbs roll over: 10 of 131, against 3 of 124 today. With `?fallBody=muscles` it is 4 of 127. The two go in together or not at all.

## What each switch does

| Switch | In the water | In the picture |
| --- | --- | --- |
| `?fallUp=on` | The get-up button swims up too, and keeps the surfer treading upright beside the held board | The drawn head is where the physics has it. Thrown off with the hands on the deck, the hands let go with the body |
| `?fallBody=muscles` | Each part leaves the board at its own speed. The body folds, guards its head, goes loose in white water, then opens and kicks up. The water turns it | The drawing follows the parts. No upper arm or free forearm turns past 85 degrees. The water that stops the body is thrown up as drops |

The ride up to the fall is untouched: in all 165 recorded falls below, no place of the ride differs.

## What was measured

165 recorded falls on 84 waves (medium and big swell, five seas), each gone through twice on the same water: today's body, and both switches on. Times are seconds after the fall; the middle value, then the worst tenth in brackets.

| | Today | New | Falls better / worse, by more than 0.05 |
| --- | --- | --- | --- |
| Head under water, in all | 4.77 [6.63] | 3.23 [5.03] | 146 / 17 |
| Head up for good | 4.68 [6.77] | 3.82 [5.97] | 131 / 28 |
| Never up for good within 12 s | 3 falls | none | 3 / 0 |
| Deepest | 0.73 [1.21] m | 0.37 [0.73] m | 141 / 16 |
| Lying on the board | 4.10 [5.45] | 3.98 [5.55] | 79 / 65, no clear gain |

"Deepest" is how far the head is under.

## A goal missed: rolled by the wave

The design asked for the body to turn 180 degrees or more between 0.5 and 2 s in white water. **It is not reached.** Of the 56 falls in white water for 0.3 s or more, 10 reach 180 degrees and 26 reach 90 (today: none and 8). The middle fall turns 74 degrees, today 11. The 22 that stay longest in white water turn 133 degrees, while the water around them turns 260 to 330.

A separate push that rolls the body with the water was tried and gave nothing. It is closed.

The other 109 falls have no white water to roll them. What carries those is the fold: hips bent 97 degrees in the first second, today 73.

## The drawn arms

Share of the pictures in which a joint is turned more than 90 degrees about its own length, in three falls (white water, nose dive, hard turn). A real forearm turns the hand 80 to 90 degrees each way.

| | Today, falling | Today, at the board | New, falling | New, swimming | New, at the board |
| --- | --- | --- | --- | --- | --- |
| Upper arm | 31.2 % | 40.0 % | 0 | 0 | 0 |
| Forearm | 1.1 % | 4.1 % | 0 | 0 | 0 |
| Hand, at the wrist | 11.8 % | 34.9 % | 0 | 1.3 % | 33.2 % |

**What is left is the hand on the rail.** It keeps the grip the climb gives it, and in a third of the pictures at the board that grip turns the wrist too far, as today. No place of the elbow changes that; the grip itself would have to. A hand's largest jump in one picture is 19 cm, today 84.

## Why climbs roll over: a lead, not a proof

The surfer now treads upright beside the board and comes onto it still moving and turning; the pair keeps that. As the climb begins, the trunk stands 51 degrees from the vertical with `?fallUp=on` (today 93) and the body turns 0.98 rad/s (today 0.58).

The sharpest split is a body faster than 1.2 m/s against the board with its centre already above the deck. With `?fallUp=on` alone all 6 such climbs rolled, and 4 of the other 125. With the muscles 3 of 12 did, today 1 of 6. This split was found afterwards in the same climbs, so it needs new ones to confirm it. Nothing has been built for it.

## The tools

In `tools/`. A sea is recorded once (`seaRecord.ts`), and any fall on it is gone through again with any switch in about 2 s.

| Tool | Gives |
| --- | --- |
| `rows.ts` | The table above, a line a fall |
| `foam.ts`, `foam-sheet.mjs`, `waterTurn.ts` | The body in white water beside how the water turns, and its sheet |
| `climbs.ts` | A line a climb: how the body moved as it began, and whether the board rolled |
| `arms.ts` | How far each arm is turned in the drawing, the largest jumps, the cost |
| `bits.ts` | The quick stability rides on beside off, to the last character |

`scripts/holddown-report.ts` takes `--switches 'fallUp=on&fallBody=muscles'`.
