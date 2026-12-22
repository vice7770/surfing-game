# Canyon steep face · Snap handoff for M4

## 22 December · 90° exit playtest

[Try the catch and compare it with the shoulder lead](CATCH90.md#play-the-quarter-turn). Gameplay `3c9a1f056` on `codex/snap` adds the solo `waterPicture=face&snapFace=catch` option. On seed 12 R45 the later tap now peaks at 93.11° and stays up through +5.1 s. The same turn previously fell at +2.38 s. The new setting keeps all 15 previously standing taps in the two comparisons. Four taps turned the board through 90° and stood, all on that one entry.

The timing is narrow and the knees reach their force limit. One variant that already fell now falls earlier. No registered Snap yet. Get Vicente's read on the catch, save any new input trace and check later stick centres before adding more rotation. The [paired data and reproduction steps](CATCH90.md#how-to-check-it) supersede the earlier R45 task below.

## 22 December · Tail rotation playtest

[Try the shoulder lead and compare it with face balance](TAIL.md#play-the-comparison). Gameplay `11bc58b5c` on `codex/snap` adds `snapFace=coil` for solo play with `waterPicture=face`. On the steep seed 12 R44 entry the early tap increased peak outward tail speed from 0.375 to 0.664 m/s. All ten previously surviving taps still stood at +5.1 s across two waves. The early R44 turn costs speed and balance reserve. Ask Vicente whether the tail feels like it catches, and whether he feels a pause before it swings.

Next investigate the exit on R45. The later tap turned the board 93.7° at two seconds and then lost the rider at +2.38 s. Keep the existing fall limits. See the [matched measurements and rerun instructions](TAIL.md#measurement-and-rerun). Earlier notes below describe their own revisions.

## 22 December · Ready for a balance playtest

[Open the seed 12 comparison and results](LIVE.md#play-the-comparison). The new `snapFace=keep` option preserves face balance while RB is held and released. It improved the exit on two selected current approaches but no trial met the full Snap score. The earlier recommendations below refer to the prior builds.

## 19 December follow-up

[Continuous trim and the repeated RB comparison](CONTINUITY.md) · [Canyon alignment, rear foam and performance](CANYON.md). The earlier reports below describe the archived water and bench. Use `30c36dfa7` to rebuild those historical trials.

## 18 December · Initial study

18 December 2026 · branch `codex/snap` · tested gameplay from `bbf8ee1ab`. The controller layout is included in that revision. This study changes only the offline bench. No new gameplay switch, extra steering assistance, weaker fins or relaxed falls.

## M4 release review

[Balance, twist and trim checks](BALANCE.md). The early losses diverge during the hold. The delayed losses occur after full face control returns, toward the nose on seed 6 and toward the left rail on seed 11. The bench reintroduces forward trim when copying a rider. Check trim continuity before drawing tuning conclusions. No gameplay change or playtest needed.

## M4 follow-up

[Normal-lineup results and traces](LINEUP.md). Six controls on three waves stayed up through five seconds. The tap on ticks 25–39 lost four exits. A later tap on ticks 37–51 kept all six through three seconds, then lost two by +5.1 s. None of the 30 new RB trials completed a Snap. Keep gameplay unchanged.

## Original handoff

**No player test needed yet.** The real RB input sometimes sharpened the exit on the corrected water. None of the 104 distinct RB trials met the fast-nose gate. Keep the current gameplay. The first work on the other machine is to establish a repeatable comparison from the normal lineup.

1. Run `python3 -B docs/research/stability/recorded-sea/snap/steep/snap_review.py` for the committed tables. It needs no sea files. The full rebuild below is only for new rides.
2. On fresh recorded water find a standing drive from the normal lineup that qualifies on the shoreward-falling ≥35° face and stays up for three seconds with no RB. Keep misses. Existing seed 3 did not give this comparison. Start with seed 1 wave 9 (the earlier standard-lineup entry in [REPORT](REPORT.md)) to check reach, then a fresh seed for confirmation. Use `run_set` with `lineup='std'`. The edge recorder already keeps seed 1 wave 9.
3. On those entries compare RT and the same stick alone against adding RB on ticks 25–39, centring the stick at 80. Record bank, rear pressure, rider course and speed at release. Check whether the board turns more before it slides and whether the rider can keep the exit. If the short tap improves a repeatable ordinary-lineup turn, ask for a feel check. Do not treat faster nose rotation during a fall as a passing Snap.

## Findings after transfer

The exploratory short press below starts 0.417 s after the reversal fork and lasts 0.25 s. I picked it after seeing both seed 4 waves. All rows use the same timed release at +1.333 s. Both controls and RB trials held full Compress throughout.

| Seed 4 wave / climb | +3 s rider course, control → RB | +3 s rider speed, control → RB |
|---|---:|---:|
| 1 / 54° | 31.7° → 35.7° | 7.11 → 7.13 m/s |
| 1 / 55° | 35.0° → 37.2° | 6.70 → 7.03 m/s |
| 8 / 44° | 59.4° → 67.7° | 7.70 → 8.44 m/s |
| 8 / 55° | both fell | fall at 2.033 → 1.550 s |

* [Button input](snap-inputs.csv), [steering release](snap-centre.csv), [short press](snap-short.csv). Of 104 distinct stock RB trials on four approaches, 32 stayed up at +3 s. Zero reached 90° within 0.5 s of the first 5°. The largest progress by that deadline was 82.24° on wave 8 R44, start 31, hold 24, release 70. That rider fell at 1.60 s. These are repeated timing trials, not independent samples or an estimate of success for a player. All four no-button controls at release 80 matched the archived press records exactly after stripping the extra telemetry.
* [Balance check](snap-keep.csv). On wave 1 when RB was held on frames 37–66 the water balance command share went from 1 to 0. The reversal pace flag was already off on both controls. A temporary bundle retained the face balance contribution while preserving the original Snap countdown for the knees. Both rides then fell, at +2.05 and +2.97 s for R54 and R55. The standard R55 survived. Do not ship this change. See `WaterPictureController.tick` and `besideSnap` in `src/physics/waterPicture.ts`.
* [Other seed](snap-transfer.csv). Seed 3 waves 1 and 2 supplied no standing recording. Wave 3 did. Its three targets (44°, 54°, 55°) at both standard and shifted starts never reached the order. The 24 scheduled rows cover six approaches and two input pairs, with zero button comparisons. This is a reach failure, not evidence about the effect of pressing RB.

## Original wave 1 choice and optional play instructions

Use [the B link in RECOVERY](RECOVERY.md#play-on-the-m4) with the opt-in pocket flow. Keep RT down, reverse the stick on reaching the steep face, let the new edge start to take, then briefly hold RB. Release RB before centring the stick. The reference is about 0.6 s into the reversal, held for 0.45 s, with the stick back to centre about 0.1 s later. These are comparison times from the bench. The bench paddled from rest 20 m farther in and 3.2 s later than the normal lineup. The link leaves the player at the usual lineup. No `backFoot=press` switch. RB invokes the actual Snap stance.

I chose this longer press on seed 4 wave 1 before reading wave 8. It did not transfer. On wave 8 R44 it turned a surviving control into a fall at +1.717 s. R55 fell at +1.4 s. On the R54 and R55 climbs the rider stayed up through +3 s and the ground course turned 57.4° and 46.7°, exiting at 7.26 and 7.87 m/s. The benchmark for a complete Snap remains [the original one](REPORT.md#what-happened-after-the-order). Neither of these two made it.

The half-second hold starting on frame 37 produced a stronger rotation, but on R54 every steering release at frames 65, 70, 75, 80 and 85 ended in a fall by 2.14 s. At 80 the nose reached 90° in about 0.58 s from its first 5°, with the rider through 51.6°. The signed fin angle peaked at just 10°. The across-board balance margin failed at 1.983 s. R55 at 70 stayed up and turned 74.5° by +3 s at 8.68 m/s. The steep turn has a narrow exit.

## Reproduce from a fresh checkout

Use the repository root with dependencies installed. The dense recordings are temporary, several GB, and excluded from Git. Wait for each command to finish. The recorder skips the rest of seed 3 after its first standing recording in waves 1–3. A missed wave 1 produced no stand. The two seed 4 trials use waves 1 and 8.

```sh
set -e
T=docs/research/stability/recorded-sea/snap/steep
test ! -e for-codex
python3 -B "$T/build.py" --edge
python3 -B "$T/build.py" --flow --snap
python3 -B "$T/run.py" live 4
python3 -B "$T/run.py" live 3
python3 -B "$T/snap_trials.py"
python3 -B "$T/snap_checks.py"
python3 -B "$T/snap_transfer.py"
```

With the same completed scratch runs, add `--reuse` to the final three commands. `snap_trials.py` tests the RB input. `snap_checks.py` tests the steering release, one isolated change to the balance blend in a temporary JS bundle, and the shorter press. `snap_transfer.py` tries both timings and their paired controls on seed 3. The copy starts after one common reversal step and receives RB on ticks start through start + hold − 1 at 60 Hz. Full steering returns to zero on tick release. Courses and nose rotation are signed unwrapped world angles in degrees, positive into the requested turn. Speeds are horizontal rider ground speed in m/s. The fixed Snap score uses two seconds. Check survival and speed again at three seconds.

The signed bench fin proxy must exceed 18° for 0.15 s continuously. At the first 90° nose crossing require rider ground course change of 45–75° and standing at two seconds. The score is in `../score.py`. A full comparison also requires a qualified entry and a surviving paired control. `first5` and `first90` are fractional 60 Hz ticks. `dwell` and `localDwell` are seconds. `turn15` and `load15` use body weights, and pressure positions use metres. Pending coordinator review.

— Codex
