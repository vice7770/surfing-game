# The falling body: `?fallUp=on` and `?fallBody=muscles`

24 and 25 December 2026, for the Canyon. Steps 2 and 3 of the new fall (the design is on `claude/fall-design`). Both switches are off by default; off, the game is the one before. Joined with 9a9f5eccc (the round back and the new resting shape).

**`?fallUp=on` never goes into the game alone.** By itself more climbs roll over: 10 of 131, against 3 of 124 today. With `?fallBody=muscles` it is 4 of 127. The two go in together or not at all.

## What each switch does

| Switch | In the water | In the picture |
| --- | --- | --- |
| `?fallUp=on` | The get-up button swims up too, and keeps the surfer treading upright beside the held board | The drawn head is where the physics has it. Thrown off with the hands on the deck, the hands let go with the body |
| `?fallBody=muscles` | Each part leaves the board at its own speed. The body folds, guards its head, goes loose in white water, then opens and kicks up. The water turns it | The drawing follows the parts. Upper arms and forearms are held to 80 degrees of twist, and none snaps round. The water that stops the body is thrown up as drops |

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

The smoothing turns every bone by itself. That is calm, but in a fall it twists an arm's bones past what a joint does, and now and then an upper arm goes round by half a turn in one picture. The first form with limits (77ffeb9d4) stopped both and paid for it with unrest: the forearms flicked, most of all as a hand leaves the rail.

**Now each arm stays as the smoothing leaves it, and only what its joints do not do is taken off, little by little.** An upper arm and a forearm are held to 80 degrees of twist, an upper arm out of the neck, an elbow open by 30 degrees or more, a hand out of the trunk. No arm bone is drawn turning faster than about 12 radians a second, unless its body carries it along.

Counted over all 165 falls, each forearm, 60 pictures a second. A flick is how much faster it turns in one picture than in the ones beside it; the middle fall, then the worst tenth in brackets.

| | Today | With limits, first form | New |
| --- | --- | --- | --- |
| Falling and swimming: over 15 rad/s | 5.2 % | 17.6 % | 6.8 % |
| Falling and swimming: largest flick | 7.1 [77] rad/s | 13.9 rad/s | 6.7 [20] rad/s |
| At the board: over 15 rad/s | 5.0 % | 23.2 % | 9.2 % |
| At the board: largest flick | 3.2 [5.7] rad/s | 14 rad/s | 5.6 [9.1] rad/s |
| On the board again: over 15 rad/s | 6.4 % | 8.0 % | 6.8 % |
| On the board again: largest flick | 3.0 [5.2] rad/s | 7.7 rad/s | 3.1 [6.0] rad/s |

**At the board the forearms are still nearly twice as restless as today.** Everywhere else they are about as calm.

| An upper arm turning over 60 degrees on the chest in one picture | Today | New |
| --- | --- | --- |
| At 60 pictures a second | 26 times in 13 falls | never, 56 at most |
| At 30 pictures a second | 165 times | 98 times |

At 30 pictures a second it is 10 times falling (today 54), 40 at the board (today 78) and 48 on the board again (today 33). The last are the smoothing's own: without any limits it makes as many. In the largest one, 149 degrees, the arm turns only 47 in the world; the smoothing throws the chest round by 109 in that picture.

| Share of the pictures (60 a second) | Today, falling | Today, at the board | New, falling | New, swimming | New, at the board |
| --- | --- | --- | --- | --- | --- |
| Upper arm turned over 90 degrees about its length | 18.3 % | 22.5 % | 0.9 % | 1.4 % | 2.2 % |
| Upper arm swung on into the neck | 9.1 % | 10.3 % | 0 | 0 | 0 |
| Forearm turned over 90 degrees | 0.4 % | 1.9 % | 1.3 % | 1.8 % | 3.1 % |
| Elbow folded tighter than 25 degrees | 1.1 % | 0.3 % | 0.2 % | 0.3 % | 0.2 % |
| Hand over 2 cm inside the trunk | 9.1 % | 1.8 % | 0.7 % | 1.5 % | 0.7 % |
| Raised and over 45 degrees behind the chest | 1.7 % | 2.7 % | 3.6 % | 11.5 % | 4.8 % |

**The price is a moment past the limit.** The first form had no arm over 90 degrees at all. Now one can be, for 5 pictures in the middle case, while it goes back. Holding the limit hard, whatever the trunk does, was tried: the flicks at the board came back, 15.5 rad/s in the worst tenth instead of 7.9 (the arms alone, replayed).

