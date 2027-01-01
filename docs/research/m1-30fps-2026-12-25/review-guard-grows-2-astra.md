**Yes after a change. I would take `fa0fe2a90` and leave `86f9edfd2` out for now.** The biggest risk is a player getting 25 pictures a second indefinitely when the card could draw 30 with a slightly smaller picture.

## The pictures the new count misses

I used the page model, including the game's compulsory draw after a resize. These are pictures per second over 120 seconds after 90 seconds to settle, with the hold on and 3 ms steps.

| Screen | Whole picture | Main | ef8d | fa0f | 86f9 |
|---|---:|---:|---:|---:|---:|
| 50 Hz | 39 ms | 25.00 | 25.00 | 25.00 | 25.00 |
| 75 Hz | 28 ms | 22.50 | 29.87 | 29.72 | **25.00** |
| 75 Hz | 44 ms | 22.50 | 29.87 | 29.88 | **25.00** |
| 100 Hz | 31 ms | 20.00 | 29.59 | 29.77 | **25.00** |
| 100 Hz | 40 ms | 30.00 | 29.91 | 29.76 | 29.74 |
| 153 Hz | 33 ms | 30.60 | 29.93 | 30.33 | **29.00** |

At 75 Hz and 28 ms, all 1,500 holds went uncounted. Every gap was individually permissible. The guard repeatedly found the card free and rested. The same loss persisted with 5 and 6 ms steps, and through another 180 seconds.

I fixed the width in the model to distinguish an unavoidable loss from one the guard could cure.

| Screen and card | Width before → after | Pictures/s before → after |
|---|---|---|
| 50 Hz, 39 ms | 78.4% → 50% | 25 → 25 |
| 75 Hz, 28 ms | 100% → 95% | 25 → 30 |
| 75 Hz, 44 ms | 68.5% → 58% | 25 → 30 |
| 100 Hz, 31 ms | 100% → 95% | 25 → 30 |

The last three went from 750 holds a minute to zero.

Across 238 steady cases, `86f9` lost at least one fps against `fa0f` in 12 and gained one in five. Against main it gained one in 24 and lost one in none of that grid. The separate 153 Hz case above is an exception outside its even-numbered card costs.

At every integer screen rate from 48 through 165 Hz, forcing alternate holds gave 43,475 counted out of 44,931. At 123, 153 and 154 Hz it counted **zero** of 443, 459 and 462 respectively. The picture guard still detected the sustained shortage.

## The original findings

| Finding | ef8d → 86f9 | Closed? |
|---|---|---|
| 1. 50 Hz, 39 ms | 50% → 78.4% width, 25 fps both, 1,000 → 0 counted | Yes for that case |
| 2. Change of pace | 30 to 60 waited 90 → 45 s. Reverse 40 → 20 s | Yes |
| 3. 80 ms card, 570 s at the floor | Five growths → zero, 20 fps both | Yes |
| 6. Invalid timestamp | Ten spurious losses → zero. Apparent sea speed 91.7% → 100% | Yes |
| 7. Wiring, tests and paper | 19 focused checks passed. The corrected 47 ms case gave 29.07 fps | Yes |

A genuine late hold immediately after a breath, release, rest, new sea, gap, reset, invalid sample or pause counted once in all eight cases. A counter jump across a 400 ms gap still counted ten, but the sea guard discarded that measurement window.

## Growing and forgetting

With 1.5 ms jitter, both versions recovered from 90% to full width at 30, 60, 75 and 100 Hz. Both stayed at 90% at 144 and 165 Hz. A browser calling 30 times a second recovered fully.

Repeated interruptions can now prevent recovery indefinitely. A new sea every 2.4 seconds, a 300 ms interruption every 2.4 seconds, or ten missing refreshes every two seconds left `86f9` at 90% after 120 seconds. `ef8d` reached 100% in all three.

One intervening 60 fps sample erased a genuine failed 30 fps trial's penalty, reducing 40 seconds to 20. Conversely, `newSea()` retains `grewAt`. A different place with a free card immediately after growth fell from 100% to 91.3% and waited 40 seconds. Nine seconds later it stayed whole. **Clear that trial on a change of place.**

At one step, 618,528 comparisons found zero differences in width, timing, breath, wait or change decisions. The raw sea-loss value changes from negative zero to positive zero.

## The hold

The builder read the loop correctly. I reproduced 20 → 29.74 fps at 100 Hz with 2 and 3 ms steps. Including compulsory resize draws gave 29.76 → 29.74 instead. In 75,795 eligible cases with older steps outstanding, none slipped through. Of 9,870 extra draws, 60 reached a still-busy card, by at most 4 ms.

Before taking the hold change, I would require a sustained shortage with repeated holds to trigger a smaller-picture trial, keeping it only where delivery improves.

(Its list of every case stays on this Mac.)

No browser, build, whole suite, live ride or stored-load replay. The working copy is unchanged. The new losses are model findings awaiting hardware confirmation.