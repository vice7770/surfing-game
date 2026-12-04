# 3.9g: the kinematic upward flow (`?flowW=kinematic`) — registration

*The builder (Claude Opus 5.5), surfer track, 2026-12-04, written 17:22 UTC, before any Canyon row. Branch `claude/flow-fix`
from `claude/speed-budget` `411e1b93`; the switch is `c13296a7`.*

## 1. The switch

`?flowW=kinematic` (off by default; `flowWSwitch`, pinned off online in `main.ts`): `PhysicalSurfWater.sampleAt`'s upward
flow becomes `(∂η/∂t + u·∇η) × v + (u·∇bed) × (1 − v)`, with `u` the depth-mean current (Σ weight·q/h, as today), `v` the
regime's own vertical weight (height/depth in shallow and bore water, sinh offshore), `∂η/∂t = −∇·q` as today.
Why: continuity with a depth-uniform `u` gives `w(z) = −u·∇h_still − (z + h)∇·u`, linear in depth, equal to `u·∇bed` at the
bed and to `∂η/∂t + u·∇η` at the surface (the advisor's form, knowledge base `94b19159`). Off: `rise × v`, unchanged.

## 2. Arms and benches

His address with the braced and dry legs (`&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`):
- **T / D = today** (off): 3.9f's T rows (`39f/runs`, b1 and m8 his way) and 3.9c's D rows (`39c/runs/b1/D`, all 11 b1
  scripts, labelled), reused. **C1 control:** 3.9f's b1 seed 1 T job rerun from this build (`39g/runs/ctl`): its rows must
  equal 3.9f's on every s, f and summary row (wall-time fields aside).
- **K = on** (`&flowW=kinematic` in the sea's address): b1 (Big, 1 s stick, hold 5) seeds 1–3 with 3.9c's 11 scripts plus
  `hisway:left,hisway:right`; m8 (Medium, 1 s stick, hold 8) seeds 1–3 with `none:straight, compress:straight, hisway,
  hisway:left, hisway:right`. The probe records `w0y`, today's upward flow at the same point and time (a twin water).

## 3. The reads (registered)

1. **3.9f's checks:** (a) on K's s rows, `w[1] − w0y` against `ub·sl` (median, q25–q75 of the residual, at the stand, tS 0–1,
   tS 0–2, the turn, the foot); (b) Dp ÷ (L tan axis) (3.9f's A1, `phases.py adv`), T against K, per phase. Expect (a)
   residual |median| ≤ 0.03 m/s where the board is at the surface; (b) the face's 0.30–0.42 moves toward 1.0.
2. **The budget by phase** (3.9f's `phases.py budget`, the same groups and phases) on b1 and m8 his way, T against K: vW and
   vG (the HUD) at tS 0–5 (medians, km/h), the drive and each drag term (km/h/s).
3. **Rule 9 on b1** against D (3.9c's `bench.py`, REL 2.0, GROUP big): line 1 the 36 Compress turns' balance falls ≤ 9; line 2
   paired Compress H by tS 2.5 median ≥ 0; line 3 no ride lasting in D falls in K. **The quick stability report** with K's
   address, against 3.9c's `quick-D` (today's) group by group and by CLAUDE.md's regression rule. **The full report only if
   lines 1–3 hold** (gate file `39g/gate-full`, written by hand after reading).

## 4. Predictions

- The advisor: the face gets slower, not faster. Big his way vW at tS 2 lower by 0.5–2 km/h (p 0.6); the hull's Dp ratio on
  the face rises to ≥ 0.6 (p 0.6); rule 9 line 1 met (p 0.7); falls within ±2 of D on b1 Compress (p 0.6).
