# T6 registration (written before the first T6 run)

*Builder: Claude Opus 5.5, 2026-12-01. Committed before `t6-probe.ts` first ran with `?thrownLip=on`.*

## What runs

- **Build.** `ThrownLip` (`src/wave/thrownLip/ThrownLip.ts`), stepped by `SweptCrash` after its slices, behind
  `?thrownLip=on` (`SurfZoneConfig.thrownLip`), built only at `?poolSize=ref`, pinned off online. With it on, a swept
  throw holds no jet and pours nothing; the rows carry the jet.
  - Stations: three per pair of neighbouring live, drawn front points (0.33–0.43 m apart on the pool's 1–1.3 m point
    spacing), on the points' smoothed clocks and on the sub-cell crest line (`?tubeForm=early` sets `crestLine=top`).
  - Rows: phase 1's `big` table (35 rows, 0.356–0.931 s at h0 4.5 m), Froude-scaled by each station's h0, from the
    drawn root (the first row from the drawn overhang's centroid).
  - Flight: g = 9.81 only. Landing: on the drawn lower face at the station's clock, or on the sea where no station draws
    one; water and horizontal momentum back to the four cells under it; `PlungingLip.onLand` for the foam, air and
    plunge zone. No splash-up (not built).
  - Ledger: water from the station's strip along its ray within ±2 H (at most 20 % of a cell's water above the trough,
    tapered); momentum from the crest rings' forward flow, then the thrust's reaction on the column within ±H by depth,
    widened by H up to 2 H, never reversing a cell.
- **Probe.** `t6-probe.ts`, one process: the game's config path, `?poolSize=ref&wallBody=stream&tubeLook=merge&lipLook=fray&afterTube=roller&poolReach=long&tubeForm=early&thrownLip=on`,
  Big swell, mid tide, calm, CPU stage 2, spun up, stepped at 1/60 s to 90 s of sea.

## The bars (the consult's §6, as I will read them)

All case numbers are `big` at h0 4.5 m; each station's reading is Froude-scaled to that size by its own h0 before it is
compared.

| Bar | Read as | Pass |
|---|---|---|
| Lip path | each station's first row to land: its time from the station's throw, and its place along the ray from the station's crest at the throw | time within 0.1 s of the case's touchdown (Bo 4000 0.999 s or Bo 1000 0.982 s), and place within 0.3 m of Bo 4000's 8.03 m or from Bo 1000's 7.87 m up to +25 % of its 1.36 m reach (7.87–8.21 m); at least 90 % of stations |
| Face | the steepest point of the drawn surface the rider meets, crest (throat once overturned) to toe, along the station's ray, from τ −1.6 s to touchdown | ≥ 60° for at least 0.5 s unbroken, at 90 % of stations |
| Tube | the void between the sheet's underside (the rows' mid-line moved half the local thickness towards the void) and the drawn root, throat and face, closed from the face point nearest the tip (`void_polygon`); at the first step its stage (underside arc / drawn H, lip_lib) reaches 0.4, 0.6, 0.8 | A/H² inside the L13–L14 band widened by 0.02 H² (0.4: 0.0044–0.0124; 0.6: 0.0549–0.0903; 0.8: 0.1086–0.1590); W/L within 0.1 and tilt within 5° of the same two cases' band; 90 % of stations reaching each stage |
| Jet water | the sheet's water in flight per metre of crest at the case's last clean frame (0.931 s scaled), against the case's overhang there (0.652 m²) | within ±20 %, 90 % of stations. (Phase 1 found lip_lib's "last open frame" reads the face after the throat's jump; the clean frame is read instead, and both are reported.) |
| Neighbours | landing places: the middle of three neighbouring stations off its neighbours' line; release times: the same, the middle's time for a row off its neighbours' mean (a staircase in time; the raw step is the peel's, about 0.06 s at 0.4 m) | ≤ 0.05 m (P) and ≤ 0.02 s, 90 % of triples; the raw steps reported |
| Ledger | each launch and landing: Δsea + Δsheet over the touched cells, water and horizontal momentum; clamps; unplaced momentum; starved water | ≤ 1e-9 relative (float64 round-off); 0 clamps; 0 unplaced; starved < 5 % of the water asked |
| Cost | `ThrownLip` ms a step, mean | reported, not a gate (2 ms on the M4 Pro is the target) |
| Flight | code check: the only change to a flying point's velocity is `vy -= GRAVITY * dt` | by reading `fly` |
| Clear water | code check: a row has no white of its own; the foam comes from `onLand` at its landing | by reading `land` |
| Energy | launches (sea + jet) and landings (sea − jet), J | reported; landings must add none |

