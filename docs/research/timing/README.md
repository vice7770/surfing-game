# The time map

How many seconds lie between the moments of a surfer's move, how fast they go up the wave and how hard they push: in the owner's clips and in our game, by the same rules, side by side. A base like the [balance report](../stability/README.md): it says where ours is furthest from a real surfer, and whether a change brings it nearer.

## Run it

```
npm run report:timing                          today's game, one sea of Medium and one of Big, two processes
npm run report:timing -- --mode full           three seas of each
npm run report:timing -- --sets                the seas with their sets, as the game has them since 31 December
npm run report:timing -- --b '&legPace=crouch' a second list of switches on the same waves (an empty value takes a switch out)
npm run report:timing -- --against <report.json>   an older report in the place of the second list
npm run report:timing -- --rides a.json,b.json     stored rides in the place of new ones
npm run report:timing -- --reuse               the report again from the rides already there
npm run report:timing -- --unchecked           also the clips nobody has checked; the report says so
```

It writes `report.md`, `moves.md` (every kind of move with its water, speed and force: "The water" below), `report.json`, the picture `turn.svg` and one picture a clip (`clip-NN.svg`: nose, speed, push and water on one time axis, ours beside it) into `dist/timing/<mode>` (`--out`). Today's switches come from the game's own page (`breakline-switches` in `index.html`). A switch a ride isn't built with stops the run, except the ones only the page draws with (`DRAWN` in `scripts/timing-report.ts`).

**The sets** (1 January 2027). Since the Canyon's waves come in sets (`seaSets=on`) the quick run met 5 waves in place of 11, and the time map seemed to say that the surfer had become slower: quickest rise of the body 1.10 m/s in place of 2.62, one climb to the highest nose in place of 18. On the same waves nothing had changed: without the sets every number was that of 31 December. So the report takes `seaSets` out of its list by itself and says so; `--sets` leaves it in. With the sets in, give it more time (`--periods 20`) or more seas.

The quick run took 8 min 42 s on 27 December with the machine full (two of nine processes). **The first table of today's game** is [today-2026-12-27.md](today-2026-12-27.md), its picture [today-2026-12-27.svg](today-2026-12-27.svg); `--against docs/research/timing/today-2026-12-27.json` holds a later run against it, ride by ride.

## What rides

Every wave the surfer catches is ridden once by each hand of `scripts/timing-hands.ts`, all from the same moment of the pop-up, so that hands and lists are compared on the same wave. A hand sees what a player sees, 0.2 s late, and holds the stick full over or not at all: standing up with nothing held; the owner's start; the low turn into the turn at the top, begun 0.3, 0.6 and 1.0 s after the stand and let go 45 or 20 degrees before the board points along the wave; the turn back; the owner's pump. How late the low turn is let go decides much: in a try on five waves of Medium no surfer came back from a low turn held to 20 degrees or longer, three did when it was let go at 45. The owner's start gives, step for step, the ride of the stability report's `hisway` on the same sea.

## The rules

- The moments are the ones of [PROTOCOL.md](PROTOCOL.md). How each is found in a ride's numbers stands in one line beside its name in `scripts/timing-moments.ts` (`HOW`), with every threshold in `RULES`. Changing one changes the measure: the known rides' test then fails, and older reports can't be compared.
- A moment that isn't there is `null` with a word why, and the table says how many rides or clips each number stands on. Nothing is filled in. So a nose that was still coming up as the surfer fell has no highest point, and nothing is timed to it.
- Speed and push are the same for clips and rides: the body's middle (0.6 hips, 0.4 head), up and down only, a curve through 0.1 s (speed) or 0.18 s (push) on both sides. The feet's push upward in body weights is 1 + the upward acceleration / g. What the feet carry in all directions, the water's own speed and the way toward the beach are under "Only our rides can tell": no clip from the beach shows them.
- The middle of the clips is the middle of each clip's own middle, so that a clip with four turns doesn't outvote three with one.
- From above, a turn is every swing of the nose of 30 degrees or more, as a sensor on a board counts them. Only finished turns are counted; how many a fall cut off, and how far those had come, stands beside them. The gaps are chosen from how far and how fast (degrees a second), never from a turn's seconds alone: one that stops early is short, not quick. The low turn ends where the nose stops coming round toward the wave. The paper behind the sensors' numbers marks the change where the board goes over from one edge to the other; in the two known rides that lies 0.5 s after it and 0.3 s before it (`rollLate`), so the seconds of the two turns depend on the split. The degrees are the most any split can give: with another one ours would only be smaller.

## The real side

