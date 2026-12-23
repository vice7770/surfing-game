# Why water rushes through the crest of the Canyon's steep wave, and what slows it

Water-physics consult, 23 December 2026. **M** measured in our recorded sea, **R** run with the game's solver on one line across the reef, **N** from the Navier–Stokes breakers stored in this repository, **W** worked out, **S** read in a source.

## Answer

There are two separate causes, and both builders are right.

- **(a) The wall's law reads steepening as travel.** It takes the crest's own speed (8.1 m/s on Big) as the wave's; the half height does about 7. Fix this first: one line, and the sea does not change. Through the crest: Big 5.3 to about 4.5 m/s, Medium 3.0 to about 2.5 (W, on the recorded walls).
- **(b) The reef climbs too abruptly.** The wave as a whole is not too fast. For about a second at the reef's edge its crest runs forward over its own face, and the wall stands in that second. A climb of 1:14 in place of 1:7 takes off another 1.0 to 1.4 m/s on Big and 0.3 on Medium (R).

Together that leaves about 3.3 m/s on Big and 2.2 on Medium (W). A real wave has about 1.4 and 1.2 (N, scaled), so **both steps together still don't make it a real one.** Whether a board can climb at 3.3 m/s is not tested.

## What our wave does

| Big, m/s (M) | Crest | Half height | Back | Height, m |
| --- | --- | --- | --- | --- |
| Terrace, 3.0 m deep | 6.5–6.7 | same | same | 2.3–2.75 |
| Reef's edge, −5 to 0 m | **7.9–9.4** | 6.2–7.9 | 6.1–6.7 | 1.9–2.5 |
| 10 m over it, the white arrives | 5.1–5.9 | 6.3–7.3 | 4.2–5.4 | 1.6–1.9 |

Beside it (W): a solitary wave 7.0–7.3 on the terrace and 5.7–6.0 on the reef, a bore 7.4–8.2 at the edge. Medium's higher waves go from 5.3–5.6 to 5.6–6.1. A small surge is real: solitary waves speed up slightly before breaking (S1). I found no measured crest speeds over a reef this steep.

## What causes it

| Candidate | Verdict | Evidence |
| --- | --- | --- |
| Short, steep climb | **Yes** | Climb 1:7, 1:14, 1:20: fastest crest 8.5, 7.9, 7.2 m/s on Big 1 and 9.1, 7.7, 6.9 on Big 2 (R) |
| The solver drops its wave-spreading terms where water stands over 0.8 of the still depth | **Yes, about half** | They are off exactly where the crest surges. Kept on, the surge falls from 2.1 to 1.1 m/s (Big 1) and 0.8 (Big 2) (R). Without them waves "locally steepen" into shocks (S2) |
| The hold | No | Without it the crest still reaches 7.3, and 1 of 4 Big waves arrives unbroken (R) |
| 1 m cells; the reef's slant | No | 0.5 m cells give 9.2, not 8.5; one straight line gives the same surge (R) |
| How the pace is read | Only in the law | Three readings of the sea agree (M) |

## What the water on the wall should do

Five real breakers with the face at 65–80°, scaled to our heights (N, W), m/s:

| Height | Crest runs | Water at the crest | Through the crest | Half height, in / up | Foot, in / up |
| --- | --- | --- | --- | --- | --- |
| 1.85 m | 5.7 (to 6.6) | 4.2 | **1.4** | 1.7 / 2.4 | −0.9 / 0.6 |
| 1.3 m | 4.7 (to 5.5) | 3.5 | **1.2** | 1.5 / 2.0 | −0.7 / 0.5 |

- The crest's water runs at 0.72–0.80 of the crest's speed there. Sources give 0.85–0.88 near the moment the face stands vertical (S3) and 0.90 at breaking (S1). Ours has 0.35.
- **The strip's law is wrong with the crest's own travel.** On the real breakers, where the water is known, it gives 1.8 m/s too much through the crest. With the **half height's travel** as the pace, and the crest running over that water at its own speed, the error is −0.5 (−1.1 to +0.3).
- On our walls that rule gives 4.4 and 4.7 on Big at 2 and 4 m from the white (today 5.3 and 5.3), and 2.7 and 2.2 on Medium (today 3.2 and 2.9). The builder's bits of water, which use no law, give 4.3 and 2.6.

