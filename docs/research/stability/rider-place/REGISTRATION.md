# 3.8y registration: where the game's surfer stands along the board in a deep turn, against the lab's band

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 17:08 UTC and pushed before any row these lines judge.
Brief: `BRIEF.md` (`e4fc6851`). Branch `claude/rider-place` from `claude/rail-pull` `08f86a45`. A measurement: probes only,
nothing in the game changes.*

## 0. What had been read and run when this was written

- **Read:** the brief; 3.8x's README (with the coordinator's §12), registration, lab (`rail-pull/lab/plant.ts`,
  `railpull.probe.ts`) and its published tables, including amendment D (the point rider at −0.30, −0.15 and 0.00 m at 3–6 m/s
  × 20–45°); 3.8v's README and tools; 3.8u's probe (`entry-pace/entry-probe.ts`) and job list; 3.8i's README §4.2 (the load
  point 4 cm ahead of the feet's middle at the release; the trim's reach 6.3 cm); the code that places the rider and reads the
  pitch ledger (`BoardBody.pitchCentres`, `alongOf`, `heightOf`, `bookPitchRider`; `AttachedRider.finish`'s pitch-ledger lines;
  `riderPosture.ts` `deckHeight`, `stanceFeet`; `TRIM_PRESSURE`); `CLAUDE.md`, `AGENTS.md`.
- **Run (no judged row):**
  - the lab (`lab/place-lab.ts`) on one context cell outside the grid, 9 m/s × 20° at −0.30 m: G 0.805, 3.8x's published
    value, with its proof row (the payload's `alongOf` = −0.300);
  - the game probe (`place-probe.ts`) as a smoke run on Canyon **Medium seed 9**, two periods (not a bench seed), to check
    that the `p` row carries the place.
- **Not read or run:** any lab cell of the grid below at a place other than 3.8x's three; any 7 m/s cell off −0.30; any rerun
  row of b1 or m8 with the place read-out; any of 3.8u's saved rows past their labels (`rides.jsonl`), which earlier rounds
  published.

## 1. The coordinates and the mapping

- **The frame.** The board's own frame (its shape coordinates): z along the board, 0 at mid-length, the tail at −L/2,
  L = 1.778 m. 3.8x's point rider sits at (0, 0.915, z) in it (`RIDERZ` = z). The game's pitch ledger gives places in metres
  from the tail (X). So **z = X − 0.889 m**. The feet's middle is 0.615 m from the tail, z = −0.274 m.
- **The mapping: the rider's centre of mass along the board, `Cz`.** The game reads it as `board.alongOf(rider.position)` less
  the tail's z (`AttachedRider.finish`). It is the lab's own definition of the rider's place (the point mass's board-frame
  z), read by the same function. **His place z = Cz − 0.889.**
- **Its check: the load line `Gz`.** This is the body's weight line along the effective gravity (g less the body's
  acceleration), from the centre of mass to the deck, where it meets the deck. It is where the board feels the weight. The
  lab computes it with the game's formula, taking the point's acceleration from its velocity change over the frame. It
  differs from `Cz` by the height over the deck × the effective gravity's tilt; the lab's rider stands 0.85 m over the deck
  and the game's Compress body lower. Every table gives the verdict on `Gz` beside `Cz`. Where the two disagree for a group,
  I report that the verdict depends on the mapping.
