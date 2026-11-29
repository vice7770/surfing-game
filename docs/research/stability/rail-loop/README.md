# 3.6v: does the balance hold the board on its rail? Closed twins kicked in the steer

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-29. Branch `claude/rail-loop`, from `claude/deep-picture`
`90db798f` with the brief (`9e8890e9`) and 3.6q's probe and tools (`git checkout 1cac442e --
docs/research/stability/rail-picture`, docs only). `BRIEF.md` in this folder is the work order and the authority for
scope. Part 1 only: a measurement, no `src` change. His address throughout (the probe's):
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6`.*

## 0. Pre-registration (Q3 and Q4), committed before any twin row is read

**What I had read when writing this.** The brief; `CLAUDE.md`; 3.6q's README §0–§12 and the coordinator's review §13
(`2561e363`), its `rail-probe.ts` (all of it), `design/gate.ts`, `design/m.ts`, `design/picture.ts`, `tools/run.sh`;
3.6d's README §0.4–§0.11 and `responseLib.ts` (`group`, `linearity`, `prony`); 3.6t's README §0–§6 and the review §13,
its `twin-probe.ts` header and `screen.py`'s header; 3.6l's `lean-speed/tools/lib.ts` (`Replica`, `blendOf`, `run`,
`loopDamping`); in `src`, `closedLoop` and `leastDamping`. 3.6p's README was not reread (the brief's summary of §1 and
§7 is used).

**What had been run before this commit.**
- **The twin runs were launched at 05:20:40 and 05:20:45 UTC** (off, Big seeds 1 and 2; §0.2), before this
  pre-registration, to use the time. Their rows have not been opened: only the files' sizes and the runner's
  `status.txt` were looked at.
- **Model-only development, on the known plant** (no game row): the closed loop's eigenvalues (`tools/eig.ts`), the
  known plant's 20-tick responses (`tools/dev1.ts`), candidate estimators on them (`tools/dev2.ts`: shared-pole Prony on
  Ω and the bank and on all thirteen channels, orders 2–8; `tools/dev3.ts`: the eigensystem realization, ERA, on all
  channels and both kick channels, orders 4–16), and the slowest mode's share of the response (`tools/modeShare.ts`).
  **What they showed, before this was written:** none of those candidates recovered the known plant's growth in
  20 ticks, even noise-free. The registered candidates (§0.4) are the brief's three families; their control was
  started at 05:29:31 UTC (`known.mjs`, sha1 `eae4f991…`) and is read only after this commit.

### 0.1 Frames, signs and times (3.6d's and 3.6q's)

- Model signs, state x = [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, δ, τ_a]; a response is per unit model-sign command (the kick κ =
  −δ), m = 0 … W ticks (60 Hz) after the kick tick; m = 0 is the kick tick, read before the kick acts.
- **The two signals read** (the brief's): **Ω**, the board's yaw rate about the world's up (rad/s, the game's sign; ≈ −r),
  and **the body's bank**, the sense y0 (= θ, model sign). Each set's response g = (r₊ − r₋)/(2κ).
- Times tS are s after the ride's first standing frame; the steer is ±1 from tS 1.0 for 1.0 s.
- **The rail of a set** is the base's tick argument at the kick tick, `kbase.args.rail` (the schedule's rail, `sRail`,
  capped at 12°). **A rail set**: rail at the kick ≥ 8° and the base's schedule speed ≥ 4 m/s on every tick m = 0 … W
  (3.6q's amendment 1).
- **Growth rate λ** (per second): > 0 grows, < 0 decays; for a mode z per tick, λ = 60 ln|z|. ζ where an oscillation
  is read.

### 0.2 The probe and the runs

**The probe** (`loop-probe.ts`): 3.6q's `rail-probe.ts` with two additions and nothing else changed: `KICK_TIMES` from
the environment (default 3.6d's 1, 1.5, 2, 2.5) and `deepPicture` in `RIDER_KEYS` (as 3.6t's `twin-probe.ts`). Bundled
from this branch (`36v/bin/loop-probe.mjs`, sha1 `5e565e31…`).

**The runs** (`tools/run.sh`): Canyon Big seeds 1–3, PERIODS 12, HOLD 5, TURN_AT 1, TURN_FOR 1, his address with
`&cueLater=on&plantFloor=6`, knobs off; **closed twins only** (`MODES=closed`), **δ × ¼** (`DELTA_SCALES=0.25`: 1.25 × 10⁻³
rad on the ankle, 0.25 N·m on the twist), +1, −1 and +2, **kicked at tS 1.0, 1.4, 1.6, 1.8 and 2.2 s**; the scripts
`compress|crouch|none:left|right` and `compress|crouch:straight`, every one with its twins; one process per build and
seed. Builds: **off** (no switch) and **deep** (`&deepPicture=on`, 3.6t). At most 2 of my processes at once, each
started only while fewer than 8 game processes run machine-wide. Raw rows in `<scratch>/36v/runs/`.

### 0.3 The sets and the mask (3.6q's, unchanged)

A **set** is a base ride, a channel (ankle or twist) and a kick time with its three twins (+1, −1, +2). **It is
readable at W** if, in this order:
1. it is complete, passes 3.6d's `pre` (every twin equals the base bit for bit before the kick) and `held` (the held
   command differs by exactly δ × size at the kick tick);
