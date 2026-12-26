# Order: one step of the sea for each picture at 30 (`?seaStep=long`, off)

**The owner's words (2026-12-25):** "The objective is that the game runs 30 fps on medium to low setting consistently so every person can play. Play around with setting and recommend
strategies to improve it."

Effort: high. It touches the riding physics, so the result is a prototype with proofs. The owner decides later; nothing of it is on without the address.

## Why

At the 30 limit the sea takes two steps of 1/60 s for each picture: two waters on the card, two times the front, the roller, the foam and the air. On a slow computer the processor's part
decides, and here on the M1 it is what broken water lacks. Measured on 26 December at 08:35 with `long.mjs --as=1.4x1.25` (this M1 slowed down to about a common Windows laptop; one sample of 26 s each, calm water,
nothing else measured beside it): Medium at 30 draws 29.9 pictures and the sea runs at **0.65**; a step takes 17.8 ms there and two of them are 35.6 of the 33.3 ms. Low at 30: 0.97, a step 14 ms. At half this M1's speed (night of the 26th, short
samples): Low at 30 0.75, Medium 0.35 to 0.5. So this step decides whether everybody can play on Medium.

One step of 1/30 s would halve that. The solver's own rule allows it, just: `maxStableStep()` never fell under 33.9 ms on the Canyon's Medium sea (Courant 0.45), and where a sea asks for less,
`cflSubsteps` takes two on the card in one message, as today.

My first look (`scratchpad/longstep/longstep.ts`, the sea `sea/s178.sea`, no surfer, on the processor), 1/30 against 1/60 from the same sea, root of the mean square:
| Sea s on | Out at sea, cm of | Before the break | The break | The shore | Highest water, m, 1/60 and 1/30 | Breaking cells | Cells with foam |
|---|---|---|---|---|---|---|---|
| 2 | 0.3 of 57 | 0.3 of 40 | 0.2 of 24 | 0.2 of 21 | 1.49, 1.49 | 2490, 2491 | 11559, 11553 |
| 4 | 0.6 of 58 | 0.7 of 37 | 0.4 of 24 | 0.4 of 21 | 1.53, 1.53 | 2894, 2865 | 13122, 13122 |
| 8 | 1.1 of 62 | 0.8 of 24 | 1.1 of 35 | 0.4 of 25 | 1.71, 1.70 | 2545, 2544 | 15831, 15762 |
| 12 | 1.1 of 61 | 0.7 of 39 | 1.0 of 36 | 0.5 of 26 | 1.79, 1.79 | 2585, 2604 | 19303, 19229 |
| 16 | 1.1 of 61 | 0.7 of 38 | 0.9 of 25 | 0.6 of 34 | 1.83, 1.83 | 2573, 2617 | 20162, 20272 |

So about 1 cm in 60, there after 8 s and no more after 16. A sea that starts 1 mm out stays within 0.05 cm, so this is the longer step's own error, not chance. One sea, one run.

## Why it should be enough (my sums from your own numbers)

A picture keeps the card about 18 ms, a water 4.6, and 7 ms of the processor's work must be done between two waters. Two waters for each picture need 2 x (7 + 4.6) + the picture's rest: more than 33 ms, so 55 % of
the pictures get their two steps today. One water for each picture needs at most 7 + 18 + 4.6 + 1 = 31 ms in the worst order, and the second half of the processor's work (7 ms) runs while the card works. The
sea should hold 1.00 here with room, and a computer 1.4 times slower on both sides should hold it nearly. If the first ride does not show about 1.00, stop and look why before you go on.

## What to build

1. **The worker.** With the switch the water moves on every other step only, by `2 * SURF_ZONE_STEP`, and everything that follows the water (`afterWater`, `finishStep`) runs once with that length.
   Kept in the runner as "the water stands one step ahead of the bodies", an advance of one works as well as one of two, and `scripts/stability-ride.ts`, which asks for one step at a time, needs no
   change. The snapshot belongs after the second of the two. So the page sends even numbers only (your `stepTogether`, `?snapshotPace=picture`; the new switch brings that along) and keeps an odd step
   for the next picture; otherwise the board is drawn a step behind the water. The water sent ahead is always 1/30 long. Only at the 30 limit: at any other the switch does nothing.
2. **The surfer and the board still take their two steps of 1/60**, each with its own time in the water. The means is there: `setSampleTime` (`PhysicalSurfWater.ts` ~597: samples are moved back to
   their own time at the water's rise rate; `BoardBody.ts` ~1210 sets it for each small step). In the first of the two steps every sample lies one more step back. Look through all users of
   `sampleTime` (the steep wall's patch, the lenses, the pocket, the pool) and say which of them hold for twice the time and which do not; name what you left.
3. **What follows the bodies** (bubbles, spray, groove, splash, sounds, the ride's measures): once with the double length where it takes a length, else twice. Say which.
4. The same path in the plain `advance` (no card), so that Node can ride it: `npm run report:stability -- --extra '&seaStep=long'`.

Not to touch: the solver's numbers, the 60 limit, rooms, everything without the switch (the same bytes: your `m1-cpu-ab`).

## Evidence, in this order; stop and report when one of them says no

1. **The waves.** `longstep.ts` made into a tool in `docs/research/m1-30fps-2026-12-25/`: Medium and Big, 40 s of sea each: differences by zone, the highest water at the take-off, the number of
   breaking cells, the foam's area, the longest step the rule allows. On Big also how often the card takes two.
2. **The rides.** The same start and the same hands both ways, in Node: `npm run report:stability` (quick, `--jobs 2`: four night rides run beside it; `--only` for a first look): seconds until a fall, the lowest balance reserve,
   the board's speed. The project's line: a fall 0.25 s sooner or a reserve lower by more than 0.10 is a loss and has to be explained. The other way counts as well: say every ride that got better.
   Give the ordinary scatter beside it (the same ride started one step later), or nobody can read the difference.
3. **The kick.** A board standing on a face: the up and down force of each step, today and with the long step. The comment at `PhysicalSurfWater.ts` 597 tells of a surfer thrown off at 60 Hz by a face that
   stood still inside a step. That must not come back.
4. **The running game** (one at a time, the fixed sum under 16 ms, else again): Medium at 30, sea seconds 172 to 224, two rides each: your parts 1 and 2 as they are, the long step (`long.mjs`, new in the folder on `claude/m1-30fps`: a whole ride second by second). Then the
   same as a weaker computer, `long.mjs --as=1.4x1.25` and `--as=2x1`, for Medium 30 and Low 30, one ride each through broken water (`--seconds=60`).

Write it in `LONG-STEP.md` (same folder, at most 60 lines, plain words, the number of samples with each number). Branch `claude/long-step` from `claude/sea-step-30`, one commit a part, no push.
Report in 300 words or less.

New since your last order: `quiet.mjs` lets heavy commands run side by side (two at most) and puts them to sleep only while somebody measures; your copy is already the new one. Two more builders are at work (one makes a clean branch
of the picture's savings for the M4, one lets the game find "Medium at 30" by itself), so measure as little as will do, and never two things at once. The other computer's coordinator asked that the night rides sleep only for the
minutes a measurement needs: they are for the sharp turn, which the owner has put first.
