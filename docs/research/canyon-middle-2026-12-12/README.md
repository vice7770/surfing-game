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
