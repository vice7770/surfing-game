# Canyon · Getting the board through the change of edge

**Update · [The three-second follow-up is ready for a focused playtest](RECOVERY.md).**

**Earlier finding.** Keep the correction opt-in. When the order starts at 35° or steeper, the rider carries speed through the change of edge on one wave. On the second wave that cleared two seconds, both fixed-tick survivors slowed and fell almost immediately after the cutoff. The separate wave did not reproduce a successful turn ordered at 35°. Keep the top turn and Snap on hold.

| Big Canyon, stick and Compress | Current | With `flowW=pocket` |
|---|---:|---:|
| Pocket, up at +2 s on the same 12 command ticks | 0/12 | 4/12 |
| Pocket, same ticks, at or above entry speed at +2 s | 0/12 | 2/12 |
| Plain control, same ticks, up at +2 s | 11/12 | 11/12 |
| Pocket, steer 0.60 s earlier, up at +2 s | 1/11 | 8/11 |
| Pocket, steer 0.60 s earlier, at or above entry speed at +2 s | 0/11 | 4/11 |
| Independent seed 5 wave 1, ordinary release, up at +2 s | 0/5 | 1/5 |
| Same independent drives, wait for ≥35°, up at +2 s | 0/5 | 0/5 |

All 12 plain press records matched the archive exactly. On the pocket, removing the bench back-foot switch gave the same 11 completed press records and the same missed stand. The updated diagnostic also reproduced all 30 original control records including the posture arms. The build passed. The focused water and configuration tests passed 204 cases. The board and rider tests had 274 passes and eight expected failures.

### Was the turn really on the steep face?

Only six of the 12 corrected drives reached the original command tick on a face of at least 35°. Five reached the order on a shallower slope, and 837 lost the board at 6.30 s from placement before standing. The change in flow also changes how the board approaches the pocket. In the fixed comparison eight rides lasted longer, three fell sooner (671, 862 and 834) and one missed. The six pairs with full 0.60 s force measurements had median signed turning force of 0.029 body weights originally and 0.021 corrected. There is no general increase in early turning force.

A second pass waited for the measured 35° crossing on the eleven search drives with the play settings. Ten reached it with reserve above 0.25, four stayed up and only the two on wave 1 gained speed. The extra automatic down-turn drive at 653 has a different trigger. It fell at 0.800 s on the fixed clock.

| Seed 4, wave and archived tick | Actual tick | Entry slope | Speed, entry → +2 s (m/s) | Course change | Mean turn, first 0.60 s (body weights) |
|---|---:|---:|---:|---:|---:|
| Wave 1, 917 | 922 | 35.18° | 5.42 → 9.43 | +41.46° | +0.181 |
| Wave 1, 926 | 931 | 35.50° | 5.45 → 8.16 | +36.21° | +0.123 |
| Wave 8, 841 | 841 | 35.70° | 6.06 → 1.92 | +49.18° | +0.120 |
| Wave 8, 869 | 868 | 35.02° | 6.29 → 4.52 | +55.61° | +0.116 |

The fixed wave 8 orders at 841 and 869 fell at +2.033 and +2.117 s. Moving the 869 order one tick earlier kept that rider up through the end of observation. The speed loss remained.

**Independent check.** On seed 5 wave 1 the three standard drives shared a balance fall 1.20 s after standing under both settings, before they diverged. The two shifted drives reached 35° and fell sooner with the correction (0.967 → 0.683 s and 1.033 → 0.700 s). With ordinary release the shifted 65° target turned at tick 800 on a 2.49° face, 38 ticks before the steep order. That rider turned 91.85° and slowed from 7.51 to 5.94 m/s in two seconds, spending 82 of 121 samples on the steep face. The original rider fell at 1.183 s. A turn that traverses steep water and one that starts there answer different questions.

### Earlier steering helps on the approach

[Exploratory timing check](flow-timing.csv). The independent result prompted a second check with all eleven planned search orders moved exactly 36 ticks earlier on both versions. All ten corrected drives that reached the order started at 3.13–10.09° and went on to encounter a slope of at least 35°. At the same earlier timing, survival improved from 1/11 to 8/11 with the correction. On the corrected water alone, the original timing gave 4/11. One missed stand remains in both corrected denominators.

