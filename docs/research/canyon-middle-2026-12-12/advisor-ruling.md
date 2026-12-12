# W4 ruling: filling the Canyon's middle (version B)

The water-physics advisor (Fable, xhigh), 2026-12-12, handed back at about 01:10 UTC. The question is in
[ADVISOR-QUESTION.md](ADVISOR-QUESTION.md).

The coordinator saved this text verbatim, with one exception. The "Files" section names the copies in this folder in
place of the advisor's scratch paths; the scripts' import of the game's code was made relative.

---

**Ruling.** Add a third sandbar peak in the middle, joined to the downcoast bar, leaving one 34 m channel beside the bowl. Build the two-rip version as its fallback behind the same switch. Nothing here ran in the solver: the numbers are bed arithmetic on `CANYON_B` and a linear ray trace (6.6° spread, no breaking, diffraction or currents), marked "rays".

## 1. Your reading of the code

It holds. The floor is at least 4.9 m deep from x −11 to 65 (z −80 to −150), and 100 m separates the full bars. Three corrections:

- **The upcoast wall is 15 m, not 12:** it is the bowl's fade (`bowlFade`, `Bathymetry.ts:475, 997`). The steepest along-shore slopes are 1:5.0 there and 1:3.1 at the downcoast taper.
- **The bars have no crest:** "crest at z −130, 2.6 m deep" is a point on a planar bar (`:1020–1021`). The tips' 2.5 m contours lie at z −125 and −110.
- **The rules change across the channel:** the bowl's (0.65 onset, 0.5 gate) hold to x −6 and blend out by x +2 (`:1184–1188`).

His screenshot is also a lull: the readout says "Surf zone breaking 0 %", 17 s after the set.

## 2. Today

| Size | Swell on the 5 m floor (H/h) | Channel's waves break (inferred, γ 0.78) | Tips break (measured) |
| --- | --- | --- | --- |
| Small | 0.9 m (0.18) | 23 m out, 1.5 m deep | 97 m out |
| Medium | 1.4 m (0.28) | 33–40 m out, 2.2–2.7 m deep | 125 m out |
| Big | 2.4 m (0.48) | 51–62 m out; the biggest on the floor | 180.5 m out |

- **Height against the bars:** the channel carries the plain incident swell. The tips stand 1.5–1.7× higher by z −130 (rays). The game measured 1.53×: 1.32 m at B's tip against 0.86 m on C's unfocused bank, same sea and depth (ruling 3, §1). Within 12 m of each wall the swell falls to 0.3–0.6 of incident (rays).
- **Why it reads empty:**
  - nothing breaks between 260 m and about 40 m from shore;
  - the unbroken swell slopes about 3° (πH/L, L ≈ 78 m);
  - the shore break is a close-out dump on the 1:15 face (ξb about 0.7);
  - the bed is one dark 5 m block with straight walls.
- **Physical in kind, not in size.** Rip channels do show as dark gaps where breaking is "delayed" (Thornton et al. 2007, §1). Natural ones are 20–40 m wide and 0.5–1.0 m deeper than the bar (Christensen et al. 2024, §2; 0.3–1.3 m in Winter et al. 2012). Ours is 76–100 m wide and 2–2.6 m deeper.

## 3. The designs

Middle-peak first breaks (sets) are inferred: about 80, 108 and 145 m out at Small, Medium and Big, in 2.0, 2.5–2.8 and 3.5 m. That is 15–20 m inside the upcoast tip (35 m at Big), so his peak breaks first.

