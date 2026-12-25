# The surfer moves like the surfers in the clips

`?bodyMoves=clips` (off by default; the row "Move like a real surfer"). Only the drawn body changes; the ride is the same to the bit. The design: [2026-12-23-human-movement-design.md](../../../superpowers/specs/2026-12-23-human-movement-design.md).

| File | What it holds |
| --- | --- |
| [MOVES.md](MOVES.md), `moves.json` | The movements of the owner's clips, in order, in words and numbers |
| [TIMING.md](TIMING.md), `timing.json` | When each part of the body starts, is half way and arrives |
| [poses/POSES.md](poses/POSES.md) | The clips' surfers traced onto our own surfer, picture by picture |
| [TODAY.md](TODAY.md) | Our surfer before this work, beside the clips |
| [RIVER-DATA.md](RIVER-DATA.md), `river-data.json` | Measured surfers on a standing wave |
| `src/scene/rig/lipTurn.ts` | Up the wave and round at the top toward the heels: clips 52 and 53 |
| `src/scene/rig/dropTurn.ts` | Up the wave with the back to it and round at the top toward the toes: clip 54 |
| `src/scene/rig/lowTurn.ts` | The way out of the low turn toward the toes: clip 52 |
| `reads/` | The readers' own notes |
| `tools/` | Tracing, drawing the strips, recording rides |

## The hands at different picture rates

How far apart the drawn hands are at the same moment when the game draws fewer pictures a second (commit `5dcecdfcd`; its message says less than this table):

