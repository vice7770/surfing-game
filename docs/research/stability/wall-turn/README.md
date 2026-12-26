# The turn on the wall (order 24)

Straight up the wave's steep part, a sharp turn at the top, down again and still up two seconds later. What counts as whole, and the lines, are in [LINE.md](LINE.md). All of it is ridden on the bench: the game's own surfer, board and water, with a wave from a test wall or a recorded one.

## A ride and its table of answers

One ride found by a computer that knows everything (`rides/gentle.jsonl`) holds nobody who comes a little differently. With its table beside it (`rides/gentle.table.json`) it does.

- **What a row holds.** The table has a row for every 0.05 s of the ride (three ticks). A row says, for each of the five things the body does (the ankles' lean `rest`, the upper body's push `swing`, the legs, the ankles' trim `along`, the hips' `twist`), how much it has to change for each of 37 things that are off: how the board lies and turns, where the body is over it and how it moves, the speed through the water, the muscles, the place on the wall, and what is still under way in the body (orders on their way to the ankles, the fold of the hips). `S` is the ride itself, tick by tick (38 numbers: the board's lie as a quaternion, then the other 34 things as `names` has them), `K` the rows (5 x 37 each), `names` the 37 things with the size that counts as 1. An answer of 1 is 0.2 rad of `rest`, 200 N m of `swing`, 0.6 of the legs, 0.15 rad of `along`, 60 N m of `twist`.
- **How it is made.** From each row's moment everything is moved a little to both sides, one thing at a time, and ridden on for 0.05 s. A linear quadratic regulator turns that into the answers. Moving a surfer has to move what body and board remember too (`gently` in `answers.ts`): without that every measuring began with a blow that nobody gave, the rules were 10 to 50 % wrong, and the table held nobody.
- **What it knows that a person doesn't.** Its own place on the wall to the centimetre, the speed of the water, its body to a tenth of a degree, all without delay, and which moment of the ride it is. None of a person's limits is in it yet.
- **How to ride it again.** Build with `node_modules/.bin/rolldown docs/research/stability/wall-turn/tables.ts -o dist/wall-turn/tables.mjs --format esm --platform node`, write a job `{"file":"docs/research/stability/wall-turn/rides/gentle.jsonl","line":0,"starts":"docs/research/stability/vertical-turn/step3-fresh.json","prices":[10],"shares":[0.33,0.5],"keep":true}` and run `ADDRESS=docs/research/stability/wall-turn/address.txt TABLEJOB=<job> OUT=<file> node dist/wall-turn/tables.mjs`. It makes the table anew (half a minute) and counts the door (9 s for 30 starts).

### The door on the 2.4 m test wall

30 starts (`../vertical-turn/step3-fresh.json`: up to 5 % of speed, 5 degrees of way, 0.3 m of the white's place, times the share) put in at the foot of the wall; whole by the easier turn. December 26, on the wall of `claude/canyon-steep-next` 0749d2fc4.

| Who rides | a third off | half off | all of it |
| --- | --: | --: | --: |
| the ride's own numbers alone | 0 of 30 | 0 | 0 |
| with the table, its row read by the clock | 21 | 18 | 2 |
| with the table, its row read by the place on the wall | 17 | 12 | 1 |
| with the table, by the clock, the start put in with the small blow of December 25 | 19 | 14 | 2 |

The best ride and rule of December 25 held 13 of 30 at a third, counted with that blow. All 30 come 45 degrees up in every row with the table at a third and at half. Of the nine lost at a third eight fall in the turn itself, about 0.3 s after the highest nose and still 14 to 22 degrees up, and one on the way down. Eight of the nine come in steeper than the ride did.

## To ride a stored ride again, also in the game's own picture

A line of `rides/*.jsonl` is one ride. What it holds, and what is done with it on every tick of 1/60 s:

- **The wave:** `at`. `{moment, high}` is a real wave of the Canyon from that second of the sea's own clock on; the file's name says which sea and which wave. `{height, through, peel, points}` is a wall that keeps its shape, `{from, share, ...}` a mixture of the two (`mixWave.ts`).
- **The start:** `spec.along`, metres along the crest from the white's end; `spec.ahead`, metres in front of the crest toward the beach; `spec.heading`, degrees off the straight way to the beach, turned to the side the wave runs; `spec.speed`, m/s over the ground. The surfer stands (`RideSession.place` with `phase: 'standing', followSurface: true`; x is the white's end plus `along` times the wave's side, z the crest there plus `ahead`).
- **The surfer's switches:** the player's address, and on top of it `spec.trials.options`: `rollRead`, `ankleRead`, `swingAxis` and `bodyRead` on `board`, `bodyBank` on `hip`, and the stance (front foot by the side the wave runs).
- **What the hands and the balance do before the plan begins:** `spec.two` and `spec.stance` (`src/dev/faceDrive.ts`): Compress held, the stick toward the wave for the first turn. The plan begins at `spec.trials.body.from`.
- **What the body does:** `spec.trials.body`, five lists with one number a tick from `from` to `till`. In the step from tick k to k+1 the number of tick k+1 counts. Where they go in (`driveBody` of `src/dev/bodyPlan.ts`):
  - `rest`, rad, + toward the wave: the lean off the deck that the ankles hold on to; it takes the place of the balance's own command (`predictor.held[0]`), at most 0.25;
  - `twist`, N m, + turns the nose up the wave: the hips' torque on the board about its upright (`predictor.held[1]`);
  - `swing`, N m, + pushes the body away from the wave: the upper body's push to the side (`humanSwingStep`);
  - `legs`, 0 to 1.5: how far Compress is held (1 = all of it, up to 1.5 the tuck below it), in place of the button;
  - `along`, rad: how far the ankles' rest in pitch is moved, + toward the nose (`standingBody.restAsk`).
- **The table beside it** (`rides/*.table.json`): `S`, the ride itself tick by tick from the table's first tick `from`; `K`, a row for every three ticks, five numbers for each of 37 things; `names`, what the 37 things are and how much of each counts as 1; `high`, the wall's height it belongs to. On every tick: read the surfer (`sense`), take the ride's own tick from it (`off`), multiply with the row (`K`), and add the result, times what counts as 1 for that number (`lots`), to the plan's number, inside the balance's own limits. That is `answered` in `answers.ts`, ten lines. `sense` needs of the wave only where its crest, its foot and the white's end are at the board (`crestAt`, `footAt`, `front`, as `KeptWave` in `seaKeep.ts` reads them from the running sea's lanes).
- **Checking it:** `S` tells where the board has to be on every tick (its last things but nine are the place: along from the white, above the foot, in front of the crest). In a sea that the surfer pushes, and that is reckoned with other digits, the ride leaves the way a little and the table brings it back; without the table it falls within the second (below).

### For the test of the page's player: `rides/big1-33.7-falls.jsonl` with `rides/big1-33.7-falls.table.json`

All of Big 1's own water and nothing of a test wall, but **not a whole ride**: the nose comes 47 degrees up at 0.84 of the wall 2.33 s after the start, and the surfer falls 0.13 s later. Up to there it is what the player has to show.

- **The sea:** the Canyon, swell Big, seed 1, with the player's address and the final wall (`canyonFace=steep`, `steepPace=half`, `claude/canyon-steep-next` 0749d2fc4 or later; this branch has it). The surfer is put in when the sea's clock reads 33.7 s.
- **The place, in the sea's own metres:** x 18.42, z -105.35. The white's end lies at x 21.55 there, the crest at z -110.90; the wave runs toward -x. He goes 8.60 m/s over the ground, 53.4 degrees off the straight way to the beach, toward -x.
- **Put him in by the wave, not by the metres:** 3.13 m along from the white's end and 5.55 m in front of the crest there. The game takes the first 28 s of a Big sea (22 s of a Medium one) in steps of its own before it shows anything; reckoned that way the same wave has its white's end up to 0.23 m and its crest up to 0.15 m elsewhere, the height within 2 cm (measured on this wave from 33.5 to 45 s, one sea).
- **The recording it was ridden on** is that wave ten times a second, made with `keep.ts` on this branch (`SWELL=big SEED=1 TO=47`, wave 9). The game's own sea has every step, so the ride leaves its way by a little from the first tick on: that is what the table is for.
- **The table** reads from tick 6 to tick 195 (0.1 to 3.25 s after the start), at price 30. `S` tells where he has to be on every one of these ticks.
- **A ride alone falls sooner.** Nothing answers a mistake in it: a trace of 0.000000005 in the numbers was enough to end a whole ride 1.2 s after its top. In the page it always needs its table.

## Making a ride safer, and carrying it to another wall

- **From table to table** (`mended`). Beside the 37 things the table's making also measures what the surfer must not come to: how near the balance is to the game's own fall (`danger`, 1 is a fall), the posture, the weight on the feet, the nose at the top, the board on the water, the white behind him. What is over its limit costs; the change of all numbers and of the start that lowers the cost most is worked out backwards through the ride, inside the muscles' limits, and tried whole and in shares. One round takes 1.5 to 2 minutes on a recorded wave. A ride that falls can be mended too: the test ride goes on after a fall and counts it.
- **The walk** (`walk.ts`). The ride is ridden on a wall a little further on, held by its table; the best of 24 to 64 starts near by is mended there until it is whole; that is the ride for the next step. From the last two whole rides the next one is guessed as well (`further`).
- **What it reached on walls that keep their shape:** from 2.4 m whole on nine more walls down to 1.89 m (nose 47, down to 45 below level, danger 0.77). At 1.86 and 1.83 m the surfer fell 1.9 and 1.1 s after the top; not looked for further, the real wave went first.
- **On the way into the Canyon's own waves** (mixtures of the test wall's shape with the recorded wave, 26 December, 03:45 UTC). Since 04:19 UTC Big 1 is whole on all of it (next section).

| Wave, on the final wall (0749d2fc4) | from | whole with so much of the wave | nose | nearest to a fall (1 is one) |
| --- | --: | --: | --: | --: |
| Big 1, wave 9 | 33.7 s | 93 % | 47 | 0.66 |
| Big 1, wave 9 | 35.0 s | 89 % | 43 | 0.88 |
| Big 3, wave 7 | 42.2 s | 44 % | 55 | 0.62 |
| Big 2, wave 1, which no player sees | 6.9 s | 77 % | 48 | 0.79 |

- **Waves nobody can meet.** The game takes the first two periods of a sea before it shows anything: 28 s on Big, 22 s on Medium. Big 2's wave 1 (5.6 to 19.1 s) and Big 1's wave 5 (5.6 to 17.9 s) lie in these seconds. As walls to learn from they are as good as others; a ride for the owner has to come from a later one.
- **A trace in the last digit is a fall.** With one number a tick each number was read with 0.000000005 of its neighbour, and a ride and its replay were not the same ride any more. Whole rides counted as fallen, so the walks before 03:20 UTC took smaller steps than they had to. Now ride and replay agree to the last digit (4 of 4).
- **Watched longer.** A ride counts as whole when it is up 2 s after its highest nose. The first walks were watched just as long, and on Big 2 the ride fell at 2.02 s. The newer walks are watched to 2.6 s, or 2.2 s where the way there is the question.

## The first whole ride on the Canyon's own water

26 December, 04:19 UTC. Big 1, wave 9 of the recording, from 33.7 s of the sea's clock, on the final wall (0749d2fc4). It keeps the easier turn's line, not the owner's own test (65 degrees up, then 60 down).

- **It is one ride, found by a computer that knows the whole wave beforehand.** No hand steers it, and nobody has to see or feel anything in it.
- **On the game's own start of the same sea it was whole in 0 of 10 tries** (its table at two prices, put in at five moments) before it was carried over to that run of the wave and made whole there again. The two runs differ by up to 0.23 m along the wave and 0.15 m at the crest.
- **What he does:** 8.4 m/s at the start, 5.3 m in front of the crest and 3.7 m from the white's end, the nose 50 degrees off the beach. The nose comes 46 degrees up at 0.87 of the wall (1.97 m there), is below level 0.58 s later and 43 degrees below it on the way down. The wave's white reaches him 1.3 s after the highest nose.
- **How long he really stays up:** 2.45 s after the highest nose. From 2.15 s on the feet carry nothing any more.
- **It sits at an edge.** With its table, on its own recording, from 30 starts a tenth of the spread off (0.5 % of speed, 0.5 degrees, 3 cm) 17 are whole and all 30 come up; a third off 8 are whole and 24 come up. On the 2.0 m test wall a third off left 30 of 30 whole (counted before 03:20 UTC with the older replay).
- **On the exact water it is not whole yet** (26 December, 05:10 UTC, one ride each). The recordings hold the wave ten times a second. The same wave kept with every step and digit (`seaKeep.ts`) and read by the game's own water code throws him 0.5 s after the top, with the table and without it, the nose at 50 degrees both times.

What reaches its limit first: the ankles, 0.7 s before the highest nose, where the body has to be thrown into the lean for the turn up the wall (the board goes from 60 to 84 degrees off the beach in 0.3 s, at 6 m/s, and the feet then carry twice his weight). The legs are fully bent at the same moment. Speed is not what drives it: at the foot he has 6.4 m/s through the water, enough for 2.1 m of height, and the highest nose lies at 1.7 m. This is read from the ride's own rows, not tried yet with another start.

## What the turn needs, and what it doesn't

Measured on the ride at 46 percent of Big 1's wave (wall 2.06 m where it is climbed):

- **It comes out of the drop, not from the flat.** 1.7 s before the foot it goes 9.3 m/s over the ground, 5.5 m in front of the crest, 57 degrees off the beach. At the foot it still has 6.5 m/s through the water and points 59 degrees off the beach, with 5.1 m of green to the white. That is just enough to reach the top: seen from the wave there is next to nothing left up there. Afterwards it comes down with 11.9 m/s.
- **A turn lower on the wall is no safer.** On the 2.0 m wall the turn was brought down from 0.90 to 0.76 of the height. The time with little weight on the feet falls from 0.23 to 0.09 s, but the board slides more (7 to 32 degrees) and the door gets narrower: 24 of 30 starts a third off are whole at 0.86, 16 at 0.83, 13 at 0.76.
- **The door is wider the earlier the table begins** (same wall, turn at 0.86, price 30; 30 starts put in at that moment):

| Put in | a third off | half off | all of it |
| --- | --: | --: | --: |
| 1.7 s before the foot, out of the drop | 30 | 30 | 11 |
| 0.9 s before the foot | 26 | 26 | 7 |
| at the foot | 24 | 23 | 6 |

## What he does on the flat after the turn

Read from one ride, whole on 89 percent of Big 1's final wall (from 33.7 s), watched for 6 s. The table ends about a second after the highest nose; from there on the game's own balance rides.

| After the highest nose | nose | over the ground | what happens |
| --- | --: | --: | --- |
| 0.8 s | 41 below level | 6.0 m/s | he comes down the wall |
| 1.0 s | 36 below level | 10.6 m/s, straight to the beach | the white's end reaches him: he goes to the beach and it runs along the wave |
| 1.2 to 1.4 s | from there to 4 up | 10 m/s | on the flat, the nose comes up |
| 1.6 s | 20 up | 7.9 m/s | the board slows down hard |
| 2.0 s | 15 up | 5.3 m/s | the feet carry 0.02 of his weight |
| 2.4 s | | | he falls (lost board, posture) |

So the turn is whole by the line (2 s), and the hop on the flat is what a player would notice next. Nothing has been tried against it yet.

## The tools

- `wholeRide.ts`: a ride, a wall, when a ride is whole, steering with full knowledge. `answers.ts`: the table, and riding with it. `tables.ts`: the door. `walk.ts`: carries a ride from wall to wall with its table. `search.ts`, `settle.ts`, `grow.ts`: looking for rides and making them safer by steering.
- `shape.ts`: changes a whole ride wish by wish (a lower turn, less danger). `widen.ts`: one list of numbers made better for many starts at once. `tree.ts`: a family of whole rides over drawn arrivals (step B).
- `keep.ts`: keeps a recorded sea's steep waves. `keepWalk.ts`: runs a sea, keeps one of its waves and walks a ride into it, for a computer that has no recordings. `mixWave.ts`: a wave between two waves. `seaKeep.ts`: the game's own sea with a kept wave's wall. `walls.ts`, `climber.ts`, `table.mjs`: the walls of a sea and who could climb them. `seaWalk.ts`: the walk on a wave kept digit by digit, read by the game's own water code.
- `family.ts` (step C): what lies between whole rides. What the surfer sees at the bottom of the drop says how much each known ride counts; their numbers and tables are added up in these shares. Each ride can be left out and ridden by the others.
- `push.ts`: what another wall does to a whole ride, stretch by stretch, told by that ride's own table, with the water at the board and the wall there on both.
- `arrivals.ts` (steps A to C): the real surfers of step A's runs, taken over at the moment at which a known ride's table likes them best, on the recording of their own wave. `aim.ts`: looks on the recording for the hand that brings such a surfer from the face of the wave to a ride's beginning; a try costs a second there.
- `together.ts`: one plan and one table made better for many meetings at once, each with rules of its own. `keepTogether.ts`: the same (or `own.ts`, `later.ts`) for a computer that has no recordings. `ending.ts`: the hands after the plan.
- `later.ts`: a ride's start moved on purpose (later, further round, faster), and what that does to the time at the muscles' limits. `foresight.ts`: answers that look a second ahead inside the limits. `own.ts`: the table, the foresight and a plan of its own for each start, side by side.
- `around.ts`: a ride with its table from many starts near its own, on a recording or on the exact sea; the start with the most whole neighbours stands in the middle of its door.
- `join.ts`: a whole ride walked to one of the game's surfers who came by himself; wave, height and everything that is told of him change together in steps.
- `climbs.ts` (step A): many surfers on one running sea, each with a hand of its own, read at the wall's foot; `onSea.ts`: the wall as a surfer in the running sea meets it; `hands/`: how surfers are copied at the pop-up and the hands of the first turn's counts, from `claude/stand-depth`.
- `recount.ts`: counts told before 26 December, 06:13 UTC, ridden again from the same starts, by the old measure and by the stricter "up" of LINE.md side by side. `land.ts`: the end of a whole ride made to stand by that measure; the way up and the turn stay to the last digit.
- `kinds.ts`: every steep wall of a sea by how fast its water runs over the crest. `slowWall.ts`: a trial on the bench only, the same wall with slower water (`SLOWWALL`); without it nothing changes.