2. W_eff = min(W, frames to the earliest fall of the base or a twin) ≥ 15 ticks, and the speed floor holds (§0.1);
3. **3.6q's mask: no clamp bit is met on any frame kf … kf + W_eff by the base or any of its three twins** (`mAf`,
   `mTf`: 1 the rest at the room, 2 past the hip's share, 4 the rotor at its torque, 8 the rotor at its range, 16 the
   twist past its range, 32 the controller's clamp, 64 the kicked twist past the limit); a missing frame fails;
4. **3.6d's linearity** over m = 1 … W_eff on y0–y6 and Ω: e_sym ≤ 0.05 and e₂ ≤ 0.10.

**The window is W = 20 ticks (0.33 s)**, 3.6q's. *A note on the mask:* the brief describes it as "no clamp, bound or
limit changes state between the twin and its rider"; 3.6q's mask (registered here, as the brief names it) is
stricter: no clamp met by either. The brief's literal reading (each twin's per-frame mask equal to its base's) is
reported beside, in the census only (§0.7).

**Bins** (beside each table): the stance's 3.6e speed bins by the kick-tick speed (Compress [8.7, 10.1], the tuck
[8.5, 10], tall [9.2, 10.4] m/s), the bins Q's multipliers are fitted in. Q's growth at 6–8 m/s is a bin-0 prediction.

### 0.4 The estimator and the known-plant control (the brief's Q3), before any game set counts

**The candidates** (`tools/loopLib.ts`, `ESTIMATORS`, in this order), each on one set's Ω and bank responses, each signal
scaled to unit RMS over m = 1 … W:
- **E1, E2 — a dominant real exponential beside one damped swing**, fitted jointly to both signals: x_c[m] ≈ a_c e^{λt} +
  e^{−σt}(b_c cos 2πft + c_c sin 2πft), over m = 1 … W (E1) or m = 7 … W (E2, after the 0.1 s line has passed the kick
  back to the controller); λ −12 … +6 /s by 0.1, σ −4 … 30 /s by 0.5, f 0.8 … 5 Hz by 0.1 on a grid, linear in the
  amplitudes; the least residual kept; λ is read.
- **E3 — the envelope's slope**: the least-squares slope of ln √(Ω̃² + θ̃²) against time over m = 7 … W.
- **E4–E9 — a short Prony with poles shared by both signals**: one linear prediction of order p fitted to both
  signals by least squares, its poles, each pole's energy share over both signals; p = 2 (E4 m 1 … W, E5 m 7 … W: the
  largest-share pole), p = 4 (E6, E7) and p = 6 (E8, E9) (the largest λ among the poles carrying ≥ 10 % of the energy).