| A hand past the chest (60 pictures a second), 999 pictures in 1000 | Today | New |
| --- | --- | --- |
| Falling | 13.7 m/s | 8.6 m/s |
| At the board | 18.1 m/s | 12.0 m/s |
| On the board again | 20.5 m/s | 14.1 m/s |

**The hands hold the board.** The smoothing carried the arms on past the rail for up to a second after the grab. A hand that has the board is now drawn on it: over 5 cm off in 21.7 % of the pictures (today 35.7 %), the middle 0.1 cm (today 1.6). The rare large miss, up to about 1 m, is the whole drawn trunk thrown by the smoothing, not the arm, in the fall looked at; today's game has it there too.

What is left:

- **The hand on the rail** still turns the wrist over 90 degrees for part of the hold, as in today's game (26 and 37 % of the pictures in three falls, counted on the first form). That is the grip the climb gives it.
- **The crawl** lifts the arm behind the chest as it comes over the water, in the share above. It is the crawl drawn today.
- **On the board again** what the joints took off goes out over half a second, and the arms are those of today's lying pose, close to today's shares: an upper arm over 90 degrees in 34 % of the pictures (today 37 %), a forearm in 7 % (today 4 %), a hand in the trunk in 3 % (today 2 %).

## The round back while fallen

With `?backShape=human` the muscles alone say how far a fallen trunk is curled. The back's own law adds nothing until the surfer stands again; it only keeps the bend within what a back can. Most in any picture of the four filmed falls, degrees, falling:

| | A back can | Today, round back | New, straight back | New, round back |
| --- | --- | --- | --- | --- |
| Chest forward on the hips | 90 | 85 | 56 | 54 |
| Bent back | 30 | 34 | 46 | 33 |
| Bent to a side | 30 | 29 | 57 | 31 |
| Turned | 40 | 75 | 20 | 22 |
| Head on the chest | 88 | 76 | 104 | 79 |

The parts themselves are bent 57 at most.

## Swimming with the swim key

The first form of the muscles had no swimming posture: the body lay on its back or side, its head under, and went half as fast as today. Now a stroke stretches the body out and turns its face to the water. Still water and a wind chop, with the owner's options:

| | Today | New, first form | New |
| --- | --- | --- | --- |
| Pace on still water, face under | 1.00 m/s, 3 % | 0.46 m/s, 100 % | 1.01 m/s, 0 % |
| Pace in chop, face under | 0.88 m/s, 44 % | 0.48 m/s, 80 % | 0.91 m/s, 3 % |

Seconds from the fall to lying on the board, twelve falls on still water (3 to 6 m/s, after 0.5, 1 and 1.5 s standing):

| Board's speed, m/s | 3 | 3 | 3 | 4 | 4 | 4 | 5 | 5 | 5 | 6 | 6 | 6 | Middle |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Button alone, today | 2.7 | 2.2 | 3.4 | 3.2 | 2.3 | 2.4 | 4.7 | 3.0 | 2.2 | 6.2 | 2.7 | 2.9 | 2.8 |
| Button alone, new | 3.3 | 2.3 | 2.5 | 4.5 | 4.6 | 2.4 | 3.9 | 3.9 | 2.6 | 5.1 | 3.9 | 3.0 | 3.6 |
| Swimming and the button, today | 3.2 | 2.5 | 2.5 | 3.9 | 2.3 | 2.4 | 4.7 | 3.0 | 2.5 | 6.5 | 2.8 | 2.8 | 2.8 |
| Swimming and the button, new | 3.2 | 3.0 | 2.4 | 4.0 | 5.0 | 2.2 | 3.8 | 3.6 | 3.3 | 4.8 | 4.2 | 3.1 | 3.5 |

**On still water the new body is 0.7 to 0.8 s later in the middle fall.** In the recorded waves above it is not (3.98 s, today 4.10).

A stick held on after the hands have the board turns surfer and board in circles, and the climb waits until they are in line. The longest such climb takes 7.6 s, with 448 degrees of turning; with the stick let go, the same fall takes 5.0 s. Today does it too, up to 259 degrees. It is how the hands turn the board, not the body, and is left as it is.

## Why climbs roll over: a lead, not a proof

