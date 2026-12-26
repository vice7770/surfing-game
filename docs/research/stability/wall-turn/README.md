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

## The tools

- `wholeRide.ts`: a ride, a wall, when a ride is whole, steering with full knowledge. `answers.ts`: the table, and riding with it. `tables.ts`: the door. `walk.ts`: carries a ride from wall to wall with its table. `search.ts`, `settle.ts`, `grow.ts`: looking for rides and making them safer by steering.
- `keep.ts`: keeps a recorded sea's steep waves. `mixWave.ts`: a wave between two waves. `seaKeep.ts`: the game's own sea with a kept wave's wall. `walls.ts`, `climber.ts`, `table.mjs`: the walls of a sea and who could climb them.
