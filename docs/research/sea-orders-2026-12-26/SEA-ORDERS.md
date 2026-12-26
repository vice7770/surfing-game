# The next order already with the sea's worker: `?seaOrders=two`

*Sea-orders builder on the M1 (Claude Opus 5.6), 26 December 2026. Branch `claude/sea-orders`, code 5b46e10cd and 837b30430. Off by default.*

**It is not worth its code. Closed, off by default.** The number that counts is the real FPS: the pictures a second times the sea's pace, second by second. The switch did not raise it.

| M1, 30 pictures a second, standing surfer | **real FPS** | nine seconds in ten reach | sea's pace | pictures a second |
|---|---|---|---|---|
| Big waves, today | **25.6** | 18.6 | 0.906 | 28.0 |
| Big waves, `seaOrders=two` | **25.5** | 17.5 | 0.920 | 27.8 |
| Medium waves, today | **28.6** | 26.2 | 0.985 | 29.2 |
| Medium waves, `seaOrders=two` | **27.3** | 20.9 | 0.961 | 28.5 |

One ride each, sea seconds 225 to 285 and 171 to 238. Only "Medium, today" ran on a quiet machine. The other three are marked DISTURBED by the control sum of the processor (at most 20, 17 and 17.7 ms, the limit is 15.9), and in the second Medium ride a pair's work took 29.3 ms instead of 26.1. So the rides don't show that the switch does harm; they show no gain. The model puts the most to be had at 1 to 4 % of the sea's pace.

## The other computer's three lines

From the stick to the first picture that shows it, per push, in ms:

| | mean | half | 90 % | 99 % | most | over 150 ms |
|---|---|---|---|---|---|---|
| Big, today | 74.0 | 67.0 | 85.2 | 166.7 | 301 | 27 of 1854 |
| Big, two | 62.2 | 66.1 | 92.1 | 164.5 | 250 | 21 of 1803 |
| Medium, today | 54.5 | 65.5 | 68.3 | 101.6 | 134 | 0 of 1990 |
| Medium, two | 52.2 | 34.1 | 83.2 | 133.8 | 234 | 14 of 1941 |

1. **The median not later: yes,** in both seas.
2. **Nine in ten not later: no,** in both, by 7 and 15 ms. In Big waves that is hardly more than chance: over four shorter stretches it is 84 against 87, 83 against 83, 117 against 117 and 67 against 71. In Medium the second ride was the slower one; on its own pictures today's rule would give 99.7 in the model, and the switch 83.3.
3. **Never two orders in a row with an older input: yes in Big waves, no in Medium.** Big: 8 of 1817 orders, never two in a row. Medium: 7 of 1999, and once two in a row. Both of these had just begun their work when the next picture came.

It is not zero push by push either: in the model 5 to 12 % of the pushes are seen later than today, and 37 to 53 % sooner.

## What it does

The page asks the sea's worker for steps, two at a time at 30 pictures a second. Today it sends an order only after it has read the answer to the last one. While the page draws it reads nothing, so the worker stands still. With the switch:

1. **One order goes ahead.** At a picture's begin, if one order is under way and a full one is asked for, it goes too and waits in the worker's mailbox. Never more than two, never half a pair, and none when an answer is read.
2. **Its input is renewed.** While an order waits, the page sends its newest input at each picture's begin, without the big arrays. The order takes it when the bodies first need it: after the wait for its first water, which doesn't depend on the player.
3. **Each push counts once.** Pop-up, retry, placement, front pump and back foot go in exactly one message. The worker adds them to the order that waits, or to the next one if that has begun. The stick, snap, compress and the sprint are held: the newest counts.
4. **Nothing told once is lost.** Two answers read between two pictures are more common with the switch. What a snapshot tells only once goes over into the next: where the lip landed, the paddle's strokes, the board's knock on a fallen surfer.
5. **Only the ordinary solo sea, and only at the 30 limit.** In a room and at 60 the messages are the same as without it. The first form (5b46e10cd) also sent ahead at 60; that was a fault.

**The trap with the restart.** A restart sends "restore the sea" and then the placement. If an order waits, a renewal would hand it the placement, and it runs before the restore: the surfer would be put on the old sea and lost. So an order that waits takes nothing more once a restore has come.

**A fault of today, left as it is without the switch.** The first of two answers read between two pictures is lost, and its sounds with it: `src/game/WorkerSurfZone.ts`, line 130 at 0e41fbdaa, puts the new snapshot in the old one's place, and `soundFrame` in `src/main.ts` hears only the one it finds. In the ride of today's rule in Big waves that was 8 of 1801 answers; worked out from older rides, 30 to 136 of about 1750.

## Why the first form was not enough

Without the renewal an order kept the input of the picture that sent it. When the next picture began before the worker got to it, that input was older than today's. Counted per order this looked harmless (131 of 1841 in Big waves). Counted per push it was not: worked out on the pictures of an older ride in Big waves, 99 % of the pushes were seen within 283 ms instead of 200, and up to nine orders in a row were older. So the pushes are the measure here, not the orders.

## The model against the rides

The model takes a ride's own pictures and times of work and changes only the rule.