## What would slow it

| Option | Through the crest, m/s | Height | Risk |
| --- | --- | --- | --- |
| **(a)** The law takes the half height's travel | Big −0.7 to −1.0, Medium −0.4 to −1.0 | same | None for the sea, starts, straight lines, spilling or the 12 seconds. The new pace is noisier and may shake the water |
| **(b)** `reefFace` 0.14 → 0.07 | Big −1.0 to −1.4, Medium −0.3 | Big −0.1 to −0.2 m | **Alone it takes the wall down on Big**: the wall's gate (`CLIMB`) reads the floor 14 m back. At 24 m it stays whole (W). Lines bend under 1 m, starts untouched (W). May spill sooner after the hold (guess) |
| Climb 1:20 | Big −2.0, Medium −0.3 | Big −0.25 to −0.4 m | As (b), more |
| White 5–10 m later, top 40 m wide | Big about −1 | −0.15 to −0.25 m | The surge stays, one of three Medium waves is lost, the wall's gate closes |
| Keep the solver's terms | to about 0 | 2.4–3.5 m, up to twice the depth: not real | Changes breaking on the whole map; this switch's border was unstable before |

None adds measurable time per picture (W). A lower wave means a smaller tube later; not tested.

## Recommendation and its test

**Do (a) first, behind a switch, and decide on (b) after it.**

- **Switch:** `?steepPace=half`, off by default. In `SteepPatch.fill`, `c = max(3, rate.zc + rate.m)` in place of `max(3, rate.zc)`. The water's speed square to the wall comes from the surface and must stay the same to the last digit.
- **Run:** the two recorded waves (Big 1, Medium 1) through `crest.mjs` with a least share of 0.8, off and on. No new sea. Read the column "through the crest"; "by the law" is that script's own sum and will not change.
- **Expected** at 2 and 4 m from the white: Big 4.4 and 4.7, Medium 2.7 and 2.2.
- **Refuted if** at either distance Big falls by less than 0.4 or Medium by less than 0.25, or the middle value lies over 0.5 from the bits of water (4.3 and 2.6).
- **Repair, not refutation:** if the speed up the wall changes from picture to picture by over 1.25 times today's (95th percentile), smooth the half height's travel over 0.2 s and read again.

**Then (b)**, `reefFace` 0.07 with `CLIMB.seaward` 24, over the whole map on Big 1 and 2 and Medium 1 and 2. Refuted if Big's crest at 2 to 6 m from the white slows by less than 0.4 m/s, a wave loses over 0.25 m, or the wall stands whole for under 10 s (today 12.6).

## Follow-up: where the water has too little energy to reach the top

- **It is the wave telling the truth.** In the real breakers, faces of 35 to 88°, the energy at the crest is short in 79 % of 238 frames (N). On our walls the shortage comes in one spell a wave, not as noise: Medium at its highest and slowest (pace² / gH 1.4; real breakers 1.2), Big in its last second at 4 m, where the water ahead already runs in at 0.6 m/s and the crest runs slanted (M).
- **Rule:** keep the law and raise the hold from 0.10 to **0.17 of the half height's pace** (`STEEP_CONTACT.least`). At the crest the water then goes in at 0.83 of that pace. Up to 0.8 of the height the law is within 0.03 of the pace; above it the real water does 0.31, 0.20 and 0.17 of the pace at 0.9, 0.96 and 1.0 of the height (N).
- **Error at the crest** against the real breakers: −0.24 m/s with 0.10, +0.08 with 0.17, scatter about 0.5 with both (N).
- **Leave the acceleration as it is:** on a free surface only gravity acts along it, held or not (W).

**Limits:** the one-line runs hold 2 to 4 waves a sea and stand up to 0.3 m higher than the full sea, so trust their differences only. (a) and (b) were added up, not run together. No surfer was ridden.

**Sources:** S1 [Grilli et al. 1994](https://digitalcommons.uri.edu/oce_facpubs/211), abstract, slopes to 1:6.5. S2 [Bacigaluppi et al. 2019](https://ar5iv.labs.arxiv.org/html/1902.03021). S3 [Derakhti et al. 2020](https://par.nsf.gov/servlets/purl/10219136), accepted manuscript. N: `docs/research/pool-tube-flow/data`.