## My predictions

- **Lip path: likely FAILS on place.** Time: within 0.1 s for most stations (phase 1: the sheet sits inside the case's
  until 0.05 s before its touchdown). Place: the first row to land may be a root row coming down on the back of the
  cavity 0.6–0.9 m short of the case's tip; and the drawn frame rides on the sea's crest pace, not the case's crest
  speed, which moves the place by (pace − case speed) × 1 s. I expect a median 7.0–7.9 m and fewer than 90 % inside.
- **Face: passes** (it is the case's own face, drawn). Median span 0.8–1.0 s at ≥ 60°.
- **Tube: uncertain, leaning pass at 0.4 and 0.6.** The rows follow the case's sheet, so the void should be near the
  L13 values; the sheet's underside is estimated, not drawn, which costs about ±0.01–0.03 H².
- **Jet water: passes** if starvation stays under about 15 %: the rows carry the table's 0.681 m² (1.04 × the case's
  overhang at the clean frame).
- **Neighbours: passes on place** (stations interpolate smoothed clocks); **on time, pass** for the staircase reading.
- **Ledger: exact and unclamped**, starved 0–5 %. The risk is the momentum: about 2.5 m⁴/s a station a throw against a
  crest column carrying 3–8 m⁴/s for each station's share; clamps would show there first.
- **Cost:** 1–4 ms a step on this shared machine.
- **Energy:** launches add (the rows leave faster than the crest's water), on the order of the consult's 6 kJ per metre
  of crest per throw; landings add none.

## What stops me

Any bar that fails. Then I stop, name the cause from the consult's §7 (starvation, the double-counted breaking energy,
the release table) or what the run shows, and change no constant to pass.

## Run 3: the case's frame from the throw (registered 2026-12-01, 22:43 UTC, before run 3)

