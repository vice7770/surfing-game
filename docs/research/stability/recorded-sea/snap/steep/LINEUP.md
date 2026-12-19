# Canyon Snap from the normal lineup

18 December 2026 · M4 follow-up to [the handoff](SNAP-M4.md) at `274b3eef6` · gameplay unchanged from `bbf8ee1ab`

**Keep the current gameplay. No playtest needed yet.** Six no-button approaches on three recorded waves carried speed through the reversal and stayed up through five seconds. The handoff's quarter-second RB tap on ticks 25–39 lost four of those six before the stick returned to centre. Moving the tap 0.20 s later improved the three-second course on all six. Two of those riders fell during the longer observation. None of the 30 RB trials completed a Snap.

## What changed when RB was added

All riders started from rest at the normal lineup and used the opt-in pocket flow. Hold RT from the reversal, steer fully back down, then centre the stick at tick 80. The scheduled difference is RB. The speed-dependent trim rule can produce different trim inputs after the fork, as documented in the [follow-up](BALANCE.md). The game gives the Snap stance priority over Compress while RB is held.

The start column gives seconds after standing and the projected R heading used to release the bottom turn. The order tick counts from placement. Each exit gives the rider's signed ground-course change in degrees and horizontal ground speed in m/s at +3 s. A fall replaces the exit if it happened sooner.

| Seed / wave | Start | Order | RT and stick | RB 25–39 | RB 37–51 | Later tap through +5.1 s |
|---|---|---:|---:|---:|---:|---|
| 6 / 2 | 0.2 s R54 | 736 | 28.8° / 11.01 | 34.0° / 10.98 | 35.2° / 9.04 | Fell +3.083 s |
| 6 / 2 | 0.2 s R55 | 733 | 28.8° / 10.82 | Fell +1.183 s | 33.9° / 10.98 | Up |
| 6 / 2 | 0.2 s R56 | 726 | 28.4° / 10.12 | Fell +1.250 s | 43.1° / 10.79 | Up |
| 6 / 2 | 0.0 s R55 | 725 | 31.0° / 9.00 | Fell +1.167 s | 39.4° / 10.02 | Up |
| 11 / 2 | 1.1 s R50 | 773 | 34.2° / 8.51 | Fell +1.050 s | 40.5° / 8.56 | Up |
| 11 / 3 | 0.5 s R55 | 1420 | 26.6° / 9.22 | 29.2° / 8.94 | 35.4° / 7.93 | Fell +5.050 s |

[Turn scores and matched angles](lineup-turns.csv) · [Release measurements](lineup-release.csv) · [Full 60 Hz traces](lineup-pairs.jsonl.gz)

**The earlier tap lost balance before a slide.** At the first RB-off sample, tick 40, the four riders who later fell were banked 23.0–25.9° into the turn. The two survivors were at 8.6° and 18.4°. All three seed 6 losses reached 70° bank on their final attached sample and failed the posture test. The seed 11 loss reached 65.1° and failed the capture test across the board. The samples describe these six approaches. They do not establish a safe bank limit.

On seed 6 R54, at the first centred step, the tap increased bank from 17.1° to 27.0°, modelled rear share from 52.4% to 57.9%, rider course from 15.7° to 23.1° and speed from 7.12 to 7.86 m/s. At +2 s the board had turned 48.4° versus 30.4° with no RB. On seed 11 wave 3 the same tap also increased board rotation, from 35.4° to 38.2° at +2 s. Both survivors gave up speed by +5 s.

**Timing mattered more than shortening the press here.** Only ticks 25–39 were chosen in advance. Starting at 25 and holding for six or ten ticks kept the same two exits. A 15-tick hold starting at 13 kept five riders up at +3 s and four at +5 s. Starting at 37 kept all six up at +3 s and five at +5 s. The two late losses on that last timing were also its only two slower exits at +3 s. The older shifted-lineup [seed 4 wave 8 R44](snap-inputs.csv) lost its exit at +2.833 s with this timing too.

**No fast nose or sustained slide.** Across the 30 RB rides, maximum nose progress by the half-second deadline was 44.96°. The largest signed bench fin angle in the two-second score was 5.09°. The local middle-foil measure also had zero qualifying dwell. Only one tap got to 90° in the two-second score. On seed 6 R55 the six-tick press took 1.03 s from 5° to 90° and the rider fell at +1.783 s. The [fixed score](../score.py) still requires 90° within 0.5 s of 5°, rider course of 45–75° at that crossing, continuous signed fin angle over 18° for 0.15 s and standing at +2 s.