The surfer now treads upright beside the board and comes onto it still moving and turning; the pair keeps that. As the climb begins, the trunk stands 51 degrees from the vertical with `?fallUp=on` (today 93) and the body turns 0.98 rad/s (today 0.58).

The sharpest split is a body faster than 1.2 m/s against the board with its centre already above the deck. With `?fallUp=on` alone all 6 such climbs rolled, and 4 of the other 125. With the muscles 3 of 12 did, today 1 of 6. This split was found afterwards in the same climbs, so it needs new ones to confirm it. Nothing has been built for it.

## The drawn body beside the physics': causes found, nothing built

The board passes through the drawn trunk for moments, today and new. The physics' trunk is clear of it every time (0 to 1 cm), so the contact does not let it in: the drawing puts the trunk there. The trunk is taken as an oval of 15 by 11 cm, so 11 cm is its middle.

| Fall | Today | New |
| --- | --- | --- |
| Nose dive, 0.02 to 0.15 s | 11 cm | 11 cm |
| Nose dive, 3.38 to 3.58 s, at the board | none | 10 cm, at the neck |
| Hard turn, 1.32 to 1.62 s, at the board | 7 cm | none |
| Longest stay in white water, 3.65 to 4.05 s, at the board | none | 11 cm, high in the trunk |
| White water | none | none |

**The start of the nose dive.** The drawn hips are up to 83 cm behind the physics' pelvis, 81 of them along the body's way. Three things add up:

- 23 cm were there before the fall. Riding, the rig draws the hips that far behind the physics' pelvis; from the fall on it draws them on it.
- 11 cm are two different points. In the step in which the feet leave, the physics' pelvis goes 25 cm at a speed worth 14. It is a jump of 4 to 11 cm in all three falls looked at.
- About 50 cm are a wrong speed. The smoothing does know speeds, and changes them from the board's to the world's as the feet leave. It is told the board goes 3.2 m/s backwards along the body's way, while it goes 7.3 forwards. The board stands nearly on its nose then, turning up to 41 rad/s, and `RiderMotion` gives the way the board *points* whenever it moves against that. The drawn body runs backwards at 2.6 m/s for two pictures and needs 0.3 s to catch up.

White water and the hard turn have no such wrong speed; there the lag is 16 cm at most.

**At the board.** The 10 to 11 cm are the rig's own climbing pose, not the smoothing: without the smoothing the hips are off as far, to the centimetre, and the chest to within 4. New, in the nose dive and the long fall, the rig lifts the hips 5 to 11 cm and has the chest 9 to 12 cm off its part; today it keeps the hips on their part and has the chest 20 to 28 cm and the head 36 to 53 cm off theirs.

**The head turns 131 to 145 degrees in one picture** after the surfer lies on the board again: today in the white-water fall 4.13 s after the fall and in one unfilmed fall at 5.72 s; new in the nose dive at 3.90 s. Also in today's game.

## What it costs

Millionths of a second for a step of the sea, on a busy machine, the fastest of six runs, four falls; the mean.

| | Today, falling | New, falling | Today, at the board | New, at the board |
| --- | --- | --- | --- | --- |
| The surfer | 36.2 | 60.3 | 27.5 | 47.0 |
| Leash, contact, holding on, the drops, the rest | 9.1 | 13.1 | 9.5 | 13.6 |
| **More a step, without the board** | | **28** | | **24** |
| The drawing, a picture | 184.8 | 241.0 | 152.0 | 231.9 |

So 0.028 ms a step more while falling and 0.024 at the board, on a quieter machine 0.013 and 0.011; the limit was 0.05. The drawing takes 0.06 to 0.08 ms a picture more. That was measured with the first form of the arms' limits; the form of now takes 0.014 ms a picture where that one took 0.082 (the arms alone, replayed), and the whole was not measured again.

The board's own step comes out dearer as well (2259 beside 2020 falling, 958 beside 925 at the board). That is only where it lies: a copy of it stepped by today's code in the same water costs the same, 2260 and 960.

## The tests with the switches forced on

The tests of the drawing, the fall and the way back were also run with `backShape=human`, `fallUp=on` and `fallBody=muscles` forced on everywhere. They were written for the game without them: 1068 pass and 38 fail. With the switches off all 1106 pass (two more are expected to fail, as before). The ride itself is untouched by the two fall switches: what fails in a ride fails with the round back alone.

