# Order: the next order already in the worker's mailbox (`?seaOrders=two`)

*Coordinator on the M1, 26 December 2026, 20:10 UTC. For the builder of `snapshotPace`. Small: one file on the page's side, a switch, tests. After your build-3 is on ab20c87aa, before the list of what Low doesn't draw.*

## The question

Today the page sends an order to the sea's worker only after it has read the answer to the last one (`WorkerSurfZone.flush`, one `inFlight`). While the page draws (15 ms a picture on Medium) it reads nothing. So an answer that comes in the middle of a picture lies there, the next order waits, and the worker has nothing to do. When the sea is the limit, that is lost time.

What it costs, from the workers' diaries of the rides (`timeline.py`), and what a second order would win, worked out from the same pictures and the same times of work (`mailbox.py`; "as today" checks the model against the ride):

| Ride (`t2-*`, standing) | work a pair | the worker waits | sea in the ride | model as today | model with the next order there |
|---|---|---|---|---|---|
| Big waves, `t2-both`, sea 225 to 285 | 34.3 ms | 3.1 ms | 0.893 | 0.877 | **0.921** |
| Medium waves, `t2-both`, disturbed machine | 32.9 | 3.6 | 0.912 | 0.900 | **0.947** |
| Medium waves, `t2-once` | 35.8 | 3.4 | 0.851 | 0.856 | **0.886** |
| Medium waves, `t2-both`, quiet machine | 24.1 | 9.8 (nothing to do) | 0.996 | 0.994 | 0.996 |

## What to build

In `src/game/WorkerSurfZone.ts`, for the ordinary solo sea only (as `stepTogether`; a room keeps its way):

- A third set of buffers, made when the worker says ready. `spare` becomes a list; `inFlight` a count of orders under way, at most two; `inFlightSteps` their sum (`outstandingSteps` keeps its meaning).
- When nothing is under way, send as today. When one order is under way, send the next one ahead **only if it is a full order** (`pending >= maxBatchSteps`). Never split a pair for it: a single step ahead would cost a hand-over of its own.
- The presses (pop-up, retry, place, front pump, back foot, reactions) go with the order that is sent first, once, as now.
- The worker needs nothing: `queueSolo` in `SurfZoneWorkerCore.ts` already does the solo orders one after the other. Check that, also for a restart, a retry and `exportState` while two orders are there.
- The switch `?seaOrders=two`, read where `snapshotPace` is read. Without it the file does what it does today.

## What to prove

1. Tests with the fake port: never more than two under way; no pair split; each press carried exactly once and in the order in which it was made; answers in order; buffers never lent twice; without the switch the same messages as today (a recorded list, before and after).
2. In node, through `SurfZoneWorkerCore`: the same steps with the same inputs give the same snapshots to the last digit, whether two orders wait or one.
3. **How old the input is.** With the order sent at the picture's begin in place of the answer's arrival, the input is the one read for that picture. Say in how many of the orders of a recorded ride it is another one than today, and by how many ms, in a held 30 and in an overloaded stretch. The rider's feel is the main thing in this game, so this number goes to the top of your report.
4. One ride each in Big and in Medium waves, `t2-both` against `t2-both` with the switch (`long.mjs --stand`, `--waves=Big`, `no-blur.js`): sea, pictures, the worker's wait in `timeline.py`. In the row, one after the other.

Write it into your page. Report in a few lines: the commit, the input's age, the rides.
