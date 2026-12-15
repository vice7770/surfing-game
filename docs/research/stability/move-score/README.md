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

**The address** is `address.txt`, after the owner's base in `move-probe.ts`. It is his of 2026-12-15, 18:50 UTC, less
`mapEdge`, which only draws. The first full score was run just before that change, with `deepen=on` and without
`bothHeld`. Rides that never press L2 are the same in both (K6).

To try a change, give its switch and a name. Both sides then stand side by side in the table:

```
python3 -I docs/research/stability/move-score/tools/run.py --mode full --out <folder> --b 'lean=&leanMetres=on'
```

- A switch that only the rider reads rides the same waves in the same process as the game today.
- A switch that changes the sea gets its own process and its own sea. The two sides then don't share their waves exactly.
- `--address '&switch=..'` adds a switch to both sides.

**What comes out:** `score.md` (the table, then every measure), `moves.svg` (where the board points and how tall the body
is, ours beside the clip's), `rides.jsonl` (one line a ride) and the raw rows, which stay out of the repository.

`tools/timeline.py <folder> bottom,top` prints what the board and the body do after the input, step by step, to see why a
move misses. [first-score/](first-score/full/score.md) holds the first score.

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