Four earlier turns gained speed through two seconds. Seed 1 wave 9 tick 704 went from 6.59 to 7.71 m/s. Seed 4 wave 8 ticks 828, 869 and 834 exited at 8.19, 6.94 and 9.17 m/s, respectively. Tick 828 still fell at +2.067 s. Early steering hurt the two fast wave 1 exits. For example, 917 slowed to 1.76 m/s. There is no single 0.60 s lead to build into the controls. The strong timing dependence and the missed pop-up need resolution before a general playtest.

## What the feet run out of

The [edge diagnostic](EDGE.md) found the controller was already asking for the turn. The new probe compares the impulse the coupled board and rider require with what the feet can actually deliver, before the board moves. The support rectangle bounds where that force may act on the deck. A requested pressure point beyond the heel edge makes the solver project the impulse and let the two bodies move apart. That is an intermediate event. The rider can still recover.

Every original pocket S drive first exceeded the heel-side pressure bound (−0.130 m across the deck) during the first input frame or the next 0.60 s. Only two plain controls did. The first overshoot was 0.024–2.309 mm with a median of 0.764 mm. At those first misses the projected shear used at most 32.1% of available friction and the requested normal impulse at most 63.1% of the knee cap. Eight of the twelve first misses came by +0.20 s. No power scaling occurred in these pocket windows.

At 917, the first miss at +0.36146 s was only 0.218 mm over the edge. The across-deck impulse fell from +0.07894 requested to +0.07870 N·s delivered. At +0.42292 s only 0.044 m² of bottom remained wet. The requested +0.519 N·s became −0.010 N·s. The pressure overshoot is a useful early warning. Its first tiny loss alone cannot explain the fall.

Including hip angular impulses in a same-state moment check cleared some misses and introduced others. Brief wave 1 probes with the existing hip strategy and ankle range switches also failed to keep any of the four up for two seconds. No limit changes were carried forward.

