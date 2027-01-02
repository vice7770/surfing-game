# The pressure map: where a surfer works, in the clips and in our game

The owner asked for a heat map on the body that shows where the pressure is, on the videos and in the game, to understand the steps of a move and to improve what the balance asks for. This page has the numbers of both, side by side, and what they say about the balance. Nothing in the balance, the board or the water was changed for it.

**In short**

- In five of five real turns back the weight goes forward through the turn: on average from 40 % on the front foot to 71 %. The middle of our 60 turns stays between 47 and 60 %.
- In six of six real turns at the top the weight goes from the rear foot to the front foot in 0.2 to 0.8 s: 26 to 67 points, 43 in the middle. The middle of our 289 Snaps is 18 points.
- Nothing in our game asks for weight on the front foot by itself. The plan asks for the middle, or for the tail.
- The real surfers work hardest in the front hip, ours in the rear thigh.
- The bigger difference is the load: early in the turn the clips carry 1.6 body weights or more, ours 1.1.
- Asked to go forward like the clips, our surfer is a little steadier and a little faster, but the turn is slower, not sharper. So the weight alone is not the cure.

## How to see it

- **In the game:** add the word `pressure` to the address, or switch it on for the developer tools. Skin turns light grey and clothes dark grey; each part is coloured by how hard it works, from grey (rests) to dark red (at its limit). The corner shows both soles from above with the load on each in body weights. Without the word the game is the same.
- **While the surfer paddles, gets up, falls or swims** the body is grey and the soles show a dash: the feet don't carry it then.
- **On a clip's still:** `tools/paint.py`. No still is kept in this repository.

## What the numbers are

- **Load:** the push of the board on both feet, in body weights. Standing still is 1.0. Every load is the mean over 0.1 s; single peaks are higher.
- **Front foot:** its share of that load.
- **Joints:** how much of what a grown person can hold there is used. It is worked out from the pose and the load on the feet, and it is the **least** the body must do: people also tense muscles against each other, and that can't be seen. Strength: [Harbo and others 2012](https://doi.org/10.1007/s00421-011-1975-3), men under 30; the back upward from [Anders and others 2026](https://doi.org/10.3390/jfmk11020212). Sideways and twisting strength of the back and the turn of the hip are likely values only, without a source.
- **Our surfer:** load, front foot and heel or toe are the game's own, exact. The game has **one place of pressure for both feet together**. The two soles are that one place shared out along the board, so a front heel against a rear toe can't show.
- **A clip:** all estimates. The pose comes from the traced and fitted body, the load from how far the surfer leans. It can't tell more than 1.7 body weights, so 1.7 means "1.7 or more", and it can't tell heel from toe or the calves.

**How far off a clip's numbers are.** The same way of reading was tried on our own rides, whose true numbers are known:

| Tried on | Front foot, points | Load, body weights | Joints, points |
| --- | --- | --- | --- |
| A turn back, marked and fitted like a clip, three times (63 moments) | 9 (nine in ten within 16) | 0.3 | 5 to 20 |
| Two Snaps, from the exact pose (278 moments) | 14 (nine in ten within 35) | 0.5 | 15 to 40 |

In the Snap the reading also makes the swing of the weight smaller than it is (28 to 67 % where 23 to 89 % was true) and 0.2 to 0.3 s late.

## The long turn back

Front foot, with the load in body weights behind it. Clips 61 to 65, each ±9 points and ±0.3.

| | Nose 80° from the beach | 45° | At the beach | 20° past it | The end |
| --- | --- | --- | --- | --- | --- |
| 61, turn B | 54 %, 1.7+ | 54 %, 1.7+ | 61 %, 1.3 | 68 %, 1.2 | 78 %, 1.0 |
| 61, turn C | 42 %, 1.7+ | 50 %, 1.7+ | 47 %, 1.7 | 62 %, 1.4 | 86 %, 1.0 |
| 62 | 16 %, 1.2 | 33 %, 1.6 | 62 %, 1.7+ | 66 %, 1.4 | 52 %, 1.1 |
| 63 | 37 %, 1.3 | 55 %, 1.7 | 47 %, 1.4 | 48 %, 1.4 | 64 %, 1.1 |
| 65 | 49 %, 1.1 | 51 %, 1.7+ | 56 %, 1.7+ | 64 %, 1.4 | 77 %, 1.0 |
| **Clips, average** | **40 %** | **49 %** | **55 %** | **62 %** | **71 %** |
| **Ours, middle of 60 on long legs** | **56 %, 1.3** | **52 %, 1.0** | **47 %, 1.3** | **49 %, 1.2** | **60 %, 1.2** |
| 8 in 10 of ours within | 52 to 66 | 39 to 66 | 35 to 55 | 42 to 57 | 51 to 65 |

