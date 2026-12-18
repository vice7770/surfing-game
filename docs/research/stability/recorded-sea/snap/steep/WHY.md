# Why the steeper Canyon face gives less turning force

**The board arrives slower and farther from rolling onto the new edge. The surfer can still accelerate down the face while barely turning.** On the best sustained comparison, the pocket rider gained 0.86 m/s in 0.2 s, almost twice the plain rider’s gain. Halfway through, only **16% of the foot force** pointed into the turn, versus **38%** plain.

**The falls start with a problem on the approach.** All 11 qualifying climbs with a matching run that left the stick centred also ended in a fall within 1.10 s. In the 12 qualifying reversals, ten riders went very light on their feet before separating. The other two ran out of sideways balance while still loaded. The first place to look is how the board carries the rider through the change of edge.

18 December 2026 · Follow-up to the [steep Snap test](REPORT.md) · **M** measured · **C** calculated · **G** interpretation

![Two paired timelines of board roll relative to the face, total foot force, turning force and balance margin. Each column has its own time scale.](support.svg)

## What was already different

**M/C** The comparison uses the same seed, wave, paddle placement, drive and order tick on each water setting. The pocket acts throughout the climb. At the instant **before** the turn command, the pocket rider was slower and had less balance reserve in **all 12 pairs**. Median paired differences were −0.947 m/s in horizontal ground speed and −0.202 on the 0–1 reserve scale. Median separation of the two board centres was 0.768 m in world X,Z. The two rides already have different histories.

**C** At the fork, one common reversal step later, the board’s median horizontal speed relative to the sampled water was 4.61 versus 6.12 m/s. In all 12 pairs its roll relative to the local face was farther from the new turn on the pocket. Even allowing either sign for the missing alongshore slope, the median angle was about −32° versus −12°. The rider has more roll to recover during the reversal.

**M/C** The search runs give a separate check. Mode 3 with `LIP_HOLD=0` leaves steering centred. The search suppresses the automatic down turn and the reversal. I matched the pre-input tick, age, position, slope, speed, reserve, heading and course in [drives.csv](drives.csv) to [starts.csv](starts.csv). Eleven of the 12 qualifying entries have that comparison. The remaining entry used the 3.4 m trigger.

| Same 11 steep approaches | Falls by 1.2 s | Median time to fall |
|---|---:|---:|
| Continue the search with the stick centred | 11 | 0.700 s |
| Reverse with S, the standard stick and Compress command | 11 | 0.767 s |

The centred run fell earlier in seven pairs, later in three and on the same tick in one. The two policies also differ in how they request Compress. This shows the falls can happen without the reversal. It gives no clean estimate of a steering-only effect. The search archive retains the fall time and broad cause only.

