# Frame rate of the six look switches on the M4 Pro

*Claude (coordinator, wave track), about 16:58 UTC, 2026-12-09. Vicente asked: "test the fps for those graphic changes
on this m4". Tags: [M] measured, [I] inferred.*

## For Vicente

- **At the High setting (60 fps cap), the game holds 60 fps with all six switches on,** at the Canyon and at Padang, in
  a window the size of the screen. [M]
- **The switches cost GPU time.** In the full-size window, the Canyon goes from 7.1 to 7.6 ms per frame and Padang
  from 7.3–7.7 to 11.9 ms. A 60 fps frame has 16.7 ms. [M]
- **At Padang most of the cost is `bedDetail`,** about +2 ms. The other five cost 0–0.7 ms each. [M]
- **The wave simulation shares the GPU.** At Padang with all six on, the sea ran at 70 % of real time, so the waves
  move in slow motion. `bedDetail` alone gave 89 %. The Canyon stayed at about 95 % either way. [M]
- **Lifting the frame cap to the screen's 120 Hz is the bigger problem, with or without the switches.** At the Canyon
  the sea fell to about 65 % of real time with every switch off, and to 40–44 % with all six on. At Padang the frame
  rate dropped from about 120 to 89–98 fps with all six on, and the sea to about a third of real time. [M]
- **The machine was busy:** the surfer track's four test rides ran beside it, with a load average of 6–15. Off and on
  were taken one after the other, so the comparison is fair. On an idle machine the absolute numbers may be a little
  better. [M; I for the last sentence]