Ours in Low (65 turns): 57, 58, 52, 53, 55 %. In Crouch (27): 61, 60, 54, 56, 58 %. All on the sea bench: Big seas 2 and 3, Medium sea 1, **three different waves**.

- **The load comes earlier in the clips:** heaviest before or at the beach in five of five.
- **The hardest joints, clips:** the front hip in 61 B and 65 at all five places (37 to 83 %), front hip or front thigh in 61 C (55 to 93 %). In 62 and 63 the rear leg at first, then the back and the front hip.
- **The hardest joints, ours** (one filmed ride): the rear thigh (38 to 59 %) from 45° until past the beach, with the calves, because ours press with the heels.

## The turn at the top

Lowest share of the front foot on the way up, then the highest as the board comes round. Each ±14 points.

| Clip | On the way up | Coming round | Points |
| --- | --- | --- | --- |
| 52, first | 28 % | 73 % | 45 |
| 52, second | 14 % | 81 % | 67 |
| 53 | 43 % | 69 % | 26 |
| 54 (weak: the body lies nearly flat) | 40 % | 81 % | 41 |
| 64 | 35 % | 70 % | 35 |
| 65 | 0 to 20 % | 57 to 79 % | about 58 |
| **Ours, middle of 289 Snaps** | **45 %** | **63 %** | **18** (nine in ten under 39) |

Clip 49 begins as the board is already coming round: 82 %, then 51 to 90 % after it.

- **Joints, clips:** with the weight furthest back the rear thigh or rear hip works hardest (28 to 108 %, in 53 the rear thigh is at its limit). Coming round it is the front hip, at its limit or close to it in all six, with the lower back at 45 to 75 %.
- **The Snap on our sheets is not a usual one.** It swings from 23 to 89 %, because its board drops nose first over the top (34° down, at about 110° a second) while the feet carry only 0.3 body weights. The balance catches the surfer in front. In the middle of the 289 the board stays level and the feet carry 0.8 to 0.9.

## Riding along, and the low turn before the move (ours only)

From two filmed rides, exact. No clip of this round shows a long stretch of plain riding.

| | Load | Front foot | Hardest joints |
| --- | --- | --- | --- |
| Riding along, 2 to 3.5 s after the stand (the Snap ride) | 0.9 to 1.1 | 55 to 67 % | front hip 41 to 52 %, calves and lower back under 35 % |
| A low turn held for 3 s (the ride of the turn back) | 1.1 to 1.5 | 53 to 64 % | rear thigh 73 to 124 %, front hip 73 to 94 %, front calf 72 to 84 % |

A low turn held for seconds costs the legs more than the turn back after it: at 124 % the drawn pose asks more of the rear thigh than a grown person has.

## The pump

