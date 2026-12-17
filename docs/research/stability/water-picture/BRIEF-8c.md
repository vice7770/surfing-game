# Order 8c: the press of the back foot in a first turn (an addition to `?backFoot=press`)

*Claude, the orchestration (Opus 5.5), 2026-12-17, 16:25 UTC. For the surfer track, on top of `claude/back-foot` 4b026c8c5. Orders 8 and 8b stay in force except where this one says otherwise. The switch stays off by default and gets no new value.*

## 1. Why, and what it gives

The surfer track found it: pressed with the stick a second after the stand, the press throws the surfer in Crouch and standing tall. The bench had only ridden it in later turns. The causes, the parts ridden one at a time and every count are in section 34 of [measured/README.md](../recorded-sea/measured/README.md).

| down two seconds after the stick, or up two seconds after the order | nothing pressed | as built (8b) | this order |
| --- | --- | --- | --- |
| the first turn, the stick 1 s after the stand: Crouch, of 50 | 9 | 32 | 9 |
| standing tall, of 52 | 10 | 27 | 11 |
| Compress, of 100 | 16 | 16 | 16 |
| a later turn, 831 starts, held 0.4 s: up | 545 | 559 | 549 |
| the same, held a second: up | 545 | 550 | 539 |

A turn begins about 0.15 s sooner instead of 0.2. Nearly all of that is the quick lean (section 34, its last table), so in a first turn the press is a quicker lean and nothing more.

## 2. The code is ready: `claude/back-foot-8c`, one commit on 4b026c8c5

1. `waterPicture.ts`: the freed prices on the board's turning (`TURN_FREE`, `turnCost`, `turnFree`) are gone. The plan keeps its own prices while a press is on.
2. `backFootPress.ts`: the share of the way back is the smaller of the nose's and `(9 − speed) / 2`, with the board's speed through the water in m/s. A missing reading keeps the last one.
3. `AttachedRider.ts`: `noseAbove` became `overWater`, which gives the nose and that speed. The limit on the lean in Compress (`PRESS_MOST`, `PRESS_LESS`, `leanMost`) is gone.
4. `backFootPress.test.ts`: the speed's share, and the weight back at 8 m/s and home at 10.

Read it and make it yours. Change nothing in what it computes.

## 3. The checks

| | Check | State |
| --- | --- | --- |
| E1 | First turns, awkward moments and the pump, ridden with this very code | done, section 34 |
| E2 | The switch off against the owner's build 43aae5e12 | done: 300 of 300 rides the same in every row (Crouch, standing tall, Compress with a second of stick, climbs, straight and the owner's pump, on the straight, held wave and as recorded) |
| E3 | The whole suite | On 635a2a962: 4788 tests pass, 3 fail, the three old ones (two planing-speed cues of the peeling wave, one kept uniform) |
| E4 | The port against the bench: order 8b's D1 again with [press-speed-turn.json](../recorded-sea/measured/press-speed-turn.json) (`F4`, `FT`, `F3`, `F6`, `Fr`, `G2`, `G4`) and [press-speed-straight.json](../recorded-sea/measured/press-speed-straight.json), Big 1 and 4 of the straight, held wave. The bench's definition is `footStep` and `pressOn` in [press.ts](../recorded-sea/press.ts) with `loose: 1`, `speed: [7, 9]` and no `most` | yours, with the tool that did D1 |
| E5 | The cost of a step | yours; one square root more, nothing else |

## 4. What the help and the docs should say

The help text "Standing: hold it for up to half a second to start a turn sooner, with the stick toward the turn" can lose "up to half a second": a whole second is as safe. It is no Snap, no slide and no brake yet, and the owner should read that beside it.