*Why these:* they are the brief's three families (a dominant real exponential, an envelope slope, a short Prony), each
read from the two signals the brief names, at two starts (the kick, or after the line's six ticks).

**The known plant** (`tools/known.ts` on `tools/knownSim.ts`): the linear model's own closed loop with the shipped
`PredictiveController` (his weights, the 'tan' aim, the 0.1 s line) on a picture's board, at a constant speed, Compress's
0.30 m and the 12° cap, the bench's ask (a full stick for 1 s from tS 1.0); the base and its closed twins as the
probe builds them (the kick on the command the board receives for one tick, the controller's line untouched), kicked at
tS 1.4, 1.6, 1.8 and 2.2 s on the ankle and on the twist (8 sets per cell); the mask (the controller's clamp, the only
clamp the model has) and the linearity line over the window. **The truth** is the closed loop's largest growth,
max 60 ln|z| over `closedLoop`'s eigenvalues:

| cell (Compress, 12° cap) | 6 m/s | 7 m/s | 8 m/s |
| --- | --- | --- | --- |
| today's design on today's picture | −1.60 /s | −1.59 /s | −1.89 /s |
| today's design on Q | +1.44 /s | +1.94 /s | +1.26 /s |

(On today's picture every slowest mode is real and decays; its ζ 0.53–0.56 in the brief is the loop's least damping
ratio, set by a 26–28 Hz mode, not by the slow modes.)

**It passes** for an estimator if, in each of the six cells, the median over the cell's read sets has the truth's sign
and lies within ±25 % of the truth's rate, **both noise-free and with noise** (20 draws of Gaussian noise at 5 % of
each signal's RMS added to every read set, the median over sets and draws; 5 % is the linearity line's tolerance, the
size of departure a read game set may carry). **The first passing estimator in the order above is the round's
estimator.** If none passes, **no estimator reads the loop's growth in 20 ticks, and the round stops there** (the
brief's rule): no growth, decay or ζ is computed from any game set.

Reported beside, deciding nothing: the same estimators at W = 30, 40, 60 and 90 ticks on the known plant (which window
would read it), and every cell at 9.5 m/s and for the tuck (0.45 m) and standing tall (0).

### 0.5 The read-out and the decision (Q3, Q4), if an estimator passes

- **Per stance, speed bin, kick time and build:** the readable fraction (readable rail sets / rail sets), the median λ
  with its bootstrap 5–95 % (2000 resamples of the sets by base ride and kick time, seed 36), and the share of read
  sets with λ > 0; ζ where the estimator reads an oscillation.
- **Q4, for Compress with the switch off, pooled over kick times 1.4, 1.6, 1.8 and 2.2 s:**
  - **it grows** if the median λ > 0, its 5–95 % > 0, and ≥ 60 % of the read sets grow;
  - **it is damped** if the median λ < 0, its 5–95 % < 0, and the median ζ ≥ 0.2 where an oscillation is read;
  - **otherwise it is unsettled.**
- The tuck and standing tall are read the same way, as the comparison; the straight controls and the deep build beside.
- Q's and today's picture's predictions at each set's own kick-tick speed (the known plant's truth at that speed,
  depth and the cap) beside the game's rates.

### 0.6 Q5, beside (deciding nothing)

1. **The kicks at tS 1.0** (the rail building), by the same estimator, if one passes.
2. **The bench's falls in 3.6t's rows** (`tools/q5fall.py`, needing no estimator): the bench (`compress|crouch:left|right`,
   Big seeds 1–3 and the test wave's eight), off (3.6j's off rows, `<scratch>/36j/scr/off`) and on (3.6t's,
   `<scratch>/36t/scr/deep`); every balance fall at tS ≥ 1.0 by the report's labels (`rides.jsonl`). **The delay** is
   tS_fall − 1.0 s. **The swing at the steer's start** is the range (max − min) of the board's yaw rate (`f` rows'
   `yaw`, deg/s) over tS 0.5–1.0 s. Table 1: per configuration, the falls, the median swing and the median delay, and the
   median delay per tercile of the swing (terciles over both configurations' falls). Table 2: the rides falling in both,
   paired: k = swing_off / swing_on, Δ = delay_on − delay_off; the median Δ, the median ln k, the hypothesis' Δ =
   ln k / rate for rate 1.3 and 1.9 /s, and the share of pairs with Δ inside that band.

### 0.7 Reported whatever the control says (deciding nothing)

- **The controls on the game rows** (no response read): the probe at identity with the switch off (seed 1's base `f`
  rows of `<stance>:left|right` identical, line for line per script, to 3.6q's pilot rows `36q/pilot/big_s1_<stance>.jsonl`;
  the straight scripts' `f` rows on seeds 1–3 against 3.6d's twin runs `36d/twins/big_s<n>.jsonl`, every field the rows
  share); **the zero twins bit for bit** (every base ride's zero twin: `maxDiff` 0, `lastT` = `lastA`); the sets'
  `pre` and `held` counts.
- **The census of what limits the readable sets** (`tools/census.ts`): per stance and kick time, the rail sets stopped
  by each check in §0.3's order at W = 20; the readable fraction at W = 20, 30, 40, 60 and 90; for the mask: each bit's
  count, whether the base meets it or only a twin, and the first frame after the kick it is met (median); the kick-tick
  speed and rail; and the brief's literal mask (§0.3) beside. The linearity line enters only as a pass count.
- **If no estimator passes**, the deep build's runs are not started (they would decide nothing); the off runs of seeds
  1–3 complete for the controls and the census.

### 0.8 My predictions (before the known plant's control is read and before any twin row)

1. **The known-plant control fails at W = 20 for every candidate** (probability 0.85), from the development runs: the
   20-tick responses of today's design on today's picture and on Q differ by 10–30 % and look alike in shape (a rise and
   one swing); the slow modes are not separable in a third of a second. If one passes, it is E1 or E2.
2. Beside: some candidate passes by W = 60–90 (probability 0.5).
3. The probe's identity holds bit for bit; the zero twins are bit for bit.
4. The census: at W = 20 about a third of Compress's rail sets readable, as 3.6q's open twins (48 % on seed 1); the
   base's own clamps (bits 1, 2, 16, 32) the main stop; at W = 60 under 10 %.
5. Q5 table 2: the paired delays fall inside the hypothesis' band in under half the pairs.

### 0.9 The order of the round (UTC, 2026-11-29)

| time | step | commit |
| --- | --- | --- |
| 05:16 | the brief and the reading | — |
| 05:20:40, 05:20:45 | the probe bundled; **off seeds 1 and 2 launched** (6 game processes running machine-wide, then 7) | — |
| 05:21–05:29 | the model-only development (§0, "What had been run") | — |
| 05:29:31 | the known-plant control started (`known.mjs`) | — |
| (this commit) | **the pre-registration**, before the known plant's control is read and before any twin row | |