| the sea's pace | the ride | the model with the ride's own rule | the model with the other rule |
|---|---|---|---|
| Big, today | 0.906 | 0.907 | 0.936 |
| Big, two | 0.920 | 0.915 | 0.878 |
| Medium, today | 0.985 | 0.983 | 0.990 |
| Medium, two | 0.961 | 0.957 | 0.936 |

It hits the pace of all four rides to 0.005, and the mean time of a push to about 2 ms. Its gain of 0.03 to 0.04 in Big waves is not in the rides' real FPS: the pictures were a little fewer in the ride with the switch. The numbers are in `rides.txt`; `push.py` reads them from a ride made with `orders.js`.

## The tests

- **The same sea:** the same orders give the same snapshots to the last digit, whether the next one waits or not, with an export, a restore and a retry between. An order renewed on the way steps the same sea and ride as one that had that input from the start.
- **Each push once,** five kinds in six places: before the order goes, while it waits, just before and just after its work begins, in its second step, and with an answer that is never shown.
- **The restart,** the change of the limit from 30 to 60 in the middle of a ride, no buffers lent twice, answers in order, no pair split.
- **Without the switch** the messages are those of the file before, against a recorded list.
- Each of these faults, put in on purpose, was caught: late pushes dropped, an order left open after a restore, a renewal that replaces instead of adding, and the first of two answers not carried over.

## What was not tried

- More than one ride for each case, and Big waves on a quiet machine.
- No person has ridden it: the surfer in the rides stands, and the pushes are counted from the times of the messages, not from a real stick.
- A renewal's arrival in the worker is not written down. The counts take it that a message sent before an order's first water came back was read before it.
- Low, other spots, and a fall with a restart in the running game.

## What is left in the step

**In Big waves about 0.6 to 0.9 of the 9.7 ms a step, with the same bits: an estimate, nothing is built.** The 9.7 is the coordinator's average for the work between a step's water coming back and the next one going out (14 in the slowest tenth). The shares are from one short profile after the eight commits of the standing-cost work (`step-big.txt`: 80 pictures, beside other work, the first third left out).

| part of the step, Big waves | share | ms a step | cheaper with the same bits? |
|---|---|---|---|
| board and surfer | 47 % | 4.5 | **the lip's strikes, 0.25;** crumbs, up to 0.2 |
| the air and its sources | 22 % | 2.1 | no: the sweep over the cells (1.5) is compiled already, two cells at a time, and leaves out quiet stretches |
| the roller | 14 % | 1.4 | **reading the sea's profile, 0.2 to 0.4** |
| steep face | 5 % | 0.5 | nothing large enough to see |
| front | 5 % | 0.5 | nothing large enough to see |
| breaking, the held break, new breaks | 6 % | 0.6 | nothing large enough to see |

1. **The lip's strikes.** Whether the falling lip hits him is asked seven times a step, once for each part of his body, and each time it goes through the whole lip (`AttachedRider.strikeBy`, `PlungingLip.forEachContactNear`). One question for the whole body first would skip nearly all of it when no lip is near. In Medium waves about 0.15 a step.
2. **The roller's reading** (`SpillingRoller.ts`, `read`) is the largest single function in script, 8 % of the step, 0.75 ms. It reads the sea's height every few centimetres along a line toward the beach, for each column anew. As one more compiled kernel beside those in `src/wave/kernels` it could take half to three quarters of the time. That is the least certain number here: its numbers lie far apart in memory, so two at a time helps less than in the sweeps.
3. **Crumbs in the bodies.** No other function there is above 7 %. Asking the water is about 30 % of them, the lean's plan 13 %, the fins 9 %.

What makes the slowest tenth slow was not looked at. More from the bodies would need fewer sub-steps or fewer places under the board, and that is another feel.

### The whole pair

A pair of steps in the parts of `scripts/drawn-once-pair.ts`, `?snapshotPace=once`, 600 pictures each beside other work, so 2.5 to 3 times slower than in the game. The shares count, not the ms (the coordinator's runs).

| part | Medium waves | Big waves |
|---|---|---|
| **board and surfer** | **12.8 ms, 28 %** | **12.3 ms, 30 %** |
| roller, pocket, steep face, lip | 8.5, 18 % | 7.4, 18 % |
| the air and its sources | 7.2, 16 % | 6.2, 15 % |
| what is only drawn | 8.0, 17 % | 6.0, 14 % |
| the snapshot | 6.4, 14 % | 6.1, 15 % |
| breaking and front | 2.1, 5 % | 2.1, 5 % |
| all (with today's way) | 46.4 (57.5) | 41.7 (56.4) |

At Low, on a quiet machine (Medium waves, 100 pictures): 13.15 ms a pair against 16.83 today. Board and surfer 3.85, roller and wall 2.5, the air 1.9, the snapshot 2.1. What nobody reads at Low is 0.3 ms of it (the groove 0.21, the hull read for it 0.04, the splash list 0.04), so nothing is built there.

**`once` on the steep wall:** the felt numbers are the same to the last digit (230 pictures, 0 differ; beside it 330 with the surfer standing in 327, also 0). But he stood on the wall in only 19 of them, in seven starts, and nobody has stayed longer on it. A longer proof there is missing.
