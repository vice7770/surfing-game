# Surf School check

From the repository root, bundle once after each source change.

```sh
nice -n 8 node node_modules/rolldown/bin/cli.mjs scripts/school-check.ts -o dist/scripts/school-check.mjs --format esm --platform node
nice -n 8 node dist/scripts/school-check.mjs --json=dist/school.json
nice -n 8 node dist/scripts/school-check.mjs --lesson=lean --tries=40 --jobs=2
```

Each attempt restores the recorded CPU sea with the page switches and default settings. After the placement step, one frame per 1/60 s of sea time goes to the lesson's own goal through `LessonFlow`. The check ends at the pass or miss. It uses the default keyboard through `Controls`, with the steering sign for the unswung lesson view. Timing and the view are assumptions. There is no browser, frame batching or camera movement.

The idle pupil presses nothing when standing. In Pop-up they use the cue. In Catch they paddle then pop up on cue. In Duck-dive they paddle and dive at the whitewater warning (0.75 s to contact or less). The plain pupil starts at 0.4 s. The seeded pupils alternate first lean, begin at 0.2–1.2 s, hold for 0.2–1.5 s and pause for 0.08–0.5 s. A cue can interrupt a paddle. The JSON includes every key change in steps from placement. Add `--detail` for frame measurements.

## Recorded starts · 2026-12-28

Times are seconds standing up to the verdict. Passes, median, 9/10, endings and best goal progress cover the seeded pupils only. The 9/10 column gives the time at least nine in ten reached. Six seeded pupils per lesson kept the check near ten minutes here. With six, 9/10 is the minimum. The JSON also includes the 90th percentile. A 99% hold can still lack the required speed or distance change.

| Lesson | Pass | Idle | Plain | Median s | 9/10 s | Ends | Best |
|---|---|---|---|---|---|---|---|
| lean | 3/6 | balance 2.42 | passed 1.77 | 2.23 | 1.75 | balance 3, passed 3 | 100% |
| trim | 0/6 | balance 2.42 | balance 2.28 | 2.41 | 2.33 | balance 6 | 0% |
| crouch | 0/6 | balance 2.42 | balance 3.53 | 3.45 | 3.42 | balance 6 | 66.7% |
| bottomTurn | 0/6 | balance 2.42 | balance 2.68 | 3.21 | 2.70 | balance 6 | 99% |
| topTurn | 0/6 | balance 2.42 | balance 2.37 | 2.31 | 1.98 | balance 6 | 0% |
| hand | 0/6 | balance 2.42 | balance 2.47 | 2.47 | 2.40 | balance 6 | 99% |
| pocket | 0/6 | balance 2.42 | balance 2.37 | 2.40 | 2.28 | balance 6 | 3% |
| popUp | 0/6 | balance 1.55 | balance 1.55 | 1.55 | 1.55 | balance 6 | 77.5% |
| catch | 0/6 | balance 1.47 | balance 1.30 | 0.96 | 0.73 | balance 6 | 65% |
| duckDive | 4/6 | pushed 0.00 | pushed 0.00 | 0.00 | 0.00 | passed 4, pushed 2 | 100% |

Idle on the recorded pocket starts at 2.5% of face height. They slow from 8.92 to 5.40 m/s and lose balance sideways after 2.42 s. The trace shows face fraction, curl distance in metres, ground speed in m/s, roll and pitch in degrees (positive toward the left rail and nose up), and reserve from 0 to 1. The last sample includes the fall.

The Hand goal measures closing distance in the direction the wave travels. The trace and start search use distance along the crest. Duck-dive can pass without a dive. Its goal checks whether they stayed aboard and how far the water pushed them.

## Comparing starts

```sh
nice -n 8 node dist/scripts/school-check.mjs --search --json=dist/starts.json
nice -n 8 node dist/scripts/school-check.mjs --start=dist/starts.json --rank=1 --tries=24 --detail --json=dist/rank1.json
```

Ranks 1–3 replay the seven standing lessons. The search in `scripts/school-starts.ts` starts with positions 0/5/10 m along the crest from the curl, heights 0.30/0.55/0.80, angles 0/25/50° shoreward from the local crest and speeds 6/8/10 m/s relative to the flow. It tests all 81 combinations at the original time and 18 per half-second offset up to ±1.5 s. If none lasts six seconds on the wave, it tests 80 more placements near the best on that size. The curl is located from the right arm. At the placed board the gauge can read a different distance. Earlier Medium starts advance from Caught without the original paddler. Small uses a fresh two-period spin-up. No game asset is written.

Rank is by uninterrupted seconds from placement on a valid face at 25–85%, at least 5 m/s over ground and within 10 m of the curl. A first breach stops that clock. Standing continues to the fall or 12 s. Qualification needs six uninterrupted seconds and nine of twelve neighbours standing for five seconds. Eight change a single coordinate by ±0.5 m, ±0.08 height, ±4° or ±0.4 m/s. Four vary all four together.

On 2026-12-28 none of 538 placements qualified. The best uninterrupted ride was 1.07 s on Small. One Medium placement stood 6.25 s but lost the curl after 0.10 s. None of the 36 neighbours of the three closest starts stood five seconds.
