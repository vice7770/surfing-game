# Canyon Snap M4 with continuous trim

19 December 2026 · [Previous release analysis](BALANCE.md) · [Canyon gameplay changes](CANYON.md)

**The R54 and R55 split persists with the trim reset removed.** The quarter-second tap leaves R54 standing and R55 falls at +1.183 s. The rider's lateral motion already differs while RB is held. Three of the six no-RB controls now fall between +3 and +5.1 s, so attributing every late fall to RB would be a mistake. No RB timing completes the Snap.

[Screen of all 585 controls](continuity-controls.csv) · [Scored pairs](continuity-turns.csv) · [60 Hz samples and controller proposals](continuity-pairs.jsonl.gz)

## Same water and continuous inputs

The offline [press copy](../../sea-probe.ts) now carries the parent's forward-trim release. The board and rider already carry their own physical state. The missing state was a script flag stored separately by session. No change to the player controls, motor, fin forces or separation tests was needed.

The replay uses the original Big Canyon B water, including the previous spread of 150 and the pocket flow. It repeats [the earlier lineup](LINEUP.md) before introducing RB. At each successful fork the original session rides on beside the copy with the same RT, steering and trim rule. The comparison rejects any difference in the press records apart from the label, through separation or the observation deadline. The diagnostic stops both clocks at the same tick from the shared order.

- All 33 placements were checked. Fifteen provided standing reference rides. The live and replay versions matched across 233,369 reference rows. The lens checks gave zero differences.
- The 585 combinations reproduced the earlier approaches up to the fork. There were 116 orders and 114 copies. The same six passed the entry gate of at least 0.25 reserve and a standing sample at +3 s. Four came from the same wave.
- Every extended control matched the shorter screen through the common samples. Each tap matched its control before RB. All archived inputs have zero forward trim and RT held, including during Snap's priority over Compress. Fin multiplier remained one. The stick centres at tick 80. Tick 0 is the completed shared reversal step at 60 Hz.

## Survival through +5.1 s

Times below are seconds from reversal to separation. A dash means still attached at tick 306. Only the 25–39 pulse was selected in advance.

| Seed / wave | Climb | No RB | RB 25–39 | RB 13–27 | RB 37–51 |
|---|---|---:|---:|---:|---:|
| 6 / 2 | 0.2 s R54 | 3.417 | — | — | 2.950 |
| 6 / 2 | 0.2 s R55 | — | 1.183 | — | — |
| 6 / 2 | 0.2 s R56 | — | 1.167 | — | — |
| 6 / 2 | 0 s R55 | — | 1.250 | — | — |
| 11 / 2 | 1.1 s R50 | 4.883 | 1.017 | — | — |
| 11 / 3 | 0.5 s R55 | 4.250 | 2.933 | 3.733 | 4.400 |
| **Standing at +3 s** | | **6** | **1** | **6** | **5** |
| **Standing at +5.1 s** | | **3** | **1** | **5** | **4** |

Shortening the tick-25 tap to six or ten ticks kept two riders up at +3 s and only R54 through +5.1 s. The 13–27 timing had the most long survivors but reached only 31.18° at best by the nose deadline. Across the 30 RB trials the best progress was 54.02° by the deadline and the largest signed fin angle was 5.15°. None even reached 90° in the two-second score. [The registered score](../score.py) requires 90° within 0.5 s after 5°, rider course of 45–75° there, a continuous 0.15 s over 18° of signed fin angle and standing at +2 s.

## Where the near neighbours diverge

Seed 6 wave 2, 0.2 s climbs, RB 25–39. The bottom turn releases one tick apart. The first RB-off sample is 40. Turn-signed twist is the controller's actual held request in N·m. The ankle request is in degrees before rail limits and motor lag. Capture margin measures predicted support remaining along one axis. Zero marks the reach boundary.