[Approach pairs and timing](approaches.csv) · [Search switches](drive.inc.py#L23-L27) · [Stick cap](run.py#L17) · [Steering](../../sea-probe.ts#L2406-L2435) · [Stance](../../sea-probe.ts#L3330-L3367)

## Why the rider turns less even while loaded

**M** Big 4 wave 1, R55, shifted lineup, tick **917**. At the order, nose headings differ by 0.31° and rider courses by 0.007°. The pocket rider starts slower. The board remains over a 35.04–40.20° face on all 67 recorded steps after the fork. At **+0.60 s** the rider has caught up in ground speed.

| At that one frame | Pocket | Plain |
|---|---:|---:|
| Rider ground speed | 7.03 m/s | 6.96 m/s |
| Board pitch from level | −22.5° | −9.1° |
| Board roll from level | +7.3° | +32.6° |
| Estimated roll relative to face | −22.2 to −20.0° | +15.4 to +17.8° |
| Steady lean target → planned lean → measured bank | 37.7° → 9.0° → 0.0° | 38.0° → 20.9° → 30.4° |
| Hull pressure across the heading, bench projection | +73 N | +261 N |
| Foot force magnitude | 1.289 BW | 1.078 BW |
| Foot force across the rider’s course | +0.201 BW | +0.409 BW |

**C** Over **+0.50 to +0.70 s**, the average signed foot force into the turn was **0.184 / 0.417 BW**. The change in the rider’s horizontal velocity vector projected across the midpoint course gives **0.183 / 0.419 BW**. Speed rose by **0.864 / 0.464 m/s**. The rider gains speed while the force that bends the path falls short. At +0.70 s the magnitudes are still close (1.060 / 1.090 BW), but the pocket board has rolled back to −10.8° from level. Its hull pressure across the heading now points the other way (−93 / +370 N).

**G** The wave’s normal actually points **more** into the turn on the pocket at all seven continuously steep S window midpoints. The board does not simply pass that normal to the rider. The [pocket sampler](../../../../../../src/physics/PhysicalSurfWater.ts#L738-L785) moves the surface, changes its [slope and rise](../../../../../../src/physics/PhysicalSurfWater.ts#L970-L1060) and reads flow, air and breaking at the source. [Planing pressure](../../../../../../src/physics/hullForces.ts#L420-L452) depends on wetted area, relative flow into each hull patch and the **patch’s** normal. The [feet](../../../../../../src/physics/AttachedRider.ts#L8033-L8126) transmit a constrained impulse with shear. Board roll, rider bank and the force direction can all differ. At +0.60 s a lean-only estimate would predict zero lateral force on the pocket. The measured value was +0.201 BW.

**C** In six of those seven midpoints the pocket board still rolled to the old side relative to the face, while the paired plain board was on the new side. At the remaining midpoint, +0.90 s on tick 917, the pocket board finally had +6° of relative roll and just 0.242 BW through the feet. Across the seven midpoints the mean turning-force deficit was **0.340 BW**. Its arithmetic split gives **0.277 BW from direction** and **0.063 BW from magnitude**. This describes the sampled forces. It does not assign independent physical causes.

All 119 continuously steep matched windows across the 26 arms had lower path pull on the pocket. They overlap and reuse **two R55 starts on one wave**, ticks 917 and 926. Only seven are S. The other 14 of the original 21 S windows did not stay steep. [Window measurements](windows.csv) · [Force and geometry checks](projection.csv)

## Why the falls come so soon

**M/C** With S, all 12 eligible pocket riders separated by 1.20 s, median 0.675 s. Eleven paired plain riders stayed up through 2 s. The table follows only pairs still attached at each sample. Values are medians, pocket / plain.

| From fork | Pairs | Measured bank | Foot magnitude, BW | Force into turn, BW |
|---|---:|---:|---:|---:|
| 0.10 s | 12 | −5.2° / 0.0° | 1.15 / 0.78 | +0.055 / +0.048 |
| 0.20 s | 11 | −6.6° / +3.0° | 0.90 / 0.78 | +0.055 / +0.080 |
| 0.30 s | 10 | −11.2° / +6.9° | 0.47 / 0.86 | +0.004 / +0.128 |
| 0.40 s | 8 | −16.3° / +13.8° | 0.00 / 0.93 | 0.000 / +0.175 |

**M** By +0.20 s all 11 remaining pocket riders had banked less toward the turn. Five of eight at +0.40 s had zero recorded load. Over each pocket rider’s attached interval, **10 of 12** showed both a foot magnitude below 0.10 BW at a saved sample and a frame with zero summed absolute sideways hull-patch impulse. **Zero of 12** plain riders showed either over the same durations. The two observations need not coincide. Zero lateral patch impulse by itself cannot establish that the board left the water.

**M/C** The separating test and the balance display answer different questions. [The contact solver](../../../../../../src/physics/AttachedRider.ts#L7783-L7826) checks each physics substep. [Capture](../../../../../../src/physics/humanBalance.ts#L510-L569) uses the body’s position and velocity relative to the feet, a [filtered sense of the pair’s acceleration](../../../../../../src/physics/AttachedRider.ts#L7837-L7895) and remaining recovery reach. Below **0.20 BW of deck-normal load on that substep** it holds the previous capture reading. The 0.10 BW flag above is a separate descriptive screen on the saved force magnitude.

| How S ended | Cases | What the trace supports |
|---|---:|---|
| Capture after a light interval | 7 | The last positive capture margin repeated for 7–34 samples, then reached zero on separation. A loaded substep must have updated the test. The archive cannot time the return of load within that step. |
| Capture without the observed unloading pattern | 2 | Big 1 wave 9, ticks 653 and 704. Last margins 0.027 and 0.008, still changing. The first fell in 0.167 s with the centre fin fully immersed through the last standing sample. |
| Posture after a light interval | 3 | Posture error exceeded 0.25 m with a contact limit active. The across-board margin was also zero and wins ties in the [display](../../../../../../src/physics/AttachedRider.ts#L4347-L4364). |

Capture requires the predicted balance point beyond recoverable reach **and** the projected body weight outside the feet. Zero margin alone can recover. No S fall tripped the flight timer. Seven of the nine capture falls retained grip reserve. The final across-board indication alone does not identify a grip failure or explain which input moved the balance point.

**M** Big 1 wave 9, original R70, tick **671**. The edge margin was 0.003 at +0.20 s and first read zero at +0.217 s. The centre fin still read fully immersed through +0.333 s. At +0.40 s, over a 38.8° face, the nose had turned +15.1° but the rider’s course had moved −0.9°. Foot force was zero. Posture ended the run at +0.550 s. The centred search also fell, at +0.367 s. The later R70 order at **681** already had down steering active and reserve 0.210, below cutoff. Its +0.267 s posture fall mixes timing and steering changes.

**M** At tick **917** the capture margin recovered after hitting zero at +0.733 s. At +1.00 s the feet carried just 0.035 BW. The last 11 standing samples held the margin at 0.214. At +1.133 s capture ended the ride with the balance point 1.287 m past the edge. The saved frames are consistent with a failure when support resumes. They cannot distinguish a landing from a brief impulse between the feet and board.

## What to check first

**G** Follow the roll and support through the approach, starting before the command. At 671 check why the board keeps rolling away while the centre foil is wet. At 917 check why the planned lean trails its target and why hull pressure reverses while the rider is loaded. The [planner](../../../../../../src/physics/waterPicture.ts#L887-L896) can slow further lean in response to delayed foot pressure and position. Its actual brake signal was not saved.

**M/G** A comparison from the **same fork** is available at tick **926**, 3 m farther along X. In S versus the existing 0.30 m rearward body-target arm, at +0.60 s foot magnitudes were similar (0.575 / 0.609 BW), bank was −4.7° / +12.9°, and turn force was −0.012 / +0.187 BW. The latter stayed up for 2 s. Only **one of 12** did so on that arm, and it missed the Snap. All five S fin schedules went **0/12** for survival. This makes 926 a useful comparison for body placement and board pitch, with little support for a general weight shift or fin change.

For a future instrumented check, log wet patch area and local velocity into the hull, deck-normal foot load, pressure centre, planned lean progression, capture freeze, projected offset, relative drift and remaining reach on the same substep. Compare the last loaded step, first light step and first loaded step back. An identical incoming board, rider and controller state across water views would help separate the approach from the local water response. The present data cannot isolate a single wave parameter or controller defect.

## Recount

Run from the repository root with Python 3.11 or later. These commands read the saved bench data only.

```sh
T=docs/research/stability/recorded-sea/snap/steep
python3 -B "$T/why.py"
python3 -B "$T/why_chart.py"
```

- [Approaches](approaches.csv) lists every steep order. Differences are pocket minus plain. `neutralTicks` rounds 60 × (fall age − hit age). `stickTicks` counts standing frames including frame 0, so the first detached frame has that index. Hit and fork share the placement tick label on opposite sides of its command step. Blanks denote unavailable events, including the missing fork. `equalMarginTicks` counts equal six-decimal readings at the end.
- [Support](support.csv) lists the paired S samples through 2 s for qualifying orders and the excluded 681 comparison, plus three existing arms at 926. [Press fields](../../press.ts#L218-L252) give total foot force as the magnitude of the step-mean vector divided by rider weight (BW) at tenths through 1 s and then at 1.2, 1.5 and 2 s while attached. [Lateral force](drive.inc.py#L50-L54) uses the step-mean force perpendicular to the rider’s frame-end horizontal ground velocity at 60 Hz. Positive means into the requested turn. Hull forces use the across-heading projection including cosine of pitch, in N. Patch impulse is in N·s. Times in the chart use distinct scales.
- [Projection](projection.csv) retains S windows with 12 steep interval ends. For each midpoint let L be foot magnitude and f the signed lateral fraction. Split the pocket-minus-plain difference in Lf exactly as mean(f) × ΔL + mean(L) × Δf, with means over each pair. The [reader](why.py) also checks the endpoint velocity change across the midpoint course against the original speed × turn-rate metric. Both use g = 9.81 m/s².
- For signed heading h on these +1 turns, the [relative roll convention](../../../../../../src/physics/AttachedRider.ts#L5087-L5092) subtracts atan(−slopeX cos h + slopeZ sin h) from board roll. Whole slope and signed Z descent give the magnitude of slopeX. Both signs bound the estimate. Use the same numerator at rider course, multiplied by cosine of whole slope, for the unit water normal’s projection. These bounds cover the missing sign alone. The bench samples at board centre of mass at frame end. The controller samples at the board origin during the solve. The estimate describes orientation, without measuring actual rail immersion.

— Codex, 2026-12-18 · Saved rows at `6308c1391`, physics at `4aff587db`. No new rides or gameplay changes.

## Follow-up · 18 December 2026

[Plan for the next measurement](PLAN.md) compares changes in the internal plan and measured bank over the first 0.20 s, then sets out how to separate the controller response from loss of board support.

— Codex, 2026-12-18
