# Order 8b: the weight goes back only as far as the nose stays low (an addition to `?backFoot=press`)

*Claude, the orchestration (Opus 5.5), 2026-12-17, 10:37 UTC (it replaces the text of 09:53, which had 0.30 m with the stick in the middle). For order 8's builder, right after order 8's hand-back, on the same branch `claude/back-foot`. Model and effort as before: **Opus, high**. Order 8 stays in force except where this one says otherwise. The switch stays off by default and gets no new value: nobody has ridden order 8's press yet, so this replaces its rule for the way.*

## 1. Why, and what it gives

The owner lets the button be held for a second. With order 8's rule half a second is safe and a whole second throws a quarter to a half of the rides: the nose comes up, the board rides on its tail, and the balance loses it. A surfer keeps the nose down with the same weight. The evidence is section 33 of [measured/README.md](../recorded-sea/measured/README.md).

| still up, or down | nothing pressed | order 8's rule | this order |
| --- | --- | --- | --- |
| held a whole second in a turn back, twelve recordings, 831 starts: up after 2 s | 545 | 387 | 550 |
| held 0.4 s, the same starts | 545 | 545 | 559 |
| a press in each pulse of the owner's pump, 36 rides: down by 3 s | 8 | 36 | 8 |
| 0.1 to 0.6 s after the stand, 108 rides: down by 3 s | 24 | 41 | 24 |
| five times a second, 108 rides: down by 3 s | 24 | 44 | 24 |

The nose still comes round 0.2 to 0.25 s sooner. After a second it is up to 4° less far round than with order 8's rule on Big, 3 to 10° less on Medium and Practice. A straight press brakes about 0.1 m/s. The coordinator's line (the quick lean only while the button is held) isn't needed beside it: the pump's count is the same with and without.

## 2. What to build

**[order-8b.patch](order-8b.patch) is the code that rode those counts**, on b882689b (`git apply`): `backFootPress.ts`, `backFootStep`, and the water handed to `beginStep`. Read it, make it yours, and write its tests; change nothing in what it computes. In short, in place of the two timed moves:

```
kept besides:  up0, rise      // both empty at a new press

ready = 0.8 s or more since the stand                                       // before that a press does nothing; a button still down starts it then
held  = ready and down and t < 1 s
up    = asin(f.y) − atan((sx·f.x + sz·f.z) / hypot(f.x, f.z)),  deg        // the nose above the water: f the board's forward, (sx, sz) the water's slope at its centre of mass, at the start of the step
rise  = first step of the press ? 0 : rise + 0.3·((up − up0)·60 − rise)     // deg/s
keep  = clamp((8 − (up + 0.15·rise)) / 6, 0, 1)                             // all of the way at 2° or less, none from 8° on

goal  = went and (held or t < began + 0.35) ?  −0.15·share  :  0            // m
if trim < 0: goal = min(0, goal − trim)
if |steer| > 0.05: turned = true
else if turned and |lean| > 12:   goal = max(0, goal)                       // the stick let go in a turn: home until he is nearly upright, and back again if the button is still held
a  = 81·(goal·keep − x) − 18·v;   v += a/60;   x += v/60                    // a spring without a swing, 9 rad/s, there and home
on = held or goal < 0 or |x| > 0.005
```

The bench's definition is `footStep` and `pressOn` in [press.ts](../recorded-sea/press.ts) with `nose: [2, 8]`, `home: 'leaning'`, `far` and `free` 0.15; `sea-probe.ts` hands `pressOn` the water under the board. Its patches are the ones C1 had, unchanged; `pictkept.py` and `placeturn.py` were for measuring only. `ready` isn't in it: its copies all begin later than 0.8 s.

Bench fields for the rows: the nose above the water and the share it lets through, beside order 8's.

## 3. The checks

| | Check | Passes when |
| --- | --- | --- |
| D1 | The port against the bench, every field: the presses with an `F` or a `G` in [press-nose-turn.json](../recorded-sea/measured/press-nose-turn.json) (`F4` `FT` held 0.4 and 1 s from the order, `F3` `F6` a second from 0.3 and 0.6 s after it, `Fr` with the right stick full back, `G2` `G4` a second from 0.2 and 0.4 s before the stick; 0.5 s after the let-go) and with an `F` in [press-nose-straight.json](../recorded-sea/measured/press-nose-straight.json) (0.6 s), sizes 60, 70 and 80, on Big 1 and 4 of the straight, held wave, and on one curved recording | as order 8's C1 |
| D2 | The switch off, and on but never pressed | the quick stability run is order 8's in every row |
| D3 | What is left of order 8's C4: the whitewater, the air and a landing, Snap and the front pump, L2 or R2 pressed or let go in the middle of it, the right stick full forward and full back | no bad number, no jump of the weight over 4 cm in a step, no more falls than with order 8's rule |
| D4 | Left and right; unit tests for each line of the rule; the whole suite | as before |
| D5 | The cost of a step | within 0.01 ms of order 8's |

Not needed again: the moments in the table above (ridden with this very patch), the full stability report (it never presses the button), the buttons, the saved layouts.

## 4. Hand back once

The commit, the five checks with their counts, and anything in the game that differs from the bench and why.
