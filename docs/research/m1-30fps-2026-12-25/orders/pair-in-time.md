# Order: two steps of the sea and their picture inside 33 ms

*Coordinator on the M1, 26 December, 16:30 UTC. Two builders. The owner's question: Medium at 30 pictures a second, held, on this Mac.*

## Where we are

Whole rides with a standing surfer, Medium, 30 pictures a second, sea guard on, sea seconds 171 to 197 (`rides.py`), build `final/trial/dist` (the wall with the savings, both small cuts, the list of foam pieces):

| | sea | pictures a second | late |
|---|---|---|---|
| this morning's version | 0.57 | 28.4 | 10 % |
| with the cuts | 0.76 | 29.8 | 1 % |
| with the cuts, `snapshotPace=once` and `foamPace=picture` | 0.875 | 27.6 | 16 % |

So the picture is no longer the only limit. What the worker's side needs, from the same rides (ms):

| | without `once`, one step | with `once`, a pair |
|---|---|---|
| hand-over (start to answer), mean / middle / slowest tenth | 19.8 / 17.1 / 31.8 | 35.3 / 32.8 / 55.6 |
| of it the last wait for the card, mean | 12.6 | 9.4 |
| the same while somebody stands | 23.3 / 21.8 / 33.5 | 42.5 / 38.2 / 64.4 |
| while nobody stands | 18.5 / 15.1 / 31.1 | 33.6 / 32.2 / 53.8 |
| of the wall clock, for each | 22.0 | 38.1 |

A pair must fit in 33.3 ms with some ms to spare. Three things stand out:

1. **With `once` the worker has nothing to do while the second water is on the card.** The first step's bodies are done, its foam is left for the second step, so it waits 6 ms at best and 20 at worst. After the second step's bodies it does all the picture's work at the end.
2. **A standing surfer costs 4 to 9 ms a pair more** (10.0 against 6.1 ms a step without the wait).
3. **Between two pairs 2.8 ms are lost** because the next one is only sent when the answer to the last one has been read, and the page reads it after its own picture's work (11 to 15 ms).

## Part A: the drawn-once builder (branch `claude/drawn-once`, then joined into `claude/m1-next` by me)

**A1. The pair's foam in the wait for the second water**, behind `?snapshotPace=once`. After the first step's bodies the next water goes to the card, as now. Then, in the wait, work out what only the picture reads and what does not need the second water: the lip's columns, the drawn white, the foam and its sections, bubbles, spray, for the time of both steps, from the first step's water. That water stands in the middle of the time it is moved over, so the foam's way is at least as right as with the last one. After the second step's bodies only the snapshot itself is left, and what must be read of the last water.
- Newly born foam may come one step (1/60 s) later. Everything that is felt or heard stays as it is: the same proof as before (0 numbers of what the rider feels, in 800 pictures with a standing surfer).
- Say what else changes in the snapshot, in numbers and in one held picture.

**A2. The next pair is sent before the last answer is read.** Two sets of buffers; the worker does one after the other (its handler has waits inside: they must not run into each other). At most one pair ahead. A press still goes with the first step sent after it. Only the solo sea; rooms, recorded seas and the Wave Lab keep their way. Behind the same switch.

**Your other comparisons:** let the one that runs end; the rest wait. They would have to be made again after A1 anyway.

## Part B: the sea's builder (a new branch `claude/standing-cost` from `claude/m1-next` faaf6ebe8)

**B1. What does a standing surfer cost, and where?** One profile of the sea's worker (Chrome's own profiler in the worker's session, `Profiler.start` with 0.2 ms between samples) over 20 s with a surfer who stands, on the wave that has a steep wall, and one over the same sea seconds without a surfer. A table: function, ms a step, both cases. Then the ten dearest functions with one sentence each: what asks for them, and how often in a step.

**B2. The same bits for less.** Whatever is worked out twice, looked up where it is known, or made new each time (arrays, closures) in what B1 finds. `SteepFaceTracker.ts` (0.7 ms a step) is on the list: the other computer welcomes a cheaper follower as long as no lane changes. Nothing that is felt may change: the same bytes over the whole test rides (`report:stability` quick run before and after, and the four rides you used for `claude/sea-step-clean`).
- Stop and write to me if the largest part is a sum that cannot be had cheaper with the same bits. Don't trade the ride for time.

## For both

- One heavy command at a time, always through `quiet.mjs` and `nice -n 20`; the card's row is shared.
- Before and after with the same numbers as in the table above: `long.mjs … --stand --seconds=75`, then `rides.py 171 197`, and the pair's own times (mean, middle, slowest tenth).
- One commit for each part, the touched tests, a short page in `docs/research/m1-30fps-2026-12-25/`.
- Effort: high. The causes are partly open and the ride must not change.