| Design | The wave | Neighbours (rays) | Verdict |
| --- | --- | --- | --- |
| (a) Third bar, two rips (34 m and 24 m) | A peak ±10–15 m wide with soft shoulders: the walls leave the arms 0.3–0.55 of the tip's swell | Bowl 0–3 % lower; downcoast arm's last 12 m 8–17 % lower | Fallback. Two dark slots remain |
| (b) Downcoast arm run on to x 6 | The extension gets the channel's swell (1.00–1.08×), breaks 20–60 m out along a line of about 27° (10.7 m/s, under Walker's 30°); B's lines stall past 41–48 m | Fills the downcoast wall's shadow | Reject: C's failure again |
| (c) Raised floor | Parallel contours: a 76 m close-out, peel 0° | Removes the walls' focus | Reject |
| **(d) Third bar joined to the downcoast bar** | +x arm swell 0.79, 0.65, 0.40 of the tip's at 7, 19, 31 m, as the neighbours' arms. Peel 45–55°: 5.9–6.9 m/s at Medium, 7.8–9.0 at Big | Bowl 0–3 %; downcoast tip unchanged; its −x arm's inner 25 m 7–17 % lower | **Recommended** |
| (e) Joined on both sides | Best arms and colour | Bowl 5–15 % lower | Reject: spoils the bowl |

## 4. The recommendation