[Constraint time by window](constraint.csv) · [First and largest miss in each window](constraint-events.csv) · [Projection in AttachedRider](../../../../../../src/physics/AttachedRider.ts#L8059-L8118)

## A single change to the felt water

[Game change](../../../../../../src/physics/PhysicalSurfWater.ts#L825-L855) at `f9ccf3058`. Add `&flowW=pocket` to the straight, held Big Canyon B setup with `canyonPocket=on` and `foamLayer=steady`. Omit `flowW` for the control. Keep `waterPicture=face`. The online override still clears the switch. No changes to the drawn face, height extrapolation, sea solver, fins, contact bounds, rider controller or fall rules.

At a fixed point the face can rise faster than the water travelling down it. The original pocket sampled that fixed-point rise as the vertical current. At the unbroken surface in the full pocket, the new sample adds `u_surface · ∇η_mapped` in m/s. The horizontal velocity and slopes are in world X and Z. On a shoreward-falling face the correction is usually negative. The height profile takes it to zero at the bed. The map's existing smoothing weight fades it out at the shoulders, and the steady foam fill removes it as the roller takes over. The transition is a blend. It does not impose exact surface closure throughout the return shoulders or transport parcels through the map. The separate `flowW=kinematic` experiment uses depth-mean current and solver slopes.

The moving-plane test uses a current of (1, 3) m/s on a face whose across-shore slope doubles from −0.2 to −0.4. The surface rises 1.16 m/s at a fixed point and the water following it has zero vertical speed. The tests also cover the pivot, substep clock, profile, bed, thin and full foam, and inactive map.

## Same board, different current

The [paired substeps](flow-pair.csv) use seed 4 wave 1 tick 917. Each history supplies its own incoming board, added mass, rider and prepared commands. Rerun the first substep of every third frame from −90 to +42 with either vertical velocity. The native copy must match the actual solve. The two samples agree exactly on height, slope, horizontal current at board position and wetted area in all 90 comparisons. Added mass and entrainment can respond to the change in relative velocity.

**A successful case.** At the start of the order frame on the original 917 history, the switch reduced upward flow at board position from 3.919 to 3.290 m/s. Wetted area stayed at 0.36345 m² and the pressure roll impulse changed from −0.02082 to −0.01432 N·m·s. Let the histories evolve independently and the corrected board has 0.348 m² wet at the start of frame +24 versus 0.102 m² originally. [Support at 917](flow-support.csv) shows 0.169 s of unmet demands through +0.60 s originally and none through the corrected recording. The same-state check isolates the immediate response. The different approaches also contribute to the eventual outcomes.

**A counterexample.** [At 671](flow-pair-671.csv) on seed 1 wave 9, the same comparison runs to frame +12. The first missed request moved from +0.06146 to +0.08750 s. The corrected board kept 0.393 m² wet at the start of frame +12 versus 0.269 m². Even so, [capture ended the corrected ride](flow-support-671.csv) at +0.25938 s under 0.649 body weights. The projected weight was already beyond the heel edge and the predicted point was 0.228 m past the edge with only 0.200 m reach. Originally a posture error of 0.252 m ended it at +0.54583 s with zero load. More wet area and fewer rejected impulses can coexist with worse recovery. The 60 Hz scores round up to the frame containing each separation.

**Next test.** Compare lateral drift and board roll before the loaded capture at 671 with the accelerating 917 ride. Keep the 837 pop-up as a separate regression check. The next candidate needs to get the board under the rider in time while preserving takeoff. There is no evidence here for a larger foot rectangle, more fin or a looser fall rule.

## Reading the rides

[All inputs and results](flow-check.csv) · [Independent wave](flow-holdout.csv) · [Original drives](starts.csv) · [Original scores](edge-check.csv)

- Each drive paddles in from rest on a recorded Big sea. Replays use the same no-reaction adapter as the [original experiment](COMMANDS.md). A replay is not a live playtest or a graphics benchmark.
- `fixed` uses the 12 archived command ticks and the bench's S input. The changed water can change the approach. `play` omits the bench's back-foot switch. `steep` uses those play settings and orders on the first wet, in-bounds, shoreward-falling face of at least 35° while climbing or released, heading at least 45° with nonnegative crest distance. The one automatic down-turn drive, 653, stays in the fixed comparison only. Repeated settings on one approach are paired checks. They do not add waves.
- `tick` identifies the archived approach. `order` is the actual pre-input tick at 60 Hz. `slope` is whole slope in degrees there. `reserve` is the pre-input balance reserve and `forkReserve` follows one reversal tick. `steepFrames` counts downslope samples at ≥35° from the fork through +2 s or separation, including frame zero. Missing orders and early falls count against the full drive count.
- Time zero is the end of the first command frame. Speed is horizontal rider speed in m/s at the fork and +2 s. Course is unwrapped rider velocity bearing in degrees over those 120 intervals or through the last attached sample. Positive is into the requested turn. `turn` averages the signed lateral foot force in body weights over frames 1–36, blank for incomplete windows. A fall after +2 s can clear the survival gate. A slow exit can still fail the climb. No back-foot or fin sweep was run and the [Snap criteria](REPORT.md#what-happened-after-the-order) are unchanged.
- `same` compares the whole press record. Fixed runs compare with the original archive. Play and steep compare with the corrected fixed drive. The independent wave compares the corrected run with its own original. In the holdout and early tables, both sides have the steep map. Only the side labelled `pocket` applies the correction. The probe now groups paddle-in scouts by water view and selects that same view when recording the first fork sample. This prevents one variant's water being logged on another's initial frame.

## Reproduce from the repository root

Use Node 22, installed dependencies, Python 3.11 or newer, an empty scratch location and about 15 GB free. The first build writes the recording and edge probe. The second writes a separate flow probe. No raw water is tracked.

```sh
set -e
T=docs/research/stability/recorded-sea/snap/steep
test ! -e for-codex
python3 -B "$T/build.py" --edge
python3 -B "$T/build.py" --flow
for seed in 4 1 5
do
  python3 -B "$T/run.py" live "$seed"
done
python3 -B "$T/edge_run.py"
python3 -B "$T/edge_reduce.py"
python3 -B "$T/contact.py"
python3 -B "$T/flow_check.py"
python3 -B "$T/flow_pair.py"
python3 -B "$T/flow_pair.py" --early
python3 -B "$T/flow_holdout.py"
python3 -B "$T/flow_timing.py"
```

The flow readers accept `--reuse` to reduce already completed runs. The contact windows end at −1/60 s, +0.20 s and +0.60 s from the fork. Times are substep ends. Impulses use incoming deck axes in N·s. X points across the deck, Y along its normal and Z along its length. Pressure locations and signed excess are in metres. In the events file `lostX` divides the impulse shortfall by substep length and rider weight. In the window file it sums the signed impulse shortfall in N·s. The knee ratio becomes zero at the model's infinite straight-leg cap. The rotor columns are an alternate moment calculation on the same incoming state. They never drive the game.

— Codex, 2026-12-18
