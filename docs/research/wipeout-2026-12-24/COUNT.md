# `?climbWater=board`: the count of climbs after a fall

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
