# The turn at the top: does the surfer turn as the surfers in the clips do?

**In the owner’s game and in `main` since 30 December 2026: `snapMove=light`, the Snap button. Not in it: `comeUp=across` and `snapMove=wall`.**

**State of 30 December, 08:20 UTC. Two switches, off by default: `?comeUp=across` (the quick way over) and `?snapMove=light` (the Snap in three beats, with light feet; `rhythm` is the same without them), made to be played together with `turnForce=on` and `wallGlide=on`. Numbers are from the bench unless a line says "running sea". Angles are from above unless a line says "as the beach sees it".**

1. **Does our surfer turn at the top as they do? No. It comes round now, sometimes at their pace, but much flatter, and it falls.** On four waves 40 of 168 hands bring the nose from up the wave to 45 below; with today's button in today's game 5 of 168.
2. **Speed of the turn:** from the highest nose to 45 below 0.67 s in the middle (0.97 without the light feet), the best 0.42; the clips' top turns 0.27 / 0.40 / 0.65 s, their snaps 0.21 to 0.30 s. 18 of the 40 take 0.65 s or less.
3. **As the beach sees it, which is how the clips are read, 8 of 138 throws come round to 45 below** (today 3 of 128), in 0.67 to 1.20 s against 0.38 to 0.50 s; the nose starts from 14 to 23 degrees up where theirs starts from 30 to 58. Two of the eight start as high as theirs (65 and 41 degrees), and those two surfers are down within half a second.
4. **What stopped it, and is cured by the switches:** the body took 0.5 to 0.9 s from the wave's side to the beach's side, the hips stood in the middle of the board, today's Snap swapped the balance for an older one, and the feet stayed loaded. **What still stops it: the turn waits for the whole body to go over to the beach's side, about 0.6 s, and near the crest there are 0.2 to 0.4 s.** On the Canyon a surfer slower than 4 m/s at the highest nose doesn't come round (1 of 49, from 4 m/s on 39 of 89), and those who do are low on 16 to 20 degrees of water, so it looks flat. On a test wave as steep as the videos' they get up there fast and high and still don't (0 of 1,018 throws on over 20 degrees). No gain from a steeper wall could be seen either: with 29 to 47 degrees of water under the board none of 18 throws comes round, though the lift and the flight are the clips' there.
5. **Falls: 57 of 138 are down within a second of the throw and 122 within two** (without the light feet 45 and 104 of 143, today 96 and 122 of 128); 10 of the 40 who come round are still up half a second later. Without the button nothing changes.

## What is in the version for the test

`?snapMove=light&comeUp=across`, with `turnForce=on&wallGlide=on` from the two other branches. Without the switches every ride is today's to the last digit. **For the player: the button first.** A low turn; as the board climbs let the stance go and hold the Snap; about half a second later throw the stick over to the beach and keep both held.

| step | what the surfer does | constant | where it comes from |
|---|---|---|---|
| the button, on the climb | the lean comes out of the low turn, the legs come up | 12 degrees of lean at the most | the bench: 12 beside 25, 0 and none (plan k7), most turns with the fewest falls |
| | the hips go back toward the rear foot | 0.18 m, 9 per second | two blind readers of eight climbs in the clips saw the hips over the rear foot (0.315 m); the bench: 0.18 beside 0, 0.12, 0.24 and 0.315 m (q2, q3); the pace is that of the press of the back foot |
| the stick over | the share of that way is read once from the legs and stays until the button is let go | a third at Low's depth, all of it over long legs | the bench alone (q14, q16): Low held on falls within half a second with the whole way |
| | the body goes over the board | the quick way of `comeUp=across` | its own part below |
| | the lean over the new side | 50 degrees, or what a turn of 2.2 m radius holds at that speed | the bench: 50 beside 42 and 60 (k3, k5) |
| upright to 30 degrees over | the legs fold so fast that the feet carry little | 0.35 of the weight, down to 0.38 m | the clips' feet: 0.76 at the highest nose, 0.46 a tenth of a second later, nothing at two tenths; the depth from the bench (q10, q11) |
| button or stick let go | the hips come home, the stance is the player's again | | |

