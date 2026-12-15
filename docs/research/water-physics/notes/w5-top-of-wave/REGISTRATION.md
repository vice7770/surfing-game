# W5 phase C registration: a real-shaped top behind `?crestShape`

The builder, 2026-12-14, written and pushed before the first phase C run. This follows the brief (`BRIEF.md`) with the changes the orchestration made when it accepted checkpoint 1 (21:34 UTC). Nothing here changes after the first run. Anything added later goes under a dated heading at the end.

## 1. The change

`?crestShape=ref` is an off-by-default switch, with `=half` as its dose arm. It travels in the sea's config (`SurfZoneConfig.crestShape`). Every spot reads it. Pool waves ignore it.

- **One module, `src/wave/CrestShape.ts`.** After each step's water and roller lenses, it finds the crests in every solver column (a column is fixed x; the waves travel +z).
- **A crest** is a wet local maximum. It needs a face H_f = crest − trough ahead (the least height within 40 m ahead, stopping at higher water) of at least 0.3 m, and a back H_b of at least max(0.1 m, 0.25 H_f). It is placed between cells by a parabola.
- **The local wave.** d is the still depth at the crest, and H/d = H_f/d. The direction comes from the crest line through the neighbouring columns. Distances s are taken along the travel direction (+ ahead).
- **The target.** The phase B table gives D(s) = 1 − F(s) at the local d and H/d. The sea's peak period T is interpolated once. The table holds at its edges: d 2–4.5 m, H/d up to 0.75.
  - Ahead of the crest, the target height is crest − H_f·D(s).
  - Behind it, the target height is crest − H_b·D(|s|).
  - Both keep the crest's height and place.
- **The window.** The shape applies from the crest to 0.6 S at full weight, then fades by smoothstep to nothing at S. S is the distance to that side's trough, at most 12 m.
- **The crest's weight** w is the product of four factors:
  - the dose (1 for `ref`, 0.5 for `half`);
  - smoothstep(0.35, 0.45, H/d);
  - 1 − smoothstep(0.2, 0.6, b), where b is the most breaking strength in the column's cells from 1 m behind to 3 m ahead of the crest. This fades the shape where the face breaks strongly;
  - 0 where a roller lens reaches the crest's top, from 2 m behind to 4 m ahead.
- **Keeping the volume.** The reference top holds less water than the game's wide top. At H/d 0.75 and d 3 it holds about 3.5 m² less ahead of the crest and 4.3 m² less behind, per metre of crest, against A1's median profile [C].
  - Each crest's loss is spread back over the water around it: a lift c·L(s) from the window's edge out to 40 m beyond it on both sides, fading over the last 10 m.
  - The lift is scaled by (1 − the most w·W of any crest there) and by smoothstep(0.3, 1.0, depth), so it stays out of every shaped window and off the swash.
  - c is solved per crest and column so that the shape and the lift sum to zero water. |c| is capped at 0.3 m, and any capped crest is reported.
  - Prediction [I]: c is 5–15 cm at the top's H/d.
- **Where it applies.** A node's height becomes (1 − Σ w·W)·η + Σ w·W·target + lift, with every crest's parameters interpolated between the two columns by matching crests.
  - It goes on the solver's surface before the roller lens's rise, the lip's carve and the library zone.
  - It applies on both sides of the one water: in `PhysicalSurfWater.nodeHeight` (felt) and in `SurfZoneSimulation.heightAt`, `writeUniformSnapshot`, `writeLensTops` and `writeUniformFields` (drawn).
  - Dry nodes are untouched.
- **Nothing else changes.** The solver's h, q and breaking stay as they are. Nothing pushes the board: no push along the crest, no felt-only slope, no extra drive.
- **The GPU tier.** The device steps the water and reads h, qx and qz back into the solver's arrays. Then `afterWater` runs on the CPU, and the shape with it. The snapshot and the felt nodes are CPU code on both tiers, so the switch has no shader or WGSL side. The test below checks this with the repo's CPU-stepping device double.

## 2. Arms and runs

The arms are `off` (no switch), `ref` (`&crestShape=ref`) and `half` (`&crestShape=half`).

- **R1, the climb and straight rides.** One job per arm and seed, seeds 1–5, run with `carve-falls/tools/queue.py` from a bundle built from the commit that holds the switch.
  - The setup is 3.9w's jobs-g0 line: his full address, Big waves, 12 periods, 8 s rides, the variant `on=&fastRail=on@1,8`, and EXTRA as 3.9w's, plus the arm's switch.
  - Scripts: `hisway,hisway:climb,hisway:climb1,none:straight,compress:straight,twin`.
  - ENV: `PITCH=on,PLACE=on,BODYROW=on,STANDROW=on`.
  - The climb drives are the headline's. The straight scripts and `twin` are 3.9x's take-off bench, on seeds 1–5 only (3.9x ran 1–20): a lean sample, said as such.
- **R2, the shape at the board's crests.** Phase A's `profile-probe.ts` runs with the arm's search on its own R1 tracks, on seeds 1–5 for `ref` and as many as time allows for `half`. The `off` arm reuses phase A's profiles if R1's off rows equal 3.9w's on rows; otherwise it runs again.
- **R3, the falls.** `npm run report:stability` runs four times:
  - the quick run after each change with the switch off;
  - the full run before the hand-back with the switch off;
  - the full run again with `--extra '<default>&crestShape=ref'`.