- **Correction, about 20:05 UTC, from the idle re-check** (`../../water-look-g6/README.md`, "The coordinator's idle
  re-check"):
  - On the quiet machine, the Canyon at 120 Hz keeps the sea at 0.99–1.00 with every switch off. The 65 % above came
    from the load. [M]
  - With the switches, the one that slows the sea is `bedDetail`: 0.92 alone, and 0.36–0.37 with all seven on, at
    108–111 fps. The other six together keep 1.00. [M]
  - **Refined, about 20:45 UTC:** `bedDetail` alone read 0.92 in one run and 1.00 in a repeat, so on its own it sits at
    the edge. With all seven, the sea falls behind because the drawing's per-pixel work leaves the GPU no room for the
    sea's step. At render scale 0.5 the same seven keep 1.00 (`../../water-look-g6/README.md`, "Why the sea slows at
    120 Hz"). [M]
  - Padang was not re-measured.

## Method

- **Build:** production (`vite build`) of `claude/water-look` at `7b2b0550` (G5b and the checks), served by
  `vite preview`.
- **Survey:** `scripts/browser/fps-survey.mjs --features` in a fresh Chrome 158 profile, AC power throughout. Big
  swell, the rider idle in the lineup, a 5 s warm-up, then a 15 s sample.
- **Rows:** "High (baseline)" (the High preset, which caps at 60 fps) and "Display cap: screen" (120 Hz).
- **Addresses:** `?canyonWaves=true&barBreak=vb` with every switch off, and the same with
  `&waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on&causticSun=on&thinFoam=on`. The single-switch rows add one.
- **GPU ms** is the GPU time of the game's WebGL commands per frame (`EXT_disjoint_timer_query_webgl2`). It leaves out
  the compositor and the WebGPU wave solver, which share the GPU.
- **Sea speed** is simulated sea seconds per wall second; 1.00 is real time.
- The raw survey files are in [runs/](runs/), with the build's own path shortened to `dist`.

## Results [M]

**A. Full-size window** (1512 × 880 CSS px; the game draws at its 1.75 pixel ratio, canvas 2611 × 1428), High (60 fps cap), Big swell:

| Run | FPS | Frame time p95 / p99 (ms) | GPU ms per frame, median / p95 | Sea speed (1.00 = real time) |
| --- | ---: | ---: | ---: | ---: |
| Padang, all off | 60.0 | 17.6 / 20.6 | 7.30 / 9.58 | 0.98 |
| Padang, all off (again, at the end) | 60.0 | 17.4 / 17.6 | 7.72 / 9.88 | 1.00 |
| Padang, all six on | 60.0 | 17.5 / 17.7 | 11.93 / 14.51 | 0.70 |
| Padang, `bedDetail` only | 60.0 | 17.5 / 17.7 | 9.40 / 12.38 | 0.89 |
| Padang, `tubeShade` only | 60.0 | 17.4 / 17.7 | 7.95 / 9.80 | 1.00 |
| Padang, `faceStreaks` only | 60.0 | 17.5 / 17.7 | 7.90 / 9.73 | 0.99 |
| Padang, `thinFoam` only | 60.0 | 17.1 / 17.5 | 7.64 / 9.83 | 1.00 |
| Padang, `causticSun` only | 60.0 | 17.6 / 17.7 | 7.49 / 9.65 | 0.99 |
| Padang, `waterGlow` only | 60.0 | 17.5 / 17.7 | 7.28 / 9.57 | 0.98 |
| Canyon (`vb`), all off | 60.0 | 17.2 / 17.6 | 7.12 / 8.48 | 0.93 |
| Canyon (`vb`), all six on | 60.0 | 24.9 / 25.9 | 7.63 / 8.34 | 0.95 |

**B. Smaller window** (1280 × 720 CSS px, canvas 2240 × 1260), Big swell; off and on taken one after the other, twice:

| Spot | Frame cap | Switches | Run | FPS | Frame time p95 / p99 (ms) | GPU ms, median / p95 | Sea speed |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Canyon | 60 (High) | all off | 1 | 60.0 | 17.6 / 17.7 | 6.17 / 7.10 | 0.97 |
| Canyon | 60 (High) | all six on | 1 | 59.9 | 17.3 / 17.6 | 6.52 / 9.68 | 0.99 |
| Canyon | 60 (High) | all off | 2 | 59.9 | 17.3 / 17.6 | 6.00 / 8.06 | 0.94 |
| Canyon | 60 (High) | all six on | 2 | 60.0 | 17.3 / 17.6 | 8.32 / 10.04 | 1.00 |
| Canyon | 120 (screen) | all off | 1 | 119.4 | 9.1 / 9.4 | 6.63 / 7.74 | 0.66 |
| Canyon | 120 (screen) | all six on | 1 | 115.6 | 9.3 / 16.7 | 6.95 / 7.59 | 0.40 |
| Canyon | 120 (screen) | all off | 2 | 118.5 | 9.1 / 16.6 | 6.60 / 7.82 | 0.65 |
| Canyon | 120 (screen) | all six on | 2 | 117.5 | 9.2 / 16.7 | 6.71 / 7.36 | 0.44 |
| Padang | 60 (High) | all off | 1 | 60.1 | 17.6 / 25.1 | 6.54 / 9.38 | 1.00 |
| Padang | 60 (High) | all six on | 1 | 60.0 | 17.2 / 17.6 | 8.97 / 10.24 | 0.97 |
| Padang | 60 (High) | all off | 2 | 60.0 | 17.5 / 17.7 | 5.99 / 9.68 | 1.00 |
| Padang | 60 (High) | all six on | 2 | 60.0 | 20.7 / 25.1 | 8.98 / 10.60 | 1.00 |
| Padang | 120 (screen) | all off | 1 | 118.1 | 9.2 / 16.7 | 6.90 / 10.28 | 0.66 |
| Padang | 120 (screen) | all six on | 1 | 89.1 | 16.7 / 17.2 | 9.63 / 10.48 | 0.30 |
| Padang | 120 (screen) | all off | 2 | 120.3 | 9.2 / 9.3 | 5.87 / 8.80 | 1.00 |
| Padang | 120 (screen) | all six on | 2 | 98.2 | 16.7 / 17.2 | 8.44 / 9.75 | 0.33 |

- **Frame pacing:** one Canyon run with all six on (table A) shows a p95 frame of 24.9 ms while the mean stays at 60
  fps. That is uneven pacing in that run; it was not repeated. [M]
- **Per switch:** against the mean of the two "all off" runs (7.51 ms), the six single-switch costs at Padang add up
  to about +2.6 ms, less than the +4.4 ms of all six together (table A). [M] Part of the gap may come from switches
  that work on the same pixels together, and part from noise. [I]

## Not done

- No run on an idle machine.
- No Beach, Point or Wave Pool, and no Medium or Ultra preset.
- No camera motion: the rider sat idle in the lineup.
- No 120 Hz rows in the full-size window.
- On ANGLE Metal, a GPU timer also counts other work that overlaps it on the GPU.

# Every preset at the Canyon (rule 16)

*Claude (coordinator, wave track), about 17:35 UTC, 2026-12-09. Rule 16, his words: "I think for now the usable beach
is Canyon so any test should run on that, all settings should be 60 fps for the m4. That is the goal, maybe 60 on lower
setting for the m1". Tags: [M] measured, [I] inferred.*

## For Vicente

- **Every setting holds 60 fps on the Canyon ride on this M4 Pro:** Low, Medium, High and Ultra, with the six look
  switches off and with all six on. [M]
- **The waves keep real time** (sea speed 1.00) in every run but one. The exception is an Ultra run beside the surfer
  track's tests, at 0.96. [M]
- **The busiest ride frames are Ultra's:** GPU 11.7 ms at the 95th percentile, against the 16.7 ms a frame has.
  The Wave Lab peaks at 12.0 ms. The pause menu draws about 2 frames a second, and each takes up to 29 ms. [M]
- **The six switches cost:** nothing at Low and Medium, where they do not draw; about +0.4 ms at High; about +1 ms at
  Ultra. [M]
- **The window was 1492 × 816,** about 82 % of the full screen's pixels (1512 × 982). In full screen, Ultra's busiest
  frames would need about 12–14 ms, still under 16.7. [I: scaled by the pixel count]
- **The M1 cannot be measured on this machine.**
  - The last M1 record for the Canyon (`docs/research/canyon-perf-2026-10-29/`) found the limit in the sea's step, not
    the drawing. At Medium, the sea ran at 0.89–0.90 of real time before that round's fixes. It estimated about 1.07
    after them. [M: that record]
  - The Canyon has changed since, so the M1 needs a new run.

## Method

- **Build:** the same production build of `7b2b0550` as above, served by `vite preview`.
- **Survey:** `scripts/browser/fps-survey.mjs` in preset mode:
  `--presets=low,medium,high,ultra --spots=Canyon --swell=Big --rideSeconds=15 --width=1512 --height=982`.
  - macOS gave the window 1492 × 816 CSS px.
  - The address was `?canyonWaves=true&barBreak=vb`, and the same with the six switches on.
- **Each preset's pixel ratio:** Low 0.75, Medium 1, High 1.75 and Ultra 2.1875 (1.75 × 1.25), from
  `resolveGraphics`. [M]
- **Order:** off r1, on r1, off r2, on r2.
  - The surfer track's full stability report (four headless Node processes, CPU only) ran beside run 1.
  - It ended at 17:16:03 UTC, about three minutes into "on r1".
  - Run 2 had none of its processes.
- **Each preset also measured** the menus and the Wave Lab (table B).
- **The raw files** are `runs/presets-*.json`.

## Results [M]

**A. The Canyon ride** (Big, `vb`; the rider idles in the lineup):

| Preset | Canvas (device px) | Switches | Run | Beside | FPS | Frame time p95 / p99 (ms) | GPU ms, median / p95 | Sea speed |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| Low | 1119 × 612 | off | 1 | beside the surfer track's report (load 7.8) | 60.0 | 17.6 / 19.9 | 3.26 / 5.48 | 1.00 |
| Low | 1119 × 612 | all six on | 1 | beside it for its first ~3 min, then without (load 8.2 at its start) | 60.0 | 17.6 / 17.7 | 3.88 / 5.50 | 1.00 |
| Low | 1119 × 613 | off | 2 | without it (load 4.6) | 60.0 | 16.8 / 17.6 | 4.44 / 5.15 | 1.00 |
| Low | 1119 × 613 | all six on | 2 | without it (load 4.4) | 60.0 | 17.5 / 17.7 | 4.29 / 5.15 | 1.00 |
| Medium | 1492 × 816 | off | 1 | beside the surfer track's report (load 7.8) | 60.0 | 17.6 / 17.7 | 4.84 / 7.38 | 1.00 |
| Medium | 1492 × 816 | all six on | 1 | beside it for its first ~3 min, then without (load 8.2 at its start) | 60.0 | 17.5 / 23.3 | 5.37 / 8.67 | 1.00 |
| Medium | 1492 × 818 | off | 2 | without it (load 4.6) | 60.0 | 17.6 / 17.7 | 5.21 / 5.75 | 1.00 |
| Medium | 1492 × 818 | all six on | 2 | without it (load 4.4) | 60.0 | 17.6 / 17.7 | 5.18 / 7.03 | 1.00 |
| High | 2611 × 1428 | off | 1 | beside the surfer track's report (load 7.8) | 60.0 | 17.6 / 17.6 | 6.60 / 7.39 | 1.00 |
| High | 2611 × 1428 | all six on | 1 | beside it for its first ~3 min, then without (load 8.2 at its start) | 60.0 | 17.4 / 17.6 | 7.05 / 7.98 | 1.00 |
| High | 2611 × 1431 | off | 2 | without it (load 4.6) | 60.0 | 17.2 / 17.6 | 6.70 / 10.09 | 1.00 |
| High | 2611 × 1431 | all six on | 2 | without it (load 4.4) | 60.0 | 17.5 / 21.1 | 7.12 / 8.73 | 1.00 |
| Ultra | 3263 × 1785 | off | 1 | beside the surfer track's report (load 7.8) | 60.0 | 17.5 / 23.3 | 9.20 / 11.74 | 0.96 |
| Ultra | 3263 × 1785 | all six on | 1 | beside it for its first ~3 min, then without (load 8.2 at its start) | 60.0 | 17.4 / 17.6 | 10.06 / 10.71 | 1.00 |
| Ultra | 3263 × 1789 | off | 2 | without it (load 4.6) | 60.0 | 17.5 / 17.6 | 8.59 / 9.20 | 1.00 |
| Ultra | 3263 × 1789 | all six on | 2 | without it (load 4.4) | 60.0 | 17.3 / 17.6 | 9.72 / 10.57 | 1.00 |

**B. The menus and the Wave Lab** (FPS in the four runs, in the order above):

| Preset | Screen | FPS in the four runs | GPU ms p95, highest of the four |
| --- | --- | --- | ---: |
| Low | Title menu | 0.0 / 0.0 / 0.0 / 0.0 | n/a |
| Low | Settings | 0.0 / 0.0 / 0.0 / 0.0 | n/a |
| Low | Logbook | 0.0 / 0.0 / 0.0 / 0.0 | n/a |
| Low | Surf (pick a break) | 121.3 / 120.4 / 120.1 / 120.0 | n/a |
| Low | Wave Lab | 60.0 / 60.1 / 60.1 / 59.9 | 7.95 |
| Low | Pause menu | 2.0 / 1.8 / 1.8 / 1.8 | 10.56 |
| Medium | Title menu | 60.1 / 59.9 / 60.0 / 59.9 | 10.00 |
| Medium | Settings | 60.0 / 60.0 / 59.9 / 60.0 | 8.62 |
| Medium | Logbook | 60.0 / 59.9 / 60.0 / 60.1 | 10.71 |
| Medium | Surf (pick a break) | 120.1 / 120.2 / 120.0 / 120.0 | 10.59 |
| Medium | Wave Lab | 60.0 / 60.1 / 59.9 / 60.0 | 10.45 |
| Medium | Pause menu | 2.0 / 2.0 / 1.8 / 2.0 | 16.84 |
| High | Title menu | 59.9 / 60.0 / 60.0 / 60.0 | 10.06 |
| High | Settings | 60.1 / 60.0 / 59.9 / 60.0 | 13.16 |
| High | Logbook | 60.1 / 59.9 / 60.1 / 59.9 | 13.35 |
| High | Surf (pick a break) | 120.1 / 120.0 / 120.9 / 120.0 | 11.85 |
| High | Wave Lab | 60.0 / 60.0 / 59.9 / 60.1 | 9.29 |
| High | Pause menu | 1.8 / 1.8 / 1.8 / 1.8 | 23.84 |
| Ultra | Title menu | 60.1 / 60.1 / 59.9 / 60.1 | 8.80 |
| Ultra | Settings | 60.1 / 59.9 / 60.0 / 60.0 | 9.46 |
| Ultra | Logbook | 59.9 / 60.1 / 60.0 / 60.0 | 12.91 |
| Ultra | Surf (pick a break) | 120.0 / 120.0 / 120.0 / 120.0 | 13.21 |
| Ultra | Wave Lab | 60.1 / 60.0 / 60.0 / 59.9 | 12.00 |
| Ultra | Pause menu | 1.8 / 2.0 / 1.8 / 2.0 | 29.31 |

- **The survey's "1 % low" is left out.** It reads about 107 in every row, so it counts the page's 120 Hz callbacks,
  not the drawn frames. [I]
- **At Low, the still menus draw no frames** while nothing moves. The Surf screen draws at about 120 and the pause menu
  at about 2. These are the menus' own pacing, not misses. [I]
- **A few rows show a p99 frame of 21–25 ms.** That is about one late frame in a hundred on the 120 Hz grid, not a drop
  below 60 on average. [M for the numbers; I for the reading]

## Not done, or not verified

- No full-screen run: macOS clamps the survey's window. The full-screen figure above is scaled, not measured.
- No M1 run.
- No surfing: the rider idles in the lineup, and the riding camera may cost more.