Counts, prices and the hands with Low held on stand in "Light feet" below. Of the ways back (press of the back foot, the turn's rule, the Snap) only the furthest counts. **What it costs the machine:** a few sums a step; it was not timed on its own.

**Where on the wave the turns happen** (`whereround.py`, a count by the coordinator over the same raw rides; throws whose nose goes 10 degrees up or more from above; today's button beside it):

| highest nose at this share of the wave's height | as it goes in: throws / come to 45 below / within 0.65 s | today |
|---|---|---|
| under 0.15 | 18 / 12 / 8 | 1 / 1 / 0 |
| 0.15 to 0.3 | 15 / 6 / 4 | 14 / 4 / 0 |
| 0.3 to 0.5 | 19 / 8 / 4 | 43 / 0 / 0 |
| 0.5 to 0.75 | 31 / 11 / 2 | 37 / 0 / 0 |
| over 0.75, right under the crest | **44 / 2 / 0** | 19 / 0 / 0 |

The 39 that come round throw the stick at 0.11 of the height, 7 m in front of the crest, have the highest nose at 0.32 and 45 below at 0.64. **So the quick turns are turns low on the wave. Right under the crest, where the surfers in the videos turn, 2 of 44 come round and none quickly.**

**Is it the wave or the surfer that makes the turn look flat?** On the Canyon (`pooltop.py`): of the 138 throws 80 have the nose 30 degrees up or more as the beach sees it, as high as in the clips. Only 12 of these 80 come to 20 below and 2 to 45; the turns that do come round are the low ones. Up there the speed is gone: the coordinator's count over the same rides (71 throws by a slightly stricter rule) reads 6 to 9 km/h over the ground at the highest nose, against 16 for the low ones, 0 to 0.16 of the balance left, the board 25 to 28 degrees round in the next 0.3 s, and the fall after 0.6 s.

### The same hands in the Wave Pool

**The answer: first the surfer, who comes to the steep water too slow. In the pool the water under the board is 53 degrees steep at the highest nose, steeper than anywhere these hands reach on the Canyon, but the surfer passes there at 2 to 3 m/s through the water and one of 125 throws comes to 45 below.** The slope comes second: on the Canyon 40 throws come round from above and only 8 look so from the beach, because they turn on 19 degrees of water. **Read with the next section:** on a wave as steep as the videos' this surfer arrives fast enough and still does not come round, so speed is not the whole of it.

Bench (`poolride.ts`: the game's own surf zone with the Peeling tube, the joined code of the test version), the usual start, the stand at the game's cue and 0.2 and 0.4 s after it: **three take-offs a size, one wave**. First the 42 hands of the count, then the whole stick and a gentle one, with and without a stance (`plansq18.py`). The pool's deck lies where the beach lies on the Canyon, so a person on the deck sees the turn as "from the beach"; the owner's camera was not looked at.

| | pool 1.8 m, the count's hands | pool 1.8 m, second set | Canyon, four waves | the clips |
|---|---|---|---|---|
| hands whose board climbs to the button's angle / thrown | 98 / 48 | 108 / 77 | 168 / 138 | |
| **from above to 20 / 45 below** | **0 / 0** | **1 / 1** | **58 / 40** | |
| as the beach sees it to 45 below | 1 | 5 | 8 | all five |
| highest nose to 45 below, middle | - | 1.15 s | 0.67 s | 0.38 to 0.50 s |
| water under the board: at the button / highest nose / 45 below | 24 / 53 / - | 29 / 38 / 33 | 6 / 18 / 19 | |
| highest nose from above / as the beach sees it, middle | 4 / 21 | 5 / 28 | 43 / 34 | - / 30 to 58 |
| through the water at the stick / at the highest nose | 3.6 / 2.8 m/s | 2.9 / 2.2 | 6.4 / 3.8 | |
| toward the beach against the crest there | -0.8 m/s | -1.7 | -6.5 | |
| in front of the crest there, wall | 1.4 m, 1.8 m high | 1.4 m, 1.8 m | 3.2 m, 3.2 m | |
| down within 1 / 2 s of the throw | 38 / 48 | 66 / 76 | 57 / 122 | |

**High on the wave** (nose over 10 degrees up from above, highest nose over 0.5 / over 0.75 of the height): in the count's hands 0 / 0, in the second set 16 / 9 throws, **none comes round.**

**Where the surfer is when the wall stands.** At the stand 5 m in front of the crest, a fifth of the way up, at 7 m/s. The low turn runs out onto the flat in front. There the wave slows from 7 to 2 to 4 m/s, and the surfer with it. The first 30 degrees of slope reach the board 2.0 / 3.0 / 2.8 s after the stand (three take-offs), 4.9 / 8.4 / 6.8 m along and 12 to 15 m further in, 3.1 / 2.1 / 1.7 m in front of the crest, at 4.8 / 3.6 / 3.9 m/s. From there the middle ride gets 0.2 to 0.4 of the height up, with the second set of hands 0.4 to 0.6.

**The size the pool shows first (1.5 m) gives no turn at all:** the wave passes under the surfer. At the throw they stand on top of it at 1.1 m/s; 53 throws, 0 round, all down within two seconds. Its high noses (63 degrees as seen) are taken on the flat water behind the crest and don't count.

**Is it the speed? On the Canyon the two go together** (`speedsplit.py`, speed through the water and slope at the highest nose from above; throws that come to 45 below, of all throws):

| | under 4 m/s | 4 to 5 | 5 and more |
|---|---|---|---|
| Canyon, water under 12 degrees | 0 of 10 | 1 of 4 | 7 of 18 |
| 12 to 25 | 1 of 19 | 16 of 33 | 15 of 28 |
| 25 to 40 | 0 of 20 | 0 of 5 | 0 of 1 |
| **all** | **1 of 49** | **17 of 42** | **22 of 47** |
| pool 1.8 m, over 40 degrees | 0 of 62 | 0 of 11 | 0 of 5 |

It holds on all four waves (0 of 12, 0 of 12, 0 of 13, 1 of 12 under 4 m/s). In the upper half of the wave 1 of 46 below 4 m/s and 12 of 30 above it, but those 30 are all on Medium: on Big nobody gets up there faster than 4 m/s. **What it does not show:** a fast surfer on a steep wall. Only 16 pool throws had 4 m/s or more on over 40 degrees and none came round, so a steep wall may well be hard for its own reasons. Speed goes with the turns; that more speed makes them is not tested.

**Check against the running game:** two of these hands ridden there stand 0.37 s earlier than on the bench and end the same way, up for 5.50 and 4.28 s (bench 5.83 and 4.27), on the flat in front of the wall and down to 2 to 4 m/s. **No film rides were made:** the pool is not nearer to the clips.

### The same surfer on a wave shaped like the videos'

**The answer: no. On a wave as steep as in the videos the surfer of the test version gets up the wall with the nose as high as theirs, 969 times from 41 of 60 starts, and not once is the turn seen to come round. The wall gives 0.2 to 0.4 s from the throw to the crest; the body needs about 0.6 s to get over to the beach's side.** So a steeper wave alone would not give the owner the videos' turn. Neither would more speed: at 4 m/s and more on over 25 degrees of water 1 of 679 throws comes round. The pool's section above, written an hour earlier, names speed first; that holds on the Canyon's gentle water only.

**The wave** is the test wave of 23 December (`tools/strip/`, from `claude/vertical-turn` 38ff3ddfc, cut after clip 51): 80 degrees at the foam, 70 / 55 / 30 / 22 at 2 / 4 / 8 / 12 m along, 2.4 m high, running 6 m/s along the crest. It has no lip and no foam and takes no push from the board. **Bench only** (`stripride.ts`), joined code of the test version, the switches read back from each surfer. Nothing of the game was changed.

**1. Does the speed at the foot stay now? Hardly better; the surfer stays up longer.** 36 starts high on the gentle part by 12 low turns; through the water, 0.3 s before and after the slope passes 10 degrees (`stripfoot.py`):

| | today | test version | without `wallGlide` |
|---|---|---|---|
| speed, the 30 rides that all three have | 7.7 to 5.6 m/s | 7.4 to 5.7 | 7.8 to 5.4 |
| still up 0.3 s after the foot, of those that reach it | 44 of 143 | **117 of 157** | 68 of 142 |
| still up 0.5 s after it | 1 | **38** | 11 |

**2. The turn.** 60 random starts (6, 7.5 and 9 m/s through the water; high on the gentle part or at the foot), 114 hands with the button and 96 without (`striptop.py`). In brackets from how many starts.

| with the button | today | test version | Canyon, test version | the clips |
|---|---|---|---|---|
| thrown | 1,965 | 2,837 | 138 | |
| from above to 20 / 45 below | 0 / 0 | 132 (23) / 69 (17) | 58 / 40 | |
| to 45 below, middle / best | - | 0.53 / 0.35 s | 0.67 / 0.42 | 0.27 to 0.65 |
| **nose 30 up or more as seen, loaded feet, upper half** | 150 (7) | **969 (41)** | | all five |
| of these seen to 20 / 45 below | 0 / 0 | **2 / 0** | | all five |
| down within 1 / 2 s of the throw | 1,633 / 1,891 | 2,133 / 2,564 | 57 / 122 | |

The 69 that come round are the Canyon's turns again: highest nose 19 from above at 0.31 of the height, on 18 degrees of water, at 4.4 m/s; load on the feet 0.3 s before / at / 0.1 / 0.2 / 0.3 s after it 1.48 0.86 0.47 1.43 1.61 (clips 1.75 0.76 0.46 0.01 0.00); the hips rise 1.5 m/s; up for 0.3 s after 45 below. By the water under the board at the throw, all rides: **under 15 degrees 62 of 1,186 come round, 15 to 20 7 of 554, over 20 none of 1,018.** The stick alone: 1 of 2,440.

**3. How steep must it be? No steepness does it with this surfer.** Waves of 60 and 45 degrees at the foam were not ridden for this: the turns that come round here all have their highest nose on under 30 degrees of water but one, and what is missing on the steep part is time.

**4. What stops it** (`stripwhy.py`, `stripsplit.py`; 16 starts that climb best, 279 climbs with the nose 30 up or more in the upper half at 4 m/s or more, beside the 32 turns that come round):

| | the steep climbs | the turns that come round |
|---|---|---|
| speed at the throw | 6.1 m/s: **not the fault** | 7.2 |
| the body at the throw, off square to the water | **48 degrees to the wave's side** | 36 |
| the lean 0.3 s after the throw (asked: 43 to 48 to the beach) | 29 to the wave, as before | 4 to the wave |
| the feet at the sole's edge (11 of 13 cm) within 0.2 s | **182 of 249** | 8 of 32 |
| balance used up within 0.1 s | 171 of 279 | 0 of 32 |
| from the throw to the crest | **0.22 s** | 0.93 s |
| the body gets past square to the water | 18 of 237 | 28 of 32 |
| the legs | 0.12 m folded at the crest, no limit reached | 0.36 m |

**One limit lifted at a time** on the same climbs, throws on over 15 degrees of water that come round (`striplift.py`): as it is 0 of 233; asked upright on the climb 0 of 234; asked 20 over 2 of 236; 75 degrees of lean 0 of 233; no fall rule 0 of 311; the quick way held to 45 over 0 of 233; feet that hold twice as wide 1 of 276, three times 2 of 292, that and 20 over 6 of 280. **No single limit is the cause.**

**Set down upright at the foot with the nose already up** (72 starts, the low turn counted as done): 0 of 364 on over 15 degrees of water, with feet three times as wide 13 of 413. At the throw these surfers have 7 m/s, stand 6 degrees off square to the water and have the nose 32 up as seen: all that was missing above. In the first 0.3 s of the 0.3 to 0.4 s to the crest the lean goes from 2 to 11 degrees where 45 are asked, with two body weights on the feet (the clips: 0.76 at the highest nose). **So the time is missing, not the place.**

**What the surfer still lacks, before anybody touches the wave (my reading of these numbers):** a way to turn the board at the top that does not wait for the whole body to go over. In December the board made this turn under a stiff load with an outside hand, about 110 degrees in half a second. How a real surfer does it in 0.4 s is not answered here. The clips' feet are light at the highest nose; ours carry one to two body weights there on this wave.

**Limits:** no lip, no foam, no push back from the board; one height and one pace; the gentle part past 4 m is a guess; hands that know the moment. My first upright test (`s5`) did not count, because the Snap took its first stick for the low turn; the numbers above are from the second (`s7`).

## How a turn back is counted (corrected on 29 December, 23:05 UTC)

Until then "came round" meant: the nose from above back by 30 degrees or more within 0.5 s of its highest. The coordinator's check found that a nose which drops from 37 up to 5 up **while the surfer goes down** meets that as well. From here on (`round.py`):

- After the throw the nose rises to 10 up or more, and from its highest it comes to **20 below**, and to **45 below** the crest's line (from above), before the fall, the feet carrying 0.35 body weights or more on average from the highest nose on.
- Beside it stands how long the surfer stays up from the moment of 20 below. There is no upper limit on the time; the clips need 0.38 to 0.50 s from the highest nose to 45 below.
- The older count stays only under the name "**the nose begins to come back**".

What the correction changes:

- **The switch's gain stands:** with the nose 10 to 30 below at the throw, 8 of 44 today and 19 with the switch come to 20 below, 3 and 11 to 45 below (told before as 11 and 20).
- **Letting the stance go at the throw does not help.** The nose goes higher and drops back sooner because the surfer goes down with it: 3 and 6 of 30 come to 20 below, for 9 and 13 with the stance kept, and 0.1 s later the surfer is down.
- **The turns are low ones:** the middle of the highest nose is 16 up, 18 seen from the beach.

## How it is measured

- Places: the Canyon, today's game (address in the recorded sea's head), seas by swell and seed. Recorded seas are the same water without the surfer's own push on it.
- **Seen**: the nose as the beach sees it, degrees up from along the wave. **Above**: the nose from above against the crest line, 0 along the wave, + up the wave. A board that tips over the crest looks "level" from the beach while it still points up the wave: a turn back counts only if "above" comes back too, and **only while the board is on the water** (`cross.py`: off for 0.1 s and the ride is over from there on).
- **Trunk G** (Big 2, wave 6): R2 and full stick from the stand, let go 56 degrees before along the wave; at 6.38 s after the stand full stick again with L2 (Crouch), held until the stick goes straight over to the beach's side.
- **The pull is the board's way, not its nose.** Speed times the turning rate of the nose is right in the low turn. On the wall the nose goes from 13 to 35 degrees while the way over the ground goes from -2 to +5: the wave turns the board under a body that gets no more push from it (0.55 to 0.63 g, not the 0.6 to 1.0 of the nose).

## Step 0: the Snap button and the stick from the first low turn

Big 2, waves 4, 5, 6, 8; the same 54 hands a wave and game (full and three-quarter stick, a pad's hand and keys, stick alone and Snap); 216 rides a game.

| | today | `turnForce=on` (6612de6bb) |
|---|---|---|
| fell in the low turn | 36 | 52 |
| nose not 40 up within 3.5 s | 58 | 42 |
| fell between the let-go and the throw | 90 | 70 |
| thrown at 30 up or more | 28 | 52 |
| of these back along the wave, or 45 below | 0 | 0 |

All thrown ones fall within a second. Snap, the size of the stick and keys make no difference. The faces are 12 to 33 degrees steep in the first 6 s; 40 degrees and more stand on 10 of 26 waves, from 7 to 9 s after the stand.

**What is lost after the let-go** (stick alone, middle of the rides; pull from the nose, which is right here):

| | rides | 0.2 s before: pull, lean, lean the pull needs | at the let-go | pull 0.1 and 0.2 s after | lean 0.1 s after | falls after |
|---|---|---|---|---|---|---|
| today | 53 | 1.02 g, 38, 49 | 1.25 g, 50, 55 | 0.78, 0.49 g | 59 | 0.11 s |
| `turnForce=on` | 55 | 0.92 g, 32, 46 | 0.99 g, 37, 48 | 0.84, 0.58 g | 44 | 0.20 s |

The lean is right while the board turns. The pull goes as the stick leaves, and the feet, already 95 mm (70 with the rule) toward the wave of the 130 there are, can't bring the body back up by then.

**Who reaches a face of 40 degrees** after one ordinary first turn and a second one let go, at 5 m/s or more (Big 2, four waves): 0 of 142 today, 3 of 133 with the rule. The place for the turn is the reef's corner.

## Step 1: where the turn back is lost

**The turn back alone** (surfers put down upright on the steep wall of Big 2, wave 6, nose 45 or 60 up the wave, 5 or 7 m/s, stick over at once; 70 to 72 rides a row; put down without the water's own flow): after 0.3 s the nose is back by 1 to 5 degrees in both games, quickest 41 to 55 degrees a second. With the fall test off 78 to 121, and still none at 45 below: the fall test is not the first limit.

**The crossing, moment by moment** (trunk G, one ride a cell; s from the stick going over until the body is upright / until the fall):

| stick over at | today | come-up carried through (`up`: 12 degrees) | asked lean as fast as the stick (`cross`) |
|---|---|---|---|
| 7.95 s | 0.90 / 2.25 | 0.42 / stays up | 0.40 / stays up |
| 8.05 | never / 1.67 | 0.43 / stays up | 0.42 / stays up |
| 8.15 | never / 1.38 | 0.47 / 2.32 | 0.47 / 2.05 |
| 8.25 | never / 0.83 | 0.73 / 1.35 | 0.65 / 1.35 |
| 8.35 to 8.65 | never / 0.67 to 0.32 | never / 0.85 to 0.33 | never / 0.87 to 0.33 |

The one that turns back on the water is `up` at 8.15 s: above 25, 21, 15, 10, 8, 7 at 0 to 0.5 s after the highest nose (23 seen, 0.60 of the face).

**The arms so far** (trunk G and one that starts its second low turn 0.07 s later, which falls to the inside at every moment; 16 or 18 rides an arm; upright = rides whose body comes upright, s after the stick):

| arm | upright | nose 20 up on the water | turned back 0.3 s after the highest nose |
|---|---|---|---|
| today | 1 of 16 (0.90) | 10 | board off the water by then in all |
| `up` | 4 of 18 (0.45) | 11 | 14 deg in the one still on the water |
| `cross` | 4 of 16 (0.44) | 9 | 9, 11 at best, of 2 |
| legs give 0.25 s to 0.4 body weights (`light`) | 0 | 9 | none left |
| `cross` + `light` | 4 (0.33) | 8 | 15, 29 at best, of 3 |
| legs push 0.12 s (2 body weights), then give | 0 of 18 | 8 | 13, one ride |
| `up` + push, then give | 3 (0.38) | 8 | none left |
| hips, 100 N m at most and the feet's grip, at once / 0.2 s after | 0 / 0 | 3 / 6 | none left |
| `up` + hips 0.2 / 0.4 s after | 2 (1.04) / 3 (0.43) | 8 / 9 | none left |
| readings `swing body roll` / `roll ankle` / `body` / `swing` | 1 / 2 / 1 / 1 (0.9 to 1.0) | 7 / 12 / 8 / 12 | none left |

One wave and two trunks: small numbers, no verdict on an arm. The readings are options of the surfer, off by default and without an address (`rollRead`, `ankleRead`, `swingAxis`, `bodyRead`, from `claude/wall-turn` 7832df50f).

## The moment of the stick (the finding of the evening)

The first low turn held, the stick thrown straight over to the beach's side 1.2 to 3 s after the stand, let go or thrown back 0.8 s later; three stances, full and three-quarter stick. Big 1 and 2, Medium 1 and 2, eight waves; the same 364 hands in both games, all with 20 degrees of lean or more at the throw. "1b" is the first form of the switch, which acted everywhere. Nose from above, 0 along the wave. Counted by `moment.py`; "to 20 below" and "to 45 below" as above.

| nose at the throw | pairs | upright, s (today / 1b) | to 20 below (today / 1b) | to 45 below | s from the highest nose to 45 below | the nose begins to come back | fell within 1.5 s (today / 1b) |
|---|---|---|---|---|---|---|---|
| more than 60 below | 152 | 0.68 / 0.35 | 0 / 0 (no way up) | 0 / 0 | | 0 / 0 | 5 / 25 |
| 60 to 40 below | 96 | 0.66 / 0.37 | 0 / 0 | 0 / 0 | | 0 / 0 | 6 / 16 |
| 40 to 30 below | 38 | 0.63 / 0.37 | 4 / 0 (slowly, after 2 s) | 1 / 0 | 3.15 / | 0 / 0 | 4 / 14 |
| **30 to 20 below** | 26 | 0.92 (18 of 26) / 0.48 (26) | **4 / 13** | **1 / 8** | 1.18 / 0.77 | 7 / 14 | 8 / 2 |
| **20 to 10 below** | 18 | 0.62 (6 of 18) / 0.42 (10) | **4 / 6** | **2 / 3** | 1.09 / 0.67 | 4 / 6 | 14 / 8 |
| 10 below to along | 8 | never / never | 0 / 0 | 0 / 0 | | 0 / 0 | 8 / 8 |
| up the wave | 26 | never / 0.63 (2 of 26) | 0 / 0 | 0 / 0 | | 0 / 0 | 26 / 25 |

In the two bold rows together the surfer stays up for 0.67 s after 20 below today and 0.92 s with 1b (middle). The switch as it stands gives 1b's numbers there.

The price: with 1b the nose goes less high (17 instead of 38 degrees at 30 to 20 below), because the low turn ends sooner. The rides that came to 20 below lie on four of the eight waves: the hands repeat, so read it as four waves, not as 19 rides.

**Where the speed goes** (the same rides, thrown with the nose 10 to 30 below and still up 0.8 s later; middle values, today's game): L2 held 8.1 to 4.0 m/s in 0.8 s (12 rides), R2 held 8.2 to 4.6 (8), no stance 7.3 to 4.9 (20); with 1b 3.2 to 3.4 m/s are lost as well. So the stance alone is not the cause. In the running-sea ride of the table below 7.8 becomes 3.8 m/s within half a second, while the nose is at its highest, the board stands 27 to 35 degrees steep and the feet carry 1.6 to 1.8 body weights.

**All ordinary changes of side** (316 pairs that stood at the throw): 1b falls 0.25 s or more sooner in 121, later in 61; up at 5 s 160 instead of 183. By the nose: more than 30 below 126 sooner, 47 later; 30 below to along 5 sooner, 27 later (all 364). A gentler form, the new lean asked at the old pace once upright, is worse: Big 2, 80 pairs, up at 5 s 35, today 45, first form 44; out.

### The switch as it stands: `?comeUp=across`

A stick thrown from one side to the other within 0.3 s (from half out to half out; a stick pushed the whole way over in one second still counts), out of a lean of more than 20 degrees, takes the body over the quick way until it leans 12 degrees to the new side. It acts where any one of these holds: the board runs along the face or up it (nose no more than 30 degrees away from the wave), the board stands above 0.6 of the wave's height, the legs stand within 6 cm of Crouch's depth. Tall or in Compress in front of the wave nothing changes.

Four seas (Big 1 and 2, Medium 1 and 2), eight waves, the same 364 hands in every game, ridden to 8.2 s after the stand (`planso1.py`, `arms.py`). "Along the face" is the form of commit 4a76818ce, "+ high" adds the upper part of the wave, "+ Crouch" the legs' depth and is the switch now. Bench; "down" counts from the throw.

| | game | the switch acted | upright, middle | down after 2 s | down after 5 s | to 20 / to 45 below | falls 0.25 s sooner / later than today |
|---|---|---|---|---|---|---|---|
| **all 364** | today | | 0.68 s | 100 | 269 | 12 / 4 | |
| | along the face | 94 | 0.60 | 92 | 264 | 23 / 12 | 12 / 31 |
| | + high | 118 | 0.58 | 91 | 259 | 23 / 12 | 17 / 41 |
| | **+ Crouch** | 202 | **0.47** | **90** | **261** | **19 / 11** | 49 / 56 |
| nose more than 30 below, 286 | today | | 0.68 | 30 | 193 | 4 / 1 | |
| | + Crouch | 124 | 0.47 | 30 | 190 | 0 / 0 | 44 / 26 |
| nose 30 below or higher, 78 | today | | 0.83 (24 of 78) | 70 | 76 | 8 / 3 | |
| | + Crouch | 78 | 0.45 (38 of 78) | 60 | 71 | 19 / 11 | 5 / 30 |
| where it acts, 202 | today | | 0.67 | 87 | 162 | 12 / 4 | |
| | + Crouch | 202 | 0.38 | 77 | 154 | 19 / 11 | 49 / 56 |
| Crouch, 128 | today | | 0.68 | 31 | 91 | 8 / 1 | |
| | along the face | 36 | 0.63 | 30 | 89 | 8 / 2 | 5 / 8 |
| | + high | 44 | 0.60 | **34** | 89 | 8 / 2 | 9 / 10 |
| | + Crouch | 128 | 0.37 | **33** | 91 | 4 / 1 | 41 / 25 |
| Compress, 114 | today | | 0.48 | 34 | 83 | 4 / 3 | |
| | + Crouch | 40 | 0.46 | 29 | 78 | 4 / 4 | 4 / 14 |
| no stance, 122 | today | | 0.83 | 35 | 95 | 0 / 0 | |
| | + Crouch | 34 | 0.73 | 28 | 92 | 11 / 6 | 4 / 17 |

- **The gain in turns back is all without a stance** (0 to 11 of 122). In Crouch four slow ones, more than 2 s after the throw, are lost (8 to 4 at 20 below; 1 and 1 at 45).
- **The lines were:** no more down after 2 and 5 s than today over all pairs, and in no stance more than 2 more after 2 s. "+ Crouch" passes, in Crouch exactly at the limit (33 for 31). "+ high" alone misses by one (34).
- **The price is in Crouch:** as many are down after 5 s (91 and 91), but 41 falls come 0.25 s or more sooner and 25 later, and 5 s after the stand 53 are down instead of 48.
- **Counted a second time by the coordinator** from the same raw rides (throw = the first step with the stick beyond half to the other side): all pairs 101 to 92 down after 2 s and 271 to 261 after 5 s; Crouch 31 to 34 and 93 to 91; upright 0.67 to 0.35 s in the 101 pairs that were ridden anew. The two counts agree within one ride, and that one ride decides the Crouch line: 34 misses it, 33 meets it. Accepted by the coordinator with the price named.
- **Without a thrown stick** (15 hands, 8 waves, `plansn1.py`): 110 of 120 pairs are the same to the last digit. The other ten are all the stick pushed slowly from one side fully to the other within a second (Crouch 8 of 8 waves, Compress 1, tall 1): in Crouch two falls come 0.02 and 0.13 s later, one at the same time, five 0.10 to 0.50 s sooner.
- **Thin places:** all 24 pairs that "+ high" adds are from one wave (Big 2, wave 8). The hands repeat, so 364 pairs are eight waves, not 364 independent rides.

### The map of the throw, and what the legs do with it

Bench, today beside `?comeUp=across` (the form above). Counted by `round.py`: "20" and "45" are the rides whose nose came from 10 up or more to 20 and to 45 below on loaded feet (see "How a turn back is counted"); it is not a landing. "Highest" is the middle of the rides that came to 20 below, from above / seen from the beach.

**When the stick goes over** (`planst1.py`, four first turns, eight waves on the four seas, 29 or 30 throws a row):

| nose at the throw | stick alone, today: 20 / 45 | with the switch: 20 / 45 | up after 20 below, s | body upright, s | Snap: 20 / 45 (the same with and without the switch) |
|---|---|---|---|---|---|
| 45 below | 0 / 0 | 0 / 0 | | 0.60 / 0.42 | 0 / 0 |
| 35 below | 5 / 2 | 2 / 2 | | 0.62 / 0.43 | 0 / 0 |
| **25 below** | **9 / 4** | **9 / 7** | 0.63 / 1.45 | 0.65 / 0.42 | 5 / 4, up for 0.28 s after it |
| **15 below** | **5 / 4** | **9 / 4** | 0.32 / 0.43 | 0.85 / 0.43 | 3 / 1, up for 0.20 s |
| 5 below | 0 / 0 | 1 / 1 | | 1.15 / 0.77 | 0 / 0, never upright |
| 5 up | 0 / 0 | 0 / 0 | | 1.47 / 1.02 | 0 / 0, never upright |

In all 19 and 21 of 175 throws to 20 below, 10 and 14 to 45 below. 25 below is the best moment in both games; with the switch 15 below is as good.

**The switch does nothing while Snap is pressed:** all Snap throws are the same ride in both games.

**What else the hand does at the throw** (`planst2.py`, throws at 25, 20 and 15 below, five waves, 30 a row):

| | today: 20 / 45 | switch: 20 / 45 | up after 20 below, s (today / switch) | highest, switch | speed at the throw and 0.8 s after, switch | the nose begins to come back |
|---|---|---|---|---|---|---|
| stance kept | 9 / 5 | **13 / 10** | 0.68 / 0.83 | 19 / 20 | 8.3, 4.2 m/s | 9 / 10 |
| **stance let go at the throw** | **3 / 0** | **6 / 1** | **0.08 / 0.09** | 35 / 30 | 8.5, 3.4 | 7 / 14 |
| let go 0.35 s later | 11 / 7 | **13 / 11** | 0.70 / 0.95 | 19 / 20 | 8.2, 4.0 | 11 / 9 |
| weight half forward | 8 / 5 | 13 / 10 | 0.62 / 0.90 | 19 / 20 | 8.3, 4.3 | 9 / 10 |
| weight full forward | 8 / 5 | 12 / 6 | 0.63 / 0.72 | 20 / 21 | 8.3, 4.0 | 8 / 8 |
| weight half back | 9 / 7 | 13 / 10 | 0.72 / 0.78 | 19 / 20 | 8.3, 4.3 | 9 / 10 |
| let go and full forward | 2 / 0 | 5 / 0 | 0.06 / 0.07 | 34 / 32 | 8.6, 3.4 | 7 / 11 |

The coordinator's own count, without the condition "10 up or more" (30 throws a cell): kept 12 and 21 to 20 below, 7 and 15 to 45; let go at the throw 4 and 9, 0 and 0; let go 0.35 s later 13 and 21, 8 and 18. Both counts say the same.

**The legs let long before the throw**, as in the owner's coaching clip (`planst3.py`: the stance let go with the nose at 50, 40, 30 or 20 below, the stick thrown 0.15, 0.30 or 0.45 s later; five waves, 40 a row):

| stick after the let-go | today: 20 / 45 | switch: 20 / 45 |
|---|---|---|
| 0.15 s | 6 / 1 | 10 / 3 |
| 0.30 s | 4 / 3 | 9 / 6 |
| 0.45 s | 6 / 0 | 7 / 2 |
| all 120 | 16 / 4 | 26 / 11 |

By stance: Crouch 10 / 3 and 17 / 6, Compress 6 / 1 and 9 / 5.

- **Long legs carry the nose higher, and the board does not come round with them.** That is the second mistake of the owner's guide: the legs must bend again as the board turns at the top.
- **The switch gains with the stance kept or let go late** (9 to 13 and 11 to 13 of 30; to 45 below 5 to 10 and 7 to 11).
- The weight forward or back changes nothing.
- No hand keeps the speed: of 8 to 9 m/s 3.3 to 6 are left 0.8 s after the throw in every row.

**Upright before the top** (Big 2 and 3, six waves with a second low turn, let go before the top and thrown 0.25 to 0.75 s later): of 576 hands 186 were thrown (most fell before), 4 came to 20 below and 3 to 45 below, the nose 10 to 17 up and about a second after the highest; of 144 finer hands 136 were thrown, 7 came to 20 and 4 to 45 below. In both the surfer is down 0.2 s later.

## The Snap in the rhythm of the turn: `?snapMove=rhythm`

A switch, off by default, together with `comeUp=across` and `turnForce=on`. All numbers here are from the bench unless a line says "running sea"; angles from above, 0 along the wave.

**What the player does:** a low turn; as the board climbs, the stance let go and R1 held; 0.35 to 0.5 s later the stick straight over to the beach, R1 still held.

**What the surfer does with it** (`src/physics/snapMove.ts`, asked by `AttachedRider`; the rhythm of the owner's guide: bent, long, bent again):

1. R1 on the climb (`SnapMove.step`): the lean comes out of the low turn, down to 12 degrees at most, and the legs come up.
2. The stick over with R1 held: the body goes over the board the quick way (`acrossStep`), the legs fold to Low's depth, and over the new side a lean of 50 degrees is asked, or what a turn of 2.2 m radius holds at that speed if that is less.
3. The balance the surfer rides with stays on. Today's button swaps it for the older one (`WaterBalance.snapping`), and there the quick roll does harm. With the switch `snap` stays 0 for the balance, so the quick roll works under R1 too.

**When it throws, and when not** (after a fault the coordinator's reader found in the first form: the low turn's stick, still held, threw the surfer back into the low turn as soon as the lean had come out under 10 degrees; 49 of 60 level rides, 20 of them fell):

- The side of the stick that turns the nose up the wave never throws. Held through the press, the lean stays at 12 degrees or less and the legs stay long.
- The other side throws at once, however late the button comes: the body still over the old side, upright, or in the turn back already; and again when it is pressed again.
- Which side that is, the water under the board says (`feelUpSide`): up its slope where the surface rises, down its slope where it sinks (the back of the wave in front); read at 6 degrees or steeper and with the nose within 60 degrees of along the wave, changed only by 0.2 s of the same reading, never while a turn is thrown.
- The fold is the Snap's own (`SnapMove.fold`): letting R1 go with the stick out is no stance let go by hand, which would push the legs long.

It ends with the button or the stick. Nothing runs by itself, and without R1 every ride is the same to the last digit (`snapMove.test.ts`, with and without the two other switches).

### Today's button beside the new one

The same 42 hands a wave (`plansz2.py`: out of Crouch and Low; R1 at 40, 25 or 15 below; the stick 0.35 to 0.8 s later, or as the nose comes to 0, 15, 30 up), 168 in each game. Today = today's game; joined = `comeUp=across&turnForce=on`; new = with `snapMove=rhythm` as well, in its final form.

| | today's game | joined, today's button | joined, new button |
|---|---|---|---|
| thrown | 128 | 134 | 141 |
| round to 20 / 45 below | 7 / 5 | 22 / 17 | **45 / 25** |
| Big 1 wave 5 | 4 / 2 | 11 / 8 | 18 / 10 |
| Big 2 wave 6 | 1 / 1 | 11 / 9 | 15 / 9 |
| Medium 1 wave 4 | 2 / 2 | 0 / 0 | 3 / 0 |
| Medium 2 wave 6 | 0 / 0 | 0 / 0 | 9 / 6 |
| down within 1 s / 2 s of the throw | 96 / 122 | 88 / 127 | 74 / 126 |
| highest nose to 45 below, middle | 0.87 s | 0.72 s | 0.95 s |
| up after 20 below, middle | 0.42 s | 0.41 s | 0.43 s |
| speed over the ground as the wall arrives, and 0.5 s later | 26 > 13 km/h | 25 > 13 | 24 > 13 |

- **About half of the gain is the button's.** Of the 20 more rides that reach 45 below, 12 come with the joined version and 8 with the button: 2 on Big waves, 6 on Medium.
- **It is no plain improvement for every hand.** To 45 below 7 hands get there with both buttons, 10 only with today's, 18 only with the new one. They fall 0.23 s later in the middle, on Big at the same time (0.02 s).
- **The best hand:** the button early on the climb (pressed at 40, 25 and 15 below: 17 / 9, 21 / 12 and 7 / 4 of 56 each), the stick 0.5 s later or as the nose comes level (23 / 14 of 48; today's button in the joined version 9 / 8). Out of Low 18 of 84 reach 45 below, out of Crouch 7. Thrown with the nose already 30 up nothing comes round (0 of 24).
- **The speed lost at the wall is the same with every button.** Climbing alone would leave 16 to 19 km/h.

**A fault that was in this form for an hour** (`3eca570e2`, cured in `cc6a999ef`): there the side that turns the nose up the wave was read from any slope of the water. In the trough the water rises toward the beach as well, on the back of the wave in front, so the throw was refused in 29 of 141 rides, and Big 1 wave 5 brought 5 / 2. The back of a passing wave sinks and a face rises; with that the reading is right at all 310 throws it can judge in the stored rides (189 more have no reading yet, and then nothing is refused by it).

### What each part is worth

One thing changed at a time, on Big 2 wave 6 and Medium 1 wave 4. The first forms (k3 to k6) threw the stick with the nose 28 to 15 below, without the lean let out; k7 to k9 press on the climb and throw late. "20 / 45" are the rides that came round to 20 and 45 below on loaded feet.

| the question | hands an arm | without | with | verdict |
|---|---|---|---|---|
| lean over the new side 50 instead of the stick's own (k3) | 28 | 10 / 5, quickest 87 deg/s | **10 / 9, 114 deg/s** | in |
| 60 instead of 50 (k5) | 28 | 11 / 9 | 5 / 2 | out |
| 42 instead of 50 (k5) | 28 | 11 / 9 | 13 / 6 | out |
| legs folded to Low; only to Crouch; left long (k5) | 28 | 11 / 9 | 7 / 5; 0 / 0 | Low |
| weight on the tail, 0.10 and 0.15 m (k5) | 28 | 11 / 9 | 11 / 5 and 8 / 4 | out |
| the feet don't roll the board ahead of the body, until 0, 8, 15, 25 degrees over (k6) | 28 | 11 / 9 | 9 / 7, 8 / 6, 6 / 3, 6 / 4 | out |
| the upper body's own turn planned by the balance (k3) | 28 | 10 / 5 | 8 / 5 | out |
| **the lean let out while R1 is held on the climb: to 25, 12, 0 degrees (k7)** | 36 | **3 / 1**, 21 down within 1 s | 7 / 4, **9 / 6 with 9 down**, 13 / 6 with 11 | **12 degrees, in** |
| the same, only from the nose 25 or 10 below on, or bit by bit (k8) | 40 | 9 / 5 (none); 14 / 10 (12 degrees at once) | 11 / 6, 10 / 6; 9 / 5 to 10 / 6 | at once |
| let out the quick way (k9) | 48 | 12 / 9 | 8 / 6 | out |

- **Speed at the throw** decides how quick it can be: the throws that came to 45 below went in with 7.2 m/s in the middle (6.0 to 8.1), the others with 6.1 (3.1 to 7.9). It is not a thing the button can give.
- **The hips' throw** (15 to 100 N m at the moment of the stick, k1 and k2) turns the nose quicker for a moment and throws the surfer: 0 to 1 of 14 to 45 below.
- The arms of k3 to k9 rode on working forms that are no longer in the code.

### Beside the clips

| | clips, snaps | the new button (25 bench rides that come to 45 below; low / middle / high) | best ride, running sea (`snap-fast`) |
|---|---|---|---|
| highest nose to 45 below | 0.21 to 0.30 s | 0.70 / 0.95 / 1.47 s | 0.52 s |
| the board's quickest turning | 430 to 570 deg/s | 107 / 166 / 267 deg/s | 200 to 380 deg/s in the best rides |
| nose at its highest, seen from the beach | 43 to 80 | 21 / 64 / 133 | 70 |

**So the Snap comes round now, and it is still about two to three times slower than in the clips.**

### What holds the board back

`spin.py` turns the board's own account of moments (`BoardBody.rollLedger`) onto its upright axis; `pass.py` follows the body as it passes upright. Middle values in N m, + helps the turn back:

Big 2 wave 6 and Medium 1 wave 4 (`plansk8.py`'s hands), 33 rides, the 16 whose nose came back by 45 degrees:

| after the highest nose | spin, deg/s | fins | rail | water carried along and waves made | the feet's load beside the middle | the feet's twist | sum | speed through the water, load |
|---|---|---|---|---|---|---|---|---|
| 0 to 0.1 s | 50 | +21 | +1 | -1 | -6 | +17 | +9 | 5.5 m/s, 1.01 |
| 0.1 to 0.2 s | 101 | +9 | 0 | +3 | -9 | **-21** | +1 | 5.0, 1.22 |
| 0.2 to 0.3 s | 60 | -9 | -1 | -3 | +18 | **-13** | -4 | 4.4, 1.20 |
| 0.3 to 0.5 s | 47 | -17 | -1 | -3 | +27 | +8 | +1 | 3.5, 1.00 |

(Each part is a middle of its own, so a row does not add up exactly. On the big wave alone the twist is -28 and -32.)

- **It is not the board's inertia.** It is 0.45 kg m2: 26 N m for 0.15 s would give 500 degrees a second.
- **It is not mainly the water** either, until the speed is gone: single parts reach 50 to 120 N m and cancel out.
- **The surfer's own feet turn the board against the turn.** The body passes upright at about 86 degrees a second and is then stopped 5 to 10 degrees over, in 36 of 62 rides, although 50 are asked. The board lies on its new side already and turns; the water pushes the feet under the body, as on a bicycle steered into the side it should fall to. The balance then twists the board back (55 to 79 N m asked) until the body is far enough over, which costs about 0.35 s.
- In the clips the tail slides: the board turns, the path does not, and no lean is needed for that. Our fins let go at 18 degrees of slip and the feet keep the board under it. Taking the fins away does not give that turn, though ("Push, flight and spin").

### Is it the fold that stands the board up at the wall?

No; it adds about a fifth. The hands of k5 with only the legs changed, folded to Low against left long, in the 11 pairs where the wall came 0.3 s before to 0.6 s after the throw (2 on the Big wave, 9 on the Medium one), middle of the differences hand by hand:

- The nose turns up 16 deg/s slower with long legs (all 11), of about 71 at the most.
- The highest load is no lower (+0.12 body weights; lower in 3 of 11), and 0.5 s after the throw the surfer is 1.3 km/h faster (10 of 11), of about 14 lost.
- No ride with long legs came round: 0 / 0 of 28 to 20 / 45 below, with the fold 11 / 9.
- The water pushes legs left long in to -0.19 m by itself.

So the speed lost at the wall is not the Snap's fold, and the fold stays as it is. (`foldpair.py`; an earlier form of the switch.)

### The feet not allowed to hold the board back (k10): out

The balance may not twist the board against the turn back once the body is past upright (a trial, not in the code). Big 1 wave 5 and Big 2 wave 6, 71 thrown pairs, without and with it: round to 20 / 45 below 20 / 11 and 20 / 12; highest nose to 45 below 0.03 s longer in pairs; down within 2 s 67 and 70. The turn gets no quicker, so it stays out.

### In the running sea, for the films

Big 2 wave 6, written as ride files for the film (form of `e115fe12a`), every moment within 0.06 s of the bench ride but the fall. Nose from above / seen from the beach; s after the stand.

| | stick over | highest nose | 20 below | 45 below | fall |
|---|---|---|---|---|---|
| `snap-fast` (Crouch, R1 at 15 below, stick 0.2 s later) | 3.67 | 4.33, 56 / 70 | 4.68 | 4.85, 0.52 s after the highest | 4.98 |
| `snap-steep` (Low, R1 at 15 below, 0.35 s) | 3.97 | 4.22, 41 / 28 | 4.78 | 4.98, 0.77 s | 5.47 |
| `snap-long` (Low, R1 at 40 below, 0.5 s) | 3.65 | 3.88, 9 / 6 | 4.45 | 4.82, 0.93 s | none to 8 s |
| today's button, the hand of `snap-steep` | 3.97 | 4.38, 108 / 106, still leaning 70 to the wave | never | never | 4.40 |
| today's button, the hand of `snap-long` | 3.43 | 4.20, -2 / 21 | 4.60 | 4.83 | 5.33 |

The board's own tilt is less than the beach sees: at its steepest 62 degrees over level in `snap-fast`, 49 in `snap-steep`, 18 in `snap-long`.

### What it was not good at in this first form (the next two parts go on from here)

- **It is still two to three times slower than the clips**, and most rides end within 2 s of the throw (126 of 141).
- **Medium 1 wave 4 brings nothing to 45 below.** The surfer has too little speed there.
- **The board still goes deep into the wall and stops.** Half of the speed is gone in 0.5 s; the tail goes 29 cm under in the middle, 78 on Big 2 wave 6. That is not the Snap's work, see the fold above and "The corner" below.
- With today's button in the joined version 4 rides of 134 show a lean that jumps by 770 to 4,750 deg/s. The cause is not known. With the new button there are none.

### Where it stands in the code

`SnapMove` (one small class, 14 tests), `AttachedRider.pressSnap`, `snapShown`, `acrossStep` and the lean's own lines, `WaterBalance.snapLean`; the address in `PhysicalMode.snapMoveSwitch`; undefined in online rooms. The drawn body is told of the Snap only once the turn is thrown.

## The hips back over the tail

Two blind readers of eight climbs in the clips saw the same thing: as the wall meets the board the front leg is long and the hips stand over the rear foot, then both legs fold. Our surfer stood in the middle of the board: hips 41 cm before the rear foot, and 61 % of the load on the front one in the 0.6 s after the throw. The wall slows the board by about half a g, and a body that stands in the middle has to press in front of itself against that, which holds the nose down.

The hips moved back by hand from 0.35 s before the face stands 10 degrees steep under the board (`plansq2.py`; 42 hands a wave, the hull with `wallGlide`), before anything was built:

| | Big 2 wave 6: round to 20 / 45 | highest to 45 | down within 1 / 2 s | quickest | front foot | Medium 2 wave 6 |
|---|---|---|---|---|---|---|
| as it was | 2 / 2 | 1.66 s | 8 / 21 | 104 deg/s | 61 % | 10 / 6, 1.03 s, down 7 / 17 |
| **0.18 m back** | **11 / 8** | 1.19 s | 5 / 24 | 144 deg/s | 46 % | **14 / 12**, 0.77 s, 10 / 30 |
| 0.315 m back (over the rear foot) | 5 / 3 | 0.63 s | 16 / 24 | 119 deg/s | 32 % | 7 / 5, 0.77 s, 8 / 19 |
| the player's right stick all the way back | 1 / 1 | 1.53 s | 7 / 23 | 112 deg/s | 60 % | 12 / 4, 0.83 s, 4 / 17 |

(The Medium row "as it was" rode on an earlier form of the hull.) Without the button nothing comes round on this hull: 0 / 0, with the hips back 2 / 0.

**The way over from a small lean.** The quick way over (`acrossStep`) acted only while the body leaned more than 20 degrees to the old side, a limit taken over from coming up out of a turn. The Snap lets the lean out on the climb, so 44 of 141 throws began under it on the old hull and 64 of 77 on the new one; the lean asked then went over at a quarter of the pace, and most of those surfers fell back to the old side. Of the 33 throws with the hips 0.18 m back the 11 that came round leaned 27 degrees in the middle at the throw, the 22 others 17. Without the limit alone: 4 / 2 instead of 2 / 2, 17 instead of 21 down within 2 s.

**Refuted:** the feet light (a third of the weight) while the body passes upright: 2 / 0, 27 of 33 down within 1 s.

**As it was built** (`plansq3.py`, `0187df80b`): from the button on the hips go 0.18 m back, as a spring without a swing (9 per second), and home when the button is let go; the quick way over from any lean; the first turn after the stand counts as the low one until the water has told the side; a new stand knows no side. The hull is the one with `wallGlide=on`. The four waves of the count, the same 42 hands on each, 168 a row:

| | thrown | round to 20 / 45 | highest to 45, low / middle / high | in 1 s or less | of the 45s up 0.5 / 1 s on | down within 1 / 2 s | quickest, of the 45s |
|---|---|---|---|---|---|---|---|
| today's game, today's button | 128 | 7 / 5 | 0.78 / 0.87 / 1.27 s | 4 | 1 / 0 | 96 / 122 | 106 deg/s |
| the new Snap before this (`cc6a999ef`), old hull | 141 | 45 / 25 | 0.70 / 0.95 / 1.47 s | 16 | 10 / 1 | 74 / 126 | 166 deg/s |
| hips not back, new hull | 135 | 24 / 8 | 0.97 / 1.89 / 3.05 s | 1 | 6 / 6 | 31 / 90 | 112 deg/s |
| 0.12 m | 140 | 55 / 34 | 0.85 / 1.17 / 2.40 s | 12 | 23 / 19 | 34 / 96 | 139 deg/s |
| **0.18 m, in the code** | 143 | **67 / 43** | 0.78 / 0.97 / 2.12 s | 25 | **28 / 22** | **45 / 104** | 144 deg/s |
| 0.24 m | 134 | 57 / 43 | 0.60 / 0.78 / 1.22 s | 36 | 19 / 15 | 62 / 113 | 167 deg/s |

| to 20 / 45 | Big 1 wave 5 | Big 2 wave 6 | Medium 1 wave 4 | Medium 2 wave 6 |
|---|---|---|---|---|
| `cc6a999ef`, old hull | 18 / 10 | 15 / 9 | 3 / 0 | 9 / 6 |
| 0.18 m, new hull | 21 / 15 | 14 / 7 | 15 / 8 | 17 / 13 |

- **What it brings:** more boards come round on three of the four waves, and more than half of those surfers are still up half a second later (28 of 43, before 10 of 25). Hand by hand to 45 below: 38 only with the new game and none only with today's; beside `cc6a999ef` 27 only new, 9 only old, 16 both.
- **What it does not bring:** speed of turning. The middle from the highest nose to 45 below is the same 0.97 s, one ride of 43 needs 0.65 s or less, and the clips' top turns take 0.27 / 0.40 / 0.65 s. The turns are flatter too: highest 25 above and 21 seen, before 35 and 44.
- **0.24 m** turns quicker, but the surfer is lost more often (113 instead of 104 down within 2 s, 9 fewer throws).

### Which limit holds the lean

The Snap asks for 50 degrees over the new side and the body is there only when the board has come round. The 52 rides (0.18 m) that come 20 below, second by second (`limits.py`):

| the body's way over | time there | pressure at the sole's edge | slipping | body goes over at | the way's own turning would balance |
|---|---|---|---|---|---|
| old side, more than 10 over | 0.22 s | 39 % of the time | none | 63 deg/s | 48 degrees |
| the last 10 to upright | 0.12 s | 46 % | none | 93 deg/s | 43 |
| the first 10 of the new side | 0.12 s | 14 % | none | 85 deg/s | 43 |
| 10 to 25 over | 0.25 s | 3 % | none | 56 deg/s | 30 |
| 25 to 40 over | 0.20 s | 3 % | none | 61 deg/s | 44 |

- **Until the body is upright the limit is the feet's width.** The pressure stands at the edge of the sole, 12 cm to one side, which is about 90 N m under one body weight.
- **Once over, no limit of the body is reached.** The feet have room, nothing slips, the ankles get what is asked. The way over the ground already curves as hard as 43 degrees of lean would balance, while the body leans 0 to 10: the turning itself holds the body up. The board comes round before the body is over.

## Push, flight and spin: what makes the turn quicker

The time map gives the clips' push under the feet round the highest nose (clips 52 to 54), in body weights: 1.75, 1.44, 0.80, 0.76, 0.46, 0.01, 0.00 from 0.3 s before it to 0.3 s after, and the hips rise at 3.0 m/s at their quickest. Their board comes round under a body that flies for a quarter of a second. Ours (the 143 throws of the count): 1.51, 1.13, 0.86, 0.93, 0.98, 0.99, 1.03 and 2.4 m/s. **Up to the highest nose we are near the clips now; after it our feet stay loaded.**

The 24 hands of the count whose stick goes over at a set time after the button, one thing changed at a time in the bench (`plansq6.py`, `plansq8.py` to `plansq10.py`; `timed.py`, `quick.py`). Big 2 wave 6 and Medium 2 wave 6 together, 48 throws a row:

| | to 20 / 45 | of them to 45 in 0.65 s or less | quickest, of the 45s | down within 1 / 2 s |
|---|---|---|---|---|
| **as in the code** | 22 / 15 | 0 | 150 deg/s | 14 / 36 |
| the stance held with the button, let go 0.25 s before the stick | 13 / 6 | 3 | 175 | 20 / 41 |
| the same, 0.15 s before | 18 / 13 | 4 | 148 | 19 / 36 |
| legs folded on the climb, pushing for 0.2 s from the stick on | 21 / 12 | 4 | 157 | 13 / 38 |
| the fold 0.14 s after the stick | 21 / 13 | 0 | 145 | 11 / 33 |
| the fold only once the body is upright | 21 / 8 | 1 | 125 | 12 / 40 |
| the same, so fast that the feet carry 0.35 of the weight until 30 over | 17 / 9 | 5 | 191 | 15 / 44 |
| the same with 0.15 of the weight | 16 / 7 | 2 | 170 | 21 / 42 |
| **folded with the stick, the feet at 0.15 of the weight from upright on** | 16 / 9 | **7** | 179 | 24 / 45 |
| the last with the push 0.15 s before the stick | 10 / 5 | 3 | 177 | 33 / 47 |

- **Light feet make the turn quick and lose the surfer more often.** They are the only thing that brings turns into the clips' range (0.65 s and less), and each of these arms has fewer turns and more falls within 2 s than the form in the code.
- **The two waves disagree.** On Big 2 the late fold brings more turns (13 / 7 and 12 / 7 beside 9 / 5), on Medium 2 far fewer (8 / 1 and 5 / 2 beside 13 / 10): there the feet carry 0.6 to 0.8 of the weight anyway, and with long legs the body does not get over (lean at the highest nose 8 on the old side, 0.3 s later 3 to 6 on the new one; as in the code 1 and 17).
- **Big 1 wave 5, a third wave, 24 hands:** as in the code 13 / 9, 1 of them within 0.65 s, 7 / 16 down; fold once upright 10 / 5, 2, 8 / 23; the same with the feet at 0.35 of the weight 9 / 7, **6 of the 7 within 0.65 s** (middle 0.57 s, best 0.40, quickest turning 198 deg/s in the middle), 12 / 24 down. So over the three waves, 72 throws: 35 / 24 with 1 quick one and 21 / 52 down against 26 / 16 with 11 quick ones and 27 / 68 down.

**How deep and how light the late fold must be** (`plansq10.py`, the same 48 throws; fold only once the body is upright):

| | to 20 / 45 | of them to 45 in 0.65 s or less | down within 1 / 2 s |
|---|---|---|---|
| the feet at 0.35 of the weight, legs at most 0.30 m shorter (Low's depth) | 21 / 12 | 2 | 13 / 37 |
| the same, 0.38 m | 18 / 10 | 3 | 15 / 43 |
| half the weight, 0.38 m | 22 / 12 | 3 | 15 / 39 |
| 0.35 of the weight, 0.38 m, with the spin below | 11 / 2 | 1 | 35 / 48 |

Big 2 alone would say yes (15 / 9 with Low's depth, 5 / 17 down, beside 9 / 5 and 9 / 18), Medium 2 says no (6 / 3 beside 13 / 10). Splitting the hands by the feet's load at the stick gives no rule either (`byload.py`). So the fold stays with the stick.

### Light feet: `?snapMove=light`, the form that goes into the test version

While the body leans between upright and 30 degrees over the new side, the legs fold just so fast that the feet carry 0.35 of the body's weight, down to 0.38 m below the riding stance at the most (`SNAP_LIGHT` in `snapMove.ts`). Everything else is `rhythm`.

- **Why 0.35:** the clips' feet carry 0.76 at the highest nose, 0.46 a tenth of a second later and nothing at two tenths, so 0.35 from upright to 30 degrees over is inside what they show, on the careful side.
- **Other forms** (`plansq11.py`, 48 throws on Big 2 / 6 and Medium 2 / 6, to 20 / 45 below): as in the code 21 / 17; half the weight and 0.30 m at the most 24 / 16; with the hips 0.24 m back 18 / 16, and 8 surfers of Medium 2 / 6 lost before the throw.
- **What it costs:** the turns come in two thirds of the time, there are no more of them, and on four waves 12 to 15 more of 168 surfers are down within a second of the throw, 18 to 19 more within two (against the two `rhythm` rows of the table).

168 hands on four waves (Big 1 / 5, Big 2 / 6, Medium 1 / 4, Medium 2 / 6; `quick.py` with `ALL=1`; the feet's load is the middle of all throws, in body weights):

| | thrown | to 20 / 45 | 45 within 0.50 / 0.65 / 0.80 / 1.0 s | highest to 45, middle | down within 1 / 2 s | feet at the highest, +0.1, +0.2, +0.3 s |
|---|---|---|---|---|---|---|
| today | 128 | 7 / 5 | 0 / 0 / 2 / 4 | 0.87 s | 96 / 122 | 0.97 1.00 0.95 0.86 |
| `rhythm`, two o'clock's form (0187df80b) | 143 | 67 / 43 | 0 / 1 / 7 / 25 | 0.97 | 45 / 104 | 0.93 0.97 0.99 1.03 |
| `rhythm`, one way back at a time | 139 | 60 / 41 | 0 / 0 / 5 / 30 | 0.93 | 42 / 103 | 0.94 0.88 0.83 0.85 |
| `light`, one way back at a time | 139 | 62 / 43 | 7 / 22 / 28 / 36 | 0.63 | 63 / 128 | 0.68 0.42 0.60 1.21 |
| `light`, hips by the legs from the button on (a461c3432) | 135 | 53 / 32 | 7 / 14 / 22 / 27 | 0.67 | 66 / 126 | 0.70 0.40 0.48 0.99 |
| **`light` as it goes in, hips by the legs at the throw (4a55567bc)** | 138 | **58 / 40** | 7 / **18** / 25 / 34 | **0.67** | **57 / 122** | 0.68 0.41 0.63 1.09 |
| the clips (52 to 54) | | | | 0.40 | | 0.76 0.46 0.01 0.00 |

The last two rows of ours were ridden with the joined code of the test version, whose rule for a stance let go by hand is newer than in the rows above (`stanceHand.ts`). Ridden with both rules on three waves, a461c3432 has the same turns to 20 below and 25 instead of 30 to 45, the five lost ones all out of Low with the legs still bent.

By wave, as it goes in: Big 1 / 5 35 thrown, 17 / 13, down 17 / 32; Big 2 / 6 35, 11 / 5, 19 / 33; Medium 1 / 4 36, 16 / 11, 10 / 31; Medium 2 / 6 32, 14 / 11, 11 / 26.

**As the beach sees it** (`nosepic.py`): the nose counts only while the beach sees at least 0.35 of its length, because an angle has no meaning while the board points at the beach. To 45 below: today 3 of 128 throws, two o'clock's form 5 of 143, `rhythm` with one way back 9 of 139, `light` with it 7 of 139, a461c3432 5 of 135, **as it goes in 8 of 138**. **So the light feet make the turn quicker, not commoner, and on the clips' own measure ours is still a rare thing.** The eight take 0.67 to 1.20 s; two of them start from 65 and 41 degrees up (Medium 1 / 4 `nose C -15/15`, Big 1 / 5 `nose L -15/0`), the other six from 14 to 23. A nose 45 degrees round on 24 degrees of water looks like 22 degrees from the beach.

**The hips go back only as far as the legs are long at the throw:** the whole 0.18 m over long legs, a third of it at Low's depth, read once as the stick goes over and held until the Snap is let go; before the throw always the whole way. The owner holds Low through, and with the hips the whole way back that surfer fell at once. Low held on, the stick at 40 / 25 / 15 below, seconds up after the stick (`held.py`, joined code):

| | Big 1 / 5 | Big 2 / 6 | Medium 1 / 4 | Medium 2 / 6 |
|---|---|---|---|---|
| without the button | 3.35, up, up | 2.85, up, up | up, up, 2.82 | up, up, 2.90 |
| the button with the stick, hips the whole way back | 0.70 0.58 1.18 | 0.40 0.35 0.77 | 0.82 1.35 1.18 | 0.78 1.38 1.27 |
| the hips by the legs from the button on (a461c3432) | 1.60 2.13 1.35 | 0.87 1.90 2.78 | 2.97 1.80 1.65 | 1.70 1.67 1.77 |
| **as it goes in** | 1.57 1.63 1.37 | 0.85 1.28 3.03 | 2.82 1.80 1.63 | 2.12 1.67 1.68 |
| today's game, with the button | 2.67 1.47 0.92 | up 1.42 1.18 | 1.82 2.03 0.47 | 1.45 0.70 0.45 |
| today's game, without | 2.20 1.90 1.42 | 2.35 up 1.47 | 1.72 2.27 0.70 | 1.67 2.28 0.75 |

- **It is still shorter than without the button** in all twelve. The first row, without the button, is the new game too.
- **Beside today's button** (`o1.py`, the last two rows; the today rides are the same as in the count to the last digit): the new one stands longer in 8 of 12 and shorter in 4, two of these at 40 below on both Big waves (2.67 to 1.57, up to 0.85). Down within a second: today 4, new 1. Today's button shortens the ride too, in 9 of 12.
- **Why the legs are read at the throw and not from the button on:** a461c3432 cost turns with the button first, 14 of 168 hands lost to 45 below and 3 won against the hips always the whole way back; over long legs, where nothing should change, 8 lost and 1 won of 91 throws, because the hips wait while the legs come up. Read at the throw: 7 lost and 4 won, over long legs 3 and 1.

**In the running sea, for the films** (`filmsteps.py`; the joined code, the form that goes in, the owner's address with `lipThrow=steep`; nose from above, in brackets as the beach sees it; s after the stand):

| | stick over | upright | highest nose | along the wave | 20 / 45 below | after it |
|---|---|---|---|---|---|---|
| `glide-now` (Big 2 / 6, the hand of `snap-fast`) | 3.67 | 4.00 | 3.95: 23 (12) | 4.22 | 5.05 / 5.50, 1.55 s after the highest | falls at 7.22 |
| `snap-light-big` (Big 2 / 6, Crouch, R1 at 40 below, stick 0.8 s later) | 3.87 | 4.05 | 4.15: 13 (14) | 4.28 | 4.40 / 4.57, **0.42 s** | up at the end, 8 s |
| `snap-light-medium` (Medium 2 / 6, the same, stick 0.5 s later) | 2.75 | 3.00 | 3.02: 14 (9) | 3.18 | 3.38 / 3.58, **0.57 s** | up at the end, 8 s |

Up to 45 below they are the bench's rides to within two steps; there the last two fall 1.2 and 3.6 s after it. Seen from the beach they are flat: level 0.40 to 0.52 s after the highest nose as seen, 20 below after 0.62 to 0.67 s, and then the board points at the beach.

**One way back at a time.** The press of the back foot, the turn's rule and the Snap each set the hips back; added up they stood 0.3 m and more behind and the surfer sat down. Now the furthest of the three counts.

**With Low held on the light feet do nothing:** the legs already stand 0.37 m deep. They could work a second time when the lean comes back under 30 degrees with the button still held; in 139 throws (`light`, one way back) that was not seen once: the legs are at their deepest by then, or the surfer is down.

**The spin.** At its highest the nose stands still and in the air no water turns it, so the board has to be given its spin while the feet still press: from the moment their load falls through 0.9 body weights with the body within 10 degrees of upright, up to the hips' strength (100 N m) and the feet's grip, for 0.12 or 0.2 s (`whirl`, `plansq9.py`). The same 48 throws:

| | to 20 / 45 | to 45 in 0.65 s or less | quickest, all | down within 1 / 2 s |
|---|---|---|---|---|
| without (as in the code) | 22 / 15 | 0 | 137 deg/s | 14 / 36 |
| 0.12 s | 16 / 4 | 0 | 156 | 25 / 41 |
| 0.12 s, and the balance not allowed to twist the board back for 0.25 s after | 15 / 4 | 1 | 158 | 30 / 46 |
| 0.2 s, the same | 17 / 5 | 2 | 174 | 35 / 45 |
| up to 180 N m where the grip holds it, the same | 13 / 3 | 1 | 164 | 32 / 45 |
| 0.12 s, the same, the fold only once upright | 19 / 6 | 3 | 159 | 27 / 46 |

- **It acts, and the water takes nearly all of it.** On a free board 100 N m for 0.12 s would give 1,500 degrees a second; ours turns 60 to 110 deg/s quicker for a fifth of a second (230 to 250 instead of 140 to 165), and the rest of the board's moments take the difference. It is not the fins: without them the spin brings no more (below). The hips use 25 to 30 of the 45 degrees they had stored.
- **The surfer pays with the lean:** of the hands that came round without it most don't with it.
- So a stronger twist is not the way, on either wave (Medium 2 alone: 13 / 10 without, 6 / 1 with 0.12 s).

**Would a sliding tail do it? No: the fins turn the board, they don't hold it** (`slide`, `plansq12.py`; the bench takes the fins' hold away for a while, Big 2 wave 6, 24 hands):

| | to 20 / 45 | to 45, middle (best) | turning in the first 0.15 s from the highest nose | down within 1 / 2 s |
|---|---|---|---|---|
| as in the code | 9 / 5 | 0.97 s (0.82) | 158 deg/s | 9 / 18 |
| fins at 0.3 of their hold for 0.6 s from the stick on | 9 / 8 | 0.80 (0.58) | 93 | 10 / 19 |
| none for 0.6 s from the stick on | 3 / 0 | - | 93 | 10 / 23 |
| none for 0.5 s from upright on | 7 / 3 | 1.15 (1.07) | 86 | 12 / 22 |
| none, with the spin | 2 / 0 | - | 128 | 13 / 22 |
| none, with light feet | 4 / 1 | 0.83 | 126 | 11 / 23 |

Behind the turning path the fins swing the tail round like a weathervane; without them the nose stays up longer (highest nose 52 instead of 43) and comes round later. So the turn at the top is quicker only where the path turns quicker: the lean over the new side sooner, and less speed along the board.

## The corner: the steep wall, and the same crest beside it

The clips turn on a steep wall. Ours stands only at the reef's corner (Big 2 wave 6: 45 degrees or more from 8.75 to 11 s after the stand, about 2.2 m high, running along the crest at about 7 m/s), and no ride from the paddle has got there with speed. So surfers are set down there.

**Set down wrongly first:** the nose 45 to 75 up the wave at 6 to 9 m/s. All 144 fell within 0.4 s, on both hulls. Nobody arrives like that.

**A true arrival** (`plansarrive.py`): with the wave toward the beach, 2 / 3.5 / 5 m/s slower than its crest, 5 or 7 m/s along it, at the foot where the face stands 7 degrees, the nose along the way through the water (15 to 55 below), upright or leaning 15 into the low turn, legs at Low's depth. Eight hands: the low turn held; let go at 35, 25, 15 or 0 below and the stick thrown as the nose comes to 10 below, 0, 15 or 30 up, with the button and without. New hull, 9.0 s after the stand, at the wall and on the same crest 37 m further along, 96 rides each (`ar.py`):

| | up 1 / 2 / 3 s after the set-down | thrown | slope under the board at the stick / at the highest nose | to 20 / 45 | load at -0.3, 0, +0.1, +0.2, +0.3 s from the highest nose | quickest rise | quickest turning |
|---|---|---|---|---|---|---|---|
| beside the wall, 27 degrees | 83 / 16 / 5 | 71 | 25 / 24 | 1 / 1 | 1.60 0.41 0.05 0.00 0.00 | 3.5 m/s | 61 deg/s |
| at the wall | 32 / 2 / 2 | 1 | 38 / 47 | 0 / 0 | | | |
| clips 52 to 54 | | | | | 1.75 0.76 0.46 0.01 0.00 | 3.0 m/s | 430 to 570 deg/s |

- **At the wall this gives no answer.** Its steep part is only 3.3 m deep (8.5 m beside it), so it comes up under the tail of a board that still points to the beach; 64 of the 64 surfers who came 3.5 or 5 m/s slower than the crest fell within half a second, on 5 to 15 degrees of slope.
- **Beside it the flight is there, and the board still does not come round.** A surfer who comes with the wave's own pace has the clips' load and more rise than they have, on 27 degrees of slope. The board turns at 61 degrees a second and the surfer falls. So rise and flight alone are not what is missing.
- **Met from the open face, where the wall comes up under the surfer** (`plansarrive2.py`): the same surfers set down 9 to 18 m along from the wall, 16 a place. Thrown 6 / 12 / 12 / 12 at along 63 / 66 / 69 / 72 m, on 31 / 26 / 23 / 21 degrees at the stick and 39 / 29 / 25 / 24 at the highest nose: **0 of 42 come round.** Load -0.3 s 1.65, at the highest 0.3 to 0.7, after it 0.0 to 0.2; rise 3.1 to 3.5 m/s; 30 of the 42 are down within a second of the stick. On the open face the spin, the late fold and light feet change nothing there (1 / 0, 0 / 0, 0 / 0 of 11 each): the feet are empty already.
- **Thrown earlier, before the wave lifts the surfer off** (`plansarrive3.py`: the low turn let go at 50 to 35 below, the stick at 30 to 15 below, nose still down the wave): beside the wall 0 / 0 of 15, on 20 degrees at the stick, and the nose still goes to 33 above with empty feet (load 0.00 at +0.1 s, rise 2.8 m/s). On the open face, 15 degrees at the stick and 24 at the highest nose, 3 / 1 of 16 (0.85 s), 7 down within two seconds; with the spin 1 / 1 (0.37 s), 15 of 16 down; with the late fold 0 / 0.
- **So: does the same board with the same hands come round quicker where the wall stands steep? Not that we could see.** By the slope under the board at the highest nose, the Snap as in the code: 29 to 47 degrees 0 of 18 throws to 20 below (0 of 27 with the spin and the late fold); less than 29 degrees 4 of 127, 2 of them to 45. Surfers set down like this hardly come round anywhere (paddled rides: 43 of 168 to 45), so this says there is no big gain, not that the steep wall is worse. What it does show: the steep water gives the lift and the flight of the clips, and a board that flies with its nose still up has nothing left to turn it. The turn has to be under way before the feet go light. 55 degrees under the board was never reached: 47 at the most.

## The joined version: `turnForce=on` with `comeUp=across`

Eight waves, the same hands in both games.

**Set 1, the guide's rhythm out of the first low turn** (288 pairs, before the cure below; today and joined):

| | throws, each game | down within 2 s of the throw | round to 20 / 45 below |
|---|---|---|---|
| stance let go, pressed again 0.4 s after the stick | 90 | 71 and 80 | 9 / 4 and 9 / 3 |
| stance let go, not pressed again | 90 | 73 and 81 | 7 / 2 and 8 / 0 |
| stance kept | 90 | 67 and **61** | 13 / 9 and 11 / 9 |

**Set 2, 384 ordinary changes of side** (before the cure): fell in the first low turn 20 today, 20 with `across` alone, 42 joined; those and the ones down within 2 s of the throw together 120, 110, 135. The extra falls come from the turning rule, nearly all with the full stick; at three quarters of the stick the joined version is better in Crouch and Low. **Set 3, no stick:** 24 of 24 rides the same to the last digit.

**The stance let go before the throw** was where the joined version lost most: it leaned 45 to 49 degrees at the throw where today leans 34, because the asked lean stayed deep while the legs came up. The turn builder's cure (`ec3cc4f68`) lets the lean out with the legs. The same hands, stance let go at 65 and 55 below, stick 0.45 to 0.75 s later:

| 200 hands | lost before the throw | thrown | down within 2 s | to 20 / 45 |
|---|---|---|---|---|
| today | 40 | 160 | 50 | 40 / 9 |
| joined, before the cure | 25 | 175 | 128 | 6 / 1 |
| joined, after the cure | 17 | 183 | 80 | 18 / 10 |

So this way of turning is still worse with the joined version than today; **the button first is the way to throw it.**

## In the running sea

The same hand rides differently there, because the surfer pushes the water: the stand comes a step later (12.37 for 12.35 s after the paddle begins) and 5 cm higher, and four hands of trunk G fall in the first turn at 1.57 s, where the recorded sea lets them ride to the wall. **A hand for a film must be found in the running sea.**

**What 150 branches on Big 2, wave 6, showed** (today's game): 16 of 36 first turns fall at 1.3 to 1.8 s, all with R2 (full stick, or three quarters put out at the wrong moment); L2 stood in all 12. All 48 second low turns begun 5.3 to 6.8 s after the stand fall by 7.8 s: the board has only 2 to 6 m/s left. The wall stands 9 to 10 s after the stand, so none reached it. Of 30 throws with the nose along the wave or higher 29 fall within 0.75 s, still leaning 33 to 70 degrees to the wave. Three came round, on the lower half of a 3.3 m wave:

| | nose at the throw | upright | highest nose: after, above, seen, on the face | then along the wave | 20 up to 20 below | 45 below | speed, throw to end | fell after the throw |
|---|---|---|---|---|---|---|---|---|
| R2, 3/4 stick, stick alone | -11 | 0.50 s | 0.52 s, 25, 31, 0.20 | 0.27 s | 0.28 s | 0.72 s | 8.7 to 2.3 m/s | 1.5 s |
| L2, full stick, Snap | -12 | 0.53 | 0.52, 29, 27, 0.10 | 0.33 | 0.38 | not reached | 8.2 to 1.5 | 1.2 |
| second low turn with R2 at 3.8 s, let go 0.25 s before | 3 | 0.42 | 0.40, 32, 43, 0.25 | 0.35 | 0.37 | 0.67 | 6.8 to 1.2 | 1.5 |

Seen from the beach the nose stays 20 to 37 degrees up while the board swings round: the board stands steep in the water and stalls. The clips' boards come down with the nose. The same two first hands with stick and Snap swapped did not come round.

`live.ts` does that without paddling anew each time: at the step where the hands part, the sea is written out whole (`exportState`) and read into a new surf zone, and the surfer is copied object by object (`forkOf`, the sea shared). Checked with one ride of 1.4 s: cut at 0.5 s and uncut, both end at the same place to six digits. A new surf zone costs 50 s and the sea and the surfer together 10 ms, so `REUSE=1` keeps one for every depth of branches; a new and a reused one end at the same place to six digits (one ride of 1.4 s).

## The found turns on today's board, and a rule from a press and a throw (30 December, from 06:00 UTC)

Bench only. The question: the search of 26 and 27 December (`wall-turn/`) found surfers of ours who come round at the top; what do they do that the Snap's rule doesn't, and can a rule do it from a player's press and throw?

### The three found rides on the mended board

`G2-all`, `N-a2`, `N-a3` (Big 2 wave 6, entry G, their own kept water), ridden with December's code and address, with today's code and December's address, and with the test version (`wallGlide=on`, form 3b, `turnForce`, `comeUp=across`). The kept surfer of December gets the fields and switches that came since (`tools/wall/renew.ts`); with December's address today's code repeats the old rides to the digit. Highest nose as the beach sees it, at which share of the wall, 45 below after:

| Ride | Old hull | Mended hull (`wallGlide=on`) | Mended, with `railWet=on` |
| --- | --- | --- | --- |
| `G2-all` | 61 at 0.46, 0.32 s | 30 at 0.27, 0.28 s | 37 at 0.39, 0.30 s |
| `N-a2` | 55 at 0.65, never | 34 at 0.53, 0.27 s | 41 at 0.66, 0.27 s |
| `N-a3` | 56 at 0.74, 0.35 s | 46 at 0.89, never (over the crest) | 59 at 0.90, never |

- Only `wallGlide` changes these rides; the Snap, `turnForce` and `comeUp=across` don't (the body is held by the plan). All of them fall soon after the highest nose (0.15 to 0.77 s on the old hull, 0.37 to 0.62 s on the mended one).
- On the mended board the turn back is as quick as the clips' (0.38 to 0.50 s there), the climb is lower (30 to 46 instead of 55 to 61). The numbers were tuned tick by tick on the old hull. `railWet=on` gives some of the height back.

### Which parts of the movement the turn needs

One part at a time left to the balance (highest nose at the share of the wall, 45 below after):

| Left to the balance | G2-all, old / mended hull | N-a2, old / mended | N-a3, old / mended |
| --- | --- | --- | --- |
| nothing (the whole movement) | 61 at 0.46, 0.32 s / 30 at 0.27, 0.28 s | 55 at 0.65, never / 34 at 0.53, 0.27 s | 56 at 0.74, 0.35 s / 46 at 0.89, never |
| shoulders | 14 at 1.03, never / 6 at 0.27, never | no top / no top | 2 at 0.9, 0.88 s / 20 at 1.15, never |
| upper body to the side | 27 at 0.79, never / 29 at 0.79, never | 56 at 0.64, 0.38 s / 34 at 0.57, never | 22 at 0.54, never / 15 at 0.53, never |
| legs | no top / no top | 44 at 0.64, never / 32 at 0.51, never | 47 at 0.9, never / 20 at 0.68, never |
| feet across | no top / 81 at 0.84, never | no top / no top | no top / no top |
| twist | 75 at 0.52, never / 35 at 0.3, 0.28 s | 46 at 0.75, never / 30 at 0.62, never | 79 at 0.79, never / 61 at 0.8, never |
| weight along | 43 at 0.36, never / 22 at 0.2, 0.3 s | 49 at 0.61, never / 31 at 0.56, never | 52 at 0.76, never / 38 at 0.71, never |
| hip | 60 at 0.45, 0.33 s / 25 at 0.22, 0.3 s | 42 at 0.55, 0.27 s / 25 at 0.45, 0.27 s | 49 at 0.74, 0.32 s / 36 at 0.76, never |
| the three readings | 47 at 0.45, 0.6 s / 28 at 0.36, never | 55 at 0.62, never / 32 at 0.51, 0.28 s | 50 at 0.96, never / 33 at 0.88, never |
| everything from the highest nose on | 61 at 0.46, 0.32 s / 30 at 0.27, 0.38 s | 55 at 0.65, never / 34 at 0.53, 0.45 s | 56 at 0.74, 0.38 s / 45 at 0.82, never |

- **Shoulders, lean and legs** carry the turn on both boards. The wind-up before the throw makes the climb: with the shoulders at 0 from 0.9 to 0.3 s before the top the nose comes to 11 and 10 degrees (old hull).
- **The twist and the weight along the board** were what brought the nose back on the old hull. On the mended one `G2-all` turns without either; `N-a2` still needs both.
- **The last 0.3 s, old hull:** the hip at 0, the weight along at 0 and the feet at their mean cost nothing; legs, shoulders or twist at their mean make `G2-all` slower (0.53 to 0.57 s); all seven at their mean, no turn.

**What turns the board** (`budget.ts`, deg/s on the board in 0.05-s steps): the fins, on both boards (up to 295 a step on the old hull, 273 on the mended one). The old hull helped with up to 118, the mended one gives -15 to +24 up to the highest nose. The hips hold the nose up until about the top (90 to 99 N m) and then stop.

### What our rule lacks

- **The readings of a body on a steep board** (`readsBody`, `readsRoll`, `swingsOnBoard`) bring nothing by themselves: from the button on, 45 below as the beach sees it in 0 of 531 and 0 of 516 throws from the climbs (16 starts), 0 of 692 and 0 of 690 from the upright starts (72 starts).
- **A law of ours pulls the body back up.** The Snap's lean is told from upright and capped by the speed squared over g times 2.2 m: as the board slows on the wall the ask falls (49 to 30 degrees) while the wall gets steeper (35 to 59).
- **The lean has to be there before the wall is.** In the found rides body and deck lean toward the beach half a second before the top (12 to 30 and 15 to 37 degrees), then roll over with the wall, within about 10 degrees of it. In the rides of our rule that were looked at step by step the wall meets an upright body: the deck stays flat while the water goes to 60 degrees, the body tips into the wave, the balance is gone at 2 to 2.5 body weights. The feet's push points along the water's normal; a body that stands plumb when it comes is pushed over.

### The found turns beside the Snap, over time

Seconds from the moment the water under the board first stands at 10 degrees. Each cell: the wall under the board / the body's lean / the deck's roll / load / the nose as the beach sees it; lean and roll + toward the beach. The found turns on the mended board and their own kept water; the Snap (form 3b, plain keys) from three arrivals on the Canyon's own water (`big2-w5`, hull builder's list, repeated here to 0.0 cm).

| Ride | -0.4 s | -0.2 s | +0 s | +0.1 s | +0.2 s | +0.3 s | +0.4 s | +0.5 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `G2-all` | - | -0 / 22 / 22 / 1.3 / 6 | 11 / 23 / 18 / 2.1 / 13 | 29 / 39 / 39 / 2.3 / 24 | 42 / 42 / 49 / 1.4 / 30 | 48 / 35 / 45 / 1.1 / 15 | 46 / 12 / 24 / 0.3 / -17 | 41 / 44 / 25 / 0.0 / -82 |
| `N-a2` | - | -0 / 14 / 20 / 1.5 / 7 | 11 / 11 / 13 / 1.6 / 8 | 25 / 24 / 28 / 1.6 / 12 | 44 / 45 / 49 / 1.7 / 24 | 60 / 56 / 65 / 1.6 / 34 | 64 / 55 / 68 / 1.4 / 20 | 64 / 40 / 53 / 0.4 / -18 |
| `N-a3` | - | - | 11 / 6 / 8 / 1.7 / 7 | 27 / 21 / 26 / 1.5 / 12 | 44 / 44 / 48 / 1.7 / 22 | 64 / 75 / 78 / 1.2 / 38 | 58 / 102 / 103 / 0.0 / 46 | 51 / 117 / 106 / 0.0 / 37 |
| Snap, `big2-w5-e`, throw +0.05 s | 1 / -30 / -29 / 1.3 / 6 | 1 / -14 / -11 / 1.0 / 7 | 11 / -6 / 2 / 2.1 / 11 | 22 / -8 / -1 / 2.2 / 17 | 34 / -14 / -15 / 2.3 / 27 | 50 / -28 / -34 / nan / 38 | - | - |
| Snap, `big2-w5-b`, throw +0.3 s | 12 / -5 / -2 / 1.0 / -0 | 16 / -4 / -2 / 1.0 / -3 | 23 / -1 / 3 / 1.4 / -1 | 28 / 1 / 7 / 1.8 / 5 | 33 / 2 / 9 / 1.8 / 12 | 39 / 1 / 9 / 1.7 / 18 | 48 / -2 / 2 / 1.3 / 24 | 33 / -9 / -8 / 0.5 / 27 |
| Snap, `big2-w5-g`, throw +0.05 s | 1 / -5 / -1 / 0.9 / 7 | 1 / -4 / -3 / 1.3 / 8 | 11 / -4 / -2 / 1.8 / 12 | 21 / -6 / -9 / 1.5 / 16 | 34 / -9 / -14 / 1.4 / 20 | 49 / -15 / -13 / 1.2 / 28 | - | - |

The found turns lie with the wall, within about 10 degrees, all the way up, and have 14 to 23 degrees of that lean 0.2 s before the wall is there. The Snap's body stands at -30 to 0 when the wall comes and stays there while the water goes to 50 degrees.

**A plain hand arrives leaning the wrong way.** It leaves its second low turn 0.7 to 1.5 s before the arrival with the body 45 degrees into the wave; let go, the body swings back at about 110 deg/s, and the balance brakes that swing at upright.

### The entry was the key: the first turns on the Canyon's own water

**How a turn is counted since 07:47 UTC** (`tools/topread.ts`). In both views: the beach sees the nose 30 or more up (at least 0.35 of its length showing), then 45 below within 0.65 s, while from above it is at least 10 below the crest's line, with the crest still behind the board and 15 degrees of wall under it all the way. From the highest nose until it is level again the feet carry at least 0.35 body weights and the board runs at least 2 m/s; after that any load. The clips' own surfers carry nothing there either (clips 52 to 54, s from the highest nose: -0.2 1.44, -0.1 0.80, 0 0.76, +0.1 0.46, +0.2 0.01, +0.3 0.00, +0.4 0.60). A board that leaves over the back is counted as such, not as a turn: two rides of 07:24 looked like "20 below" from the beach alone and were that.

**The starts.** December's movements began at 8.5 m/s, nose 23 below the crest's line, upright. The first fourteen arrivals by plain keys on the Canyon have 5.8 to 8.2 m/s and mostly lean 45 degrees into the wave 0.9 s before the wall: no turn in 534 rides (read in both views by the coordinator). Four starts by plain keys are like December's (`climb5-a`, `-b`, `-c` on Big 2 wave 5, `climb1-d` on Big 1 wave 1; 8.0 to 8.7 m/s, 21 to 25 below, upright).

**December's movements from those starts**, as they are, numbers over time, nothing pressed; set so that their wall comes when the start's does, and 0.2 to 0.6 s shifted. Bench, mended hull, the Canyon's recorded water, 4 starts x 7 timings in steps of 0.1 s and 2 starts x 9 in steps of 0.05 s for each movement (126 different rides; over the back 13):

| Ride | Highest nose seen, share of the wall | Load, speed there | Level, 20, 45 below after | Falls after |
| --- | --- | --- | --- | --- |
| `climb1-d`, `N-a2`, 0.30 s later | 43 at 0.82 | 1.84, 5.1 m/s | 0.18, 0.25, 0.32 s | 0.42 s |
| `climb1-d`, `G2-all`, 0.50 s later | 46 at 0.81 | 0.98, 3.7 m/s | 0.17, 0.22, 0.27 s | 0.47 s |

(clips: 45 below after 0.38 to 0.50 s.) One timing each: the neighbours 0.05 s away don't come round. So the turn is there on the Canyon with today's board and body; as numbers over time it is a find, not a door for a player.

**Both do the same thing at the same moment, counted from the wall** (0 = the water under the board first at 10 degrees):

- from -0.45 s the shoulders wind up the wave and stand at the hips' stop (52 degrees) by -0.2 s, until the water stands at about 20 degrees;
- meanwhile the body tips 17 to 20 degrees INTO the wave (-0.25 s) and swings from there to the beach side: 0 at the wall's foot, 16 at 30 degrees of wall, 28 at 42, 46 at 59, 56 at 65; the deck rolls with the water, within 5 degrees;
- the shoulders are thrown over when the water stands at 20 to 26 degrees (+0.12 s), 300 deg/s; the nose climbs while they come round and turns back when they reach the other stop (44 to 53 degrees, +0.35 s);
- the legs stay nearly long (0 to 0.2 m), the weight 0.3 to 0.5 m behind the board's middle.

**The rule from a press and a throw** is being searched on these four starts (`tools/seek2.py`); its count follows here.

## The Snap from a straight line: `?snapLine=free|throw` (31 December)

The owner, after playing: the Snap doesn't answer when the surfer rides in a straight line. All of this is on four recorded waves (Big 1 / 5, Big 2 / 6, Medium 1 / 4, Medium 2 / 6): the button beside the same hand without it, the full stick to both sides. "Up" is up so long after the press, the nose is counted toward the stick, degrees in the middle.

**The fault.** Straight to the beach today's button never throws: the rule asks which side is up the wave, and there is none. So the button only did its other half: it held the lean at 12 degrees (`SNAP_MOVE.climb`), which is meant for the climb out of a low turn. After a first turn it is the same or worse: the rule then takes the first turn's side for the wave's, throws to the other side and holds the lean on this one, wherever the surfer points by now. The first form of the switch asked for "no side known", and so changed nothing after a turn: today's ride to the last digit in 102 of 102 presses.

**In the clips** a surfer on a straight run turns back by 90 degrees in 0.30 to 0.65 s (clips 9, 18, 30, 40, 51; over ten turns of nine clips 0.50 s in the middle). None of them shows a Snap from straight to the beach.

### The rule

**Straight is what the surfer is doing now**, whatever turns came before: at the press the nose points to the beach, within 30 degrees, and the body leans less than 10. The way to the beach is felt from the slope of the water under the board, which the Snap already reads for its sides (no further reading of the water), smoothed over half a second, and kept on the level water in front of the wave. It holds until the button is let go. The button then takes no lean from the stick, and with

- `throw` the stick throws to its own side, **if the surfer was fit for it when the stick last lay at rest**: the balance bar out of the red (0.3), the legs bent as in Crouch or deeper, and fast enough to come up again from the throw's 50 degrees of lean by the turning rule's own circle of 4.5 m (`TurnForce.comesUp`). During the throw the lean asked is never deeper than that number allows. **For any other surfer the button does nothing: the turn is the stick's own.**
- `free` nothing is thrown, but the hips go back with the button, at any speed.

The three are read at rest and not at the press because the bar falls from 0.5 to 0.2 within a fifth of a second as the stick goes over: a button that comes a moment after the stick would be refused to a healthy surfer.

**The least speed is 7.3 m/s through the water on a steady board, 26 km/h.** The rule looks half a second ahead, so a board that is slowing needs more: the slowest throw of all these rides showed 28 km/h, and from 7.5 m/s on every press in Low or Crouch threw but the four with a red bar. The code reads the speed through the water, the screen shows the speed over the ground: between 6 and 9 m/s the two are within half a metre a second of each other, at 10 and more the screen shows about 3 km/h less.

### What it does

`throw` beside today's button and the stick alone, the same hands in every column. Nose after 0.5 / 1 / 1.5 s; up after 2 and 3 s, and 5 s where the recorded sea lasts that long; fewer rides count where the sea ends first.

| | held | today | stick alone | `throw` | threw |
|---|---|---|---|---|---|
| **after the stand, Low** (24) | 1.1 s | 1 / 8 / 13; 24, 24, 12 | 0 / 30 / 62; 24, 24, 0 | 5 / 34 / 59; 23, 23, 0 | 24 |
| the same (16) | 0.6 s | not ridden | 1 / 27 / 26; 16, 16, 6 | 7 / 29 / 29; 16, 16, 7 | 16 |
| **from the paddle in Low**, stick and button in one movement (24) | 1.1 s | 0 / 6 / 11; 24, 24, 18 | 1 / 22 / 53; 24, 24, 9 | 4 / 29 / 55; **21**, 20, 6 | 22 |
| the same (24) | 0.6 s | not ridden | 1 / 23 / 29; 24, 24, 16 | 4 / 29 / 30; 23, 23, 16 of 23 | 22 |
| **after the stand, Crouch** (8) | 0.6 s | 0 / 9 / 6; 8, 6, 5 | -1 / 31 / 38; 8, 8, 2 | 9 / 43 / 27; 8, 7, 3 | 8 |
| **after the stand, Mid** (24) | 1.1 s | 1 / 5 / 11; 24, 24, 18 | -2 / 16 / 41; 24, 24, 12 of 21 | the stick alone's rides, but 2 | none |
| **straight again after a turn, Low** (34) | 1.1 s | 2 / 46 / 43; 13, 8 of 33 | 0 / 35 / 76; 18, 1 of 33 | the stick alone's rides | none |
| the same | 0.6 s | 2 / 42 / 42; 14, 12 of 33 | 0 / 39 / 52; 26, 17 of 32 | the same | none |
| **after a turn, Crouch** (36) | 1.1 s | 3 / 30 / 22; 10, 7 of 35 | 0 / 23 / 35; 24, 16 of 32 | the same | none |
| the same | 0.6 s | 3 / 31 / 41; 14, 9 of 35 | 0 / 22 / 32; 26, 20 of 32 | the same | none |
| **after a turn, Mid** (32) | 1.1 s | 1 / 31 / 30; 13, 7 of 27 | -6 / 30 / 56; 25, 6 of 28 | the same | none |
| the same | 0.6 s | 1 / 27 / 29; 13, 7 of 28 | -6 / 34 / 41; 25, 15 of 23 | the same | none |

- **Right after the stand the button no longer holds the turn back:** from Low 34 degrees after 1 s, today 8. Most of that is the stick set free. The throw itself adds 3 to 10 degrees in the first half second and 2 to 12 after one.
- **On Big it adds nothing in the owner's rhythm:** 17 degrees after 1 s with the throw and with the stick alone, and held 1.1 s 3 of 12 are down within 2 s that stand with the stick alone. On Medium 33 degrees, alone 27, 12 of 12 up.
- **The turn that is freed is paid for later.** Of the held ones from Low 0 of 24 are up after 5 s, with the throw or with the stick alone, 12 with today's button, which hardly turns. Let go after 0.6 s about as many stand as with the stick alone.
- **Straight again after a turn nobody of the 102 is fast enough** (3.7 to 7.2 m/s at the press): the ride is the stick alone's, pair by pair. That is more surfers up than with today's button (67 of 102 after 2 s, today 36; let go after 0.6 s 77 and 41), but no throw.
- **From Mid nothing is thrown.** Two of the 24, with the button 0.2 s before the stick on one Big wave, lean 10.2 degrees at the press: not straight, so today's Snap.

**Chosen for speed**, the fastest surfers there were straight again after a turn (94 pairs, 128 of the 264 presses in Low and Crouch threw):

| | today, up after 2 s | stick alone | `throw` |
|---|---|---|---|
| Low, held 1.1 s | 25 of 34 | 30 | 30; nose after 1 s 38, alone 35 |
| Low, let go 0.6 s | 28 | 32 | 32; 39 and 37 |
| **Crouch, held 1.1 s** | 18 of 32 | 30 | **22**; 30 and 29, but 10 and -1 after 0.5 s |
| **Crouch, let go 0.6 s** | 21 | 30 | **21**; 32 and 32 |
| Mid | 13 of 28 | 26 | 26, nothing thrown |

**From Crouch the throw after a turn costs 8 to 9 of the 16 it is thrown in**; from Low it costs none.

**How often a surfer is that fast** (seventeen usual hands, 442 rides; the share of the time at 7.5 m/s or more, by the second after the stand):

| | 1st | 2nd | 3rd | 4th | 5th | 6th | 7th | 8th |
|---|---|---|---|---|---|---|---|---|
| Big | 76 % | 87 | 88 | 61 | 32 | 8 | 8 | 15 |
| Medium | 60 % | 73 | 35 | 3 | 0 | 0 | 5 | 12 |

So on Medium the throw is there in the first three seconds, and after a turn hardly ever.

### Why the slow ones are not thrown

- **Thrown at any speed, 99 of the 102 after a turn are down within 2 s**, all but one to the inside of the turn, the body 57 to 67 degrees over: at 4 to 6 m/s no circle holds such a lean.
- The lean limited to what the board's tightest circle holds (3.2 m) saved nobody. Limited to what the surfer comes up from (4.5 m) it helped Low and not the others: up after 2 s, let go after 0.6 s, Low 15 of 34, Crouch 7 of 36, Mid 2 of 32; the stick alone 26, 26, 25. Right after the stand the same limit loses no ride and keeps the turn within 4 degrees after 1 s. Hence the limit stays and the speed is asked.
- **Between 6 m/s and the gate** the limited throw against the stick alone, the same hands, up after 2 s: held 1.1 s Low 8 and 10 of 10, Crouch 3 and 12 of 12; let go after 0.6 s Low 9 and 10, Crouch 7 and 12. After 3 s, let go early: Low 2 and 8 of 10, Crouch 1 and 10 of 10.
- **`free` is not the stick alone after a turn.** Held 1.1 s it has 2 of 34 up after 2 s in Low (stick alone 18), 10 of 36 in Crouch (24), 9 of 32 in Mid (25): the hips go back with the button, the feet press 17 cm further back and the board brakes, 3.8 m/s after 1 s in Low instead of 5.0. That is why an unfit surfer's button does nothing.

### From Mid: the legs first, then the throw (closed)

The light Snap folds long legs by 0.47 m during the throw and Low's by 0.1. On the bench only (`legsFirst`, `heavy` in `wall-glide/tools/settings.ts`, with `anyone`), 48 hands from Mid, with the limit on the lean. The line was half of them up after 2 s and 35 degrees after 1.5 s.

| from Mid | nose after 0.5 / 1 / 1.5 s | up after 2 s | after 5 s |
|---|---|---|---|
| the throw as it is, 0.6 s | 5 / 62 / 33 | 11 | 1 |
| the legs 0.15 s ahead, 0.6 s | -1 / 47 / 33 | 29 | 10 |
| the same, held 0.8 s | -1 / 53 / 42 | 22 | 8 |
| the legs 0.1 m down first (no limit yet) | -2 / 26 / 18 | 41 | 19 |
| full feet, no light moment, 0.8 s | 3 / 26 / 20 | 45 | 30 of 45 |
| full feet, 1.1 s | 3 / 22 / 37 | 45 | 27 |

- **None meets the line let go after 0.6 s:** the legs 0.15 s ahead miss the turn by 2 degrees. Full feet held 1.1 s reach both numbers, but with the full stick, held as long, the stick alone turns as far (41 and 37 degrees after 1.5 s) with everybody up. So from Mid the button does nothing, and the player bends the legs first.
- **It is the fold that brings the surfers from Mid down:** without it 45 of 48 stand instead of 11.
- From Crouch (48 hands) the throw as it is stands well right after the stand, 45 of 48 up with 36 degrees after 1 s; the forms above add 3 or 4 rides and no turn. Hence Crouch's depth is the line.

### When to let go

Right after the stand, let go together so long after the press (first form, without the limit on the lean; nose after 1 s / furthest within 2 s; up after 2 s and 5 s):

| let go after | from Low, 48 | from the paddle in Low, 44 with the bar out of the red |
|---|---|---|
| 0.4 s | 19 / 21; 48, 22 | 21 / 21; 44, 34 |
| **0.6 s** | **28 / 40; 48, 20** | **29 / 35; 42, 31 of 42** |
| 0.9 s | 28 / 59; 46, 6 | 31 / 52; 41, 20 of 40 |
| held 1.1 s | 26 / 75; 46, 0 | 29 / 63; 38, 12 |
| stick alone, 0.6 s | 23 / 29; 16, 7 of 16 | 22 / 28; 48, 33 of 48 |

### A short tap: the throw is one whole move

All the rides above hold the button. Tapped, with the stick held on, the same throw put the surfer off the board on Big. The two Big waves, the game's own address of this day (`address-2026-12-31-afternoon.txt`, so with the balance that reads the board's tilt right, which the tables above don't have), the button down and up within one step as a pad or a key beside a stance gives it. 20 rides a line (12 in the owner's rhythm, 4 in Low, 4 in Crouch), who is up one second after the stick goes:

| button down for | stick held for | before | now |
|---|---|---|---|
| 0.05 s | 1.1 s | 20 | 20 |
| 0.10 s | 0.6 s | 18 | 20 |
| 0.10 s | 1.1 s | 17 | 18 |
| 0.15 s | 1.1 s | 11 | 18 |
| **0.25 s** | 1.1 s | **7** | **18** |
| held, 1.1 s | 1.1 s | 18 | the same rides |
| not pressed | 1.1 s | 20 | |

**Why.** The throw begins with its light moment: the legs fold and the feet carry about a third of the weight until the body leans 30 degrees. Let go in it, the body came down hard on a board that was still flat (1.5 to 1.7 body weights where the turn needs a board on its rail), the landing pressed the fast board flat, and the balance lost it. On Medium, where the board runs 34 km/h instead of 36 to 40, the same taps throw nobody off.

**The rule now:** a throw from a straight line lasts at least 0.4 s with the stick out, however short the press, at the depth the button was down to (`THROW_LASTS`). That is how long the surfers in the owner's clips take from the highest nose to 45 degrees below, in the middle. The stick let go still ends it at once, a press held for longer is the same ride to the last digit (48 of 48 on four waves), and every Snap along the wave ends with its button as before.

- **Tried beside it:** the throw without its light moment. It cures the tap as well (20 of 20 and 18 of 20) and nobody falls from the held one, but the first half second loses its quickness, which is what the throw adds to the stick.
- **A tap that is over before the stick is out throws nothing** (the 0.05 s of the table): the turn is the stick's own.
- **Held for 1.1 s in the owner's rhythm 8 of 12 are up after 2 s, with the stick alone 12.** At 40 km/h the lean asked stays 50 degrees for as long as the button is down.

### Leading with the shoulders does not cure the slow half second (closed)

At the steep wall the shoulders' order L1 took the first swing the wrong way away. The same in the light Snap's throw, on the 108 rides along the wave toward the beach, on the bench only (`shoulders` in `wall-glide/tools/settings.ts`); 0.3 s of lead as in the clips, and the way back alone, beside it:

| shoulders, rad | wrong way, middle (most) | 45 degrees reached, at | 90 degrees reached, at | up after 2 s / 5 s |
|---|---|---|---|---|
| today's: as the balance wants | 16 (50) | 75, 0.87 s | 45, 1.25 s | 28 / 8 |
| L1: 1.6 until the throw, then -0.48 | 4 (38) | 19, 1.15 s | 2, 1.77 s | 20 / 11 |
| 1.6 for 0.3 s from the button, then -0.48 | 15 (41) | 31, 0.63 s | 4, 1.40 s | 9 / 6 |
| only -0.48 from the throw on | 7 (50) | 13, 1.60 s | 2, 1.77 s | 31 / 18 |

L1 takes the wrong way out by taking the turn out: three of four rides that came round by 45 degrees no longer do. (Counted from the later of stick and button; the 29 of the first table counts from the stick.)

### Pressed low on balance

The owner likes that the Snap doesn't come when the surfer is low on balance. 48 surfers straight to the beach, the reserve 0.18 in the middle at the press (14 waves):

- **None of the 48 is thrown** (without the bar's say 41 were). 46 ride the stick alone's ride: 38 to the last digit, the other 8 part at the letting go, by 0.3 degrees of nose at most. The last two, on a board that has nearly stopped (0.6 m/s), don't count as straight and are today's.
- Up after 2 s: 14 of 48, the stick alone 14, today 13.
- So a surfer low on balance still gets no Snap. What is new for them is the plain turn: today the button holds it at 12 degrees of lean.

**Along the wave today's Snap is told even to surfers this low** (24 of 24 with the stick toward the beach), but the body gets over by 20 degrees or more in 2 of them: it is on the way down to the other side already. That this is what looks as if the Snap had not come is a reading.

### The proof that only a straight press changed

- 168 of 168 Snaps out of a low turn: the same with the switch and without, and without it the same as the older code (`83e64731d`), to the last digit. 240 of 240 rides along the wave: the same.
- 24 of 24 further Snaps in a low turn: today's to the last digit.
- **The button 0.15 s before or after the stick:** the same answer in 188 of 188 presses straight again after a turn (64 thrown, 124 not), and thrown in 8 of 8 from Low right after the stand.
- **A press that doesn't throw is the stick alone's ride:** 431 of 452 to the last digit. The other 21 part in the last step of letting go, by 0.05 degrees of nose at most (0.3 among the low bars above): with the stick back in the middle the surfer is fit again while the button still stands at 4 %.
- 38 ways to break the rule in the code, each one alone: `snapLine.test.ts` and `turnForce.test.ts` catch all of them.

### The stability report

Quick set, address of 30 December (evening): the six rides that press Snap (Mid, the button from 0.2 s after the stand, the stick full from 1.0 to 2.0 s). The other rides never reach the rule, for it asks the button first. Fell at, s after the stand:

| ride | today | first form of `throw` | `throw` | `deckRead=board` | both switches |
|---|---|---|---|---|---|
| tw-ride:snap straight | 4.05 | 4.05 | 4.05 | 4.35 | 4.35 |
| tw-ride:snap left | 2.88 | 2.88 | 2.88 | 2.02 | 2.02 |
| tw-ride:snap right | 4.92 | 4.62 | 4.92 | up at the end | up at the end |
| tw-catch:snap straight | 2.85 | 2.85 | 3.33 | 2.93 | 3.40 |
| tw-catch:snap left | 3.18 | **2.13** | 3.53 | 3.13 | 3.88 |
| tw-catch:snap right | 3.23 | **1.92** | 3.00 | 3.15 | 3.03 |

- **No regression by the project's rule.** The three of the first form (4.62, 2.13, 1.92) are gone. `tw-catch:snap right` falls 0.23 s sooner than today, just inside the line of 0.25 s.
- The three rides of the first group are today's in every row, and with `deckRead` on they are its own rides in every row: the rule takes no part there. In the three of the catch the press is straight, and from Mid nothing is thrown.
- `tw-ride:snap left` 2.02 is `deckRead`'s own regression (`../right-reading/README.md`), not this switch's.

### Not checked

- **The running sea, the page and real keys, the Wave Pool.** All of this is on recorded water that the board does not move.
- 5 s after a press that follows a turn: the recorded sea ends 9 s after the stand.
- Crouch held for 1.1 s right after the stand, and the price of a step.
- The owner's own hands.

**To ride it again:** `plans/plansstraight.py FOLDER` writes the hands after a turn (102 pairs, and the 94 chosen for speed); `wall-glide/tools/ride.ts` with `MOVE=1` (each ride's line then holds what the Snap knew at each change) and `ARMS='{"today":"","throw":"&snapLine=throw"}'`. In `wall-glide/tools/settings.ts` `anyone` lets every surfer throw whose bar is out of the red, `uncapped` lifts the limit on the lean. Rule: `SnapMove.step` in `src/physics/snapMove.ts`, `fitToThrow` and `feelUpSide` in `src/physics/AttachedRider.ts`, `TurnForce.comesUp`; tests: `src/physics/snapLine.test.ts`.

### The Snap that always answers: `?snapLine=always` (31 December, third round)

The aim: wherever the surfer rides straight at the beach, at any speed and from any stance, Snap with the stick gives the throw the owner praised in the film; only a red balance bar forbids it; and off the straight line the button is the ordinary Snap again. Landing it is no condition: the falls are counted beside the turning. **In the owner's game and in `main` since 1 January 2027, at the owner's word** (`index.html`; `?without=always` plays `throw`, the Snap of 31 December, and `?without=line` none on the straight line). Without its switch the code rides as before: `throw`, `free` and no switch, to the last digit. The code: `LineSnap` in `snapMove.ts`; its tests: `snapAlways.test.ts`.

**The line** = the nose within 30 degrees of the way the wave travels, whatever the body leans, unless the surfer is in a turn (point 12). **A push** = the stick from a half on, until it has come back by a fifth of the furthest it was. **The bar** = red under 0.3.

1. **By itself the button does nothing on the line**, at any lean (but for point 12): no lean taken, no weight moved, no legs. Such a ride is the one without the button, to the last digit.
2. **The button and the stick together throw** to the stick's side, whichever comes first and however late the button comes, at any speed and from any stance (but for point 11). **One throw for one push:** a second press in it does nothing. The next push begins from under a half, or on the other side.
3. **When it begins.** With a stick on its way out, at once. A stick that stands shows for 0.05 s after the press that it isn't being let go: whoever changes from one arrow to the other presses the button with that, and was thrown to the old side. A body that leans 10 degrees or more to the other side comes up first; the press waits for it as long as button and stick are held.
4. **The surfer is judged as they were 0.15 s before the push**, for the stick itself takes the bar down. A red bar then forbids the throw for the whole of that push, and nothing else does. **For a push against a lean of 10 degrees or more** (`LOW_TURN`, read as the stick passes the half) **the bar is not asked.** With a full stick at 30 km/h or more it stands at 0.16 to 0.25 all through the turn: it says how near the lean is to the deepest one that speed brings up again, not that the surfer has lost the balance, and the throw to the other side takes them out of that lean. Asked there too, the button was dead where the ordinary Snap answers: none of 54 pushes right at the end of a low turn threw, and 6 of 24 with the button held through the turn. From a straight body, and to the side the body leans to, the bar decides.
5. **The throw is one whole move of 0.4 s** (`THROW_LASTS`: the middle of the clips from the highest nose to 45 degrees below), whatever the button does: tapped, held or pressed half down it is the same throw. The stick back in the middle ends it. At no moment does the body lean deeper than the turning rule allows at that speed (`TurnForce.comesUp`).
6. **In the light moment the body drops 0.08 m from the stance it came from** (the one of point 4; what is left of the light Snap's 0.38 m from Low). The feet carry a third of the weight until that depth or 30 degrees of lean, as in the light Snap.
7. **Off the line a press that was down on it is spent**, but for one thing: the stick out to the other side than the turn that left the line. Then today's Snap hears the button. That turn's side is the stick's where its push has thrown or was refused, else the lean's: a press that still waits for the body (point 3) when the nose leaves the line is today's throw there and then. **A press that has thrown from the line throws again out there only with a surfer bent as in Crouch or deeper** (as read for this push) **on a board fast enough for `throw`**; the bar is not asked, for the push goes against the lean. Else it is no button until it is let go. Before this clause such throws from Mid or on a slower board lost 19 of 22 riders within 2 s (`throw` at the same moments 3 of 21). Fast enough is asked as `throw` asks it: of the speed the board will have in half a second (`COMES_UP_AHEAD`), and at every step, so a throw can begin in the middle of a push. A press made off the line is today's Snap to the last digit, until the nose is on the line again. A throw of today's goes on over the line to its own end, and was the throw of its push.
8. **A press is heard for 0.2 s after the button is up**: what follows sooner than a hand answers what it sees was meant as one movement (`../../timing/README.md`).
9. **A press is new** when the button comes up again by a fifth of its way after it had gone down by as much (a key let go for 0.04 s).
10. **Snap held with the stick means the whole turn** (`LineSnap.hears`). From the throw on, and after it as long as the button is down and the push lasts, the furthest the player has the stick out counts as all the way. An arrow key asks for three quarters of it (`KEY_TURN`), and the turn after the throw would be weaker than without the button. The way there takes a key's own 0.2 s at most; a stick that is eased is heard as eased, by as much; never more than all the way; one pushed all the way is heard as it is, to the last digit.
11. **A tall surfer on a fast board** (less bent than Crouch, as fast as `throw` asks for, about 28 km/h) is thrown with the shoulders held to 30 degrees against the hips. From 38 to 42 km/h through the water less and less of that throw is given, in proportion, and from there on only point 10. The tall body leans at its own pace, while the lean the turn asks for grows with the square of the speed. On the recorded sea Medium runs at 31 to 38 km/h through the water right after the stand and Big at 42 to 47; over the ground that is 33 to 37 and 37 to 45.
12. **A body that has leaned 10 degrees or more up the wave for 0.4 s is in its low turn, and that is no straight line**, wherever the nose points (`LineSnap.bends`). Up the wave is the side today's Snap goes by: the one the water tells, or the first turn's where it tells none. With the stick in the middle, or out to the other side, today's Snap hears the button at once there: no wait for the body, no bar, and a button that was down from before counts as pressed in that step. The press stays today's until it is let go. **Not one that has thrown from the line**: that stays the line's until it is let go, also in the turn it made itself, and the next push has the line's throw (points 3 and 4). Handed over there, 45 of 90 such throws were down within 2 s, `throw` at the same moments 20 of 82. **With the stick still out to the side of the lean, or out to the side up the wave again, the press is the line's**, at any time of it, and that push has its throw as in the points above; off the line it is spent, and the turn is the stick's own. The 0.4 s are read up to the step in which the stick passes the half; the time the body then needs to come up adds none. A button on its way up is not heard: a steering key of three quarters is home before a button let go with it. **Out of the turn back down the wave the line's rule stays**, however long the lean: today's Snap throws nothing there.

The Snap is heard from 0.8 s after the stand on (`STAND_READY`, older than this rule); a press held from before then throws at 0.8 s.

#### The count

Recorded sea of the Canyon, Medium 1/4 and 2/6, Big 1/5 and 2/6, the owner's address of today; the middle of the hands; nose in degrees toward the stick, 0.5, 1 and 1.5 s after the stick begins to go; who is up 1, 2 and 3 s after it; the deepest lean and the strongest pull of the first half second. The stick is held 0.6 s. "Owner" = Low from 0.1 to 0.3 s after the stand on.

| | stick alone | `throw` | `always` |
| --- | --- | --- | --- |
| **Right after the stand**, Medium, 34 km/h, owner (12 rides) | 0 / 28 / 38, up 12, 12, 12; 25 deg, 0.50 g | 5 / 30 / 39, up 12, 12, 12; 30 deg, 0.84 g | 5 / 29 / 36, up 12, 12, 12; 31 deg, 0.84 g |
| from Crouch (4) | -2 / 30 / 40, up 4, 4, 4; 24, 0.46 | 10 / 40 / 29, up 4, 4, 4; 35, 1.63 | 3 / 34 / 43, up 4, 4, 4; 29, 0.69 |
| from Mid, Medium 2/6 (6) | -3 / 20 / 26, up 6, 6, 6; 16, 0.30 | as the stick alone | 4 / 27 / 34, up 6, 6, 6; 23, 0.89 |
| Big, 40 km/h, owner (12) | 1 / 18 / 22, up 12, 12, 12; 24, 0.43 | 3 / 20 / 23, up 12, 12, 12; 25, 0.79 | 3 / 17 / 23, up 12, 12, 12; 25, 0.79 |
| from Crouch (4) | 0 / 31 / 32, up 4, 4, 4; 25, 0.50 | 8 / 32 / 22, up 4, 4, 4; 31, 1.27 | 3 / 30 / 27, up 4, 4, 4; 30, 0.79 |
| from Mid, 40 km/h, Big 2/6 (6) | -2 / 13 / 16, up 6, 6, 6; 17, 0.40 | as the stick alone | the same: too fast for the throw (point 11) |
| **After a first turn**, Medium, 20 km/h, Low (24) | 0 / 39 / 53, up 24, 22, 15; 20, 0.58 | as the stick alone | 9 / 51 / 72, up 24, 12, 3; 28, 1.04 |
| Crouch (24) | -1 / 23 / 33, up 24, 24, 18; 13, 0.39 | as the stick alone | 4 / 52 / 64, up 24, 14, 6; 28, 1.11 |
| Mid (24) | -7 / 34 / 40, up 24, 24, 15; 15, 0.34 | as the stick alone | 6 / 51 / 65, up 24, 17, 4; 25, 1.40 |
| Big, 16 km/h, Low (8) | 0 / 36 / 50, up 8, 4, 3; 17, 0.43 | as the stick alone | 6 / 42 / 52, up 8, 2, 1; 21, 0.64 |
| Crouch (8) | -1 / 21 / 11, up 8, 2, 0; 6, 0.14 | as the stick alone | 1 / 27 / 11, up 8, 1, 0; 9, 0.28 |
| Mid (8) | -3 / 39 / 5, up 7, 0, 0; 10, 0.29 | as the stick alone | 0 / 61 / 5, up 7, 1, 0; 12, 0.49 |

* **The stick held 0.25 s** loses nobody by the button after a first turn in Low (24, 24, 20 up with it and without; the nose 13 / 32 / 21 instead of 5 / 20 / 14), and from Crouch right after the stand `throw` lost 3 of 4 where `always` keeps all.
* **Held 1.1 s on Big right after the stand**: up 12, 12, 12 alone; 10, 8, 8 with `throw`; 11, 11, 11 with `always`. The throw ends after 0.4 s and the turning rule's own limit for a fast board does the rest. That limit on the throw itself (`FAST_MOST`) kept all, but made the first half second milder.
* **A tap** of 0.05 to 0.25 s gives the turn of the held button to the degree. `throw` missed the 0.05 s tap.
* **The praised film's hand** (Low, 1.1 s) on the four waves and both sides: in the first half second the same as `throw` to the degree; after a second the nose is 2 to 4 degrees less far round, for `throw` goes on as long as the button is held. On Big 2/6 to the left the strongest pull is 0.90 g instead of 1.64, at 0.8 to 1.0 s.

#### The falls after a first turn

They are where the turn leads, not what the throw leaves behind. From the moment the nose is 50 degrees round a rider from Low stands another 0.7 s on Medium 1/4 and 1.4 s on Medium 2/6 with the button, 0.8 and 1.4 s without; the board runs 17 to 21 km/h there and 10 to 16 a second later. The throw brings more riders there (24 of 36, the stick alone 21), and 0.2 s sooner. From Crouch and Mid the difference is larger: the stick alone hardly gets that far (8 and 26 of 72 rides, with the button 48 and 49), and on Medium 2/6 those few last longer (2.0 and 2.3 s, with the button 1.7 and 1.6).

A hand that rides on (0.3 s after the stick is let go half a stick the other way for 0.5 s) keeps many of them. On Medium 2/6 (24 km/h, stick held 0.6 s) up after 3 s from Low 9 of 12 instead of 3 (alone 12), from Crouch 10 instead of 6 (alone 10), from Mid 6 instead of 4 (alone 8). On Medium 1/4, with a slower board (18 to 20 km/h), up after 2 s from Low 9 instead of 1 (alone 12), from Mid 9 instead of 5 (alone 12), from Crouch 4 instead of 2 (alone 12), and after 3 s hardly anybody: there the throw costs rides whatever the hand does next. On Big after a first turn, at 14 to 16 km/h, nearly everybody is down after 3 s with or without the button.

#### How deep the body drops

The light Snap folds the legs to 0.38 m from every stance: 0.08 from Low, 0.19 from Crouch, 0.38 from Mid. The further the drop, the harder the landing. Medium and Big 2/6, stick held 0.6 s, up after 1, 2, 3 s:

| | to 0.38 m (the first form) | 0.12 m | **0.08 m** | no light moment |
| --- | --- | --- | --- | --- |
| Low, the nose after 0.5 s, Medium | 6 | 6 | 6 | 1 |
| Crouch after a turn, Medium (12) | 12, 8, 4; lands with 2.1 body weights | 12, 12, 1; 1.6 | 12, 12, 6; 1.6 | 12, 12, 8; 1.8 |
| Mid after a turn, Medium (12) | 11, 0, 0; 2.2 | 12, 10, 0; 1.9 | 12, 12, 4; 1.7 | 12, 10, 8; 2.2 |
| Mid right after the stand, both (4) | 1, 0, 0; 2.2 | 1, 0, 0 | 4, 3, 3; 2.0 | 4, 2, 2 |

Without the light moment the throw loses the half second that is praised. With 0.08 m Low rides as before to the last digit. Legs first from Mid (the fold 0.15 s ahead of the lean) is no cure: 12, 3, 0 up after a turn, and nobody up a second after the throw right after the stand.

**The stance is the one from before the stick**, or a hand that presses Low, stick and Snap together from Mid drops the whole way again: the second reader's six rides of that kind on Medium 2/6 all fell 0.36 s after the throw; judged as in point 4 none falls.

#### One step deeper after a first turn: the owner's question

A slow board lets the surfer lean no deeper than a circle of 4.5 m (`COMES_UP` of the turning rule), so after a first turn on Big the throw differs from the stick alone by only 4 degrees of lean, 0.2 g and 6 degrees of nose in the first half second. Ridden with a tighter circle for the throw alone (knob `circle`), stick held 0.6 s, from Low; not built in:

| circle | Medium, 20 km/h (24 rides) | Big, 16 km/h (8) |
| --- | --- | --- |
| stick alone | 20 deg, 0.58 g; nose 0 / 39; up 24, 22, 15 | 17 deg, 0.43 g; 0 / 36; up 8, 4, 3 |
| **4.5 m** | 28, 1.04; 9 / 51; up 24, 12, 3 | 21, 0.64; 6 / 42; up 8, 2, 1 |
| 3.6 m | 31, 1.15; 8 / 57; up 24, 11, 2 | 24, 0.75; 6 / 48; up 8, 2, 1 |
| 3.0 m | 33, 1.17; 7 / 58; up 24, 12, 2 | 26, 0.82; 5 / 54; up 8, 1, 0 |

#### The second reader's cases

An independent reader had found three faults of `throw` with 107 hands a wave: a low turn from the straight run, the button pressed at different moments in it. The same hands with the last form, side by side with `throw`, Medium and Big 2/6:

| | | thrown | down within 2 s after the stick is over | nose after 1 / 1.5 s, quickest turn (deg/s) |
| --- | --- | --- | --- | --- |
| **1. Pressed 0.4 to 0.8 s after a low turn's stick has gone home**, the stick over; Medium (24) | `throw` | 22 | 13 | 45 / 48, 169 |
| | `always` | 24 | 12 | 52 / 56, 169 |
| Big (24) | `throw` | 19 | 3 | 31 / 32, 99 |
| | `always` | 22 | 3 | 29 / 34, 85 |
| **2. Pressed on the straight run, held through the low turn**, the stick over at its end; Medium (12) | `throw` | 3 | 2 | -20 / -20, 85 |
| | `always` | 4 | 1 | -5 / -2, 94 |
| Big (12) | `throw` | 7 | 0 | 11 / 9, 60 |
| | `always` | 9 | 1 | 2 / -4, 70 |
| **Pressed as the low turn ends or up to 0.3 s after it**; Medium (45) | `throw` | 45 | 16 | 34 / 42, 165 |
| | `always` | 45 | 10 | 23 / 32, 152 |
| Big (45) | `throw` | 45 | 14 | 21 / 16, 97 |
| | `always` | 42 | 12 | 19 / 14, 69 |
| **3. Stick eased and pushed again in the low turn, the button held** (12): thrown up the wave in mid turn | `throw` | 0 | down by 3 s: 6 | |
| | `always` | 0 | down by 3 s: 3 | |

In rows 1 and 4 five pushes throw nothing with `always`, all from Mid on Big at 38 to 43 km/h over the ground: too fast for a tall surfer (point 11). The nose stands beside the falls because a turn that stays up by turning less is no gain.

**Round the 0.4 s of point 12.** Low turns of 0.5 and 0.6 s, the button with the stick that goes over or up to 0.15 s after it, sticks, arrow keys and flicks, Medium and Big 2/6; by how long the body had leaned 10 degrees or more:

| leaned for | rides | `throw`: nose after 1 / 1.5 s, quickest; down by 2 s | `always` | without point 12 |
| --- | --- | --- | --- | --- |
| under 0.4 s, Medium | 34 | 35 / 27, 180; 23 | -15 / 6, 105; **0** | the same |
| 0.4 to 0.5 s | 13 | 42 / 59, 189; 9 | 38 / 44, 178; 4 | 7 / 20, 118; 2 |
| 0.5 to 0.65 s | 13 | 54 / 49, 169; 8 | 46 / 43, 164; 3 | 17 / 28, 118; 0 |
| under 0.4 s, Big | 30 | 19 / 14, 131; 14 | 6 / 13, 69; **0** | the same |
| 0.4 to 0.5 s | 16 | 17 / 18, 126; 8 | 18 / 17, 117; 7 | 7 / 15, 74; 0 |
| 0.5 to 0.65 s | 14 | 16 / 17, 96; 6 | 15 / 17, 97; 6 | 13 / 17, 66; 0 |

Before 0.4 s `throw` turns further and loses two in three on Medium; from there on the turn is today's, and on Medium it is ridden out more often than with `throw`, on Big as seldom.

**Row 2 is a press that has thrown from the line** (point 7), and so the 11 that don't throw again are 7 from Mid, one from Low at 25 km/h through the water, and three whose board is fast as the stick goes over, but by `throw`'s reckoning not in half a second:

| Medium 2/6, held through a low turn of | through the water as the stick goes over | if it throws: nose after 1 / 1.5 s | as built | the stick alone |
| --- | --- | --- | --- | --- |
| 0.7 s, Low | 32 km/h | 13 / 18, up | 4 / 14, up | 1 / 11, up |
| 1.4 s, Low | 29 km/h | 28 / 47, up | -5 / -2, up | -5 / -1, up |
| 1.8 s, Crouch | 27 km/h | down within 2 s | down within 2 s | down within 2 s |

Asked for the speed of the moment instead: not ridden. In the chance hands below the forecast takes 13 of 47 such throws from Low and Crouch away; 5 of those 13 were down before, 2 are now, and `throw` had thrown in only one of them (the coordinator's count). So it stays.

#### The button held, or pressed anew, through several pushes

Left, right, left of 0.5, 0.6, 0.7 and 0.8 s each from the straight run, from Low, Crouch and Mid, both first sides, 24 rides a row, Medium and Big 2/6. Who is down before the third push counts as down in every column:

| | down by 2 / 3 s after the second push begins | by 2 / 3 s after the third | thrown in the second / third push | nose 1 and 1.5 s after the third push, of those up |
| --- | --- | --- | --- | --- |
| Medium, the stick alone | 0 / 0 | 0 / 0 | | 3 / 6 |
| button held, `throw` | 6 / 6 | 6 / 8 | 6 / 6 | 12 / 15 |
| **button held, `always`** | 0 / 0 | 0 / 0 | 10 / 6 | 2 / 0 |
| pressed anew, `throw` | 9 / 9 | 9 / 9 | 23 / 2 | -20 / -14 |
| **pressed anew, `always`** | 3 / 3 | 3 / 3 | 19 / 10 | -22 / -13 |
| Big, the stick alone | 0 / 0 | 0 / 0 | | 7 / 7 |
| button held, `throw` | 3 / 3 | 3 / 3 | 14 / 12 | 8 / 7 |
| **button held, `always`** | 0 / 0 | 0 / 0 | 18 / 11 | 7 / 7 |
| pressed anew, `throw` | 3 / 3 | 3 / 3 | 24 / 1 | -8 / -8 |
| **pressed anew, `always`** | 4 / 4 | 4 / 4 | 18 / 11 | 6 / 3 |

Out of a throw of today's the third push waits for the body to come up, and often its throw doesn't come. Thrown at once there instead (tried on the form before the last two clauses, and taken out again): with the button held 9 of 24 down by 2 s after the third push on Medium and 5 on Big, `throw` 6 and 3, and the nose on Medium 3 degrees round after 1 s, `throw` 12.

**Chance hands**, drawn by an independent reader with a fixed seed before the first ride (`plans/planschance.py`, counted with `tools/chance.py`): two draws a wave, from Low, Crouch and Mid, two to four pushes of 0.1 to 1.2 s from 0.3 to 1.5 s after the stand on, sticks and arrow keys, the button held throughout or pressed anew with each push. This form beside `throw`, Medium and Big 2/6, pushes begun standing:

| | down within 2 s: `always` | `throw` | nose after 1 s, of those up: `always` | `throw` |
| --- | --- | --- | --- | --- |
| Medium | 99 of 732 | 149 of 688 | 12 | 12 |
| Big | 101 of 713 | 141 of 692 | 10 | 9 |
| from Crouch | 66 of 493 | 160 of 430 | 11 | 11 |
| from Low | 68 of 460 | 64 of 458 | 14 | 14 |
| from Mid | 66 of 492 | 66 of 492 | 8 | 8 |
| Big, pressed anew, Low | 24 of 123 | 15 of 126 | 12 | 10 |
| Big, pressed anew, Mid | 31 of 121 | 21 of 123 | 11 | 10 |

**So the gain is Crouch's; from Low and Mid it is a draw, and on Big with the button pressed anew for each push it is a loss.** The same by rides, down before 2 s after the last push (the coordinator's count): from Crouch 52 of 170 (`throw` 96), from Mid 52 of 171 (50), from Low 62 of 167 (58); Big from Low pressed anew 20 of 48 (13), held 11 of 39 (15).

**On Big from Mid 98 of 146 throws from the line have no strength**: the board is too fast for a tall surfer (point 11), and the turn there is the stick's alone. They count as no throw here and in every table above.

#### The Wave Pool

48 hands, two take-offs, both sizes; stick held 0.6 s; the first number of each hand's name is the press, s after the stand.

| | stick alone | `throw` | `always` |
| --- | --- | --- | --- |
| small, Crouch 1.0 (20 km/h) | 0 / 20 / 63, up 4, 0, 0 | as the stick alone | 4 / 44 / 83, up 4, 1, 0 |
| small, Low 1.0 (20 km/h) | 4 / 30 / 72, up 4, 1, 0 | as the stick alone | 13 / 53 / -, up 4, 0, 0 |
| big, Crouch 1.0 (28 km/h) | 0 / 24 / 31, up 4, 3, 2 | 15 / 62 / 49, up 4, 1, 1 | 6 / 38 / 41, up 4, 3, 2 |
| big, Low 1.0 (28 km/h) | 0 / 36 / 45, up 4, 4, 3 | 11 / 53 / 58, up 4, 3, 1 | 10 / 48 / 56, up 4, 3, 1 |
| big, Crouch 1.6 (22 km/h) | 1 / 25 / 19, up 4, 3, 1 | as the stick alone | 9 / 60 / 46, up 4, 3, 2 |
| big, Low 1.6 (23 km/h) | 2 / 37 / 40, up 4, 2, 0 | as the stick alone | 12 / 56 / 43, up 4, 1, 0 |

In the small pool Low 0.6 s after the stand throws nothing: the bar stands at 0.20 to 0.27 there, red. **A trap of that bench:** all riders share one steep cell of the water, set by whoever steps last, so a ride with the stick alone differs a little when others in the same sea press the button (41 of 96 the same). With no button in the sea it is the same with the switch on in 96 of 96.

#### The stability report, real keys, what is unchanged

**The six Snap rides of the stability report** (test wave; up after the stand, `throw` | `always`): from a straight line, to the beach 3.33 s | 3.33, left 3.53 | 3.57, right 3.00 | 2.77 (without the switch 2.85, 3.18, 3.23); off the straight line 4.05, 2.88 and 4.92 s in all three. All six fall in every form.

**Unchanged.** On the round before's two sets of hands and the address those were ridden with (48 Snaps out of a low turn and 64 along the wave, on each of the four waves) `throw` rides as before in all 448 rides, to the last digit, and the first form of `always` rode as `throw` in all 448. In its last form, on Medium and Big 2/6, 203 of these 224 rides are still the same to the last digit; the other 21 are the same until the turn is over and the nose is back within 30 degrees of the way to the beach with the button not yet quite up, where the button now does nothing (point 1). Every throw in them is the same. No switch and `free` on Medium and Big 2/6: 448 of 448 the same to the last digit. With the switch on and the button not touched: 240 of 240. The last line of the rule, a stick heard as all the way at most (point 10), changes no step of 4,726 recorded rides fed to the class alone; in 24 rides made for it (stick 0.7 or 0.9 out, eased to 0.52 or 0.55 and pushed all the way within the throw) the nose moves by 0.1 degree at most.

**Real keys in the running game**, stick held 0.6 s, the nose after 0.5 / 1 / 1.5 s (middle of the rides), the page's own game on a wave of the running sea. Whether a throw came is read from the ride itself, for after a first turn the board still swings when the stick goes out and the nose alone proves nothing:

| | arrow alone | `throw` | `always` |
| --- | --- | --- | --- |
| Medium right after the stand, Low, 27 to 37 km/h | -2 / 26 / 32 (13 rides) | 2 / 33 / 42, thrown 17 of 17 | 2 / 30 / 36, thrown 23 of 23 |
| the same from Mid | -4 / 24 / 31 (5) | | -1 / 34 / 38, thrown 7 of 7 |
| the same, Low, the button 0.35 s after the arrow | | | -2 / 32 / 48, thrown 4 of 4 |
| the same, Low, from the other arrow, held 0.25 s, to this one with the button | -13 / 8 / 6 (3) | | -12 / 24 / 35, thrown 2 of 2 |
| Big right after the stand, Low, 31 to 46 km/h | 0 / 17 / 19 (8) | 3 / 26 / 33, thrown 8 of 8 | 2 / 25 / 31, thrown 12 of 12 |
| the same from Mid, 31 to 45 km/h | -4 / 23 / 27 (3) | | -2 / 28 / 28, thrown 4 of 6, the two at 42 and 45 km/h not (point 11) |
| Medium after a first turn, Low, 17 to 25 km/h | 19 / 57 / 74 (3) | | 17 / 50 / 63, thrown 13 of 13, up after 2 s 11 |
| the same, tapped 0.1 s (the round before) | | | thrown 14 of 18 |
| **A made-up pad**, Medium, right after the stand, Low (one ride each): the full stick, held 0.6 s and tapped 0.1 s | | | 2 / 31 / 41 and 2 / 31 / 41 |
| 0.7 of the stick, held and tapped | | | 2 / 30 / 41 and 3 / 27 / 27 |
| the full stick from Mid, held (2) | | | 2 / 37 / 41 |

Nobody of the rides right after the stand fell in the first 2 s. Of the four taps that threw nothing one was spoilt by the script's own picture; in the two where the body's lean was written down it was still swinging out of the turn back, 7 degrees at the press and past 10 as the arrow got to a half: not straight, so the rule says no. On the bench, where the hand waits until the surfer rides straight, 216 of 216 taps after a first turn throw, with the turn of the held button.

#### An arrow key turns as far as a stick (point 10)

An arrow key asks for 0.75 of the stick until it has been held 0.7 s. `throw` holds the throw's lean for as long as the button is held; `always` ends it after 0.4 s, and what followed was the key's weaker turn: on the page the nose stood at 27 degrees after 1.5 s, with `throw` at 44, with the arrow alone at 33. So the surfer hears a Snap held with the stick as the whole turn. Keys as the page sends them, the recorded sea, Medium 1/4 and 2/6, Big 1/5 and 2/6; the nose after 1 and 1.5 s:

| | the arrow alone | `throw` | `always` |
| --- | --- | --- | --- |
| Medium right after the stand (12 rides), held 0.25 s | 10 / 8, up 12, 12, 12 | 20 / 15, up 12, 10, 10 | 20 / 16, up 12, 12, 12 |
| 0.6 s | 25 / 29, up 12, 12, 12 | 32 / 33, up 12, 12, 12 | 29 / 34, up 12, 12, 12 |
| 1.1 s | 22 / 54, up 12, 12, 12 | 30 / 63, up 12, 10, 10 | 29 / 64, up 12, 12, 12 |
| Big right after the stand (12), 0.25 s | 7 / 6, up 12, 12, 11 | 14 / 13, up 12, 10, 9 | 14 / 12, up 12, 12, 11 |
| 0.6 s | 19 / 21, up 12, 12, 11 | 24 / 24, up 12, 12, 12 | 26 / 25, up 12, 12, 12 |
| 1.1 s | 18 / 38, up 12, 12, 12 | 22 / 45, up 11, 10, 10 | 23 / 43, up 12, 12, 12 |
| Medium after a turn (8), 0.25 s | 22 / 19, up 8, 8, 8 | as the arrow alone | 47 / 52, up 8, 6, 4 |
| 0.6 s | 33 / 45, up 8, 6, 5 | as the arrow alone | 51 / 77, up 8, 4, 1 |
| 1.1 s | 31 / 58, up 8, 6, 2 | as the arrow alone | 49 / 85, up 8, 4, 0 |
| Big after a turn (10), 0.25 s | 15 / 32, up 10, 5, 2 | as the arrow alone | 26 / 44, up 10, 3, 1 |
| 0.6 s | 20 / 40, up 10, 4, 2 | as the arrow alone | 29 / 36, up 10, 3, 2 |
| 1.1 s | 24 / 35, up 10, 3, 1 | as the arrow alone | 28 / 7, up 10, 2, 1 |

**The bar is no redder for it.** An arrow with the button, held 1.1 s, leaves the bar red 0.3 s after it is let go in 3 of 8 rides on Medium 2/6 and 2 of 8 on Big 2/6, right after the stand, a full stick in 4 and 2; after 0.4 s in 0 and 1 (full 0 and 2), from 0.5 s on in none. After a turn the two are alike too. So the next push is refused no more often than after a full stick.

**On the page** it now turns 30 / 36 after 1 and 1.5 s, the arrow alone 26 / 32, `throw` 33 / 42. To the left it is level with `throw`, wave by wave; **to the right it stays 5 to 11 degrees behind on all four waves.** That is the weight: with `throw` the hips go back as soon as the button is down, here with the throw. With the hips going back from the button on (knob `line: { hips: 1 }`) the page turns 32 / 46, 30 / 39, 38 / 54 and 35 / 49 on those four waves, `throw` 33 / 44, 28 / 36, 37 / 47 and 36 / 45, the rule as built 30 / 36, 26 / 31, 30 / 36 and 28 / 33. **Its price:** the button alone would move the surfer's weight on the line (point 1), and after a first turn an arrow would turn 3 to 5 degrees less (Low held 0.6 s 47 / 69 instead of 50 / 73). Not built.

#### From Mid on a fast board (point 11)

Standing tall at 40 km/h the plain throw puts the feet on the sole's edge (0.13 m) after 0.6 s, and the board rolls back from 29 to 12 degrees under a body that leans 34. Four ways, the stick or an arrow held 0.6 and 1.1 s, four waves; the nose after 1 and 1.5 s, up after 1, 2 and 3 s:

| | Medium right after the stand (48 rides) | Big right after the stand (48) | Medium after a turn (32) |
| --- | --- | --- | --- |
| without the button | 17 / 35, up 48, 48, 48 | 13 / 23, up 48, 48, 47 | 31 / 43, up 32, 32, 22 |
| the plain throw | 25 / 35, up 46, 44, 44 | 21 / 30, up 38, 29, 28 | 49 / 71, up 32, 23, 4 |
| a. the legs to Crouch once the light moment is over | 28 / 36, up 32, 25, 25 | 32 / 40, up 11, 9, 9 | 50 / 63, up 32, 26, 9 |
| b. the throw until the body leans 30 degrees, 0.6 s at most | 28 / 40, up 48, 46, 46 | 32 / 39, up 24, 19, 19 | 54 / 78, up 32, 21, 2 |
| c. both | 28 / 40, up 45, 41, 41 | 33 / 43, up 24, 21, 21 | 53 / 70, up 32, 22, 5 |
| **d. the shoulders no further than 30 degrees** | 26 / 35, up 47, 47, 47 | 20 / 31, up 39, 33, 32 | 31 / 50, up 32, 28, 13 |

On Medium 2/6 and Big 2/6 alone (24, 24 and 16 rides):

| | Medium right after the stand | Big right after the stand | Medium after a turn |
| --- | --- | --- | --- |
| without the button | 18 / 36, up 24, 24, 24 | 12 / 18, up 24, 24, 24 | 31 / 41, up 16, 16, 16 |
| the plain throw | 26 / 35, up 24, 22, 22 | 18 / 19, up 17, 10, 10 | 47 / 66, up 16, 16, 4 |
| **as built: d on the fast board, fading out** | 27 / 34, up 24, 24, 24 | 13 / 18, up 24, 24, 24 | 47 / 66, up 16, 16, 4 |

Way d holds on Medium and not on Big, and after a turn, on a slow board, it takes 18 degrees of the turn away: so it is for the fast board alone and fades out before Big's speed. Inside the fade (Big 2/6, from Mid later and later in the ride, stick or arrow held 0.6 s, four rides each), the nose after 1 s, in brackets without the button: 32 km/h through the water 31 to 40 (28), 35 km/h 43 to 63 (24 to 26), 37 km/h 31 to 56 (21 to 25), 38.5 km/h 31 to 43 (19 to 25), 40 km/h 23 to 27 (19 to 24), 42 km/h 19 to 25 (16 to 25). No jump. **Four of the 24 are down within 2 s, all to the left at 35 and 37 km/h**, where the whole of way d is given on Big; without the button none.

**The step at the speed `throw` asks for** (28 to 29 km/h). Medium 2/6, stick or arrow held 0.6 s, later and later in the ride: at 27.8 km/h through the water the plain throw brings the nose to 47 to 51 degrees after 1 s; at 29.7 km/h way d brings it to 26 to 29, where the plain throw would have brought 31 to 42. So the step is 5 to 15 degrees. After 1.5 s it is the other way round: way d 35 or 36, the plain throw -3 to 22, for its board rolls back. All of them are up after 3 s. Left as it is, not smoothed.

#### An independent reader's five findings

Read on the form of this morning, with their own hands on Medium and Big 2/6 (Low, Crouch and Mid right after the stand and after a turn, to both sides). One rule answers them all: the line is the nose alone, one throw for one push (points 1 to 4).

| | before | now |
| --- | --- | --- |
| **1. From one arrow or side of the stick to the other, with the button** (first 0.15 to 0.4 s; 120 rides a wave): thrown to the old side | Medium 94, Big 102 (`throw` 28, 28) | 0, 0 |
| down within 2 s (`throw` 25, 66; without the button 0, 53) | Medium 76, Big 74 | 0, 57 |
| of these a pad's 60 a wave, thumb over after 0.15 to 0.4 s (`throw` 13, 29; without 0, 25) | | 0, 29 |
| **2. A push from a body that leans less than 10 degrees against it, on a red bar**: a throw in it all the same | 64 of 67, whatever the lean | 0 of 22 |
| a push on a red bar against a lean of 10 degrees or more (point 4): thrown | | 38 of 41, the other 3 from Mid on Big |
| a throw from the line longer than 0.4 s | 29 of 266 | 0 of 190 |
| **3. Pressed 0.06 to 0.9 s after the last turn's stick was let go** (180 rides): thrown from the line | 70 | 180 |
| up after 2 s (`throw` 68, 22 of 90) | Medium 63 of 90, Big 16 | 83, 22 |
| **4. Mid, the stick under a half within the throw**: the legs fold by | 0.20 m | 0.08 |
| **5. The button after the stick**, 0.35 to 0.5 s: the nose after 1.5 s, Medium; the stick alone 56 | 31, 19, 31 | 65, 64, 63 |

**The same rule on the other two waves**, Medium 1/4 and Big 1/5, three hands, right after the stand and after a turn (on Big only one first turn came back to the beach). From one arrow to the other with the button: thrown to the old side 0 of 60 and 0 of 40 (`throw` 16 and 16); down within 2 s 2 and 15 (`throw` 12 and 20, the arrows alone 1 and 12). Pressed 0.3 s after the stick: the nose after 1 and 1.5 s 35 / 60 and 27 / 37 (the stick alone 30 / 54 and 27 / 46, pressed together 41 / 67 and 26 / 35); up after 2 s 9 of 12 and 6 of 8 (alone 12 and 6, together 7 and 6), the falls on Medium all after a turn. Full stick from Low, pressed together: 30 of 30 rides the same as in the count, to the last digit.

**The button after the stick, my own hands**, the stick held 1.1 s, a full stick and an arrow key together; the nose after 1 and 1.5 s, up after 1, 2 and 3 s:

| the button | Medium 2/6 right after the stand (16) | Medium after a turn (8) | Big 2/6 right after the stand (16) | Big after a turn (12) |
| --- | --- | --- | --- | --- |
| none | 25 / 57, up 16, 16, 16 | 31 / 58, up 8, 8, 4 | 15 / 39, up 16, 16, 16 | 25 / 29, up 12, 5, 2 |
| together | 34 / 68, up 16, 16, 15 | 52 / 84, up 8, 7, 0 | 18 / 38, up 16, 16, 16 | 29 / 10, up 12, 4, 2 |
| 0.1 s late | 34 / 68, up 16, 16, 16 | 51 / 83, up 8, 8, 0 | 17 / 38, up 16, 16, 16 | 28 / 10, up 12, 4, 2 |
| 0.2 s | 33 / 62, up 16, 16, 16 | 50 / 89, up 8, 8, 0 | 19 / 37, up 16, 16, 16 | 27 / 23, up 12, 3, 2 |
| 0.35 s | 33 / 62, up 16, 16, 16 | 42 / 81, up 8, 8, 0 | 16 / 34, up 16, 10, 10 | 25 / 21, up 12, 6, 3 |
| 0.5 s | 31 / 61, up 16, 16, 16 | 34 / 75, up 8, 8, 0 | 16 / 44, up 16, 13, 13 | 26 / 25, up 12, 4, 2 |
| 0.65 s | 26 / 62, up 16, 16, 16 | 30 / 66, up 8, 6, 0 | 16 / 40, up 16, 16, 16 | 25 / 36, up 12, 5, 4 |
| 0.8 s | 24 / 62, up 16, 16, 16 | 30 / 62, up 8, 8, 3 | 15 / 41, up 16, 16, 16 | 23 / 42, up 12, 4, 3 |
| tapped 0.15 s, 0.25 s off, again | 34 / 68, up 16, 16, 15 | 52 / 84, up 8, 7, 0 | 18 / 38, up 16, 16, 16 | 29 / 10, up 12, 4, 2 |

On Medium the button never leaves the surfer behind the stick alone by more than a degree. Right after the stand it costs nobody in the first 2 s, after a turn one or two of 8. **On Big two things are not as asked.** Pressed together or up to 0.2 s late the nose is up to 5 degrees behind the stick alone after 1.5 s (the reader's hands; mine 4 with the full stick). And **from Low, pressed 0.35 to 0.5 s late, 9 of the 16 rides right after the stand are down within 2 s, about 0.7 s after the throw**; pressed together, up to 0.2 s or from 0.65 s late none of 40 is. The body then leans 17 to 28 degrees already, the feet reach the sole's edge (0.13 m) and the bar goes to 0; from Crouch and Mid none falls. From Mid on Medium, an arrow held 1.1 s with the button 0.35 s late loses 2 of 12 (both on Medium 1/4, 1 s after the stand), pressed together none.

The first turn by keys comes back to the beach only now and then; rides that had fallen before the press are left out.

#### What the rule does not do

* **The button before the stick, in a low turn.** From 0.4 s of that turn on today's Snap hears the button at once and begins to take the lean out (point 12). Whoever then pushes the stick back to the turn's side has the line's throw, but from a body that has come up a little: pressed 0.05 to 0.3 s before (36 rides a wave, Medium and Big 2/6) the nose stands after 1 and 1.5 s on Medium at 37 / 65 from Low, 38 / 67 from Crouch and 17 / 31 from Mid, where the stick alone brings 41 / 67, 42 / 72 and 31 / 57, and on Big 1 to 6 degrees behind it. (`throw` takes the whole turn away there: 6 to 10 after 1 s.) Down within 2 s are 5 of 72, without the button 3 of 24.
* **The button held through several pushes** throws less often than the button pressed anew (the table above): off the line it needs Crouch's bend and a fast board, and out of the turn it made itself it waits for the body.
* **A push back to the side of a full-stick turn within about 0.15 s of it** is refused: the bar still stands on the red of that turn, and the push goes with the lean (point 4).
* **The button pressed with the stick that goes back, in the same step,** is not `throw`'s ride to the last digit, only close to it.
* **On Big** it is at its weakest: from Low, pressed 0.35 to 0.5 s after the stick right after the stand, 9 of 16 are down within 2 s (the table above); pressed anew for each of several pushes, from Low 24 of 123 pushes are down within 2 s (`throw` 15 of 126) and from Mid 31 of 121 (21 of 123); and from Mid most throws have no strength (point 11).
* **A tap of 0.05 to 0.2 s in a quick change of sides** often throws nothing (the independent reader, on earlier forms).
* **On Big the button with the stick** leaves the nose up to 5 degrees behind the stick alone after 1.5 s.
* **Land it.** After a first turn on Medium (stick held 0.6 s) 13 of 72 are still up 3 s after the push with the button, 48 of 72 without. In the reader's hands there, the stick held for a second: up after 2 s 83 of 90 (`throw` 69), after 3 s 14 (46), for the nose stands 85 degrees off the way to the beach after 2 s (54): the turn goes further, and ends the ride sooner.

#### Not checked

* **The last form of the rule on Medium 1/4 and Big 1/5** but for three hands: the quick change by keys, the button 0.3 s late, the full stick from Low. The chance hands, the low turns and left, right, left are on Medium and Big 2/6 alone. The tables of the count, the pool and the stability report were ridden before the last clauses. What keeps them: all 234 rides with the full stick and the button together (right after the stand from Low, Crouch and the owner's rhythm, after a turn from all three stances), on Medium and Big 2/6, are the same to the last digit before and after the last clauses; so are the 258 quick changes.
* **The speed of the moment** instead of the one in half a second for a press that has thrown (point 7).
* **The pocket reflex in one step:** a press that begins anew without the button having been up is heard by the step, but the reflex's small trim, decided before it, still counts it as no button for 1/60 s.
* **Why the throw 0.35 to 0.5 s after the stick throws the surfer off on Big**: seen (feet at the sole's edge, the bar at 0), not tried to cure.
* **A real pad.** The page's pad was made up by the script.
* The owner's own hand. Nobody has judged the feel.
* **The word Snap on the screen** (`RideHud.ts`) comes from the raw button, also where nothing happens. The readout gets the player's last request and not the rider's `snapShown`; two places in `App.ts` would have to hand it over. Left as it is.

**How to repeat it.** The bench: `../wall-glide/tools/ride.ts` with `ARMS='{"always":"&snapLine=always"}'`; its knob `line` (`../wall-glide/tools/settings.ts`) sets the numbers of `LINE_SNAP`, `heavy` leaves the light moment out, `circle` is the tight circle, `line: { hips: 1 }` lets the hips go back from the button on; the knob `long` has the ways a to d from Mid. A hand with `keys` presses keys: the ride hears the page's ramps, its hand-over between held stances and `keyTurn`. **The speed asked of a thrown press** is `fast` of `LineSnap.step`; `line: { turn: 99 }` leaves the 0.4 s of point 12 out. Hands: `plans/plansalways.py m1` (or `m2`, `b1`, `b2`: the first turns that come back to the beach differ from wave to wave) writes the hands of the count; with `keys`, `mid`, `fade` or `late` behind it those of the arrow keys, of Mid, of the fade and of the late presses; `turns` the second reader's low turns, `back` the presses after the turn back down, `swing` left, right, left. `plans/planschance.py FOLDER` writes the chance hands; `tools/chance.py log BENCH.mjs` adds what `LineSnap` knows to the bench's lines, and `tools/chance.py count HANDS RUN[,RUN] PUSHES.json` counts two games beside each other.

## Tools (`tools/`), hands (`plans/`)

- `ride.ts` rides a list of plans (`hand.ts`) on a recorded sea in several games at once, `live.ts` in the running sea, `settings.ts` lifts one limit on one surfer, `rows.ts` says what is written down. Built with `rolldown <file> -o <file>.mjs --format esm --platform node`; the env variables stand at the top of each.
- `cross.py TAG [each]`: the crossing arm by arm. `back.py`, `top.py`, `low.py`, `arrive.py`, `beside.py`, `each.py`, `tick.py`: the other tables, `TT` = the folder that holds `runs/`.
- **`round.py TAG WORDS|all [each]`: the count of a turn back**; `moment.py`: the same by the nose at the throw. `joint.py TAG [WORDS] [each]`: two games side by side on the same hands.
- `loaded.py TAG`, `throws.py TAG WORDS`: the older count (the nose begins to come back), against the clips' moments. `over.py TAG`: ordinary changes of side, pair by pair. `wall.py`, `lives.py`, `rowsof.py`: the wall's pairs, the running sea's rides, one ride's rows.
- `sides.py TAG`: the lines of the switch, pair by pair. `arms.py`: the table above; `arms-up-low.patch`: the two arms as they were ridden, on 4a76818ce.
- `clips.json`: the clips' moments. `plans/plans*.py <folder>` write the hands (`s0d` is `plans0d.py` and so on), `live1.json` the first turns for the running sea.
- **The Snap's tools:** `kicks.py arms|pair|hands` (arms of one trial, games side by side), `best.py` (each ride that comes round, in the clips' columns), `quick.py` (the strict count on any waves; `ALL=1` takes all 42 hands), `pooled.py` (games beside each other over the four waves, hand by hand), `timed.py` and `load.py` (count, the feet's load round the highest nose, lean, rise), `byload.py` (the hands by the feet's load at the stick), `held.py` (Low held through, with and without the button), `seen.py` (the turn as the beach sees it), `nosepic.py` (the picture beside the clips' band, and its count), `moments.py` (each turn that comes round, one line, from above and as the beach sees it), `limits.py` (which limit is reached on the way over), `corner.py` and `ar.py` (surfers set down at the wall), `spin.py`, `whirl.py`, `pass.py`, `foldpair.py`, `filmjob.py` (the fingers of a stored ride as a film job), `filmsteps.py` (step numbers of a film ride, beside the ride its hand comes from), `whereround.py` (how high on the wave the turns happen; written by the coordinator), `o1.py` (today's button with Low held on).
- **The Wave Pool:** `poolride.ts` (the pool bench: the game's own surf zone runner with the Peeling tube, the usual start, a stand at the game's cue, each hand a copy of that surfer), `pooltop.py` (the water under the board, the speeds and the place of each turn, any games beside each other), `poolreach.py` (when and where the wall comes to the surfer, and how high they get on it), `speedsplit.py` (the turns by speed and slope).
- **The steep test wave:** `stripride.ts` (the bench; the wave in `strip/SteepStrip.ts` and `strip/SteepFace.ts`), `stripspec.py` (starts and hands), `stripfoot.py` (speed at the foot), `striptop.py` and `striprates.py` (the count), `stripcols.py` (the clips' columns), `stripwhy.py` and `stripsplit.py` (what ends the climbs), `striplift.py` (one limit lifted at a time), `striptrack.py` (one ride step by step).
- **Plans:** `plansk1.py` to `plansk10.py` (the parts of the Snap one by one), `plansz2.py` (the 42 hands of the count), `plansq1.py` to `plansq18.py` (hips back, the gate, the push, the light feet, the spin, the fins; from `plansq15.py` on the 42 hands with Low held through beside them; `plansq17.py` and `plansq18.py` for the pool), `planscorner.py`, `plansarrive.py` to `plansarrive3.py` (set down at the wall), `plansstraight.py` with `straight-again.json` (straight again after a turn). What the bench changes on one surfer stands at the top of `settings.ts`.

## Where to go on

1. **A turn at the top that doesn't wait for the whole body.** On a wave as steep as the videos' the surfer has 0.2 to 0.4 s from the throw to the crest and needs about 0.6 to get over ("The same surfer on a wave shaped like the videos'"). More speed, an upright climb, more lean, wider feet: each tried alone there, none is enough. First a question to the clips: what turns the board in the first 0.2 s, while the body is still on its way.
2. **A higher nose and a steeper place to turn.** The turn starts from 10 to 22 degrees up as the beach sees it, the clips' from 30 to 58, and the water under the board at the highest nose is 16 to 20 degrees steep. The way there is a second low turn into the steep part; that search is with the builder of the low turn. A steeper wave by itself is not enough.
3. **The landing.** 0.3 to 0.5 s after the highest nose the weight comes back (1.3 to 1.9 body weights) on a body 20 to 30 degrees over; that is where the quick turns end.
4. **The same count with the balance's new picture of the hull**, once that branch is there: the new hull costs falls in the low turn, and the balance does not know it yet.
5. **The other four waves** (Big 1 wave 1, Big 2 wave 8, Medium 1 wave 3, Medium 2 wave 8): the count stands on four of eight.

**Closed tonight, with the count each time above:** the spin from the hips (0.12 s: 16 / 4 beside 22 / 15 on two waves, 25 / 41 down beside 14 / 36), the sliding tail (Big 2 / 6: 3 / 0 without fins beside 9 / 5), the reef's corner (29 to 47 degrees: 0 of 18). What the corner teaches: a board that leaves the water with its nose still up is not turned by anything; in the clips the turn is already under way when the feet go light. Closed before: a wider twist, an earlier throw, a trick that runs by itself, an upper limit on the feet's load.

**Not checked:** the stability and the timing report with these switches on; a player's own hands; how it looks beside the clips in the running game (film rides `glide-now`, `snap-light-big` and `snap-light-medium` are ridden for it).