- **R4, one water.** Unit tests in `src/wave/CrestShape.test.ts`, plus a sea hash for the off arm (§3.3).

## 3. Pass lines

### 3.1 The headline
On R1's climb drives (`hisway:climb`, `hisway:climb1`), take the angled boards (ψ ≥ 30° from the fall line −∇η) at 0–1 m and at 1–2 m ahead of the crest.
- **The bar:** each bin's median HUD rate is at least 0 km/h each second, in the `ref` arm.
- The rate is phase A's (`a2_budget.py`, the same step filter). It is reported by steps and per ride (each ride's median, then the median of rides), with n steps and n rides in each.
- Rides at the top will be few (phase A had 4 and 2). The tables say so; the sample is not padded.

Reported beside it, per arm:
- the pointing-down boards (ψ < 30°) at 0–1 m (today −3.9 on 205 steps from 6 rides);
- the static what-if (phase A's §4), recomputed on each arm's own rows with that arm's measured slopes in place of the reference's;
- how many rides come back to the top (within 2 m ahead of the crest, standing, after the turn);
- the legs' share of the water drag wherever it shows. This is surfer-track work and isn't chased here.

### 3.2 The shape, like with like
On R2's sections through the board, tS 2–6 s, faces that are not breaking (phase A's split, b > 0.05 within 12 m):
- **The measure.** For each section, the reference for that section's own d, H/d and the sea's T is sampled at the same points from the same crest, scaled by its H. Both are measured the same way: the chords 0–1 and 1–2 m, A1's crest radius (a parabola through −1, 0 and +1 m) and A1's steepest point.
- **The bars (`ref` arm):**
  - the medians of the game's 0–1 m and 1–2 m chords are within ±2° of the reference's medians on the same sections;
  - the game's median crest radius is at most 2 m;
  - the game's median steepest point is 0.8–2 m ahead.
- Breaking faces are reported beside, unshaped by design.
- Prediction [I]: the chords pass. At H/d 0.75 the reference's own steepest point is 0.5–0.7 m ahead (phase B), and the game's 1 m nodes can't draw a point that close, so the steepest point is the line most at risk.

### 3.3 One water
- **Felt and drawn.** With the switch on, the felt surface at the render nodes equals the drawn snapshot to 1 mm or better (the test uses 1e-6 m). This holds at render spacings of 1 and 2 m, on a Canyon sea with shaped crests in view.
- **The tiers.** With the switch on, a runner stepped through the repo's CPU-stepping device double gives the same snapshot and felt heights as a CPU runner, byte for byte, at fixed steps.
- **The off arm.** It is byte-identical to today's. A probe steps the Canyon sea 600 steps without the switch and hashes h, q, the snapshot surface and felt heights at fixed points every 100 steps. Bundles built from this commit's parent and from the switch's commit must give equal hashes.

### 3.4 The take-off
On R1's seeds 1–5, `ref` and `half` against `off`:
- **The bar:** catches, stands, falls within 2 s of the stand and boards lost in the pop-up each no worse, per script (`hisway`, `none:straight`, `compress:straight`).
- With 5 seeds a difference of one ride is noise. A line fails only on a difference of three or more rides out of about 30, and every difference is listed.

### 3.5 The falls
- The quick run after each change and the full run before the hand-back pass with the switch off, with no regression by CLAUDE.md's definitions.
- With the switch on, every regression against the baseline is listed and explained.

### 3.6 Both aims
Stability (falls, balance reserve) and agility (turn speed, rides back to the top) are reported together for each arm. Neither is traded silently.

## 4. Other predictions [I]
- **`ref`, the shape.** The top at the board's crests goes from about 3/11° (0–1/1–2 m) to about 12–20/20–25°.
- **`ref`, the headline.** The angled boards' median at 0–1 m rises by 2–5 km/h each second. That's enough to reach 0 at 1–2 m; 0–1 m is uncertain.
- **Fewer returns.** Fewer rides come back to the top, because a steeper top costs more speed on the way up.
- **The pointing-down boards** at 0–1 m turn positive.
- **`half`** lands between `off` and `ref` on every measure.
- **The take-off** is the risk. The catch happens near the crest, so a peaked top may change catches and pop-ups either way.
- **No regression with the switch off** in the stability runs. With it on, some rides may change.

## 5. Not in scope
- fps or GPU timing (the orchestration's);
- the legs in the water (surfer track);
- Basilisk;
- any default or preset.

Stills only if the repo's still tools run headless.

## Addendum, 2026-12-15 (after the runs; nothing above changed)

- **§3.1's what-if wording.** It reads "with that arm's measured slopes in place of the reference's". That was a slip. The what-if that was run is the one the orchestration asked for: phase A's §4, the reference top's drive (the advisor's d 3.2, H 2.2, T 14 slopes) in place of each step's measured drive, on each arm's own rows (`phase-c/headline.py`).
- **R2's off arm.** It reuses phase A's profiles. R1's off climb rows (b, f and o) equal 3.9w's on rows byte for byte on all five seeds, so the tracks are the same.
- **A diagnostic added after the results.** `phase-c/shape-jumps.ts` counts crests whose weight jumps within one step. It is not a pass line.