One ride of ours with R2 pressed every 0.8 s (Low 0.35 s, let go 0.45 s), beside [Lestrade 2015](https://ojs.ub.uni-konstanz.de/cpa/article/view/6478/5845), who measured surfers on force plates.

| | Real, measured | Ours, one ride |
| --- | --- | --- |
| Load on the front foot | from 5 to 10 % up to 95 to 110 % of body weight | from about 50 up to 88 % |
| One pump | 1.5 to 1.8 s | 0.8 s |
| How | the weight leaves the front foot and comes back | both feet are loaded and lightened together (0.9 to 1.6 body weights); the front foot keeps 46 to 65 % |

The ride fell 5.5 s after the stand, so only its two whole pumps are read (3.7 to 5.1 s).

## What holds our surfer's weight in the middle

Three things could: what the balance **asks**, what it is **allowed**, or what the water under the board **gives**.

- **Asked.** Read in the code: the plan asks for the middle between the feet. The player's W and S (or the right stick) move that by 10 points at most (`AttachedRider.copTarget`). The push of the legs asks for 13 cm further back (`turnForce.ts`), the Snap for 18 to 20 cm further back (`snapMove.ts`). Nothing asks forward by itself.
- **Allowed.** The feet stand 0.63 m apart, and our Snaps reach 23 and 89 %. So neither the feet nor a limit holds it. The 0.2 m of freedom for the trim (`TRIM_FREEDOM`) belongs to the older surfer; today's doesn't use it.
- **What moves it then.** Over the 60 turns the front foot's share goes with the difference between the lean along the board that is asked and the one the body has (rank correlation 0.73 to 0.93 at the five places). The few points off the middle are the balance's own error, not a wish.

| The 60 turns, middle | 10° off the wave's line | 45° | 90° | 110° | 135° |
| --- | --- | --- | --- | --- | --- |
| Front foot | 56 % | 52 % | 47 % | 49 % | 60 % |
| Lean toward the nose, asked | -9° | -6° | 0° | +1° | +2° |
| Lean toward the nose, had | -7° | -1° | -4° | -4° | -1° |

The same step by step in the Snap of the sheets (exact; seconds after the stand):

| s | Load | Asked of the weight | Front foot | Lean asked | Lean had | Board's nose |
| --- | --- | --- | --- | --- | --- | --- |
| 3.8 | 0.9 | middle | 45 % | +4° | +4° | 4° down |
| 4.2 | 1.1 | 14 cm back | 35 % | -15° | -6° | 4° down |
| 4.4 | 1.5 | 17 cm back | 23 % | -14° | -29° | 5° up |
| 4.6 | 0.8 | 18 cm back | 38 % | 0° | -7° | 4° down |
| 4.8 | 0.4 | 8 cm back | 72 % | +10° | +19° | 12° down |
| 5.0 | 0.8 | 2 cm back | 84 % | +10° | +45° | 34° down |
| 5.2 | 1.7 | middle | 65 % | +1° | +21° | 18° down |
| 5.6 | 1.2 | middle | 39 % | -10° | -13° | 3° up |

Back, they go because they are asked to, and they get there in about 0.3 s. Forward, nothing asks: the board drops, the body falls after it, and the feet press in front to catch it.

## If they went forward on purpose

The bench of the long turns, each turn ridden twice: as today, and with the surfer going 8, 14 or 20 cm toward the front foot from the moment the nose is 45° off the wave's line until the turn comes to rest. Same sea, same wave, same hand, the same ride up to that moment. 471 turns on seven waves (Big seas 2 and 3, Medium seas 1 and 2). One wave is left out whole, wave 6 of Big sea 2, with its 122 turns: in the low turn before, the nose had already pointed past the beach, so the ask began there and not at the 45° of the turn back. Those pairs are not the same ride up to the turn. Exact numbers of our game (`tools/forward.ts`; nothing of it is in the game).

| | Today | 8 cm | 14 cm |
| --- | --- | --- | --- |
| Front foot as the turn comes round to 135° | 58 % | 66 % | 72 % (the clips end at 71 %) |
| Up 2 s after the 45° | 340 of 471 | 349 (lost 0, won 9) | 358 (lost 0, won 18) |
| Falls in the whole ride | 342 | 334 | 334 |
| Where both fall, the fall comes later by | | 0.05 s | 0.10 s |
| From 45° to the beach | 0.70 s | 0.05 s slower | 0.08 s slower |
| Comes round to 135° | 313 | 315 (lost 10, won 12) | 303 (lost 24, won 14) |
| Speed after 1 s | 7.1 to 7.2 m/s | +0.2 m/s | +0.3 m/s |

The differences of time and speed are the middle of the pairs. **With the clips' weight on the front foot our surfer is a little steadier and a little faster, and the turn is a little slower. It doesn't get sharper.** Most of what it gains is a fall that comes later.

Falls after the turn has come round to 135°, today and with 14 cm, only turns that came round in both:

| | Within 1 s | Within 2 s |
| --- | --- | --- |
| Mid (long legs) | 38 and 31 of 103 | 81 and 83 of 89 |
| Crouch | 3 and 4 of 12 | 11 and 11 of 11 |
| Low | 53 and 44 of 138 | 103 and 100 of 128 |

Within 2 s the numbers of turns are smaller because some rides were not recorded that long. The bench's hand lets the stick go after the turn and does nothing else; a player may do better.

**20 cm**, stopped before its last two sets (359 turns on five waves): up 2 s later 252 and 259, but fewer come round (226 and 209; lost 25, won 8), 0.12 s slower to the beach, 0.2 m/s faster after 1 s. Further the same way, and the turn suffers more.

**How the moments are found.** The nose's angle is taken from the board's own turn in space (columns `qx qy qz qw`): 0° along the wave's line, 90° straight at the beach. Counting starts when the stick goes over for the turn. "45°" and "135°" are the first stored picture (60 a second) at or past that angle. The load is the column `load`, in body weights. The front foot's share is worked out from the column `copz`, the place of the pressure along the board in metres: 100 × (`copz` + 0.589) / 0.63. Both are the mean of 13 pictures, 0.1 s to each side.

**Where the raw rides lie.** Outside the repository (they are large), in this round's working folder `pressure/ask/`: ten sets, each as `<set>-f0` (today), `-f0.08` and `-f0.14`, eight also as `-f0.20`, with a `.jsonl` (the rides) and a `.f32` (the numbers, 140 columns). `askcount.py` beside them makes the tables.

## What the balance would have to allow

M = measured in our game, E = estimated from a clip, W = worked out, L = only likely.

1. **More load early in the turn.** At 45° the clips carry 1.6 body weights or more in five of five turns (±0.3), ours 1.1 (middle of 418; 8 in 10 between 0.9 and 1.3). **(clips E, ours M)** A clip's load is read from how far the surfer leans, so it also says: they are laid over further by then. In a level, steady turn it is a sideways pull of about 1.2 g or more against 0.4 g. **(W)** That more load there would make our turn sharper is not tried. **(L)**
2. **Weight that comes forward in the second half of the turn, and only there.** Clips 40 to 71 % (±9), ours 56 to 60 %, and nothing asks for it. With 14 cm asked ours ends at 72 %: no fall within 2 s that wasn't there before, 18 fewer of 471, but 0.08 s slower to the beach. **(M)** By itself it is worth little. Forward for the whole ride was tried in December and costs falls.
3. **Something that holds the surfer after the turn.** Of our turns that come round to 135°, 132 of 147 in Mid, 23 of 24 in Crouch and 141 of 170 in Low are down 2 s later, nearly all out of balance. **(M, with a hand that lets go)** The weight forward doesn't change it.
4. **In the turn at the top, the way from the rear to the front foot as part of the move.** Six clips go 43 points in 0.2 to 0.8 s (±14, and the reading makes it smaller than it is), our 289 Snaps 18. The Snap asks for the way back, then only for the middle. **(clips E, ours M; that it would turn sharper: L)**
5. **A low turn that a person could hold.** Held for 3 s, Low asks 73 to 124 % of what the rear thigh can give. **(W, one ride)** Clip 64 asks 89 % of it at its lowest moment, clip 65 no more than 48 % of any joint.
6. **Two feet.** The game has one place of pressure for both feet together, so the front foot can't press with the heel while the rear foot presses with the toes. **(read in the code)** Whether surfers do that, a clip can't show. **(L)**

**The one question:** shall the turn back next be tried with much more push early, at 45°, and the weight coming forward after it, as one movement?

## Not checked

- **The 26 stability rides** were not ridden for this page alone. The coordinator reports that the joined version, with this in it, rode them the same night, all the same as today's game. The switch only reads and draws; of the physics and the wave only the runner's status has one reading line more, with its type.
- **More load at 45°** was not tried in our game.
- **A hand that catches the surfer after the turn** was not tried: the bench lets the stick go.
- **The step-by-step table of the turn back's true force** was not made, and the three filmed turns with the weight forward were not ridden again after the recorder's clock was mended. Nothing on this page comes from the faulty ones.
- **The pump** rests on one ride of ours.
- **The film of our turn back with the map** was not made.
- **Clip 66's pressure sheet** waits for the next round: its points and stills are set up, the fit to the skeleton was not run.

## What this can't say

- Which heel or toes a real surfer presses with, and how their two feet press against each other.
- Loads above 1.7 body weights in a clip. Snowboarders in tight turns were measured at 1.9 to 3.3 ([Lee 2018](https://ojs.ub.uni-konstanz.de/cpa/article/view/6047/5527)).
- How hard the muscles really work. The map shows the least that holds the pose.
- Whether the count of our turns holds on other waves: the seas are the bench's own.

## Tools

In `tools/`: `record.ts` rides a stored ride again and keeps the body and the feet, `clip.ts` and `own.ts` read a clip and our own ride in the clips' way, `paint.py` draws the map on a still, `forward.ts` is the bench with the weight asked forward. The maths is in `src/scene/rig/bodyLoad.ts`, the live map in `src/scene/rig/livePressure.ts` and `src/scene/character/pressureMap.ts`, each with its test.
