# W4: waves in the Canyon's middle (2026-12-12)

Branch `claude/canyon-middle`, from the ride build 2074edf4. Wave track. The design is the water-physics advisor's
ruling.

## The owner's ask

- 2026-12-12 00:36:57 UTC, with a screenshot: "this color of the see is interrupted i want that middle to filled with
  waves so the area makes sense."
- 00:50:20 UTC, to "Should the middle get breaking waves?": "Yes, breaking waves".

His pictures are beside this file. In the marked copy, 1 is the left bar and the bowl, 2 the middle, 3 the right bar.

## Where it stands

- [ADVISOR-QUESTION.md](ADVISOR-QUESTION.md): the question (ffc4861f).
- [advisor-ruling.md](advisor-ruling.md): the ruling, with its bed and ray scripts in [advisor/](advisor/). The
  recommendation is (d), a third sandbar peak joined to the downcoast bar. The fallback is (a), the same peak with two
  rips.
- [BRIEF.md](BRIEF.md): the builder's brief.

## Coordinator's review of the ruling, Claude Opus 5.5 (2026-12-12, about 01:25 UTC, signed)

**Accepted:** design (d), with (a) as the fallback behind the same switch, and the ruling's run plan and pass lines.

**Checked against the code at 2074edf4:**
- **The upcoast wall's 15 m fade:** `plusTaper: bowl ? c.bowlFade : c.barTaper`, `Bathymetry.ts:997`.
- **The planar bars:** lines 1020–1021.
- **The bowl's rules** blend out between x −6 and +2: lines 1184–1188 (`reef.to + onsetPin`, `+ onsetBlend`).
- **`canyonBars`:** line 985.

My question had said "12 m" for every wall, and the advisor corrected it.

**Why (d) answers his ask:**
- **The middle breaks.** A peak at x +31 breaks on most sets (the pass line is 80 % of crests at Medium), so the dark
  middle becomes pale bar and white water.
- **One dark channel remains,** about 35 m wide, beside the bowl. It is a real rip's width (the advisor's sources give
  20–40 m), and the bowl keeps its back-off into it.
- **His ride stays first.** The middle peak's first break is inferred 15–20 m inside the upcoast tip, so his peak still
  breaks first.
- **It avoids C's "too scattered"** (his 2026-11-05 ride): a rounded tip pins the first break, and the arms are shorter
  than B's measured carry.

**Shown to him with the pictures,** since these decisions are his:
- at Big, the middle and downcoast lines will join;
- the downcoast right loses its open exit;
- a third readout peak appears;
- a new straight colour edge appears at the middle bar's −x end, unless its end is flared.

**A process note:**
- **The downloads:** the advisor downloaded public papers (PDFs, about 18 MB) to read them. My question did not rule
  that out, and the owner was not asked.
- **From now on:** briefs say no downloads without his OK.
- **Where they are:** the files sit in the coordinator's scratch folder and are not committed.

## W4 builder, Claude Fable 5.2 (2026-12-12, signed)

Every number below gives its view, its setting and its sample. A pass line is the ruling's, never moved; a fail is a
result.

### Checkpoint 1 (02:25 UTC): the build and the screen

**The build.** `?canyonMiddle=joined|rips`: a dev switch, off by default, pinned off online, read only on version B
(`?canyonWaves=true`).
- `joined` is the ruling's design (d): a third sandbar peak, tip at x +31, planar 1:42, contours 40°, rounding 12 m;
  −x arm 21 m with a 12 m taper to x −2; +x arm 33 m with its taper to x 76, over the downcoast bar's fade.
- `rips` is its fallback (a): the same peak with a 21 m +x arm (taper to x 64), so a channel either side.
- It is the third entry of `canyonBars`, so the onset's field, the join's, the peel trackers, the look groups and the
  readout follow it. No rule or solver change.
- **Switch off: every pin equal.** `pin-check.ts` hashes each sea (bed, depth, fluxes and breaking after 60 steps;
  Medium, seed 1, CPU) for 5 other spots and 7 Canyon layouts: all 12 match the ride build 2074edf4
  ([pins-2074edf4.txt](pins/pins-2074edf4.txt), [pins-branch.txt](pins/pins-branch.txt)).
- **Switch on:** the bed is B's for x ≤ −2 and x ≥ 76 (`joined`) or ≥ 64 (`rips`): largest change 0 m on a 0.5 m grid
  ([bed-map.txt](runs/bed-map.txt)). Version C, its halved ramp, version A and the Beach ignore the switch (their
  hashes are as without it).
- **The channel left beside the bowl:** 34 m between the full bars (x −24 to 10); its 5 m floor is 10–12 m wide (x −11
  to −1 at z −80 to −150). The joined arm's dip is 0.45–0.61 m deeper than the bars beside it (2.54 m at x 70, z −60).
- Tests: the bed's, the simulation's and the switch's new tests pass, with version B's exact rebuild pins; `tsc -b`
  is clean. The simulation's whole test file is still to run.

![The bed from above: B, joined, rips](bed-map.jpg)

**The screen** (the ruling's: Medium, seed 1, 12 periods, the CPU sea, the solver's white as canyon-b follows it;
`frame-probe.ts`, rows in [runs/](runs/), the table by `pass-table.mjs` in [screen-table.md](runs/screen-table.md)).
My B run gives canyon-b's saved seed-1 row exactly (15 waves, 8 to 40 m, 5 / 2 / 0 into the bowl, bowl ξb 0.57–0.60),
so B is unchanged and the probe reads as canyon-b's.

| Pass line | joined | rips | B, same run |
| --- | --- | --- | --- |
| Upcoast take-off start depth within 0.05 m | pass, 2.52 m (+0.00) | pass, 2.52 m | 2.52 m |
| Lines into the bowl (u 55 / 72.5 / 80 m) within 3 waves | pass, 4 / 1 / 0 of 14 | pass, 4 / 2 / 1 of 14 | 5 / 2 / 0 of 15 |
| Bowl ξb ≥ 0.50 over u 65–85 | **FAIL**, 0.32, 0.43, 0.33, 1.03 | **FAIL**, 0.39, 0.44, 0.34, 0.88 | 0.57–0.60 |
| Bowl plunging ≥ 20 m | **FAIL**, 0 m | **FAIL**, 0 m | 20 m (30 m with its back-off) |
| Bowl onset heights no more than 5 % lower | pass, −2 % | pass, −4 % | 1.25 m |
| Downcoast take-off start depth within 0.05 m | **FAIL**, 2.70 m (+0.16) | **FAIL**, 2.73 m (+0.18) | 2.54 m |
| Downcoast tip onset heights no more than 5 % lower | **FAIL**, −7 % | pass, −2 % | 1.50 m |
| Downcoast +x arm heights; its line counts | pass, +1 %; 13 / 10 of 13 | pass, 0 %; 11 / 8 of 12 | 1.26 m; 10 / 9 of 13 |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass, 69 % | pass, 50 % | 77 % |
| Middle breaks on ≥ 80 % of crests | **FAIL**, 11 of 15 (73 %) | pass, 12 of 15 (80 %) | the channel: 9 of 16 |
| ≥ 55 % start within ±15 m of the tip | pass, 91 % | pass, 100 % | |
| Patch frames ≤ 25 % | **FAIL**, 29 % | **FAIL**, 27 % | his bars: 31 %, 20 % |
| The +x line reaches 25 m on ≥ 55 % of waves | pass, 91 % | **FAIL**, 50 % | |
| ≤ 50 % of waves 40 m wide after 2 s | pass, 20 % | pass, 0 % | his bars: 79 %, 77 % |
| Curl peel 40–60°, none under 30°: +x | pass, 51° (lowest 41°) | **FAIL**, 71° | |
| The same: −x | **FAIL**, 66°, one of 10 at 19° | **FAIL**, 73° | |
| Onset faces ≥ 17° at the tip | pass, 18.4° | pass, 18.4° | his tips: 18.9°, 19.1° |
| No breaking in the channel seaward of z −60 | pass, 0 cell-frames | pass, 0 | 0 |
| Fastest water within 1 m/s of B's | pass, 3.85 m/s (+0.25) | pass, 3.83 m/s | 3.60 m/s |
| No Froude caps in water | pass, 0 | pass, 0 | 0 |
| No second substep at Medium | **FAIL**, 4.0 % of 3960 steps | **FAIL**, 5.4 % | 2.6 %: B fails it too |

Each arm passes 14 and fails 8 of the 22 lines this probe reads. The catch, the chevrons, the flow, the step's cost and
the fps are not run yet.

- **The bowl is the fail that matters.** Its bed, onset field and join field are B's (tested), but its waves break
  later: on its crest (1.20 m deep, bed 1:28 to 1:36 at the onsets) instead of its face (1:18). The share of its
  onsets at ξb ≥ 0.5 falls from 66–76 % to 34–43 % over u 65–80, and 6 waves break on it against 8. Their heights hold.
- **The ruling's alternative** (contours 48°, rounding 10 m, join 0.15), tried on both arms as the brief asks: no
  better. Bowl ξb 0.32, 0.48, 0.33 (`joined`) and 0.39, 0.48, 0.33 (`rips`); `joined` 14 pass / 8 fail, `rips` 13 / 9.
  The build keeps the ruling's first values.
- **Fails B shares:** the second substep (B takes one on 2.6 % of steps over 132 s; the step bench's 10 s never saw
  one), and the patch frames sit between B's own bars' (20 % and 31 %).
- **Small samples:** the downcoast take-off and tip heights are 10 or 11 waves each.
- **The finalist is `joined`:** the count ties, it is the ruling's pick, and its own ride is better (+x line 91 %
  against 50 %, +x peel 51° against 71°), with one channel instead of two.

**The still** (his camera, G13's fit of his 23:24 frame; Medium, his address, the GPU sea, seed 1, midday; one set: the
middle tip's first white at sea time 268.7 s, then 3 s and 6 s later; `stills.mjs`, `sheet.mjs`, logs in
[stills/](stills/)):

![His camera on one set: B, joined, rips](his-camera-medium-set.jpg)

It reads as the ruling's still: the bowl's rock, one dark channel beside it, then pale green to the right-hand bar with
a third tongue in it. `rips` shows two dark channels.

### Checkpoint 2 (02:45 UTC): the bowl first, at the coordinator's word

The coordinator reviewed checkpoint 1 and changed the order: the bowl is part of his main wave (his take-off is the
upcoast tip and its right runs into the bowl), so its seeds, its mechanism and two probes come before any long run.
The long finalist runs (Practice, Big, Small, his address, the flow over 1800 s, the chevrons, the catch, the step's
cost, the fps) are **not run**: the bowl's loss holds, so they wait for his call.

**The bowl on seeds 2 and 3** (Medium, 12 periods each, the CPU sea, the solver's white; `joined` against B on the
same sea; [medium-seeds-table.md](runs/medium-seeds-table.md) has every line per seed and pooled):

