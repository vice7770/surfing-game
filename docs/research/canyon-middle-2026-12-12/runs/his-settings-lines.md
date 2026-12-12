# His settings: the ruling's lines the frame probe reads, for each layout

His Practice sea (Hs 1.4 m, Tp 12 s) with his breaking rule (`barBreak=vb`), 12 periods a seed on the CPU solver, the solver's white. Made by `pass-table.mjs` from the `<layout>-vb-practice-s<seed>.json` runs beside this file.

## Seeds 1, 2, 3 pooled

### joined against B (practice seed 1, 12 periods; practice seed 2, 12 periods; practice seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=joined&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.47 m (+0.02); 35 waves | 2.45 m; 35 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | **FAIL** | 22 / 19 / 16 of 51 | 22 / 22 / 22 of 53 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.50–0.59 (0.57, 0.59, 0.59, 0.50) | 0.49–0.57 |
| Bowl plunging ≥ 20 m | **FAIL** | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.66 m (-5 %); 631 onsets | 1.75 m; 691 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.70 m (+0.00); 37 waves | 2.70 m; 38 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 1.82 m (-3 %) | 1.88 m |
| Downcoast +x arm onset heights no more than 5 % lower | **FAIL** | 1.68 m (-6 %) | 1.79 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | **FAIL** | 35 / 28 of 44 | 31 / 22 of 38 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 14 of 44 (32 %) | 29 of 38 (76 %) |
| Middle breaks on ≥ 80 % of crests | pass | 39 of 36 (108 %) | the channel: 36 of 45 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 37 of 39 (95 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 46 % of 2191 frames (per wave, median 45 %) | B's bars: up 27 %, down 28 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 29 of 39 (74 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 16 of 37 (43 %) | B's bars: up 29 of 48 (60 %), down 32 of 38 (84 %) |
| Curl peel 40–60°, none under 30° (+x) | pass | median 60°, lowest 31°, 0 of 32 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 67°, lowest 46°, 0 of 37 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 21.3° (median of 37 waves); along the +x arm u 0–30: 20, 20, 19, 20, 19, 19° | B's tips: up 20.4°, down 21.1° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 103 on any floor | 69 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.14 m/s (+0.05) | 4.08 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 1634 of 12960 steps (12.6 %) | 1787 of 12960 (13.8 %) |

12 pass, 10 fail of 22 lines read here.

### shifted against B (practice seed 1, 12 periods; practice seed 2, 12 periods; practice seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.48 m (+0.02); 34 waves | 2.45 m; 35 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | **FAIL** | 22 / 20 / 18 of 47 | 22 / 22 / 22 of 53 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.53–0.58 (0.56, 0.58, 0.58, 0.53) | 0.49–0.57 |
| Bowl plunging ≥ 20 m | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 90–95); 15 m of the crest's 20 (u 65–85) | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.67 m (-4 %); 674 onsets | 1.75 m; 691 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.66 m (-0.05); 36 waves | 2.70 m; 38 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.76 m (-6 %) | 1.88 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.72 m (-4 %) | 1.79 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 32 / 25 of 41 | 31 / 22 of 38 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 15 of 41 (37 %) | 29 of 38 (76 %) |
| Middle breaks on ≥ 80 % of crests | pass | 40 of 36 (111 %) | the channel: 36 of 45 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 39 of 40 (98 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 39 % of 2087 frames (per wave, median 40 %) | B's bars: up 27 %, down 28 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 32 of 40 (80 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 38 (0 %) | B's bars: up 29 of 48 (60 %), down 32 of 38 (84 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 69°, lowest 33°, 0 of 35 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 75°, lowest 58°, 0 of 38 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 20.5° (median of 38 waves); along the +x arm u 0–30: 20, 20, 20, 20, 19, 20° | B's tips: up 20.4°, down 21.1° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 93 on any floor | 69 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.48 m/s (+0.39) | 4.08 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 1699 of 12960 steps (13.1 %) | 1787 of 12960 (13.8 %) |

15 pass, 7 fail of 22 lines read here.

### whole against B (practice seed 1, 12 periods; practice seed 2, 12 periods; practice seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.46 m (+0.00); 34 waves | 2.45 m; 35 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 20 / 20 / 19 of 49 | 22 / 22 / 22 of 53 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.47–0.58 (0.57, 0.58, 0.57, 0.47) | 0.49–0.57 |
| Bowl plunging ≥ 20 m | **FAIL** | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.67 m (-5 %); 666 onsets | 1.75 m; 691 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.66 m (-0.05); 36 waves | 2.70 m; 38 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.72 m (-8 %) | 1.88 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.72 m (-4 %) | 1.79 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | **FAIL** | 31 / 26 of 41 | 31 / 22 of 38 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 17 of 41 (41 %) | 29 of 38 (76 %) |
| Middle breaks on ≥ 80 % of crests | pass | 38 of 36 (106 %) | the channel: 36 of 45 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 38 of 38 (100 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 30 % of 2041 frames (per wave, median 25 %) | B's bars: up 27 %, down 28 % |
| +x line reaches 25 m on ≥ 55 % of waves | **FAIL** | 9 of 38 (24 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 38 (0 %) | B's bars: up 29 of 48 (60 %), down 32 of 38 (84 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 75°, lowest 49°, 0 of 36 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 74°, lowest 50°, 0 of 38 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 20.6° (median of 38 waves); along the +x arm u 0–30: 20, 20, 20, 20, 20° | B's tips: up 20.4°, down 21.1° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 79 on any floor | 69 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.65 m/s (+0.57) | 4.08 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 1721 of 12960 steps (13.3 %) | 1787 of 12960 (13.8 %) |

12 pass, 10 fail of 22 lines read here.

## Seed 1

### joined against B (practice seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=joined&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.16 m (+0.00); 11 waves | 2.16 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | **FAIL** | 9 / 8 / 6 of 19 | 12 / 12 / 12 of 24 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.59–0.62 (0.59, 0.61, 0.60, 0.62) | 0.55–0.58 |
| Bowl plunging ≥ 20 m | pass | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 85–90); 20 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.69 m (-9 %); 230 onsets | 1.86 m; 258 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.93 m (+0.00); 12 waves | 2.93 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 2.35 m (2 %) | 2.30 m |
| Downcoast +x arm onset heights no more than 5 % lower | **FAIL** | 2.16 m (-5 %) | 2.27 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 13 / 13 of 14 | 12 / 12 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass | 8 of 14 (57 %) | 11 of 13 (85 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 12 of 13 (92 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 55 % of 808 frames (per wave, median 56 %) | B's bars: up 21 %, down 33 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 10 of 13 (77 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | **FAIL** | 8 of 13 (62 %) | B's bars: up 10 of 20 (50 %), down 13 of 13 (100 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 62°, lowest 31°, 0 of 11 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 67°, lowest 46°, 0 of 13 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 20.9° (median of 13 waves); along the +x arm u 0–30: 21, 22, 21, 22, 20, 21° | B's tips: up 20.5°, down 22.4° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 103 on any floor | 69 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.14 m/s (+0.05) | 4.08 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 849 of 4320 steps (19.7 %) | 929 of 4320 (21.5 %) |

14 pass, 8 fail of 22 lines read here.

### shifted against B (practice seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.18 m (+0.02); 10 waves | 2.16 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 12 / 12 / 10 of 18 | 12 / 12 / 12 of 24 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.58–0.60 (0.58, 0.58, 0.58, 0.60) | 0.55–0.58 |
| Bowl plunging ≥ 20 m | pass | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 90–95); 20 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.67 m (-10 %); 267 onsets | 1.86 m; 258 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.93 m (+0.00); 12 waves | 2.93 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 2.30 m (0 %) | 2.30 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 2.18 m (-4 %) | 2.27 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 13 / 13 of 14 | 12 / 12 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass | 8 of 14 (57 %) | 11 of 13 (85 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 13 (100 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 45 % of 772 frames (per wave, median 45 %) | B's bars: up 21 %, down 33 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 12 of 13 (92 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 13 (0 %) | B's bars: up 10 of 20 (50 %), down 13 of 13 (100 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 62°, lowest 33°, 0 of 12 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 76°, lowest 67°, 0 of 13 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 20.9° (median of 13 waves); along the +x arm u 0–30: 21, 22, 24, 23, 21, 22° | B's tips: up 20.5°, down 22.4° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 93 on any floor | 69 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.48 m/s (+0.39) | 4.08 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 898 of 4320 steps (20.8 %) | 929 of 4320 (21.5 %) |

17 pass, 5 fail of 22 lines read here.

### whole against B (practice seed 1, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.18 m (+0.02); 10 waves | 2.16 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 10 / 10 / 9 of 19 | 12 / 12 / 12 of 24 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.47–0.60 (0.60, 0.60, 0.58, 0.47) | 0.55–0.58 |
| Bowl plunging ≥ 20 m | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 90–95); 15 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (60–65, 65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | **FAIL** | 1.67 m (-10 %); 258 onsets | 1.86 m; 258 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.93 m (+0.00); 12 waves | 2.93 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | pass | 2.30 m (0 %) | 2.30 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 2.19 m (-4 %) | 2.27 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 13 / 13 of 14 | 12 / 12 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 3 of 14 (21 %) | 11 of 13 (85 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 13 (100 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 31 % of 768 frames (per wave, median 26 %) | B's bars: up 21 %, down 33 % |
| +x line reaches 25 m on ≥ 55 % of waves | **FAIL** | 4 of 13 (31 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 13 (0 %) | B's bars: up 10 of 20 (50 %), down 13 of 13 (100 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 79°, lowest 49°, 0 of 12 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 74°, lowest 63°, 0 of 13 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 21.1° (median of 13 waves); along the +x arm u 0–30: 21, 22, 23, 22, 22° | B's tips: up 20.5°, down 22.4° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 79 on any floor | 69 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.65 m/s (+0.57) | 4.08 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 910 of 4320 steps (21.1 %) | 929 of 4320 (21.5 %) |

14 pass, 8 fail of 22 lines read here.

## Seed 2

### joined against B (practice seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=joined&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.58 m (+0.00); 13 waves | 2.58 m; 13 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 7 / 6 / 5 of 14 | 6 / 6 / 6 of 14 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.53–0.61 (0.53, 0.55, 0.57, 0.61) | 0.54–0.57 |
| Bowl plunging ≥ 20 m | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 85–90); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.71 m (-2 %); 228 onsets | 1.75 m; 240 onsets |
| Downcoast take-off start depth within 0.05 m | **FAIL** | 2.11 m (-0.11); 13 waves | 2.22 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.50 m (-14 %) | 1.75 m |
| Downcoast +x arm onset heights no more than 5 % lower | **FAIL** | 1.35 m (-10 %) | 1.50 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 8 / 5 of 13 | 9 / 3 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 0 of 13 (0 %) | 9 of 13 (69 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 13 (100 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 40 % of 722 frames (per wave, median 36 %) | B's bars: up 24 %, down 22 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 9 of 13 (69 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 2 of 12 (17 %) | B's bars: up 12 of 13 (92 %), down 11 of 13 (85 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 60°, lowest 47°, 0 of 11 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 70°, lowest 58°, 0 of 12 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 21.8° (median of 12 waves); along the +x arm u 0–30: 19, 19, 19, 19, 18, 18° | B's tips: up 21.3°, down 20.4° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 3.86 m/s (-0.19) | 4.06 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 768 of 4320 steps (17.8 %) | 781 of 4320 (18.1 %) |

14 pass, 8 fail of 22 lines read here.

### shifted against B (practice seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.58 m (+0.00); 13 waves | 2.58 m; 13 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 6 / 6 / 6 of 14 | 6 / 6 / 6 of 14 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.52–0.60 (0.52, 0.55, 0.57, 0.60) | 0.54–0.57 |
| Bowl plunging ≥ 20 m | pass | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 90–95); 20 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 85–90); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.74 m (-1 %); 230 onsets | 1.75 m; 240 onsets |
| Downcoast take-off start depth within 0.05 m | **FAIL** | 2.09 m (-0.13); 12 waves | 2.22 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.54 m (-12 %) | 1.75 m |
| Downcoast +x arm onset heights no more than 5 % lower | **FAIL** | 1.42 m (-5 %) | 1.50 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 8 / 4 of 13 | 9 / 3 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 4 of 13 (31 %) | 9 of 13 (69 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 13 (100 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 32 % of 685 frames (per wave, median 35 %) | B's bars: up 24 %, down 22 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 11 of 13 (85 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 13 (0 %) | B's bars: up 12 of 13 (92 %), down 11 of 13 (85 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 72°, lowest 56°, 0 of 13 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 75°, lowest 61°, 0 of 13 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 20.4° (median of 12 waves); along the +x arm u 0–30: 20, 20, 18, 18, 18, 18° | B's tips: up 21.3°, down 20.4° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.06 m/s (+0.01) | 4.06 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 752 of 4320 steps (17.4 %) | 781 of 4320 (18.1 %) |

14 pass, 8 fail of 22 lines read here.

### whole against B (practice seed 2, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.58 m (+0.00); 13 waves | 2.58 m; 13 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 5 / 5 / 5 of 15 | 6 / 6 / 6 of 14 |
| Bowl ξb ≥ 0.50 over u 65–85 | pass | 0.52–0.61 (0.52, 0.54, 0.56, 0.61) | 0.54–0.57 |
| Bowl plunging ≥ 20 m | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 80–85); 20 m of the crest's 20 (u 65–85) | 25 m over u 60–95 (65–70, 70–75, 75–80, 80–85, 85–90); 20 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.72 m (-1 %); 230 onsets | 1.75 m; 240 onsets |
| Downcoast take-off start depth within 0.05 m | **FAIL** | 2.07 m (-0.15); 12 waves | 2.22 m; 13 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.62 m (-7 %) | 1.75 m |
| Downcoast +x arm onset heights no more than 5 % lower | **FAIL** | 1.43 m (-5 %) | 1.50 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 7 / 5 of 13 | 9 / 3 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass | 8 of 13 (62 %) | 9 of 13 (69 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 13 (100 %) |  |
| Patch frames ≤ 25 % | pass | 24 % of 648 frames (per wave, median 20 %) | B's bars: up 24 %, down 22 % |
| +x line reaches 25 m on ≥ 55 % of waves | **FAIL** | 2 of 13 (15 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 13 (0 %) | B's bars: up 12 of 13 (92 %), down 11 of 13 (85 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 75°, lowest 59°, 0 of 12 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 74°, lowest 50°, 0 of 13 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 21.0° (median of 12 waves); along the +x arm u 0–30: 20, 20, 18, 18, 18° | B's tips: up 21.3°, down 20.4° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 3.99 m/s (-0.07) | 4.06 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 744 of 4320 steps (17.2 %) | 781 of 4320 (18.1 %) |

15 pass, 7 fail of 22 lines read here.

## Seed 3

### joined against B (practice seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=joined&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.38 m (+0.04); 11 waves | 2.34 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 6 / 5 / 5 of 18 | 4 / 4 / 4 of 15 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.18–0.63 (0.61, 0.63, 0.61, 0.18) | 0.28–0.60 |
| Bowl plunging ≥ 20 m | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 90–95); 15 m of the crest's 20 (u 65–85) | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.54 m (-3 %); 173 onsets | 1.60 m; 193 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.41 m (-0.02); 12 waves | 2.43 m; 12 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.65 m (-10 %) | 1.83 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.54 m (-1 %) | 1.55 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | **FAIL** | 14 / 10 of 17 | 10 / 7 of 12 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 6 of 17 (35 %) | 9 of 12 (75 %) |
| Middle breaks on ≥ 80 % of crests | pass | 13 of 12 (108 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 12 of 13 (92 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 41 % of 661 frames (per wave, median 36 %) | B's bars: up 38 %, down 26 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 10 of 13 (77 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 6 of 12 (50 %) | B's bars: up 7 of 15 (47 %), down 8 of 12 (67 %) |
| Curl peel 40–60°, none under 30° (+x) | pass | median 57°, lowest 35°, 0 of 10 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 67°, lowest 52°, 0 of 12 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 21.3° (median of 12 waves); along the +x arm u 0–30: 18, 19, 19, 20, 20, 19° | B's tips: up 19.5°, down 20.2° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 3.89 m/s (-0.05) | 3.93 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 17 of 4320 steps (0.4 %) | 77 of 4320 (1.8 %) |

15 pass, 7 fail of 22 lines read here.

### shifted against B (practice seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=shifted&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.38 m (+0.04); 11 waves | 2.34 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 4 / 2 / 2 of 15 | 4 / 4 / 4 of 15 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.31–0.61 (0.60, 0.61, 0.59, 0.31) | 0.28–0.60 |
| Bowl plunging ≥ 20 m | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 85–90); 15 m of the crest's 20 (u 65–85) | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.60 m (-0 %); 177 onsets | 1.60 m; 193 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.41 m (-0.02); 12 waves | 2.43 m; 12 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.56 m (-14 %) | 1.83 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.53 m (-1 %) | 1.55 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 11 / 8 of 14 | 10 / 7 of 12 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 3 of 14 (21 %) | 9 of 12 (75 %) |
| Middle breaks on ≥ 80 % of crests | pass | 14 of 12 (117 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 13 of 14 (93 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 40 % of 630 frames (per wave, median 38 %) | B's bars: up 38 %, down 26 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass | 9 of 14 (64 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 12 (0 %) | B's bars: up 7 of 15 (47 %), down 8 of 12 (67 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 70°, lowest 51°, 0 of 10 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 74°, lowest 58°, 0 of 12 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 19.6° (median of 13 waves); along the +x arm u 0–30: 20, 18, 18, 18, 19, 20° | B's tips: up 19.5°, down 20.2° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 4.00 m/s (+0.07) | 3.93 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 49 of 4320 steps (1.1 %) | 77 of 4320 (1.8 %) |

15 pass, 7 fail of 22 lines read here.

### whole against B (practice seed 3, 12 periods; ?canyonWaves=true&canyonMiddle=whole&barBreak=vb)

| Pass line | Result | This arm | B, same runs |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass | 2.36 m (+0.02); 11 waves | 2.34 m; 11 waves |
| Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass | 5 / 5 / 5 of 15 | 4 / 4 / 4 of 15 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL** | 0.29–0.60 (0.60, 0.60, 0.59, 0.29) | 0.28–0.60 |
| Bowl plunging ≥ 20 m | pass | 20 m over u 60–95 (65–70, 70–75, 75–80, 90–95); 15 m of the crest's 20 (u 65–85) | 15 m over u 60–95 (65–70, 70–75, 75–80); 15 m of the crest's 20 (u 65–85) |
| Bowl onset heights no more than 5 % lower | pass | 1.58 m (-1 %); 178 onsets | 1.60 m; 193 onsets |
| Downcoast take-off start depth within 0.05 m | pass | 2.38 m (-0.05); 12 waves | 2.43 m; 12 waves |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** | 1.54 m (-15 %) | 1.83 m |
| Downcoast +x arm onset heights no more than 5 % lower | pass | 1.54 m (-1 %) | 1.55 m |
| Downcoast +x line counts (25 / 40 m) within 3 waves | pass | 11 / 8 of 14 | 10 / 7 of 12 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | **FAIL** | 6 of 14 (43 %) | 9 of 12 (75 %) |
| Middle breaks on ≥ 80 % of crests | pass | 12 of 12 (100 %) | the channel: 12 of 15 (80 %) |
| ≥ 55 % start within ±15 m of the tip | pass | 12 of 12 (100 %) |  |
| Patch frames ≤ 25 % | **FAIL** | 35 % of 625 frames (per wave, median 22 %) | B's bars: up 38 %, down 26 % |
| +x line reaches 25 m on ≥ 55 % of waves | **FAIL** | 3 of 12 (25 %) |  |
| ≤ 50 % of waves 40 m wide after 2 s | pass | 0 of 12 (0 %) | B's bars: up 7 of 15 (47 %), down 8 of 12 (67 %) |
| Curl peel 40–60°, none under 30° (+x) | **FAIL** | median 79°, lowest 51°, 0 of 12 under 30° |  |
| Curl peel 40–60°, none under 30° (−x) | **FAIL** | median 72°, lowest 60°, 0 of 12 under 30° |  |
| Onset faces ≥ 17° (the tip's take-off) | pass | 19.5° (median of 13 waves); along the +x arm u 0–30: 19, 20, 20, 19, 20° | B's tips: up 19.5°, down 20.2° |
| No breaking in the channel seaward of z −60 | pass | 0 cell-frames in the channel; 0 on any floor | 0 on any floor |
| Fastest water within 1 m/s of B's | pass | 3.96 m/s (+0.03) | 3.93 m/s |
| No Froude caps in water | pass | 0 (finite true) | 0 |
| No second substep at Medium | **FAIL** | 67 of 4320 steps (1.6 %) | 77 of 4320 (1.8 %) |

14 pass, 8 fail of 22 lines read here.
