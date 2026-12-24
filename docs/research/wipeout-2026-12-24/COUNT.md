# `?climbWater=board`: the count of climbs after a fall

**Result (08:48 UTC): `board` passes. In 103 falls from 26 waves no more climbs roll over than today, and the head is above the water for good 0.7 s sooner in the middle fall and 1.3 s sooner in the worst tenth (0.25 and 1.1 s with the swim key held). `lying` does not pass: three surfers who rolled over stayed on the board upside down under water.** Everything under "Results" was measured; the rules above it were written first.

Written on 2026-12-24 at 05:32 UTC, before the first row of the count was made.

**What is counted.** Falls from a ride on the Canyon, the owner's whole address (`canyonLine=reef`, `climbUnder=on`), Medium and Big, seeds 1 and 2: at least 40 falls in all. Each fall goes on as copies on the same water, to the last bit: today's climb and the new one, each once with the get-up key alone (as in the films) and once with the swim key held as well. Falls that are the same to 0.1 mm count once. Each copy is followed for at most 20 s.

**Why the copies can be compared.** They read the water and never push it, and today and new take their steps on the same water in the same moment. A copy goes on as its ride does, to the last bit: checked in flat water standing, in a turn, late in a ride, and through a fall and the climb (`tools/twin.ts`: 0 apart in all four), and again by a twin in every wave of the count. In the game a surfer pushes the water a little too; that is the 0.08 s of `SINK.md`, and it is missing in both arms alike.