| Check | Result |
| --- | --- |
| 30 pictures a second against 60, riding, 60 rides | 14 cm at most (20 to 35 cm in turns before) |
| 20 pictures a second against 60, riding, 60 rides | 25 cm at most, in one Snap; 20 cm or less elsewhere |
| The last 0.75 s before a fall | still up to 45 cm at 20, 32 cm at 30 |
| The turn at the top toward the heels, 6 real rides (measured again after its arms were tied to the board's turning) | at 30: 10 cm at most till the last quarter second before a fall, 15 there; at 20: 17 cm at most, 18 before a fall |
| The same turn on clip 53's own board, which comes round at up to 450 degrees a second | the rear hand on its way up over the head: 28 cm at 30, 41 cm at 20; the smoothing after the rig takes so quick an arm for a jump |
| A hand or forearm turning over 60 degrees in one picture | none |
| The switch off | 68 rides drawn the same to the byte |

## The turn at the top toward the heels: what lifts the arms

The hands' highest from hanging (90 is level with the shoulder), 0.2 s before the nose is highest to 0.5 s after:

| Board | Comes round at most, degrees a second | Front, rear hand |
| --- | --- | --- |
| Clip 53's | 448 | 74, 127 |
| Clip 52's, laid out | 216 | 147, 67 |
| Clip 52's, flat | 102 | 89, 68 |
| 6 real rides, 8 turns, the nose 9 to 43 up | 41 to 77 | 87 at most |

Up the wave the trunk is folded over the toes by 29 to 36 degrees on the steepest of those rides (nose 43), by up to 40 on clip 53's board (the clip: 42 easing to 31), and comes up as the board goes over onto its heel side.
**The stick begins the arm's way, the board's turning gives the rest** (`LIP.asks`): on a climb with the nose 28 or more up the arm goes a third of its way at once, and comes down again as softly if the board hasn't begun to come round within 0.3 s.
On clip 53's board the rear arm passes 80 degrees 0.08 s after the clip's (0.14 before) and 95 degrees 0.11 s after it (0.17 before). On clip 52's flat turn the front hand comes to 89 at 0.23 s after the nose is highest (73 before); the surfer's to 97 at 0.27.

## The turn at the top toward the toes, the back to the wave

Seconds from clip 54's first picture (its nose is highest at 0.41), our surfer on the clip's own board:

| | Clip 54 | Ours |
| --- | --- | --- |
| The front arm past level | 0.17 | 0.23 |
| Its highest, degrees from hanging | 122 at 0.26 | 112 at 0.30 |
| Down again to 75 | 0.41 | 0.42 |
| The trunk past level | 0.42 | 0.44 |
| The trunk's most, degrees from upright | 136 | 145 |
| The trunk up again to 80 | 1.17 | 1.07 |
| The head lower than the hips for, s | 0.68 | 0.56 |
| Fastest front hand, m/s | about 8 | 7.6 |

- **What drives it:** the board going up steeply with the back to the wave brings it in; the hips out over the toe side fold the trunk; the nose's way takes it round. No clock.
- **How long the head hangs** (`DROP.hung`): half a second at the longest, and 0.12 s after the nose is down at the level, then the trunk comes up though the hips still hang out. A slow turn left the head below the hips for 1.11 s on the second real ride; now 0.80, on the first 0.67 (0.73 before), on the whole ride 0.76 (0.80).
- **The end:** judged on the clip's board, and on one ride of our own surfer over a kind test wall (nose 45 up, 95 to 17 degrees round): folded from 2.25 s, up again at the foot of the wave at 3.7. The two steeper climbs (nose 74 and 73) fall 0.5 to 0.7 s after the nose is highest, still folded.
- **The hand on the deck:** two readers see it there from 0.72 to 1.05 s. On the clip's board ours doesn't reach it: the knuckles are 18 cm off it at the lowest, at 0.9 s (the shoulder is 62 to 83 cm up with the ride's hips, arm and palm are 56 long). On the first real ride they come to 5 cm, 0.24 s after the nose is highest (0.62 s on the clip's clock), on the second to 21. In the traced pose the hand hangs over it too: how far off the deck it is can't be told from the beach.
- **The front knee** opens to 102 degrees at 0.70 s and folds to 83 at 0.97, as the ride has it; the trace has 104 and 85, a reader 120 to 130 and 70.
- **Close to the body:** the front wrist passes 8 cm from the middle of the front thigh for a picture or two on its way down (0.42 s): it touches the leg.
- **At 30 pictures a second** a hand is up to 23 cm from where it is at 60 as the arm goes up; at 20, up to 45. No hand or forearm turns more than 57 degrees in a picture at 60 or 30; at 20 a forearm turns 68 once.
- **Older rides:** 59 of 64 are drawn as before; the other 5 differ in the last second before a fall and in the fall, the board standing up under them.

## Both turns at the top on real rides

Two rides of our own surfer over a kind test wall: back to the wave (nose 45 up at 2.27 s, falls at 5.28) and, in Goofy, chest to the wave (nose 51 up at 2.37 s, falls at 6.00). A plan for the body rides them, no stick. For the drawing the stick is worked out from the board: up the wave till 0.15 s before the nose turns back, then back till the board has come round.

- **The stick 0.1 s earlier or later:** the movement begins so much earlier or later, and from 2.5 s on it is the same again within 9 cm. In between a hand is up to 69 cm from where it was.
- **In a mirror** (stance and wave together) both sides are the same within 3 cm until just before the fall.
- **At 30 pictures a second** a hand is at most 14 cm from its place at 60 on the first toe-side ride, 31 on the second (2.08 s, the front arm on its way) and 31 on the heel side (3.18 s, the rear arm going up); no hand or forearm turns more than 35 degrees in a picture.
- **The stick held up the wave over the top, or let go:** the turn is drawn from what the board does (`topStick.ts`). As the hips cross to the drop's side on a steep climb the turn is that one, until the hips are back or the player's own stick goes that way. Held up the wave all the way, the body is where the worked-out stick has it within 10 cm till 2.6 s, and the stick has its say again after the turn (3.55 to 3.9 s); let go at 1.8 s, within 22 cm at 2 s and 4 cm from 2.5 s on. Before, half of two turns were drawn at once and the rear arm changed sides within 0.1 s. It begins and ends at the same moment within 0.02 s at 60, 30 and 20 pictures a second.
- **The front hand and its knee:** on the toe side that hand went through the front knee for 4 pictures (2.22 to 2.27 s). It goes round the outside now (`pastKnee.ts`), as the traced one does (16 to 28 cm beyond the knee at 0.41 to 0.52 s): never nearer to the leg's bones than 11 cm on the first ride, 12 on the second and on the 18 degree climb (0 to 1 before), its fastest 7.3 to 9.0 m/s (the traced one 8.7). At 30 pictures a second it clears by 5 cm and more.
- **Open, clip 54's own board:** it comes round quicker than on any ride of ours, and there the forearm still brushes the thigh once (its line 1 cm from the bone); the hand clears it by 10 cm.
- **A whole ride:** up the wave (nose 62 up at 2.28 s), 126 degrees round in 0.6 s, down to the foot (3.4 s) and out in front, standing 4.2 s after the top. The stick is held up the wave in it from 1.52 s to the fall. The front hand stays 12 cm from the leg's bones, the rear shin 33 degrees or more off the deck from 2.2 s on, and no hand, forearm or upper arm turns more than 23 degrees in a picture.
- **The feet stay on the deck** (`feetHeld.ts`): 0.65 s after the top of that ride the legs carry no weight and the hips are flung 22 cm to and fro within 0.1 s. The smoothing of the bones drew hips and legs on along their old way, and the feet with them, 6 cm over the deck and 10 cm from their places for 0.2 s. The body goes back by what the feet are off, the legs close the rest: at most 2 cm now, 3 at 30 pictures a second. It is there only for a foot more than 1.5 cm off its place, and as the surfer falls it goes out softly. Of the older rides it changes 6: five just before the fall, one in its last two pictures.
- **The rear leg:** round at the top toward the toes the rear knee may not hang down onto the tail (`rearKnee.ts`): it comes round the leg on the toes' side till the shin is about 32 degrees off the deck. From 2.55 to 2.9 s the shin has 24 to 31 on the first ride (12 to 17 before, which read as kneeling) and 24 to 38 on the second (13 to 31), and 29 to 47 on clip 54's board. The hips stay the ride's; the rear foot is at most 4 cm from where it was. It comes in wherever that turn does: in 8 of 32 recorded ordinary rides too, late in a deep turn (`round-right-24` from 4.4 to 4.8 s: -1 to 10 before, 27 to 33 now). Every other ride is drawn as before, to the byte.
- **The rear knee in an ordinary deep turn** lay low too: cured since, see the next part.

## The low turn toward the toes, as in clip 52

What the owner rides most: R2 or L2 held, the stick toward the wave, both let go, then the other way. Clip 52 has two such turns traced (`poses/top-turn-clip52.json`, `poses/low-turn-and-top-turn-clip52.json`). Ours are 24 recorded rides on Big and 20 on Medium; the numbers in the table are wave 1 of Big. Sizes in percent of the body's height, at the deepest moment (3.0 s):

| | Clip 52, two turns | R2 before, now | L2 before, now |
| --- | --- | --- | --- |
| Rear shin off the deck, degrees | about 45 | 6, 27 to 29 | 23, 27 to 29 |
| Front hand over the deck | 31, 32 | 15, 21 | 17, 23 |
| Rear hand out over the toes | 25, 31 | 48, 41 | 61, 45 |

- **The way out** (`lowTurn.ts`): as the board begins to come back from its lean the body opens: the head up the wave, the front arm level, the rear arm back to the tail. It follows the board, not the stick. In six turns each part starts 0.01 to 0.06 s after the board (the clip: 0.10 before to 0.10 after); the rear hand is half way back 0.05 to 0.10 s after it, later than the clip's, which leads by 0.02 to 0.04. A turn the other way takes over at once.
- **The rear knee** (`rearKnee.ts`): in a turn to either side the shin is brought to about 30 degrees off the deck, by how far the board has leaned in the last second. That is less than the clip's 45. The thigh goes at most 52 degrees out to its side, so with R2 the knees are 61 cm apart (45 with L2, 39 to 53 in the clip) and the shin has only 14 to 16 as R2 goes straight into the next turn. At 44 degrees the knees were 57 apart and the shin 22 to 25: not worth it. The rear toes stay in their place; the heel comes down by up to 3 cm, 5.6 in one ride just before its fall.
- **The hands while it is held** (`POSES.toesDeep`, `POSES.toesLow`, `WATER_NEAR`): the front one higher, the rear one nearer under its shoulder. The rear hand's place in the clip is sure to about 25 cm only, so ours goes the clip's way, not to its place. While the board is flat or still over on the heels the rear hand stays further out (`CLEAR`): under its shoulder it would hang in the thigh.
- **At 30 pictures a second,** all three together: nothing is more than 10 cm from its place at 60, but for the last half second before a fall and the getting up on one Medium wave (30 cm). At 20, a hand is 10 to 19 cm off in a few places and the rear knee 14 on one Medium wave; some of these were there before, some are new, and 12 to 24 cm at 1.7 s in five rides are gone.
- **One late picture of 0.1 s after the stand** (14 rides, one at every tenth of a second): no knee and no hip is more than 5 cm off its place for longer than 0.2 s. The rear hand still is, up to 0.95 s, but by 8 cm where it was 22 before.
- **One late picture during the getting up** is another matter, with these cures and without: 0.45 to 0.85 s after the pop-up on one Big wave, and at 0.65 on one Medium wave, the hips stay more than 5 cm off their place till the end of what was looked at, 3.5 to 4.3 s (9 to 16 at the most), and the rear knee with them (up to 26). The rear knee's 14 cm at 1.8 s on Medium came from there, not from its rule. The getting up itself isn't the cause: the late picture tips a decision of the stand's stages in the landing, whether a face has been seen (`faceSeen` in `stageBlend.ts`), and nothing takes it back while the ride goes on. The living body's builder measured that. Cured by the next section: one late picture there now leaves the hips more than 5 cm off for half a second at most (seven rides with R2 on Big and Medium, one late picture at every tenth of a second).
- **In a mirror** (Goofy, 44 rides from 1 s after the stand) both sides are the same within 5 cm; the rear knee is 8 cm off once, 0.6 s before a fall (2 cm at most before the cures).
- **Cost:** 0.084 ms a picture in the middle, 0.081 before (Big, 5,824 pictures, on a busy machine).
- **No hand or forearm turns more than 15 degrees in a picture** while standing. The older 84 rides are the same to the bit with the switch off.
- **What the ride doesn't give:** the legs stay folded until the lean is back to 12 degrees, so the way out has no long legs as the clip's has, and the nose doesn't come up the wave as far. Neither is drawn.

(The message of `a46586b89` gives a few hand numbers from another moment; the table is right.)

## Which turn it is: up the face or down it

The stand's key poses know two kinds of turn: up the face (a bottom turn) and down it (off the top, the cutback). Which one was decided once in a ride, at the landing: had the board tilted more than 6 degrees to a side for 0.4 s? What it read was the board still rocking from the push, not the wave, and it held for the whole ride. With `?bodyMoves=clips` each turn is asked as it begins (`StageBlend.kindOf`): does going round 60 degrees point the nose further up the face, or down it? On flat water, or where it can't tell, the weight decides, as before.

Counted on 161 recorded rides with 286 turns. 93 turns can be judged: the water was kept, it was 6 degrees steep or more, and the turn went 30 degrees round or more, clearly up or down the face.

| | Turns judged | Wrong kind before | Wrong kind now |
| --- | --- | --- | --- |
| December's straight waves, Big | 55 | 26 | 0 |
| The new straight waves, Big and Medium | 38 | 6 | 5 |
| **Rides where one late picture of 0.1 s changes a turn's kind** | 161 rides | 70 | 1 |

- **On the waves the owner rides now the gain in the kind is small,** 6 wrong to 5 of 38. What they gain is that a late picture no longer decides: there it changed a turn's kind in 16 of 44 rides, now in 1 of those 44, and in 1 of all 161.
- **Wrong now:** four that were wrong before as well, the second turn of a ride, begun where the water is almost flat and becoming steep only as the turn goes on. The drawing can't know that: it isn't told the water's slope, only how the board lies, and there it lies about level, so the weight decides. The fifth was right before: the last bit of a turn at the top, 0.9 s before a fall. In small turns of 5 to 30 degrees 9 of 24 are wrong, 10 before: with the weight on the tail the nose stands up, and that reads as rising water.
- **Withdrawn:** a first count said 37 of 105 turns wrong, "one in three". It held some rides twice, and most of the wrong ones are on December's waves. 32 of 93 is right for all waves together, 6 of 38 for the owner's.
- **What it reads:** the board's own slope; the drawing isn't told the water's. Along the nose at all times, which the board's lean doesn't change. Across the board only while the surfer stands and goes about straight.
- **Held to the end:** once a turn is half in, its kind stays. Taken straight over, the next turn gets its own, and the two blend over 0.3 s. In 87 such changes no part moves more than 11 cm in a picture at 60 a second, as before.
- **What moves:** in the turns that change kind the hips, chest and head sit about 8 cm higher going up the face and 8 lower going down it.

## Looked at and not built

**The knees.** Next to the traced clips our knees are not as wrong as a first list said. In the 386 traced pictures the two knees are within 20 degrees of each other in 61 %, the rear one is the more bent by 20 or more in 25 %, the front one in 13 %; where both legs are seen well (70 pictures) they are within 20 in 77 %, and there it is the front one that is more often the more bent (18 %, the rear one 4 %). Ours are within 20 in 94 % (44 rides on the new waves, 8,475 pictures from 1 s after the stand to 0.5 s before a fall). Only the climb differs: with the nose more than 15 degrees up the clips' knees are about alike (81 pictures), and our front one is the more bent, by 17 in the middle (514 pictures).

- The ride has one leg length and keeps the weight over the feet, so the drawing can only move the hips back and the shoulders forward for them. Whole weight kept within 1 cm along the board and 2 cm in height, hips 7 cm back:

| Knees, front and rear, degrees from straight | Today | Hips 7 cm back |
| --- | --- | --- |
| Climb, nose 25 up | 87, 64 | 75, 58 |
| Turn toward the toes | 114, 129 | 106, 129 |
| Turn toward the heels | 119, 124 | 114, 128 |

- With 10 cm the climb's knees are further apart again (62, 29). At the size and from the place of the game's own riding camera the knees' change can't be seen; what shows is the trunk leaning forward. So it stops here: longer legs on the climb need a ride that puts the weight back.

**The right stick.** The drawing isn't told it, and the ride hardly moves for it. R2 from 0.2 s after the stand and the right stick forward at the same time, one wave on Big: held on, the hips are 2 to 3 cm further forward and the knees 106 and 112 degrees at 1.5 s, against 102 and 114 with the stick left alone. One wave on Medium: 1 to 2 cm further forward, 104 and 113 against 100 and 112 at 1.3 s.

**Losing the balance.** No movement for it while riding: when the reserve drops and comes back, the surfer isn't tipping over. Counted by the ride's own names for the limit, 16 rides on Big (waves 1 and 3, 53 s, from 1 s after the stand to 0.5 s before a fall):

| Lowest limit in a dip under 0.3 | Dips | How long, middle and most |
| --- | --- | --- |
| The knees' strength (pressed with 1.4 to 1.8 times the weight) | 34 | 0.15 s, 0.25 s |
| The balance over the feet: left 7, right 4, nose 1, tail 0 | 12 | 0.05 s, 0.12 s |
| The grip | 0 | |

- Smoothed over 0.15 s, the balance over the feet alone goes under 0.3 once in those 53 s, 0.05 s before a fall. So a reach for the water has a cause only at the start of a fall. On 44 rides the whole reserve is under 0.3 for good 0.13 s before the fall in the middle, half a second or more in 1 of 41.
- **The measure for the start of a fall** is clip 40: toward the heels 259.57 to 260.36, toward the toes 253.81 to 254.48. The front hand goes to the water, the rear arm over. Tried as stills with the hips where the ride has them, both can be read at the size and from the place of the game's own camera.

**One late picture** (branch `claude/late-picture`, `latePicture.ts`; for the next version, on `claude/getting-up-clean`). The hands' two smoothings took everything the arm did in the gap for one jump: `BodyInertia.apply` (`bodyInertia.ts`) for the bones, `PointInertia.apply` (`pointInertia.ts`) for the ride's points. The jump then went out the slower the bigger it was. Now a picture that took longer than the two before it is known as late, while landing and standing with `?bodyMoves=clips`: of what moved in the gap, as much as the body may have done unseen counts as done, and the point's speed is learned anew from the next picture. A display that is slow all the time has no late pictures.

One picture of 50, 100 or 150 ms, from 0.3 s before the stand to 0.5 s after it, against the same ride with every picture on time: 1,920 late pictures, 39 rides, three on each wave (Regular and Goofy with nothing held, and one with a button or a turn, mostly L2 into a turn):

| Missing | Rear hand, worst, pictures over 15 cm, longest over 5 cm: before | Now | Front hand: before | Now |
| --- | --- | --- | --- | --- |
| 50 ms | 7 cm, 0, 0.07 s | never over 5 | never over 5 | never over 5 |
| 100 ms | 13 cm, 0, 1.30 s | 16 cm, 1, 1.32 s | 14 cm, 0, 0.28 s | 10 cm, 0, 0.28 s |
| 150 ms | 37 cm, 21, 1.38 s | 16 cm, 2, 1.37 s | 26 cm, 16, 0.42 s | 16 cm, 1, 0.40 s |

- **Pictures that leave a hand more than 15 cm off, or more than 5 cm for longer than 0.3 s:** 53 before, 17 now. Those 17 are 9 to 16 cm off. The 1.3 s are one ride, before and now: its turn begins 0.05 to 0.12 s later, as the button is seen later. Hips 9 cm at the most before, 6 now; the feet 0.
- **The landings,** all with 2 s of paddling before the push, each in both stances: Medium, sea 1, wave 6; Medium, sea 2, waves 6, 7, 8, 9, 10, 11; Big, sea 1, waves 1, 3, 7, 8; Big, sea 4, waves 1, 3. That is 13 waves and 26 landings. On wave 9 the surfer falls 0.7 to 0.8 s after the stand.
- **With every picture on time** 355 recorded rides are drawn the same to the bit, at 60, 30 and 20 pictures a second, with the clips' movements and without.
- **No hand or forearm turns more than 39 degrees** in a picture after a late one (37 before).
- **Round a fall** one late picture of 0.1 s, from 0.3 s before it to 0.3 after, can send an arm or a leg another way through the air. In 287 such pictures a part is more than 15 cm off its place in 176 before and in 173 now. In 10 the cure brings it more than 5 cm nearer, in 5 further off, at the worst 80 cm for half a second. In two of those five it was followed: the ride's rear hand jumps as the fall begins, and a point that would have to go more than 1.5 m starts over at once and takes the whole body with it (`FARTHEST`); on time that is 1.36 and 1.42 m, with the cure 1.56 and 1.60, for there the hand has already come home. Not cured: that limit belongs to the falls.
- **Withdrawn:** the older numbers across the stand, 42, 56 and 62 cm for the rear hand and 9, 19 and 41 for the front one over 44 rides, the 10 and 40 cm with parts of the smoothing off, the 48 cm on an even slope, and a front foot 45 cm off. Those recordings begin exactly at the push. The drawing then doesn't know when the push began and draws the older way of getting up, which nobody sees in the game. The numbers for riding, from the same rides, hold for before the cure: 12, 20 and 30 cm at the worst for the rear hand with 50, 100 and 150 ms missing, 6, 14 and 22 for the front one. With the cure riding was not counted again.

**A false 0 for the right stick.** `tools/record-rides.ts` wrote `trim: 0` in every picture until 24 December 2026, 08:14 UTC, while it pushes the stick forward itself from the stand until the board does 4.4 m/s through the water. Every ride recorded with it before that carries the 0, so nothing about the front foot can be counted from those. How long it was pushed can't be read from them; over the ground their boards did 5.6 to 9.8 m/s in the first half second, so for most it was short or not at all. Since then it writes what it sends, and also what the balance's reserve is the least of (`limits`: over the feet, the grip, the knees' strength, and the side).

## The round back

`?backShape=human`, off by default, on the branch `claude/round-back`. Every pose used to lay the hips, the three back joints and the neck on one straight line; the men's upper back then stands 41 degrees further back than in their own file. With the switch the pose is laid as before, and the back is laid again over it (`HumanoidRig.layBack`): in the surfer's own curve, and the rounder the deeper the body is folded (`backShape.ts`). Only the drawn body changes. With the switch off every picture is the same to the bit (1,038 of 1,038 rides).

115 recorded rides, five bodies, at 60 pictures a second, with `?bodyMoves=clips`: 214,940 pictures lying, getting up and riding, 6,745 falling. How many are outside what a body can do:

| Outside | Not falling, today | Round back | Falling, today | Round back |
| --- | --- | --- | --- | --- |
| The back bent back over 30 degrees | 1,544 | 102, all lying | 861 | 190 |
| The back to a side over 30 | 1,215 | 1 | 389 | 230 |
| The back turned over 40 | 4,832 | 0 | 125 | 125 |
| The chest's joint back over 10, lying 20 (men only, not falling) | 128,964 | 0 | 3,951 | 23 |
| The neck alone over 45 | 33,159 | 0 | 199 | 0 |
| The head alone over 45 | 116,343 | 0 | 2,857 | 0 |
| Neck and head together back over 80 | 4,981 | 0 | 0 | 0 |
| Neck and head together turned over 80 | 2,101 | 0 | 527 | 0 |
| A thigh over 125 on the pelvis, riding | 1,771 | 586 | | |

- The line from the spine's base to the neck stays within 1.4 degrees of today's from the push to the landing and 3.3 riding (5 of 25,662 pictures over 2 for a man, none for a woman).
- **Hands and elbows that leave their path** by more than 6, 12 and 18 cm in a picture at 60, 30 and 20 pictures a second, all five bodies: not falling 267 to 242, 505 to 467, 867 to 852; falling 1,970 to 2,126, 2,877 to 3,088, 3,287 to 3,586, 7 to 9 % more; `made54`, the ride after clip 54, by itself 38 to 73, 104 to 109, 177 to 158.
- Price for each surfer and picture: 0.035 ms more, measured on a full machine (0.126 to 0.161). The version before it cost 0.024 more on a quieter one (0.076 to 0.100).

### The tests that asked for the straight back

The rig's and the beach's tests on the committed code, 24 December 2026: with the switch off 758 of 758 pass. In a copy that turns the switch on wherever a test doesn't say otherwise, 702 of 758. Of the 56 that fail there, 46 only check that no switch is set, 6 ran out of their 5 s on a full machine and fail for no value with more time, and 4 fail for a value (1, 2, 5 and 6 here). No limit was changed for the round back.

| | Test | Limit | Today | Round back | |
| --- | --- | --- | --- | --- | --- |
| 1 | `bodyMoves.rig`: the clips' row turned during a ride, a bone in one picture | 20 degrees | 19.4 | 21.2 to 25.1, the front arm, turned off | Named: 1 to 5 degrees over, once each time the row is turned off |
| 2 | `bodyMoves.rig`: the row turned on while getting up, 2.05 s | 20 degrees | passes | the right hand 112 in one picture, 2.47 s | Named: one trial only moved it (49 at 2.00 s) |
| 3 | `getUp.rig`: the same to the bit | exactly equal | passes | passes; for a while one number was 5.6e-17 m off | Named: the last digit of a sum, no leak; the test asks for exact equality |
| 4 | `HumanoidRig`: the head into the backside turn | over 5 degrees | 9.4 | 9.4, first -4.2 | Cured: the neck is free without the clips |
| 5 | `fallReflexes`: the wrists to the head, Goofy | 0.25 m | 0.246 | 0.271 | Named: 2.5 cm further off in the fall's reflex, 0.3 of it because a falling hand that holds nothing goes along with its shoulder |
| 6 | `stanceMotion`: the straightest knee in the top turn | 166 degrees | 161.6 | 170.0 | Named, see the knees below |
| 7 | `stanceTurns`: the head before the chest, frontside | 0.1 s | 0.333 | 0.333, first 0.067 | Cured: the neck is free without the clips |
| 8 | `trunkInto`: the trunk inside the turn | over -1 degree | -0.06, -0.11 | -0.85, -0.89, first -1.88, -1.94 | Cured: `BACK.lean` 0.7 for 1.6 |
| 9 | `turnBody`: the trunk by the physics' line, heels | 14 degrees | 13.27 | 13.94, first 14.73 | Cured with 8 |
| 10 | `turnBody`: the same, the stick alone | 10 degrees | 8.70 | 9.30, first 10.03 | Cured with 8 |
| 11 | `turnBody`: all three on | 5 s of time | passes | runs out of time on a full machine | Alone with 120 s it fails for no value |

### The head before the chest, measured two ways

88 turns a body on real rides with the clips' movements (46 toward the toes, 42 toward the heels): how long the head turns fastest before the chest does. The middle of all turns, seconds, today and round back:

| | The shoulders' line, toes | Heels | The chest's facing, toes | Heels |
| --- | --- | --- | --- | --- |
| surfer5, surfer3, surfer4 (men) | 0.283, 0.300 | 0.167, 0.167 | 0.517, 0.250 | 0.150, 0.100 |
| surfer2 | 0.283, 0.300 | 0.167, 0.167 | 0.217, 0.250 | 0.117, 0.100 |
| surfer1 | 0.283, 0.300 | 0.167, 0.167 | 0.250, 0.250 | 0.117, 0.100 |

- The test's own measure is the chest's facing, and by that the head's lead got shorter: toward the heels in all five (the men 0.150 to 0.100 s), toward the toes in the three men (0.517 to 0.250).
- **The shoulders' line is the one that counts here. That is reasoning, not a measurement:** a direction read from the chest's facing swings the more for the same twist the further the chest looks down, so it changes with the bend and not only with the turn. The shoulders' line is the twist itself, and it is what one sees from behind.
- **The clips by the chest's facing:** nine traced turns in which both parts can be matched, 0.01 to 0.34 s, middle 0.05. A shift in time there, peak to peak here. Ours with 0.100 lies inside what real surfers do.
- The readers' starts in [TIMING.md](TIMING.md) say "shoulders turn", so they are the shoulders' line; `tools/move-times.mjs` reads the chest's facing.

### The knees

With the clips a knee is more than 4 degrees straighter in 15 to 18 % of a man's 21,625 riding pictures, in 7 pictures of surfer1's and in none of surfer2's. That is what hips about 2.5 cm higher do to a half-bent leg. A man's most is 11.9 degrees (132 to 144); the straightest knee stays 160.1 for the men and goes from 160.1 to 161.0 for the women; none is past 166. The one test over its limit (6) runs the older movement.

### Without the clips' movements

- **The neck.** The older movements ask for more than a neck can: held within its 80 degrees the head lost its look into the turn (25.7 degrees off the nose toward the heels became 4.1 for surfer5, in all 37 turns). So the neck's limits hold only with `?bodyMoves=clips`, and only for a surfer whose stick is known: another player's surfer keeps the neck as free as it was. When the row is turned in a ride, the limits come and go in 0.6 s, as the hands do (`neckHolds`).
- **The collarbones.** The older movements bend the trunk to the hand that is further out of reach, and measure that from the shoulders as the last picture left them. The round back left the collarbones a little different, so the other hand was chosen for up to 0.9 s and the trunk pointed up to 33 degrees elsewhere. Now the next picture finds them as the straight back would have left them (`straightCollar`): before the smoothing the two trunks are within 3.0 degrees of each other in all five bodies.
- **What is left comes from the smoothing** (`BodyInertia`): it takes one fast picture for a jump and draws the trunk off the ride for a while, today as well. 15,380 riding pictures a body:

| | Furthest off its ride, degrees, today and round back | Longest over 3 degrees, seconds | Pictures over 3 degrees |
| --- | --- | --- | --- |
| surfer5 | 143.0, 144.3 | 0.567, 0.483 | 853, 757 |
| surfer2 | 146.8, 148.0 | 0.533, 0.467 | 816, 721 |
| surfer1 | 147.2, 148.3 | 0.533, 0.467 | 784, 716 |
| surfer3 | 143.2, 144.5 | 0.567, 0.483 | 854, 766 |
| surfer4 | 143.8, 145.0 | 0.567, 0.483 | 848, 749 |

- The furthest is the same ride in every body (`round-left-24-held`, Goofy, 4.78 s); 99 of 100 pictures are within 26 degrees. With the clips nothing is more than 0.7 off (surfer5 and surfer2).
- Where the two drawn trunks are more than 3 degrees apart (1,127 pictures), today's is the one further from its ride in 71 %. A correction: in the three men's `low-r2-left-10`, `-15` and `-20` it is the round back, for 8 pictures a ride, most likely at 1.20 to 1.32 s; an earlier note had it the other way round after one ride.

### For the later list

- With the clips' row off, and for another player's surfer, the smoothing takes one picture for a jump and leaves the trunk off the ride, today as well: the table above.
- In a fall the smoothing gives up where the hips would land more than 1.5 m off, and draws the whole body at its place at once (`FARTHEST`). At 20 pictures a second that happens once, to one body: surfer1 in `steep-climb-18-first` at 4.77 s, 1.504 m, today 1.486. The hand leaves its path by 185 cm in that picture, today 40. The men come nearer to it in the same picture (1.16 to 1.18 m today, 1.40 to 1.42).

## How the surfer rests

With nothing held the surfer rides folded over the feet, the knees bent (`POSES.rest`), since 25 December 2026; the owner chose it by its picture. Before, they stood tall and nearly upright (`POSES.normal`), which `?restPose=tall` still draws, to compare, with the dev tools on. Crouch, Compress and the pump keep their own numbers.

| Nothing held, read off recorded rides | Before | Now | The clips |
| --- | --- | --- | --- |
| The trunk from upright on a level board (roll and nose within 6 degrees) | 33 to 40 | 46 to 50 | 45 to 55 (clips 43 and 53, four pictures) |
| The trunk with the nose 11 degrees up | 12 | 37 | 26 to 40 (43 and 35) |
| Front and rear knee, degrees | 138, 146 | 124, 120 | |
| Hips over the feet for a surfer of 1.75 m, cm | 82 | 76 | 75 to 77 |

- **Down the face and up it** the resting shape has its own way (`RIDING_REST`): it is folded already, so it folds less further down, and opens up the face.
- **Into a turn.** Toward the toes the fold goes into the turn's own with the stick. Toward the heels it goes as the board leans that way under the surfer, from 4 to 28 degrees (`REST_FOLD`). Let go with the stick, the head came up 13 cm on Big before the board had moved; now 11, and 8 standing tall.
- **At its fastest** the trunk turns at 161 to 169 degrees a second there on Big (112 to 127 before), for about 0.25 s: a brisk straightening, under 3 degrees a picture. A fold that ends at 31 degrees gives 152 instead of 164, and a settled heel turn up to 2.6 degrees different from the owner's picture, so it stayed.
- **Off the top toward the toes** the fold and the lower hips fade out: that turn is as it was.
- **Getting up** is unchanged until the feet carry. Over the first 0.6 s of standing, on Big and Medium, Regular and Goofy, at 60 and 30 pictures a second, both shapes are the same at first and part slowly from about 0.3 s.

### The wrist that went right round

In clip 54's made-up board path the new shape brought surfer1's front wrist to 178 degrees, over 0.7 s after the turn. The arm had passed near straight, the elbow came out on the other side, and forearm and palm each went there by its own shorter way: opposite ways round. Standing in the new shape the palm now goes the way its forearm goes, and stays within 75 degrees of how that lies (`SurferHand.keepBack`, `withArm`). The same is in the older shape too (47 of its 1,500 drawings would change); there the hands were left as they were, so that it draws what it drew.

### The counts

Older shape and new, both with the round back, five bodies, 22 recordings (408,355 pictures a shape):

| | 60 a second | 30 | 20 |
| --- | --- | --- | --- |
| Hand or forearm turning over 60 degrees in a picture | 9, 9 | 107, 103 | 598, 592 |
| The same, standing only | 0, 0 | 12, 6 | 52, 54 |
| A hand's furthest in one picture, standing, cm | 22.9, 22.9 | 40.0, 40.3 | 53.8, 55.0 |
| The head's | 16.9, 16.9 | 39.2, 39.2 | 45.4, 45.4 |

| Pictures past a limit, at 60 a second | Before | Now |
| --- | --- | --- |
| Wrist past 85 degrees | 57 | 4 |
| Elbow past 178 | 63 | 66 |
| Knee past 177 | 9 | 9 |
| Knee folded under 30 | 20 | 25 |

- Hands, more than before: standing at 20 a second in `steep-climb-18-first` at 3.97 s (three men, 67 degrees) and on clip 54's made-up board, both sides (surfer2, 60 and 64 degrees); in falls `rest-medium normal` wave 1 (5 pictures), `cutback-left` wave 11 (4) and five others with 1 or 2.
- Knees: `low-r2-right-15` wave 1, both sides, at 7.3 s, in Compress (surfer1 and surfer2). Elbows: three pictures of 178 to 179 degrees in heel turns on `rest-medium` wave 1, the front hand going for the water.
- With `?restPose=tall`, and with `bodyMoves` off, 1,500 drawings of recorded rides are the same to the bit as in `e1f6fa2df`: getting up, riding, turns, falls, a duck dive and climbing on, at 60, 30 and 20 pictures a second.

### The tests

- `bodyMoves`, `lowTurn`, `lipTurn` and `dropTurn` run once in each shape (`testRestPoses.ts`). Changed because they held a number of the older shape: where a movement ends, how far the trunk goes down and up the face, and the arms' bounds while standing up and after a turn.
- New: `restPose.rig.test.ts` (all five bodies: the trunk, the hips, the knees, the hands off the body, Goofy the mirror), a pump that is the same in both shapes, and the palm that goes with its forearm. On a board held still those bodies fold 46 to 47 degrees passing level and 38 to 40 with the nose 11 up.

## Getting up on the board, not in it and not over it

The branch `claude/toes-clear`, `da89873b2` and `718c98a54`, part of `?bodyMoves=clips`. Three small corrections at the end of the chain; the push-up, the hips and the head stay where they were.

**The deck is domed.** The physics stands on one height along the board, the line down its middle (`deckAt`). The board that is drawn falls off from there: 1.5 cm half way to the rail, 3 to 4 cm where the hands lie, 22 degrees steep there, with the pad 0.85 cm on top at the tail. What is drawn lying on the board has to lie on `drawnDeckAt`; a test holds that to the board's mesh.

- **Palms:** a planted hand's place is on the drawn deck. It is rolled about its own line until the palm lies along it, the thumb's side 8 degrees higher, and moved until the lowest of its skin touches. Where the arm is a little short, as the shoulders pass over, it goes further up on the fingertips until the first of its places touches.
- **Knees:** as the shins come down a knee goes out to its side, about the line from the hip to the ankle, just as far as it takes to clear the deck, 50 degrees at most. Only what is left after that lifts the ankle, so the feet land where they did.
- **Toes:** as the ankle comes down on its arc the toes still trail. Where they would go into the deck they bend by up to 25 degrees, the foot tips up by up to 5, and by what is left the ankle comes higher and the knee with it.

230 recorded ways up, five bodies, the round back, 60 pictures a second, the drawn skin against the drawn board, cm:

| Part | Before: in the board, middle and worst | Now | Ways up over 1 cm in | Highest over it while it carries weight, middle and worst | Ways up over 1 cm above it |
| --- | --- | --- | --- | --- | --- |
| Palms, from 0.3 s after the push began until they leave | 0.9, 1.4 | 0.4, 0.6 | 120 to 0 | 2.7, 4.1 to 0.3, 0.3 | 230 to 0 |
| Toes and soles | 3.7, 57.7 | 0.5, 58.7 | 230 to 14 | 0.0, 0.3 to 0.0, 0.3 | 0 to 0 |
| Knees; they carry none, they pass | 0.2, 9.4 | 1.1 over it, 1.6 in | 110 to 10 | | |

- **Withdrawn:** the numbers this list had before 25 December, 07:30 UTC, were taken from the middle line. The palms were not 3.5 to 3.9 cm in the board: they hung over it, on their edge, in every way up. The knees were not 1.8 cm in in the middle. The first cure (`da89873b2` alone) left the hands 0.8 to 3.5 cm over the board; it was never in the game.
- The 14 ways up with toes still in are two starts: wave 9 of the second big sea (10), where the wave throws the board over by 35 degrees to each side within 0.15 s in the push, and wave 4 of the third (4), where a foot comes up beside the rail. Without those two the toes are 0.7 in at most (5.5 before) and the knees 1.1 (3.6 before).
- Standing, to 1.2 s after the stand, the feet are as before: 0.5 in the middle, 0.7 at most.
- Belly, thighs and chest still lie in the board by a few centimetres: soft parts on a hard one, left.
- The paddling, the climb onto the board, the hands at the rail in a dive and the older way up still take the middle line's height.

## Falling off a board that stands on its nose

The branch `claude/steep-speed`, `d0d89e659`. Not behind a switch: it corrects what the smoothing is told, in falls only.

As the surfer leaves the board the smoothing takes what was drawn from the board's frame into the sea's, with the board's speed. It took that speed along the way the board points: on its nose and over, a board points against its way, and the body got up to 16 m/s the wrong way. It now has the board's real velocity (`RiderVisualState.boardVelocity`), and uses the board as it stood when the body was last drawn: it may turn 40 degrees a picture under a surfer who falls.

49 recorded falls on six seas, how far the drawn hips are from the physics' in the first 0.3 s:

| | Before | Now |
| --- | --- | --- |
| Over 30 cm, seconds in all | 3.13 | 0.70 |
| Falls that are ever over 30 cm | 13 | 8 |
| The longest time over 30 cm, s | 0.48 | 0.22 |
| The nose dive this was found on | 83 cm, under 30 after 0.27 s | 48 cm, under 30 after 0.08 s |
| The most beyond what it was while riding, mean | 16.0 cm | 4.0 cm |

- What is left is there while riding already: up to 55 cm in the last pictures before a fall. In 9 falls the hips are 3 to 9 cm further away than before.
- 246 rides, 91,714 pictures: every picture on the board is the same to the bit, with the clips on and off.

## The head as a fallen surfer rolls onto the board

The branch `claude/steep-speed`, `ddc8f57f2`, part of `?bodyMoves=clips` with `?backShape=human`.

As a fallen surfer rolls onto the board the chest comes round in a few pictures, and the look asked of the neck went over from one shoulder to the other: the head spun by up to 179 degrees in one picture. The look now turns no faster than 500 degrees a second (`NECK.fast`), and only where that turns the head itself less: under a chest that is thrown round the head stays where it is.

- 63 falls: pictures in which the head turns more than 45 degrees on the board, 55 in 27 falls to none. The fastest 179 to 37 degrees; the next are 36 and 25.
- 246 rides: 230 the same to the bit. In the others 30 pictures off the board, and 12 in the push of one start (wave 9 again), by about 1 degree.
- With the clips off, 246 of 246 are the same.

## All four together, for the next version

The branch `claude/getting-up-clean`, `d91e96e69`, on `9a9f5eccc`: the late picture, the getting up, the falls and the head, one commit each. Each does what it does alone:

| | Today | Each alone | Together |
| --- | --- | --- | --- |
| Ways up with a palm over 1 cm in, over 1 cm above the board, of 230 | 120, 230 | 0, 0 | 0, 0 |
| Ways up with toes, with a knee over 1 cm in | 230, 110 | 14, 10 | 14, 10 |
| Late pictures around the landing that throw a hand off, of 972 on 20 rides | 25 | 4 | 4 |
| Falls: seconds with the hips over 30 cm off, falls ever over it, of 49 | 3.13, 13 | 0.70, 8 | 0.70, 8 |
| Falls: pictures with the head turning over 45 degrees, the fastest | 55, 179 | 0, 37 | 0, 37 |

- **Riding.** With the clips off no picture on the board differs, on 246 rides (91,714 pictures). With them on, the late picture, the falls and the head change 12 pictures on the board, all in one push. The getting up ends a little differently, and the smoothing carries that on: at most 9 mm from 0.75 s after the stand, 3 from 1 s, 0.5 from 1.5 s and 0.3 from 2 s. So riding is not the same to the bit any more in the first seconds; the ride itself is.
- **The rig's tests** in the four states of the two rows: 705 of 705 pass as they are. With a row forced on wherever a test doesn't say otherwise, the same tests fail by name as in today's build, none more: 38 with the clips, 53 with the round back, 61 with both (they ask for the older movement or the straight back). `getUp.rig.test.ts` passes in all four.
- Joining it with the branch of the new falls (`77ffeb9d4`) conflicts in two places without meaning: the import lines of `HumanoidRig.ts` and the comment and interface lines of `stanceBlend.ts`. Both sides stay.
- **For the later list:** two falls with a head turn of 36 to 37 degrees in a picture; 8 falls still over 30 cm off, most of them while riding already. A front shin that spun at 1.35 to 1.62 s (`case-spin`) is no longer there: 16 degrees a picture at most.

## For the page

What "How the Surfer Moves" needs when this code goes into the owner's build. The lines are those of `a46586b89`; all of it runs only with `?bodyMoves=clips`, and none of it touches the ride.

| File in `src/scene/rig/` | Function, line | What it does |
| --- | --- | --- |
| `posedBody.ts` | `PosedBody.update`, 56 | One picture: the sides after a fall, the seven points smoothed, the causes filtered, the rig solved, then new: the feet's places noted, the bones smoothed, the feet put back, the hands drawn. |
| `HumanoidRig.ts` | `markFeet`, 2325 | Notes where the rig put both ankles and both soles, before the bones are smoothed; only for a surfer who stands. |
| `HumanoidRig.ts` | `holdFeet`, 2335 | Puts the feet back there after it; once the surfer has fallen, what they were moved by goes out in about 0.1 s. |
| `feetHeld.ts` | `holdFeet`, 63 | How much of a foot's way back is done: nothing up to 1.5 cm, all from 5 cm, less again from 20 and nothing at 40 (`HELD`, 8). |
| `feetHeld.ts` | `moveFeet`, 40 | Moves the hips by half of what both feet need and closes the rest with each leg, its knee left where it was drawn. |
| `bodyMoves.ts` | `BodyMoves.atTop`, 708 | Hands every movement the stick the body follows, which at the top may be another than the player's. |
| `topStick.ts` | `TopStick.update`, 34 | As the hips cross to the drop's side on a steep climb the turn is that one, whole, whatever the stick says; it ends when the hips are back, or when the player's own stick goes over (`TOP_STICK`, 12). |
| `lipTurn.ts` | `LipTurn.update`, 259 | The turn at the top with the chest to the wave: where the board points, how far it has come round and how far the hips hang out give the shape. |
| `lipTurn.ts` | `keen`, 326 | The stick alone begins the arm's way: a third of it with the nose 28 degrees or more up, before the board turns (`LIP.asks`, 65). |
| `dropTurn.ts` | `DropTurn.update`, 123 | The same with the back to the wave: folded over the drop, both arms hanging, the head under the hips. |
| `dropTurn.ts` | `stays`, 164 | How long the head may hang: at most as long as clip 54's, and it comes up as the nose passes level (`DROP.hung`). |
| `dropTurn.ts` | `rounding`, 174; `kneeUp`, 179 | How far the front hand goes round the knee, and how far the rear knee is kept off the tail. |
| `rearKnee.ts` | `kneeLift`, 47; `turnKnee`, 110 | Turns the rear knee round its own leg till the shin is 32 degrees off the deck; hip and ankle stay. |
| `rearKnee.ts` | `KneeTurn`, 16; `kneeRoom`, 80 | In every turn: how far the board has leaned in the last second, and how far the thigh may go out to its side (52 degrees). |
| `HumanoidRig.ts` | `liftRearKnee`, 4858; `kneeWithin`, 4869 | Asks for that: whole at the top toward the toes, 30 degrees and within the hip's room in every other turn. |
| `pastKnee.ts` | `pastKnee`, 19 | How far a hand has to go to pass the outside of a bent knee by 12 cm. |
| `HumanoidRig.ts` | `roundKnee`, 2866 | Swings the front arm about its shoulder by that, as long as it was. |
| `lowTurn.ts` | `LowTurn.update`, 62; `apply`, 99 | The way out of the low turn: from how the board comes back from its lean and where it points (`OPENS`, 17). |
| `lowTurn.ts` | `lets`, 90 | A hand at the water leaves it as the turn is let go. |
| `bodyMoves.ts` | `POSES.toesDeep`, 85; `POSES.toesLow`, 88 | The body in the held turn toward the toes, R2 and L2. |
| `bodyMoves.ts` | `CLEAR`, 450 | The rear hand further out until the board is 20 degrees over toward the toes. |
| `stageBlend.ts` | `readFace`, 220; `kindOf`, 233 | Which way the water rises, read off the board; and whether the turn that begins goes up the face or down it (`kindTurn`, `gainFrom`, `gainFull`, 72). In the build that has it. |
| `HumanoidRig.ts` | `followReach`, 3294; `WATER_NEAR`, 126 | How far a hand goes to the ride's point in the water: in the held turn a quarter of the way. |

The resting shape's lines are those of `9a9f5eccc`:

| File in `src/scene/rig/` | Function, line | What it does |
| --- | --- | --- |
| `bodyMoves.ts` | `POSES.rest`, 76; `POSES.normal`, 80 | The body with nothing held; and the older, tall one, which the pump still rises toward. |
| `bodyMoves.ts` | `REST_FOLD`, 109; `RIDING_REST`, 165 | How far the trunk is folded on top, and by which lean toward the heels it is gone; the resting shape's way down and up the face. |
| `bodyMoves.ts` | `restFlat`, 490; `shape`, 586; `tipped`, 606 | Which resting shape it is; how it mixes with what is held; how the board's slope changes it. |
| `HumanoidRig.ts` | `clipsTrunk`, 2837 | Adds the fold to the trunk, and lowers the hips by the shape's `sink`. |
| `surferHand.ts` | `keepBack`, 288; `TWIST`, 56 | The palm's way round, with its forearm. |
| `stanceBlend.ts` | `restPoseSwitch` | `?restPose=tall`, read in `PhysicalMode.ts`, 2663. |

The getting up, the falls and the head, for the next version; the lines are those of `claude/getting-up-clean`, `d91e96e69`:

| File in `src/scene/` | Function, line | What it does |
| --- | --- | --- |
| `board/deckTop.ts` | `deckTop`, 7; `PAD`, 4 | The board's top as it is drawn, domed; the pad on it. The mesh (`BoardMesh.ts`) and the rig read the same one. |
| `rig/boardDeck.ts` | `deckAt`, 25; `drawnDeckAt`, 33 | The height of the middle line, for the physics' feet; the drawn top's anywhere on the board. |
| `rig/HumanoidRig.ts` | `placeRising`, 2407; `plantHands`, 2286; `layHand`, 2346; `PALM`, 165 | Where the hands go in the push; the arm to it; the palm laid along the deck. |
| `rig/HumanoidRig.ts` | `liftKnee`, 2592; `KNEE_SKIN`, 170 | The knee out to its side, over the deck. |
| `rig/HumanoidRig.ts` | `liftToes`, 2739; `toesUnder`, 2785; `TOES`, 155 | The toes, the foot and then the ankle out of the deck. |
| `rig/HumanoidRig.ts` | `shareNeck`, 2494; `shareLook`, 3665; `neckAsFast`, 3692; `NECK.fast` in `backShape.ts`, 66 | How fast the look may turn the head. |
| `rig/pointInertia.ts`, `rig/bodyInertia.ts` | `changeFrame`, 102 and 355 | From the board's frame into the sea's, with the board's own velocity (`riderMotion.ts`, 111). |
