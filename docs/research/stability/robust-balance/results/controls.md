# 3.6r controls

- **Filter fast path, every multiplier 1:** against `scheduledDesign(·, w)` at 36 knots (the 12 points × rails 0, 10°, 15°), max |Δ| over Φ, Γ, K, L, Φe, Γe, Ce, Φᴺ, the predictor = 0
- **Filter fast path, test vector A (noise only):** against `scheduledDesign(·, w)` at 36 knots (the 12 points × rails 0, 10°, 15°), max |Δ| over Φ, Γ, K, L, Φe, Γe, Ce, Φᴺ, the predictor = 0
- **Filter fast path, test vector B (noise and the LQR weights):** against `scheduledDesign(·, w)` at 36 knots (the 12 points × rails 0, 10°, 15°), max |Δ| over Φ, Γ, K, L, Φe, Γe, Ce, Φᴺ, the predictor = 0
- **The picture arm's factory:** at the 272 knots with a rail ≥ 12° (15°–40°) against `scheduledDesign(·, his weights)`: max |Δ| = 0; at the 68 rail-0 knots against 3.6n's R1 factory: max |Δ| = 0
- **3.6l's harness:** today's balance on today's picture, 24 cases, every measure against 3.6l's stored `cand.json` rows: max |Δ| = 0; the loop's ζ at rail 0 and the cap: max |Δ| = 0; the separate-board runner with today's board against 3.6l's `run`: max |Δx| = 0
- **Today's design on R1** (rail 0 and the cap) against 3.6n's stored `gate-R1.json` rows: max |Δζ| = 0. Rail 0: tall 6 0.225; tall 7 0.388; tall 8 0.135; tall 9.5 0.039; Compress 6 0.243; Compress 7 0.248; Compress 8 0.072; Compress 9.5 -0.032; tuck 6 0.219; tuck 7 0.178; tuck 8 0.018; tuck 9.5 0.077
- **Today's values through the gate (the control):** merit -38.347 (Compress 9.5 z1a), passes false; first evaluation 1052 ms (today's runs cached in it), second 458 ms.
  - ζ on R1 at rail 0: tall 6 0.225; tall 7 0.388; tall 8 0.135; tall 9.5 0.039; Compress 6 0.243; Compress 7 0.248; Compress 8 0.072; Compress 9.5 -0.032; tuck 6 0.219; tuck 7 0.178; tuck 8 0.018; tuck 9.5 0.077
  - checks failing: tall 8 [c1a]; tall 9.5 [c1a]; Compress 8 [c1a]; Compress 9.5 [c1a]; tuck 7 [c1a]; tuck 8 [c1a]; tuck 9.5 [c1a]
