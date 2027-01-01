# Codex (Astra, xhigh) on `claude/guard-one` 6f9e453e7, 1 January 2027

The order was: read the change independently, attack the rule on paper, and say whether it may go into `main`. Below is its answer as it came. What became of it stands in `orders/guard-one-2.md`: both changes it asks for are in the second part,
and a third one (ten seconds after new settings and at a new place) cures the rows "Steady", "Enlarged window" and "Already behind" of its second table as far as they come from a beginning.

---

**Yes after two changes.** A player paddling out at 30 can spend the next 12 seconds at 20. Another can lose half the picture’s width for the rest of a ride while still getting every picture. I would cure both before merging `6f9e453e7`.

I compared the actual guards and extracted page functions against `1d22423e9`, with a simulated card, worker and display. The card model uses the test’s 60% area-dependent cost. These are model results.

## 1. The two reasons to wait

**Entering the Canyon can throw away a working size.** With a 50 ms card, both versions settled on the beach at 57.7% width. On entering a new Canyon sea, today’s game held 30 throughout. The new one jumped to 100%, drew 20 for twelve consecutive seconds, then recovered. Over the first 20 seconds it averaged 23.95 against 30.

The first reductions came at 6.03, 9.07 and 12.12 seconds. `seaGuard.ts:255,327–352,377` explains why. Three seconds are ignored, then one second is needed to read the speed and two to confirm it. Ordinary reductions are consequently about **three seconds apart**.

Give the sea guard a starting level close to the width actually drawn when it takes over from a smaller picture guard.

**A change of screen can manufacture lost time.** I gave a 10 ms card eight seconds at 120 Hz, then 40 seconds on another screen.

| Change | Drawn fps, both | New lost seconds | Final width, old → new |
|---|---:|---:|---:|
| 120 → 75 | 29.95 | 4.025 | 100 → 50% |
| Same, with resize | 29.95 | 4.020 | 100 → 50% |
| 120 → 100 | 30 | 2.660 | 100 → 50% |
| 120 → 60 | 30 | 0.008 | 100 → 100% |
| 144 → 120 | 30 | 0 | 100 → 100% |

At 75 Hz the gaps alternate between 26.7 and 40 ms. `pictureGuard.ts:322–336` remembers 120 Hz forever and charges every long gap. Even resetting at the change can inherit the cap’s previous 61 readings. In the reverse direction from 144, both guards remain active.

**Count the net shortage over several drawn pictures**, allowing short gaps to repay long ones. Preserve the response to sustained 41.7 ms gaps.

## 2. Other attacks

These are drawn fps over 40 seconds and final percentage widths, old → new. Warm cases started after eight light seconds.

| Case | FPS | Width |
|---|---:|---:|
| Steady 50 ms card | 29.78 → 27.68 | 58 → 61 |
| Steady 80 ms | 19.78 → 18.38 | 50 → 50 |
| Already behind at 50 ms | 29.75 → 26.80 | 58 → 61 |
| Enlarged window, 24 → 50 ms | 29.75 → 27.68 | 58 → 61 |
| Browser fixed at 30 | 30 → 30 | 100 → 100 |
| Same, alternating ±2 ms | 29.9 → 29.9 | 100 → 50 |
| Forced 41.7 ms after 120 Hz | 24 → 24 | 100 → 50 |
| Forced 50 ms, page work 5 or 31 ms | 20 → 20 | 100 → 50 |
| Same, page work 32 ms | 20 → 20 | 100 → 100 |
| 50 ms card plus 32 ms page | 20 → 20 | 90 → 100 |
| Worker 22 ms/step, bounded queue | 22.80 → 22.78 | 50 → 50 |

The worker ran at 75.8% speed. The new guard read 52.5%, charging the same underlying delay twice. An unbounded worker model gave 25.88 fps both ways.

At 120 Hz a 40 ms card starting cold stayed at 24 and full width in both versions for 90 seconds. Warm, it averaged 29.93 → 29.61, ending at 76 → 72%.

Your six-second 24 → 55 ms wave gave 27.67 → 18.17 fps. After 60 light seconds widths were 50 → 100%. The two stored full-width M1 traces had maximum consecutive six-second mean step-cost ratios of 1.73 and 1.65 across 451 and 453 comparisons. Those are worker costs. Doubled GPU cost remains possible but looks unrepresentative. I wouldn’t wait for that alone.

## 3. Seams and tests

- Pool entry restored 57.7% both ways. Pause preserved 57.7 → 61.4%, the menu test gave 100 → 61.4%, online 100% both. The owner’s menu test still permits sea reductions. No blank resize draws observed.
- Settings reset both guards to 100%. At 60 they settled at 61.2%, back at 30 both reached 100%. `lost` stayed at 2.767 seconds.
- Fresh 60, beach and 75 Hz comparisons matched across 2,372, 1,196 and 1,271 callbacks. Raw negative zero became positive zero. After exposure, 258 of 2,400 timing decisions and 184 speed readings differed. Even a clean 30 → 60 changed 12 of 480 timings. A 350 ms burst gave 58.63 fps both.
- Pause, reset, sea change, exit and a 300 ms stall added zero. A held 200 + 100 ms added 267 ms. One of 960 recorded-screen starting offsets misclassified 120 Hz.

Add these transition tests. Remove repeated pause clearing while already aside. Clear stale telemetry on reset. README line 123 now needs updating.

No browser, build, suite, live rides or independent GPU measurements. Checkout unchanged.
