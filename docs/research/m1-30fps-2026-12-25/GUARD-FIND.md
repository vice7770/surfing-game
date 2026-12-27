# The guard finds its width at once and remembers it: `?guardFind=quick`

*Claude builder on the M1 (Opus 5.6), night of 26 December 2026. Branch `claude/guard-find`, on `snapshotPace=once` and `foamPace=picture`. Off without the switch.*

**In short.** On this M1 at Medium 30 it wins little: 28.6 real FPS against 28.2 in broken water (two rides each, and the two pairs overlap), and the picture is smaller for it. The ten bad seconds it was
ordered for are nearly gone without it. **I would not switch it on for everybody yet.**

Real FPS: in each second the pictures times the sea's pace. Rides of 95 s with a standing surfer, `no-blur.js`, read from sea second 174 on.

| This M1, Medium at 30 | Real FPS | 9 seconds in 10 reach | Sea lost in a minute | Seconds under 0.95 | Mean width, broken water |
|---|---|---|---|---|---|
| today 1 | 28.3 | 25.7 | 1.5 s | 11 | 66 % |
| today 2 | 28.0 | 23.8 | 1.8 s | 13 | 64 % |
| quick 1 | 29.1 | 27.6 | 0.4 s | 4 | 57 % |
| quick 2 | 28.1 | 24.8 | 1.4 s | 11 | 52 % |
| quick, disturbed (sums 16.7 and 17.6; the line is 15.9) | 28.1, 27.3 | 26.2, 22.6 | 1.6, 2.9 s | 10, 17 | 53, 52 % |

- In calm water both draw the whole width and lose nothing.
- The first 12 s of broken water: today loses 0.12 and 0.08 s, quick -0.02 and 0.02. In the order's ride it was about 2 s: `once` and the long foam step have taken most of that away.
- What is still lost comes while somebody stands (sea 0.92 both ways in the second pair). There the card often has room, so no width helps.
- As a weaker computer (1.4x1.25), one ride each, both a little disturbed: 24.5 against 21.4 real FPS, width 51 and 54 %.
- High at 60: 4.8 and 4.3 real FPS. This M1 cannot play it at all, so the rides say nothing about sharpness on a fast computer.

## The rule

- **Down:** as each picture begins, one question: is the last one finished? When most answers of 0.7 s say no, one step down; a second only when the sea is behind too. At 60 the pictures must also come too seldom.
- **How far:** to the width that held last time. With none known: the sea's pace is the share of the price that may stay, and a third of the price goes with the pixels.
- **Not down** when the sea is behind and most answers say yes: then the processor is the limit. Shown in the model and by playing the ride `t2-low30-once ... 2x2` back into the guard: today 5 steps down, quick none. Not ridden.
- **Up** as today. A new ride starts at the player's own width.
- **Kept** in the browser (`breakline.guard.v1`) for the spot, the window, the settings and the version, 12 places. On the final build, 45 s each: the first ride went down in four steps (100, 85, 72, 61, 50 %), the
  second ride of the visit and the first ride of a second visit in one, and those two lost no sea at all (one run).
- The rides in the first table are of the build before the last change (a new ride starts at the player's own width); it changes nothing within a first ride.

The time of the question matters. Asked after the next picture's commands (9 to 16 ms later), a full card nearly always said "finished", and the guard moved 6 to 7 s late. Two builds had that fault.

## The model, four minutes each (today / quick)

| | Sea lost, s | Seconds under 0.95 | Width calm | Width broken | Changes |
|---|---|---|---|---|---|
| M1, picture 26 ms | 3.27 / 0.20 | 12 / 1 | 0.83 / 0.79 | 0.80 / 0.73 | 17 / 12 |
| M1, picture 29 ms | 2.30 / 0.23 | 11 / 2 | 0.68 / 0.60 | 0.63 / 0.53 | 11 / 11 |
| M1, 32 ms: too much at any width | 12.8 / 10.2 | 131 / 128 | 0.59 / 0.59 | 0.52 / 0.50 | 13 / 8 |
| Fast, High 60, a crest of 2 s each 10 s | 2.85 / 3.20 | 22 / 25 | 0.80 / 0.82 | 0.80 / 0.81 | 23 / 4 |
| Fast, each 20 s | 4.70 / 2.73 | 24 / 22 | 0.92 / 0.89 | 1.00 / 0.88 | 22 / 18 |
| Fast, each 40 s | 2.50 / 0.77 | 12 / 6 | 0.97 / 0.91 | 1.00 / 0.81 | 10 / 16 |
| Slow processor, card with room | 48.0 / 48.0 | 239 / 239 | 0.56 / 1.00 | 0.50 / 1.00 | 5 / 0 |

So on the fast computer the sharpness changes more often (16 against 10 times in four minutes) and the calm water is a little less sharp, since each crest costs the climb back. The M4 Pro has to show it.

## Open

1. High at 60 on the M4 Pro: width on the ride and at a crest, with and without.
2. From 50 % the guard hardly climbed in these rides, although nine answers in ten said "finished": today's rule wants ten seconds without a dip, and a standing surfer makes one. The way up could ask the card too.
3. A picture once made small stays small when the processor becomes the limit later.

## What is left of `?autoThirty=on` (second round)

- **Done:** the worker tells `waited` and `between`, two times that do not overlap, and the test's rule uses them. Tests pass; the menu's test was not run with it.
- **The rule is probably too strict now.** Middle values in rides (one each; for Medium also three of 45 s): Medium at 30: picture 17 to 18 ms, own work 9.3 to 10.4 a step, between 5.8 to 6.8, water 4.5. The rule makes that about 34 of
  33.3 ms, and the ride ran at 0.98 to 0.99. The card draws while the worker works, so `between` should perhaps not be added: the longer of (steps x own work) and (picture + steps x water) gives 27. Not built, not tried.
- **Low at 60, the ride that was missing:** 57.9 real FPS, nine seconds in ten 54.1, whole width, sea 0.98 (one ride of 95 s). Picture 10 ms, own work 11.2, water 5.4. So this M1 can have Low at 60.
- **Not measured:** the menu's test on this build, so also the factors from menu to ride and the mark 0.85; the verdicts; the weaker computers; three minutes of guard with `autoThirty`.