| What fails | Value, limit | Why |
| --- | --- | --- |
| The drawn reflexes: ball, shield, crossed arms, feet first, reeling by hand (`fallReflexes`), a limb through its point (`HumanoidRig`) | | With muscles the parts do this and the drawn reflexes rest. The switch's purpose |
| Tests that compare "on" with "off" (`fallUp`, `fallenHead`, `getUp.rig`, `armTwist`) | | "Off" is forced on too |
| The swimmer's roll, rate and face (`HumanoidRig`) | 142 degrees, under 63 | The tests place the body's points by hand, without the parts the muscles need. In a real swim (`crawl.ts`) the left arm goes round 0.37 times a second and the chest rolls 67 and 59 degrees each way; a real swimmer 0.38, 57 and 66 |
| Strokes faster as the breath runs low | 2.04, over 2.24 | The crawl now comes in over 0.2 s, half the time the test looks at |
| Back on the board within 6 s of every fall | 8.5 s | Only without `climbUnder=on`, which is in the owner's game; with it 3.2 s |
| Faster in a chop than the swimming before by 0.05 (`swimBack`) | 0.906 m/s, over 0.956 | The swimming before takes the new stroke too once it is forced on, so both go 0.906 |
| Climbing on with the swimming of before (`bodyFilm`), a grab pose built on it (`ridingPoses`), the old way back (`RideSession`) | never on the board | `swim=old`, which is not in the owner's game, does not get the new body onto the board |
| The riderless board floats (`RideSession`) | 6.3 cm under, at most 5 | Told to swim straight on, the surfer now passes the board and tows it by the leash (4 to 11 N, up to 8 cm under in the first 5 s). Today the surfer pushes it along ahead, and the leash stays slack |
| Climbing on from the water without a step (`bodyFilm`) | 3.8 m/s, under 2 | A joint's jump at 5.45 s. The left forearm, 16.3 rad/s as the hand left the rail, is within the limit of 6 now. The round back alone fails this test too, by the head (4.0 m/s) |
| The hands of a pearl and off the back (`bodyFilm`) | 6.6 and 6.7 m/s, under 6.5 | The arms follow the parts. Barely over, and left |
| The head's jump (`fallenHead`) | 8.8 m/s, under 1.5 | The pose before the smoothing, as the surfer lies down; drawn with the smoothing, as in the game, it is not there |
| The knee in a top turn (`stanceMotion`), pop-up crouched (`bodyFilm`), the clips' row turned (`bodyMoves.rig`) | 170 degrees, under 166 | The round back alone |

## The tools

In `tools/`. A sea is recorded once (`seaRecord.ts`), and any fall on it is gone through again with any switch in about 2 s.

| Tool | Gives |
| --- | --- |
| `rows.ts` | The table above, a line a fall |
| `foam.ts`, `foam-sheet.mjs`, `waterTurn.ts` | The body in white water beside how the water turns, and its sheet |
| `climbs.ts` | A line a climb: how the body moved as it began, and whether the board rolled |
| `arms.ts` | How far each arm is turned in the drawing, the largest jumps, the cost |
| `back.ts` | How far the drawn back, neck and hips are bent, beside the parts and what a back can |
| `snaps.ts`, `snaps.mjs` | How far an upper arm turns from picture to picture, at 60 and 30 a second, the arms' limits, a hand in the trunk or off the rail |
| `jerk.ts` | How restless the forearms and hands are: how fast they turn, and how much of it is one picture's |
| `stages.ts` | The same after the solve, after the smoothing and as drawn: which step makes an unrest |
| `armrec.ts`, `armplay.ts` (`armchain.ts`) | What the arms' limits are given in all falls, recorded once, and the limits alone played over it: a try in a second |
| `switch.ts` | How much further any bone turns in one picture than before and after, thrown off and on the board again |
| `swim.ts` | The pace with the swim key, and twelve falls back to the board |
| `crawl.ts` | The drawn crawl: strokes a second, the chest's roll, where the hand goes |
| `through.ts`, `lag.ts` | The board in the drawn and in the physics' trunk; where the drawn body is beside the physics', and why |
| `cost.ts` | What a step costs, part by part, and a picture's drawing |
| `bits.ts` | The quick stability rides on beside off, to the last character |

`scripts/holddown-report.ts` takes `--switches 'fallUp=on&fallBody=muscles'`.