| Bowl line | Seed 1: joined / B | Seed 2: joined / B | Seed 3: joined / B | Pooled: joined / B |
| --- | --- | --- | --- | --- |
| ξb ≥ 0.50 over u 65–85 (5 m bins) | **FAIL** 0.32, 0.43, 0.33, 1.03 / 0.57–0.60 | **FAIL** 0.37, 0.58, 0.59, 0.81 / 0.53–0.56 | pass 0.54, 0.55, 0.56, 0.61 / 0.52–0.54 | **FAIL** 0.42, 0.53, 0.50, 0.71 / 0.55–0.56 |
| Plunging ≥ 20 m (of the crest's 20) | **FAIL** 0 m / 20 m | **FAIL** 10 m / 20 m | pass 20 m / 20 m | **FAIL** 5 m / 20 m |
| Onset heights no more than 5 % lower | pass 1.23 m (−2 %) / 1.25 m | **FAIL** 1.15 m (−15 %) / 1.36 m | **FAIL** 1.54 m (−17 %) / 1.86 m | **FAIL** 1.33 m (−12 %) / 1.51 m |
| Lines into the bowl (u 55 / 72.5 / 80) within 3 | pass 4 / 1 / 0 of 14 against 5 / 2 / 0 of 15 | pass 3 / 2 / 2 against 3 / 3 / 3 of 15 | **FAIL** 7 / 2 / 2 against 9 / 6 / 5 of 14 | **FAIL** 14 / 5 / 4 of 43 against 17 / 11 / 8 of 44 |
| Onsets on the bowl | 98 / 151 | 142 / 179 | 176 / 194 | 416 / 524 |

The loss holds. It shows as a soft bowl on seeds 1 and 2 and as lower waves on seeds 2 and 3. Over the three seeds
`joined` passes 15 of the 22 lines and fails 7; four of the seven are the bowl's.

**The mechanism: the middle peak takes the channel's wave energy away from the bowl.** `bowl-probe.ts` ran the same
three seas on B and on `joined` and followed the waves to the bowl ([bowl-compare-s1.md](runs/bowl-compare-s1.md),
[-s2](runs/bowl-compare-s2.md), [-s3](runs/bowl-compare-s3.md); Medium, 12 periods, the 132 s after the spin-up).
Numbers are seed 1, seed 2, seed 3.

| Measure | B | joined |
| --- | --- | --- |
| The same waves 4.0 m deep, seaward of the bowl (u 55–88): height against B | 1 | 0.99–1.01 on every seed |
| Their crest angle there | 3.6–4.5°, 5.5–6.0°, 3.0–3.8° | the same within 0.4° |
| The same waves at the foot of the face (2.9 m deep), u 55–65 | 1 | 0.98, 0.96, 0.96 |
| The same, u 65–75 | 1 | 0.88, 0.88, 0.90 |
| The same, u 75–88 | 1 | 0.84, 0.84, 0.87 |
| Their crest angle at the foot, u 75–88 (how far the channel side runs ahead) | 20.0°, 17.0°, 13.1° | 14.1°, 10.9°, 7.4° |
| Wave energy over the channel beside the bowl (x −24 to 10), kW per m of crest | 4.6, 4.7, 9.8 | 3.2, 3.3, 7.4 (−30, −30, −24 %) |
| Its heading (− toward the bowl) | −10°, −13°, −10° | +1°, −0.5°, +1° |
| Where the energy divides between the bowl and the +x side, 100 m from the shore | x 26, 32, 26 | x −8, −11, −8 |
| Energy crossing that row at x −28 (u 84), −36 (u 76), −44 (u 68) | 1 | −23, −16, −9 %; −23, −17, −12 %; −19, −14, −10 % |
| Wave energy over the bowl's crest, kW per m | 3.1, 3.9, 5.8 | 2.4, 2.6, 4.7 (−23, −33, −19 %) |
| Mean water level over the bowl's face, cm | 0.3, −1.0, −1.7 | 0.3, −0.7, −1.7 |
| The same over its crest, cm | 0.8, −2.3, −1.6 | 0.4, −1.5, −2.7 |
| Mean current over the bowl's face, m/s | 0.09, 0.13, 0.18 | 0.08, 0.04, 0.15 |
| The same over its crest, m/s | 0.47, 0.50, 0.46 | 0.31, 0.31, 0.37 |
| Mean current on the channel's floor, m/s toward the beach | +0.04, −0.04, −0.03 | −0.08, −0.15, −0.21 (a weak rip) |
| The same wave in the same column, u 65–75: where it starts to break | | 5, 3, 4 m further in; 0.20, 0.15, 0.22 m shallower; 0.22, 0.14, 0.23 m lower |

- **Named cause: less refraction into the bowl.** On B the open channel sends its energy sideways onto the bowl: the
  energy heads 10–13° toward the bowl across the whole channel, as far as x 26–32. The middle bar is a shoal too and
  bends the same water toward its own tip, from 150 m out (energy at x −12, 150 m from the shore: −9 %). The divide
  moves 34–43 m toward the bowl, to the bar's edge.
- **What reaches the bowl:** the same waves, identical 4 m deep, are 10–16 % lower at the foot of the face over
  u 65–88. They start to break 3–5 m later, on the crest's flatter top (bed 1:28 to 1:36 on seed 1) instead of the
  1:18 face.
- **Why seed 3 kept its ξb:** its waves are bigger (onsets 1.84–1.98 m on B against 1.12–1.37 m on seed 1), so the
  smaller ones still start on the face (1.35–1.49 m deep instead of 1.64–1.66 m). Their height loss is the same.
- **Not the set-up:** the mean level over the bowl differs by 1.1 cm at most, against onsets 15–22 cm shallower.
- **Not the current:** a rip of 0.1–0.2 m/s appears on the channel's floor, beside the bowl and not on it; an opposing
  current would raise the waves, not lower them. The current over the bowl's crest is weaker with `joined`, as its
  breaking is.
- **Not settled:** these are the 132 s after the spin-up. The flow over 1800 s is not run, so a rip that keeps
  growing is not ruled out.

**Two probes** (Medium, seed 1, 12 periods; each leaves B's bed alone further than `joined` does; the middle bar's
values swept in the probes, the build's defaults unchanged; [probes-table.md](runs/probes-table.md) has every line,
[bowl-compare-probes-s1.md](runs/bowl-compare-probes-s1.md) the waves):

- **Probe 1, a wider channel** (the coordinator's): the middle peak's −x arm 10 m shorter (`reach=11`), ending at
  x 20 with its taper to x 8.
- **Probe 2, the peak moved away as well** (mine, aimed at the cause: the bar's edge is what takes the energy, so
  move the edge): tip at x 41, −x arm to x 30, taper to x 18, +x arm to x 64 as before (`x=41, reach=11,
  joinedReach=23`).

| Line | B | joined | Probe 1 | Probe 2 |
| --- | --- | --- | --- | --- |
| Bed as B's for | | x ≤ −2 | x ≤ 8 | x ≤ 18 |
| 5 m floor left beside the bowl, 100 m out | 76 m | 10 m | 20 m | 30 m |
| **Bowl** ξb ≥ 0.50 over u 65–85 | 0.57, 0.58, 0.60, 0.59 | **FAIL** 0.32, 0.43, 0.33, 1.03 | **FAIL** 0.57, 0.60, 0.44, 0.88 | pass 0.58, 0.65, 0.61, 0.90 |
| Bowl plunging ≥ 20 m | 20 m | **FAIL** 0 m | **FAIL** 10 m | **FAIL** 15 m |
| Bowl onset heights no more than 5 % lower | 1.25 m | pass 1.23 m | pass 1.32 m | pass 1.31 m |
| Lines into the bowl within 3 | 5 / 2 / 0 of 15 | pass 4 / 1 / 0 of 14 | pass 4 / 2 / 0 of 15 | pass 2 / 1 / 0 of 15 |
| Onsets on the bowl | 151 | 98 | 98 | 128 |
| The same waves at the foot of the face, u 65–75 and 75–88 | 1 | 0.88, 0.84 | 0.93, 0.90 | 0.97, 0.95 |
| Wave energy over the bowl's crest | 3.1 kW/m | 2.4 (−23 %) | 2.5 (−19 %) | 2.7 (−13 %) |
| Where the energy divides, 100 m out | x 26 | x −8 | x −3 | x 3 |
| **Middle** breaks on ≥ 80 % of crests | the channel: 9 of 16 | **FAIL** 11 of 15 | **FAIL** 11 of 15 | **FAIL** 11 of 15 |
| ≥ 55 % start within ±15 m of the tip | | pass 91 % | pass 100 % | pass 100 % |
| Patch frames ≤ 25 % | his bars: 31 %, 20 % | **FAIL** 29 % | pass 22 % | pass 21 % |
| The +x line reaches 25 m on ≥ 55 % | | pass 91 % | pass 82 % | pass 91 % |
| ≤ 50 % of waves 40 m wide after 2 s | | pass 20 % | pass 9 % | pass 0 % |
| Curl peel 40–60°, none under 30°: +x | | pass 51° (lowest 41°) | pass 49° (36°) | pass 49° (38°) |
| The same: −x | | **FAIL** 66° (lowest 19°) | **FAIL** 69° (51°) | **FAIL** 67° (60°) |
| Onset faces ≥ 17° at the tip | | pass 18.4° | pass 17.3° | pass 18.8° |
| **Downcoast** take-off start depth within 0.05 m | 2.54 m | **FAIL** +0.16 m | **FAIL** +0.18 m | **FAIL** +0.18 m |
| Downcoast tip onset heights no more than 5 % lower | 1.50 m | **FAIL** −7 % | **FAIL** −6 % | **FAIL** −8 % |
| Downcoast −x line to 40 m on ≥ 45 % | 77 % | pass 69 % | pass 75 % | pass 83 % |
| Of the 22 lines | | 14 pass, 8 fail | 15 pass, 7 fail | 16 pass, 6 fail |

- **Each 10 m of channel gives the bowl back about 5 % of its waves' height** (0.84, 0.90, 0.95 at u 75–88). On that
  slope a bar starting near x 28 would leave the bowl whole; that is not run.
- **Probe 2 brings the bowl back over its crest's first 15 m** (ξb 0.58–0.65, 70–76 % of onsets at 0.5 or more
  against B's 66–76 %). Its last 5 m (u 80–85) still breaks late: 6 onsets 0.77 m deep against B's 12 at 1.31 m.
- **The middle peak pays little for moving:** its lines read the same or better, and the patch line passes. It is
  smaller: 58 m of bar against 78 m, hard against the right-hand bar.
- **The downcoast fails are a small sample** (10 or 11 waves a seed): over three seeds `joined` passes both
  (−0.04 m, −5 %). The probes have seed 1 only.
- **Fails B shares:** the second substep (B 2.6 % of steps on this seed), as before.

![The bed from above: B, joined, probe 1, probe 2](bed-map-probes.jpg)

**Probe 2 from his camera** (the same set and sea times as checkpoint 1's still: Medium, his address, the GPU sea,
seed 1, midday, sea times 268.7, 271.7 and 274.7 s; log in [stills/](stills/)). The switch carries only the build's
values, so probe 2 was shot from a scratch build of this branch with the bar's three values changed and nothing
else.

![His camera on one set: B, joined, probe 2](his-camera-probe2.jpg)

Probe 2 leaves a wider dark channel beside the bowl's rock and a narrower third tongue against the right-hand bar.

**For his call** (through the coordinator): `joined` as ruled fills the middle and softens his bowl; probe 2 keeps
most of the bowl with a smaller peak and a 30 m channel; a bar starting near x 28 should keep the bowl whole and
leaves a shoulder on the right-hand bar more than a third peak; or B stays as it is.

### Checkpoint 3 (03:00 UTC): probe 2 becomes `?canyonMiddle=shifted`

The coordinator reviewed checkpoint 2 and made probe 2 the finalist candidate: confirm its bowl on seeds 2 and 3,
then run the finalist on it. `joined` and `rips` stay as built, on the ruling's values, for comparison.

**The switch has a third value.** `?canyonMiddle=shifted` is probe 2: the joined peak with its tip at x 41, its −x arm
to x 30 (faded by x 18) and its +x arm to x 64 (faded by x 76), `CANYON_MIDDLE_SHIFTED` over the ruling's values.
Still a dev switch, off by default, pinned off online, read on version B alone.
- **Switch off: every pin equal** to the ride build 2074edf4, the same 12 seas ([pins-branch.txt](pins/pins-branch.txt)).
  `joined` and `rips` hash as they did at checkpoint 1.
- **`shifted` on:** the bed is B's for x ≤ 18 and x ≥ 76, largest change 0 m on a 0.5 m grid
  ([bed-map.txt](runs/bed-map.txt)), and the tests hold it value for value. Version C and version A ignore it.
- **Its saddle** (where its +x arm meets the right-hand bar, x 64 to 76) is 0.08–0.10 m shallower than `joined`'s:
  2.46 m at x 70.5, 60 m from the shore, 0.43 m deeper than the bars beside it.
- Tests: the bed's new test, the simulation's and the switch's pass; `tsc -b` is clean.

**One number for the channel's width.** The floor is where the still depth is 4.9 m or more, on the row 100 m from the
shore (`bed-map.ts`): B 76.5 m, `joined` 10.5 m, probe 1 20 m, `shifted` 30 m. The first bed map's "73 m" was the gap
between the two bars' footprints (x −9 to 64); the maps now carry the floor's 76 m, as the tables do.

![The bed from above: B, joined, shifted](bed-map-shifted.jpg)

**`shifted` on seeds 2 and 3** (03:10 UTC; Medium, 12 periods each, the CPU sea, the solver's white; the same three
seas as B and `joined`; [medium-seeds-table-shifted.md](runs/medium-seeds-table-shifted.md) has every line per seed and
pooled, for both arms). Seed 1 through the switch repeats probe 2's run line for line.

The coordinator's rule for starting the finalist runs: `shifted`'s pooled bowl passes ξb ≥ 0.50 and onset heights no
more than 5 % lower.
- **Onset heights pass:** 1.44 m against B's 1.51 m, 4.6 % lower (452 and 524 onsets over u 65–85).
- **ξb fails, by 0.001:** the four 5 m bins read 0.499, 0.58, 0.57 and 0.70 against B's 0.56, 0.55, 0.55 and 0.55.
  The first bin (u 65–70) is the one under the line: 0.58, 0.39 and 0.53 on seeds 1, 2 and 3.
- So the finalist runs are **not started**, and this goes back to the coordinator.

| Bowl line | Seed 1: shifted / joined / B | Seed 2: shifted / joined / B | Seed 3: shifted / joined / B | Pooled: shifted / joined / B |
| --- | --- | --- | --- | --- |
| ξb ≥ 0.50 over u 65–85 (5 m bins) | pass 0.58, 0.65, 0.61, 0.90 / **FAIL** 0.32, 0.43, 0.33, 1.03 / 0.57–0.60 | **FAIL** 0.39, 0.56, 0.57, 0.87 / **FAIL** 0.37, 0.58, 0.59, 0.81 / 0.53–0.56 | pass 0.53, 0.52, 0.54, 0.55 / pass 0.54, 0.55, 0.56, 0.61 / 0.52–0.54 | **FAIL** 0.499, 0.58, 0.57, 0.70 / **FAIL** 0.42, 0.53, 0.50, 0.71 / 0.55–0.56 |
| Plunging ≥ 20 m, as canyon-b counts it (u 60–95) | **FAIL** 15 m / **FAIL** 0 m / 30 m | **FAIL** 15 m / **FAIL** 10 m / 30 m | pass 25 m / pass 30 m / 20 m | pass 20 m / **FAIL** 15 m / 20 m |
| The same, on the crest's 20 m alone (u 65–85) | 15 m / 0 m / 20 m | 15 m / 10 m / 20 m | 20 m / 20 m / 20 m | 15 m / 5 m / 20 m |
| Onset heights no more than 5 % lower | pass 1.31 m (+5 %) / pass 1.23 m (−2 %) / 1.25 m | **FAIL** 1.26 m (−7 %) / **FAIL** 1.15 m (−15 %) / 1.36 m | **FAIL** 1.69 m (−9 %) / **FAIL** 1.54 m (−17 %) / 1.86 m | pass 1.44 m (−4.6 %) / **FAIL** 1.33 m (−12 %) / 1.51 m |
| Lines into the bowl (u 55 / 72.5 / 80) within 3 | pass 2 / 1 / 0 of 15, pass 4 / 1 / 0 of 14, B 5 / 2 / 0 of 15 | pass 5 / 3 / 0, pass 3 / 2 / 2, B 3 / 3 / 3 of 15 | pass 6 / 4 / 3, **FAIL** 7 / 2 / 2, B 9 / 6 / 5 of 14 | **FAIL** 13 / 8 / 3 of 44, **FAIL** 14 / 5 / 4 of 43, B 17 / 11 / 8 of 44 |
| Onsets on the bowl | 128 / 98 / 151 | 145 / 142 / 179 | 179 / 176 / 194 | 452 / 416 / 524 |
| Onsets at ξb 0.5 or more (u 65–85) | | | | 67 % / 59 % / 69 % |
| The same waves at the foot of the face, u 65–75 | 0.97 / 0.88 of B's | 0.96 / 0.88 | 0.97 / 0.90 | 0.97 / 0.89 |
| The same waves at the foot of the face, u 75–88 | 0.95 / 0.84 of B's | 0.93 / 0.84 | 0.95 / 0.87 | 0.94 / 0.85 |

- **Pooled plunging reads 20 m by canyon-b's count,** which includes the back-off: u 70–85 and u 90–95. On the
  crest itself it is 15 m of 20; the first 5 m (u 65–70) are under 0.50 on seed 2.
- **Why that bin flips.** At u 65–70 the bed turns from the ramp's 1:50 to the bowl's 1:18. An onset on the ramp
  reads ξb 0.25–0.40 and one on the bowl 0.55 or more, so the bin's median goes with whichever side holds more than
  half. On seed 2, 46 % of `shifted`'s 46 onsets there are at 0.5 or more, against 59 % of B's 63.
- **The last two rows** are `bowl-probe.ts`'s: each wave's height 2.9 m deep, against the same wave on B in the same
  column ([bowl-compare3-s1.md](runs/bowl-compare3-s1.md), [-s2](runs/bowl-compare3-s2.md),
  [-s3](runs/bowl-compare3-s3.md); 48–126 waves per cell). `shifted` gives back about two thirds of what `joined` took.
- **The mechanism holds on all three seeds** (seed 1, 2, 3; B / `joined` / `shifted`):
  - wave energy over the channel (x −24…10): 4.6, 4.7, 9.8 / 3.2, 3.3, 7.4 / 3.4, 3.3, 7.7 kW/m;
  - its heading (minus is toward the bowl): −10, −13, −10° / +1, −0.5, +1° / −5, −7, −5°;
  - where the energy divides, 100 m out: x 26, 32, 26 / x −8, −11, −8 / x 3, 1, 2;
  - wave energy over the bowl's crest: 3.1, 3.9, 5.8 / 2.4, 2.6, 4.7 / 2.7, 3.1, 5.4 kW/m.
- **The mean flow on the channel's floor** (x −9…−2, the 132 s after the spin-up): 0.05, 0.05, 0.04 / 0.09, 0.16,
  0.21 / 0.01, 0.13, 0.08 m/s. Whether it grows over 1800 s is not measured yet.

**The middle's own lines on `shifted`** (the same runs; pooled `joined` beside):

| Middle line | Seed 1 | Seed 2 | Seed 3 | Pooled `shifted` | Pooled `joined` |
| --- | --- | --- | --- | --- | --- |
| Breaks on ≥ 80 % of crests | **FAIL** 11 of 15 (73 %) | pass 14 of 17 (82 %) | pass 13 of 14 (93 %) | pass 38 of 46 (83 %) | pass 37 of 45 (82 %) |
| ≥ 55 % start within ±15 m of the tip | pass 11 of 11 | pass 11 of 14 (79 %) | pass 13 of 13 | pass 35 of 38 (92 %) | pass 34 of 37 (92 %) |
| Patch frames ≤ 25 % | pass 21 % | **FAIL** 26 % | pass 17 % | pass 21 % of 2035 frames | **FAIL** 32 % of 2142 |
| +x line reaches 25 m on ≥ 55 % | pass 10 of 11 (91 %) | pass 12 of 14 (86 %) | pass 12 of 13 (92 %) | pass 34 of 38 (89 %) | pass 32 of 37 (86 %) |
| ≤ 50 % of waves 40 m wide after 2 s | pass 0 of 11 | pass 2 of 14 (14 %) | pass 1 of 12 (8 %) | pass 3 of 37 (8 %) | pass 15 of 36 (42 %) |
| +x curl peel 40–60°, none under 30° | pass 49°, lowest 38° | **FAIL** 43°, 2 of 11 under 30° (17°) | pass 48°, lowest 37° | **FAIL** 44°, 2 of 34 under 30° | pass 44°, lowest 31° |
| −x curl peel 40–60°, none under 30° | **FAIL** 67° | **FAIL** 69° | **FAIL** 76° | **FAIL** 73°, lowest 57° | **FAIL** 66°, 2 of 33 under 30° |
| Onset faces ≥ 17° at the tip | pass 18.8° | pass 18.6° | pass 17.9° | pass 18.4° (31 waves) | pass 18.6° (33 waves) |

**The right-hand peak beside it** (the downcoast bar, where the middle's +x arm joins; `shifted` / `joined`, B beside):

| Neighbour line | Seed 1 | Seed 2 | Seed 3 | Pooled |
| --- | --- | --- | --- | --- |
| Take-off start depth within 0.05 m | **FAIL** +0.18 / **FAIL** +0.16 m (B 2.54 m) | pass +0.05 / pass +0.02 m (B 2.13 m) | pass 0.00 / pass +0.02 m (B 2.34 m) | **FAIL** 2.34 m (−0.07) / pass 2.36 m (−0.04), B 2.41 m |
| Tip onset heights no more than 5 % lower | **FAIL** −8 % / **FAIL** −7 % (B 1.50 m) | pass 0 % / pass −1 % | pass +2 % / pass +3 % | **FAIL** 1.41 m (−6 %) / pass 1.43 m (−5 %), B 1.50 m |
| +x line counts (25 / 40 m) within 3 | pass 12 / 10 of 12, pass 13 / 10 of 13, B 10 / 9 of 13 | pass 12 / 8 of 13, pass 11 / 8 of 12, B 14 / 9 of 16 | **FAIL** 14 / 6 of 15, pass 11 / 6 of 14, B 10 / 6 of 14 | **FAIL** 38 / 24 of 40, pass 35 / 24 of 39, B 34 / 24 of 43 |
| −x line to 40 m on ≥ 45 % of waves | pass 83 % / pass 69 % (B 77 %) | **FAIL** 38 % (5 of 13) / pass 58 % (B 75 %) | pass 67 % / pass 50 % (B 71 %) | pass 63 % / pass 59 %, B 74 % |

- **The pooled take-off depth** is the 90th percentile over all 33 waves, not the seeds' mean, so its sign differs
  from the seeds'. Seed 1 moves it on both arms alike; the bed at the join (x 64–76) is nearly the same on both.
- **The +x line counts fail by having more:** four more waves' lines reach 25 m than on B.
- **The upcoast take-off passes on every seed:** +0.02, −0.01, 0.00 m, pooled 2.56 m against 2.60 m.
- **Health, pooled:** no breaking in the channel seaward of z −60 (0 cell-frames); fastest water 4.21 m/s against
  4.38 m/s; no Froude caps. The second substep fails as B's does: 9.1 % of 11,880 steps against B's 6.8 %.

**The count.** Pooled over the three seeds `shifted` passes 14 of the 22 lines and fails 8; `joined` passes 15 and
fails 7. They fail differently:
- **`joined`:** four bowl lines (ξb, plunging, heights 12 % lower, lines into the bowl), patch frames, the −x peel,
  the second substep.
- **`shifted`:** two bowl lines (ξb by 0.001; lines into the bowl), three of the right-hand peak's lines, each
  narrowly, the +x peel (two waves on seed 2), the −x peel, the second substep.
- Per seed, `shifted` passes 16, 14 and 18 lines and `joined` 14, 15 and 17.

**Pictures** (the GPU sea at his address, Medium, seed 1, midday; the same set as checkpoint 1's still):

![His camera: B, joined and shifted at three moments of one set](his-camera-shifted.jpg)

![From the water: B, joined and shifted](rider-height-shifted.jpg)

### Checkpoint 4 (03:35 UTC): the bowl-whole probe becomes `?canyonMiddle=whole`, and the finalist runs on it

The coordinator reviewed checkpoint 3 and asked for the bowl-whole probe before the long runs, because `shifted`
still loses the end of his main wave: 8 and 3 of 44 lines reach u 72.5 and 80 against B's 11 and 8. It also set
the rule for the pick (below).

**The probe `whole`:** the joined peak with its tip at x 51, its −x arm to x 40 (faded by x 28) and its +x arm to
x 64 (faded by x 76). That leaves 40 m of floor beside the bowl (B 76.5 m, `shifted` 30 m, `joined` 10.5 m; the still
depth 4.9 m or more on the row 100 m from the shore). Run on the same three Medium seas (12 periods each, the CPU sea,
the solver's white; [medium-seeds-table-whole.md](runs/medium-seeds-table-whole.md) has every line per seed and pooled).

**Pooled over the three seeds:**

| Line | B | `joined` | `shifted` | `whole` |
| --- | --- | --- | --- | --- |
| **The bowl** | | | | |
| ξb ≥ 0.50 over u 65–85 (5 m bins) | 0.56, 0.55, 0.55, 0.55 | **FAIL** 0.42, 0.53, 0.50, 0.71 | **FAIL** 0.499, 0.58, 0.57, 0.70 | pass 0.52, 0.55, 0.56, 0.66 |
| Plunging ≥ 20 m, as canyon-b counts it (u 60–95) | 20 m | **FAIL** 15 m | pass 20 m | **FAIL** 15 m |
| The same, on the crest's 20 m alone (u 65–85) | 20 m | 5 m | 15 m | 15 m |
| Onset heights no more than 5 % lower | 1.51 m | **FAIL** 1.33 m (−12 %) | pass 1.44 m (−4.6 %) | pass 1.52 m (+1 %) |
| Lines into the bowl (u 55 / 72.5 / 80) within 3 | 17 / 11 / 8 of 44 | **FAIL** 14 / 5 / 4 of 43 | **FAIL** 13 / 8 / 3 of 44 | pass 17 / 10 / 5 of 43 |
| Onsets on the bowl; at ξb 0.5 or more | 524; 69 % | 416; 59 % | 452; 67 % | 446; 68 % |
| The same waves at the foot of the face, u 65–75 | 1 | 0.89 | 0.97 | 0.99 |
| The same waves at the foot of the face, u 75–88 | 1 | 0.85 | 0.94 | 0.97 |
| Upcoast take-off start depth within 0.05 m | 2.60 m | pass 2.56 m | pass 2.56 m | pass 2.56 m |
| **The middle peak** | | | | |
| Breaks on ≥ 80 % of crests | the channel: 31 of 45 | pass 37 of 45 (82 %) | pass 38 of 46 (83 %) | pass 40 of 43 (93 %) |
| ≥ 55 % start within ±15 m of the tip | | pass 34 of 37 (92 %) | pass 35 of 38 (92 %) | pass 38 of 40 (95 %) |
| Patch frames ≤ 25 % | B's bars: 22 %, 22 % | **FAIL** 32 % | pass 21 % | pass 18 % |
| +x line reaches 25 m on ≥ 55 % | | pass 32 of 37 (86 %) | pass 34 of 38 (89 %) | pass 26 of 40 (65 %) |
| ≤ 50 % of waves 40 m wide after 2 s | B's bars: 74 %, 85 % | pass 42 % | pass 8 % | pass 3 % |
| +x curl peel 40–60°, none under 30° | | pass 44°, lowest 31° | **FAIL** 44°, 2 of 34 under 30° | **FAIL** 45°, 1 of 31 under 30° (14°) |
| −x curl peel 40–60°, none under 30° | | **FAIL** 66°, 2 of 33 under 30° | **FAIL** 73° | **FAIL** 75° |
| Onset faces ≥ 17° at the tip | B's tips: 18.7°, 18.2° | pass 18.6° | pass 18.4° | pass 18.5° |
| Its longest white line, per wave (median) | | 67 m | 48 m | 38 m |
| Its onset height at the tip (median) | | 1.63 m | 1.65 m | 1.70 m |
| **The right-hand peak** | | | | |
| Take-off start depth within 0.05 m | 2.41 m | pass 2.36 m (−0.04) | **FAIL** 2.34 m (−0.07) | pass 2.36 m (−0.05) |
| Tip onset heights no more than 5 % lower | 1.50 m | pass 1.43 m (−5 %) | **FAIL** 1.41 m (−6 %) | **FAIL** 1.42 m (−6 %) |
| +x arm onset heights no more than 5 % lower | 1.18 m | pass 1.20 m | pass 1.20 m | pass 1.19 m |
| +x line counts (25 / 40 m) within 3 | 34 / 24 of 43 | pass 35 / 24 of 39 | **FAIL** 38 / 24 of 40 | pass 36 / 22 of 43 |
| −x line to 40 m on ≥ 45 % of waves | 74 % | pass 59 % | pass 63 % | pass 67 % |
| **Health** | | | | |
| No breaking in the channel seaward of z −60 | 0 | pass 0 | pass 0 | pass 0 |
| Fastest water within 1 m/s of B's | 4.38 m/s | pass 4.21 | pass 4.21 | pass 4.25 |
| No Froude caps in water | 0 | pass 0 | pass 0 | pass 0 |
| No second substep at Medium | 6.8 % of steps | **FAIL** 7.4 % | **FAIL** 9.1 % | **FAIL** 8.9 % |
| **Lines passed of 22** | | 15 | 14 | 17 |

**The energy over the channel** (`bowl-probe.ts`, the 132 s after the spin-up; seeds 1, 2, 3;
[bowl-compare4-s1.md](runs/bowl-compare4-s1.md), [-s2](runs/bowl-compare4-s2.md), [-s3](runs/bowl-compare4-s3.md)):

| Measure | B | `joined` | `shifted` | `whole` |
| --- | --- | --- | --- | --- |
| Wave energy over the channel (x −24…10), kW/m | 4.6, 4.7, 9.8 | 3.2, 3.3, 7.4 | 3.4, 3.3, 7.7 | 3.8, 3.6, 8.2 |
| Its heading (minus is toward the bowl) | −10, −13, −10° | +1, −0.5, +1° | −5, −7, −5° | −7.5, −10, −7° |
| Where the energy divides, 100 m out | x 26, 32, 26 | x −8, −11, −8 | x 3, 1, 2 | x 8, 8, 7 |
| Wave energy over the bowl's crest, kW/m | 3.1, 3.9, 5.8 | 2.4, 2.6, 4.7 | 2.7, 3.1, 5.4 | 2.9, 3.4, 5.6 |
| Mean flow on the channel's floor (x −9…−2), m/s | 0.05, 0.05, 0.04 | 0.09, 0.16, 0.21 | 0.01, 0.13, 0.08 | 0.01, 0.10, 0.06 |

**`whole` per seed** (seed 1, 2, 3):
- **ξb over u 65–85:** pass 0.58, 0.58, 0.60, 0.87; **FAIL** 0.48, 0.56, 0.53, 0.79; pass 0.52, 0.52, 0.55, 0.55.
  Seed 2's first bin is still under the line (B 0.56 there).
- **Plunging:** 15, 15 and 20 m. The pooled count needs every seed's bin at 0.50, so it reads 15 m.
- **Onset heights:** +10 %, 0 % and −6 % (seed 3 alone fails: 1.74 m against 1.86 m).
- **Lines into the bowl:** 3 / 1 / 0 of 14 (B 5 / 2 / 0 of 15); 4 / 3 / 0 of 15 (B 3 / 3 / 3); 10 / 6 / 5 of 14 (B 9 / 6 / 5).
- **The middle breaks** on 86, 100 and 93 % of crests. Its +x line reaches 25 m on 50 % (fail), 67 % and 77 %.
- **The right-hand peak:** take-off depth +0.16 m (fail), 0.00, −0.02 m; tip heights −6 % (fail), −6 % (fail), +2 %.
- **Lines passed:** 16, 16 and 19 of 22.

**The pick, by the coordinator's rule.** Take `whole` if all five hold; they do:
1. its pooled bowl passes ξb in every bin: 0.52, 0.55, 0.56, 0.66;
2. its onset heights pass: +1 %;
3. its lines into the bowl are within 3 of B's: 17 / 10 / 5 against 17 / 11 / 8;
4. its middle breaks on 80 % of crests or more: 93 %;
5. its right-hand peak's lines are no worse than `shifted`'s: four of five pass against two of five, and the tip's
   onsets are 1.42 m against 1.41 m.

**What `whole` costs:** a smaller peak. Its white line grows to 38 m on the median wave, against `shifted`'s 48 m and
`joined`'s 67 m, and its +x line reaches 25 m on 65 % of waves against 89 % and 86 %.

**`whole`'s five pooled fails:**
- plunging by canyon-b's count (15 m: seed 2's first bin at 0.48);
- the right-hand tip's onsets 6 % lower (1.42 m against 1.50 m; the line is 5 %);
- the +x peel (one wave of 31 under 30°, on seed 2);
- the −x peel (75°; every layout fails it, the −x arm is 11 m long);
- the second substep, which B fails too (8.9 % against B's 6.8 %).

**The switch value.** `?canyonMiddle=whole` is in the build (`CANYON_MIDDLE_WHOLE`: tip x 51, reach 11, joined reach 13).
- **Switch off: every pin equal** to 2074edf4, the same 12 seas; `joined`, `rips` and `shifted` hash as before
  ([pins-branch.txt](pins/pins-branch.txt)). Version C and its halved ramp ignore `whole`.
- **`whole` on:** the bed is B's for x ≤ 28 and x ≥ 76, value for value (the bed's test, and [bed-map.txt](runs/bed-map.txt)).
- **The switch is the probe:** its bed, onset, join and bars equal the probe's at 192,480 points (a 1 m grid), and its
  stills are byte for byte the probe's. So the probe's three seeds above stand as the switch's.
- Tests: the bed's new test (46 pass in the file), the simulation's and the switch's; `tsc -b` clean.

**Pictures** (the GPU sea at his address, Medium, seed 1, midday; the same set and sea times as before):

![His camera: B, joined, shifted and whole at three moments of one set](his-camera-four.jpg)

![From the water: B, joined, shifted and whole](rider-height-four.jpg)

![The bed from above: B, joined, shifted, whole](bed-map-four.jpg)

**The finalist runs started on `whole` at 03:27 UTC**, with B on the same seeds: the flow over 1800 s (the rip beside
the bowl, the saddle, the crest angles), Practice, Big seeds 1 and 2, Small, his rule (`barBreak=vb`) at Medium and
Practice, and the catch. The step's cost and the fps follow.

### Checkpoint 5 (03:51 UTC): four points from the coordinator's review of `whole`

The coordinator confirmed `whole` as the pick and asked for four things in the record. All four read the same runs as
checkpoint 4: Medium, seeds 1 to 3, 12 periods each, the CPU sea, the solver's white.

**1. The bowl's height on `whole`: read the same waves, not the pooled onsets.**
- **The same waves at the foot of the face** (`bowl-probe.ts`: each wave's height where the bowl's columns are 2.9 m
  deep, paired with B's wave by its crest's time; 48 to 126 waves per cell):
  - u 65–75: 0.99 of B's height (seeds 1, 2, 3: 0.995, 0.984, 0.998);
  - u 75–88: 0.97 of B's (0.987, 0.955, 0.965).
  - `shifted` reads 0.97 and 0.94 there, and `joined` 0.89 and 0.85.
- **The pooled onset height of +1 % hides a spread:** +10 %, 0 % and −6 % on seeds 1, 2 and 3 (seed 3: 1.74 m against
  1.86 m, a fail on its own). An onset height is the median over whichever columns broke, so it moves when the
  breaking section changes length. The paired number above does not.

**2. Why the bowl has fewer onsets (524 on B, 446 on `whole`): the white reaches the bowl's far end on fewer waves.**
An onset is a column of the crest turning white. Counted per column and per wave (onsets in one column less than 5 s
apart are one wave; "on the crest" = the first white is 35 m or more from the shore):

| Onsets over u 65–85, three seeds | B | `joined` | `shifted` | `whole` |
| --- | --- | --- | --- | --- |
| All onsets | 524 | 416 | 452 | 446 |
| Wave-columns turning white on the crest | 357 | 275 | 282 | 301 |
| Wave-columns turning white only at the shore's break | 102 | 96 | 111 | 106 |
| Repeats (the white starts again in the same wave and column) | 65 | 45 | 59 | 39 |
| On the crest, by 5 m of u (65 / 70 / 75 / 80) | 126 / 117 / 77 / 37 | 97 / 92 / 68 / 18 | 115 / 97 / 57 / 13 | 120 / 103 / 63 / 15 |
| Those start, m from the shore | 64.5 / 61.5 / 59.5 / 53.5 | 60.5 / 58.5 / 55.5 / 51.5 | 63.5 / 60.5 / 57.5 / 53.5 | 64.5 / 61.5 / 58.5 / 53.5 |
| Their still depth, m | 1.47 / 1.46 / 1.51 / 1.67 | 1.31 / 1.29 / 1.28 / 1.47 | 1.41 / 1.42 / 1.38 / 1.41 | 1.46 / 1.49 / 1.44 / 1.47 |
| Their height, m | 1.56 / 1.58 / 1.66 / 1.71 | 1.49 / 1.48 / 1.37 / 1.40 | 1.51 / 1.48 / 1.61 / 1.69 | 1.54 / 1.53 / 1.66 / 1.63 |

- **It is a shorter breaking section, at the far end.** The crest turns white in 301 wave-columns against 357 (−16 %).
  The near half (u 65–75) keeps 223 of 243 (−8 %). The far half (u 75–85) keeps 78 of 114 (−32 %), and the last 5 m
  keeps 15 of 37. This is the same loss as the lines into the bowl (5 of 43 reach u 80 against 8 of 44).
- **It is not later onsets.** Where the crest still breaks it starts at the same place as on B: within 1 m of the same
  distance from the shore, and within 0.07 m of the same depth over u 65–80. (`joined` is the layout that moved them:
  3 to 4 m further in and 0.16 to 0.23 m shallower.) The few breaks left in the last 5 m start 0.20 m shallower.
- **The shore's break is unchanged** (106 against 102).
- **26 fewer repeats** (39 against 65): the white starts again less often inside one wave.
- Per seed, wave-columns on the crest: 77 against 94, 68 against 93, and 156 against 170.

**3. The probe runs' labels.** The three `whole` seeds here ran as the probe (`--middle joined` with the bar swept to
x 51, reach 11, joined reach 13) before the switch value existed, so their headers named `canyonMiddle=joined`.
- The tables' headings now carry the sweep and the bed it equals:
  [medium-seeds-table-whole.md](runs/medium-seeds-table-whole.md), [probes-table.md](runs/probes-table.md) and
  [screen-table.md](runs/screen-table.md).
- The swept runs' saved JSON gained a `sweep` field (`whole-medium-s1…3`, `wide-medium-s1`, `joined-alt-medium-s1`,
  `rips-alt-medium-s1`); their text headers always named it. `frame-probe.ts` writes it from now on, and
  `pass-table.mjs` prints it.
- **How to read any run here:** `canyonMiddle=joined` with a sweep is a probe, not `joined`. Swept to
  `x=51,reach=11,joinedReach=13` it is the bed of `?canyonMiddle=whole`, point for point (checkpoint 4). Swept to
  `x=41,reach=11,joinedReach=23` it is the bed of `?canyonMiddle=shifted`.
- The finalist's runs below use the switch itself (`?canyonWaves=true&canyonMiddle=whole`).

**4. The middle peak's ride, for his pick.** The further the peak sits from the bowl, the shorter its bar and its wave:

| The middle peak (solver's white) | `joined` | `shifted` | `whole` |
| --- | --- | --- | --- |
| Breaks on | 37 of 45 crests (82 %) | 38 of 46 (83 %) | 40 of 43 (93 %) |
| The white line's longest reach along the shore, per wave: median (10th–90th) | 66 m (39–76) | 47 m (29–57) | 37 m (22–48) |
| The same, per seed (median) | 66, 66, 71 m | 46, 49, 48 m | 36, 38, 40 m |
| The +x line reaches 25 m from the tip | 32 of 37 (86 %) | 34 of 38 (89 %) | 26 of 40 (65 %) |
| The same, per seed | 10 of 11, 12 of 14, 10 of 12 | 10 of 11, 12 of 14, 12 of 13 | 6 of 12, 10 of 15, 10 of 13 |
| The +x line reaches 15 m from the tip | 36 of 37 | 37 of 38 | 36 of 40 |
| The +x line's end from the tip, median | 38 m | 36 m | 26 m |
| Where the bar's +x arm ends (its reach and its fade) | 45 m | 35 m | 25 m |
| The −x line's end from the tip, median | 24 m | 15 m | 16 m |
| The peak stays white for, per wave (median) | 14.8 s | 14.0 s | 12.5 s |
| The +x curl's peel (median) | 44° | 44° | 45° |
| Onset height at the tip (median) | 1.63 m | 1.65 m | 1.70 m |
| Onset face at the tip (median) | 18.6° | 18.4° | 18.5° |

- **`whole`'s wave is as tall and as steep at the take-off, and breaks on more crests.** Its line is about half
  `joined`'s length, and the +x line runs out where the bar does, 25 m from the tip.
- The pooled table in checkpoint 4 gives 67, 48 and 38 m for the longest line: those are the seeds' medians averaged.
  Over all the waves pooled the medians are 66, 47 and 37 m.

### Checkpoint 6 (05:20 UTC): the finalist on `whole`: every line, the catch, the flow, the step, the frame rate, and the foam comb

The finalist's runs ended at 05:02 UTC, and the timing window ran from 05:02 to 05:16 on a quiet machine. Everything
here is `?canyonWaves=true&canyonMiddle=whole` against B on the same seeds and the same code. The four layouts under
his own settings (his Practice sea with his breaking rule) follow in checkpoint 7.

**1. The frame probe's 22 lines at every sea** (12 periods a sea, the CPU sea, the solver's white;
[finalist-table-whole.md](runs/finalist-table-whole.md) has every line per seed with B's number beside it). "B too"
marks a line B itself fails on the same seas.

| Line | Medium, seeds 1–3 (checkpoint 4) | His Practice sea, seed 1 | Big, seeds 1–2 | Small, seed 1 | His rule (`barBreak=vb`), Medium, seeds 1–3 |
| --- | --- | --- | --- | --- | --- |
| **Neighbours** | | | | | |
| Upcoast take-off start depth within 0.05 m | pass 2.56 m (−0.04) | pass 2.34 m (0.00) | pass 3.46 m (0.00) | pass 1.92 m (+0.02) | pass 2.14 m (0.00) |
| Lines into the bowl (u 55 / 72.5 / 80) within 3 | pass 17 / 10 / 5 of 43 (B 17 / 11 / 8 of 44) | **FAIL** 6 / 4 / 4 of 19 (B 10 / 8 / 6 of 23) | pass 19 / 15 / 13 of 31 (B 20 / 18 / 16) | pass 2 / 1 / 0 of 11 (B the same) | **FAIL** 13 / 11 / 7 of 43 (B 17 / 17 / 15 of 49) |
| Bowl ξb ≥ 0.50 over u 65–85 | pass 0.52–0.66 | pass 0.58–0.60 | pass 0.61–0.62 | **FAIL** 0.13–0.46, B too (0.28–0.77) | pass 0.54–0.66 |
| Bowl plunging ≥ 20 m (25 m at Big) | **FAIL** 15 m (B 20 m) | pass 25 m | **FAIL** 20 m, B too (20 m) | **FAIL** 0 m, B too (0 m) | pass 20 m |
| Bowl onset heights no more than 5 % lower | pass 1.52 m (+1 %) | **FAIL** 1.68 m (−11 %) | pass 2.30 m (−3 %) | **FAIL** 1.20 m against 1.27 m (−5.2 %) | pass 1.50 m (−3 %) |
| Downcoast take-off start depth within 0.05 m | pass 2.36 m (−0.05) | pass 3.13 m (−0.02) | pass 3.43 m (+0.02) | **FAIL** 1.70 m (−0.07) | **FAIL** 1.90 m (−0.14) |
| Downcoast tip onset heights no more than 5 % lower | **FAIL** 1.42 m (−6 %) | pass 2.45 m (0 %) | pass 2.51 m (+1 %) | pass 1.03 m (+1 %) | **FAIL** 1.42 m (−9 %) |
| Downcoast +x arm onset heights no more than 5 % lower | pass 1.19 m (+1 %) | pass 2.14 m (0 %) | pass 2.17 m (−1 %) | pass 0.88 m (0 %) | pass 1.27 m (−5 %) |
| Downcoast +x line counts (25 / 40 m) within 3 | pass 36 / 22 of 43 (B 34 / 24) | pass 13 / 13 of 13 | pass 27 / 23 of 30 (B 26 / 26) | pass 12 / 9 of 12 (B 10 / 7 of 15) | **FAIL** 32 / 17 of 42 (B 26 / 11 of 44: more lines, not fewer) |
| Downcoast −x line to 40 m on ≥ 45 % of waves | pass 67 % (B 74 %) | **FAIL** 4 of 13 (B 13 of 13) | pass 16 of 30 (B 25 of 30) | pass 8 of 12 (B 5 of 15) | **FAIL** 33 %, B too (32 %) |
| **The middle** | | | | | |
| Breaks on ≥ 80 % of crests | pass 40 of 43 (93 %) | pass 13 waves on 12 crests | pass 35 of 42 (83 %) | **FAIL** 10 of 15 (67 %) | pass 39 of 44 (89 %) |
| ≥ 55 % start within ±15 m of the tip | pass 95 % | pass 13 of 13 | pass 89 % | pass 9 of 10 | pass 95 % |
| Patch frames ≤ 25 % | pass 18 % | pass 8 % | pass 13 % | pass 18 % | pass 19 % |
| +x line reaches 25 m on ≥ 55 % of waves | pass 26 of 40 (65 %) | pass 12 of 13 | pass 25 of 35 (71 %) | pass 6 of 10 | **FAIL** 4 of 39 (10 %) |
| ≤ 50 % of waves 40 m wide after 2 s | pass 3 % | pass 46 % | pass 41 % | pass 0 % | pass 0 % |
| +x curl peel 40–60°, none under 30° | **FAIL** 45°, 1 of 31 under 30° | **FAIL** 37° (4 waves) | **FAIL** 37°, lowest 31° | pass 53° | **FAIL** 74° |
| −x curl peel 40–60°, none under 30° | **FAIL** 75° | **FAIL** 75° | **FAIL** 58°, 1 of 25 under 30° | **FAIL** 75° | **FAIL** 75° |
| Onset faces ≥ 17° at the tip | pass 18.5° | pass 18.6° | pass 20.1° | pass 18.3° | pass 19.8° |
| **The channel and health** | | | | | |
| No breaking in the channel seaward of z −60 | pass 0 | pass 0 | **FAIL** 5799 cell-frames (point 3) | pass 0 | pass 0 |
| Fastest water within 1 m/s of B's | pass 4.25 m/s (B 4.38) | pass 4.57 (B 4.11) | pass 5.55 (B 5.53) | pass 2.68 (B 3.04) | pass 4.28 (B 4.30) |
| No Froude caps in water | pass 0 | pass 0 | pass 0 | pass 0 | pass 0 |
| No second substep (the line is Medium's) | **FAIL** 8.9 % of steps, B too (6.8 %) | **FAIL** 61.3 %, B too (53.6 %) | **FAIL** 89.0 %, B too (87.4 %) | pass 0 | **FAIL** 3.1 %, B too (3.0 %) |
| **Lines passed of 22** | 17 | 16 | 17 | 16 | 13 |

- Per seed: Big 16 and 18; his rule at Medium 13, 15 and 14.
- "13 waves on 12 crests": a crest that turned white twice counts as two waves.
- The take-off start depth is the 90th percentile over 9 to 12 waves a seed, so one wave more or less moves it. On his
  rule's seed 2 the upcoast depth reads 1.92 m against 2.42 m (12 waves against 9); pooled it is 2.14 m on both.

**Reading it:**
- **The upcoast take-off holds at every sea:** within 0.04 m of B's.
- **The bowl keeps its steepness and loses height at its far end, most on his narrow-band Practice sea.**
  - ξb passes wherever B's does.
  - On Practice the onsets are 11 % lower and 6 / 4 / 4 lines reach into the bowl against 10 / 8 / 6.
  - The same waves at the foot of the face on Practice (`bowl-probe.ts`, seed 1, the default rule; 72 to 112 pairs a
    band; [bowl-compare-practice-s1.md](runs/bowl-compare-practice-s1.md)): 1.03 of B's height at u 55–65, 0.98 at
    u 65–75 and **0.90 at u 75–88**. On Medium those were 0.99 and 0.97 (checkpoint 5).
  - So the far end's loss is about three times larger on the sea he rides than on the Medium seas the layout was
    picked on. Checkpoint 7 measures all four layouts there.
- **The right-hand peak's line toward the channel is shorter.** Its −x line reaches 40 m on 4 of 13 Practice waves
  against 13 of 13, and on 16 of 30 Big waves against 25 of 30. On Medium it is 67 % against 74 %. The middle bar's
  fade ends at x 76, where B has open floor.
- **Under his rule at Medium the middle is a short crumble.** Its white line is 23 m long on the median wave (8 to
  37 m), stays 9.3 s, and its +x line reaches 25 m on 4 of 39 waves. The +x peel reads 74°: the line whitens nearly at
  once along its length. ([his-rule-medium-table.md](runs/his-rule-medium-table.md).)
- **Under his rule at Medium the right-hand peak breaks up more.** Patch frames 58 % against 30 %; longest white line
  46 m against 60 m; tip onsets 1.42 m against 1.56 m; take-off start 0.14 m shallower.

**The middle peak on `whole`, sea by sea** (the solver's white; medians):

| Sea | Breaks on | Longest white line (10th–90th) | +x line reaches 25 m | White for | Tip onset height | Tip onset face |
| --- | --- | --- | --- | --- | --- | --- |
| Medium, seeds 1–3 | 40 of 43 crests | 37 m (22–48) | 26 of 40 | 12.5 s | 1.70 m | 18.5° |
| His Practice sea, seed 1 | 13 waves on 12 crests | 44 m (40–48) | 12 of 13 | 15.8 s | 2.28 m | 18.6° |
| Big, seeds 1–2 | 35 of 42 | 45 m (7–48) | 25 of 35 | 12.5 s | 2.62 m | 20.1° |
| Small, seed 1 | 10 of 15 | 32 m (20–42) | 6 of 10 | 12.8 s | 1.47 m | 18.3° |
| His rule, Medium, seeds 1–3 | 39 of 44 | 23 m (8–37) | 4 of 39 | 9.3 s | 1.65 m | 19.8° |
| His rule, his Practice sea, seed 1 | 13 waves on 12 crests | 40 m (30–44) | 4 of 13 | 15.5 s | 2.35 m | 21.1° |

**2. The catch: FAIL by its number, 31 of 52 set tries against the line's 33 (B 35).**
`catch-probe.ts` at the upcoast take-off, the four riders (good, early, late, lift) on each sea's set waves (the top
third by face at the start): Medium seeds 1 and 2 and Big seed 1, as canyon-b counted its 35 of 52.

| Sea | B | `whole` |
| --- | --- | --- |
| Medium, seed 1 (4 sets) | 5 of 16 | 5 of 16 |
| Medium, seed 2 (4 sets) | 16 of 16 | 16 of 16 |
| Big, seed 1 (5 sets) | 14 of 20 | 10 of 20 |
| All | 35 of 52 | **31 of 52** |

- **Medium is identical**, rider for rider.
- **Three of Big's four lost rides are a change in which wave counts as a set.** The wave placed at 136.9 s has a
  2.27 m face at the start against 2.30 m on B. That drops it from the top third, and the 2.29 m wave at 94.8 s takes
  its place. No rider catches that wave on either bed (three are left on the crest and one falls popping up). On B
  the 136.9 s wave gave three rides, and it gives the same three on `whole`, uncounted.
- **The fourth is a real one:** on the set at 152.0 s the early rider falls in the pop-up on `whole` and rides on B
  (the pop 0.43 s after the crest against 0.47 s, on a 20° face on both).
- **On the same waves:** on B's own five Big sets `whole` rides 13 of 20 against 14, and over all 14 Big waves 25 of
  56 against 26. Counted that way the three seas give 34 of 52.
- An earlier `whole` catch run in this round was made with a stale probe bundle that ignored the switch; it is
  discarded and these runs print `middle whole` in their headers.

**3. The channel at Big: the floor beside the bowl turns white, and B's own floor does too.**
The frame probe counts breaking on the flat floor (no bar, 4 m deep or more, seaward of z −60). Its "channel" region
ends at the middle bar, so it is x −24…10 on B and x −24…40 on `whole` and the two counts are not the same stretch.
The probe now also prints the floor by 5 m of x (Big, seed 1, 12 periods, 672 frames):

| Floor between the two outer bars | B | `whole` |
| --- | --- | --- |
| Where it breaks | x 15 to 65 (the half toward the right-hand peak) | x −5 to 30 (the 35 m beside the middle bar) |
| Breaking cell-frames there | 3969 | 4329 |
| Frames with breaking, the busiest 5 m | 32 | 75 |
| Longest white run along the shore | 47 m | 30 m |
| Any floor, the whole sea | 5762 | 6142 |

- At Big the sets break across B's channel already; `whole` moves that white from B's +x half to the floor left
  beside the bowl, and it is there in about twice as many frames.
- At Medium, Small and his rule's Medium there is none on either bed. On Practice there are 278 cell-frames on
  `whole` and 275 on B, none in the channel region.

**4. The flow over 1800 s: pass, with one line at its limit** (`crest-current.ts`, Medium, seed 1, the CPU sea; mean
flow per cell over each region's wet cells, per 100 s; [current-whole-1800.txt](runs/current-whole-1800.txt),
[current-b-1800.txt](runs/current-b-1800.txt)).

| Line | Result | `whole` | B |
| --- | --- | --- | --- |
| Mean flow ≤ 1.0 m/s | pass | largest window 0.70 m/s (over the middle bar, 1100–1200 s) | largest 0.59 m/s (the bowl) |
| Steady by 1200 s | pass | no region's flow grows after 1200 s but the saddle's, +0.03 m/s, and it falls through its last windows | |
| Take-off Hs drift ≤ 10 % | pass | −2.5 % (the first 600 s to the last 600 s) | −3.1 % |
| Edge chevrons within 1° | **FAIL by 0.02°**, toward the smaller | +x edge, inner band: 15.66° | 16.68° |
| Fastest water; Froude caps | pass | 4.98 m/s; 0 | 5.38 m/s; 0 |

- **By region, the largest 100 s mean** (`whole` against B): the channel 0.28 against 0.31 m/s; the floor beside the
  bowl 0.34 against 0.37; the upcoast take-off 0.36 against 0.50; the middle bar 0.70 against 0.50 (B's open floor
  there); the saddle 0.48 against 0.57; the bowl 0.65 against 0.59.
- **Steadiness, the mean of 600–1200 s against 1200–1800 s on `whole`:** the middle bar 0.51 to 0.49 m/s; the saddle
  0.34 to 0.37; the floor beside the bowl 0.28 to 0.12; the bowl 0.48 to 0.40; the take-off 0.30 to 0.24.
- **No rip beside the bowl stronger than B's.** The floor's flow toward the sea is 0.13 m/s at most against B's 0.21.
- **A set along the shore toward the right-hand peak is new.** Over the middle bar the mean flow runs toward +x at 0.29
  to 0.51 m/s from 800 s to the end, where B's open floor reads −0.11 to +0.12. At the upcoast take-off B drifts toward
  −x at 0.27 to 0.48 m/s between 600 and 1300 s; on `whole` that is −0.13 to +0.11. One seed.
- **Take-off Hs**, as the ratio to the same x inside the relaxation zone: 1.226 to 1.195 on `whole`, 1.226 to 1.188
  on B. Window by window `whole` is within 5.9 % of B.
- **Chevrons** (twice the crest's angle at x −188 and x 188, the first 600 s, 182 to 1463 crest lines a cell): seven
  of the eight band-and-edge cells are within 0.28° of B's at the median. The eighth, the inner band at the +x edge,
  is 1.02° smaller. The line says within 1°, so it fails by its number, on the side of straighter crests.

**5. The step and the frame rate: pass** (the quiet window, 05:02 to 05:16 UTC; no other solver, test or browser).
- **The step** (`step-bench.ts`, Medium, 300 steps of 1/30 s, the CPU solver, 180,400 cells, B and `whole`
  interleaved, two rounds; [step-bench-b-1.txt](runs/step-bench-b-1.txt) and beside it):
  - B: median 55.98 and 56.19 ms; mean 74.34 and 74.37 ms.
  - `whole`: median 56.14 and 56.25 ms; mean 73.58 and 73.51 ms.
  - +0.2 % at the median and −1.1 % at the mean. The line is within 5 %.
- **The frame rate** (`fps-pair.mjs`: his full address, High, a 1512 by 982 window at DPR 2, so a 2611 by 1422 canvas;
  frame limit 60 on the 120 Hz display; the GPU sea; 10 s samples; page loads in the order B, `whole`, `whole`, B;
  [fps-pair.txt](runs/fps-pair.txt)):

| View | B: drawn fps | Sea rate | CPU ms a frame (median / 95th) | `whole`: drawn fps | Sea rate | CPU ms a frame |
| --- | --- | --- | --- | --- | --- | --- |
| His camera, glow off (the line) | 60, 60 | 1.001, 1.001 | 1.2 / 1.6, 1.3 / 1.7 | 60, 60 | 1.000, 1.001 | 1.3 / 1.6, 1.3 / 1.7 |
| His camera, glow on | 60, 60 | 1.001, 1.000 | 1.4 / 1.9, 1.3 / 2.0 | 60.1, 60 | 1.001, 1.000 | 1.4 / 2.0, 1.3 / 1.9 |
| Ride camera, glow off | 60, 60.1 | 1.001, 0.999 | 1.6 / 2.0, 1.6 / 2.0 | 60, 60 | 1.000, 1.000 | 1.6 / 1.9, 1.7 / 2.0 |
| Ride camera, glow on | 60, 60 | 1.000, 0.998 | 1.7 / 2.1, 1.7 / 2.0 | 60, 60 | 1.002, 1.001 | 1.7 / 2.0, 1.7 / 2.0 |

  - His camera is the Wave Lab on his Practice sea at round G13's fitted eye; the ride camera is Surf, the Canyon,
    Medium, paddled out. The sea guard stayed at step 0 in every sample.
  - Frame gaps: 16.7 ms at the median and 17.0 to 25.2 ms at the 95th percentile on both layouts, none over 26.1 ms
    (a 60 fps limit on a 120 Hz display steps in 8.3 ms).

**6. The foam comb on the sand at Big: it is `?foamBody=band`'s drawn band, and B has it too.**
At Big on `whole`, his camera shows a comb of foam fingers on the dry sand under the middle peak (sea time 339.7 s in
[his-camera-big.jpg](his-camera-big.jpg)). No fix was made; this is what draws it.

![The comb with his address's switches off one at a time](foam-comb-switches.jpg)

- **The layer.** On that frame, his address with one switch removed at a time: the comb is gone without
  `foamBody=band` and with every look switch off; it stays without `thinFoam`, without `foamAlbedo` and without
  `seeThrough`. So it is the roller band drawn by crest (round G11, `src/wave/drawnBand.ts`), not the thin foam, the
  foam's colour or the see-through water.
- **What it is in the band's table** (`comb-scan.mjs` reads the drawn roller table from the sea's snapshot). At
  339.7 s the band's entries at x 45 to 66 have their crest 11 to 15 m past the still shoreline, at the run-up's edge,
  and are 5 to 48 m long from crest to toe; the band's other entries at the shore on that frame are 4.5 to 6.7 m.
  Neighbouring columns read 45.5, 11.0, 26.0, 17.6, 48.5, 17.5 and 24.1 m: the comb's teeth. The longest ones' toes
  lie on sand 1.8 m above the water.
- **B has it at its own bars.** The same scan on B, the same Big sea and the same 150 s (751 steps of 0.2 s; a
  "finger" is a band entry whose toe lies 5 m or more past the water's edge in its column):

| Steps with a finger (with fingers in 5 columns or more) | B | `whole` |
| --- | --- | --- |
| Anywhere | 246 of 751 (33 %) | 345 of 751 (46 %) |
| The upcoast bar's and the bowl's shore (x −180…−24) | 20 % (5 %) | 19 % (9 %) |
| The channel's shore (x −24…28) | 0 | 0 |
| The middle (x 28…76) | 4 % (0 %) | 23 % (8 %) |
| The right-hand peak's shore (x 76…180) | 15 % (6 %) | 17 % (7 %) |
| The longest entry | 262 m (x −73.5, at 383.9 s) | 178 m (x 54.5, at 391.3 s) |

![B at Big: the same foam on the sand at its own bars](foam-comb-b.jpg)

- **So it is an old fault of the band on the sand, and the middle brings it into the centre of his view.** B shows
  combs at the right-hand peak's shore and the bowl's shore, and one streak 262 m long up the beach.
- **At his Practice sea the middle shows none.** The same scan on Practice (150 s): no finger at the middle or the
  channel on either layout; 3 % of steps at the upcoast bar's far shore on both (entries up to 8.4 m long), and 1 % at
  the right-hand peak's.
- **A cause in the builder, shown without a sea** (`band-reach.ts`): two lenses on one crest in one column, the
  younger one shoreward of the older, lengthen the drawn band by their distance apart at every build, without limit.
  With 0.5 m between them the band grows 0.5 m a build: 2.5 m a second at five builds a second and 30 m a second at
  sixty. With the lenses level, or with the younger one alone, it does not grow.
  - The path: a piece younger than the white the band remembers on its crest takes that white's reach
    (`applyClock`: its toe at its own crest line plus the remembered reach). The merged crest's reach is then
    measured from the older piece's crest line (`remember`), so it comes out longer by the two lines' distance, and
    the next build starts from the longer reach.
  - Whether this is the path the game takes at the run-up was not read from the worker: the scan sees the table,
    not the lenses. It fits what the table shows (lengths that differ column by column at a stalled front).
- Scans: [comb-whole-big.json](runs/comb-whole-big.json), [comb-b-big.json](runs/comb-b-big.json), and the two
  Practice ones beside them.

**Pictures of the finalist** (the GPU sea at his address, seed 1, midday, his camera):

![His camera at Big: B above, whole below](his-camera-big.jpg)

![His camera on his Practice sea: B above, whole below](his-camera-practice.jpg)

### Checkpoint 7 (05:57 UTC): his settings on all four layouts, and what the round leaves open

The coordinator's direction (04:23 UTC): his own settings decide his pick, so B and the three layouts are compared
under them. Everything in point 1 is **his Practice sea (Hs 1.4 m, Tp 12 s) with his breaking rule (`barBreak=vb`),
seeds 1, 2 and 3, 12 periods a seed, the CPU sea, the solver's white**. The whole table, pooled and then seed by seed,
is [his-settings-table.md](runs/his-settings-table.md) (`his-table.mjs`); the ruling's lines per layout are in
[his-settings-lines.md](runs/his-settings-lines.md) (`pass-table.mjs`).

**1. The table.** Three seeds pooled; a bracket gives seeds 1, 2, 3. A verdict is the ruling's line, never moved.

| | B | `joined` | `shifted` | `whole` |
| --- | --- | --- | --- | --- |
| **The bowl** | | | | |
| The same waves at the foot of the face, u 55–65 (306 pairs) | 1 | 0.97 (0.96, 0.98, 0.97) | 1.00 (1.01, 1.00, 1.00) | 1.01 (1.03, 1.01, 1.00) |
| The same, u 65–75 (302 pairs) | 1 | 0.90 (0.88, 0.90, 0.91) | 0.97 (0.96, 0.97, 0.97) | 0.99 (0.99, 0.98, 0.98) |
| The same, u 75–88 (186 pairs) | 1 | 0.85 (0.82, 0.86, 0.85) | 0.91 (0.87, 0.92, 0.94) | 0.93 (0.91, 0.95, 0.96) |
| Onset heights on the crest no more than 5 % lower | 1.75 m (691 onsets) | **FAIL** 1.66 m (−5.2 %) | pass 1.67 m (−4.2 %) | pass 1.67 m (−4.6 %) |
| ξb ≥ 0.50 by 5 m (u 65, 70, 75, 80) | 0.57, 0.57, 0.57, 0.49 | **FAIL**, B too: 0.57, 0.59, 0.59, 0.497 | pass 0.56, 0.58, 0.58, 0.53 | **FAIL**, B too: 0.57, 0.58, 0.57, 0.47 |
| Plunging ≥ 20 m | 15 m | **FAIL**, B too: 15 m | pass 20 m | **FAIL**, B too: 15 m |
| Lines into the bowl (u 55 / 72.5 / 80) within 3 | 22 / 22 / 22 of 53 | **FAIL** 22 / 19 / 16 of 51 | **FAIL** 22 / 20 / 18 of 47 | pass 20 / 20 / 19 of 49 |
| The u 80 count as a share of the layout's own waves | 42 % | 31 % | 38 % | 39 % |
| Breaking section: crest breaks, near half (u 65–75) / far half (u 75–85) | 327 / 249 | 318 / 223 (−3 % / −10 %) | 311 / 220 (−5 % / −12 %) | 323 / 220 (−1 % / −12 %) |
| Upcoast take-off start depth within 0.05 m | 2.45 m | pass 2.47 m | pass 2.48 m | pass 2.46 m |
| **The middle** | | | | |
| Breaks on ≥ 80 % of crests | the channel: 36 of 45 | pass 39 waves on 36 crests | pass 40 on 36 | pass 38 on 36 |
| ≥ 55 % start within ±15 m of the tip | | pass 95 % | pass 98 % | pass 100 % |
| The white line's growth: longest per wave, median (10th–90th) | | 60 m (32–70) | 45 m (36–52) | 37 m (28–43) |
| +x line reaches 25 m on ≥ 55 % of waves | | pass 29 of 39 (74 %) | pass 32 of 40 (80 %) | **FAIL** 9 of 38 (24 %) |
| White for (median) | | 14.8 s | 13.5 s | 14.0 s |
| Patch frames ≤ 25 % | | **FAIL** 46 % | **FAIL** 39 % | **FAIL** 30 % |
| +x curl peel 40–60° | | pass 60° | **FAIL** 69° | **FAIL** 75° |
| −x curl peel 40–60° | | **FAIL** 67° | **FAIL** 75° | **FAIL** 74° |
| Tip onsets: height, face | | 2.08 m, 21.3° | 2.11 m, 20.5° | 2.01 m, 20.6° |
| **The right-hand peak** | | | | |
| Tip onset heights no more than 5 % lower | 1.88 m | pass 1.82 m (−3 %) | **FAIL** 1.76 m (−6 %) | **FAIL** 1.72 m (−8 %) |
| +x arm onset heights no more than 5 % lower | 1.79 m | **FAIL** 1.68 m (−6 %) | pass 1.72 m (−4 %) | pass 1.72 m (−4 %) |
| Its longest white line, median (10th–90th) | 96 m (69–114) | 84 m (30–107) | 81 m (41–112) | 87 m (41–111) |
| Patch frames | 28 % | 54 % | 59 % | 60 % |
| −x line to 40 m on ≥ 45 % of waves (its exit) | 29 of 38 (76 %) | **FAIL** 14 of 44 (32 %) | **FAIL** 15 of 41 (37 %) | **FAIL** 17 of 41 (41 %) |
| +x line counts (25 / 40 m) within 3 | 31 / 22 of 38 | **FAIL** 35 / 28 of 44 (more) | pass 32 / 25 of 41 | **FAIL** 31 / 26 of 41 (more) |
| Take-off start depth within 0.05 m | 2.70 m | pass 2.70 m | pass 2.66 m | pass 2.66 m |
| **Health** | | | | |
| Breaking in the channel seaward of z −60 | 0 | pass 0 | pass 0 | pass 0 |
| Steps with a second substep | 13.8 % | **FAIL**, B too: 12.6 % | **FAIL**, B too: 13.1 % | **FAIL**, B too: 13.3 % |
| Fastest water within 1 m/s of B's | 4.08 m/s | pass 4.14 | pass 4.48 | pass 4.65 |
| **Lines passed of the 22 the frame probe reads** (seeds 1, 2, 3) | | 12 (14, 14, 15) | 15 (17, 14, 15) | 12 (14, 15, 14) |

- **Lines into the bowl:** the line counts whole waves, and the layouts count different numbers of waves (47 to 53),
  so the verdict stands as counted and the share of each layout's own waves is under it. By seed the u 80 share is
  50, 43, 27 % on B; 32, 36, 28 % on `joined`; 56, 43, 13 % on `shifted`; 47, 33, 33 % on `whole`.
- **ξb's last bin** (u 80–85) fails on B itself: 0.55, 0.57 and 0.28 by seed. On seed 3 every layout reads 0.19 to
  0.31 there.
- **Onset heights by seed:** seed 1 is −9, −10 and −10 %; seeds 2 and 3 are −3 to 0 %. The paired rows above are the
  same waves, so they are the ones to read.
- **The right-hand tip by seed** (`whole`): 0, −7 and −15 %.

**Reading it:**
- **The bowl's ordering holds on every seed: `joined`, then `shifted`, then `whole`.** At the bowl's far end `whole`
  keeps 0.93 of B's height at the foot, `shifted` 0.91 and `joined` 0.85. Through the crest's first half they keep
  0.99, 0.97 and 0.90.
- **`whole`'s cost under his rule is its own wave.** Its white line is 37 m long and its +x line reaches 25 m on a
  quarter of the waves (4, 2 and 3 of 12 or 13 by seed). `shifted`'s is 45 m and reaches it on 80 %.
- **`shifted` costs the bowl 2 to 3 % more than `whole` at the far end,** and it fails the lines-into-the-bowl count
  by one wave (18 against 22 at u 80; 38 % of its waves against B's 42 %).
- **The right-hand peak pays about the same on all three:** twice the patch frames and half the exits toward the
  channel. This is under his rule. Under the default rule at Medium the cost is smaller: patch frames 22 % on B and
  31, 31 and 29 % on `joined`, `shifted` and `whole`; exits 74 % and 59, 63 and 67 %
  ([medium-four-table.md](runs/medium-four-table.md), the Medium runs of checkpoints 2 to 4 in the same four columns).
- **The coordinator's review of this table (between 05:51 and 05:54 UTC) moves the recommendation to him from `whole`
  to `shifted`:**
  under his settings its middle wave runs and its bowl costs almost the same.

**Pictures at his settings** (his address with `barBreak=vb`, the GPU sea, seed 1, midday; one set wave):

![His camera: B, joined, shifted and whole at three moments of one set](his-camera-practice-four.jpg)

![From the water at 362.6 s: B, joined, shifted and whole](rider-height-practice-four.jpg)

- From his camera the dark channel beside the bowl is narrowest on `joined` and widest on `whole`; the pale bar and
  its white sit further right with each step.
- From the water (top row: from the channel beside the bowl; bottom row: from his line-up, long lens) `joined` shows
  a white line across the middle joined to the right-hand peak's; `shifted` a shorter one, further off; `whole` the
  smallest.

**2. The third readout peak** (`readout-probe.ts`: each peak's breaker and peel read once a second over 9 periods and
worded as the Wave Lab's card words them; one seed a sea; [readout-whole-vb-practice-s1.txt](runs/readout-whole-vb-practice-s1.txt)
and beside it). The card follows the view, and `whole` adds a third stretch of shore to it, x 28 to 76.

| What the card says, share of readings | His settings: B | His settings: `whole` | Medium, default rule: B | Medium, default rule: `whole` |
| --- | --- | --- | --- | --- |
| **The middle peak:** a right (toward the channel) | | 84 % (37°) | | 30 % (39°) |
| closes out | | 13 % | | 45 % |
| waiting for a wave | | 3 % | | 23 % |
| **The upcoast peak:** closes out | 44 % | 34 % | 53 % | 46 % |
| a right / a left / a peak | 51 / 1 / 4 % | 58 / 6 / 2 % | 25 / 22 / 0 % | 35 / 12 / 3 % |
| **The right-hand peak:** closes out | 66 % | 69 % | 32 % | 42 % |
| a right / a left / a peak | 11 / 7 / 16 % | 8 / 14 / 9 % | 3 / 61 / 4 % | 21 / 36 / 0 % |

- His settings are his Practice sea with his rule, seed 1, 108 readings; Medium is seed 1, 99 readings.
- **The middle reads as a right** (its −x arm, toward the channel beside the bowl): 84 % of the time under his
  settings. Its +x arm, which runs into the right-hand bar, reads cleanly in 1 % of readings at most.
- **The upcoast peak's card is no worse:** "closes out" 34 % against 44 %, and 46 % against 53 %.
- **The right-hand peak's card is worse at Medium:** "closes out" 42 % against 32 %, and "a left" (its +x arm) 36 %
  against 61 %. Under his settings it is 69 % against 66 %.
- `joined` and `shifted` were not read.

**3. What the round leaves open.**

- **The right-hand peak's cost is shared by every layout.** Under his settings its patch frames about double (28 % to
  54–60 %), its exits toward the channel about halve (76 % to 32–41 %) and its tip's onsets are 3 to 8 % lower. No
  layout in this round fills the middle and leaves that peak as it is. `rips`, the one layout with a channel on that
  side, was screened on one Medium seed and did not hold the exit better (50 % against `joined`'s 69 % and B's 77 %).
- **The catch fails by its number on a set-wave swap.** `whole` rides 31 of 52 set tries against the line's 33 (B 35).
  Three of the four lost rides come from which Big wave counts as a set (a 2.27 m face against 2.30 m); on the same
  waves it is 34 of 52 (checkpoint 6). The line was not moved. The catch was run on `whole` alone, and Big on one seed.
- **The foam comb is round G14's now.** It is the drawn band's fault on the sand (`?foamBody=band`), on B's own bars
  at Big too; the middle's bore brings it into the centre of his view. This round hands over the scan
  (`comb-scan.mjs`), the builder's reach check (`band-reach.ts`) and the two pictures, and made no fix. Which lenses
  pair up at the run-up inside the game's worker was not traced.
- **`rips` stays as a switch value for now (the builder's call).** It is the ruling's registered fallback; its
  screen's runs reproduce from the switch; it is off by default and costs nothing off. Taking it out renumbers the
  middle's layouts in the bed and touches its tests and this round's tools, which is not a change to make at the end
  of a round. It should go with the other unpicked values when he picks: it has `joined`'s loss at the bowl, a worse
  wave of its own (+x line 50 % against 91 % on its one seed) and two dark channels where he asked for the middle
  filled.
- **`shifted` has no finalist runs.** The finalist's lines were run on `whole` (checkpoint 6). On `shifted` these
  are not measured: Big and Small, the floor beside the bowl at Big, the flow over 1800 s, the catch, the step and
  the frame rate, his rule at Medium, the comb scan and the readout. It has Medium on three seeds (checkpoint 4) and
  his settings on three seeds (above).
- **Small samples:** his Practice sea with the default rule is one seed; Big's catch is one seed; the readout is one
  seed a sea; the frame rate was measured at his address alone.
- **Not run:** the face probe, which is aimed at the upcoast arm; the frame probe's arm faces and floor breaking
  stand in for it.
- **His own ride** on any layout.
- **A correction:** checkpoint 4 gave the middle's longest white line at Medium as 67, 48 and 38 m (`joined`,
  `shifted`, `whole`). The saved runs read 66, 47 and 37 m as the middle wave of the pooled waves
  ([medium-four-table.md](runs/medium-four-table.md)); checkpoint 6 uses 37 m.

**4. His decisions the design reopens** (the ruling's §5), with this round's numbers:

- **The join with the right-hand peak's line.** The share of the right-hand peak's breaking frames in which its white
  and the middle's are one line (on B: its white running on over the channel), `whole` against B:

| Sea | B | `whole` | That line's length (median) |
| --- | --- | --- | --- |
| Big, seeds 1–2 | 23 % | 50 % | 77 m against 136 m |
| His Practice sea, default rule, seed 1 | 21 % | 61 % | 69 m against 134 m |
| Medium, seeds 1–3 | 6 % | 33 % | 29 m against 47 m (`shifted` 30 %, 78 m; `joined` 28 %, 92 m) |
| His settings, seeds 1–3 | 11 % | 17 % | 75 m against 127 m (`shifted` 14 %, 132 m; `joined` 12 %, 42 m) |

  - At Big the floor beside the bowl also turns white on the sets (checkpoint 6, point 3), and the dip between the
    middle bar and the right-hand bar is 2.38 m deep at x 71, 60 m out: shallower than the ruling's 4.5 m channel
    rule, as the ruling said it would be.
- **The right-hand peak's exit.** Its −x line reaches 40 m as one line on 67 % of Medium waves against B's 74 %,
  4 of 13 against 13 of 13 on his Practice sea with the default rule, 16 of 30 against 25 of 30 at Big, and 41 %
  against 76 % under his settings (`whole`; `shifted` 37 %, `joined` 32 %).
- **A third readout peak.** Point 2 above: the card reads the middle as a right, 84 % of the time under his settings.
- **The new colour edge.** The bar's −x end is a straight edge across the shore, as B's own bars' ends are. On
  `whole`, 100 m out, the still depth is 5.0 m at x 28, 3.2 m at x 36 and 2.4 m at x 44; the edge runs from the shore
  to about 200 m out. It sits at x −2 to 10 on `joined` and x 18 to 30 on `shifted`. It shows in his-camera stills
  as the pale bar's left side. Flaring it was not tried.

**5. The last checks** (06:00 to 06:23 UTC, on 960da1e5; the source is unchanged since 78e1bdc2).
- **The bed's and the switch's test files:** 176 of 176 pass (`Bathymetry.test.ts`, `PhysicalMode.test.ts`).
- **The simulation's test file** (109 tests):
  - its first 64 in file order ran: 63 pass, and the one the brief leaves out of quick checks ("spills at the Canyon
    at every size") is skipped. These include the middle peak's test and every Canyon test up to the beach peaks';
  - the nine later Canyon tests ran and pass (the Canyon's own run, the tank's zone, the roller lens);
  - **36 were not run this round:** the Reef's and Padang Padang's long "holds" runs and the tests after them. I
    stopped that run to free the machine for round G14's frame-rate window. None of them reads version B's bed.
- **`tsc -b`:** clean.
- **Left running: nothing.** The preview on port 5241 is stopped; no Chrome, solver run or test of this round is
  alive (`ps` and the ports checked at 06:23 UTC).

## Coordinator's review of the hand-back, Claude Opus 5.5 (2026-12-12, about 06:29 UTC, signed)

**Accepted as the round's record.** The switch `?canyonMiddle=joined|rips|shifted|whole` stays off by default and
pinned off online, so nothing in his game changes until he picks.

**Checked:**
- 84c91999 is on the remote. `src/` is unchanged since 78e1bdc2. The room override `canyonMiddle: undefined` is in
  `src/main.ts`.
- [his-settings-table.md](runs/his-settings-table.md) against the builder's notes:
  - the far end 0.845, 0.907 and 0.934;
  - the +x line to 25 m on 74, 80 and 24 %;
  - the right-hand exit on 32, 37 and 41 % against 76 %.
- Both pictures at his settings against the numbers:
  - from his camera, the channel beside the bowl narrows from `whole` to `joined`;
  - from the water, `joined`'s white crosses the middle into the right-hand peak's, `shifted`'s is shorter, and
    `whole`'s is the smallest.

**The recommendation to him is `shifted`.**
- **Why:** under his settings its middle wave runs, with 45 m of white, and 80 % of its waves carry 25 m.
  - At its far end, the bowl keeps 0.91 of today's height (`whole` 0.93, `joined` 0.85).
  - 38 % of its waves reach the bowl's end, against 42 % today.
- **What it costs, said plainly:** under the default rule at Medium, the bowl loses more.
  - 3 of 44 waves reach the bowl's end, against 8 on B and 5 on `whole`.
  - The far end keeps 0.94 against `whole`'s 0.97.
  - He rides his Practice sea with vb, so his settings decide. The other seas are shown to him beside them.
- **The alternatives:** `whole` is the option that keeps the bowl, and `joined` fills the middle most.

**Owed before `shifted` can go into his game.** This is round W4b, a measuring builder ([BRIEF-shifted.md](BRIEF-shifted.md)),
with no change to the source:
- **The finalist rows, run on `whole` alone so far:**
  - Big, Small, and his Practice sea with the default rule;
  - his rule at Medium;
  - the floor at Big, and the flow over 1800 s;
  - the catch, the step, and the frame rate at his address.
- **The readout** on `shifted`.
- **The dip** between the middle bar and the right-hand bar, against the ruling's 4.5 m channel rule. On `whole` it
  is 2.38 m at x 71.
- **The simulation file in full.** 36 of its 109 tests were not run here. With the switch off, 12 seas hash as
  2074edf4, and the 176 bed and switch tests cover what the switch touches.
- **Not owed:** the comb scan. Round G14 fixes the foam band itself.

**His decisions, from my review of the ruling and now measured:**
- **The join:** the middle's white joins the right-hand peak's line.
- **The right-hand peak's exit:** 76 % falls to 32–41 % under his settings, and 74 % to 59–67 % at Medium.
- **The readout:** the card reads a third peak.
- **A new straight colour edge** at the middle bar's −x end: x 18–30 on `shifted`.

**Accepted as the builder's calls:**
- `rips` stays until he picks, then goes with the other values he doesn't pick.
- The catch line was not moved.

**Living docs:** none changes while the switch is off by default. The pickup records the round.

## W4b builder, Claude Opus 5.5 (2026-12-12, signed)

The finalist checks on `?canyonMiddle=shifted`, run from 06:40 UTC on 322f3e81. The source is unchanged since
78e1bdc2, so checkpoint 6's B runs and `whole`'s are reused on the same seeds. Every pass line is the ruling's,
never moved, and every fail is a result.

**The switch shows in every log.** Each probe bundle was built fresh from source, with
[switch-check.ts](switch-check.ts) ahead of the probe. Every run's log opens with its line:
- `config canyonBed b, canyonMiddle shifted; middle bar tip x 41, arms −11 / +23 m`;
- `still depth at (41, −100) 2.38 m (B 5.00 m)`.

**Reused, not rerun:**
- B's runs at every sea (checkpoint 6);
- `whole`'s runs;
- `shifted`'s Medium seeds 1 to 3 under the default rule (checkpoint 3);
- `shifted`'s runs at his settings, seeds 1 to 3 (checkpoint 7);
- B's catch, readout and flow.

**New runs on `shifted`** (12 periods a sea, the CPU sea, the solver's white):
- Practice seed 1;
- Big seeds 1 and 2;
- Small seed 1;
- his rule at Medium, seeds 1 to 3;
- the catch on Medium seeds 1 and 2 and Big seed 1;
- the flow over 1800 s;
- the readout at his settings and at Medium.

### 1. The finalist table

[finalist-table-shifted.md](runs/finalist-table-shifted.md) has every line, seed by seed and pooled, with `shifted`
and `whole` side by side against B. It is made by [side-table.mjs](side-table.mjs), which joins `pass-table.mjs`'s
rows. The lines each layout passes, of the 22 the frame probe reads:

| Sea | `shifted` | `whole` |
| --- | --- | --- |
| **His settings** (Practice, `barBreak=vb`), seed 1 | **17** | 14 |
| His settings, seeds 1–3 pooled (checkpoint 7) | **15** | 12 |
| His rule at Medium, seeds 1–3 pooled | 11 | 13 |
| His Practice sea, the default rule, seed 1 | 16 | 16 |
| Big, seeds 1–2 pooled | 15 | 16 |
| Small, seed 1 | 15 | 16 |
| Medium, seeds 1–3 pooled (checkpoint 4) | 14 | 17 |

**At his settings (seed 1), where `shifted` passes and `whole` fails** (`shifted` / `whole` / B):
- bowl ξb: 0.58–0.60 / 0.47 in the last bin / 0.55–0.58;
- the right-hand peak's −x line to 40 m: 8 of 14 (57 %) / 3 of 14 (21 %) / 11 of 13;
- the middle's +x line to 25 m: 12 of 13 / 4 of 13.

They fail the same lines otherwise:
- bowl onsets 10 % lower on both;
- patch frames 45 % / 31 %;
- both peels;
- the second substep, which B fails too.

**Lines `shifted` fails where `whole` passes, at the same sea** (checkpoint, sent at 07:17 UTC; recorded as found at
the coordinator's word):

| Sea | Line | `shifted` | `whole` | B |
| --- | --- | --- | --- | --- |
| His rule, Medium 1–3 | Bowl ξb ≥ 0.50 by 5 m bin | first bin 0.50 rounded, under the line (seed 2: 0.39) | 0.54 | 0.54 |
| His rule, Medium 1–3 | Bowl onset heights no more than 5 % lower | 1.41 m (−9 %) | 1.50 m (−3 %) | 1.55 m |
| His rule, Medium 1–3 | Middle patch frames ≤ 25 % | 28 % | 19 % | |
| Practice, default rule | Right-hand tip onsets no more than 5 % lower | 2.30 m (−6 %) | 2.45 m (0 %) | 2.44 m |
| Practice, default rule | ≤ 50 % of middle waves 40 m wide after 2 s | 10 of 13 (77 %) | 6 of 13 (46 %) | |
| Big 1–2 | Lines into the bowl (u 55 / 72.5 / 80) within 3 | 18 / 14 / 13 of 32 (4 short at u 72.5) | 19 / 15 / 13 of 31 | 20 / 18 / 16 of 31 |
| Big 1–2 | ≤ 50 % of middle waves 40 m wide after 2 s | 21 of 31 (68 %) | 14 of 34 (41 %) | |
| Small | Right-hand −x line to 40 m on ≥ 45 % | 6 of 14 (43 %) | 8 of 12 (67 %) | 5 of 15 (33 %) |
| Small | +x curl peel 40–60° | median 62° | 53° | |

- **The middle waves 40 m wide after 2 s:** `shifted`'s whole bar, 34 m from x 30 to 64, turns white within 2 s on
  the set waves at Practice and Big.
  - The middle's white line 2 s after it starts reads 45 m on Practice and 42 m at Big (medians), against `whole`'s
    39 m and 31 m.
  - Every wave's −x end stops at the arm's end, x 30.
  - `whole`'s bar is 24 m long, so its waves have less to close out over.
  - Under his rule the line passes on both (0 of 13 at his settings, 0 of 33 at Medium).
- **The bowl under his rule at Medium** is seed 2's first bin (u 65–70) again: ξb 0.39, plunging 10 m. It is the same
  weak bin as checkpoint 3's Medium under the default rule.
- **Where `shifted` passes and `whole` fails** at the same seas:
  - lines into the bowl on Practice: 10 / 7 / 7 against 6 / 4 / 4 of 19 (B 10 / 8 / 6 of 23);
  - the right-hand exit on Practice (54 % against 31 %) and at Big seed 2;
  - the right-hand take-off under his rule at Medium (2.04 m against 1.90 m, B 2.04 m);
  - the bowl's heights at Small.

### 2. The catch: pass, 38 of 52 (the line 33; B 35, `whole` 31)

`catch-probe.ts` at the upcoast take-off: the four riders (good, early, late, lift) on each sea's set waves, as in
checkpoint 6 (`--strokes feather`). The runs are `runs/catch-shifted-*.txt` and the JSON beside them.

| Sea | B | `whole` | `shifted` |
| --- | --- | --- | --- |
| Medium, seed 1 (4 sets) | 5 of 16 | 5 of 16 | 5 of 16 |
| Medium, seed 2 (4 sets) | 16 of 16 | 16 of 16 | 16 of 16 |
| Big, seed 1 (5 sets) | 14 of 20 | 10 of 20 | 17 of 20 |
| All | 35 of 52 | 31 of 52 | **38 of 52** |

- **Medium is identical to B,** wave for wave and rider for rider, apart from one unridden try: at 140.6 s the lift
  rider gets no cue on B and is left on the crest on `shifted`.
- **Big has the same set swap as `whole`:**
  - the wave at 136.9 s has a 2.26 m face at the start against 2.30 m on B, so it drops out of the top third;
  - the 2.28 m wave at 100.9 s takes its place;
  - each rides 3 of 4 on either bed.
- **The set at 152.0 s rides 4 of 4 against B's 2.** The good and lift riders are left on the crest on B and ride on
  `shifted`.
- **On B's own sets** `shifted` rides 37 of 52. Over all 14 Big waves it rides 28 of 56 against 26.

### 3. The channel and the floor at Big

The frame probe's floor: no bar, 4 m deep or more, seaward of z −60. The channel region ends at the middle bar:
x −24…10 on B, …30 on `shifted`, …40 on `whole`. The figures are Big, seed 1, 672 frames.

| Floor between the outer bars | B | `shifted` | `whole` |
| --- | --- | --- | --- |
| Where it breaks | x 15 to 65 | x −5 to 20 (the 25 m beside the middle bar) | x −5 to 30 |
| Breaking cell-frames in the channel region | 0 | 2259 (seed 2: 694) | 4329 (seed 2: 1470) |
| Frames with breaking, the busiest 5 m | 32 | 63 | 75 |
| Longest white run along the shore | 47 m | 22 m | 30 m |
| Any floor, the whole sea | 5762 | 4083 | 6142 |

- **The channel line fails at Big on both layouts,** pooled 2953 cell-frames on `shifted` against 5799 on `whole`.
  B's own floor breaks at Big too, toward the right-hand peak.
- **`shifted` has less floor white than either:** the middle bar's footprint starts at x 18 (`whole`'s at x 28), so 10 m less of
  open floor is left beside the bowl.
- **No floor breaking in the channel** on Practice, Small, or his rule at Medium or Practice.

### 4. The flow over 1800 s

`crest-current.ts`: Medium, seed 1, the CPU sea. Each region's mean flow per cell is averaged over its wet cells,
per 100 s. The files are [current-shifted-1800.txt](runs/current-shifted-1800.txt), with B's and `whole`'s beside it;
the chevrons are by [chevrons.mjs](chevrons.mjs), from the probe's JSON.

| Line | Result | `shifted` | `whole` | B |
| --- | --- | --- | --- | --- |
| Mean flow ≤ 1.0 m/s | pass | largest window 0.66 m/s (the middle bar, 700–800 s) | 0.70 | 0.59 |
| Steady by 1200 s | pass by `whole`'s reading, at its limit: one pulse (below) | | pass | |
| Take-off Hs drift ≤ 10 % | pass | −3.1 % (ratio 1.221 to 1.183, the first 600 s to the last 600 s) | −2.5 % | −3.0 % |
| Edge chevrons within 1° | **pass** | largest gap 0.94°, the inner band at the +x edge (15.74° against 16.68°) | **FAIL** by 0.02° (15.66°) | |
| Fastest water; Froude caps | pass | 4.90 m/s; 0 | 4.98 m/s; 0 | 5.38 m/s; 0 |

- **The chevrons:** the other seven band-and-edge cells are within 0.30° of B's at the median, over 182 to 1463 crest
  lines a cell. `shifted` is on the same side as `whole`, straighter at the +x edge's inner band, and 0.08° inside
  the line.
- **Steadiness,** the mean of 600–1200 s against 1200–1800 s:

  | Region | `shifted`, m/s |
  | --- | --- |
  | channel | 0.24 to 0.24 |
  | floor beside the bowl | 0.27 to 0.27 |
  | take-off | 0.33 to 0.27 |
  | middle bar | 0.48 to 0.38 |
  | saddle (the dip) | 0.34 to 0.26 |
  | bowl | 0.47 to 0.41 |

- **The pulse is the floor's seaward half (z −200…−120).** It reads 0.11 m/s at 1000 s and rises to 0.33 m/s at
  1400 s, with a seaward flow of 0.15–0.18 m/s from 1200 to 1500 s. It then falls through its last four windows to
  0.20 m/s.
  - B's own outer floor ends at 0.26 m/s in its last window, and its inner floor rises to 0.33 m/s there.
  - `whole`'s outer floor stays at 0.10–0.13 m/s.
  - So `shifted`'s rip beside the bowl pulses once, as strong as B's own late rise. One seed.
- **The rip on the floor beside the bowl** (x −9…18) runs toward the sea at 0.19 m/s at most (1300 s). That is
  against B's 0.21 and `whole`'s 0.13.
- **A set along the shore toward the right-hand peak, as on `whole`.** Over the middle bar the mean flow runs toward
  +x at 0.15–0.31 m/s from 800 s to the end (`whole` 0.29–0.51, B's open floor −0.11 to +0.12). Over the saddle it is
  0.07–0.22 m/s.
- **The take-off's drift along the shore** stays within −0.08 to +0.04 m/s. B drifts toward −x at up to 0.48 m/s.

### 5. The dip between the middle bar and the right-hand bar

[dip.ts](dip.ts) is bed arithmetic, with no solver ([dip.txt](runs/dip.txt)). At each row 5 m apart, the dip is the
deepest still depth along shore between the middle bar's tip and the right-hand bar's tip (x 121).

| Layout | The dip at z −60 | At z −100 | At z −150 | Shallowest across the surf zone (z −40…−150) | First reaches 4.5 m |
| --- | --- | --- | --- | --- | --- |
| `joined` | 2.54 m, x 70.5 | 3.49 m | 4.37 m | 1.86 m at x 70.5, z −40 | z −160 (4.54 m) |
| `shifted` | 2.46 m, x 70.5 | 3.41 m | 4.29 m | 1.78 m at x 71, z −40 | z −165 (4.56 m) |
| `whole` | 2.38 m, x 71 | 3.33 m | 4.23 m | 1.72 m at x 71.5, z −40 | z −165 (4.50 m) |

- **Every layout is under the ruling's 4.5 m channel rule** on all 23 rows of the surf zone. The dip reaches 4.5 m
  only 160 to 165 m out, seaward of Big's middle breaks (inferred 145 m out). The ruling predicted this join, and it
  is his decision. It is recorded as found, not as a fail.
- **For scale:** on B the same points read 2.95 m (z −60) and 4.48 m (z −150). They sit on the right-hand bar's −x
  fade, while B's open floor at x 18 to 64 is 4.9 to 5.0 m deep 100 m out.

### 6. The readout

`readout-probe.ts`: each peak's breaker and peel, read once a second after the first 3 periods and worded as the
Wave Lab's card words them. Seed 1 at each sea. The files are
[readout-shifted-vb-practice-s1.txt](runs/readout-shifted-vb-practice-s1.txt) and
[readout-shifted-medium-s1.txt](runs/readout-shifted-medium-s1.txt). The card's middle stretch is x 18 to 76 on
`shifted` and x 28 to 76 on `whole`.

| What the card says, share of readings | His settings: B | `shifted` | `whole` | Medium, default rule: B | `shifted` | `whole` |
| --- | --- | --- | --- | --- | --- | --- |
| **The middle peak:** a right (toward the channel) | | 90 % (42°) | 84 % (37°) | | 20 % (41°) | 30 % (39°) |
| a left / a peak | | 0 / 0 % | 0 / 0 % | | 23 / 9 % | 1 / 0 % |
| closes out | | 8 % | 13 % | | 29 % | 45 % |
| waiting for a wave | | 2 % | 3 % | | 18 % | 23 % |
| **The upcoast peak:** closes out | 44 % | 42 % | 34 % | 53 % | 48 % | 46 % |
| a right / a left / a peak | 51 / 1 / 4 % | 50 / 4 / 5 % | 58 / 6 / 2 % | 25 / 22 / 0 % | 26 / 25 / 0 % | 35 / 12 / 3 % |
| **The right-hand peak:** closes out | 66 % | 47 % | 69 % | 32 % | 45 % | 42 % |
| a right / a left / a peak | 11 / 7 / 16 % | 31 / 12 / 10 % | 8 / 14 / 9 % | 3 / 61 / 4 % | 26 / 18 / 10 % | 21 / 36 / 0 % |

- His settings are 108 readings and Medium 99.
- **Under his settings the middle reads as a right 90 % of the time,** against `whole`'s 84 %.
- **The upcoast peak's card** is within 2 points of B's at his settings and reads "closes out" less often at Medium.
- **The right-hand peak's card** reads "closes out" less often than B's at his settings (47 % against 66 %) and more
  often at Medium (45 % against 32 %). At Medium it loses B's "a left" (18 % against 61 %).
- **At Medium, the default rule:** the middle reads less as a right than on `whole` (20 % against 30 %). It reads as
  a left 23 % of the time, its +x arm into the right-hand bar.

### 7. The step and the frame rate

Both ran in one quiet window, 07:42 to 07:55 UTC, at the coordinator's go. G14 was done, and no other game process,
solver, test or browser was running.

**The step: pass** (`step-bench.ts`, Medium, 300 steps of 1/30 s, the CPU solver, 180,400 cells). It ran in the
order B, `shifted`, `shifted`, B, 07:42 to 07:47 UTC. The files are [step-bench-shifted-1.txt](runs/step-bench-shifted-1.txt)
and the others beside it; this window's B runs are `step-bench-b-w4b-*.txt`.
- B: median 55.23 and 55.71 ms; mean 73.19 and 73.78 ms; 106 of 300 steps took a second substep.
- `shifted`: median 55.66 and 55.91 ms; mean 72.66 and 73.11 ms; 100 of 300.
- That is +0.6 % at the median and −0.8 % at the mean. The line is within 5 %.

**The frame rate: pass.** `fps-pair.mjs` ran as checkpoint 6 ran it:
- his full address, High, a 1512 by 982 window at DPR 2, so a 2611 by 1422 canvas;
- the 60 cap on the 120 Hz display, and the GPU sea;
- 10 s samples, the page loads in the order B, `shifted`, `shifted`, B, 07:47 to 07:55 UTC;
- the file is [fps-pair-shifted.txt](runs/fps-pair-shifted.txt).

| View | B: drawn fps | Sea rate | CPU ms a frame (median / 95th) | `shifted`: drawn fps | Sea rate | CPU ms a frame |
| --- | --- | --- | --- | --- | --- | --- |
| His camera, glow off (the line) | 60, 60.1 | 1.000, 0.998 | 1.3 / 1.6, 1.3 / 1.7 | 60.1, 60 | 0.999, 0.999 | 1.3 / 1.7, 1.3 / 1.8 |
| His camera, glow on | 60, 60 | 1.000, 1.000 | 1.4 / 1.9, 1.3 / 1.8 | 60, 60 | 0.999, 1.001 | 1.4 / 2.0, 1.3 / 2.0 |
| Ride camera, glow off | 60, 60 | 1.001, 1.001 | 1.6 / 1.9, 1.6 / 2.0 | 60, 60 | 0.999, 1.000 | 1.6 / 2.0, 1.6 / 2.0 |
| Ride camera, glow on | 60, 60 | 1.000, 1.002 | 1.7 / 2.1, 1.7 / 2.1 | 60, 60 | 1.000, 1.002 | 1.7 / 2.1, 1.6 / 2.0 |

- The sea guard stayed at step 0 in every sample, and every `shifted` sample's log reads `middle shifted`.
- Frame gaps were 16.7 ms at the median and 24.6 to 25.3 ms at the 95th percentile on both layouts, none over 26.1 ms.
- The driver's pictures after each layout's first samples show his camera on his Practice sea, with the pale middle
  bar and its white beside the bowl's dark channel.

### 8. The tests

**The simulation's test file in full: 109 of 109 pass** (`src/wave/SurfZoneSimulation.test.ts`, `--reporter=dot`,
07:55 to 09:14 UTC, outside the fps window). This includes the "spills at the Canyon at every size" test and the 36
that checkpoint 7 left unrun. `src/` is unchanged on this branch since 78e1bdc2.

### 9. What is still open

- **His decisions,** now measured on `shifted`:
  - the join, with the dip 2.46 m deep 60 m out;
  - the right-hand peak's exit: 54–57 % on Practice and at his settings against `whole`'s 21–31 %, but 22 % against
    33 % under his rule at Medium;
  - the third readout peak, 90 % a right at his settings;
  - the colour edge at x 18 to 30.
- **One seed at most** for the default-rule Practice, Small and Big's catch, and for each readout.
- **Not run on `shifted`:** the comb scan, which is round G14's, and the face probe.
- **His own ride.**

## Coordinator's review of W4b, Claude Opus 5.5 (2026-12-12, about 09:17 UTC, signed)

**Accepted as the round's record.** `shifted` is a valid finalist. The switch stays off by default and pinned off
online, so nothing in his game changes until he picks.

**Checked against the files:**
- 50ae5d5b is on the remote. `src/` is unchanged since 322f3e81, and since 78e1bdc2.
- Every new run's log opens with the switch line: `canyonMiddle shifted`, tip x 41, 2.38 m deep at (41, −100).
- **The catch:** the four riders' set-wave lines in `catch-shifted-*.txt` sum to 5, 16 and 17, so 38 of 52.
- **The frame rate:** all 16 samples in [fps-pair-shifted.txt](runs/fps-pair-shifted.txt) drew 60 or 60.1 fps. The
  sea ran at 0.998–1.002 of real time, and the guard stayed at step 0.
- **The step:** the four bench files read 55.23, 55.66, 55.91 and 55.71 ms at the median.
- **The tests:** the builder's log reads `Tests 109 passed (109)` after 4687 s.
- **The dip:** [dip.txt](runs/dip.txt) matches §5 row by row.

**Two corrections. The builder's text above stays as written.**
- **Big, pooled: `whole` passes 17 of 22, not 16.** Line 125 of [finalist-table-shifted.md](runs/finalist-table-shifted.md)
  and of [finalist-table-whole.md](runs/finalist-table-whole.md) both read 17. The 16 in §1's table and in the
  hand-back is seed 1's count. So at Big `shifted` is two lines behind, not one.
- **The right-hand exit does not separate the two layouts.** At his settings, pooled over seeds 1–3
  ([his-settings-lines.md](runs/his-settings-lines.md)):
  - `shifted` 15 of 41 (37 %), `whole` 17 of 41 (41 %), B 29 of 38 (76 %). Both fail the 45 % line.
  - Seed by seed, `shifted` reads 57, 31 and 21 %, and `whole` 21, 62 and 43 %.
  - §1's 57 % against 21 % and §9's "54–57 % … against `whole`'s 21–31 %" are seed 1 alone. So is the default-rule
    Practice's 54 % against 31 %.
  - On both layouts the exit is about half of today's. That stays his decision.

**What the round adds to the pick:**
- **`shifted` passes the two finalist lines `whole` failed:** the catch (38 against `whole`'s 31; the line is 33)
  and the edge chevrons (0.94° against `whole`'s 1.02°; the line is 1°).
- **Its 40 m fail comes from the default rule.** Under his rule the line reads 0 of 38 on both layouts, at his
  settings pooled. So in his game as he plays it, the bar's quick white does not show by this measure.
- **Under his settings it leads by three lines,** 15 against 12, pooled.
  - It passes four lines that `whole` fails: the bowl's ξb (0.53 against 0.47), the bowl's plunging (20 m against
    15 m), the +x line counts, and the +x line to 25 m (80 % against 24 %).
  - `whole` passes one line that `shifted` fails: the lines into the bowl, where `shifted` is four short of B at u 80.
- **At the other seas it trails `whole`:**
  - by three lines at Medium with the default rule;
  - by two at Big, and two under his rule at Medium;
  - by one at Small.
  - At Practice with the default rule they are level.
  - All of these are recorded as found. No line was moved.

**The recommendation stays `shifted`.** He rides his Practice sea with his rule. There `shifted` is the best of the
three layouts, and it is the only one that passes the catch. The cost at the other seas goes to him beside it.

**Not run, and not owed before his pick:**
- the comb scan, because round G14 fixes the foam band on every bed;
- the face probe.

His own ride is the next check.

**At his word, and not before:**
- merge his pick into the ride build;
- serve it on 5193 with `&canyonMiddle=<his pick>`;
- drop the values he did not pick, and `rips`.

**Living docs:** none changes while the switch is off by default. The pickup records the round.

## W4c builder (Claude Opus 5.5, 2026-12-12, 12:23 UTC): `joined`, `rips` and `whole` removed

His picks, by 11:38 UTC: "Shifted (Recommended)" and "Merge both (Recommended)". From this commit on,
`?canyonMiddle` takes one value, `shifted`, under the same name. Nothing he sees changes.

**What changed:**
- `src/wave/Bathymetry.ts`:
  - `CanyonMiddle` is `'shifted'` alone.
  - `CANYON_MIDDLE` now holds `shifted`'s values (tip x 41, −x reach 11, `joinedReach` 23). `CANYON_MIDDLE_SHIFTED`
    and `CANYON_MIDDLE_WHOLE` are gone.
  - `CANYON_B_JOINED`, `CANYON_B_RIPS` and `CANYON_B_WHOLE` are gone. `CANYON_B_SHIFTED` stays, with `middle: 1`
    (was 3). Only `canyonMiddleOn`'s `middle > 0` reads the number.
  - `canyonBars` builds the one middle bar, its +x arm always joined.
- `src/game/PhysicalMode.ts`: `canyonMiddleSwitch` accepts `shifted` alone.
- `src/wave/SurfZoneSimulation.ts`: the config's doc.
- The tests: the three Bathymetry middle tests are one test on `shifted`. The PhysicalMode and SurfZoneSimulation
  middle tests check `shifted` alone, and that the removed values read as unknown.
- Not changed: `src/scene/water/rockBed.ts` (it names no layout) and the room pin `canyonMiddle: undefined` in
  `src/main.ts`.

**An unknown value**, before and after: the parser trims and lower-cases the value, and anything it does not know
gives no key, so the sea is version B as it is. `joined`, `rips` and `whole` are now unknown values, so an old
address with one of them rides version B without the middle peak.

**The bed is unchanged.** The hashes are SHA-256 over float64, first 16 hex digits.
- **The config:** taken down the game's path (`surfZoneConfigFor`, Canyon, Medium, seed 1) from each address.
- **The grid:** `createSpot('canyon', 1, …)` depth and material on x −200…200 and z −500…20, every 0.25 m
  (1601 × 2081 cells).
- **Also hashed:** the rock cover on the same grid, `canyonBars`' JSON, and a dx 4 sea (the SurfZoneSimulation
  test's tiny config): its bed, onset factor, join field and readout peaks.

| Address | Depth grid | Sea bed (dx 4) | Onset | Peaks |
| --- | --- | --- | --- | --- |
| `&canyonMiddle=shifted`, before (783c29d1, src as 68ba8d3b) | ce7345957a171560 | 8d0c257ba123a55e | 1f74ac8dc59bc643 | 68e1a037b27f9e3b |
| `&canyonMiddle=shifted`, after | ce7345957a171560 | 8d0c257ba123a55e | 1f74ac8dc59bc643 | 68e1a037b27f9e3b |
| switch off (`?canyonWaves=true`), 68ba8d3b's B | 7c5ba476cedb6f65 | 63fb86a43bfe5002 | 8ef8635e059a27bd | ca482763566eb7df |
| switch off, after | 7c5ba476cedb6f65 | 63fb86a43bfe5002 | 8ef8635e059a27bd | ca482763566eb7df |
| `&canyonMiddle=joined`, after (now unknown) | 7c5ba476cedb6f65 | 63fb86a43bfe5002 | 8ef8635e059a27bd | ca482763566eb7df |

- **Material, rock cover, join field and bars:** these match before and after on every row too. `SHIFTED` in
  capitals gives the same hashes as `shifted`.
- **The default (version C):** unchanged (depth 7dacd93d82162994).

**This folder's tools no longer run on this tree.** They stay as the round's history, and they run at the round's
own commits, the W4b head f689890f or before:
- `bed-map.ts` and `dip.ts` import the removed constants.
- `bowl-probe.ts`, `frame-probe.ts` and `step-bench.ts` read `CANYON_MIDDLE`, which now holds `shifted`'s values,
  not the ruling's x 31.
- `comb-scan.mjs` and `fps-pair.mjs` pass `--arm` through to the page, so `--arm whole` now loads version B.
- The copies in `docs/research/foam-edge-g14/scripts/` also take `--arm`, and their usage line names `whole`.
  G14's own runs used B and his address, not a removed value.

**Checks:**
- `npx tsc -p tsconfig.json`: clean.
- `src/wave/Bathymetry.test.ts`: 44 passed (46 before: three middle tests became one).
- `src/game/PhysicalMode.test.ts`: 130 passed.
- `src/wave/SurfZoneSimulation.test.ts -t middle`: 1 passed, 108 skipped.

## Coordinator's review of W4c, Claude Opus 5.5 (2026-12-12, about 12:25 UTC, signed)

**Accepted.** `?canyonMiddle` takes `shifted` alone, under the same name, and its bed is the same.

**Checked from the diff (783c29d1 to d1ce91b0):**
- **The bar is the same by construction.**
  - `CANYON_MIDDLE` now carries exactly the three values `CANYON_MIDDLE_SHIFTED` laid over it (x 41, reach 11,
    `joinedReach` 23). Every other field (slope 1:42, angle 40, rounding 12, join 0) is unchanged.
  - `canyonBars`' +x arm was `joinedReach` for middle 3, and it is `joinedReach` now.
- **Every other reader is unchanged.**
  - `canyonMiddleShare` reads `canyonBars(c)[2]`, the same bar.
  - `canyonJoin`'s middle term stays off, as `CANYON_MIDDLE.join` (0) equals `CANYON.barJoin`.
  - `CANYON_B_SHIFTED`'s `middle: 1` is read only by `canyonMiddleOn`, as `> 0`.
- **No removed name is read in `src`** (`git grep` at d1ce91b0), apart from the PhysicalMode tests that check
  `joined` and `whole` now read as unknown.
- **Not rerun by me:** the hashes and the tests are the builder's. They ran before my timing window, under `nice`.

**A note for whoever times next:** `fps-pair.mjs`'s default arms are `b,whole`, so with no `--arms` it now times
version B twice. Every run since W4b has passed its arms, so pass them.

**Next:** his "Merge both (Recommended)" covered removing the layouts he did not pick. This branch goes into his ride
build `claude/ride-look-legs`, which it extends.