**The bed (provisional until measured):**
- tip at x +31, planar 1:42 from the waterline, contours at 40°, rounding 12 m;
- −x arm 21 m to x 10, taper 12 m to x −2;
- +x arm 33 m to x 64, taper 12 m to x 76, over the downcoast fade. The overlap leaves a dip 0.4–0.6 m deeper than the bars beside it.
- **Fallback:** +x arm 21 m, giving two rips.
- **Only if the peak closes its own bar:** 48°, rounding 10 m, join 0.15 (canyon-beach-break's H2 screen).

No rule or solver change: `canyonOnset` and `canyonJoin` read the bed. Add it as a third entry in `canyonBars` (`Bathymetry.ts:985`), so the probe regions, peel trackers, look groups and readout follow (`SurfZoneSimulation.ts:2126–2146, 2261–2272, 2789, 2888, 2924`).

**Rips:** one channel beside the bowl, 34 m between full bars with 7 m of 5 m floor. Inferred flow 0.3–0.8 m/s (today about 0.1–0.2), steepening its waves 8–17 %.

**Why it is not "too scattered":**
- a rounded V-tip pins the first break, where C's ramp moved it 47 m by design;
- the tip focuses, where C's plane did not;
- its arms (21 and 33 m) are shorter than B's measured carry (41–48 m);
- the bar is attached, with no trough for bores to die in.

**Runs.** Re-run B at 2074edf4 on the same seeds; the saved runs are older code.
- **Screen:** Medium, seed 1 × 12 periods: B, recommended, fallback.
- **Finalist:**
  - Medium seeds 1–3 × 12 periods;
  - his Practice sea (12 s), seed 1;
  - Big seeds 1–2 and Small seed 1;
  - his exact address, with `barBreak=vb` if he rides it.
- **Probes:**
  - canyon-b's `frame-probe.ts --bins`;
  - W1's `face-probe.ts` on the middle's +x arm and the channel;
  - canyon-c's `crest-current.ts` re-aimed at the channel, the dip and the bowl, 1800 s;
  - `scripts/crest-angle-report.ts`, 600 s;
  - the catch probe (`--strokes feather`);
  - `step-bench.ts`, `pin-check.ts` and `bed-map.ts`.

**Pass lines, neighbours:**
- switch off: pins equal; switch on: bed identical for x ≤ −2 and x ≥ 76;
- upcoast take-off start depth within 0.05 m; line counts into the bowl within 3 waves;
- bowl ξb ≥ 0.50 over u 65–85, plunging ≥ 20 m at Medium and ≥ 25 m at Big, onset heights no more than 5 % lower;
- downcoast tip and +x arm likewise; its −x line to 40 m on ≥ 45 % of waves (B 52 %);
- catch ≥ 33 of 52; edge chevrons within 1°.

**Pass lines, the middle:**
- breaks on ≥ 80 % of crests at Medium;
- ≥ 55 % start within ±15 m of the tip; patch frames ≤ 25 %;
- the +x line reaches 25 m on ≥ 55 % of waves;
- ≤ 50 % of waves 40 m wide after 2 s;
- curl peel 40–60°, none under 30°; onset faces ≥ 17°.

**Pass lines, channel and health:**
- no breaking in the channel seaward of z −60 at Medium;
- mean flow ≤ 1.0 m/s, steady by 1200 s; take-off Hs drift ≤ 10 %;
- fastest water within 1 m/s of B's; no Froude caps in water; no second substep at Medium;
- step within 5 % of B; 60 fps on his address.

**The still** (his camera, on a set, at the tips' first white, +3 s and +6 s, B beside it): the bowl's rock, one dark channel about 35 m wide beside it, then pale green unbroken to the right-hand bar with a third tongue in it. Three Λ whites on one crest; the right two join by 6–8 s.

## 5. Side effects

- **Colour edges:**
  - the downcoast inner edge goes, covered by the join;
  - the bowl-side edge stays, because it is B's own;
  - a new straight edge appears at x −2 to 10. Flaring that end seaward would round it without touching a neighbour;
  - rounding B's own ends is a separate switch and his call.
- **Beach face:** from x −2 to 76 the 1:15 dump becomes spilling bores on a flat inner bar, 0.7 m deep at 30 m out against 2.0 m. That adds thin cells of the kind the neighbours already run.
- **Edge bands:** untouched; the bar is 115 m from either.
- **Decisions reopened, his calls:**
  - the dip is shallower than the 4.5 m channel rule, so at Big the middle and downcoast lines will join;
  - the downcoast right loses its open exit;
  - a third readout peak appears.

## 6. Not settled; only a run can answer

- Whether the arms carry one line or break in patches, and whether the peak closes its bar.
- The real loss at the bowl and on the downcoast arm. The rays match two measured facts (the tip focus, and the arms' fall-off within about 0.1), but ignore diffraction and currents.
- The channel's current, its effect on the bowl's back-off, and Big bridging the channel.
- Substeps, cost, and the white under `barBreak=vb` (W1 measured it halving the arm's line).
- How the 34 m channel reads from his camera.

## Files

- [advisor/bed.ts.txt](advisor/bed.ts.txt): the bed arithmetic.
- [advisor/rays5.ts.txt](advisor/rays5.ts.txt): the ray trace for the recommended and both-sides-joined variants. Its output is [advisor/rays5-all.txt](advisor/rays5-all.txt).
- [advisor/rays3.ts.txt](advisor/rays3.ts.txt) and [advisor/rays2.ts.txt](advisor/rays2.ts.txt), with their `-all.txt` outputs: the two-rip and the arm-extension runs.
- `src/wave/Bathymetry.ts`, which was read and not changed.

## Sources

Opened and read this round:
- [Thornton, MacMahan & Sallenger 2007, Marine Geology 240, 151–167](https://www.vliz.be/imisdocs/publications/ocrd/140174.pdf), §1 and Fig. 3
- [Christensen, Raubenheimer & Elgar 2024, JGR Earth Surface 129](https://par.nsf.gov/servlets/purl/10489204), §1–2
- [Winter et al. 2012, Rip Current Observations at Egmond aan Zee](https://repository.tudelft.nl/file/File_37678485-69a9-4f23-a983-8e4cb1792f1d)
- [Coastal Wiki, Rip currents](https://www.coastalwiki.org/wiki/Rip_currents)

Records in the worktree: `docs/research/canyon-beach-break-2026-10-23/README.md` (lines 95–97, 163–204), `docs/research/canyon-b-2026-11-01/README.md`, `docs/research/canyon-c-2026-11-03/advisor-ruling-2.md` and `advisor-ruling-3.md`, `docs/research/canyon-bar-break/README.md`. Walker's 30° and the rider speeds are from the consult log, not reopened.
