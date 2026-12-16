# The movement score

A repeatable test of the movement. It plays a real surfer's moves with the game's controller, on the owner's address, and
puts what our surfer does beside what the real surfer does. It changes nothing in the game.

## Run it

From the repository's root, with any output folder outside the repository:

```
python3 -I docs/research/stability/move-score/tools/run.py --mode quick --out <folder>
python3 -I docs/research/stability/move-score/tools/run.py --mode full  --out <folder>
```

- **Quick:** seed 1, 8 wave periods. About 10 minutes on a loaded machine. It stands on only a few waves, so it tells you
  something broke, not how good a change is.
- **Full:** seeds 1 to 5, 12 wave periods each. About two hours.
- **One game process at a time,** at low priority. It waits while 8 are already running. A stopped run carries on from the
  seeds it finished.

**The pump between Crouch and Compress** (the owner's, amendment 2) is its own run, after a full one in the same folder:

```
python3 -I docs/research/stability/move-score/tools/run.py --mode crouch --out <folder>
```

It writes `crouch.md`: the crouch pump beside the tall one, and beside itself without the quicker turn back.

**The address** is `address.txt`, after the owner's base in `move-probe.ts`. It is the owner's of 2026-12-16, 15:32 UTC (the
balance that knows the water and the straight, held wave), less `mapEdge`, which only draws. It needs the game of that
moment or later: this branch's own game is older, so copy this folder into a checkout of the owner's build. Each score
names its address at its foot.

To try a change, give its switch and a name. Both sides then stand side by side in the table:

```
python3 -I docs/research/stability/move-score/tools/run.py --mode full --out <folder> --b 'lean=&leanMetres=on'
```

- A switch that only the rider reads rides the same waves in the same process as the game today.
- A switch that changes the sea gets its own process and its own sea. The two sides then don't share their waves exactly.
- `--address '&switch=..'` adds a switch to both sides.
- A switch the address already has is put in its place. Until 2026-12-16 it was added behind it, and the game reads the
  first of two: `--b 'next=&waterPicture=plan'` rode `waterPicture=on`.

**What comes out:** `score.md` (the table, then every measure), `moves.svg` (where the board points and how tall the body
is, ours beside the clip's), `rides.jsonl` (one line a ride) and the raw rows, which stay out of the repository.

`tools/timeline.py <folder> bottom,top` prints what the board and the body do after the input, step by step, to see why a
move misses.

## The scores so far

Full runs, seeds 1 to 5. The table compares 22 numbers (the review of the first score counted 18 of them, without the pump
from the second start).

| | [2026-12-15](first-score/full/score.md), the curved wave | [2026-12-16](second-score/score.md), the straight, held wave | the same, with the next balance (`waterPicture=plan&foamLayer=steady&standRise=gentle&balanceKnees=off`) |
| --- | --- | --- | --- |
| numbers that match the real surfer | 1 of 22 | 1 of 22 | 2 of 22: the pump stands tall on the climb and is low on the drop |
| full stick in Compress, the nose's furthest from straight in (real: 90° after 0.96 s) | 16° | 25° | 38° |
| the whole sequence, the same | 13° | 17° | 53° |
| the turn back at the top, pointing at the foam again (real: 0.8 s) | never (6° by 1.2 s) | 1.45 s | 1.39 s |
| standing up once R2 is let go (real: 0.2 to 0.3 s) | 0.70 s | 0.70 s | 0.71 s |
| falls: a hard turn, then steady | 21 of 27 | 13 of 21 | 14 of 22 |
| falls: side to side | 13 of 27 | 5 of 21 | 6 of 22 |
| falls: the pump | 10 of 27 | 5 of 21 | 5 of 22 |
| falls: Snap | 15 of 27 | 8 of 21 | 7 of 22 |
| falls: the whole sequence | 25 of 27 | 19 of 21 | 21 of 22 |

- **What got better between the first two is falls and turns.** Both the wave and the balance changed, so the score can't
  say which did it. The sets of waves differ too.
- **The next balance turns further.** It falls as often as the game now: move by move on the waves both ride, 1 to 3 rides
  one way or the other.
- **What hasn't moved is the place.** One second after the stand the board is at the foot of the face, so every move at the
  top is still asked at 0.03 of the face's height, where a real surfer does it at 0.79 or at the lip. Reaching the top with
  the nose up the wave comes first (the gaps page, `docs/research/movement-gaps.md` on `claude/ride-everything`).

## How it works

- **The catch:** the benches' own ride. A prone rider is placed for each wave, paddles, pops up, and holds Compress from
  0.2 s.
- **The moves:** from 1.0 s after the stand, each move in `moves.ts` is sent as a controller's sticks and buttons through
  the game's own controls. All the moves ride the same waves. A ride with no input goes beside them.
- **The second start:** the pump, and the rise and fold, are also played from a board put 50° toward the open side at the
  stand, because the clip's surfer already rides along the wave. They have their own no-input ride.
- **The real surfer:** `real.json` has each number with its clip, its time and its error. Where the clips give none, the
  move isn't scored on it.
- **The rules:** [REGISTRATION.md](REGISTRATION.md) has every measure, range and filter, fixed before the first run.
- **The tool's own checks:** `zsh tools/checks.sh <folder>` runs the same seed twice and compares the files, and compares
  the two no-input rides with the carve probe's `hisway` and `hisway:angle50:c`.

## Read it

- **"Matched"** is one move against one surfer's number. It says nothing about falls, so read the falls beside it.
- **"Never (gets to 17° of 90°)"** is a miss and how near it came.
- **The falls with no input** are the same waves ridden straight. A move that falls no more than that isn't the cause.

## What it can't tell

- **Whether it feels right.** That is for a ride.
- **Whether the wave or the surfer is the limit.** The clips ride a steep pocket. On this wave the board is at the bottom
  of the face 1 to 2 s after the stand, and the inputs come at set times, so the top's moves are asked on the flat.
- **Anything the clips don't show:** their speeds, their turns in degrees, their lean.
- **How he would get there.** The second start puts the board along the wave by hand. A player has to turn it there first,
  and the other moves all start from a board pointing at the beach.
- **A player's corrections.** A script doesn't wait for the board or fix a mistake.
- **The thrown lip hitting the rider.** The probe doesn't send it, as on the other benches.
