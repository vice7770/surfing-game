# A straight wave on the Canyon: the work order

*The orchestration (Claude, Opus 5.5), 2026-12-15. Branch `claude/straight-wave`, from the owner's build b4a0dd21.*

## What the owner wants

On 2026-12-15, about 22:12 UTC, after two films of a surfer on the Canyon's new steep part:

> "the wave is also not straight, now sure if this is the canyon beach default play or on wave mode but this wave is not parellel to
> the beach its clearly arc. this needs to be fixed"

It is also his standing rule of 2026-10-06 (`docs/research/canyon-spilling-2026-10-05/README.md`, its status;
`docs/research/crest-angle-2026-10-05.md`): waves must form straight to the beach. Their timing may be irregular, but waves must never
come from more than one side. The bed of 2026-10-06 met it. The sandbar peaks he asked for on 2026-10-23 bent the waves again, and that
round's README says so under its open points ("The crests bend over the bars").

## What is wrong, measured

His address (`address.txt`), Canyon, seed 1, 64 components, the processor's sea. The wave's line is read on the drawn and felt surface,
every 5 m along shore and 0.5 m across (`crest-line.ts`, then `bend.py`). The start peak's side, x −195 to −75. "Ahead" is how much closer
to the beach the −x end is than the line's furthest-back point.

| The wave is this far from the waterline | Practice: end ahead | Practice: mean angle | Practice: steepest angle | Medium: end ahead | Big: end ahead |
| --- | --- | --- | --- | --- | --- |
| 200 m | 1.5 m | 1° | 3° | 1.5 m | |
| 150 m | 6 m | 3° | 6° | 10 m | |
| 130 m | 10 m | 5° | 9° | 17 m | 24 m |
| 110 m | 16 m | 7° | 13° | 20 m | 27 m |
| 90 m | 20 m | 10° | 18° | 26 m | 23 m |
| 70 m | 26 m | 12° | 18° | 35 m | |
| 50 m | 37 m | 18° | 27° | 36 m | 27 m |

Medians over 4 to 9 lines a row at Practice, 3 to 8 at Medium, 1 to 5 at Big. These are first readings on one seed.
[The wave from above](today-from-above.png).

- **It is the sandbar, not the swell and not the new steep part.**
  - Past 200 m the waves of seed 1 come in straight, within about 7 m over 390 m. The one exception is the first wave, split in the
    middle, with its +x half 35 m ahead. Seed 2 has waves bent 10 to 20 m out there already.
  - With `canyonPocket=on` the line moves by 1 m at most.
  - The standard Canyon (version C, with no bar on this side) stays within 2 m until 110 m from the waterline.
- **Why it bends.** The bars are Vs whose contours run back at 40° from a tip about 220 m out (4.5 m deep there), with a 5 m floor beside
  them. The wave is slower over the bar than beside it for 100 m and more before it breaks, and slower again once it has broken. By Snell on
  straight contours the turn at breaking depends on the two depths alone, not on the bar's slope: 40° contours, a 5 m floor and a break at
  2 m give 16°; a 3 m floor gives 8°; a 2.5 m floor gives 5°.
- **The same bars give the peel.** A crest parallel to the beach over an even bar breaks everywhere at once. So the answer needs another
  source for the peel, or a wave that is turned the other way before it breaks.

## Part 1: the design (the water-physics advisor: advice, no game code)

Judge these, add your own, and screen the best two or three in the game's own solver. `CANYON` and `CANYON_MIDDLE` are mutable for such
sweeps.

1. **The head start.** A groove in the floor seaward of each tip (or a shallower floor beside it, further out than the break), so the middle
   of the wave gains first what the bar then takes. The surf zone stays as it is. Questions: how much height the peak loses, how straight
   the line can be held between 130 and 50 m, and what the waves look like where they bulge the other way.
2. **A nearly level bar, with the peel from the break itself.** Little depth difference along the shore. The break starts at the tip and the
   white runs along a straight crest by the lateral spread the solver already has (rule A, `canyonJoin`; Goda's 0 to C_b), with the arms'
   own onset held off (`canyonOnset`). At a spread of C_b its path runs at about 45° to the beach. Questions: does the crest wait for the
   white at Practice, Medium and Big, and does the drawn foam (`SpillingFront`) follow it.
3. **A shallower floor around the same Vs.** The October lesson stands against it: on a 3.6 m shelf Big broke on the shelf and closed out
   (2026-10-09). Say whether any depth serves all the sizes.
4. **A swell higher at the peaks than between them**, on a straight bar.

Read first: `docs/research/water-physics/` (README, `along-the-crest.md`, `breaking.md`, `consult-log.md`),
`docs/research/canyon-beach-break-2026-10-23`, `canyon-b-2026-11-01`, `canyon-c-2026-11-03`, `canyon-middle-2026-12-12` and `canyon-bar-break`,
and the comments of `CANYON` in `src/wave/Bathymetry.ts`.

**Hand back:**
- the pick and why, and the numbers of every screen against the lines below;
- a build sheet: which values, which files;
- what it costs the look and the ride, in plain words the owner can judge;
- what you could not settle.

Keep the raw rows.

## The lines (fixed before any build; say now if one is wrong)

On the start peak, the middle peak and the far peak, at Practice and Medium, seeds 1 to 3, 120 s each, every wave higher than 0.6 m. Big is
reported.

- **L1, straight.** From the first foam until the crest is 50 m from the waterline, over the peak and its arms: each wave's line stays within
  4 m of a straight line, and that straight line within 4° of parallel to the beach (medians over the waves). No 15 m of it is more than
  10° off.
- **L2, it still peels.** The white starts at the peak and runs along the wave both ways. Its speed along the wave is within 15 % of
  today's, or inside 6 to 9 m/s. The share of waves that turn white over more than 60 m within one second is no larger than today's.
- **L3, the same size.** The height at the peak and 40 m along the arm is within 10 % of today's.
- **L4, it still spills** all the way in. At the break, ξb is no more than 0.05 above today's, and the steepest face no more than 3° above.
- **L5, one direction.** No crest whose outer thirds lean opposite ways by more than 5° each (`scripts/crest-angle-report.ts`, two-sided).
- **L6, today's game unchanged with the switch off:** the same rows, number for number.
- **L7, the cost.** The sea's step stays within 3 % of today's.

The steep part beside the foam (`claude/canyon-pocket`, `?canyonPocket=on`) has to work on the new line. The owner approved its shape, and it
stays.

## Part 2: the build (the wave track's builder, after checkpoint 1 of the steep pocket)

- One switch, off by default, read on version B alone: `?canyonLine=straight`.
- One water: what is drawn is what the board feels. No push on the board or on the wave.
- Classic and the other spots are unchanged.
- The film tool is on `claude/surfer-film`. The owner sees a film and the picture from above before anything is merged. Merging is his word.

## Resources

Part 1 runs one game process at a time, two for short runs, at nice 10: the whole project may run eight. Every run is on the Canyon.
