# The finalist on `?canyonMiddle=shifted`, beside `whole`'s, against B, line by line, at every size

Round W4b. Each sea is 12 periods on the CPU solver, read on the solver's white as canyon-b follows it; B ran on the same seeds on the same code (checkpoint 6's B runs, reused: the source is unchanged since 78e1bdc2). Made by `side-table.mjs`, which joins `pass-table.mjs`'s rows for each arm, from the `frame-probe.ts` runs beside this file (`shifted-<size>-s<seed>.json`, `whole-<size>-s<seed>.json`, `b-<size>-s<seed>.json`). The verdicts are pass-table's, the ruling's lines unmoved. Medium under the default rule is in [medium-seeds-table-shifted.md](medium-seeds-table-shifted.md) (checkpoint 3) and his settings in [his-settings-lines.md](his-settings-lines.md) (checkpoint 7).

## His Practice sea (Hs 1.4 m, Tp 12 s)

### shifted against B (practice seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=shifted); and whole against B (practice seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=whole)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.34 m (+0.00); 11 waves | pass | 2.34 m (+0.00); 11 waves | 2.34 m; 12 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 10 / 7 / 7 of 19 | **FAIL** | 6 / 4 / 4 of 19 | 10 / 8 / 6 of 23 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.58–0.60 (0.58, 0.58, 0.59, 0.60) | pass | 0.58–0.60 (0.60, 0.58, 0.59, 0.59) | 0.56–0.58 |
| Bowl plunging ≥ 20 m | pass | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 90–95); 20 m of the crest's 20 (u 65–85) | pass | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.69 m (-10 %); 266 onsets | **FAIL** | 1.68 m (-11 %); 257 onsets | 1.88 m; 259 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 3.16 m (+0.00); 13 waves | pass | 3.13 m (-0.02); 12 waves | 3.15 m; 12 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 2.30 m (-6 %) | pass | 2.45 m (0 %) | 2.44 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 2.13 m (-0 %) | pass | 2.14 m (0 %) | 2.13 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 13 / 13 of 13 | pass | 13 / 13 of 13 | 13 / 13 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass | 7 of 13 (54 %) | **FAIL** | 4 of 13 (31 %) | 13 of 13 (100 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | pass | 13 of 12 (108 %) | the channel: 12 of 14 (86 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 13 (100 %) | pass | 13 of 13 (100 %) |  |
| Patch frames ≤ 25 % | pass | 10 % of 794 frames (per wave, median 10 %) | pass | 8 % of 787 frames (per wave, median 7 %) | B's bars: up 17 %, down 37 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 12 of 13 (92 %) | pass | 12 of 13 (92 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | **FAIL** | 10 of 13 (77 %) | pass | 6 of 13 (46 %) | B's bars: up 13 of 19 (68 %), down 13 of 13 (100 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 28°, lowest 24°, 6 of 9 under 30° | **FAIL** | median 37°, lowest 33°, 0 of 4 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 75°, lowest 65°, 0 of 11 under 30° | **FAIL** | median 75°, lowest 65°, 0 of 12 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 18.5° (median of 13 waves); along the +x arm u 0–30: 18, 19, 19, 20, 19, 18° | pass | 18.6° (median of 13 waves); along the +x arm u 0–30: 19, 19, 20, 18, 19° | B's tips: up 18.4°, down 19.3° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 321 on any floor | pass | 0 cell-frames in the channel; 278 on any floor | 275 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.43 m/s (+0.33) | pass | 4.57 m/s (+0.47) | 4.11 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 2632 of 4320 steps (60.9 %) | **FAIL** | 2647 of 4320 steps (61.3 %) | 2315 of 4320 (53.6 %) |

shifted: 16 pass, 6 fail of 22 lines read here. whole: 16 pass, 6 fail of 22 lines read here.

## Big (Hs 2.4 m, Tp 14 s)

### shifted against B (big seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=shifted); and whole against B (big seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=whole)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 3.56 m (+0.00); 12 waves | pass | 3.56 m (+0.00); 12 waves | 3.56 m; 12 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 7 / 6 / 5 of 15 | pass | 7 / 6 / 5 of 15 | 7 / 7 / 7 of 15 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.61–0.62 (0.61, 0.62, 0.62, 0.61) | pass | 0.61–0.62 (0.61, 0.62, 0.62, 0.61) | 0.59–0.62 |
| Bowl plunging ≥ 25 m | **FAIL** | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | **FAIL** | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 2.38 m (0 %); 283 onsets | pass | 2.33 m (-2 %); 286 onsets | 2.37 m; 271 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 3.45 m (+0.05); 12 waves | pass | 3.43 m (+0.02); 12 waves | 3.41 m; 12 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 2.00 m (-5 %) | pass | 2.02 m (-4 %) | 2.10 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.89 m (-1 %) | pass | 1.87 m (-2 %) | 1.91 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 13 / 12 of 15 | pass | 12 / 10 of 14 | 13 / 13 of 16 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass | 10 of 15 (67 %) | pass | 9 of 14 (64 %) | 13 of 16 (81 %) |
| Middle breaks on ≥ 80 % of crests | **FAIL** | 15 of 20 (75 %) | **FAIL** | 17 of 22 (77 %) | the channel: 16 of 19 (84 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 15 (87 %) | pass | 15 of 17 (88 %) |  |
| Patch frames ≤ 25 % | pass | 16 % of 848 frames (per wave, median 15 %) | pass | 16 % of 840 frames (per wave, median 12 %) | B's bars: up 39 %, down 22 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 11 of 15 (73 %) | pass | 11 of 17 (65 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | **FAIL** | 9 of 15 (60 %) | pass | 5 of 17 (29 %) | B's bars: up 14 of 15 (93 %), down 13 of 16 (81 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 37°, lowest 24°, 2 of 12 under 30° | **FAIL** | median 37°, lowest 31°, 0 of 11 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 55°, lowest 6°, 2 of 13 under 30° | **FAIL** | median 51°, lowest 28°, 1 of 12 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 19.6° (median of 13 waves); along the +x arm u 0–30: 20, 19, 18, 17, 17, 15° | pass | 20.3° (median of 12 waves); along the +x arm u 0–30: 19, 18, 17, 15, 16° | B's tips: up 19.7°, down 20.0° |
| No breaking in the channel seaward of z −60 | **FAIL** | 2259 cell-frames in the channel; 4083 on any floor | **FAIL** | 4329 cell-frames in the channel; 6142 on any floor | 5762 on any floor |
| Fastest water within 1 m/s of B's | pass | 5.84 m/s (+0.31) | pass | 5.55 m/s (+0.02) | 5.53 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep | **FAIL** | 4215 of 5040 steps (83.6 %) | **FAIL** | 4204 of 5040 steps (83.4 %) | 4245 of 5040 (84.2 %) |

shifted: 15 pass, 7 fail of 22 lines read here. whole: 16 pass, 6 fail of 22 lines read here.

### shifted against B (big seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=shifted); and whole against B (big seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=whole)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 3.44 m (+0.02); 12 waves | pass | 3.44 m (+0.02); 12 waves | 3.42 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 11 / 8 / 8 of 17 | pass | 12 / 9 / 8 of 16 | 13 / 11 / 9 of 16 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.61–0.63 (0.62, 0.61, 0.63, 0.61) | pass | 0.60–0.64 (0.60, 0.62, 0.63, 0.64) | 0.61–0.64 |
| Bowl plunging ≥ 25 m | pass | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | pass | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 30 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 85–90, 90–95); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 2.37 m (-1 %); 284 onsets | pass | 2.27 m (-5 %); 303 onsets | 2.38 m; 303 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 3.38 m (-0.02); 12 waves | pass | 3.36 m (-0.04); 12 waves | 3.41 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 2.58 m (2 %) | pass | 2.59 m (2 %) | 2.54 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 2.47 m (0 %) | pass | 2.46 m (-0 %) | 2.47 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 13 / 12 of 14 | pass | 15 / 13 of 16 | 13 / 13 of 14 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass | 9 of 14 (64 %) | **FAIL** | 7 of 16 (44 %) | 12 of 14 (86 %) |
| Middle breaks on ≥ 80 % of crests | pass | 17 of 20 (85 %) | pass | 18 of 20 (90 %) | the channel: 17 of 17 (100 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 16 of 17 (94 %) | pass | 16 of 18 (89 %) |  |
| Patch frames ≤ 25 % | pass | 13 % of 853 frames (per wave, median 11 %) | pass | 11 % of 847 frames (per wave, median 7 %) | B's bars: up 19 %, down 30 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 14 of 17 (82 %) | pass | 14 of 18 (78 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | **FAIL** | 12 of 16 (75 %) | **FAIL** | 9 of 17 (53 %) | B's bars: up 15 of 16 (94 %), down 12 of 14 (86 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 35°, lowest 26°, 4 of 12 under 30° | pass | median 44°, lowest 31°, 0 of 8 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 67°, lowest 40°, 0 of 12 under 30° | pass | median 59°, lowest 39°, 0 of 13 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 19.2° (median of 13 waves); along the +x arm u 0–30: 20, 19, 19, 20, 20, 19° | pass | 20.1° (median of 13 waves); along the +x arm u 0–30: 20, 19, 19, 18, 17° | B's tips: up 18.8°, down 17.9° |
| No breaking in the channel seaward of z −60 | **FAIL** | 694 cell-frames in the channel; 6486 on any floor | **FAIL** | 1470 cell-frames in the channel; 7336 on any floor | 7584 on any floor |
| Fastest water within 1 m/s of B's | pass | 5.26 m/s (+0.03) | pass | 5.15 m/s (-0.08) | 5.23 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep | **FAIL** | 4843 of 5040 steps (96.1 %) | **FAIL** | 4767 of 5040 steps (94.6 %) | 4569 of 5040 (90.7 %) |

shifted: 17 pass, 5 fail of 22 lines read here. whole: 18 pass, 4 fail of 22 lines read here.

### Pooled

### shifted against B (big seed 1, 12 periods; big seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=shifted); and whole against B (big seed 1, 12 periods; big seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=whole)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 3.46 m (+0.00); 24 waves | pass | 3.46 m (+0.00); 24 waves | 3.46 m; 23 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | **FAIL** | 18 / 14 / 13 of 32 | pass | 19 / 15 / 13 of 31 | 20 / 18 / 16 of 31 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.61–0.63 (0.61, 0.62, 0.63, 0.61) | pass | 0.61–0.62 (0.61, 0.62, 0.62, 0.62) | 0.60–0.62 |
| Bowl plunging ≥ 25 m | **FAIL** | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | **FAIL** | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 2.37 m (-0 %); 567 onsets | pass | 2.30 m (-3 %); 589 onsets | 2.38 m; 574 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 3.45 m (+0.05); 24 waves | pass | 3.43 m (+0.02); 24 waves | 3.41 m; 25 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 2.45 m (-1 %) | pass | 2.51 m (1 %) | 2.47 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 2.18 m (-0 %) | pass | 2.17 m (-1 %) | 2.19 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 26 / 24 of 29 | pass | 27 / 23 of 30 | 26 / 26 of 30 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass | 19 of 29 (66 %) | pass | 16 of 30 (53 %) | 25 of 30 (83 %) |
| Middle breaks on ≥ 80 % of crests | pass | 32 of 40 (80 %) | pass | 35 of 42 (83 %) | the channel: 33 of 36 (92 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 29 of 32 (91 %) | pass | 31 of 35 (89 %) |  |
| Patch frames ≤ 25 % | pass | 15 % of 1701 frames (per wave, median 12 %) | pass | 13 % of 1687 frames (per wave, median 11 %) | B's bars: up 29 %, down 26 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 25 of 32 (78 %) | pass | 25 of 35 (71 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | **FAIL** | 21 of 31 (68 %) | pass | 14 of 34 (41 %) | B's bars: up 29 of 31 (94 %), down 25 of 30 (83 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 35°, lowest 24°, 6 of 24 under 30° | **FAIL** | median 37°, lowest 31°, 0 of 19 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 58°, lowest 6°, 2 of 25 under 30° | **FAIL** | median 58°, lowest 28°, 1 of 25 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 19.6° (median of 26 waves); along the +x arm u 0–30: 20, 19, 18, 19, 18, 17° | pass | 20.1° (median of 25 waves); along the +x arm u 0–30: 19, 19, 18, 16, 16° | B's tips: up 18.8°, down 18.4° |
| No breaking in the channel seaward of z −60 | **FAIL** | 2953 cell-frames in the channel; 10569 on any floor | **FAIL** | 5799 cell-frames in the channel; 13478 on any floor | 13346 on any floor |
| Fastest water within 1 m/s of B's | pass | 5.84 m/s (+0.31) | pass | 5.55 m/s (+0.02) | 5.53 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep | **FAIL** | 9058 of 10080 steps (89.9 %) | **FAIL** | 8971 of 10080 steps (89.0 %) | 8814 of 10080 (87.4 %) |

shifted: 15 pass, 7 fail of 22 lines read here. whole: 17 pass, 5 fail of 22 lines read here.

## Small (Hs 0.9 m, Tp 9 s)

### shifted against B (small seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=shifted); and whole against B (small seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=whole)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 1.91 m (+0.02); 9 waves | pass | 1.92 m (+0.02); 9 waves | 1.90 m; 9 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 2 / 1 / 0 of 11 | pass | 2 / 1 / 0 of 11 | 2 / 1 / 0 of 11 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.11–0.35 (0.35, 0.27, 0.11) | **FAIL** | 0.13–0.46 (0.46, 0.39, 0.13) | 0.28–0.77 |
| Bowl plunging ≥ 20 m | **FAIL** | 0 m over u 60–95 (none); 0 m of the crest's 20 (u 65–85) | **FAIL** | 0 m over u 60–95 (none); 0 m of the crest's 20 (u 65–85) | 0 m over u 60–95 (none); 0 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.21 m (-4 %); 61 onsets | **FAIL** | 1.20 m (-5 %); 82 onsets | 1.27 m; 93 onsets |
| Downcoast take-off start depth within 0.05 m | **FAIL** | 1.70 m (-0.07); 12 waves | **FAIL** | 1.70 m (-0.07); 11 waves | 1.77 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 1.02 m (-0 %) | pass | 1.03 m (1 %) | 1.03 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 0.90 m (1 %) | pass | 0.88 m (-0 %) | 0.88 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 13 / 9 of 14 | pass | 12 / 9 of 12 | 10 / 7 of 15 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 6 of 14 (43 %) | pass | 8 of 12 (67 %) | 5 of 15 (33 %) |
| Middle breaks on ≥ 80 % of crests | **FAIL** | 10 of 15 (67 %) | **FAIL** | 10 of 15 (67 %) | the channel: 8 of 15 (53 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 9 of 10 (90 %) | pass | 9 of 10 (90 %) |  |
| Patch frames ≤ 25 % | pass | 18 % of 514 frames (per wave, median 15 %) | pass | 18 % of 429 frames (per wave, median 18 %) | B's bars: up 29 %, down 18 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 9 of 10 (90 %) | pass | 6 of 10 (60 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 10 (0 %) | pass | 0 of 9 (0 %) | B's bars: up 10 of 11 (91 %), down 8 of 15 (53 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 62°, lowest 47°, 0 of 9 under 30° | pass | median 53°, lowest 50°, 0 of 8 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 73°, lowest 59°, 0 of 6 under 30° | **FAIL** | median 75°, lowest 70°, 0 of 5 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 18.2° (median of 8 waves); along the +x arm u 0–30: 18, 18, 17, 15, 10, 10° | pass | 18.3° (median of 8 waves); along the +x arm u 0–30: 18, 18, 15, 11, 11° | B's tips: up 18.7°, down 18.0° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 2.70 m/s (-0.34) | pass | 2.68 m/s (-0.37) | 3.04 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep at Medium | pass | 0 of 3240 steps (0.0 %) | pass | 0 of 3240 steps (0.0 %) | 0 of 3240 (0.0 %) |

shifted: 15 pass, 7 fail of 22 lines read here. whole: 16 pass, 6 fail of 22 lines read here.

## His rule (`barBreak=vb`), Medium (Hs 1.4 m, Tp 11 s)

### shifted against B (medium seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb); and whole against B (medium seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.03 m (+0.04); 10 waves | pass | 2.02 m (+0.02); 10 waves | 1.99 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | **FAIL** | 3 / 3 / 0 of 14 | pass | 3 / 3 / 1 of 14 | 4 / 4 / 4 of 15 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.59–0.91 (0.59, 0.65, 0.61, 0.91) | pass | 0.58–0.86 (0.58, 0.58, 0.60, 0.86) | 0.57–0.63 |
| Bowl plunging ≥ 20 m | **FAIL** | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) | **FAIL** | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) | 30 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 85–90, 90–95); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.21 m (-10 %); 129 onsets | pass | 1.36 m (0 %); 117 onsets | 1.36 m; 146 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.41 m (-0.05); 10 waves | **FAIL** | 1.88 m (-0.57); 11 waves | 2.45 m; 10 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.37 m (-11 %) | **FAIL** | 1.13 m (-26 %) | 1.54 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.26 m (-0 %) | **FAIL** | 1.17 m (-7 %) | 1.26 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 9 / 5 of 12 | **FAIL** | 11 / 5 of 14 | 7 / 2 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 2 of 12 (17 %) | **FAIL** | 2 of 14 (14 %) | 3 of 13 (23 %) |
| Middle breaks on ≥ 80 % of crests | pass | 12 of 15 (80 %) | pass | 12 of 14 (86 %) | the channel: 4 of 16 (25 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 11 of 12 (92 %) | pass | 11 of 12 (92 %) |  |
| Patch frames ≤ 25 % | pass | 18 % of 373 frames (per wave, median 11 %) | pass | 8 % of 352 frames (per wave, median 2 %) | B's bars: up 53 %, down 23 % |
| +x line reaches 25 m on ≥ 55 % of waves | **FAIL** | 2 of 12 (17 %) | **FAIL** | 1 of 12 (8 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 10 (0 %) | pass | 0 of 10 (0 %) | B's bars: up 3 of 13 (23 %), down 2 of 13 (15 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 67°, lowest 26°, 1 of 8 under 30° | **FAIL** | median 77°, lowest 41°, 0 of 7 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 76°, lowest 59°, 0 of 9 under 30° | **FAIL** | median 75°, lowest 61°, 0 of 9 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 19.5° (median of 10 waves); along the +x arm u 0–30: 19, 19, 19, 18, 18, 20° | pass | 19.4° (median of 10 waves); along the +x arm u 0–30: 19, 19, 19, 19, 19° | B's tips: up 18.9°, down 22.0° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 3.91 m/s (+0.24) | pass | 3.66 m/s (-0.00) | 3.66 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep at Medium | pass | 0 of 3960 steps (0.0 %) | pass | 0 of 3960 steps (0.0 %) | 0 of 3960 (0.0 %) |

shifted: 14 pass, 8 fail of 22 lines read here. whole: 13 pass, 9 fail of 22 lines read here.

### shifted against B (medium seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb); and whole against B (medium seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.42 m (+0.00); 10 waves | **FAIL** | 1.92 m (-0.50); 12 waves | 2.42 m; 9 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 3 / 2 / 1 of 17 | pass | 1 / 1 / 0 of 15 | 3 / 3 / 2 of 17 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.39–0.96 (0.39, 0.56, 0.56, 0.96) | pass | 0.52–0.79 (0.52, 0.56, 0.54, 0.79) | 0.52–0.56 |
| Bowl plunging ≥ 20 m | **FAIL** | 10 m over u 60–95 (70–75, 75–80); 10 m of the crest's 20 (u 65–85) | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 30 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 85–90, 90–95); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.26 m (-8 %); 142 onsets | pass | 1.33 m (-3 %); 147 onsets | 1.37 m; 175 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 1.91 m (-0.02); 11 waves | pass | 1.91 m (-0.02); 11 waves | 1.93 m; 12 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 1.46 m (-4 %) | **FAIL** | 1.43 m (-6 %) | 1.52 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.33 m (-4 %) | pass | 1.35 m (-2 %) | 1.38 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 10 / 5 of 15 | pass | 10 / 5 of 13 | 11 / 6 of 15 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 1 of 15 (7 %) | **FAIL** | 3 of 13 (23 %) | 5 of 15 (33 %) |
| Middle breaks on ≥ 80 % of crests | pass | 15 of 17 (88 %) | pass | 16 of 16 (100 %) | the channel: 12 of 14 (86 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 14 of 15 (93 %) | pass | 15 of 16 (94 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 34 % of 542 frames (per wave, median 32 %) | pass | 21 % of 544 frames (per wave, median 27 %) | B's bars: up 51 %, down 37 % |
| +x line reaches 25 m on ≥ 55 % of waves | **FAIL** | 7 of 15 (47 %) | **FAIL** | 3 of 16 (19 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 13 (0 %) | pass | 0 of 14 (0 %) | B's bars: up 2 of 16 (13 %), down 8 of 13 (62 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 67°, lowest 24°, 1 of 11 under 30° | **FAIL** | median 74°, lowest 45°, 0 of 10 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 72°, lowest 62°, 0 of 11 under 30° | **FAIL** | median 74°, lowest 45°, 0 of 11 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 20.1° (median of 11 waves); along the +x arm u 0–30: 19, 20, 18, 18, 18, 19° | pass | 20.0° (median of 9 waves); along the +x arm u 0–30: 19, 19, 19, 18, 19° | B's tips: up 20.4°, down 19.9° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 3.57 m/s (-0.73) | pass | 3.71 m/s (-0.60) | 4.30 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 18 of 3960 steps (0.5 %) | **FAIL** | 14 of 3960 steps (0.4 %) | 13 of 3960 (0.3 %) |

shifted: 13 pass, 9 fail of 22 lines read here. whole: 15 pass, 7 fail of 22 lines read here.

### shifted against B (medium seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb); and whole against B (medium seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | **FAIL** | 2.15 m (-0.06); 13 waves | pass | 2.18 m (-0.03); 13 waves | 2.21 m; 12 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | **FAIL** | 8 / 6 / 4 of 15 | pass | 9 / 7 / 6 of 14 | 10 / 10 / 9 of 17 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.53–0.56 (0.53, 0.53, 0.54, 0.56) | pass | 0.52–0.55 (0.52, 0.52, 0.54, 0.55) | 0.53–0.54 |
| Bowl plunging ≥ 20 m | pass | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 90–95); 20 m of the crest's 20 (u 65–85) | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.67 m (-10 %); 180 onsets | **FAIL** | 1.72 m (-7 %); 185 onsets | 1.86 m; 194 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.06 m (+0.02); 10 waves | **FAIL** | 1.90 m (-0.14); 9 waves | 2.04 m; 12 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 1.57 m (-3 %) | pass | 1.56 m (-4 %) | 1.62 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.30 m (-3 %) | pass | 1.29 m (-4 %) | 1.34 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 11 / 5 of 14 | **FAIL** | 11 / 7 of 15 | 8 / 3 of 16 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 6 of 14 (43 %) | pass | 9 of 15 (60 %) | 6 of 16 (38 %) |
| Middle breaks on ≥ 80 % of crests | **FAIL** | 11 of 14 (79 %) | **FAIL** | 11 of 14 (79 %) | the channel: 9 of 15 (60 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 10 of 11 (91 %) | pass | 11 of 11 (100 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 29 % of 550 frames (per wave, median 26 %) | pass | 25 % of 531 frames (per wave, median 22 %) | B's bars: up 46 %, down 30 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 8 of 11 (73 %) | **FAIL** | 0 of 11 (0 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 10 (0 %) | pass | 0 of 10 (0 %) | B's bars: up 8 of 16 (50 %), down 6 of 15 (40 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 69°, lowest 48°, 0 of 10 under 30° | **FAIL** | median 78°, lowest 52°, 0 of 10 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 77°, lowest 57°, 0 of 10 under 30° | **FAIL** | median 78°, lowest 73°, 0 of 10 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 21.7° (median of 10 waves); along the +x arm u 0–30: 20, 21, 20, 20, 19, 19° | pass | 20.8° (median of 12 waves); along the +x arm u 0–30: 20, 20, 19, 18, 20° | B's tips: up 20.1°, down 20.9° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.25 m/s (-0.01) | pass | 4.28 m/s (+0.02) | 4.26 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 352 of 3960 steps (8.9 %) | **FAIL** | 359 of 3960 steps (9.1 %) | 345 of 3960 (8.7 %) |

shifted: 13 pass, 9 fail of 22 lines read here. whole: 14 pass, 8 fail of 22 lines read here.

### Pooled

### shifted against B (medium seed 1, 12 periods; medium seed 2, 12 periods; medium seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb); and whole against B (medium seed 1, 12 periods; medium seed 2, 12 periods; medium seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.13 m (-0.00); 33 waves | pass | 2.14 m (+0.00); 35 waves | 2.14 m; 32 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | **FAIL** | 14 / 11 / 5 of 46 | **FAIL** | 13 / 11 / 7 of 43 | 17 / 17 / 15 of 49 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.50–0.74 (0.50, 0.58, 0.57, 0.74) | pass | 0.54–0.66 (0.54, 0.55, 0.56, 0.66) | 0.54–0.56 |
| Bowl plunging ≥ 20 m | pass | 20 m over u 60–95 (70–75, 75–80, 80–85, 90–95); 15 m of the crest's 20 (u 65–85) | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.41 m (-9 %); 451 onsets | pass | 1.50 m (-3 %); 449 onsets | 1.55 m; 515 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.04 m (+0.00); 31 waves | **FAIL** | 1.90 m (-0.14); 31 waves | 2.04 m; 34 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.45 m (-7 %) | **FAIL** | 1.42 m (-9 %) | 1.56 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.30 m (-3 %) | pass | 1.27 m (-5 %) | 1.33 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | **FAIL** | 30 / 15 of 41 | **FAIL** | 32 / 17 of 42 | 26 / 11 of 44 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 9 of 41 (22 %) | **FAIL** | 14 of 42 (33 %) | 14 of 44 (32 %) |
| Middle breaks on ≥ 80 % of crests | pass | 38 of 46 (83 %) | pass | 39 of 44 (89 %) | the channel: 25 of 45 (56 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 35 of 38 (92 %) | pass | 37 of 39 (95 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 28 % of 1465 frames (per wave, median 20 %) | pass | 19 % of 1427 frames (per wave, median 14 %) | B's bars: up 50 %, down 30 % |
| +x line reaches 25 m on ≥ 55 % of waves | **FAIL** | 17 of 38 (45 %) | **FAIL** | 4 of 39 (10 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 33 (0 %) | pass | 0 of 34 (0 %) | B's bars: up 13 of 45 (29 %), down 16 of 41 (39 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 67°, lowest 24°, 2 of 29 under 30° | **FAIL** | median 74°, lowest 41°, 0 of 27 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 76°, lowest 57°, 0 of 30 under 30° | **FAIL** | median 75°, lowest 45°, 0 of 30 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 20.1° (median of 31 waves); along the +x arm u 0–30: 19, 19, 19, 18, 18, 19° | pass | 19.8° (median of 31 waves); along the +x arm u 0–30: 19, 19, 19, 18, 19° | B's tips: up 20.1°, down 20.5° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.25 m/s (-0.06) | pass | 4.28 m/s (-0.03) | 4.30 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 370 of 11880 steps (3.1 %) | **FAIL** | 373 of 11880 steps (3.1 %) | 358 of 11880 (3.0 %) |

shifted: 11 pass, 11 fail of 22 lines read here. whole: 13 pass, 9 fail of 22 lines read here.

## His rule (`barBreak=vb`), his Practice sea

### shifted against B (practice seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb); and whole against B (practice seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | shifted | shifted's number | whole | whole's number | B, same runs |
| --- | --- | --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.18 m (+0.02); 10 waves | pass | 2.18 m (+0.02); 10 waves | 2.16 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 12 / 12 / 10 of 18 | pass | 10 / 10 / 9 of 19 | 12 / 12 / 12 of 24 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.58–0.60 (0.58, 0.58, 0.58, 0.60) | **FAIL** | 0.47–0.60 (0.60, 0.60, 0.58, 0.47) | 0.55–0.58 |
| Bowl plunging ≥ 20 m | pass | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 90–95); 20 m of the crest's 20 (u 65–85) | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 90–95); 15 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.67 m (-10 %); 267 onsets | **FAIL** | 1.67 m (-10 %); 258 onsets | 1.86 m; 258 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.93 m (+0.00); 12 waves | pass | 2.93 m (+0.00); 12 waves | 2.93 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 2.30 m (0 %) | pass | 2.30 m (0 %) | 2.30 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 2.18 m (-4 %) | pass | 2.19 m (-4 %) | 2.27 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 13 / 13 of 14 | pass | 13 / 13 of 14 | 12 / 12 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass | 8 of 14 (57 %) | **FAIL** | 3 of 14 (21 %) | 11 of 13 (85 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | pass | 13 of 12 (108 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 13 (100 %) | pass | 13 of 13 (100 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 45 % of 772 frames (per wave, median 45 %) | **FAIL** | 31 % of 768 frames (per wave, median 26 %) | B's bars: up 21 %, down 33 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 12 of 13 (92 %) | **FAIL** | 4 of 13 (31 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 13 (0 %) | pass | 0 of 13 (0 %) | B's bars: up 10 of 20 (50 %), down 13 of 13 (100 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 62°, lowest 33°, 0 of 12 under 30° | **FAIL** | median 79°, lowest 49°, 0 of 12 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 76°, lowest 67°, 0 of 13 under 30° | **FAIL** | median 74°, lowest 63°, 0 of 13 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 20.9° (median of 13 waves); along the +x arm u 0–30: 21, 22, 24, 23, 21, 22° | pass | 21.1° (median of 13 waves); along the +x arm u 0–30: 21, 22, 23, 22, 22° | B's tips: up 20.5°, down 22.4° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 93 on any floor | pass | 0 cell-frames in the channel; 79 on any floor | 69 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.48 m/s (+0.39) | pass | 4.65 m/s (+0.57) | 4.08 m/s |
| No Froude caps in water | pass | 0 (finite true) | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 898 of 4320 steps (20.8 %) | **FAIL** | 910 of 4320 steps (21.1 %) | 929 of 4320 (21.5 %) |

shifted: 17 pass, 5 fail of 22 lines read here. whole: 14 pass, 8 fail of 22 lines read here.
