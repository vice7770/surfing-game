# The game finds by itself what a small machine can hold: `?autoThirty=on`

*Claude builder on the M1 (Opus 5.6), 26 December 2026. Branch `claude/auto-thirty`, from 48d4ba285. The code is ready. The measuring was
stopped by the coordinator before it was finished, so parts of this page are open. They are listed at the end.*

**In short**
- **On this M1 the test does not choose Medium at 30, and that is right for this build.** Medium at 30 ran the sea at 0.84 over a whole ride
  (0.835 and 0.841, two rides of 95 s), and at 0.5 to 0.87 in broken water. The menu itself runs it at 0.96 to 1.00 (five tests), so a test that only looks
  at the menu would say yes and be wrong.
- **One long step of the sea for each picture would change the answer.** With this M1's numbers and a step of 1/30 s the test says yes. That is worked out
  and tested in code, not ridden.
- Without the switch the game does what it did before.

## The menu's test

Medium at 60 as today. If it fails on a card: Medium at 30, then Low at 60, 6 s each. If none holds: Low at 30, without a further part, since nothing is
smaller. A level holds when at most 5 % of its pictures are late, the sea is at 0.98 or more, the worker's steps for one picture fit with today's factor of 1.2, and
a ride in broken water would fit too:

    the longer of (picture, the worker's own work) + the water of each step + the work between the steps  <=  0.85 of the picture's time

- **Where 0.85 comes from**: two rides of 95 s, cut into 48 pieces of 4 s. To 0.85 the sea ran at 0.96 to 1.02 (15 pieces); at 0.86 at 0.95; from 0.94 on at 0.87
  and less, with one exception.
- **From the menu to a ride** (Canyon, Medium): the picture 27 ms in the menu (five tests) and 16 in broken water, so x 0.6; the worker's own work a step 7.0 and 10.3 ms, so x 1.5.
  So the menu's picture is the dearer one, and drawing it larger in the test would have measured the wrong thing.
- **The test always shows the Canyon.** The other spots say nothing about a ride there: the worker's own work a step is 6 ms on the Canyon, 2.4 on the Pool, 0.3 to 0.7 on
  the other four (one sample of 8 s each).
- A saved result without the mark is tested again once. A saved Low is put aside before the waves start (it would hold them as a still picture) and comes back
  when the player leaves the menu too early.
- The guard rests during the test. It would have shrunk the picture on trial.

| This M1, menu's Canyon | Tests | Sea | Picture | Own work a step | Water |
|---|---|---|---|---|---|
| Medium at 60 | 5 | 0.62 to 0.66 | | | |
| Medium at 30 | 5 | 0.96 to 1.00 | 26.2 to 27.7 ms | 6.9 to 7.7 | 4.7 to 5.5 |
| Low at 60 | 5 | 1.00 | 6.1 to 6.4 | 6.2 to 7.0 | 4.3 to 4.8 |

## The guard

A player at 60: own, 0.85, 0.72, then 30 at full size, then smaller at 30. Under 0.7 straight to 30. A screen's rate goes to 60 first, as today (the order did not name
that step). The wait after a failed step up is 60, 120, 240, 480, then 600 s. A step up taken back within a minute counts as failed. The old guard and the new one without the switch took the same
steps in 300 random runs of 200 s.

**A slow processor.** Own work = `total` less `deviceMap`, the middle of 2 s. Over 0.9 of the picture's time the size stays full; under 0.8 it may shrink again.
In broken water this M1's own work is 10 to 11 ms a step, 0.6 of the time. **So the rule does not catch this M1 itself**, although the order gives it as an example. With the water of the step added
(4.4 ms, which no size of the picture changes) it is 0.9. The rule should perhaps count that too. Not tried.

## The browser without WebGPU

A notice in the menu, once: "This browser can't run the sea at full speed. Use a current Chrome, Edge or Safari." When the card only answered too late or failed: "Start the game
again." Checked by tests, not seen in a browser.

## Open, to measure

1. **The numbers for Low are guesses**: picture x 1.4 and the mark 0.85 at 60. Low was never ridden through broken water. With them this M1 stands on the edge between Low at 60 and Low at 30.
   A ride of 95 s on Low (`low60` in `arms-auto30.json`) settles it.
2. The verdict in five runs with the final numbers, then 12 s of ride and walk; the same with a saved Low.
3. The guard for 3 minutes, before and after (`guardBefore`, `guardAfter`); the reading of the processor in five windows on each side.
4. The weaker computers, 1.4x1.25, 2x1 and 1x2 (`menu.mjs --as=`).
5. Medium at 30 with the long step, once it is joined. **A result with the mark is not tested again when the game gets faster**; Settings' Re-detect does it.