**The measures.**
- *A climb rolls over:* the deck's normal passes 60 degrees from the vertical between the climb's start and 2 s after lying down or falling off (the rule of `docs/research/stability/climb-under/`).
- *Head up for good:* from the first climb on, the first moment from which the head (the physics' own) stays above the water for a whole second, on the board; seconds after the fall. Never within 20 s counts as 20.
- *Ready to paddle:* the surfer lies, stays on for 2 s, and the head is up for good: the later of the two moments; seconds after the fall. Never counts as 20.

**It passes if,** for each of the two ways of pressing the keys and over all falls together:
1. no more climbs roll over than today, as a number and as a share;
2. head up for good comes sooner in the middle fall and in the worst tenth.

*Ready to paddle* and the split by swell are reported, not judged. A fall that gets worse by more than 1 s in *ready to paddle*, and every fall that rolls over only with the switch, is listed.

**Added at 06:45 UTC, still before the first row.**
- *By wave.* Falls of one wave aren't independent, so everything is given by wave too: how many waves the falls come from, the waves in which a climb rolls over, and each wave's mean over its falls, with the middle and the worst tenth of the waves. Surfers belong to the same wave when it passed them at the same time, their places out to sea allowed for. The pass rule stays by fall.
- *Where the time goes.* Fall to hands on the board (the swim; the driver presses nothing in the first second), hands to the climb's start, climbs that failed, the climb that held up to lying down, lying down to ready.
- *A third arm.* `climbWater=lying` (the same rule lying down too) goes along on the same falls in the same run, so that the seas need not be made twice. `board` is judged first, by the rule above.

**Changed at 07:05 UTC, after the first sea (Medium, seed 1) and before any of its climbs were read.** Its 20 falls came from two waves only, up to 14 from one. The sample is therefore three places (115, 95 and 80 m along; 215, 215 and 195 m out) and two ways of riding (`along`, `left`), at most six surfers a wave, on many more waves: Medium seeds 2 and 3, Big seeds 1 and 2. Of the first sea only the surfers of that plan count (six falls); the rest of its falls are given apart.

## Results

Medium seeds 1, 2 and 3 (44 falls, 11 waves), Big seeds 1 and 2 (59 falls, 15 waves). Seconds after the fall: middle / worst tenth. 68 of 68 twins went on alike to the last bit.

| keys, climb | climbs that rolled over | falls, waves with one | head up for good, by fall | by wave | ready to paddle, by fall | by wave |
| --- | --- | --- | --- | --- | --- | --- |
| get-up key, today | 7 of 107 | 6, 5 | 4.72 / 8.48 | 4.50 / 8.55 | 4.75 / 8.53 | 4.65 / 8.55 |
| get-up key, `board` | 1 of 104 | 1, 1 | 3.98 / 7.15 | 3.92 / 7.18 | 4.23 / 7.15 | 4.14 / 7.38 |
| get-up key, `lying` | 1 of 103 | 1, 1 | 3.98 / 7.15, one never | 3.92 / 7.17 | 4.23 / 7.15, one never | 4.14 / 7.36 |
| get-up and swim key, today | 7 of 108 | 7, 6 | 4.48 / 7.52 | 4.31 / 7.63 | 4.70 / 8.23 | 4.56 / 7.90 |
| get-up and swim key, `board` | 4 of 107 | 4, 4 | 4.23 / 6.45 | 4.11 / 6.81 | 4.47 / 7.23 | 4.45 / 7.25 |
| get-up and swim key, `lying` | 4 of 103 | 4, 4 | 4.22 / 6.40, two never | 4.11 / 7.00 | 4.33 / 6.50, two never | 4.42 / 7.30 |

- **`board` against today, head up:** sooner in 97 of 103 falls, later in none, sooner in 26 of 26 waves; with the swim key sooner in 80, later in 2, sooner in 24 waves and later in 1. No fall gets ready more than 1 s later, and none rolls over more often than today.
- **The roll-overs are few.** They show that `board` makes them no more frequent, not that it cures them.
- **`lying` against `board`** (the same rule): no fewer roll-overs, a slightly larger share, the middle and the worst tenth of *head up* the same with the get-up key alone. In three falls the surfer rolls over with both. With `board` they fall off, climb again and are ready 7 to 10 s after the fall; with `lying` they stay on, upside down, until the count ends at 20 s. It cures the tipping over in still water, and takes away the way out of a roll-over.
- **The first sea's other 14 falls** (two waves, not in the table): no roll-overs with the get-up key alone; with the swim key 3 of 16 climbs today, 1 of 15 with `board`.
- **A weak spot of the measure:** in 3 of the 618 copies (two of today's, one of `board`) the surfer fell off again after more than 2 s on the board; their *ready* is then a little too early.

**Where the time goes,** means in seconds (the driver presses nothing in the first second):

| | fall to hands on the board | hands to the climb's start | failed climbs | climb | lying, not ready | all | slowest tenth: lying, not ready | slowest tenth: all |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| get-up key, today | 1.93 | 1.23 | 0.09 | 1.22 | 0.94 | 5.41 | 2.61 | 11.16 |
| get-up key, `board` | 1.93 | 1.23 | 0.06 | 1.22 | 0.31 | 4.74 | 1.04 | 9.48 |
| get-up and swim key, today | 1.90 | 1.34 | 0.21 | 1.22 | 0.36 | 5.02 | 0.75 | 10.11 |
| get-up and swim key, `board` | 1.90 | 1.34 | 0.12 | 1.22 | 0.21 | 4.78 | 0.92 | 9.54 |

## What the climb waits for once the hands have the board

Watched in Big seed 2 and Medium seed 3 (62 falls, `watchGrab`, read only: the 88 rows of a stopped earlier run without it came out the same). All lines in `src/physics/BoardRecovery.ts`. Get-up key alone: 65 grabs, all led to a climb, 1.18 s on average; with the swim key 64 grabs, 1.30 s.

| | condition, line | last to come true, get-up key | with swim key | not met, mean s, get-up key | with swim key |
| --- | --- | ---: | ---: | ---: | ---: |
| **1. Turning the board:** 0.60 s (0.65) | it turns slower than 2 rad/s, 287 (36) | 46 | 44 | 0.50 | 0.55 |
| | nose within 25 degrees of the swimmer's heading, 287 (34) | 11 | 11 | 0.47 | 0.56 |
| | deck up, normal past 0.7, 287 (35) | 0 | 1 | 0.26 | 0.33 |
| | all met at once | 8 | 8 | | |
| **2. Bringing it under the chest:** 0.58 s (0.66) | half a second has passed, 177 (76) | 40 | 13 | | |
| | it turns slower than 1.5 rad/s, 177 (44) | 19 | 41 | 0.31 | 0.45 |
| | body and board less than 1.5 m/s apart, 144 (13) | 6 | 7 | 0.36 | 0.46 |
| | deck up, normal past 0.85, 177 (42) | 0 | 1 | 0.02 | 0.04 |
| | chest and body over the deck, `chestOver`, 261 | 0 | 2 | | |
| | chest within 1 m of the board, 142 (12); body in control again, 139 | 0 | 0 | 0.00 | 0.00 |

- **The half second is nearly always waited out:** only 2 of 65 climbs (8 of 64) began because the chest was over the deck. What fails is its height: in 61 of the other 63 (51 of 56) the chest was still more than 5 cm under the deck when the climb began, 0.4 m lower than the board in the middle case (in one more it was too high). When the board is turned the chest is 0.21 m below the board's middle, in the middle case, and the pull under the chest is level by design, so nothing lifts it.
- **The hands turn the board faster than they allow themselves (read in the code):** they aim at up to 3 rad/s (`TURN_RATE`, line 28) and at 4 rad/s per radian of error (line 29), so it is slower than 2 rad/s only once less than 29 degrees are left.
- **An upside-down board costs most:** turning it takes 1.25 s on average (1.55 with the swim key), against 0.43 (0.37) for a board that is deck up. It was upside down in 13 of 65 grabs (15 of 64).

## The slowest falls with `board`

- **The hands reach the board late** (five of the slowest eleven with the get-up key, five with the swim key): 5 to 10 s after the fall, all on Big. The rest then goes at the normal pace: `big2 w5 s0 left`, hands at 10.2 s, ready at 12.9.
- **Climbed on deep:** `big1 w4 s0 along`, board 1.2 m and chest 1.4 m under when the climb starts, lying at 6.6 s, head up at 7.4 (10.5 today). `big1 w8 s0 along`: board 1.0 m under, lying at 5.5 s, head up only at 9.6, as today. The climb asks for no depth.
- **Rolled over while lying, swim key held, on Big:** `big1 w8 s2 along` (the 9.27 s) lies at 5.5 s, rolls over, falls off at 6.2, climbs again at 8.1; its head is up from 4.6 s until then. `big1 w5 s1 left` the same: lies at 4.1, off at 5.9, again at 8.2, ready at 9.4. Both roll over today too, and are ready 0.2 s sooner there.

## Off is the same

`tools/same.ts`, built from this branch and from 447e33803: a ride, falls, climbs, paddling and a duck-dive in flat water, 2400 steps, equal digests with the owner's address and with no switches. The tests `climbWater`, `climbUnder`, `BoardRecovery`, `RideSession`, `swimBack`, `duckTwoBody`, `duckDive`, `duckDiveBore`, `AttachedRider`, `AttachedRider.deepCrouch`, `slowBoard`, `railWet` and `Leash` pass.
