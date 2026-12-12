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
