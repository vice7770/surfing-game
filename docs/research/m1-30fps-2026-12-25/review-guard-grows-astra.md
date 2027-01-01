**Yes after these changes.** I would hold the merge for the first three findings. The saved M1 loads support giving sharpness back, but the new guard can also leave the picture unnecessarily small or cause repeated stutters.

### 1. The sea guard can take the picture down to half width for good

`src/main.ts:1328`, `src/game/seaGuard.ts:264–274, 325–359`, `src/game/frameLimit.ts:66–68`.

**Tried.** A 50 Hz screen, limit of 30, hold enabled, card taking 39 ms at full width. After a minute to settle, I measured ten minutes.

| | Before | Now |
|---|---:|---:|
| Pictures per second | 25 | 25 |
| Sea's pace | 0.993 | 0.993 |
| Width | 78.4% | 50% |

The hold fires once every 120 ms, on the short interval the limit leaves. It resets the frame clock. Even at half width the card takes more than 20 ms. The sea guard reads about 0.86 of real time and keeps stepping down. The picture guard eventually asks for full width behind it.

The player loses sharpness indefinitely and gains nothing. I would make the sea guard recognise when successive reductions have done nothing for the holds.

### 2. A trial at 30 can double the wait at 60

`src/game/pictureGuard.ts:244–264, 307–310, 519–538`.

**Tried.** Limit of 60, GPU steps, hold enabled. Four seconds at 60 Hz, then 62 seconds at 30 Hz with a light card, five seconds at 54 ms, nineteen at 10 ms. Back to 60 Hz with one second at 5 ms, four at 32 ms, then light work.

The picture grew at 91.10 s while the guard still thought it was at 30. It went down at 92.45 s when the guard knew it was at 60. The first wait at 60 became **90 seconds instead of 45**. The first recovery came at 182.52 s instead of 157.52 s.

The two failure counts are separate. `grewAt` is shared. Clearing that timestamp on the change of pace in a temporary copy removed the extra delay. I would do that and test both directions.

### 3. The picture can grow immediately after the guard has found the card too slow

`src/game/pictureGuard.ts:327–329, 440–458, 486–492, 528–538`.

**Tried.** Limit of 30, 60 Hz, no hold, 80 ms at full width. At 41.23 s the guard recorded `floor` and began a 32-second rest. In the same callback it grew from 0.50 to 0.54. The pictures were still coming 50 ms apart. It did this again at 135.98 s.

A breath clears the late pictures. When it ends, `grow` can run immediately, even after `breathe` has ordered a rest. The trial then takes longer than eight seconds to fail.

I would require evidence of recovery before growing at two steps. The promise about the last 2.5 seconds in the paper at lines 194–195 is false here.

### 4. The guards can swing together and lose pictures

`src/game/pictureGuard.ts:496–498, 528–538`, `src/game/seaGuard.ts:325–364`.

**Tried.** On stored sea 1000, replay seed 1, I counted **13 visible width changes in 60 seconds** beginning at 51.53 s. The width went from 85% to 100% at 107.43 s, back to 85% at 108.48 s and down to 72% at 111.53 s. The picture guard had already grown twice behind the smaller sea guard.

Other results from the page model at a limit of 30 were as follows.

| Input | Pictures/s before → now |
|---|---:|
| 60 Hz, 35 ms, hold | 30 → 29.82 |
| 60 Hz, 48 ms, no hold | 30 → 29.03 |
| 60 Hz, 65 ms, hold | 20 → 20 |
| 30 Hz, 24 ms rising to 37 ms for 3 s every 14 s, hold | 30 → 29.62 |

In the last case, over 560 seconds, the player gets **18 slow seconds instead of none**, the worst at 15 pictures. In the 48 ms case the loss persists for ten minutes. The occasional late pictures prevent further growth without reaching the threshold for shrinking.

Across both stored M1 seas and three replay seeds, my result was 29.52 real pictures/s, 2.2% slow seconds and 69% width, against 29.57, 2.1% and 53%. These are model results. The owner's 70% width target still needs the actual rides.

### 5. One step and changes of pace

`src/game/pictureGuard.ts:268–280, 334–345, 355–367, 389–395`.

**Tried.** On 618,528 samples classified as one step, covering 50–165 Hz, uncapped and capped, waits known and unknown, pauses, seas and resets, I found identical sizes, waits and timing requests. The new count stayed zero.

`reset` now puts `growAt` 45 seconds ahead instead of at the present moment. The picture is already whole, so this has no observable effect. Changing the player's limit resets both failure counts and the timed readings.

A browser change preserves the readings. They are ignored at two steps and can limit growth again for the remainder of their minute at one. `growAt` uses the shared starting time plus the current pace's wait or growth interval. A shorter screen interval is learned as soon as the frame cap reports it. A longer one can take 30–60 seconds. A wrong initial reading above 25 ms can temporarily enable the new rule even with a limit of 60.

### 6. The count has two holes

`src/game/pictureGuard.ts:294–320`, `src/main.ts:1325–1333`.

**Tried.** An undefined sample, a new sea and a change of pace correctly break the count. A hold restarting at zero cannot reduce it. I found no double counting. Slow motion and the menu test follow the undefined-sample path by inspection.

A sample with `wallMs: NaN` does not break the chain. I made the count jump from 1 to 11 across it. The sea guard temporarily read 0.917 of real time. A gap over 250 ms also allows the jump, though the sea guard restarts its window there and the excess disappears from its speed calculation.

I would break the chain on invalid timestamps. I found no ordinary browser path supplying such a timestamp.

### 7. Some new tests pass without their intended protection

`src/game/pictureGuard.test.ts:413–526`, `src/game/pictureGuardLoop.test.ts:361–384`.

**Tried by removing individual changes in temporary copies.** All eleven new tests failed against the old guard. But all eleven still passed with any one of these changes:

- Restore the old long-wait restriction on growth. The test at line 468 supplies 8 ms waits. At 30 the threshold is 9.67 ms. Using 11 ms exposes the fault.
- Change the failure window back to 5 seconds or extend it to 30.
- Change the growth interval from 3 seconds to 6.
- Remove the clearing of failure counts in `reset`. The test switches to a pace whose count was already zero.

The timed-run and counting tests did detect removal of their respective rules. The loop tests duplicate the expression in `main.ts`, so reverting that expression alone escapes them.

Finally, the paper at lines 198–199 overstates the independence of the waits. Line 209 also overstates the worst loss. In its own 270-second model at a limit of 60 with processor steps, **47 ms gave 30.00 before and 29.07 now**, worse than its 50 ms example.

I changed nothing in the working copy.