# What I expect of a surfer who sees the wave coming, and the lines it has to pass

*The builder (Claude Opus 5.6), 2026-12-23, for the orchestration's order 14. Written before any ride of the trial on the Canyon.*

## Step A: the trial from outside, with perfect eyes

- **The question.** On the Canyon, with the owner's whole address (`address.txt`, 47 switches), do more surfers stay up when the balance takes "square to the water 0.3 s from now, where the board is about to be" for its upright, and do they turn as far?
- **The arms** (`tools/arms-patch.ts`): `off`, today's game; `wall`, from 10 degrees of water on, all of it at 25; `quick`, only water that gets 6 to 18 degrees steeper within 0.3 s, fading over 0.6 s.
- **The seas.** Big and Medium, seeds 1, 2 and 3, twelve periods each, recorded once with every step and read again by all arms, so all arms of a wave ride the same water. The eyes read the same recording 18 steps on. The recording counts only if today's rides on it equal the live ones row for row.
- **The hands.** Compress from 0.2 s after the stand, toe side and heel side: one turn (stick from 1.0 to 2.0 s) and two (1.0 to 1.7 s and 3.5 to 4.7 s the other way); Compress with no stick, and the report's `hisway`. Beside them Crouch and no stance with one turn. To 8 s after the stand.
- **The report's quick set** rides live on the test wave, one wave, so it counts as one.
- **What is counted:** 0.25 s longer or shorter; up at 5 and at 8 s; falls gone and new, by cause and time; the nose at 1, 2, 3 and 5 s; the speed; where the board goes with no stick; and all of it by wave.

**It helps** if, over the ridden Compress turns, (1) at least twice as many rides last longer as shorter, (2) more waves are for it than against it, on Big and on Medium together, (3) the nose is no more than 1 degree behind today's at 2 and 3 s in the pairs in which both still stand, and (4) with no stick the nose stays within 2 degrees of today's.

**What I expect.** `quick` will hardly act: our late falls have 7 to 19 degrees in 0.6 s, and all of it comes at 18 in 0.3 s. A handful of rides longer, a handful shorter. `wall` acts on every face of the Canyon (about 20 degrees, so two thirds of it), saves some of the late falls and turns the board down the face with no stick, as `?faceTrim` did (56 to 76 degrees): I expect it to miss line 4.

## Changed before any ride, 15:45 UTC

The surfer track counted, on 177 recorded Canyon rides of today's game, when the two rules would have acted before a fall, and the orchestration changed step A on it. No ride of the trial has been made yet.

- **`quick` isn't ridden on the Canyon.** It would do nothing before 121 of 124 balance falls. It stays in the code for the very steep part.
- **`wall` alone,** first on Big sea 1 and Medium sea 1, every wave that carries a surfer.
- **A surfer who keeps steering by the wave** comes beside the report's rides, with Compress held, to both sides: he keeps his way along the wave (`line`, held to 40, 50 or 70 degrees, 4 m ahead of the crest, and 70 degrees 2 m ahead of it), or turns up and down by the crest (`surf`, 60 degrees). The same rule for
  the stick in both arms. How long the water under the board is tilted more than 10 degrees across it is told for each.
- **The nose counts at 4 and 5 s too,** and on Medium by itself.
- **It stops** if `wall` saves nobody in these two seas, neither with the report's stick nor with the surfer who steers.

**What I expect now.** With the report's stick: nothing saved, or one or two on the same waves the slow-board cure works on. The surfer who steers: most time across the slope with `line` at 2 m and 70 degrees; there `wall` will do something, and as often lose a ride as win one, because it leans him toward the beach while he asks for the wave.