**His ruling** (about 22:40 UTC, on the advisor's addendum, `../water-physics/thrown-lip-consult.md`, "T6's frame"):
after the lip is thrown, the drawn tube moves at the Basilisk case's own pace.

**The build** (under `?thrownLip=on` only; the default game byte-identical). In `CrashCurve.prepareAnchors`, a thrown
point on its pace (τ ≥ 0, before `jetUntil`) keeps its shift at the throw, moved by its case's own crest travel since
then less the paced point's travel along its ray: δ(τ) = δ(τ₀) + [c(τ) − c(τ₀)] − (S(τ) − S(τ₀))·n. It is written to the
point's kept shift (`anchorShift`), so the crash's slices, the drawing, the contact and the records all read it. No
constant changes. Everything else is run 2's build.

**Run 3's input**: run 2's exactly (the probe, the switches, Big, mid tide, calm, CPU stage 2, seed 1, 21–90 s).

**The new join bar** (provisional, the coordinator's): per station, the gap between the drawn and the sea's 0.3 H face
crossings along its ray (drawn minus sea), from the throw to touchdown. **Its change, median, at most 0.25 m**; the
5–95 % band reported. My reader: the sea's η along the ray from the station's crest point, sampled every 0.05 m from
−2 to +12 m; its crest the highest within ±2 m, its trough the lowest ahead of the crest; the crossing the first point
ahead of the crest at trough + 0.3 H. The drawn one the same on the drawn surface (crest to the front landmark, the lower
face once overturned), from the front backwards. Also reported: the sea's and the drawn crossings' pace from the throw
to 0.8 case-s, and the step at the seam (the sea above the drawn surface at the drawn toe) at touchdown.

**The advisor's predictions for option 2** (addendum §3): lip-path time median 0.93–1.03 s, 85–95 % of stations within
0.1 s; place marginal (median 7.6–8.0 m, about 40–75 % in); tube area at stages 0.6 and 0.8 in band at 80 % or more
(W/L and tilt uncertain); jet water 0.9–1.05 of the case's; face and ledger unchanged; neighbours about unchanged; the
sea's face crossing back to about 4.8–5.2 m/s; the rows at 0.86–0.91 C.

**My predictions:**
- **Lip path: time passes** (median 0.92–1.00 s, at least 85 % within 0.1 s); **place fails** (median 7.2–7.9 m, under
  60 % in): phase 1's first rows to come down are the root rows on the cavity's back wall, 0.6–0.8 m short of the case's
  tip.
- **Tube**: area in band at stages 0.6 and 0.8 for 70–90 % of stations. **Shape at stage 0.4 fails again** (W/L and
  tilt): a void of about 0.005 H² there is a few centimetres across, so its diameter and tilt are set by the sampling.
- **Jet water**: 0.85–1.05 of the case's, a pass.
- **Face, ledger, flight, clear water**: unchanged passes. **Neighbours**: the release-time staircase stays near 87 %
  within 0.02 s (it belongs to the clocks), so it fails the registered 90 % again.
- **Join bar**: uncertain. With the lip off the sea's crossing ran 4.82 against the case's 4.76 m/s (the advisor), a
  change of about 0.05 m over the open time; T6's landings push the sea's face, so I expect 0.1–0.4 m, median, and
  the sea's crossing at 4.9–5.4 m/s. The seam step at touchdown 0.05–0.2 m.
- **Cost**: unchanged, about 0.3 ms a step for the thrown lip.

**What stops me**: as before. Any registered bar that fails; then I diagnose and change no constant.

## Run 4: three bugs that run 3 showed, fixed (registered 2026-12-01, 22:52 UTC, before run 4)

Run 3 (input as run 2's; `runs/t6-run3.txt`) failed the lip path's place, the tube, the jet water (87.8 % within ±20 %
against 90 %), the neighbours, the join (1.11 m) and the energy (26 landings added energy). Reading it, three of the
readings rest on bugs, none a constant:
1. **The landing surface** (`ThrownLip.drawnSurface`, the build). Behind the drawn throat it took the case's outer
   surface. At the case's touchdown frame, which the drawing holds, the case's landmarks are reassigned and the throat
   drops to the trough, so rows still inside the case's own jet read it as ground and "landed" at 0.95 case-s, 1.45 m
   short of the case's tip (a station trace, throwaway, shows it). Now: behind the drawn crest, the outer surface; from
   the crest on, the lowest crossing of the drawn frame (the face and the cavity's floor). The case's jet is the water
   the rows stand in for.
2. **The place's origin** (the probe). Run 2 and run 3 read the place from the sea's crest point at the throw; the
   case's place is from the case's crest, and the drawn crest stands 3.5 case-m (2.3–4.2) ahead of the sea's point at
   the throw (the face anchor). Now from the drawn crest at the throw. Run 3 re-read so: 6.58 m (5.03–7.11).
3. **The tube's thickness** (the probe). Each row's thickness was its water over its spacing to its neighbours, rows a
   few centimetres apart, so the half-thickness offsets were capped and zigzagged, lengthening the underside's arc
   (stage 0.6 reached at τ 0.42 s against the case's 0.59 s at station scale). Now one thickness for the sheet, its
   water over its mid-line's arc; the mid-line's own void is reported beside it as an upper bound.
Everything else is run 3's. No constant changed.

**Predictions for run 4** (mine): the lip path's time stays within 0.1 s at about 85–90 %, its place moves out to
about 7.3–7.8 m (still short: the first row is the bulge's centroid, 0.3–0.4 m behind the case's tip); the tube's area
at 0.6 and 0.8 stays below the band (the sheet's tip is that centroid, so the void closes from behind the case's tip);
the join and the seam step still fail (the sea's crossing ran 6.05 against the drawn 4.67 m/s in run 3); energy: fewer
landings adding energy, not none, while the sea stands above the drawn face.

## The two controls (registered 2026-12-01, 23:05 UTC, before they run)

Diagnostic only, asked by the coordinator: no design change, no run 5. Both use run 4's input, `t6-probe.ts` from this
commit, and the same join reader. The override is the probe's own (`--control`), made on `ThrownLip.prototype.release`
before the sea spins up; no URL reaches it.
- **(a) `--control off`**: today's swept barrel (the search without `&thrownLip=on`), read through a detached
  `ThrownLip` that only builds stations from the crash's own slices.
- **(b) `--control norows`**: `thrownLip=on` (the case's frame, no held jet) with no row ever released.
- **Run 4 again** with one more reader: where each row lands against the sea's 0.3 H crossing at that step, water and
  momentum behind it (on the sea's face and crest) and ahead of it. Same build and input, so its other numbers should
  repeat run 4's.

**My predictions.**
- (a): sea crossing 4.8–5.2 m/s (the advisor read 4.82 with the lip off); the drawn crossing faster, 5.5–6.4 (the
  anchor's catch-up); the gap from about −0.6 m at the throw to −0.3 to +0.1 at touchdown; seam 0.1–0.3 m.
- (b): sea crossing 4.9–5.5 m/s (no water leaves the crest, none comes back); drawn 4.67 as in run 4; the gap's change
  0.2–0.6 m; seam 0.2–0.5 m.
- Reading: if (b)'s sea is near 4.8 the rows push the sea; near 6.0, the frame or the drawn crash does.
- Run 4 again: most of the water lands behind the sea's crossing (75–95 %).
