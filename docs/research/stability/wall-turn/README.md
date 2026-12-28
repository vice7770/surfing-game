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

By the stricter "up" of 26 December, 06:13 UTC (LINE.md), the same ride with its table by the clock holds 19, 18 and 2 of 30 (by the old measure 22, 21 and 5 in those very rides). It is the only ride of the first ones that stands by it: 4.35 s after its highest nose, at most 6 cm under on the flat.

The best ride and rule of December 25 held 13 of 30 at a third, counted with that blow. All 30 come 45 degrees up in every row with the table at a third and at half. Of the nine lost at a third eight fall in the turn itself, about 0.3 s after the highest nose and still 14 to 22 degrees up, and one on the way down. Eight of the nine come in steeper than the ride did.

## To ride a stored ride again, also in the game's own picture

A line of `rides/*.jsonl` is one ride. What it holds, and what is done with it on every tick of 1/60 s:

- **The wave:** `at`. `{moment, high}` is a real wave of the Canyon from that second of the sea's own clock on; the file's name says which sea and which wave. `{height, through, peel, points}` is a wall that keeps its shape, `{from, share, ...}` a mixture of the two (`mixWave.ts`).
- **The start:** `spec.along`, metres along the crest from the white's end; `spec.ahead`, metres in front of the crest toward the beach; `spec.heading`, degrees off the straight way to the beach, turned to the side the wave runs; `spec.speed`, m/s over the ground. The surfer stands (`RideSession.place` with `phase: 'standing', followSurface: true`; x is the white's end plus `along` times the wave's side, z the crest there plus `ahead`).
- **The start with all its digits.** `start` in a stored ride of the running sea is the board's place in the sea's own metres, `x` and `z`, with the white's end and the crest beside it, printed by `place.ts` from a kept piece of that sea. Never round it, and don't take it from the first row of a ride on a recording: a recording has ten pictures of the water a second, in whole millimetres, and smooths between them. Measured on 26 December, 14:07 UTC, on the landed snap's own kept sea with the plan alone, one ride each: from x 18.35550150756836, z -105.37256297673639 they stand to the end of what was kept, 3.2 s after the highest nose (the running ride to the last digit); from the recording's place, 0.17 mm along the wave and 0.31 mm across, they fall 1.30 s after it; from the place rounded to a millimetre, 0.50 and 0.44 mm off, 1.78 s after it. These digits are where the ride's own surfer is PUT DOWN at the ride's moment, before the first step, on the bench and in the page's player alike; nothing has moved yet. The page puts another surfer on the wave one step earlier, for the camera and the drawn body, at the first row of the ride on the recording (x 18.35567, z -105.37287 for this ride: `bench.plan.rows[0]` of its film file); that one pushes the water for a step and is then replaced. So a film needs that pair too, with its five decimals: rounded to a millimetre the page's ride falls 1.5 to 1.8 s after the top (measured by the film's builder), presumably because the water has been pushed a third of a millimetre beside (worked out, not tested by itself). The page's player (`foundRide.ts`) reckons the place itself, from `spec.along` and `spec.ahead` on the wall that stands.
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
- **The place, in the sea's own metres:** x 18.42, z -105.35. The white's end lies at x 21.55 there, the crest at z -110.90; the wave runs toward -x. The surfer goes 8.60 m/s over the ground, 53.4 degrees off the straight way to the beach, toward -x.
- **Put them in by the wave, not by the metres:** 3.13 m along from the white's end and 5.55 m in front of the crest there. The game takes the first 28 s of a Big sea (22 s of a Medium one) in steps of its own before it shows anything; reckoned that way the same wave has its white's end up to 0.23 m and its crest up to 0.15 m elsewhere, the height within 2 cm (measured on this wave from 33.5 to 45 s, one sea).
- **The recording it was ridden on** is that wave ten times a second, made with `keep.ts` on this branch (`SWELL=big SEED=1 TO=47`, wave 9). The game's own sea has every step, so the ride leaves its way by a little from the first tick on: that is what the table is for.
- **The table** reads from tick 6 to tick 195 (0.1 to 3.25 s after the start), at price 30. `S` tells where they have to be on every one of these ticks.
- **A ride alone falls sooner.** Nothing answers a mistake in it: a trace of 0.000000005 in the numbers was enough to end a whole ride 1.2 s after its top. In the page it always needs its table.

## Making a ride safer, and carrying it to another wall

- **From table to table** (`mended`). Beside the 37 things the table's making also measures what the surfer must not come to: how near the balance is to the game's own fall (`danger`, 1 is a fall), the posture, the weight on the feet, the nose at the top, the board on the water, the white behind them. What is over its limit costs; the change of all numbers and of the start that lowers the cost most is worked out backwards through the ride, inside the muscles' limits, and tried whole and in shares. One round takes 1.5 to 2 minutes on a recorded wave. A ride that falls can be mended too: the test ride goes on after a fall and counts it.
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
- **What the surfer does:** 8.4 m/s at the start, 5.3 m in front of the crest and 3.7 m from the white's end, the nose 50 degrees off the beach. The nose comes 46 degrees up at 0.87 of the wall (1.97 m there), is below level 0.58 s later and 43 degrees below it on the way down. The wave's white reaches them 1.3 s after the highest nose.
- **How long they really stay up:** 2.45 s after the highest nose. From 2.15 s on the feet carry nothing any more.
- **It sits at an edge.** With its table, on its own recording, from 30 starts a tenth of the spread off (0.5 % of speed, 0.5 degrees, 3 cm) 17 are whole and all 30 come up; a third off 8 are whole and 24 come up. On the 2.0 m test wall a third off left 30 of 30 whole (counted before 03:20 UTC with the older replay).
- **On the exact water it was not whole** (26 December, 05:10 UTC): the recordings hold the wave ten times a second; the same wave kept with every step and digit (`seaKeep.ts`) and read by the game's own water code threw them 0.5 s after the top. A start close by was whole there; that is the ride of the next section.
- **By the stricter "up" it is not whole at all:** they stand 1.92 s, and none of the 17 and 8 starts counted above does better.

What reaches its limit first: the ankles, 0.7 s before the highest nose, where the body has to be thrown into the lean for the turn up the wall (the board goes from 60 to 84 degrees off the beach in 0.3 s, at 6 m/s, and the feet then carry twice their weight). The legs are fully bent at the same moment. Speed is not what drives it: at the foot they have 6.4 m/s through the water, enough for 2.1 m of height, and the highest nose lies at 1.7 m. This is read from the ride's own rows, not tried yet with another start.

## The ride in the game's own running sea

26 December, 06:02 to 07:20 UTC. Big 1 as the game starts it, wave 7, from 33.7 s, with the surfer pushing the water, played by the page's own player (`FoundHand` on `claude/turn-film`). Found by a computer that knows the whole wave; it moves the body itself, not a stick, and the surfer is put on the wave standing, at the top of the drop: 8.8 m/s, 49 degrees off the beach, 5.1 m in front of the crest, 3.4 m along from the white's end.

- **The turn:** the nose comes 48 degrees up 2.30 s after the start, at 0.84 of the wall (1.87 m there), is below level 0.65 s later and 44 degrees below it 0.9 s after the top. Below 60 on the way down, so it is the easier turn, not the owner's own test.
- **Three rides with the same turn, one landing better than the other.** All in the running sea, one ride each:

| | `big1-game-33.7-whole` | `-stands` | `-stands2` |
| --- | --: | --: | --: |
| stands after the highest nose, stricter "up" | 1.93 s | 2.52 s | 2.58 s |
| body / deck past 45 degrees for good, as the page's tool reads it | 1.70 / 1.93 s | 2.63 / 2.60 s | never before the fall |
| the game counts the fall | 2.92 s | 3.00 s | 2.72 s |
| the board's middle under water at the wall's foot, at most (the first read in the page, the others on the exact water) | 19 cm | 18 cm | 17 cm |

- **Round it, on the exact water** (72 starts within 2 % of speed, 2 degrees, 0.3 m along and 0.2 m in front; the ride as the first of them): the first ride 12 of 72 by the old measure and 0 by the stricter one; of 12 starts a tenth of that close by 12 and 0.
- **Round the last one** (26 December, 07:50 and 08:00 UTC, exact water, the stricter "up" of 2 s, a table joined from the first ride's rows up to 0.7 s after the top and its own after that): of the 72 starts of that ring 13 stand; two thirds as far off 20, one third 34. All but five come 45 degrees up; who fails falls within half a second of the top.
- **Its middle lies 1 degree nearer the beach than the ride itself.** The same 72 starts two thirds off, but round a start with the nose 1 degree less far round: 33 stand, not 20, and all 72 come 45 degrees up. With the ride's own table, measured on the exact water, 11 of these 72. So the next ride is looked for with its middle there.
- **A table that holds on the bench may fail in the sea.** With a table measured quickly on the exact water the second mended ride stood from 11 of 12 starts close by, and in the running sea the surfer fell 0.12 s after the top: their own water differs by a centimetre or two there, and the answers between 2.0 and 2.3 s were too coarse. With the first ride's rows for the way up and its own for the landing (`rowsFrom.ts`) it stands. So the running sea has the last word on every ride.

### The same sea again, to the last digit

Until noon of 26 December a ride on the kept piece of a running sea was not quite the ride in that sea: a snap lay 8 cm off at the highest nose and 16 cm a quarter of a second later. One thing at a time (`apart.ts`; one ride, the plan alone, highest nose at 2.28 s; how far the body's middle is off, cm):

| the sea's step kept | the wall worked out | at 2.0 s | 2.25 s | 2.5 s | 2.75 s |
| --- | --- | --: | --: | --: | --: |
| after the surfer's push | for every place | 2.5 | 7.8 | 15.9 | 25.9 |
| after the push | once for every 7 cm, as the game does it | 0.1 | 0.4 | 0.9 | 1.3 |
| before the push | for every place | 2.4 | 7.6 | 15.5 | 25.4 |
| before the push | in the game's cells | 0.2 | 0.5 | 0.9 | 1.4 |
| before the push, and the surfer put on the water as there | in the game's cells | 0 | 0 | 0 | the same fall in the same tick |

- **The cells did it** (`PhysicalSurfWater.steepCell`, a saving of the game's runner that the kept sea didn't have).
- **The push of the tick that is ridden makes no difference.** The board pushes the water at the end of its tick, and the next step of the kept sea has that push in it.
- **The rest was the start.** A board that is put on the water takes the water's flow with it, and in the running sea another surfer had just pushed that water: half a millimetre a second.
- **What it says of the ride:** a mistake grows tenfold in half a second on the way up and round the top (0.04 cm at 1.75 s, 0.4 cm at 2.25 s). The numbers alone can't be handed to a player; something has to answer.

So a ride is looked for on the sea that the ride before it has pushed, and ridden in the running sea again. A table measured on that sea holds the turn in the running one (45 below after 0.37 s, 30 above to 30 below in 0.17 s, 93 in the quickest quarter second as the beach sees it); measured on the small recording it had stopped at 20 below.

### What makes the landing stand

- **Why the first ride tipped over.** Its plan steered 2.3 s past the top, and nothing asked it to keep them upright. After the landing the upper body was at its limit, the hips pushed with all they had for 0.4 s, the nose rose to 22 degrees and the speed through the water fell from 9 to 7 m/s in a tenth of a second.
- **Bit by bit.** First only the landing is planned, to 1.3 s after the top, and the game's own balance rides on behind it; then the plan's end goes on in steps of 0.2 to 0.3 s, each watched only 0.4 s further (`stages` in `land.ts`). One mending over the whole time gets stuck: what comes after a tip-over drowns everything else.
- **What is asked for:** body and deck near upright, the nose between 8 below and 9 above level, the board's middle near the surface.
- **How deep.** The surfer comes to the flat at 10.6 m/s with up to twice their weight on the feet, the board lies nearly level and meets the water at 1 to 3 degrees: too little to carry that, so it goes under as a whole (17 cm, 1.3 to 1.6 s after the top) and then the nose comes up. Tried against it: three mendings with a price on the depth, and 172 other landings (the weight less far forward or back in three stretches, 64 ways; the weight later and the legs straighter, softer or more bent in three, 108). None costs less than the one that is there, and none that stands is less deep. A search by drawing (325 whole landings, on the exact water) brought 15 cm for 17 and nothing better. The white's end reaches them at the same moment.

## The walls: how fast their water is, and who meets them

26 December, read with `kinds.ts` from the sea as the game starts it: every steep wall of Big 1 and Big 2 (28 to 205 s), Medium 1 (22 to 205 s) and Medium 2 (22 to 100 s) that stood a second or longer. Water over the crest is what the wave itself sees; the ride that stands has 0.8 m/s there, and the turn alone was whole on test walls of 2.0 m up to 1.85 m/s and of 2.4 m up to 1.4 (walks of the other computer; there the walks ended, not the surfer: they looked only 1.25 s after the top, where the line allows 1.5 s for the nose, and all but a few of the rides that weren't whole still stood when the look ended).

| Pace of the crest | walls | wall, middle value | over the crest, middle value | a second or more at 1.5 m/s or less | three seconds or more | met by one of the game's surfers (the first three seas) |
| --- | --: | --: | --: | --: | --: | --: |
| up to 5.2 m/s | 27 | 1.36 m | 0.7 m/s | 27 | 25 | 1 of 23 |
| 5.2 to 6.2 m/s | 8 | 1.56 m | 2.4 m/s | 6 | 2 | 4 of 8 |
| over 6.2 m/s | 14 | 1.96 m | 2.8 m/s | 5 | 0 | 7 of 12 |

- **The pace decides, not the trough.** 13 walls stand in a trough (their foot 0.4 m or more under the still water, 1 m/s or more flowing back in front of them), 12 of them slow ones. But the slow walls that stand in none are as slow at the top.
- **Our surfers stand up on the fast waves.** The slow walls belong to low waves: they pass the place where the game puts the surfer without breaking and whiten further in.

**The wall's water at a real face's pace** (LINE.md, 08:10 UTC; the water adviser's change (c), `SLOWWALL=face`, a trial on the bench only). The game reckons the wall's water from the pace of its half height; the trial holds that pace at the flow at the foot + root(g x all the water under the crest) where it is higher. Shape, height, time and pace of the wall stay. Middle values, m/s, today and in the trial:

| Pace of the crest | at 0.8 of the height | over the crest | a second or more at 1.5 m/s or less | three seconds or more |
| --- | --: | --: | --: | --: |
| up to 5.2 m/s (27) | 2.0 and 1.8 | 0.7 and 0.7 | 27 and 27 | 25 and 26 |
| 5.2 to 6.2 m/s (8) | 3.5 and 1.8 | 2.4 and 0.8 | 6 and 8 | 2 and 7 |
| over 6.2 m/s (14) | 4.0 and 2.0 | 2.8 and 1.0 | 5 and 14 | 0 and 12 |

The high walls themselves still run about 2.5 m/s faster over the ground than the pace this water is reckoned from. Square to the wall that changes nothing (there the water always moves as the wall does); up the wall, seen from the wall, the water of the trough comes in that much faster: on walls 16 and 19 of Big 1 6.3 to 7.1 m/s at 0.3 of the height, 5.1 to 5.6 at half of it and 1.8 to 2.8 at 0.8, where the water adviser reckons 4.7, 3.6 and 1.8 for a real wave of that height. So the 1.8 m/s of the test walls, whose crest and water have one pace, can't be laid over it. (This paragraph said until 08:58 UTC that the crest outruns its water; that was wrong, LINE.md, "Beside part 3".)

**The same surfers in that water** (LINE.md, 08:10 UTC, part 2; today's rides again, same sea, same keys; 118 different surfers who meet one of these eight walls today; "the same" is less than 0.25 s, "as high" less than 0.10 of the height):

| | surfers | fall sooner | later | the same | higher | less high | no longer in front of it |
| --- | --: | --: | --: | --: | --: | --: | --: |
| Big 1, wall 16 | 20 | 4 | 3 | 13 | 1 | 0 | 1 |
| Big 1, wall 19 | 4 | 1 | 1 | 2 | 0 | 0 | 0 |
| Big 2, wall 13 | 25 | 1 | 4 | 20 | 0 | 2 | 1 |
| Big 2, wall 21 | 15 | 1 | 1 | 13 | 1 | 2 | 0 |
| Big 2, wall 33 | 2 | 1 | 1 | 0 | 0 | 0 | 0 |
| Big 2, wall 54 | 3 | 0 | 0 | 3 | 0 | 0 | 0 |
| Medium 1, wall 14 | 27 | 2 | 6 | 19 | 4 | 0 | 0 |
| Medium 1, wall 16 | 22 | 2 | 5 | 15 | 0 | 0 | 0 |
| **all** | 118 | 12 | 21 | 85 | 6 | 4 | 2 |

- Nobody drops to the foot who wasn't there. Half the height or more: 23 of 118 today, 27 in the trial; the top quarter: 10 and 13.
- All 1080 surfers of these runs: fallen before 20 s 835 and 836, up at 5 s 737 and 737, at 12 s 465 and 456.
- **Nobody steers up.** These hands ride along the foot, and there the slower water at the top does nothing for them, nor against them.

### The found turn in that water, on its own wave

26 December, 09:57 UTC, on the recording of Big 1 wave 7 from 33.7 s (LINE.md, 08:10 UTC, part 3, its first half). **Whole by the line for the turn alone, only just:** nose 46 degrees up at 0.80 of the wall, slide 13, 20 below level 0.98 s after the top, lowest 29 below, on their feet 1.20 s. Then the posture is lost, just as the white passes them (1.15 s after the top). In today's water the same ride stands 2.5 s. One ride, ridden again by three programs; not in the running sea.

What each wall's water does, seen from the wall itself (up the wall, m/s, 2.5 m ahead of the white's end, `upflow`):

| | pace over the ground | at 0.3 of the height | at 0.5 | at 0.8 |
| --- | --: | --: | --: | --: |
| its own wave, 34 to 37 s, wall 1.8 to 1.9 m, today | 4.0 to 4.7 | 4.0 to 4.8 | 2.8 to 3.9 | 0.7 to 1.9 |
| the same in the trial | | 4.0 to 4.6 | 2.8 to 3.6 | 0.7 to 0.9 |
| wall 19, 71.8 to 76.5 s, 2.1 to 2.3 m, today | 7.4 to 7.7 | 7.0 to 7.6 | 6.3 to 7.0 | 5.1 to 6.0 |
| the same in the trial | | 6.1 to 6.7 | 4.6 to 5.4 | 1.5 to 2.7 |
| wall 16, 61.8 to 63.8 s, 1.7 to 2.0 m, today | 6.5 to 6.7 | 5.6 to 6.3 | 4.9 to 5.5 | 3.8 to 4.2 |
| the same in the trial | | 5.4 to 5.9 | 4.5 to 4.7 | 2.4 to 2.9 |

- **At home the trial changes little:** its wave is a slow one, and only the uppermost part of the wall gets slower. The way to the high walls is longer than that: 1.5 to 2 m/s more up the lower half.
- **What held it up for two hours was the search, not the water.** It looked only 1.25 s after the top; the body's numbers ended there, and the game's balance took over from a body that was already lost; and the rules of a round were measured quickly, which points the wrong way where the numbers lie at their limits. Now a ride is watched until its nose is down (1.55 s at the most), a ride counts only until the surfer is lost (so a round works on what threw them), and a round that finds nothing is measured fully. From 53 percent of the change to all of it: 6 minutes.

### Where along the wave the wall is steep, and who gets there

26 December, 16:40 UTC, read from the whole-sea files of the other computer (`climbs.ts`; Big 2 to 4 and Medium 1 to 3, today's water, eight starts, 37 hands).

**The steep shape is short.** Ten times a second in front of every wall that stood at 0.8 of its shape or more 2 m from the white's end (4,813 rows): share of the full steep shape at the surfer's own place.

| metres along from the white's end | 0 to 1 | 1 to 2 | 2 to 3 | 3 to 4 | 4 to 5 | 5 to 6 | 6 to 7 | 7 to 8 | 8 to 9 |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| middle value | 0.99 | 0.99 | 0.97 | 0.93 | 0.87 | 0.76 | 0.66 | 0.55 | 0.38 |
| a tenth is under | 0.87 | 0.85 | 0.85 | 0.85 | 0.78 | 0.64 | 0.53 | 0.40 | 0.29 |

Past 10 m nothing of it is left, only the sea's own face (17 to 32 degrees). The found ride goes along 3.4 to 4.3 m from the white.

**The surfers who start 35 to 60 m further along trim beside the wall, but too far from the white.** At speed, with the nose 45 to 70 degrees off the beach and 3 m of green or more, 317 rides come by on 21 waves. Laid beside the found ride's first second (7.9 m/s and 5.6 m in front of the crest when they are put down; 6.2 m/s and 3.5 m one second later, where the body's plan begins) they stand where it starts: in the middle nearest to its moment 0.15 s, 10 % faster, 2 degrees further round, 3 cm off in the distance to the crest. But in the middle they are 12 m along from the white (a tenth within 5 m). Within 2.5 to 4.7 m of it, nose 45 to 65, crest 3 to 6.5 m behind, 7.2 m/s (Medium 6.4) or more, somebody comes on 7 waves of all eight files, with no hand on more than 2. From 35 m further along that is 4 of 14 waves for any hand at all, from 40 m 2 of 4, and again no single hand on more than 2.

So two things are missing between the trim and the turn, not one: the place along the wave (the white has to be let nearer, by about 8 m in the middle), and then the found ride's first second. The first report of 16:29 UTC named only the second.

**The white is not slower than the surfer.** A trial of the second copies (`climbs.ts`, `FLICKS`; Medium 1, waves 3 and 4 from 35 m further along, from 16:53 UTC on, read at 17:03 before its last copies had ended; not a count): from the moment of the copy, 14.7 to 16.4 m from the white, its end runs 6.3 m/s along the wave in the middle of the copies, a surfer who lets it come 1 to 2 m/s. It is there after some 2.5 s, so waiting is no stall. What suffers is the balance: turned back toward the white its reserve falls to 0.14 in the middle. Two copies of wave 4 come within twice the gate's box round a moment of the found ride's first second (1.5 and 1.7 times the box), with a least reserve of 0 and 0.13; the line asks for 0.3.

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

These are counts by the old measure. By the stricter "up" all nine are 0 of 30: the surfer stands 1.7 to 1.8 s in them. The turn is as safe as the table says, the landing isn't.

## A snap, not a float (26 December)

The owner saw the film of the turn above and calls it a floater: "THere is no fast turn on the top, just a flouting sliding movement." What a snap is now stands in LINE.md (six lines, with clip 53's row). The owner's recipe: compress, press the back of the board with the foot, turn the body very fast, fall on the right side.

**Two rides beside each other**, every tenth of a second (`steps.ts`). Shoulders: + wound up toward the way up the wave, - thrown over. Weight: 1 is their own.

| s from the highest nose | -0.6 | -0.4 | -0.3 | -0.2 | -0.1 | 0 | 0.1 | 0.2 | 0.3 | 0.4 | 0.5 |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| **the snap of the 2.4 m test wall**: shoulders | 46 | 52 | 49 | 32 | 0 | -32 | -48 | -48 | -22 | 27 | 52 |
| weight on the feet | 1.1 | 1.7 | 1.9 | 1.8 | 1.0 | 0.9 | 0.8 | 0.6 | 0.4 | 0 | 0 |
| legs folded (1 all, 0 not) | 1 | 1 | 1 | 0.8 | 0.1 | 0.2 | 0 | 0 | 0.1 | 0 | 0 |
| body over the feet, m | 0.63 | 0.57 | 0.55 | 0.56 | 0.61 | 0.67 | 0.72 | 0.77 | 0.82 | 0.87 | 0.90 |
| tail pressed, ankles, rad | -0.05 | -0.08 | -0.20 | -0.19 | -0.24 | -0.29 | -0.30 | 0.04 | 0.24 | 0.12 | 0.15 |
| **the float on Big 1's wall**: shoulders | -19 | -37 | -53 | -51 | -51 | -50 | -50 | -41 | -14 | 16 | 35 |
| weight on the feet | 1.0 | 1.1 | 2.2 | 2.2 | 1.2 | 0.3 | 0.3 | 0.5 | 0.3 | 0.4 | 0.5 |
| legs folded | 1 | 0.8 | 0.4 | 0.9 | 1 | 0.8 | 0.9 | 1 | 0.9 | 0.8 | 1 |
| body over the feet, m | 0.66 | 0.61 | 0.59 | 0.64 | 0.69 | 0.68 | 0.68 | 0.71 | 0.75 | 0.76 | 0.74 |
| tail pressed, ankles, rad | -0.03 | 0 | -0.01 | -0.05 | 0.01 | -0.29 | -0.24 | -0.30 | 0.30 | -0.17 | -0.30 |

In the snap the shoulders go up the wave with them, fly over while the feet still carry one to two body weights, and are stopped at the hips' limit just as the board gets light: that stop and the swing back turn the board, one after the other and both the same way. In the float they are over already at the foot of the wall, so that only the swing back is left. And its legs stay folded.

**One step taken out of the snap at a time** (`moves.ts`; one ride each, by the clock, nothing answers; the ride is the same up to the change):

| What is taken out | nose at its highest | 45 below after | 30 above to 30 below | quickest quarter second | above the crest |
| --- | --: | --: | --: | --: | --: |
| nothing | 62 | 0.42 s | 0.17 s | 81 | 0 |
| compressing (legs half folded all the way) | 48 | 0.50 s | 0.30 s | 66 | 0 |
| the legs' push (they stay folded through the turn) | 66 | never | never | 49 | 0.92 s |
| the weight on the tail | 50 | 0.37 s, and spins on to 160 | 0.18 s | 86 | 0 |
| the throw (shoulders stay wound up) | 41 | 0.57 s | 0.37 s | 53 | 0 |
| the swing back after the throw | 62 | 0.62 s | 0.32 s | 54 | 0 |
| the fall to the new side (the lean stays) | 69 | never | never | 53 | 0.80 s |

**Without the legs' push, or without the fall to the new side, the same ride is a float over the crest.** Without the weight on the tail the nose doesn't come up as far and the board spins out. The throw is worth a third of the pace.

**The other way round it can't be told**: in the float one step moved at a time (tail pressed from -0.4 s; shoulders 0.1, 0.2, 0.3 and 0.4 s earlier; legs open from -0.2 s; lean 0.05 and 0.1 s earlier; three steps together) made no turn quicker (the quickest quarter second 15 to 39 degrees, 39 without a change) and the surfer lost their balance 0.1 to 0.9 s after the top. The shoulders are on the other side there, so there is nothing to throw. The game's own press of the back foot changes nothing in these rides, because the plan stands in the place of the balance that it works through.

**How few numbers would do** (`few.ts`; `b2`, below, on its own recorded wave, 26 December, 14:16 UTC). From 0.6 s before to 0.5 s after the highest nose one list at a time is told by a few numbers with straight lines between them, the others stay as found, and the ride's table answers for what is missed. One ride each. "Kept" is lines 2, 3 and 5.

| the list | the fewest numbers that keep the turn | the row then: nose, 45 below after, quickest as the board turns | one step fewer |
| --- | --: | --- | --- |
| ankles, tail or nose | 1 (its mean) | 58, 0.38 s, 87 | |
| hips' twist | 1 (its mean) | 59, 0.40 s, 80 | |
| legs | 5 (every 0.275 s) | 60, 0.40 s, 85 | 3: never 45 below |
| ankles, across | 6 to 7 (every 0.2 s) | 58, 0.40 s, 82 | 5: falls after 0.37 s |
| the body's lean | 6 to 7 (every 0.2 s) | 60, 0.42 s, 82 | 5: nose 51, falls after 0.27 s |
| shoulders | 12 (every 0.1 s) | 58, 0.42 s, 79 | 6 to 7: nose 56, never 45 below |
| nothing changed | | 59, 0.38 s, 82 | |

- The shoulders are the list that has to be told finest: their throw and the swing back are over in 0.4 s.
- All six at once, a number every 0.1 s: nose 60, the quickest quarter second 75, but the nose stops at 36 below. The small misses add up; numbers looked for again at these knots weren't tried.
- None of these rides stands 2 s: they fall 0.3 to 1.3 s after the top. The landing belongs to the turn it was found with.
- With nothing answering, the lean needs more than a number every 0.1 s (the nose never comes 45 below); each of the other five keeps the turn with a number every 0.1 s, and with the ankles across told like that the ride still stands 2.3 s.

### The same turn on lower walls and on the game's own wave

"As the beach sees it" is the nose's angle up from the water in the picture that the beach has of it, at 0, 0.05, ... 0.4, 0.5 and 0.6 s after the highest nose. The quickest quarter of a second stands beside it as the beach sees it, and in brackets in space. Each line is one ride.

| On | as the beach sees it | 45 below after | 30 above to 30 below | quickest quarter second | stands |
| --- | --- | --: | --: | --: | --: |
| clip 53 | 83 72 55 32 12 -18 -45 -58 -63 -68 | 0.30 s | 0.12 s | 117 | |
| the film the owner calls a floater | 48 46 43 38 33 29 25 22 19 13 | 0.86 s | 0.55 s | 56 | 2.6 s |
| the test wall, 2.3 m | 61 58 49 37 25 10 -7 -26 -46 -69 -66 | 0.40 s | 0.18 s | 87 (80) | |
| the test wall, 1.87 m | 64 61 51 36 17 -4 -24 -41 -59 -81 -93 | 0.37 s | 0.17 s | 95 (90) | 0.8 s |
| Big 1's wave 7 as recorded, corrected water, the turn alone | 59 54 42 28 10 -8 -22 -37 -51 -55 -54 | 0.38 s | 0.18 s | 80 (76) | 0.7 s |
| the same with the landing's beginning | 60 55 44 29 10 -10 -26 -44 -62 -67 -63 | 0.37 s | 0.17 s | 92 (83) | 1.1 s |
| that ride unchanged in today's water | 59 54 42 26 5 -15 -31 -47 -65 -70 -68 | 0.35 s | 0.15 s | 91 (84) | 0.8 s |
| **Big 1's wave 7 as recorded, today's water, landed** (`rides/big1-33.7-snap-stands.jsonl`) | 59 57 46 31 12 -10 -28 -45 -64 -71 -66 | 0.35 s | 0.15 s | 95 (87) | 2.3 s |
| the game's running sea, the turn alone (`rides/big1-game-33.7-snap.jsonl`) | 58 56 48 37 23 7 -7 -21 -36 -54 -64 | 0.45 s | 0.20 s | 73 | 0.6 s |

- **The wall's height is no limit** from 2.4 m down to 1.87 m, the height of the wave that the owner's film was made on.
- **Today's water is enough.** The turn needs no corrected water (`steepPace=face`): it comes out a little quicker without it.
- The ride that lands is one degree short of the first line (59, asked: 60).

**From the test wall to the wave** in steps of the mixed wall (`mixWave.ts`): 20, 50, 72 and 88 percent of the recorded wave, then the wave itself. On the steps the table of answers carried the ride on; the last step, to a wave that moves and changes by itself, was made by many tries.

### How a landing is found: many tries

Mending by the table (`answers.ts`, `walk.ts`) makes a ride that nearly stands stand. It can't find a landing that isn't there yet: 2 to 3 percent a round. `seek.ts` tries instead. What is added to the body's numbers at knots 0.08 s apart is drawn by chance, 24 rides a round, and the middle and the spread of the next round come from the better half of the last (CMA-ES with a spread of its own for every number). The part of the ride that is good already stays to the last digit and isn't ridden again (`keep`), so a round takes a second or two. After 16 rounds without anything better it begins again round the best ride, half as wide.

The later the landing, the harder it is to find at once. So it goes in steps: up to 0.8 s after the highest nose, then 1.0, 1.35, 1.75 and 2.2 s, each from the ride the step before left. In today's water the last three steps took 1.9 minutes and about 510 rides on one process.

### Why they fell after the turn, and what lands them

**Past the board.** From 0.25 to 0.7 s after the highest nose the body falls nearly freely (up at 1.2 m/s, then down at 4.6 m/s), while the rising water holds the empty board up in the wall. So the body drops past the board and is laid flat beside it (lean 59, then 109 degrees). What cured it: the body's lean is asked for by the clock (56 degrees at 0.4 s, 48 at 0.5, 40 at 0.6, 35 at 0.7) and some weight has to stay on the feet.

**Under the nose.** With that they stood for 1.1 s. At the wall's foot two body weights press the board 11 to 14 cm under, the nose goes on sinking (8 below level at 0.95 s, 19 below at 1.3 s), the tail comes out and they fall over it. What cured it: the nose is asked to come up to 7 below level by 0.85 s and to stay there, with the board no deeper than 9 cm.

| s after the highest nose | 0.4 | 0.5 | 0.6 | 0.7 | 0.8 | 0.9 | 1.0 | 1.2 | 1.4 | 1.6 | 1.8 | 2.0 | 2.2 |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| weight on the feet | 0.3 | 1.1 | 1.2 | 2.0 | 1.6 | 1.1 | 1.2 | 1.2 | 1.3 | 1.3 | 0.9 | 0.9 | 0.8 |
| body's lean, degrees | 53 | 50 | 39 | 24 | 9 | 13 | 15 | 3 | 23 | 23 | 19 | 15 | 31 |
| nose above level, degrees | -43 | -45 | -34 | -22 | -10 | -4 | -2 | 1 | 13 | 14 | 7 | 5 | 9 |
| legs folded (1 all, 0 not) | 0.7 | 0 | 0.1 | 0 | 0.5 | 0.8 | 1 | 0.4 | 1 | 0.9 | 1 | 1 | 1 |

They come down with long legs and fold them as the board takes the weight, from 0.7 s on. The surfer of clip 53 folds them sooner, from about 0.17 s on, and is deep by 0.33 s; that way is being tried too.

### Landed in the game's own running sea, and how little it takes to lose the landing

26 December, 12:48 UTC. `rides/big1-game-33.7-snap-lands.jsonl`: Big 1 as the game starts it, from 33.7 s, wave 7 (1.87 m), today's water, the body's numbers alone, nothing answers. One ride, ridden three times in three programs on one version of the code (to the last digit the same, 331 ticks), and once on the code of the wall's newest version (`claude/canyon-steep-next` f6240882f; the same to the last digit too).

- As the beach sees it: 59 55 44 31 15 -2 -17 -33 -50 -57 -63 (0.5 s) -61. 45 below after 0.40 s, 30 above to 30 below in 0.18 s, the quickest quarter second 81 (75 in space), the tail in the water, never above the crest. Lines 2, 3, 5 and 6 of the snap are kept; line 1 misses one degree (59, asked: 60) and line 4 nine (81, asked: 90).
- They stand 3.5 s after the highest nose by the strict measure; the game's own fall comes 4.9 s after it, slow, on the flat.
- **All six lines** are kept by a ride on the same wave as recorded (12:47 UTC, one ride, 13 minutes of tries on one process): 60 59 48 35 17 -4 -21 -39 -59 -73 -69, 45 below after 0.37 s, 0.17 s, 94 (85), and they stand 2.9 s.
- With the wall's water a real face's pace (`steepPace=face`), the same numbers, one ride: the turn stays (59 up, 45 below after 0.42 s, 0.22 s, quickest 77), the landing is lost 0.38 s after the top.

**It is a landing by luck of one run.** Up to the highest nose the plan is firm: what is off by a two-thousandth of a millimetre at the start is off by half a millimetre there. From there on it grows by a factor of 2.7 every 0.2 s. So a ride counts as landed only if it also stands with the board a tenth of a millimetre, a millimetre and a centimetre aside at the start (the coordinator, 13:00 UTC).

`startOff.ts` with `CAUSES=1`, on that ride's own sea, 12:54 to 12:57 UTC; "stands" is two seconds after the highest nose by the strict measure, "turn" is lines 2, 3 and 5. Ten rides a cause, spread evenly up to the whole amount to both sides.

| The start is off by | alone: stands | alone: turn | with its table: stands | with its table: turn |
| --- | --: | --: | --: | --: |
| nothing | 1 of 1 | 1 of 1 | 1 of 1 | 1 of 1 |
| up to 1 % of the speed | 0 of 10 | 3 | 0 of 10 | 5 |
| up to 1 degree of the way | 0 of 10 | 4 | 2 of 10 | 8 |
| up to 10 cm along the wave | 0 of 10 | 6 | 1 of 10 | 6 |
| the hand up to 1/60 s late or soon | 0 of 10 | 0 | 0 of 10 | 6 |
| all four, each up to a third | 0 of 24 | 3 | 1 of 24 | 14 |

The table holds the climb (nose 57 to 60 at the top) and about half to most of the turns. It doesn't hold what comes after the top.

### Why a centimetre was enough to lose it: the fall test sleeps while the feet are light

The game asks for a fall with `capture()` in `src/physics/humanBalance.ts`: is the body so far beside the board, and on its way there so fast, that no answer of the feet can catch it (1 is a fall). While the feet carry less than a fifth of the weight it isn't asked and keeps its last answer. In the turn they carry 5 to 20 percent from 0.24 to 0.47 s after the highest nose. `dark.ts` asks it all the same, on a copy: asleep it would have said up to 1.26.

The ride with all six lines (12:47 UTC) went past a fall by a hair there: at 0.39 s its feet carried 0.19 of the weight, the test slept. Started 1 cm aside they carried 0.22, the test woke and called the fall at 0.40 s. So the search now watches what the test would say asleep (`dark` in `answers.ts`, times the load over a fifth) and keeps it under 0.4 from the highest nose to 0.7 s after it. The first ride found that way, `n4b` (13:42 UTC, recorded wave, 5.5 minutes on one process): 59 57 48 35 17 -3 -20 -35 -53 (0.4 s) -68, 45 below after 0.38 s, 0.18 s from 30 above to 30 below, 87 degrees in the quickest quarter of a second as the beach sees it, standing 2.5 s.

| `n4b`, recorded wave, 6 starts a size | 0.1 mm aside | 1 mm | 10 mm |
| --- | --: | --: | --: |
| alone: stands 2 s | 3 of 6 | 1 | 0 |
| with its table: stands 2 s | 6 of 6 | 6 | 6 |

The turn (lines 2, 3 and 5) was kept in all of these 36 rides. By the table's own rules what is off grows at the worst 350,000 times from the highest nose to 2 s after it when nothing answers, and 4 times with the table.

**What the hand has to know for it** (`holds.ts` with `KNOWS=1`; the ride `w4` below with its table, recorded wave, 1 cm aside, 6 starts each, 14:05 UTC). One kind of thing at a time is taken out of what the hand feels:

| the hand doesn't know | stands 2 s | the turn |
| --- | --: | --: |
| nothing is missing | 6 of 6 | 6 |
| the weight on the feet | 6 | 6 |
| the place on the wall | 4 | 6 |
| where the body is over the board | 0 | 6 |
| the way through the water | 0 | 6 |
| its own muscles (what is under way in them) | 0 | 5 |
| the board's lie | 0 | 4 |
| how fast the body moves over the board | 0 | 0 |
| how fast the board turns | 0 | 0 |

With only one of these kinds nobody stands (0 of 6 each). So a hand can do it with what a surfer feels in their own body and under their feet; where on the wall they are matters little once the turn has begun, for a centimetre.

**Widened for eight starts at once** (`seek.ts` with `views`: the same numbers and one loudness for each part of the table, looked for from eight starts together; `w4`, 13:57 UTC, 3.5 minutes on two processes, recorded wave). Check 2, with the table; stands is 2 s by the strict measure:

| The start is off by | `n4b`: stands | turn | `w4`: stands | turn |
| --- | --: | --: | --: | --: |
| up to 1 % of the speed | 0 of 10 | 10 | 6 of 10 | 10 |
| up to 1 degree of the way | 2 of 10 | 10 | 5 of 10 | 10 |
| up to 10 cm along the wave | 5 of 10 | 10 | 10 of 10 | 10 |
| the hand up to 1/60 s late or soon | 0 of 10 | 8 | 0 of 10 | 9 |
| all four, each up to a third | 3 of 24 | 22 | 10 of 24 | 22 |
| up to 10 cm from the crest | 1 of 10 | 9 | 4 of 10 | 10 |

### A landing that holds a centimetre aside, in the game's own running sea

Everything above is on the recorded wave. On the sea itself (kept tick by tick with the wake of the turn in it) `n4b` and `w4` fall 0.5 to 0.7 s after the top as soon as they start a hair aside, table or not. So the landing was looked for again there, from seven starts at once (the ride's own, and six within 0.1 percent of the speed, 0.1 degree and 1 cm both ways), with the plan's numbers from 0.06 s after the highest nose on and one loudness for each part of the table free: first to 0.95 s after the top (0.5 minutes), then to 1.35 s (6), then to 2.2 s (7), on three processes. The ride is `c2` (26 December, 14:35 UTC).

| `c2` with its table: stands 2 s (strict "up") | as found | 0.1 mm aside | 1 mm | 10 mm |
| --- | --: | --: | --: | --: |
| on its kept sea, 6 starts a size | 1 of 1 | 6 of 6 | 5 of 6 | 6 of 6 |
| **in the running sea**, 865d1b74e (both ways along the wave, once toward the crest) | 1 of 1, on the page's branch the same to the last digit | 3 of 3 | 3 of 3 | 3 of 3 |
| the same without the table | 0 of 1 (1.20 s) | | | |
| the older landing `n6` with its table, running sea | 1 of 1 | 0 of 1 (0.65 s) | 0 of 1 (0.45 s) | 0 of 1 (1.63 s) |

The turn is the same in all ten rides of `c2` in the running sea (stored as `rides/big1-game-33.7-snap-holds.jsonl` with `big1-game-33.7-snap-holds.table.json`): 59 57 49 37 20 0 -17 -32 -50 (0.4 s) -63 (0.45) -66 (0.5), 45 below after 0.40 s, 0.17 s from 30 above to 30 below, 86 to 87 degrees in the quickest quarter of a second as the beach sees it, tail in the water, never above the crest. Lines 2, 3, 5 and 6 hold; line 1 misses by 1 degree and line 4 by 3 to 4.

**How far its start may be off** (`startOff.ts` with `CAUSES=1`, on its own kept sea with its table, 14:44 to 14:47 UTC):

| the start is off by | stands 2 s | the turn (lines 2, 3, 5) |
| --- | --: | --: |
| up to 1 % of the speed | 2 of 10 | 10 |
| up to 1 degree of the way | 0 of 10 | 10 |
| up to 10 cm along the wave | 6 of 10 | 10 |
| the hand up to 1/60 s late or soon | 0 of 10 | 10 |
| all four, each up to a third | 0 of 24 | 24 |
| up to 10 cm from the crest | 1 of 10 | 10 |

So the turn's door is wide (74 of 74), the landing's is a centimetre or two.

**When they fall** (the same rides): nearly all 0.42 to 0.70 s after the highest nose, by the balance. That is right after the quick turn, when the feet's load passes a fifth of the weight again and the game's fall test wakes up, while the body isn't over the board yet. A start 1 % slower brings the nose to 61 degrees instead of 59, one degree of the way to 56 or 63: what is off at the start has grown three times by the top, and the table steers it back only after the landing.

**The falls are the body's own, not the fall test's** (the coordinator's question, 26 December, 16:26 to 16:43 UTC; `WAKES`, `WOKEN` in `answers.ts`, bench only). When the feet carry weight again the test reads a felt weight of 1.3 m/s2, so its natural rate is slow and a drift looks larger than it will be a tenth of a second later. The same 74 starts three ways, the ride going on after the test's call:

| the fall test | stand 2 s (strict) | body or deck past 45 degrees for good | largest lean, middle of those that fall |
| --- | --: | --: | --: |
| as today | 9 of 74 | 64 | 136 degrees |
| not asked until 0.3 s after the feet carry a fifth of the weight again | 6 | 68 | 136 |
| its natural rate that of 9.8 m/s2 at least | 2 | 72 | 137 |

(The balance reads the test's numbers too, so the ride itself changes in the last two.) At touch-down the body's middle is 0.27 m from the feet's middle in the middle of all of them, whether they stand or fall. What tells them apart is its drift toward the nose: 0.8 m/s for the 9 that stand, 1.35 for the others. Over the rate of 9.8 m/s2 that brings it to 0.35 m in front of the feet's middle (0.30 to 0.43) and to 0.61 m (0.34 to 0.80); the feet end at 0.38 m. The found landing comes down at the front end of what the feet can hold.

**What it can't do yet: ride on.** The plan ends 2.3 s after the highest nose and they fall there. Ending it earlier and giving the game's own balance the stick (`takeOver.ts`: seven moments from 1.0 to 2.15 s, twelve hands each, 84 rides on the kept sea) they stand 3.3 s at best: they come down 1 m behind the white's end, straight toward the beach, at 9 m/s 1 s after the top but 5 at 1.5 and 3 at 2 s; the white's end runs on at about 5 m/s along the wave, and the wave's wall runs under them from 2.8 s on.

### The way back along the wave, with the stick

After the landing the body's plan ends and the game's own balance rides; only the hands ask for something, as a player has them. `wayBack.ts` tries many hands on one ride and tells, for a found one, where the board is every fifth of a second and what takes its speed. What is asked for (the coordinator, 12:52 UTC): from 2 s after the highest nose the board points along the wave again, within 30 degrees of the way it was riding (51 off the beach), at 5 m/s or more, standing 5 s after it, not caught by the white.

- **Hands alone, after a landing that was found without them** (144 hands of two steps each, recorded wave, one ride each). After `land2` nobody stands to 5 s. After the ride with all six lines the best stand 3.7 s, handed over 0.8 s after the top; the board has 9.7 m/s then, 6 at 2 s and 4 at 3 s.
- **Landing and hands looked for together** (`seek.ts` with `ends`, `then` and `hand`; `b2`, 14:10 UTC, recorded wave, about 7 minutes on one process): the plan ends 1.0 s after the highest nose; from 1.10 s the stick half toward the wave with L2 for an eighth of a second, from 1.22 s on R2 with the stick a quarter away from the wave, from 1.87 s on R2 with the stick let go. They stand to the end of what was watched, 6 s. The turn itself: 59 57 48 35 17 -3 -20 -35 -53 (0.4 s) -69, 45 below after 0.38 s, 0.18 s, 87.

| s after the highest nose | 1.1 | 1.5 | 1.9 | 2.1 | 2.5 | 2.9 | 3.5 | 4.1 | 4.9 | 5.9 |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| the nose, degrees off the beach along the wave | 11 | 38 | 50 | 37 | 27 | 32 | 38 | 35 | 32 | 33 |
| over the ground, m/s | 7.2 | 7.3 | 5.7 | 5.2 | 4.8 | 5.6 | 6.1 | 7.1 | 7.1 | 6.4 |
| metres in front of the crest | 2.8 | 3.4 | 3.0 | 2.8 | 2.4 | 2.3 | 2.3 | 2.7 | 3.7 | 4.5 |
| metres behind the white's end, along the wave | 0.9 | 2.0 | 2.1 | 2.4 | 3.3 | 4.1 | 5.2 | 5.9 | 6.7 | 8.2 |

So the way is right from 1.5 s on; the speed misses the 5 m/s for about 0.4 s, by 0.2. The white is never under the board, but it stands behind them: the green face runs away along the wave by 1 to 1.5 m/s.

**What takes the speed** (that ride, from 1 to 2.5 s after the top 7.7 becomes 4.8 m/s): the water's push on the bottom of a board with its nose up takes 1.4 m/s, the weight up the slope 0.4, what drags along the bottom 0.6. The slide is small (at most 11 degrees between the nose and the way through the water, 1.75 s after the top) and costs next to nothing. From 2.7 to 4.3 s the push gives speed back; after that the drag along the bottom is what is left.

**With its table** (up to 0.95 s after the top), 6 starts a size, recorded wave: 6 of 6 stand 2.5 s at 0.1 mm, at 1 mm and at 1 cm aside; alone 5 of 6 at 1 mm and none at 1 cm. The game's balance with these hands holds the time after the landing better than any plan by the clock did.

**On the game's own sea** (kept tick by tick, then in the running sea; 26 December, 14:49 to 15:19 UTC). From `c2`'s landing no hand found the way back: three searches with only the hands free (127 rides each at most) ended behind the wave, for that landing points straight to the beach and lies far out on the flat when the plan ends. The way back has to be in the landing:

- Asked for a board that points along the wave again when it touches down (the plan's numbers from 0.37 s after the top on, 2.4 and 3.3 minutes on four processes), the way was 21 degrees along the wave 1.5 s after the top and they stood 2.2 s.
- With the plan ending 1.7 s after the top and the hands after it (stick, R2 and trim every 0.3 to 0.9 s) they come back along the wave: 12 degrees off the beach at 1 s, 37 at 1.5, 33 at 2, 48 at 2.5 (`r1`, plan numbers from 1.12 s on and hands). They stand 2.87 s by the strict measure on the kept sea; in the running sea the game's own balance lets them go at 2.92 s, on the page's branch and on the newest code alike.
- What ends it: they slow down to 4.7 m/s at 2 s, the wave catches up with them, 3.1 m in front of the crest at 2 s and 1.7 at 2.8 s, and the board climbs back into the steep part with the way 50 degrees along. The one ride that stands on the recorded wave (`b2` above) stays 2.3 to 2.6 m in front of the crest with the way at 27 to 33 degrees.
- 10 mm aside in the running sea they fall 1.45 and 1.77 s after the top (one ride each): its table pulls the board back to the straight landing it was measured on, against the carve.
- **Only the hands after that plan, looked for anew** (one hour, two processes, 15:23 to 16:20 UTC; judged by the strict measure all the way): `r2` keeps the stick away from the wave sooner (at 2.06 s of the ride's clock, a third over) and stands to the end of the kept sea, 5.38 s. In the running sea, on the page's branch and on the newest code to the same digits, 4.75 s by the strict measure; the balance lets them go at 4.95 s, over the crest. The way is 12, 38, 35, 46, 45, 29, 72 and 103 degrees off the beach every half second from 1 s on, at 7.6, 8.8, 4.8, 5.2, 5.7, 6.7, 6.5 and 5.8 m/s, 1.7 to 3.6 m in front of the crest until 4 s.
- It holds from its own start only: with a table along its own way 6 of 6 stand 2 s at 0.1 mm aside, 3 of 6 at 1 mm, 1 of 6 at 10 mm (kept sea); 10 mm aside in the running sea they fall after 1.45 s.

### One rule for many starts: the first gate, at home (26 December, afternoon)

The lines are in LINE.md ("A rule for the turn"). All of it on Big 1's wave 7, kept tick by tick, today's water, the code of `claude/wall-turn`; starts off by up to 5 % of the speed, 5 degrees, 30 cm along, 30 cm from the crest and a tick, all at once, drawn from other seeds than the judged one.

**Which of the five costs the turn: the speed and the way, hardly the place or the tick.** 126 starts out of the whole box, ridden by the found ride with its table and its own clock drawn a tenth toward what is felt: the turn in 29, nobody stands 2 s. How many turn, by what they are off:

| Off by | far under | a little under | about right | a little over | far over |
| --- | --: | --: | --: | --: | --: |
| Speed (−5, −3, −1, 1, 3, 5 %) | 0 of 28 | 4 of 27 | 13 of 33 | 7 of 20 | 5 of 18 |
| Way (−5, −3, −1, 1, 3, 5 degrees; under is more to the beach) | 0 of 26 | 4 of 23 | 14 of 31 | 6 of 19 | 5 of 27 |
| Along the wave (−30, −18, −6, 6, 18, 30 cm) | 8 of 29 | 2 of 18 | 6 of 27 | 9 of 29 | 4 of 23 |
| From the crest (the same) | 3 of 21 | 7 of 23 | 3 of 27 | 8 of 29 | 8 of 26 |

Too slow or too straight at the beach by 3 or more: none of 45. Neither slower nor straighter by more than 1: 21 of 50. So the found ride stands at the edge of its door, not in its middle: a hand that brings the surfer 1 or 2 % faster and 1 or 2 degrees further along has more room (worked out from these counts, not ridden).

**One ride for the whole box, many tries** (`learn`: 109 numbers from 20 starts a round, six processes, 21 rounds in 16.5 minutes, watched to 0.75 s after the highest nose): the turn went from 16 to 5 of the same 30 starts (counted there also when the surfer had fallen before 45 below, so these 16 are not the 29 of 126 above), while the nose came to 55 or more in 24 instead of 13 and the middle of the falls moved from 0.52 to 0.65 s. The search paid for staying up with the turn: what it was told to keep away from (the fall, the limits) weighed more than the turn's own shape. Stopped there. So this says nothing against one ride for the whole box; it says that the turn's lines have to be in the cost (`miss` in `rule.ts` now tells how far a ride is from them).

**A lost start gets a ride of its own by steering, not by tries** (`steered`): the ride that comes nearest is put down at the lost start, measured there once (10 to 15 seconds), and its numbers up to a row before the top, at the top and 0.45 s after it are worked out in one step so that the turn comes back; ten sizes of that step are ridden and the one nearest to the turn's lines is taken. Up to nine such steps, 1 to 3 minutes on one process, make a turn: from 36 of 40 lost starts, among them 5 % too fast or too slow and 5 degrees too straight or too far along (17:50 to 18:14 UTC). So the body can turn from nearly everywhere in the box; it needs other numbers than the found ride's. 21 of these 36 rides also turn 4 or more of 8 starts near their own, the others hold little but themselves.

**More rides alone did not help the rule**, for three reasons found one after the other:

- Rides that borrowed the first ride's answers held hardly any start but their own (15 rides: 20 of 60 new starts, where one held 14). Each has to be measured itself.
- Rides that only just turn hold nothing near them. A new ride is now kept only if it turns 4 of 8 starts within a fifth of the box round its own. With that, 6 rides covered 34 of 60 new starts (one or another turned them), 11 rides 49, 14 rides 54, 18 rides 58, 22 rides 55; no ride turned more than 22 of 60 by itself.
- The rule took the wrong ride. "The one it costs least to be off from" (the price of its answers) chose the shaky ones: with 11 rides, 42 of 60 new starts had a ride that turns them, the rule turned 10 and the first ride by itself 21 (17:48 UTC).

**So the ride is chosen by practice** (`practice`). Starts from seeds of their own are ridden with every ride whose own start is not further off than the box is wide to one side; it is written down which turned. At "now" the rule feels how far this start is off (a straight-line fit on the 37 things it is told, right to 1 or 2 % of the box) and takes the ride that did best from the practised starts near it (a bell a seventh of the box wide; the place and the tick count a third). It is a memory of practice, not a look into the water. How well it chooses, each start left out of its own practice:

| Rides | Practised starts | One ride or another turns | The chosen one turns |
| --: | --: | --: | --: |
| 6 | 240 | 150 | 114 (48 %) |
| 11 | 300 | 258 | 192 (64 %) |
| 16 | 180 | 166 | 125 (69 %) |
| 25 | 480 | 465 | 387 (81 %) |
| 25 | 1080 (600 more) | 1044 | 911 (84 %) |

On 60 fresh starts (seed 31, a fall ends the ride) the rule with 480 practised ones turned 50; on the first 48 of them the rule 40, the price's choice 27, the first ride by itself 20, one or another 48 (18:22 UTC). With 1080 practised it turned 51 of the same 60 (18:30 UTC). This is the rule that was judged.

**The judged count: the turn 25 of 30 (the line asks for 24), standing 2 s 0 of 30 (the line asks for 15). The gate is missed, by the landing alone** (18:30 UTC, seed 20261226, ridden once; code of ac71c7451, committed and pushed before it).

| Of the 30 judged starts | How many |
| --- | --: |
| The turn: 45 below within 0.5 s, 30 above to 30 below within 0.25 s, on the wave (lines 2, 3, 5; line: 24) | **25** |
| Standing 2 s after the highest nose, strictly (line: 15) | **0** |
| Standing 1.2 s | 0 |
| Nose at 55 or more | 12 |
| Nose at 60 or more in the top quarter (line 1) | 0 |
| 90 degrees round in the quickest quarter of a second (line 4) | 0; the 25 turns go 62 to 87 degrees, the middle one 75 |
| Along the wave at 2 s and at 2.5 s | 0, nobody rides any more |

- **When the rides end:** all 30 fall between 0.07 and 0.82 s after the highest nose, half of them by 0.63 s, just after 45 below (which has to come by 0.5 s).
- **By which test:** 14 by the balance (`balance/capture`), 2 by the balance with the posture, 14 because body and board have come apart (`lost board/posture`). In 9 of 30 the weight was back on the feet before the fall was called, with the body from 0.12 m behind to 0.79 m in front of the feet's middle and leaning 36 to 74 degrees; in 21 it was not.
- **Which of the five things costs the standing: none by itself, everything does.** With only one of them off, up to the box's edge (27 starts: six for each, three for the tick), the turn is there in 26 of 27 and 2 of 27 stand 2 s (1.7 % faster; 5 degrees further along).
- **Which costs the turn: the way.** Four of the five lost turns started 2 to 4.5 degrees further along (of 11 starts more than 1.7 degrees further along 7 turned, of the other 19 18). In the look at 60 other starts just before, with the same rule, 5 of 21 were lost more than 1.7 degrees too straight, 4 of 19 as much too far along and 0 of 20 between. Both together: 13 of 58 lost outside, 1 of 32 between. Two fell 0.07 and 0.25 s after the highest nose, three came round a little too late or too slowly.
- **What the turn gave up for that:** the 25 turns are lower and most of them slower than the found ride's: highest nose 38 to 58 degrees against 59, and 62 to 87 degrees in the quickest quarter second against 86 to 87. Lines 1 and 4 were not asked for here, and the steering asked for the three lines of the turn only.
- **The landing was never in it.** The rides were steered for the turn only, and their answers end 0.75 s after the highest nose; then the game's own balance takes over. Even from the found ride's own start the rule stands 0.7 s. So this gate says that many starts can be brought through the turn, and nothing yet on whether as many can be landed.
- **How it was learned differs from what LINE.md said** ("from 20 starts at once"): that way lost the turn (above). The rule was made from single lost starts, steered and measured one by one, and from 1080 practised starts. The line, the starts and the seed are as they were written.

## What holds the turn's speed back (26 December, step F1)

The owner on the film of the ride that goes on: right concept, too slow. This is where the turn's speed comes from and where it goes. Bench only, the film's ride (`r2`, without its table) on its kept piece of Big 1; a computer moves the body. `budget.ts` splits what turns the board about its own upright between the solve's own sources (`bankLedger`, read about that axis); the shares add up to the real change until 0.15 s after the highest nose. After 0.2 s body and board are solved apart and the shares say nothing more.

| From the highest nose to 0.2 s after it, deg/s | |
| --- | --: |
| the board's turning, at the highest nose and at 0.2 s | 3, 384 |
| hips and shoulders (the throw stopped, the swing back) | +422 |
| fins | +285 |
| hull | +37 |
| the body's weight and push through the feet: legs, ankles, sway to the side | -150, -192, -39 |

- **The body's own weight takes half of it.** The body's middle is about 20 cm behind the board's middle there, and the feet push that end of the board the way the nose is to go, with 200 to 300 N at first. That turns the board back.
- **Until the highest nose the throw turns the board the wrong way**, and the water holds it. So the first 0.1 s after the highest nose brings 10 degrees; clip 53 has 28. From 0.2 s on the feet carry less than a quarter of the weight, nothing more comes in, and the board goes on at 265 to 376 deg/s until the twist's joints stop it at about 0.45 s.
- **What stands at its limit:** the hips (100 N m) from 0.5 to 0.35 s before the highest nose, 81 to 98 in the last 0.2 s before it, up to 94 after it. The twist (50 degrees either way) from 0.5 to 0.3 s before, 0.05 to 0.1 s after and again at 0.45 s. The feet's grip (150 to 260 N m) is not a limit. The shoulders go at up to 378 deg/s in the throw and 459 on the way back.
- **The snap begins 0.53 s before the highest nose** with the wind-up; the throw comes 0.33 s before it. Everything before that is the climb.

**The twist's range is not what holds it.** The same search from `r2` (`seek.ts`, 96 numbers, 960 to 1420 rides each), with bench numbers for range and strength from the wind-up on. None of the rides with other numbers counts for a line.

| | quickest quarter second, seen from the beach | 45 below after |
| --- | --: | --: |
| `r2` | 85 | 0.40 s |
| the game's body (two seeds) | 84, 91 | 0.35, 0.35 s |
| range 1.6 rad in place of 0.87 (two seeds) | 95, 92 | 0.33, 0.35 s |
| hips 200 N m in place of 100 | 88 | 0.33 s |
| both | 94 | 0.35 s |

**The throw earlier is worse, by itself:** 0.05 s earlier the nose gets to 52 and the quarter second to 76, 0.1 s earlier to 47 and 61. The legs 0.1 s earlier: nose 64, quarter second 82, so there is height to trade. Feet made light by hand from 0.05 s before the highest nose to 0.2 s after it (legs folding, five ways): 83 to 84, no gain by itself. The hips bent in pitch from 0.1 s before to 0.1 s after: 86, and 30 above to 30 below in 0.16 s.

## A faster snap (26 December, step F2, stopped at 23:26 UTC)

One ride each, bench, `r2`'s kept piece of Big 1, wave 7, the body's own limits, a computer moves the body. The table, the reasons and the next steps are in [HANDOVER.md](HANDOVER.md).

- **The turn can be as quick as the clip's:** `fast1` goes round 120 degrees in its quickest quarter second (`r2` 85, the clip 117), 45 below after 0.322 s. It falls 0.90 s after its highest nose.
- **What stands is slower:** `fast-stands` is 45 below after 0.347 s, goes round 90 degrees and stands 2.08 s by the strict measure. Neither is half way as LINE.md names it.
- **The speed costs the landing in one place:** at the top the quick ride's body leans 19 degrees less far out than the deck, `r2`'s 9. The feet's last push then rolls the body back to the wall, and body and board part.

## What physics the snap follows (27 December, order 26)

The owner on the film of `fast1`: "the game needs to map real physics like gravity. Right now this snap is not under any realistic rule." Measured with `physics.ts` on the bench: the kept piece of Big 1, wave 7, each ride's numbers alone (no table). Every tick stands in [rides/physics.json](rides/physics.json). Times count from the highest nose as the beach sees it.

**The board spins under a body that is almost weightless.** (Corrected at 14:45 UTC: this page said that a real snap is the other way round. It isn't. The coordinator measured clips 53 and 55: 0.7 to 0.8 of the weight upward at the highest nose, 0.3 to 0.6 at 0.1 s after it, about nothing at 0.2 s, 0.25 either way. What real surfers do and ours doesn't is the push BEFORE it: 1.7 body weights from 0.4 to 0.2 s before the highest nose, read through a curve of 0.18 s to both sides; `r2` and `fast1` have 1.33 read the same way, 1.42 and 1.40 tick by tick.)

| From the highest nose to 45 below | `r2` | `fast1` | `fast-stands` |
| --- | --: | --: | --: |
| it takes, s | 0.40 | 0.32 | 0.35 |
| on the feet in the mean, body weights | 0.25 | 0.22 | 0.31 |
| the nose goes round, deg | 108 | 118 | 103 |
| the body's own way goes round, deg | 59 | 56 | 47 |
| the body's speed changes by, m/s | 3.2 | 2.7 | 2.7 |
| the feet gave of that, m/s | 0.9 | 0.7 | 1.0 |
| its weight alone in that time, m/s | 3.9 | 3.3 | 3.4 |
| the board's quickest turning in the half second after the highest nose, deg/s | 477 | 752 | 698 |
| most on the feet before the highest nose, body weights (when) | 1.72 (-0.22 s) | 1.70 (-0.38 s) | 1.59 (-0.22 s) |
| on the feet in the last 0.3 s before it, in the mean | 1.15 | 1.10 | 1.15 |
| the body's quickest way up, m/s (when) | 2.1 (-0.17 s) | 2.3 (-0.18 s) | 1.9 (-0.17 s) |

- **Gravity itself is right.** With nothing on the feet (`fast1`, 0.27 to 0.40 s) the body falls with 9.76 m/s2, less than a millimetre off the way of a thrown thing. Between 0.1 s before the highest nose and 0.3 s after it the water on the body pushes too, with up to 0.7 of its weight in `fast1`, 0.3 in `r2`, 0.2 in `fast-stands`.
- **How many g the turn has:** the body's speed changes by 2.7 m/s in 0.32 s (`fast1`), 0.9 g, and that is its weight. The feet's part is 0.2 g.
- **There is little speed left to throw round.** The board goes 7.0 m/s through the water 1.5 s before the highest nose and 4.7 to 5.0 at 0.9 s before it: the turn at the foot costs about 2 m/s. At the top it has 2.3 to 2.8 m/s. The body's way up at its quickest would carry it 0.2 to 0.3 m by itself.
- **`fast1` flies:** nothing on the feet from 0.25 s on until it falls; the body drops 1.3 m in that time and is in the water from about 0.75 s.
- **What a loaded turn would take, on paper:** a body that goes 5 m/s, thrown round by 120 degrees in 0.4 s, needs 8.7 m/s of change, 2.2 g in the mean along a straight push, 2.7 along an even bend.

| | s | body over still water, m | body over the water under it, m | body up, m/s | body along, m/s | body to the beach, m/s | board through the water, m/s | on the feet, body weights | body from the feet, m | nose, deg | the body's way, deg |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| all three | -1.5 | -0.04 | 0.56 | -0.5 | 5.8 | 2.7 | 7.0 | 1.31 | 0.56 | 6 | -5 |
| all three | -1.4 | -0.08 | 0.53 | -0.2 | 5.7 | 2.6 | 6.9 | 1.29 | 0.55 | 12 | -2 |
| all three | -1.3 | -0.09 | 0.52 | 0.1 | 5.4 | 2.4 | 6.4 | 1.29 | 0.55 | 17 | 1 |
| all three | -1.2 | -0.07 | 0.54 | 0.2 | 5.2 | 2.3 | 5.6 | 1.14 | 0.56 | 19 | 3 |
| all three | -1.1 | -0.04 | 0.57 | 0.4 | 5.0 | 2.2 | 5.2 | 1.23 | 0.58 | 17 | 4 |
| `fast1` | -1.0 | 0.00 | 0.61 | 0.4 | 4.8 | 2.1 | 5.6 | 0.93 | 0.63 | 15 | 5 |
| `fast1` | -0.9 | 0.04 | 0.64 | 0.4 | 4.7 | 1.9 | 4.7 | 1.15 | 0.65 | 10 | 5 |
| `fast1` | -0.8 | 0.09 | 0.66 | 0.7 | 4.8 | 1.8 | 4.6 | 1.41 | 0.66 | 3 | 8 |
| `fast1` | -0.7 | 0.18 | 0.68 | 0.9 | 4.8 | 2.0 | 5.0 | 1.06 | 0.65 | -2 | 11 |
| `fast1` | -0.6 | 0.27 | 0.68 | 0.9 | 4.8 | 2.1 | 5.3 | 0.98 | 0.61 | -2 | 10 |
| `fast1` | -0.5 | 0.36 | 0.65 | 1.1 | 4.8 | 2.4 | 5.6 | 1.49 | 0.59 | 0 | 13 |
| `fast1` | -0.4 | 0.50 | 0.64 | 1.5 | 4.7 | 2.8 | 5.9 | 1.63 | 0.60 | 5 | 18 |
| `fast1` | -0.3 | 0.68 | 0.68 | 2.0 | 4.5 | 3.2 | 5.9 | 1.39 | 0.65 | 13 | 25 |
| `fast1` | -0.2 | 0.90 | 0.76 | 2.3 | 4.1 | 3.6 | 5.6 | 1.36 | 0.69 | 29 | 30 |
| `fast1` | -0.1 | 1.13 | 0.87 | 2.2 | 3.4 | 4.1 | 3.8 | 1.00 | 0.72 | 54 | 32 |
| `fast1` | 0.0 | 1.33 | 1.02 | 1.7 | 2.6 | 4.6 | 2.3 | 0.64 | 0.77 | 64 | 34 |
| `fast1` | 0.1 | 1.47 | 1.17 | 1.1 | 2.3 | 4.8 | 3.0 | 0.36 | 0.81 | 53 | 26 |
| `fast1` | 0.2 | 1.55 | 1.27 | 0.4 | 2.1 | 4.9 | 5.8 | 0.14 | 0.86 | 25 | 11 |
| `fast1` | 0.3 | 1.54 | 1.32 | -0.5 | 2.1 | 5.0 | 6.4 | 0.00 | 0.92 | -36 | -14 |
| `fast1` | 0.4 | 1.44 | 1.26 | -1.5 | 2.1 | 5.0 | 7.1 | 0.00 | 0.98 | -77 | -36 |
| `fast1` | 0.5 | 1.25 | 1.11 | -2.2 | 2.0 | 5.1 | 7.4 | 0.00 | 0.99 | -91 | -48 |
| `fast1` | 0.6 | 1.01 | 0.91 | -2.7 | 1.8 | 5.1 | 7.6 | 0.00 | 0.96 | -99 | -57 |
| `fast1` | 0.7 | 0.72 | 0.67 | -2.9 | 1.5 | 5.1 | 8.0 | 0.07 | 0.94 | -101 | -63 |
| `fast1` | 0.8 | 0.45 | 0.43 | -2.6 | 1.1 | 5.0 | 7.9 | 0.01 | 0.94 | -76 | -66 |
| `fast1` | 0.9 | 0.22 | 0.21 | -1.8 | 0.7 | 4.7 | 7.8 | 0.00 | 1.03 | -51 | -68 |
| `fast1` | 1.0 | 0.11 | 0.06 | -0.5 | 0.5 | 3.9 | 7.4 | 0.00 | 1.23 | -27 | -46 |
| `r2` | -1.0 | 0.00 | 0.61 | 0.5 | 4.7 | 2.1 | 5.4 | 1.01 | 0.63 | 15 | 6 |
| `r2` | -0.9 | 0.05 | 0.65 | 0.3 | 4.6 | 2.0 | 5.0 | 0.82 | 0.65 | 11 | 4 |
| `r2` | -0.8 | 0.08 | 0.65 | 0.3 | 4.7 | 1.9 | 5.0 | 1.18 | 0.62 | 5 | 4 |
| `r2` | -0.7 | 0.12 | 0.63 | 0.6 | 4.7 | 2.1 | 4.6 | 1.33 | 0.58 | -2 | 7 |
| `r2` | -0.6 | 0.18 | 0.61 | 0.7 | 4.7 | 2.3 | 5.3 | 1.11 | 0.56 | -4 | 9 |
| `r2` | -0.5 | 0.27 | 0.59 | 1.0 | 4.7 | 2.7 | 5.5 | 1.37 | 0.55 | -2 | 12 |
| `r2` | -0.4 | 0.38 | 0.58 | 1.3 | 4.6 | 3.0 | 5.6 | 1.56 | 0.55 | 2 | 15 |
| `r2` | -0.3 | 0.53 | 0.61 | 1.7 | 4.5 | 3.4 | 5.3 | 1.33 | 0.55 | 11 | 20 |
| `r2` | -0.2 | 0.71 | 0.69 | 2.1 | 4.1 | 3.9 | 4.9 | 1.65 | 0.58 | 26 | 27 |
| `r2` | -0.1 | 0.92 | 0.84 | 1.9 | 3.6 | 4.4 | 3.4 | 0.85 | 0.65 | 49 | 28 |
| `r2` | 0.0 | 1.09 | 1.00 | 1.4 | 3.0 | 4.8 | 2.7 | 0.68 | 0.71 | 59 | 26 |
| `r2` | 0.1 | 1.21 | 1.15 | 0.9 | 2.6 | 5.3 | 2.9 | 0.44 | 0.76 | 49 | 20 |
| `r2` | 0.2 | 1.27 | 1.28 | 0.2 | 2.4 | 5.6 | 3.9 | 0.24 | 0.79 | 20 | 5 |
| `r2` | 0.3 | 1.25 | 1.35 | -0.7 | 2.3 | 5.8 | 4.5 | 0.08 | 0.80 | -16 | -16 |
| `r2` | 0.4 | 1.14 | 1.32 | -1.5 | 2.3 | 5.8 | 5.8 | 0.05 | 0.81 | -49 | -33 |
| `r2` | 0.5 | 0.94 | 1.19 | -2.3 | 2.2 | 6.0 | 7.2 | 0.94 | 0.81 | -66 | -47 |
| `r2` | 0.6 | 0.69 | 1.03 | -2.6 | 2.2 | 6.5 | 9.7 | 1.13 | 0.80 | -66 | -49 |
| `r2` | 0.7 | 0.45 | 0.86 | -2.2 | 2.4 | 7.0 | 10.3 | 1.63 | 0.79 | -61 | -42 |
| `r2` | 0.8 | 0.26 | 0.73 | -1.6 | 2.6 | 7.3 | 9.8 | 1.56 | 0.76 | -58 | -32 |
| `r2` | 0.9 | 0.11 | 0.61 | -1.2 | 2.8 | 7.3 | 9.1 | 1.29 | 0.73 | -62 | -24 |
| `r2` | 1.0 | -0.01 | 0.48 | -1.3 | 3.1 | 7.2 | 8.9 | 0.84 | 0.73 | -32 | -22 |
| `fast-stands` | -1.0 | 0.01 | 0.61 | 0.5 | 4.7 | 2.1 | 5.5 | 1.05 | 0.63 | 16 | 6 |
| `fast-stands` | -0.9 | 0.05 | 0.65 | 0.4 | 4.7 | 1.9 | 5.0 | 0.79 | 0.66 | 11 | 4 |
| `fast-stands` | -0.8 | 0.08 | 0.65 | 0.3 | 4.7 | 1.8 | 4.9 | 1.17 | 0.63 | 6 | 4 |
| `fast-stands` | -0.7 | 0.12 | 0.63 | 0.6 | 4.7 | 2.0 | 4.6 | 1.37 | 0.58 | -1 | 7 |
| `fast-stands` | -0.6 | 0.19 | 0.62 | 0.8 | 4.7 | 2.3 | 5.2 | 1.15 | 0.56 | -4 | 9 |
| `fast-stands` | -0.5 | 0.29 | 0.60 | 1.1 | 4.7 | 2.6 | 5.5 | 1.39 | 0.55 | -3 | 13 |
| `fast-stands` | -0.4 | 0.40 | 0.60 | 1.3 | 4.7 | 3.0 | 5.7 | 1.44 | 0.55 | 0 | 16 |
| `fast-stands` | -0.3 | 0.55 | 0.63 | 1.6 | 4.5 | 3.4 | 5.5 | 1.17 | 0.55 | 7 | 19 |
| `fast-stands` | -0.2 | 0.72 | 0.69 | 1.9 | 4.3 | 4.0 | 5.3 | 1.54 | 0.58 | 21 | 24 |
| `fast-stands` | -0.1 | 0.90 | 0.83 | 1.7 | 3.8 | 4.5 | 3.5 | 0.92 | 0.64 | 45 | 24 |
| `fast-stands` | 0.0 | 1.06 | 0.98 | 1.3 | 3.2 | 4.9 | 2.8 | 0.76 | 0.70 | 58 | 23 |
| `fast-stands` | 0.1 | 1.17 | 1.13 | 0.8 | 2.8 | 5.3 | 3.8 | 0.39 | 0.76 | 44 | 17 |
| `fast-stands` | 0.2 | 1.22 | 1.25 | 0.2 | 2.6 | 5.6 | 4.8 | 0.34 | 0.79 | 11 | 3 |
| `fast-stands` | 0.3 | 1.19 | 1.31 | -0.7 | 2.6 | 5.8 | 5.4 | 0.02 | 0.80 | -29 | -16 |
| `fast-stands` | 0.4 | 1.08 | 1.27 | -1.6 | 2.6 | 5.9 | 6.3 | 0.33 | 0.79 | -60 | -31 |
| `fast-stands` | 0.5 | 0.87 | 1.15 | -2.3 | 2.5 | 6.1 | 8.3 | 1.02 | 0.78 | -72 | -43 |
| `fast-stands` | 0.6 | 0.63 | 0.99 | -2.5 | 2.6 | 6.6 | 10.2 | 1.14 | 0.79 | -66 | -44 |
| `fast-stands` | 0.7 | 0.40 | 0.83 | -2.1 | 2.9 | 7.0 | 10.2 | 1.71 | 0.78 | -51 | -36 |
| `fast-stands` | 0.8 | 0.21 | 0.70 | -1.5 | 3.4 | 7.0 | 9.7 | 1.65 | 0.75 | -25 | -24 |
| `fast-stands` | 0.9 | 0.09 | 0.59 | -0.9 | 3.9 | 6.8 | 9.2 | 1.85 | 0.72 | 1 | -13 |
| `fast-stands` | 1.0 | 0.03 | 0.53 | -0.3 | 4.5 | 6.4 | 9.0 | 1.62 | 0.72 | 6 | -4 |

`fast1` has fallen by the last row.

**The legs.** The column "body from the feet" is the plain distance, which also grows when the body goes back along the deck. Square to the deck: `r2` 0.54 m at the lowest point, 0.57 at 0.2 s before the highest nose, 0.70 at it, longest 0.80 at 0.50 s after it; `fast1` 0.54, 0.67, 0.76, longest 0.81 at 0.13 s. Real legs are longest 0.17 to 0.24 s BEFORE the highest nose (five turns).

## More speed, other ways and longer legs (27 December, order 26, steps 3 and 3b)

All on the bench: the kept piece of Big 1, wave 7, the numbers alone (no table), a computer moves the body. Speed, way and place at the wall's foot are **set by hand** here, posture and muscles are `r2`'s. One search a row, seed 700 where nothing else is said, so "not found" is not "impossible". Way: 0 along the wave, + toward it, - toward the beach. Rule: the game's own limit for Compress let go (`projectionCatch`, no faster than 0.59 m/s), as it is in the game (on) or lifted on the bench from the foot on (off). Push: the body's middle through a curve, mean of 0.4 to 0.2 s before the highest nose, in body weights.

| Line in `rides/into.jsonl` | m/s | way, deg | legs | rule | lowest point to top, s | push before the top | middle up, m/s | nose, deg | share of the wall | 45 below, s | on the feet, top to 45 below | stands, s |
| --- | --: | --: | --- | --- | --: | --: | --: | --: | --: | --: | --: | --: |
| the lines | | | | | 0.9 or less | 1.6 or more | 2.2 or more | 58 or more | 0.75 or more | 0.35 or less | told only | 2 or more |
| 3, `e11-turn` | 7.9 | +11 | `r2` | on | 0.50 | 1.81 | 3.8 | 42 | 0.54 | - | 0.21 | 0.67 (capture) |
| 4, `e11-lands` | 7.9 | +11 | `r2` | on | 0.43 | 1.60 | 3.8 | 40 | 0.53 | - | 0.38 | 0.73 (capture) |
| 5, `e11c-turn` | 7.9 | +11 | clips | on | 0.35 | 1.57 | 1.7 | 64 | 0.64 | 0.28 | 0.67 | 0.77 (posture) |
| 6, `e11c-lands` | 7.9 | +11 | clips | on | 0.40 | 1.46 | 1.7 | 64 | 0.62 | 0.25 | 0.99 | 0.72 (posture) |
| 7, `e11cf-turn` | 7.9 | +11 | clips | off | 0.45 | 1.75 | 2.2 | 61 | 0.65 | 0.33 | 1.07 | 0.82 (posture) |
| 8, `e11cf-lands` | 7.9 | +11 | clips | off | 0.40 | 1.65 | 1.9 | 49 | 0.53 | 0.3 | 1.23 | 2.17 |
| 17, `land0-stands` | 7.9 | +11 | clips | off | 0.45 | 1.75 | 2.2 | 62 | 0.65 | 0.33 | 1.12 | 2.3 |
| 18, `land1-stands` | 7.9 | +11 | clips | off | 0.47 | 1.72 | 2.1 | 59 | 0.64 | 0.32 | 1.04 | 2.3 |
| 9, `eown-turn` | 4.6 | -34 | `r2` | on | 0.60 | 1.51 | 2.3 | 61 | 0.76 | 0.33 | 0.28 | 0.55 (posture) |
| 10, `eown-lands` | 4.6 | -34 | `r2` | on | 0.60 | 1.46 | 2.2 | 60 | 0.74 | 0.35 | 0.33 | 2.32 |
| 11, `eownc-turn` | 4.6 | -34 | clips | on | 0.58 | 1.47 | 2.4 | 56 | 0.77 | 0.35 | 0.31 | 0.57 (posture) |
| 12, `eownc-lands` | 4.6 | -34 | clips | on | 0.58 | 1.46 | 2.4 | 60 | 0.79 | 0.42 | 0.39 | 0.88 (capture) |
| 13, `eowncf-turn` | 4.6 | -34 | clips | off | 0.52 | 1.45 | 2.2 | 62 | 0.74 | 0.33 | 0.37 | 0.55 (posture) |
| 14, `eowncf-lands` | 4.6 | -34 | clips | off | 0.52 | 1.36 | 2.0 | 61 | 0.73 | 0.8 | 0.87 | 2.3 |
| 15, `em14c-turn` | 7.9 | -14 | clips | on | 0.62 | 1.77 | 2.8 | 61 | 0.77 | 0.37 | 0.45 | 0.58 (posture) |
| 16, `em14c-lands` | 7.9 | -14 | clips | on | 0.62 | 1.69 | 2.4 | 65 | 0.73 | 0.55 | 0.57 | 1.07 (posture) |
| 19, `mon1-stands` | 7.9 | -14 | clips | on | 0.63 | 1.77 | 2.6 | 61 | 0.76 | 0.37 | 0.63 | 0.82 (flight) |
| 20, `moff1-stands` | 7.9 | -14 | clips | off | 0.63 | 1.70 | 2.7 | 61 | 0.82 | 0.37 | 0.47 | 0.73 (posture) |
| 21, `mon2-stands` | 7.9 | -14 | clips | on | 0.62 | 1.72 | 2.3 | 69 | 0.71 | 0.5 | 0.64 | 2.33 |
| 22, `mon3-stands` | 7.9 | -14 | clips | on | 0.62 | 1.74 | 2.6 | 72 | 0.81 | 0.58 | 0.56 | 2.33 |
| 23, `walk1-stands` | 7.9 | +6 | clips | off | 0.43 | 1.58 | 1.6 | 67 | 0.62 | - | 0.03 | 1.2 (over the crest) |

`e11` to `em14c`: a grid of places, then 1,500 rides for the turn and 2,000 for the landing. The turn row and the landing row of a pair are two states of one search. `land0` (seed 5) is a small trial of 200 rides that landed; `land1` the full search. The `mon` rides go on from `em14c`: `mon2` (seed 1900) without the wish that the legs stay folded after the top and with one for weight on the feet; `mon3` from `mon2` with quickness and height counted four times.

- **No ride keeps all the lines.** The nearest are `eown-lands` (`r2`'s own slow entry, rule on: it misses the push with 1.46 and the height by 0.01) and `land0` and `land1` (+11 degrees, rule off: they miss the height with 0.65 and 0.64, `land1` also the rise by 0.1 m/s). At -14 degrees no landing keeps the turn's quickness (0.50 and 0.58 s).
- **More speed alone does nothing.** `r2`'s turn with 1, 2 and 3 m/s more on the way up its start had: push 1.14, 1.17, 1.04 (`r2` 1.33), rise 2.0 to 2.2 m/s, standing 0.5 to 0.7 s. The legs and the way have to change with it.
- **The push comes from the speed that runs into the bend of the wall**, not from the legs' own pace: with the clips' legs at +11 and -14 degrees 1.6 to 1.8, with the rule on and off nearly alike.
- **The legs' rule holds little.** The same numbers with the rule on and off: the middle rises 0.2 to 0.4 m/s quicker without it, the push gains 0 to 0.1. The coordinator's guess before the rides was 0.7 to 1.0 m/s. The legs then lengthen at 0.75 to 1.13 m/s, not at the 2.5 they could; without `legPace=feet` as well nothing more happens. But +11 only lands with the rule off (the same numbers fall at 0.53 s with it on), and `mon2` only with it on (0.47 s without).
- **At -14 degrees surfer and board come apart.** `mon1` and `moff1` carry nothing for almost half a second; the game lets go after 0.4 s without contact (`MAX_FLIGHT`). Their legs are 0.65 to 0.67 m long at the highest nose, so they are not at their end. With weight wished for the feet stay on (`mon2`), and then the turn is slower.
- **The landings are narrow.** Five degrees off `land0`'s way (`walk1`) the same numbers fall after 0.33 s, and 600 rides more don't bring the turn back (no 45 below).
- **Left out at the coordinator's word:** 7.0 and 6.2 m/s, -25 and +36 degrees, a second seed at +11. The next section is about a real ride's own entry.

## The snap from a real ride's own entry (27 December, order 28)

Until here every found snap began with a speed, a way and a place set by hand. Here a plain hand rides from the usual start, comes back to the wall after a second low turn, and the computer takes the body over just before the wall, as the surfer comes. All on the bench: today's game, the sea round the surfer kept tick by tick, the numbers alone (no table), the legs' rule for Compress let go lifted, no push of the surfer on the water, and from the take-over on the bench's board readings (`reads`), which the game does not have. One wave each.

**The control holds.** The surfer is written down whole at the beginning of the piece and set down in another program: with the hand alone they ride exactly the ride of the running sea (0.000000 cm and 0.000003 degrees until the fall, the fall in the same tick) in A, B, C and D. Against the coordinator's stored rides A, B and C are at most 0.01 cm off (the stored rows' rounding), D 2.3 cm (its second push begins at the same tick; the rest is not explained, and is allowed by the line of 18:56 UTC). E, F and G are exact against their own sea as well (0.000000 cm). Against the coordinator's stored rides E is up to 20 cm off (it falls 0.08 s later), F up to 23 cm and G up to 13 cm. In F and G the way differs by about 1 degree from the start of the piece on, as much as one tick at the let-go of the second push makes. That let-go lies before the piece, so this is worked out and not seen. The coordinator took F and G as they are; for E it was found only afterwards.

| Entry | Sea, wave | Hand | Back at the wall | The wall above the board on the way up, deg | Falls without a snap |
| --- | --- | --- | --- | --- | --- |
| A | Big 1, 1 | `f-0-45-d>6.5-r-20` | 9.3 s after the stand, 8.7 m/s along | 31 to 40 | 9.43 s |
| B | Big 1, 7 | `f-0-60-b>6.0-l-20` | 8.7 s, 9.0 m/s | 32 to 41 | 8.82 s |
| C | Big 2, 6 | `f-0-60-d>6.0-r-20` | 8.8 s, 8.3 m/s | 37 to 40 | 8.93 s |
| D | Big 2, 6 | `f-0-55-b>6.4-l10` | 9.8 s, 8.2 m/s | 65 to 74 | 10.03 s |
| E | Big 2, 6 | `f-0-60-b>5.5-r10` | 8.8 s, 9.2 m/s, 38 deg toward the beach | 53 to 67 | 9.20 s |
| F | Big 2, 6 | `f-0-55-b>6.8-l-40` | 9.9 s, 7.7 m/s, along | 68 to 78 | 10.45 s |
| G | Big 2, 6 | `f-0-56-b>6.4-l-50` | 9.7 s, 8.2 m/s, 21 deg toward the beach | 71 to 77 | 10.55 s |
| for comparison: `land1`, `eown-lands`, `r2` | Big 1, 7 | set by hand | - | 64 to 73 | - |

**What the searches found** (4,832 rides each; the lines are those of LINE.md, the clips' values are means of the five turns read there):

| | lines | clips | A, turn | A, landing | B, turn | C, turn | C, landing |
| --- | --: | --: | --: | --: | --: | --: | --: |
| highest nose, deg | 58 or more | 61 | 60 | 61 | 47 | 55 | 59 |
| at this share of the wall | 0.75 or more | - | 0.73 | 0.68 | 0.82 | 0.79 | 0.80 |
| 45 below after, s | 0.35 or less | 0.28 | 0.28 | 0.32 | never | never | never |
| push before the top, body weights | 1.6 or more | 1.59 | 1.56 | 1.59 | 1.68 | 1.58 | - |
| middle up, m/s | 2.2 or more | 2.96 | 2.9 | 2.9 | 3.5 | 2.6 | - |
| lowest point to highest nose, s | 0.9 or less | 0.69 | 0.73 | 0.73 | 0.63 | 0.63 | - |
| stands, s | 2 or more | - | 0.42 | 0.42 | 0.53 | 0.47 | 0.42 |
| what ends it | | | over the crest | over the crest | over the crest | over the crest | over the crest |

- **None of them is a snap by the feet, A neither.** In A the middle of the body is up to 0.3 m under the water from 0.15 s before to 0.3 s after the highest nose, and from 4.5 m before the crest on the wave on the body gives 7.5 m/s toward the beach, the feet -1.8. In C, from 0.2 s before the top on, the water gives 4.8 m/s and the feet -1.3; in B 3.0 and -0.4. In the rides that landed (`land0`, `land1`, `eown-lands`, `mon2`, `mon3`) the middle and the chest never touch the water; it gives 0 to 0.3 m/s there and the feet 3.8 to 6.9. Such a turn is not counted from here on, and staying out of the water is a wish of the search (`soaked`).
- **They all go over the crest, because it catches up with them.** The coordinator's budget: soon after the highest nose the middle has to run to the beach at least as fast as the crest. 0.25 s after it the crest still comes at the middle with about 2.3 m/s in A, 4.5 and 4.0 in B, 0.8 in C; in every landed ride the middle already runs away from it (-0.2 to -0.8 m/s).
- **The push that is needed** is the speed at which the crest comes at the middle, 4.5 m before it, over 1.6 g times the sine of the wall's steepest slope 0.2 to 0.7 s later: 0.46 s in `land0` and `land1`, 0.21 to 0.26 s in the slower entries that land; 0.56 s in C, 0.83 s in B. How high the run would carry the surfer by itself, over the wall's height: 1.13 in `land0` and `land1`, 0.26 to 0.37 in the slow ones, 0.67 in C, 1.38 in B. What lands needs 0.46 s or less. Few rides, all of the landed ones on one wave.
- **A, B and C are not on the steep part of the wall at all.** It gets steep a second after they are up, or beside them.
- **D is on it, and still no turn, because of how the surfer comes.** `land1`'s own numbers, laid on D's surfer at the same distance to the crest (and seven more moments, and the numbers of `eown-lands`, `mon2` and `land0`: eleven rides), tip them over to the inside: the lean goes from 45 to 85 degrees in 0.35 s, the feet are empty 0.3 s after the take-over, and the chest is in the water before the board climbs. D's surfer is still in the second push, deck 40 to 46 degrees over, body leaning 43 toward the wave. `land1` stands on a deck of 8 degrees there, `eown-lands` and `r2` are at 0 to 10 until 0.4 s before the top.

**First rides from E, F and G** (ninety each: the numbers of six found rides as they are, laid by the distance to the crest, at five moments, no search):

| Entry, whose numbers, taken over at | nose, deg | share of the wall | 45 below, s | push before the top | middle up, m/s | crest at the middle | body in the water | stands, s | what ends it |
| --- | --: | --: | --: | --: | --: | --- | --- | --: | --- |
| E, `land1`, 8.50 s | 53 | 0.42 | 0.73 | 1.56 | 2.4 | +1.1 m/s at 0.3 s, -0.4 at 0.7 s | never (0.22 m clear) | 1.2 | balance, 1.33 s |
| E, `land1`, 8.60 s | 50 | 0.53 | 0.40 | 1.73 | 2.8 | - | never (0.03 m clear) | 0.6 | **corrected 27 December, 22:42 UTC: the game lets go 0.25 s before the highest nose**; without that, over the crest, 1.98 s |
| E, `land0`, 8.50 s | 45 | 0.40 | 0.62 | 1.57 | 2.3 | - | never (0.20 m clear) | 0.72 | balance, 0.72 s |
| F, the least cost (`eown-lands`, 9.60 s) | 37 | 0.91 | never | 1.85 | 3.4 | 7.5 m/s 2.1 m before it | 0.13 m, 0.33 s | 0.62 | over the crest, 0.72 s |
| G, the least cost (`eown-lands`, 9.70 s) | 28 | 0.82 | never | 1.35 | 3.7 | 3.4 m/s at the top | 0.04 m, 0.05 s | 0.45 | over the crest, 0.72 s |

- **E gives the first turns from a real entry that the feet make,** without any search. They come too low on the wall and too slowly for a snap, but the first one stays in front of the crest. E was left at the coordinator's word for F and G, whose surfers stand upright.
- **From F and G none of the ninety is a turn.** In F the wave does the climbing (up to 4.3 body weights from the water on the body, 0.2 m/s from the feet in the last 0.3 s). In G the feet do it (4.5 m/s), but the crest is still faster toward the beach than the surfer at the top, and they go over it.

**G's search: the first snap by the feet from a plain hand's entry, too low on the wall, not landed** (27 December, 20:26 UTC; 4,620 rides, all five bench readings, rule off):

| | lines | clips | G, turn | G, landing |
| --- | --: | --: | --: | --: |
| highest nose, deg | 58 or more | 61 | 50 | 39 |
| at this share of the wall | 0.75 or more | 0.44 to 0.97 | 0.36 | 0.29 |
| 45 below after, s | 0.35 or less | 0.28 (0.40 in the older clips) | 0.33 | 0.33 |
| push before the top, body weights | 1.6 or more | 1.59 | 1.55 | 1.26 |
| push through the turn, body weights x s | told | - | 0.59 | 0.68 |
| middle up, m/s | 2.2 or more | 2.96 | 2.5 | 2.4 |
| leaves the bottom before the highest nose, s | told | 0.43 | 0.23 | 0.37 |
| stands, s | 2 or more | - | 0.82 | 1.05 |
| what ends it | | | posture, 0.82 s | balance has nothing left at the touchdown, 1.47 s |

- **The feet make it.** Middle and chest are never in the water (0.07 and 0.13 m clear), the tail stays in it, and from the highest nose to 45 below the feet give 3.7 and 4.0 m/s toward the beach. From 0.35 s after the top on the surfer runs away from the crest and stays in front of it.
- **It is low because the climb begins late,** 0.23 s before the highest nose: the body has done a third of its climb there (clips 0.62) and is highest 0.5 s later (clips 0.4).
- **The snap needs three of the bench's five readings:** `swingAxis`, `bodyRead: 'board'` and one of `rollRead` and `ankleRead`. Without `swingAxis` it goes over the crest, without `bodyRead` it falls at 0.15 s; `bodyBank` isn't needed. The table is in LINE.md. In the game none of them is on.
- **The rule for Compress let go:** the landing ride is the same ride with the rule on; the turn never comes 45 below with it.
- **The hand-back of the body to the game at 1.05 s** isn't why the landing falls: with the numbers held up to 1 s longer it falls at the same moment.
- **Waiting with the nose up** (36 rides, the numbers from just before the highest nose on 0.05 to 0.30 s later) costs no quickness and brings the nose to 54 degrees at 0.42 of the wall at best. **A slower, earlier way up** (30 rides) never turns: numbers this finely tuned can't simply be stretched.

**G's last search: the whole snap by the feet at half the height, and still no landing** (4,200 rides, 20:40 to 21:24 UTC on 27 December; `swingAxis`, `bodyRead` and `rollRead` on, rule off; begun from the 54 degrees at 0.42 of the wall above). The rides are lines 23 to 27 of `rides/real.jsonl`, counted from 0; `G2-all` is the last one. Bench, kept piece, no table, no push of the surfer on the water, one wave.

| | lines | clips | `G2-turn`, after 800 rides | `G2-all`, after 4,200 |
| --- | --: | --: | --: | --: |
| highest nose, deg | 58 or more | 61 | 57 | **61** |
| at this share of the wall | 0.75 or more | 0.44 to 0.97 | 0.42 | 0.46, missed |
| 45 below after, s | 0.40 passes, 0.35 the goal | 0.28 (57 turns: 0.40) | 0.33 | **0.32** |
| push before the top, body weights | 1.6 or more | 1.59 | 1.46 | 1.55, missed by 0.05 |
| the same by the clips' measure (lowest hips to quickest rise) | told | 1.45 | 1.20 | 1.20 |
| push through the turn, body weights x s | told | - | 0.56 | 0.54 |
| quickest rise, m/s | 2.2 or more | 2.96 | 2.6 | **2.6** |
| lowest point to highest nose, s | 0.9 or less | 0.69 | 1.18 | 1.20, missed |
| leaves the bottom before the highest nose, s | told | 0.42 | 0.33 | 0.33 |
| share of the climb done at the highest nose | told | 0.62 | 0.33 | 0.34 |
| the body is highest after it, s | told | 0.4 | 0.58 | 0.58 |
| feet under half of the weight, s | told | 0.25 | 0.58 | 0.58 |
| middle and chest in the water, tail | dry; in it | - | dry by 0.02 m; in it | dry by 0.02 m; in it |
| stands, s | 2 or more | - | 0.78 | 0.77, missed |
| what ends it | | | the posture, in the air | the posture, in the air |

- **Nose, quickness and rise are there, made by the feet from a plain hand's entry.** Height, landing and the time from the lowest point aren't. The 3,400 rides that looked for a landing changed nothing about it: 0.78 s before them, 0.77 s after.
- **The board leaves the water first; the balance goes after it.** `G2-all` from the highest nose to the fall (`TENTHS=1` in `physics.ts`):

| s from the highest nose | balance left | board's middle over the water, m | on the feet, body weights | feet sideways against the body's middle, m/s (+ out from under it) | body up, m/s |
| --: | --: | --: | --: | --: | --: |
| 0.0 | 0.41 | -0.10 | 1.68 | -0.1 | 2.6 |
| 0.1 | 0.49 | -0.11 | 1.26 | -1.0 | 2.6 |
| 0.2 | 0.25 | 0.05 | 1.36 | -0.4 | 2.4 |
| 0.3 | 0.60 | 0.29 | 0.86 | 0.9 | 1.9 |
| 0.4 | 0.59 | 0.44 | 0.52 | -0.4 | 1.4 |
| 0.5 | 0.00 | 0.49 | 0.18 | -1.8 | 0.8 |
| 0.6 | 0.00 | 0.49 | 0.00 | 2.5 | -0.1 |
| 0.7 | 0.00 | 0.38 | 0.02 | 2.9 | -1.1 |

  The board's height is told straight down to the water; the wall stands at about 58 degrees there, so square to it 0.49 m is about 0.26 m. The balance figure is the least of three (the body beside the feet, the grip, the knees), and with nothing on the feet there is no grip: its 0 from 0.5 s on says "in the air". From 0.5 to 0.77 s the body falls freely (9.35 m/s2), and the surfer is given up before the board is back on the water.
- **`G2-turn` and the 54 degrees at 0.42 say the same; the older landing ride says the other thing.** `Goff-lands` (39 degrees at 0.29) has 0.02 and 0.00 of its balance left at 0.4 and 0.5 s, comes back onto the water and loses its feet sideways at 1.1 s with 1.5 body weights on them; there the balance goes first. So the two cures belong to two different rides, and for the snap it is the water under the feet.
- **Why the board leaves it: the turn comes while the body still climbs at full speed.** Against the four rides that stood (their stored readings, other wave, Big 1 wave 7):

| | body up at the highest nose, m/s | 0.2 s after it | highest after, s | on the feet at 0.5 s, body weights |
| --- | --: | --: | --: | --: |
| `land0` | 1.8 | 0.9 | 0.4 | 0.72 |
| `eown-lands` | 1.7 | 0.4 | 0.25 | 1.13 |
| `mon2` | 2.1 | 1.1 | 0.35 | 0.31 |
| `r2` | 1.4 | 0.2 | 0.2 | 0.94 |
| `G2-all` | 2.6 | 2.4 | 0.58 | 0.18 |

  In all five the feet go light for a moment; the four carry weight again after 0.5 to 0.6 s. `G2-all` keeps nearly all of its climb through the first 0.2 s of the turn and is thrown off the wall. That is the same thing as "a third of the climb done at the highest nose, the clips 0.62". Four rides on one wave against one on another: a strong hint, not a proof.
- **So the cure lies in how the turn begins, not in the numbers after it:** at the highest nose the quickest rise has to be behind the body. As a wish of the turn stage that would be a body going up at no more than about 1.1 m/s 0.2 s after the highest nose. Not tried.

**The night's queue: the whole turn at 0.74 of the wall, and the board thrown off it** (27 December, 21:41 to 22:38 UTC; 818 rides from each of five beginnings, then 3,414 for a landing; the clips' rise and light legs as wishes, LINE.md). Bench, kept piece, no table, no push of the surfer on the water, one wave, rule for Compress let go lifted, the three readings (`N-b` with `bodyBank` as a fourth). Lines 28 to 35 of `rides/real.jsonl`, counted from 0.

| | lines | clips | `N-a3` | `N-a2` | `N-a1` | `N-c` | `N-b` |
| --- | --: | --: | --: | --: | --: | --: | --: |
| begun from | | | `G2-all`, all but the legs 0.3 s later | 0.2 s later | 0.1 s later | 54 deg at 0.42 | E's ride |
| highest nose, deg | 58 or more | 61 | 56 | 55 | 59 | 57 | 62 |
| at this share of the wall | 0.75 or more | 0.44 to 0.97 | **0.74** | 0.65 | 0.48 | 0.43 | 0.58 |
| 45 below after, s | 0.40, goal 0.35 | 0.28 / 0.40 | **0.35** | (0.39, after the fall) | 0.48 | 0.33 | 1.85 |
| push through the curve, body weights | 1.6 or more | 1.59 | **1.62** | 1.53 | 1.61 | 1.48 | 1.78 |
| the same by the clips' measure | told | 1.45 | 1.20 | 1.17 | 1.21 | 1.19 | 1.39 |
| rise 0.2 s before, at, 0.3 s after the highest nose, m/s | 2.0, 2.5 or more, 1.3 or less | 2.3 to 3.3, 2.8 to 3.1, 0.8 to 1.2 | **2.2, 3.0**, 1.7 | 1.9, 2.3, 0.7 | 1.3, 2.6, 1.7 | 1.1, 2.4, 1.9 | 2.0, 2.4, 0.6 |
| climb done at the highest nose | 0.48 or more | 0.62 | **0.54** | 0.62 | 0.37 | 0.33 | 0.60 |
| highest after it, s | 0.3 to 0.5 | 0.4 | **0.47** | 0.40 | 0.62 | 0.60 | 0.37 |
| feet from 0.1 to 0.4 s, body weights | 0.4 or less | - | **0.22** | 0.72 | 0.92 | 1.08 | 0.42 |
| lowest point to highest nose, s | 0.9 or less | 0.69 | **0.73** | 0.90 | 0.43 | 0.55 | 0.72 |
| leaves the bottom before the highest nose, s | told | 0.42 | 0.70 | 0.88 | 0.33 | 0.35 | 0.45 |
| middle and chest clear of the water, m | dry | - | 0.01 | 0.06 | 0.02 | 0.02 | 0.05 |
| the game lets go, s from the highest nose | not | - | 0.48, posture, in the air | 0.15, balance | 0.78, posture | 0.80, posture | **-0.32**, balance |
| stands, s | 2 or more | - | 0.32 | 0.15 | 0.78 | 0.80 | no valid ride |

- **Turning later while the legs' push stays was the right beginning.** `N-a3` has the clips' climb, the height and the quickness together for the first time: it misses the nose by 2 degrees and the height by 0.01. The tail stays in the water.
- **But the second half of its turn is made in the air.** The feet turn the nose from 56 to 8 degrees in the first 0.2 s. From 0.22 s on they carry nothing, the board is thrown up (0.16 m over the water at 0.2 s, 0.53 at 0.3, 1.05 at 0.4) and spins on by itself, past 45 below and over. That isn't a snap yet, it is a turn that takes off.

| `N-a3`, s from the highest nose | balance left | board's middle over the water, m | on the feet, body weights | feet sideways against the body's middle, m/s (+ out from under it) | body up, m/s | bottom off the face toward the leading rail, deg |
| --: | --: | --: | --: | --: | --: | --: |
| 0.0 | 0.24 | -0.04 | 1.89 | 0.0 | 3.0 | 12 |
| 0.1 | 0.52 | -0.04 | 0.85 | -0.3 | 2.9 | 19 |
| 0.2 | 0.00 | 0.16 | 0.34 | -1.3 | 2.6 | 22 |
| 0.3 | 0.00 | 0.53 | 0.00 | -4.0 | 1.7 | 20 |
| 0.4 | 0.00 | 1.05 | 0.00 | 4.9 | 0.7 | - |

- **The landing search brought nothing** (3,414 rides): the numbers after the turn can't bring a board back that is in the air at 0.22 s (0.32 s became 0.35), and the last step, free to change everything, gave the turn up (nose 35).
- **`N-a2` keeps the board on the water.** It is the cheapest of the five. Its body climbs as the clips' do (1.9, 2.3, 2.3, 2.1, 1.4, 0.7, 0.0 m/s in tenths of a second from 0.2 s before the highest nose to 0.4 s after it), the board stays within 0.2 m of the water until after 0.5 s and the feet carry 1.23 to 0.46 body weights from 0.1 to 0.4 s. Its fault comes earlier: from 0.15 to 0.18 s after the highest nose the body is past the game's fall test, leaning 87 degrees with the deck at 91 (corrected, see "Is the fall in the turn a real one?" below). Ridden on past that, the nose is 48 below at 0.40 s.

| `N-a2`, s from the highest nose, ridden on past the fall | balance left | board over the water, m | on the feet, body weights | body up, m/s | lean, deg | deck, deg |
| --: | --: | --: | --: | --: | --: | --: |
| 0.0 | 0.23 | -0.04 | 1.54 | 2.4 | 71 | 80 |
| 0.1 | 0.00 | -0.12 | 1.23 | 2.1 | 80 | 93 |
| 0.2 | 0.00 | -0.06 | 0.84 | 1.4 | 87 | 91 |
| 0.3 | 0.28 | 0.06 | 0.46 | 0.7 | 76 | 66 |
| 0.4 | 0.61 | 0.18 | 0.72 | 0.0 | 66 | 50 |
| 0.5 | 0.00 | 0.18 | 0.26 | -0.6 | 63 | 56 |

- **A banked board turns as well.** In `N-a3` the bottom is lifted 12 to 22 degrees off the face toward the leading rail, and the feet turn the nose 48 degrees in 0.2 s. In `G2-all` it lies flat (0 and 0 at the highest nose and 0.1 s after), then the leading rail is pressed in (-12 and -27), and the nose goes 54 degrees in the same time. Load at 0, 0.1, 0.2 and 0.3 s: 1.89, 0.85, 0.34, 0.00 against 1.68, 1.26, 1.36, 0.86. One ride each; whether the bank helps to throw the board off isn't told apart from the empty feet.
- **The rule for Compress let go:** `G2-all` is the same ride with the rule on. `N-a3` needs it lifted: with it the nose is highest at 57 at 0.75, but 45 below comes only after 1.12 s.
- **Corrected: E's strongest first ride was no ride.** When a ride later goes over the crest, my reading wrote that over an earlier fall. In E's 50 degrees at 0.53 the game lets go 0.25 s before the highest nose, and in `N-b`, searched from it, 0.32 s before. The told line now says when the game first lets go. E's two other rides, the turns searched from G and `N-a3` hold through what was told of them; F's one ride and the first ride stored from G, which were told as no turns, let go before the highest nose as well. A to D weren't read again; they don't count for other reasons.

#### Is the fall in the turn a real one? (27 December, 22:50 UTC)

`N-a2` was ridden once more with the game's fall test asked again at every step with other readings of the force that board and body feel together (`margin.ts`; bench, kept piece of sea, no table). The margin is 1 in the middle and 0 at the last place that the hips can still catch; under 0 the body falls. Told is the worst step of each tick, always across the board.

| s from the highest nose | on the feet, body weights | margin as the game reads it | with the force of that tick | with the true mean force of the next 0.15 s | past the last place by the true force, cm | pressure across the sole, cm of 13 | grip used | knees used |
| --: | --: | --: | --: | --: | --: | --: | --: | --: |
| -0.05 | 1.5 to 1.7 | -0.17 | -0.34 | **-0.32** | 11 | 12 | 0.49 | 0.69 |
| -0.02 | 1.4 | 0.07 | -0.11 | -0.11 | 4 | 12 | 0.52 | 0.61 |
| 0.00 | 1.4 | 0.15 | -0.02 | -0.04 | 2 | 12 | 0.54 | 0.61 |
| 0.05 | 1.2 | 0.37 | 0.17 | 0.14 | - | 13 | 0.57 | 0.57 |
| 0.10 | 1.1 | 0.37 | 0.18 | 0.21 | - | 11 | 0.56 | 0.50 |
| 0.13 | 0.9 to 1.0 | 0.10 | 0.03 | 0.16 | - | 4 | 0.47 | 0.45 |
| 0.15 | 0.8 to 0.9 | **-0.12, falls** | -0.05 | 0.00 | 0 | -6 | 0.28 | 0.41 |
| 0.16 | 0.8 | **-0.14, falls** | 0.19 | -0.02 | 1 | -13 | 0.10 | 0.36 |
| 0.18 | 0.8 to 0.9 | **-0.07, falls** | 0.39 | 0.07 | - | -12 | 0.12 | 0.39 |
| 0.20 | 0.8 to 0.9 | 0.23 | 0.66 | 0.37 | - | -12 | 0.15 | 0.39 |
| 0.25 | 0.5 | 0.69 | 0.21 | 0.38 | - | -13 | 0.27 | 0.23 |
| 0.28 | 0.4 | 0.34 | -0.52 | **-0.12, falls** | 4 | -13 | 0.48 | 0.18 |
| 0.31 | 0.5 | 0.25 | -0.75 | **-0.20, falls** | 6 | -13 | 0.52 | 0.22 |
| 0.35 | 0.6 | 0.49 | -0.31 | 0.08 | - | -12 | 0.54 | 0.27 |

- **It is no false alarm by the line written before** (0.1 or more in every loaded tick): the true force gives -0.32 at the least. The game's test stays the only judge.
- **At the let-go itself (0.15 to 0.18 s) the game is about 0.1 too strict,** and the surfer truly stands on the edge: 0.00, -0.02, 0.07.
- **0.1 s later the game is too mild.** It reads 0.25 to 0.34 where the true force says a fall by 4 to 6 cm. The felt force it reads is still 10 to 11 m/s2 then, the true one is 6.5.
- **The soles can do what they do:** the pressure stays inside the feet and nothing was cut for grip or knees. But it stands at the sole's edge most of the time, first at one (until 0.10 s), then at the other (from 0.16 s on; from 0.23 s in 12 to 14 of 16 steps). The feet have nothing left to steady the body with.
- **Corrected:** I had told the balance left as 0 from 0.07 to 0.20 s after the highest nose and called all of it the fall. That figure is the least of five limits. Until 0.13 s it is 0 because the deck stands near 90 degrees (posture), which ends no ride; the fall test itself is past its edge only from 0.15 to 0.18 s. `physics.ts` now names the limit.

**F's search ended after its turn stage** (1,786 rides, 20:47 UTC): no turn. The best ride has the nose at 14 degrees at 0.20 of the wall, never comes 45 below, the middle is 0.46 m in the water, the feet carry nothing through it (0.03 body weights x s), and it goes over the crest at 1.13 s. Its cost stayed at 907, G's stood at 85 after the same stage. By the line written before it the 2,800 rides for a landing were left out. An upright surfer alone is not enough: the crest comes at F's with 6 to 7.5 m/s, at G's with 3.4 to 5.

**The rule for the whole ride:** come up out of the low turn before the wall arrives, with the deck under 15 degrees at 4 to 5 m before the crest. The clips' surfers do it too (the coordinator's reading).

A's two rides were overwritten by my own reading step: their figures are the log's, the turn's ticks are in `rides/real-A-turn.ticks.json`, the numbers of the body are gone. B, C and D stand in `rides/real.jsonl`, the jobs in `jobs/real-*.json`.

## What the surfer does on the flat after the turn

Read from one ride, whole on 89 percent of Big 1's final wall (from 33.7 s), watched for 6 s. The table ends about a second after the highest nose; from there on the game's own balance rides.

| After the highest nose | nose | over the ground | what happens |
| --- | --: | --: | --- |
| 0.8 s | 41 below level | 6.0 m/s | they come down the wall |
| 1.0 s | 36 below level | 10.6 m/s, straight to the beach | the white's end reaches them: they go to the beach and it runs along the wave |
| 1.2 to 1.4 s | from there to 4 up | 10 m/s | on the flat, the nose comes up |
| 1.6 s | 20 up | 7.9 m/s | the board slows down hard |
| 2.0 s | 15 up | 5.3 m/s | the feet carry 0.02 of their weight |
| 2.4 s | | | they fall (lost board, posture) |

So the turn was whole by the line of then (2 s to the game's fall), and the hop on the flat is what a player would notice next. What has been done against it stands above, under "What makes the landing stand".

## What a player's hands get out of the surfer (28 December, order 32, step 1)

Bench, kept pieces of the running sea, no table. `limits.ts` rides a grid of hands and takes the limits off; the rides are in `rides/limits/`, the changed copy of the surfer in `limits.patch`. The hands: R2 held in the trough with the stick to the wave; both let go; the stick thrown over with R2 pressed again.

| Line | Clips | Quick hand, today: best (share of the window) | With the three changes |
| --- | ---: | ---: | ---: |
| A1 low turn begins, to leaving the bottom | 0.32 s | 0.47 (40 %) | 0.45 (54 %) |
| A2 deepest crouch, to the longest legs | 0.50 s | 0.50 (53 %) | 0.50 (53 %) |
| A3 nose from 20 to 45 up | 0.20 s | 0.19 (34 %) | 0.21 (28 %) |
| A4 leaving the bottom, to the highest nose | 0.42 s | 0.42 (14 %) | 0.42 (18 %) |
| A5 quickest rise of the body | 3.0 m/s | 3.0 (66 %) | 3.0 (91 %) |
| A6 the feet's push on the way up | 1.45 | 1.41 (40 %) | 1.45 (71 %) |
| A7 highest nose, to 45 below | 0.40 s | never | never (3 % with the third change alone) |
| A8 the push in the 0.4 s after it | 0.39 | 0.40 (20 %) | 0.41 (23 %) |
| A9 the whole move | 1.06 s | never | never (4 % with the third change alone) |
| A10 turn back, to 120 degrees round | 1.01 s | 1.5 to 1.8 | 1.3 to 1.55 |
| A11 low turn, best 0.8 s | 69 to 92 deg | 37 deg, 0.84 g | 74 deg, 1.69 g |

A1 to A9: a window of 0.3 by 0.3 s in steps of 0.05 s round the best hand of each of the four kept pieces (245 hands). A10 and A11: one wave, `M4`, at 8 to 10 m/s.

**The three changes:** (1) the most lean the balance allows 50 degrees in place of 38 to 45, twice the pace into it, the plan's cost of a missing lean doubled; (2) R2 let go at once: no `projectionCatch`, no waiting of the legs (`legPace`); (3) the capture point's fall counts only after 0.3 s.

- **The way up was mostly the ordinary hand's.** A quick, well-timed hand gets A1 to A6 out of today's game. Usual hands (0.3 s) and keys (0.2 s) do as well as quick ones on the coarse grid, so it is the timing, not the pace.
- **A5 at its quickest:** the deck gives 2.4 to 2.8 m/s, the legs take away 0.4 to 1.3, because the wall presses them together. No rule for the legs is missing there.
- **The low turn is held by the lean's limit.** The body is 30 degrees over at 0.6 s but stops at 38 to 41, and the board reaches 34 only at 2.7 s. Its pull is about the tangent of the board's tilt. The deeper lean gives 48 degrees in 0.8 s, with the legs free 69 to 74. R2 has to go between 0.45 and 0.60 s; at 0.40 and sooner the surfer falls.
- **The turn over the top is held by the fall test.** Of 271 rides that it ended, 52 still stood 1 s after the throw without it, with the feet's own force limits on. With the readings on the board (`axis body roll`) it was 109 of 238. This does not undo the finding of 27 December that `N-a2`'s fall was a real one.
- **What it costs:** with R2 held on, change (1) throws the surfer at 2.4 s on `M4`, where today they ride on. From 10.5 m/s in the trough it throws them within 0.3 to 1 s on two of three waves (`B1`, `G2`). On both the feet are at the sole's edge: on `G2`, at 11.5 m/s, from 0.17 s on, and the margin is gone at 0.22. (The table of `limits.py` shows 0.06 for the sole there because it only counts from 10 degrees of turn on, which that ride never reaches.) With 1.7 times the pace and the plan's cost at 0.8 it holds there, by a margin of 0.06; with 1.5 times and 0.85 it holds and turns as today.
- **Not solved:** A7 and A9 came on two of the four pieces, in a few hundredths of a second, and change (1) takes most of that away again. 58 to 100 % of the rides at the wall fall, today as well.
- **No use or worse:** `RAIL_RANGE`, `TURN_RADIUS`, the rail's bite, a throw of the hips of 100 to 200 N m, stronger hips. The shoulders ahead of the board help the low turn a little and the top not.


### The deep lean's limit in time (28 December, 12:58 UTC, order 32, before step 2)

Bench, kept pieces, no table; the stick kept to the wave, a quick hand (0.1 s). Change 1 (50 degrees, twice the pace, the plan's cost) for 0.8 s from the hand, back over 0.3 s, in full up to 10 m/s and not at all from 11.5 (`held` in `limits.ts`; `time2-*`).

| | Medium 1, wave 4 | Big 2, wave 6, start `F` | Big 1, wave 7 (`B`) | Big 2, wave 6, start `G` |
|---|---|---|---|---|
| Best 0.8 s, mean of R2 let go at 0.4 to 0.8 s: today / no limit / limit | 46 / 63 / 52 deg | 53 / 63 / 56 | 50 / 54 / 56 | 56 / 62 / 67 |
| R2 held, falls at: today / no limit / limit | none by 3 s / 2.37 / 2.90 s | 1.55 / 1.35 / 1.42 | 1.28 / 1.15 / 1.15 | 1.22 / 1.05 / 1.05 |

- Over the four the limit costs 5 % of the heading, but 18 % on Medium and 11 % on `F`: over the line there.
- The runaway lean is gone (Medium: 31 to 35 degrees from 1.6 to 2.4 s, without the limit up to 70).
- The held falls stay sooner. Read on Medium and `G`: the surfer has gone further round and meets the wall sooner and squarer (`G`, one tick before the fall: 35 degrees round at 1.02 s, today 25 at 1.18). That is inside the 1.1 s, so no limit of that length changes it. The coordinator: "right and stays: coming up in time is the owner's part."
- The hard push of 3.13 body weights (R2 let go at 0.50 s, 0.70 s later) is the wall under a surfer who already stands on almost straight legs (rest 3 cm over the riding stance). The legs don't drive it, they hold it, and the game's knees bear 3.0 there. Today's surfer has the same at 2.73 (`F`) and 2.77 (`G`).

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
- `join.ts`: a whole ride walked to one of the game's surfers who came by themselves; wave, height and everything that is told of them change together in steps.
- `climbs.ts` (step A): many surfers on one running sea, each with a hand of its own, read at the wall's foot; `onSea.ts`: the wall as a surfer in the running sea meets it; `hands/`: how surfers are copied at the pop-up and the hands of the first turn's counts, from `claude/stand-depth`.
- `recount.ts`: counts told before 26 December, 06:13 UTC, ridden again from the same starts, by the old measure and by the stricter "up" of LINE.md side by side. `land.ts`: the end of a whole ride made to stand by that measure; the way up and the turn stay to the last digit; bit by bit (`stages`), from other landings (`grid`) or from the best of many tries (`search`). `rowsFrom.ts`: a table joined from two that are there.
- For the snap (26 December): `snap.ts` counts the six lines; `seek.ts` looks for one with many tries (CMA-ES), step by step in time, with the table on, from several starts at once and with the hands after the plan (`hops`); `steps.ts` walks one to another wall in small steps, `moves.ts` tells what a change does. `tableOf.ts` makes a table for a stored ride, `landing.ts`, `apart.ts` and `dark.ts` tell a landing tick by tick, from two starts, and what the fall test would say asleep. `startOff.ts` counts how far a start may be off, `holds.ts` what the hand has to know, `few.ts` how few numbers do it, `courses.ts` the ways of many tries. `wayBack.ts` and `takeOver.ts` are the hands after the turn, `place.ts` prints where a start lies in the sea. `keepSeek.ts` is `seek.ts` for a computer that has no recordings; `helpers.ts` shares the rides among processes. `budget.ts` tells what turns the board, `quicker.ts` looks for a faster turn from its own times, read between the ticks (many tries, `tries.ts`, or measured steps).
- `physics.ts`: the body's middle as a thrown thing, tick by tick: heights, speeds, the load on the feet, the way the nose points beside the way the body goes, and how much of the body's change of speed the feet gave.
- `faster.ts`: a stored ride once more, also with more speed at its start (`MORE`) or with the legs' rules lifted (`LETGO`), and one line of what came of it: push before the top as a clip is read and tick by tick, climb, load, legs, landing. `into.ts`: another speed, another way or other legs from the wall's foot on (`Enter.as`, `Enter.free` in `wholeRide.ts`): a grid of places, then many tries in steps, or on from a stored ride (`begin`). Its jobs are in `jobs/into-*.json`.
- For a real surfer's own entry (27 December): `chainKeep.ts` rides a plain hand from the usual start in the running sea and writes down the sea around the surfer and, with `carry.ts`, the surfer whole, to the last digit; `chainCheck.ts` sets them down again and compares tick by tick (`FIND=1` first: which wall is theirs). With `WHO=<that file>` a job of `into.ts` with `who: 1` begins there: the body's numbers take over at a tick of the job. `TAKE` in `chainKeep.ts` rides a found one in the running sea.
- `margin.ts`: the game's fall test asked again with other readings of the felt force, and what the soles do. `near.ts`: ten neighbours of a found ride.
- `rule.ts`: one movement for many starts (LINE.md, "A rule for the turn"): a set of rides with their answers, and practice that says which is taken from where. `gather` finds more rides, `practice` makes the choice, `which` tells whether a ride is missing or the wrong one taken, `learn` and `tune` change one ride for many starts at once. `jobs/gate-rule.json` builds the gate's rule again from `rides/gate-rides.jsonl`, `jobs/gate-gather.json` looks for more rides.
- `kinds.ts`: every steep wall of a sea by how fast its water runs over the crest, with its place, its height over the still water and the depth there. `met.mjs`: which of them the game's surfers meet, and for how long the water over the crest stays slow there. `slowWall.ts`: two trials on the bench only, the same wall with slower water (`SLOWWALL`: at most so much over the crest, or a real face's pace); without it nothing changes. `fits.ts`: on which wall, and from which moment of it, a whole ride fits best by its own table. `whites.ts`: every crest of a sea, five times a second, along the whole beach: where a wave begins to break, and how high it is there.
