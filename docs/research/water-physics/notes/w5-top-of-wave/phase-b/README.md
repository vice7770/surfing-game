# W5 phase B: the stream-function table

The builder, 2026-12-14 (21:39–21:50 UTC). Offline only; no game code ran.

**What.** The advisor's `probe/streamfn.mjs` (Rienecker & Fenton 1981 / Fenton 1988), copied here with one addition: a JSON line holding the normalized front profile F(s) = (η(s) − trough)/H, s = 0–24 m ahead of the crest every 0.25 m.
- The grid: H/d 0.45–0.75 by 0.05, d 2–4.5 m by 0.5, T 10–16 s by 2; 168 cells at N 96, 24 continuation steps (`run-table.sh`).
- `gather.py` builds `out/table-n96.json` and prints `out/gather.txt`. `gen-table.py` writes the game's table, `src/wave/crestShapeTable.ts` (F to 12 m, 49 values a cell; committed with the switch).

**Results** [M], all in `out/gather.txt`:
- 154 of 168 cells converge. The 14 that don't are the short, deep cells (T 10 at d ≥ 2.5 with H/d ≥ 0.6–0.75, and T 12 at d ≥ 4 with H/d ≥ 0.7). They fail again with 64 continuation steps (`out/n96s48/`). Each holds the highest converged H/d of its (d, T), as the brief's hold at 0.75 does above the table.
- Convergence, N 96 against N 128 (`out/n128/`):
  - four cells agree to at most 0.002 of H in F over 0–12 m and 0.08° in the chords;
  - the near-limiting cell (d 2, H/d 0.75, T 16) has a crest radius of 0.63 m at N 96 against 0.59 m at N 128, and its steepest point moves from 0.54 to 0.84 m (25.8° against 25.0°);
  - two cells converge at N 96 and not at N 128, as the advisor found at N 160.
- At T 14 (d 2 / 3 / 4), the 0–1 m and 1–2 m chords, crest radius and steepest point:

  | H/d | d 2 | d 3 | d 4 |
  |---|---|---|---|
  | 0.45 | 4.8/10.3°, R 5.4 m, 11.0° @ 2.0 m | 3.5/8.8°, R 7.8 m, 11.2° @ 2.9 m | 2.8/7.4°, R 10.1 m, 11.4° @ 3.8 m |
  | 0.60 | 10.0/16.7°, R 2.3 m, 17.1° @ 1.4 m | 7.8/16.3°, R 3.2 m, 17.4° @ 2.0 m | 6.4/15.0°, R 4.1 m, 17.7° @ 2.6 m |
  | 0.70 | 16.5/20.4°, R 1.1 m, 22.2° @ 1.0 m | 14.5/22.3°, R 1.4 m, 22.7° @ 1.4 m | 13.0/22.7°, R 1.8 m, 23.1° @ 1.7 m |
  | 0.75 | 21.6/21.4°, R 0.6 m, 25.9° @ 0.5 m | 21.5/24.4°, R 0.7 m, 26.4° @ 0.6 m | 21.7/26.0°, R 0.7 m, 27.2° @ 0.7 m |

- **The profile doesn't collapse exactly on s/d.** At fixed H/d, F at the same s/d spreads by 0.02–0.06 across d and T, so the game keeps all three axes. It interpolates T once, at the sea's peak period.

**What it means for phase C** [C]:
- **The game's measured top looks like a lower wave.** Its top (A1: 2.9/10.7°, R 7.8 m) matches the reference at H/d about 0.45, d 3, but its height is H/d 0.76. The game's wave is round and wide for its height.
- **At H/d 0.75 the reference is steepest 0.5–0.7 m ahead,** short of the registered 0.8–2 m band. The game's 1 m nodes can't draw that point. The like-with-like measure in `../REGISTRATION.md` is what decides.
