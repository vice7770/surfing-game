# Order 8b: the weight goes back only as far as the nose stays low (an addition to `?backFoot=press`)

*Claude, the orchestration (Opus 5.5), 2026-12-17, 09:53 UTC. For order 8's builder, right after order 8's hand-back, on the same branch `claude/back-foot`. Model and effort as before: **Opus, high**. Order 8 stays in force except where this one says otherwise. The switch stays off by default and gets no new value: nobody has ridden order 8's press yet, so this replaces its rule for the way.*

## 1. Why, and what it gives

The owner lets the button be held for a second. With order 8's rule half a second is safe and a whole second throws a quarter to a half of the rides: the nose comes up, the board rides on its tail, and the balance loses it. A surfer keeps the nose down with the same weight. The evidence is section 33 of [measured/README.md](../recorded-sea/measured/README.md). Up two seconds after the order to turn back, Compress / Crouch / standing tall, 73 starts on the straight wave:

| held a whole second | Compress | Crouch | standing tall |
| --- | --- | --- | --- |
| nothing pressed | 61 | 57 | 54 |
| order 8's rule | 45 | 44 | 26 |
| with this order | 62 | 58 | 54 |

Over all twelve recordings, eight of them never seen before, 831 starts: 545 up with nothing pressed, 387 with order 8's rule held a whole second, 550 with this one; held 0.4 s 545 and 559. The nose still comes round 0.2 to 0.25 s sooner, and is up to 4° less far round after a second than with order 8's rule on Big, 3 to 10° less on Medium and Practice. Pressed 0.3 s after the turn has begun, standing tall, 15 of 54 stay up with order 8's rule and 47 with this one.

## 2. What to build

In `backFootPress.ts`, in place of the two timed moves (`moveTo`, `along`, their times and the polynomial). The start, the share by the lean, the 0.35 s a move begun lasts, the right stick held back, `on` and `since`, and everything `backFootStep` does beside it stay as they are.

```
kept besides:  up0, rise      // both empty at a new press

f     = the board's forward in the world, (sx, sz) = the water's slope at the board's centre of mass (the bench reads water.sampleAt there), both at the start of the step
up    = asin(f.y) − atan((sx·f.x + sz·f.z) / hypot(f.x, f.z)),  deg        // the nose above the water; no reading: the last one
rise  = first step of the press ? 0 : rise + 0.3·((up − up0)·60 − rise)     // deg/s
keep  = clamp((8 − (up + 0.15·rise)) / 6, 0, 1)                             // all of the way at 2° or less, none from 8° on

goal  = went and (held or t < began + 0.35) ?  share · (0.30·(over − 1) − 0.15·over)  :  0      // 0.15 m with the stick over, 0.30 with it in the middle
if trim < 0: goal = min(0, goal − trim)
if over > 0.05: turned = true
else if turned and goal < 0 and |lean| > 12:   goal = 0                     // the stick let go in a turn: home until he is nearly upright, and back again if the button is still held
a  = 81·(goal·keep − x) − 18·v;   v += a/60;   x += v/60                    // a spring without a swing, 9 rad/s, there and home
on = held or goal < 0 or |x| > 0.005
```

The bench's definition is `footStep` and `pressOn` in [press.ts](../recorded-sea/press.ts) with `nose: [2, 8]` and `home: 'leaning'` (and `far` 0.15, `free` 0.3, its defaults); `sea-probe.ts` hands `pressOn` the water under the board. The patches are the ones C1 had, unchanged; `pictkept.py` and `placeturn.py` were for measuring only. The reading starts with the press, so a press is the same whenever it comes. 0.30 m with the stick in the middle is back because the nose rule makes it safe there: it brakes as much as 0.15 m did, and throws no more.

Bench fields for the rows: the nose above the water and the share it lets through, beside order 8's.

## 3. The checks

| | Check | Passes when |
| --- | --- | --- |
| D1 | The port against the bench, every field: the presses with an `F` in [press-nose-turn.json](../recorded-sea/measured/press-nose-turn.json) (`F4` `FT` held 0.4 and 1 s from the order, `F3` `F6` a second from 0.3 and 0.6 s after it, `Fr` with the right stick full back; the order 0.5 s after the let-go) and in [press-nose-straight.json](../recorded-sea/measured/press-nose-straight.json) (0.6 s), sizes 60, 70 and 80, on Big 1, 3, 4 and 5 of the straight, held wave, and the turns on one curved recording | as order 8's C1 |
| D2 | The switch off, and on but never pressed | the quick stability run is the baseline's and order 8's in every row |
| D3 | Order 8's C4 again: the bad moments, five presses a second among them | no bad number, no jump of the weight over 4 cm in a step, no more falls than with order 8's rule |
| D4 | Left and right; the unit tests of the rule rewritten; the whole suite | as before |
| D5 | The cost of a step | within 0.01 ms of order 8's |

Not needed again: the full stability report (it never presses the button), the buttons, the saved layouts.

## 4. Hand back once

The commit, the five checks with their counts, and anything in the game that differs from the bench and why.