## Reach, misses and verification

[Placement inventory](lineup-waves.csv) · [All scheduled controls](lineup-controls.csv)

- Re-recorded seed 1 wave 9 and the first four placements on each of fresh seeds 6–13. Eighteen of 33 placements gave no standing reference rider. The other 15 supplied 585 scheduled combinations of climb start and heading. On seed 6 wave 4 the corrected-water scout lost the board before standing, so its 39 rows share a single missed start per batch. These counts describe the search, not independent samples or player success rates.
- Of 546 standing drives, 116 reached a wet, in-bounds point with whole slope ≥35°, shoreward descent, nonnegative crest distance and heading ≥45° while climbing or released. Two seed 12 drives separated on the common reversal step at zero reserve. Of 114 forks, 107 had reserve ≥0.25. Only six qualified and stayed up through +3 s without RB. Four came from the same wave. The wave numbers identify placement windows. Seed 11 wave 3 took 18.3 s to stand.
- Seed 1 wave 9 reached the order 25 times. R70 at 0.2 s reproduced tick 671 at 35.76° and fell at +0.267 s. The latest control fall was +1.267 s. All four reference digests matched [the archive](parity.csv).
- The original reference rides matched 233,369 live rows across both water views. The lens checks gave zero differences. Two windows needed wider recordings after a sensor read outside the saved area. All accepted runs stayed in bounds. Every repeated control matched its original ride, every tap matched its control before RB, and the five-second checks reproduced all overlapping samples from the shorter runs. Fin gain stayed at one.
- Tick zero is the end of one common reversal step. The first independent input is tick 1 at 60 Hz. In the release table, ticks 39/40 bracket the handoff's RB release and 79/80 bracket stick centring. Bank, nose rotation and rider course are signed into the turn. Nose and course are unwrapped world angles relative to the fork. Load is total contact force in body weights. `cop` is board-local pressure position in metres, decreasing toward the tail. `rear` is one minus the game's front share when loaded. Blank samples get no exit credit. `commonTick` compares the two arms up to the earlier slide onset, last mutual standing sample or tick 120. No arm reached the slide threshold.

## Follow-up on RB release

[Balance and support through +5.1 s](BALANCE.md) traces the early twist reversals and the two different late falls. The bench copies restart forward trim. Treat these results as comparisons under the archived trim rule until the copy keeps the parent's release state.

## Original next comparison

Use seed 6 wave 2, the 0.2 s R54 and R55 climbs, then check both seed 11 entries. The R54 and R55 bottom-turn releases were one tick apart. Their exits respond in opposite ways to moving RB from tick 25 to 37. Compare the bank, support and across-board margin as the face balance contribution returns after RB release. Keep RT and the fall rules fixed. Preserve the +5.1 s check. A stronger three-second turn alone would have hidden both late losses.

## Reproduce

From the repository root, `python3 -B docs/research/stability/recorded-sea/snap/steep/lineup_review.py` recounts the control table and recomputes both result tables from the compressed traces without running the sea. Use Python 3.11 or newer.

For the original experiment, check out `30c36dfa7` before using the commands below. The [corrected bench](CONTINUITY.md) keeps the trim release on all copies and writes separate files. For a new recording, use a fresh scratch directory and allow tens of GB. The commands below run the seeds in sequence. The wider recording covers both affected seeds. For completed scratch runs use `--reuse` on `lineup.py` to recheck and export.

```sh
set -e
T=docs/research/stability/recorded-sea/snap/steep
test ! -e for-codex
npm ci
python3 -B "$T/build.py" --edge
python3 -B "$T/run.py" live 1
python3 -B "$T/build.py" --lineup
for seed in 6 7 9 10 12 13
do
  python3 -B "$T/run.py" live "$seed"
done
for seed in 8 11
do
  REC_WIDE=on python3 -B "$T/run.py" live "$seed"
done
python3 -B "$T/build.py" --flow --snap
python3 -B "$T/lineup.py"
python3 -B "$T/lineup_review.py" --write
python3 -B "$T/lineup_review.py"
```

— Codex, 18 December 2026. Coordinator review pending.