- **Also reported, not judged:** the feet's centre of pressure `Nz`, the stance point `Sz`, the planing pressure's centre `Lz`
  (the pitch ledger's `liftAt`; in the lab with `BoardBody.pitchLedger` on), the centre of mass's height over the deck `hC`,
  the board's pitch, and the load's distance from the pressure's centre (`Gz − Lz`).
- **The proof on one frame:**
  - the lab: the proof row of the first hold frame (the payload point, its world place, `alongOf` of it, and z = Cz − 0.889);
  - the game: on the first deep-window frame (§4) of the first A0 `compress:left` ride of b1 seed 1 that has one, the place
    recomputed by hand from the `p` row's world values, (x_rider − x_board)·forward(q) + the shape's centre-of-mass z,
    equals `Cz` − 0.889 to 1e-4 m.
- **The agreement check** (the brief's "one or two of 3.8x's rider places"): the grid's −0.30 and −0.15 cells read the place
  the game's way (`Cz` − 0.889 = z to 1e-6), and they reproduce 3.8x's G and loss on the cells 3.8x published (5 and 6 m/s ×
  30–45° at −0.30, −0.15 and 0.00: G to 0.001, the loss time to 0.02 s). This also checks that the pitch ledger, which only
  reads, leaves the lab unchanged.

## 2. The band (the lab)

- **The grid:** the place z ∈ {−0.35, −0.30, −0.25, −0.20, −0.15, −0.10, −0.05, 0.00, +0.05} m; 5, 6 and 7 m/s; 30°, 40° and
  45° of rail. That makes 81 cells per arm.
- **The procedure:** 3.8x's, step for step. The point is placed, settled straight for 2.5 s, and the rail is reached at 80°/s
  and held 8 s by the constraint, with yaw and slip free. The last 2 s are read. *Lost* = the slip past 30°, non-finite, or
  the draft past 1 m.
- **Arms:** off (today), the judged arm. `railWet=on` (3.8m's switch, ported by 3.8x) if time allows, reported only.
- **A place holds** a cell when the cell is not lost over the 8 s hold. **A place pulls** a cell when it holds with G ≥ 0.9
  (G as 3.8x: v × |mean yaw rate| / (g tan rail) over the last 2 s).
- **The band** B(v, rail) is the set of places that pull. **The wider band** H(v, rail), the places that hold, is reported
  beside it. Each band's width is its number of places × 0.05 m. If its places are not contiguous, each piece is reported,
  and the in-or-out test uses each piece.
- For the test, a band whose lowest and highest places are z_lo and z_hi reaches **[z_lo − 0.025, z_hi + 0.025]** (half a
  step past each).
- **How it moves** with speed and rail is reported as each cell's band (its pieces, width and middle). This is descriptive.
- **Also reported per cell:** the pull's rise (G from the path's turn at 0.1, 0.25, 0.5, 1 and 2 s after the rail is reached,
  3.8x's amendment B), the board's pitch, and the place read three ways (`Cz`, `Gz`, `Lz`) in the straight settle's last
  0.5 s, the hold's first 0.5 s, and the read window.

## 3. The bench rides and the proof that a rerun equals the saved rows

- **The probe:** `place-probe.ts` is 3.8u's `entry-probe.ts` with one read-only addition. With `PLACE=on` the `p` row
  (emitted with `PITCH=on`, the pitch ledger 3.8l built and every later probe kept on) also carries `hC`, the raw world
  values of the proof (`xr`, `xc`, `q`, `scz`), the trim held (`trm`) and the board's pitch (`pit`). No other row changes.
  The bundle is built from the committed branch.
- **The reruns:** his address with the braced legs, organic Canyon, `PERIODS=12`, as 3.8u ran them:
  - **b1:** Big seeds 1–3, the stick 1 s, hold 5 s. Arms A0 (braced) and U3 (`&entryPace=pace`). Scripts `compress:left`,
    `compress:right`, `twin`. U3 is P (`&entryPace=pace-compress`) in Compress row for row (3.8v's C4), so U3's Compress turns
    are P's.
  - **m8:** Medium seeds 1–3, his way steered, hold 8 s. Arms A0 and U3 (= P on his way). Scripts `hisway:left`,
    `hisway:right`, `twin`.
- **The proof:** every `f`, `o`, `w`, `b`, `r`, `tw`, `stand` and `summary` row of the kept scripts in the rerun equals 3.8u's
  saved row (`<scratch>/38u/runs/{b1,m8}/{A0,U3}/`) on every field the saved row has, in the same order. The `control` and
  `done` rows are set aside, since they name the scripts and the wall time. A file with any differing row is not read until
  the difference is explained.
- **Labels** (fell, the cause, fellAt, lasting): 3.8u's `rides.jsonl` (the report's own cause rule). The equality carries
  them over.

## 4. The in-or-out rule

- **The deep window** of a steered ride is the standing frames from the first frame with tS ≥ 1.0 whose rail toward the steer
  (side × `o.rail`) is ≥ 27.5°, for 0.5 s (31 frames), cut at the fall. A ride with no such frame is *shallow*; its greatest
  rail toward the steer is reported.
- **Each frame's cell:**
  - the speed through the water (`f.vW`) to the nearest of 5, 6 and 7 m/s. Frames under 4.5 m/s, or at 7.5 m/s and above,
    are *off the grid*;
  - the rail to the nearest of 30°, 40° and 45°: [27.5, 35) → 30; [35, 42.5) → 40; 42.5 and above → 45.
- **Each frame's place:** z = `Cz` − 0.889 (the check: `Gz` − 0.889).
- **A frame** is *in* when z lies in its cell's band (§2, ± 0.025 m); *behind* when below it; *ahead* when above it; *no band*
  when no place pulls its cell.
- **A ride** is *in* when at least half of its on-grid window frames are in. Otherwise it is *behind*, *ahead* or *no band*,
  by the most frames among the ones not in. A ride with no on-grid frame is *off the grid*.
- The same rule is read against the wider band H, and reported.
- **At the falls:** the balance falls after the release (cause balance, fellAt ≥ 2.0 s) are read the same way over the window
  from fellAt − 0.5 s to fellAt − 0.25 s. Its frames under 27.5° of rail are counted as *shallow*, and its frames off the
  speed grid as *off the grid*.
- **The groups:**
  - b1, each arm, the Compress turns with a deep window:
    - (a) the turns that turn least: the bottom third by H by tS 2.5 (3.8v's `bench.py` H, the heading toward the steer from
      tS 1.0, `o.hdg`), among the arm's turns with H defined;
    - (b) the top third, the turns that turn most;
    - (c) the balance falls after the release;
    - (d) the turns that last the hold.
  - m8 (his way): (c) and (d).
- **The answer to the brief's question 3:**
  - For each group: the counts in, behind, ahead, no band and off the grid; the median z; and the median distance outside the
    band.
  - **He sits outside the band** in a group when more than half of its rides with an on-grid window are not in.
  - **A difference from the turns that hold** is when, between (a) and (b) or between (c) and (d), the shares in differ by at
    least 0.25 and the median z by at least 0.025 m.

## 5. What sets his place (the brief's question 4; descriptive)

- On each deep-window frame his place splits into three terms:
  - the feet's middle (z = −0.274, fixed by `stanceFeet`);
  - `Sz` − 0.615, the stance point against the feet's middle;
  - `Cz` − `Sz`, the body over its stance point (the posture).
- Also read: `Nz` − `Sz`, the feet's centre of pressure against the stance point (the trim's reach, at most 0.063 m), and the
  trim held, `trm`.
- If he sits outside, the term that would have to change, and by how much, to bring him in is named, with one or two designs
  for a later round. Nothing is built.

## 6. The pull's sag on the bench (the brief's question 5; descriptive, [I] on a wave)

- **On the b1 Compress turns with a deep window,** G(t) = |u| × ψ̇ / (g tan rail). Here u is the board's level velocity through
  the water (`b.vb` less `b.w`, x and z), ψ̇ its heading's rate (frame differences, the mean over ± 0.05 s, as the lab's rise),
  and the rail is side × `o.rail` on that frame.
- It is read at 0.1, 0.25, 0.5 and 1.0 s after the deep window's start, as medians per arm, beside the lab's rise at the
  matched cell and the place nearest his.
- A second read takes the board's yaw rate (`f.yaw`) in place of ψ̇.
- On a wave the face's slope and the moving water enter G, so the bench's G is not the lab's flat-water G [I].

## 7. The height check (descriptive)

The lab's band is also run with the point rider at the game's Compress height. RIDERY = the deck's height + the median `hC`
over the A0 deep windows, rounded to 0.01 m. It is run at all nine places, 6 m/s × 40° and 45°, and 5 and 7 m/s × 40°. It
answers whether the band moves when the rider is as low as the game's.

## 8. Processes and order

- **One queue** (`tools/queue.py`): at most 4 of mine at once. None starts while 8 or more run machine-wide (node with
  `--max-old-space-size`).
- **The order:** the lab grid (off), then the six reruns, then `railWet=on` and the height check.
- Environment settings go to the processes as a dictionary, never as one shell word.

## 9. Predictions (written before the rows)

- **Q1.** On the off arm at 6 m/s × 40–45°, the band B is 0.05–0.15 m wide, with its middle between −0.20 and −0.10 (p 0.6).
- **Q2.** At 5 m/s × 40–45°, no place pulls (p 0.7).
- **Q3.** In the A0 deep windows his place (`Cz`) is between −0.30 and −0.20, behind the band on most on-grid rides (p 0.55).
- **Q4.** His `Gz` lies further back than his `Cz` in the deep window (p 0.6).
- **Q5.** The bench's G sags at about 0.5 s, as the lab's does (p 0.4).

## 10. Amendment A (17:12 UTC, after the lab grid's off rows were read and before any bench row was read)

**What had been read.** The off arm's 81 lab cells (`<scratch>/38y/lab/off.jsonl`, run 17:10–17:11 UTC; `out/band-off.out`).
The bench reruns were running; none of their rows had been opened.

**What the lab rows showed that the registration did not foresee.** In the lab, the point rider's load line `Gz` lies 0.07 to
0.44 m behind his centre of mass `Cz`. He stands 0.85 m over the deck, and the board rides 2–22° nose up. So the check in §4,
"z = `Gz` − 0.889 judged against the band of §2", compares unlike things: the band's places are centres of mass, not load
lines. As written it decides nothing. It is still reported, marked as such.

**Added (the `Cz` rule of §4 is unchanged and stays the mapping):**
1. **The load-line band.** For each cell, each place that pulls has a load line: its `Gz` over the hold's first 0.5 s (`e`),
   the same span as the game's deep window. The load-line band's pieces run from the lowest pulling place's line to the
   highest's. Each end reaches half the gap to the neighbouring place's line (or half the cell's mean gap at the grid's end),
   as the ± 0.025 m does for the places. The game's `Gz` is judged against this band by §4's frame and ride rules. The wider
   band (the places that hold) is carried over the same way.
2. **The height check (§7) names the mapping that carries over.** It reports how far the band moves, read in `Cz` and read in
   `Gz`, when the point rider is lowered to the game's Compress height. If one reading moves by at least 0.05 m less than the
   other at the median over the check's cells, that reading carries over between heights. Its verdict is the one "For Vicente"
   states first; the other is given beside it. If neither moves less by 0.05 m, both verdicts are given as equal.

## 11. Amendment B (17:25 UTC, after b1 seed 1's and m8 seed 1's rerun rows were read; the registered lines are unchanged)

**What had been read.** b1 seed 1 (A0 and U3) and m8 seed 1 through `tools/place.py`; both reruns equal 3.8u's saved rows
(`tools/same.py`). Seeds 2–3 were still running.

**What they showed.**
1. **The deep windows on b1 are off the lab's grid.** The rail reaches 27.5° at 9.5–12 m/s through the water (about the
   release), or after the board has slowed to 2–3 m/s. No seed-1 window frame falls in 4.5–7.5 m/s. So the registered rule
   will mostly answer "off the grid".
2. **The proof on one frame misses its 1e-4 m.** The hand recomputation from the `p` row's end-of-step values,
   (x_rider − x_board)·forward(q) + the shape's z, sits 0.6–1.3 cm ahead of the ledger's `Cz` − 0.889. The gap grows with the
   board's speed (about 2 substeps × the speed along the board). [I] The ledger books the rider's place within the substep
   with a lag against the board's pose.

**Added, descriptive (these did not exist before the rows; the registered rule and its verdicts stand as written):**
1. **The grid extended** to 4, 8, 9, 10, 11 and 12 m/s, with the same 9 places and 3 rails and the same rules. It makes
   `out/band-ext.out` and a second band file. The in-or-out rule of §4 is then read again with the speed matched to the
   nearest of 4–12 m/s (frames under 3.5 m/s and from 12.5 m/s up are off the grid). These reads are reported as the
   extension's, beside the registered ones.
2. **The end-of-step place `Ch`**, the hand recomputation, is judged beside `Cz` by the same rule. The two differ by at most
   1.3 cm against the rule's 2.5 cm margins.