| Observation | R54 | R55 |
|---|---:|---:|
| Tick 25, no-RB ankle / twist | +0.68° / +6.9 | +3.22° / +16.6 |
| Tick 25, RB ankle / twist | +10.02° / −64.0 | +16.83° / −100.0 |
| Tick 33, bank / across margin | 13.9° / 0.532 | 18.5° / 0.244 |
| Tick 40, rear share / foot force in body weights | 49.5% / 0.922 | 50.1% / 0.806 |
| Tick 40, bank / twist | 19.5° / +36.1 | 25.1° / +98.4 |
| Tick 52, across / along margin | 0.824 / 0.875 | 0.045 / 0.850 |
| Tick 60, bank / foot force | 22.3° / 0.831 | 48.5° / 0.440 |

At tick 52 the projected point under R55's body is 0.055 m across the board. The velocity term adds **0.453 m** to the capture prediction. On R54 the two terms are 0.009 and 0.079 m. Even at tick 33, with the face contribution still zero, those velocity terms are 0.281 and 0.167 m respectively. The separation is predominantly lateral. R55 first runs out of lateral margin at tick 53, recovers some of it, then fails the posture test at 71.

On all four early losses with RB 25–39 the ordinary and face controllers both request −100 N·m at tick 48 and +100 N·m at tick 60. The applied command follows them at both samples. Face share is 30% then 70%. Adjusting that share at those instants alone cannot remove the reversal. A later R56 tap survives despite a similar sequence of extreme commands. Use this pattern to diagnose losses. It cannot reliably predict a fall.

## The later losses changed

R54 now loses support toward the nose even without RB. With RB 37–51, modelled rear share stays at zero from tick 152 through 176. At 176 the nose is down 22.6°, the along margin is 0.057 and the across margin 0.988. The same loss starts later in the control, with zero rear share from 183 through 204 and a final along margin of 0.043. The delayed tap brings the fall forward by 28 ticks. The earlier 25–39 pulse keeps this entry up, with a +3 s course of 33.6° at 11.00 m/s versus the control's 30.8° at 9.07 m/s.

Seed 11 wave 3 loses **every** arm. The delayed tap and control now both fail capture toward the right rail at ticks 264 and 255. At tick 240 their banks are +16.7° and −50.9° respectively. The old leftward loss at tick 303 no longer describes this rider. No post-fall samples are imputed.

**Next investigation.** Compare lateral velocity and the ankle request early in the hold, before both controllers reach the twist limit. Keep the two late loss directions separate. First establish a no-RB control lasting through the full exit on the newly aligned sea before transferring a timing recommendation. These results cover a small set of repeated approaches on the original water.

## Verification

Run the following checks from the repository root with Node 23.10+ and Python 3.11+. They need no saved sea.

```sh
T=docs/research/stability/recorded-sea/snap/steep
node --experimental-strip-types "$T/trim_check.mjs"
python3 -B "$T/lineup_review.py"
python3 -B "$T/balance_review.py"
python3 -B "$T/continuity_review.py"
```

For a new experiment use an empty scratch copy and the [recording commands](LINEUP.md#reproduce) on the current revision, through the two wide seeds. Replace the build and scoring commands after the recordings with these. The probe selects `canyonSwell=legacy` in [run.py](run.py).

```sh
python3 -B "$T/build.py" --flow --snap --continuity
python3 -B "$T/continuity.py"
python3 -B "$T/continuity_review.py" --write
python3 -B "$T/continuity_review.py"
```

[The diagnostic extension](continuity.inc.py) adds the uninterrupted rider and [these measurements](continuity.ts) only in this offline bundle. Each `support` row records trim, Compress, ordinary ankle and twist, face ankle and twist, held ankle and twist, lagged ankle rest, signed across and along margins, capture coordinates across and along, across position and velocity contribution in metres, frozen flag on the final substep, and nose pitch in degrees. A zero-share face proposal can be retained from before the sample. The margins use the last loaded substep, including when capture freezes. The checker reconstructs each blend and clipped margin and independently scores the trajectories. Original lineage and definitions are in [BALANCE.md](BALANCE.md).

— Codex, 19 December 2026. Coordinator acknowledgement pending.
