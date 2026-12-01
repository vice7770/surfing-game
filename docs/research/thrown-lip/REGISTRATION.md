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