| Source | Where | How sure |
| --- | --- | --- |
| The owner's clips, all of them | `clips/*.json`, one file a clip and reader, the water inside; `water/*.json`, the water alone, of clips 52 to 55 | clips 1 to 51 were read once, by one reader each; of 17 of them (`sampled` in the file) a sample of moments was held against the pictures by the coordinator and fits, the others were checked by nobody (`--unchecked`) |
| Of these clips 52 to 56 | `clips/*.json` | the highest nose, the longest legs and the nose 45 below were looked at again on the pictures; every other moment was read once (° in the tables) |
| Sensors on boards | `published.json` | means over many turns; their error is that of the mean, not how much turns differ. The ones marked ² are from our older notes, not read again at the source |
| Clips read before | `older.json` | every reader set the ends their own way: shown as a range, never as a middle |

How much each clip is slowed is in its file with the reason: 52 runs in real time, 53 and 54 are five times slowed, 55 four times. 56 is slowed by something between 2.4 and 3.0: it gives the order of things, no seconds. Only 53 and 55 have a line that holds still, so only they give heights, speeds and pushes.

**A new clip file** counts once it has `checked: { "by": "…", "moments": ["T1", …] }`; until then the report names it under "Waiting" (`--unchecked` counts it anyway). `speed.settled: { "factor": 5, "why": "…" }` sets its clock (`null`: no seconds), otherwise its falling drops do. `still_line: true` only if the track's line doesn't move with the water. No names and no titles in these files, and no pictures.

## The water

`moves.md` has one table for each kind of move (turn at the top, low turn, turn back, pump, tube, standing up, air, layback, floater, fall, trim): its seconds, speed, push and water, the clips beside ours. Every line says how many moves of how many clips it stands on, and how many of those have only a likely clock.

- **The clips' water** is timed from the move's own moment (the turn at the top: the highest nose): the first water (`A0`), it stands closed (`A1`), highest (`A2`), the last new water (`A3`), half of it single drops (`A4`), all of it down (`A5`); its height 0.1, 0.3 and 0.5 s after the first water, its length, how much of its height is closed, how fast it leaves and where on the board. `+`: at least so much, it ran out of the picture. The four snaps of clips 52 to 55 were read twice by two readers who didn't see each other's numbers: they are two reads of one move, and where the two lie further apart than their own errors both stand beside the middle. The readers' errors: about 0.1 s, half a metre, a quarter of a speed.
- **Our water**: at every step of a ride the hull's sheets become the game's own pieces of foam and fly as the game flies them (`scripts/splash-flight.ts`); the wall they make is read as a reader reads a clip's. The height is what one in twenty of the pieces thrown is over; closed is where no more than 0.35 of what stands behind comes through (that share is ours: 0.15 makes a hard low turn 0.13 closed, 0.5 makes it 0.53).
- **A clock** is known (falling drops, or real time), likely (its reader sees every picture new, or real time without a proof: it counts in seconds, marked and counted apart) or unknown (it counts for the order of things, heights and shares, never for seconds, speeds or pushes).
- **A held picture** is taken out of the time: the movement goes on where it stopped.
- **A camera that isn't at the side** (behind, above, in front, on the board) shows the nose's angle in the picture, not a climb: nothing timed by the nose counts there.
- **A stretch that no body can go** (more than 2.5 g up or 1.25 g down) gives no push and no speed; its moments and its water stay.
- **The push on the way up** needs less of a track than a push point by point: from the hips' lowest point to their quickest rise, 1 + (rise speed gained) / (g x seconds), with its error; ours read from a point each 0.08 s, as a reader's track has them.
- **Push and water held against each other**: the push times the seconds the water leaves, divided by its speed, is the most water it can have thrown. Only the push up is known from a clip: on a steep wall much of the hull's push goes outward, toward the beach, where nothing of it is seen. So this is a check of size, not a true bound.

A new clip file with moves and their `water` only has to be dropped into `clips/`; one with the water alone into `water/`. A second whole file of the same clip counts as a second read of the same moves.

## What it can't read

- What the water does in the report's rides beyond the pieces the game draws: spray that is mist, and the sea's own foam.
- The hands and feet of standing up (`P1` to `P6`): in the game they are the drawing's fixed times, the same on every wave.
- The hips are the riding body's, not the drawn one's: what only the drawing adds isn't here.
- A turn at the top counts from a climb of 0.4 m with the nose 20 degrees up, once the body has left the bottom. Below that it is told only as "how high the nose got".
- Some of our times are set, not ridden: the pump's rhythm is the hand's, and how long a turn is held is the hand's too. The report says so where it matters.
- The line from the feet in a clip stands on two turns; PROTOCOL.md, section 5, says how sure it is.
- The nose has no angle from the beach while the board points at the camera (`seen`): then a moment is missing, not guessed. A board that goes round flat past the camera has not gone over the top.
- A clip's angles are the picture's. A camera from the side or above changes them, and with them the moments at a fixed angle (`B2`, `B3`, `T2` to `T5`).

## Known rides

`known/fast1.json` and `known/r2.json` are two stored rides whose moments were first worked out by another program. The tests hold them to 0.02 s and 0.1 m/s. Ridden again on 27 December for the shoulders, the feet's load and the speed through the water, they came out the same to the fourth decimal.
