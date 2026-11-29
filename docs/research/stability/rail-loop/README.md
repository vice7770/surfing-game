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
| **05:31:04** | **the pre-registration**, before the known plant's control is read and before any twin row | `b5785124` |
| 05:32 | the first control run stopped unread (only its header printed): E1–E2's grid search was too slow; their implementation made faster (the same grid, the same definition, the Gram matrices' inverses precomputed), checked on a synthetic signal (λ 1.5, σ 3, f 2 returned exactly) | — |
| 05:33:01–05:33:31 | **the known-plant control run** (`known.mjs` sha1 `a8d1439c…`) and **read: no estimator passes** (§1) | — |
| 05:34–05:35 | beside, deciding nothing: the control with the controller's clamps lifted (`FREE=1`; with it off the tool reproduces `known.md` byte for byte); the runner stopped before the deep build (§0.7), off seed 3 queued alone (`run3.sh`) | — |
| 05:36–05:40 | beside, deciding nothing: ERA at a 1 s window (model only, `tools/dev3.ts`), the loop's growth against the speed (`tools/speedTable.ts`); the census and Q5's readers written | — |
| **05:38:26** | the known-plant result, the readers of §0.6–§0.7, before any twin row is read | `8e04cc5c` |
| 05:40:46 | Q5 item 2 on 3.6t's rows; the predictions at the twins' speeds | `cffea623` |
| 06:14:42, 06:34:10 | off seeds 1 and 2 exit 0 (3 242 s, 4 405 s); off seed 3 starts 06:34:18 | — |
| **06:34:31** | **the twin rows first opened**, by the committed census (seeds 1–2): controls and mask counts only | — |
| 06:36:27 | the census on seeds 1–2 and the write-up | `0cb83378` |
| 07:35:39 | off seed 3 exits 0 (3 681 s); the census rerun on seeds 1–3 at 07:35:51 | — |
| (this commit) | the census on seeds 1–3; the README final | |

---

## 1. The known-plant control: no estimator reads the loop's growth in 20 ticks, so the round stops

*Input: `tools/known.ts` (bundle sha1 `a8d1439c…`), the linear closed loop of §0.4: the shipped controller on today's
picture or on Q, Compress 0.30 m, the 12° cap, 6, 7 and 8 m/s held; closed twins at δ × ¼ kicked at tS 1.4, 1.6, 1.8 and
2.2 s on the ankle and the twist; 3.6q's mask (the controller's clamp) and 3.6d's linearity over m = 1 … 20; Ω and the
bank at unit RMS; λ per second. `results/known/known.md` (all windows and cells), `known.json.gz`.*

**The registered window, W = 20 ticks (0.33 s): the median λ of each cell, noise-free / with 5 % noise (sets read of 8):**

| estimator | today's on today's, 6 m/s (truth −1.60) | on Q, 6 (+1.44) | today's, 7 (−1.59) | Q, 7 (+1.94) | today's, 8 (−1.89) | Q, 8 (+1.26) | passes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E1 real + swing, m 1…20 | +5.85 / +6.00 (8) | +3.60 / +3.95 (4) | +5.80 / +6.00 (8) | +3.55 / +3.80 (2) | +5.35 / +5.40 (8) | +2.95 / +3.10 (2) | no |
| E2 real + swing, m 7…20 | +4.45 / +3.90 (8) | +1.65 / +2.00 (4) | +3.25 / +3.05 (8) | +2.40 / +2.55 (2) | +2.45 / +2.35 (8) | +2.20 / +1.95 (2) | no |
| E3 envelope slope, m 7…20 | +5.79 / +5.58 (8) | +5.45 / +5.41 (4) | +5.65 / +5.46 (8) | +5.16 / +5.08 (2) | +5.35 / +5.14 (8) | +4.81 / +4.71 (2) | no |
| E4 Prony p 2, m 1…20 | −1.00 / −5.29 (8) | −1.55 / −3.89 (4) | −2.36 / −6.33 (8) | −3.34 / −4.11 (2) | −3.47 / −6.29 (8) | −3.82 / −4.65 (2) | no |
| E5 Prony p 2, m 7…20 | +1.08 / −3.37 (8) | +1.64 / −2.70 (4) | +0.32 / −3.35 (8) | +1.08 / −2.58 (2) | +0.01 / −3.29 (8) | +1.16 / −2.95 (2) | no |
| E6 Prony p 4, m 1…20 | +1.35 / −0.93 (8) | −0.42 / −0.92 (4) | −0.75 / −1.70 (8) | −0.42 / −1.91 (2) | +1.59 / −2.42 (8) | −0.53 / −1.93 (2) | no |
| E7 Prony p 4, m 7…20 | +2.21 / −0.44 (8) | −0.45 / +0.47 (4) | +1.57 / −0.86 (8) | +1.00 / −0.17 (2) | +1.32 / −1.02 (8) | +0.09 / +0.02 (2) | no |
| E8 Prony p 6, m 1…20 | +3.84 / −1.47 (8) | +0.97 / +0.37 (4) | +2.56 / −2.38 (8) | +1.06 / −0.43 (2) | −0.21 / −2.27 (8) | +1.30 / −0.42 (2) | no |
| E9 Prony p 6, m 7…20 | −0.60 / −0.06 (8) | +0.77 / −1.32 (4) | +0.64 / −1.38 (8) | +1.49 / −1.52 (2) | −1.17 / −2.01 (8) | +1.12 / −1.62 (2) | no |

1. **No candidate passes, so by §0.4 (the brief's rule) no growth, decay or ζ is read from any game set.** No candidate
   even gets the six signs right noise-free: E1–E3 call every cell growing (they read the response's rise after the
   kick), E4 calls every cell decaying, and E5–E9 scatter. With 5 % noise every Prony variant's read moves by 1–6 per
   second. Q4's decision for Compress is therefore **not reached**: neither "it grows" nor "it is damped" — *the loop's
   growth cannot be read in 20 ticks*.
2. **Why** (model only, `tools/modeShare.ts`, `tools/dev1.ts`): in a third of a second the kicked response is a rise and
   one swing (Ω crosses zero near m = 12), and today's design on today's picture and on Q give responses that differ by
   about 10–30 %. The slowest mode is one of several slow ones (on Q at 6 m/s: +1.44, −0.73 at 0.2 Hz, −1.51, −2.42 at
   0.9 Hz … per second), which 20 samples of two signals cannot separate: over the 20 ticks Q's growing mode carries
   32–58 % of the bank's RMS but only 7–17 % of Ω's (Compress 6–8 m/s, both kick channels), and near the kick it is
   cancelled by the other slow modes (the response starts from zero).
3. **On Q the known plant's own sets are mostly masked** (4, 2 and 2 of 8 read at W = 20; none at W ≥ 40): the base's
   loop grows from the steer's start and rides into the controller's clamp within the turn. So on a growing loop the
   mask removes the very sets that grow, and the read sets lean toward the calm ones. Whether the game's masked sets are
   of this kind is not read here (3.6q found the base riding into its own limits after the kick in most rail sets; §4
   says when and which).

**Beside, deciding nothing — what would read it** (`results/known/known-free.md`, `tools/dev3.ts`):
- **With the clamps lifted and windows up to 90 ticks (1.5 s), none of the nine candidates passes either**
  (`known-free.md`): the brief's three families do not read this loop's growth from Ω and the bank at any window tried.
- **The eigensystem realization (ERA) on all thirteen recorded channels and both kick channels together, at a 1 s
  window** (60 ticks; Hankel 6 × 45 blocks from m = 7; order 20–30), recovers the known plant noise-free: on Q +1.40 /
  +1.98 / +1.27 per second against +1.44 / +1.94 / +1.26; on today's picture −1.92 / −2.20 / −2.29 against −1.60 / −1.59
  / −1.89 (it finds the 0.3 Hz pair beside the slowest real mode). With noise at 5 % of the set's norm it keeps every
  sign (Q +0.5 to +1.7, today's −0.9 to −1.4) but shrinks the rates by 15–60 %. At 20 ticks ERA fails like the others
  (`dev3.ts` at W 20: no order gives the six signs).

## 2. Q5 item 2: the bench's falls against the swing at the steer's start (3.6t's rows; deciding nothing)

*Input: 3.6j's off rows (`<scratch>/36j/scr/off`) and 3.6t's `deepPicture=on` rows (`<scratch>/36t/scr/deep`), the bench
(`compress|crouch:left|right`, Big seeds 1–3 and the test wave's eight; 80 rides each); balance falls at tS ≥ 1.0 s by
the report's labels; the delay tS_fall − 1.0 s; the swing at the steer's start the range (max − min) of the board's yaw
rate about the world's up over tS 0.5–1.0 s (`f` rows' `yaw`, deg/s). `tools/q5fall.py`, `results/q5-falls.md`.*

| | falls | swing at the start, median [25–75 %] | delay, median [25–75 %] |
| --- | --- | --- | --- |
| off | 47 | 30.6 [15.2, 47.5] deg/s | 0.90 [0.67, 1.55] s |
| on (`deepPicture=on`) | 38 | 22.3 [15.7, 45.9] deg/s | 1.41 [1.06, 2.65] s |

Per tercile of the swing (over both configurations' falls): off's median delays 1.13 / 0.85 / 0.88 s (low / middle /
high swing; 17 / 12 / 18 falls), on's 2.10 / 1.12 / 1.78 s (11 / 17 / 10).

**Paired** (the 35 rides falling in both; k = swing off / swing on; Δ = delay on − delay off):

| pairs | median k | median ln k | median Δ | the hypothesis' Δ = ln k / rate at the median ln k (rate 1.9 … 1.3 /s) | Δ inside its own band | Δ > 0 |
| --- | --- | --- | --- | --- | --- | --- |
| all 35 | 1.04 | 0.04 | **+0.27 s** | +0.02 … +0.03 s | 3 of 35 | 27 of 35 |
| the 22 with a calmer start on (k > 1) | 1.33 | 0.28 | +0.25 s | +0.15 … +0.22 s | 1 of 22 | 17 of 22 |

Spearman's rank correlation of ln k and Δ: **+0.10** over the 35 pairs.

1. **The deep balance delays the bench's falls whether or not it calms the start.** On the same ride the fall comes a
   median 0.27 s later (27 of 35 later), while the swing at the steer's start is nearly the same (median k 1.04).
2. **The delay does not follow the calmer start as the hypothesis says.** Only 3 of 35 pairs fall inside their band
   ln k / 1.9 … ln k / 1.3, and the delay barely ranks with ln k (+0.10). This reading does not support "a calmer start
   only delays the fall by ln k / rate": a delay of the same size comes with no calmer start at all.
3. *Beside:* a falling ride's swing at the start does not order its delay either (off's terciles 1.13 / 0.85 / 0.88 s).
   The swing measured here is the half second before the steer; 3.6t's balance differs from today's there and, by
   about 10 %, through the steer (3.6t §13.2), so the delay may come from the steer itself.

## 3. The predictions at the twins' own speeds (model only; deciding nothing)

*`tools/speedTable.ts`, `results/speed-table.md`: today's design closed on today's picture and on Q at a constant speed,
λ = max 60 ln|z| per second over `closedLoop`'s eigenvalues. Q's multipliers come from its speed bins, so Q jumps at the
bin edges.*

| Compress, the 12° cap | 6 | 6.5 | 7 | 7.5 | 8 | 8.5 | 9 | 9.5 | 10 | 10.5 | 11 m/s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today's picture | −1.60 | −1.60 | −1.59 | −1.70 | −1.89 | −1.93 | −2.30 | −2.22 | −2.13 | −2.33 | −2.36 |
| Q | **+1.44** | **+1.68** | **+1.94** | **+1.49** | **+1.26** | **+0.84** | −0.31 | −0.86 | −0.53 | **+4.40** | **+4.60** |

| Q at the 12° cap | 6 | 7 | 8 | 9 | 9.5 | 10 | 10.5 | 11 m/s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the tuck | +0.25 | +0.10 | −0.78 | −0.97 | −1.06 | −0.95 | −1.20 | −1.17 |
| standing tall | −1.40 | −1.32 | −1.22 | −1.28 | **+3.63** | **+3.42** | **+3.24** | **+3.12** |

(Today's picture is damped at every speed and stance at the cap: −1.27 to −2.36 per second.)

1. **Q's growth in Compress at 6–8 m/s, the hypothesis' 1.3–1.9 per second, is a prediction of Q's lowest speed bin**
   (below 8.7 m/s, fitted jointly with the middle bin). In the middle bin (8.7–10.1 m/s) Q predicts a damped loop
   (−0.3 to −0.9 per second), and above 10.1 m/s a fast growth (+4.4 to +4.6). Standing tall grows on Q from 9.5 m/s
   (+3.1 to +3.6; 3.6q also found every balance diverging there on the bench).
2. **The twins' rail sets spread over all three of Q's predictions.** At the kick tick the Compress rail sets of seeds
   1–3 ride at a median 9.3 m/s (4.0–12.0): 64 of 160 in Q's lowest bin (below 8.7 m/s, where Q grows at 0.8–1.9 per
   second), 42 in the middle bin (where Q is damped) and 54 above 10.1 m/s (where Q grows at 4.4–4.6 per second) (§4).
   So a game reading pooled over Compress would have tested three different predictions of Q at once; the hypothesis'
   1.3–1.9 per second belongs to about two sets in five.

## 4. The controls and the census of the game's rail sets (switch off; no response read)

*Input: `tools/census.ts` on the off runs (`loop-probe.mjs` sha1 `5e565e31…`; Canyon Big, PERIODS 12, his address,
closed twins at δ × ¼ kicked at tS 1.0, 1.4, 1.6, 1.8 and 2.2 s; seeds 1–3), first opened 2026-11-29 07:35:51.681 UTC. A rail set: the
schedule's rail at the kick ≥ 8° (every one is at the 12° cap) and ≥ 4 m/s at the kick. `results/census.md`,
`census.json`. The linearity line enters as a pass count only; no growth, decay or ζ is computed.*

**The controls hold.**
- **The probe at identity:** seed 1's base `f` rows of `<stance>:left|right` are 3.6q's pilot rows, 5698 identical and
  0 differing; the straight scripts' `f` rows are 3.6d's twin runs', 8663 identical and 0 differing (seeds 1–3).
  So this build with the switch off rides the bench's turns and straight rides exactly as 3.6q's and 3.6d's did.
- **The zero twins:** 144 of 144 bit for bit.
- **The closed sets:** 1440; every complete set (1132) passes `pre` and `held`.

**What can be read on the rail, by 3.6q's mask (closed twins):**

| stance | kick tS | rail sets | stopped: fall < 15 ticks / mask / linearity / slow | readable at W 20 | 30 | 40 | 60 | 90 | literal mask, W 20 / 60 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compress | 1.4 | 52 | 12 / 12 / 7 / 4 | 17 (33 %) | 11 (21 %) | 5 (10 %) | 1 (2 %) | 0 (0 %) | 28 / 6 |
| Compress | 1.6 | 38 | 6 / 14 / 5 / 2 | 11 (29 %) | 8 (21 %) | 3 (8 %) | 0 (0 %) | 0 (0 %) | 20 / 4 |
| Compress | 1.8 | 40 | 10 / 16 / 1 / 0 | 13 (32 %) | 5 (12 %) | 3 (8 %) | 1 (2 %) | 1 (2 %) | 22 / 5 |
| Compress | 2.2 | 30 | 0 / 14 / 2 / 6 | 8 (27 %) | 6 (20 %) | 5 (17 %) | 4 (13 %) | 4 (13 %) | 17 / 7 |
| **Compress** | **all** | 160 | 28 / 56 / 15 / 12 | **49 (31 %)** | 30 (19 %) | 16 (10 %) | 6 (4 %) | 5 (3 %) | 87 / 22 |
| tuck | 1.4 | 52 | 6 / 24 / 3 / 4 | 15 (29 %) | 10 (19 %) | 4 (8 %) | 0 (0 %) | 0 (0 %) | 30 / 7 |
| tuck | 1.6 | 44 | 10 / 22 / 2 / 0 | 10 (23 %) | 6 (14 %) | 2 (5 %) | 1 (2 %) | 2 (5 %) | 28 / 10 |
| tuck | 1.8 | 36 | 14 / 10 / 1 / 0 | 11 (31 %) | 5 (14 %) | 3 (8 %) | 1 (3 %) | 1 (3 %) | 13 / 3 |
| tuck | 2.2 | 18 | 4 / 4 / 2 / 4 | 4 (22 %) | 2 (11 %) | 2 (11 %) | 2 (11 %) | 2 (11 %) | 5 / 5 |
| **tuck** | **all** | 150 | 34 / 60 / 8 / 8 | **40 (27 %)** | 23 (15 %) | 11 (7 %) | 4 (3 %) | 5 (3 %) | 76 / 25 |
| tall | 1.4 | 48 | 0 / 14 / 16 / 0 | 18 (38 %) | 11 (23 %) | 5 (10 %) | 0 (0 %) | 0 (0 %) | 21 / 2 |
| tall | 1.6 | 48 | 0 / 30 / 2 / 0 | 16 (33 %) | 10 (21 %) | 2 (4 %) | 0 (0 %) | 0 (0 %) | 32 / 4 |
| tall | 1.8 | 52 | 2 / 38 / 2 / 0 | 10 (19 %) | 0 (0 %) | 0 (0 %) | 0 (0 %) | 0 (0 %) | 28 / 10 |
| tall | 2.2 | 46 | 4 / 38 / 1 / 0 | 3 (7 %) | 3 (7 %) | 3 (7 %) | 3 (7 %) | 3 (7 %) | 34 / 14 |
| **tall** | **all** | 194 | 6 / 120 / 21 / 0 | **47 (24 %)** | 24 (12 %) | 10 (5 %) | 3 (2 %) | 3 (2 %) | 115 / 30 |

1. **A third of Compress's rail sets are readable at 20 ticks, and about one in twenty-five at 1 s.** The off-rail sets
   (the straight scripts, kicked at the same times) read at 79–100 % at 20 ticks and 54–86 % at 1 s: it is the rail,
   not the twins, that stops the read.
2. **The base rides into its own limits soon after the kick.** In every masked rail set the base itself meets the
   clamp (a twin alone, never but once); the first clamp comes a median 6 ticks after the kick. In Compress the
   ankle's rest goes past the hip's share (bit 2) in 54 of 56 masked sets, the ankle's rest is asked past the room
   (bit 1) and the controller clamps (bit 32) in 36 each, the twist passes its range (bit 16) in 18.
   Standing tall meets the twist's range most (bit 16 in 76 of 120).
3. **The brief's literal mask** (each twin's clamps the same as its base's, frame by frame) would read 87 of 160 of
   Compress's rail sets at 20 ticks but only 22 of 160 at 1 s.
4. **The speeds** (at the kick tick): Compress's rail sets at a median 9.32 m/s; by Q's bins 64 / 42 / 54 (below 8.7 /
   8.7–10.1 / above 10.1 m/s).

## 5. The brief's evidence, item by item

- **The growth table** per stance, speed bin, kick time and build: **not made.** No estimator passed the known-plant
  control (§1), so by the brief's rule no rate is read from a twin. The readable fractions it would have stood on are §4's.
- **Q4's decision for Compress: not reached** — neither "it grows" nor "it is damped"; the loop's growth cannot be read
  in 20 ticks. The tuck and standing tall: the same.
- **The comparison with Q's and today's predictions:** no game rate to compare. At the twins' own speeds the two pictures
  disagree in sign in Compress below 8.7 m/s and above 10.1 m/s and agree (damped) between (§3).
- **What limits the readable sets:** the base's own limits in the steer, first met a median 6 ticks after the kick
  (§4).
- **The straight control and the deep build:** not run as reads (the straight twins ran with the off build, and their
  `f` rows reproduce 3.6d's; the deep build was not started, §0.7).
- **Q5:** item 1 not read (needs an estimator); item 2 in §2.

## 6. My predictions (§0.8) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the known-plant control fails at W 20 for every candidate (p 0.85) | **held**: none passes, none gets the six signs |
| 2 | some candidate passes by W 60–90 (p 0.5) | **wrong**: none of the nine passes at any window, even with the clamps lifted; only ERA on all channels (not a candidate) reads the signs at 1 s |
| 3 | the probe's identity and the zero twins bit for bit | **held** |
| 4 | the census: about a third of Compress readable at W 20; the base's clamps (1, 2, 16, 32) the main stop; under 10 % at W 60 | **held**: Compress 49 of 160 (31 %) at W 20 and 6 of 160 (4 %) at W 60; the base's bits 2, 1, 32 and 16 (and 16 in tall) |
| 5 | Q5 table 2: the paired delays inside the hypothesis' band in under half the pairs | **held**: 3 of 35 |

## 7. For Vicente

**What was asked.** You fall as you steer, and the turn is slow in Compress and Crouch. The last rounds found that
your falls after the steer are the steer's own swing, finished late, and that a calmer start (3.6t) only moves the falls
later. One picture of the board (3.6q's, fitted in the turn) says the balance cannot hold the board on its rail in
Compress at 6–8 m/s: there a small wobble would grow, by a factor of about three to seven each second. If that is right,
no change to the start, the aim or the release can stop those falls; the balance itself would have to change.

**What was tried.** The bots were nudged very slightly in the middle of their turns, each beside an identical copy that
was not nudged, to see whether the nudge grows or dies away. Before reading any game nudge, the reading method was tested
on the balance's own computer model, where the answer is known.

**What it found.**
- **A third of a second is too short to tell.** Nine reading methods were tried on the model. None could tell a loop
  that grows from one that settles, even with perfect data. In the first third of a second both look the same: the
  board swings once.
- **The game does not allow a longer look.** In most turns the bot's own ankle, hips or twist reach their limits
  soon after the nudge, typically about a tenth of a second later. Only about one turn in three can be read for a third
  of a second, and about one in twenty-five for a full second. Riding straight, most can be read for a full second. In
  the turn the balance works at its limits much of the time.
- **So this round could not answer its question.** It does not say the balance holds the rail, and it does not say it
  fails.
- **Two side results.**
  - The picture that predicts the growth predicts it only below about 8.7 m/s. About four in ten of the bots' turns are
    that slow. Between 8.7 and 10 m/s the same picture says the balance settles, and above 10 m/s that it goes wrong
    even faster. So the prediction is less settled than it looked.
  - With last round's calmer balance, the bots' falls come about a quarter of a second later on the same wave, even
    when the start of the turn is no calmer. The delay does not follow the calmer start as the "it only delays the
    fall" idea says.

**Nothing changed in the game.** No game code was touched, and nothing is served.

## 8. Findings for the coordinator

1. **The known-plant control fails at W 20 for all nine registered candidates** (E1–E9; `results/known/known.md`):
   none gets the six signs of today's design on today's picture (−1.60, −1.59, −1.89 per second) and on Q (+1.44,
   +1.94, +1.26) in Compress at 6, 7, 8 m/s at the 12° cap, even noise-free. E1–E3 read the post-kick rise as growth
   (+2.2 to +6.0 everywhere); E4 reads decay everywhere; the Prony variants scatter and move 1–6 per second with 5 %
   noise. **By the brief's rule the round stops: no growth is read from any game set, and Q4 is not reached.**
2. **The brief's ζ 0.53–0.56 for today's design on today's picture at the cap is the loop's least damping ratio, set by
   a 26–28 Hz mode** (`leastDamping` over every eigenvalue); the slow dynamics on today's picture are real decays of
   1.6–1.9 per second (Compress), with a 0.3 Hz pair beside them. "ζ ≥ 0.2 where an oscillation is read" (Q4's damped
   line) would therefore not have been the model's own reading of today's design.
3. **On Q the known plant's base rides into the controller's clamp inside the turn** (4, 2, 2 of 8 sets readable at
   W 20, none at W ≥ 40): on a growing loop the mask removes the growing sets.
4. **Beside: ERA on all thirteen channels and both kick channels at 1 s reads the signs** (noise-free +1.40 / +1.98 /
   +1.27 on Q, −1.92 / −2.20 / −2.29 on today's; with 5 % noise every sign kept, rates 15–60 % low). At 20 ticks it
   fails. The brief's three families fail at every window to 1.5 s even with the clamps lifted.
5. **Q's growth is its lowest bin's** (< 8.7 m/s, Compress; fitted jointly with 8.7–10.1, where Q is damped at the cap,
   −0.3 to −0.9 per second); above 10.1 m/s Q grows at 4.4–4.6 per second; standing tall grows on Q from 9.5 m/s
   (+3.1 to +3.6) (`results/speed-table.md`). The rail sets ride at a median 9.32 m/s, 64 / 42 / 54 by Q's bins.
6. **The census** (§4): Compress's rail sets readable 49 of 160 (31 %) at W 20, 16 of 160 (10 %) at W 40, 6 of 160 (4 %) at W 60; the tuck 40 of 150 (27 %) / 4 of 150 (3 %); tall 47 of 194 (24 %) / 3 of 194 (2 %); the straight scripts' sets read at 79–100 % (W 20) and 54–86 % (W 60). Every masked rail set has the base itself at a limit (one twin-only bit in all), first a median 6 ticks after the kick; Compress mostly bit 2 (the ankle's rest past the hip's share, 54 of 56). The brief's literal mask would read 87 / 22 of 160 (W 20 / 60).
7. **Q5 item 2** (3.6t's rows): on the same ride the deep balance's fall comes a median 0.27 s later (27 of 35 later)
   with the start's swing nearly unchanged (median k 1.04); 3 of 35 pairs inside ln k / (1.3 … 1.9); Spearman +0.10.
8. **`src` is unchanged** (`git diff 90db798f -- src scripts` empty); no stability report is due; no switch, knob, gain
   lock or baseline touched.

## 9. The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

No function, line or switch in the chain changed, and no number it quotes from the chain is measured again. The options:
- **The B card, after "What 3.6t found"**, add **"What 3.6v found (does the balance hold the rail?)"**:
  - nudges in the turn cannot show whether the balance's loop grows or settles: a third of a second is too short, even
    on the balance's own model, and longer reads are cut by the bot's own ankle, hips and twist reaching their limits
    about a tenth of a second after the nudge (one turn in three readable for a third of a second, one in twenty-five for
    a second; riding straight, most for a second);
  - the rail picture predicts a growing loop in Compress only below about 8.7 m/s (four in ten of the bots' turns);
    between 8.7 and 10.1 m/s it predicts a settling loop, and above that a fast-growing one;
  - with 3.6t's calmer balance the falls come about a quarter of a second later even when the start is no calmer.
- **The B card's "Next"**: keep 3.6u's line; add that a loop reading on the rail needs a longer readable window and a
  reader that uses every recorded channel (Part 2, §10 of 3.6v's README).
- **The closing paragraph**, after 3.6t's sentence: "3.6v tried to measure whether the balance holds the board on its
  rail. A nudge in the turn cannot be read long enough to tell."
- **The "Updated" line**: add 3.6v with this branch's head.

## 10. If a Part 2 is planned: what a reading of the loop on the rail would need

The hypothesis is neither confirmed nor refuted. A measurement that could settle it needs, from this round:
1. **A longer readable window, about 1 s.** On the model, the sign of the growth is readable at 60 ticks (ERA, all
   channels, both kicks); not at 20. In the game only about one Compress rail set in twenty passes 3.6q's mask at 60
   ticks (§4); the brief's literal mask passes 22 of 160. So the read needs either a mask that tolerates the base's own
   clamps when base and twin share them (the literal mask, with its own known-plant test on a clamped loop) or rides
   whose steer keeps the body inside its limits (a smaller steer: the bench's full stick sends the base to its limits).
2. **A reader that uses every recorded channel and both kick channels together** (ERA or a subspace method), with its own
   known-plant control including the speed's change through the window and the game's noise level (the linearity
   residuals of the read sets).
3. **Speed bins that match Q's:** the hypothesis' growth is Q's below 8.7 m/s; the read should be split at 8.7 and 10.1
   m/s, and Q's bins 0 and 1 (fitted jointly) treated as one prediction only if they agree.
4. **Or a reading that does not need the twins:** on a growing loop the base itself rides into its limits from the steer's
   start (the known plant on Q does); the times at which the game's base first meets each limit, against the speed and
   the size of the swing at the steer's start, could be compared with each picture's closed-loop prediction.
5. **A design on the rail stable on Q** (with 3.6o's and 3.6r's search tools, today's aim) remains the brief's Part 2
   if the coordinator plans on the hypothesis without its measurement; this round gives no evidence for or against it.

## 11. What I could not settle

- **Whether the loop on the rail grows** — the round's question (§1, §4).
- **Whether the game's masked rail sets are the growing ones.** On Q's known plant they are; in the game the base meets
  its limits a median 6 ticks after the kick, which a large commanded turn also explains.
- **The deep build at the cap** — not run (§0.7).
- **Q5 item 1** (the entry's kicks at tS 1.0) — needs an estimator.

## 12. Where everything is

- **Raw runs** (session scratchpad,
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36v/`):
  `runs/off_s1..3.jsonl` (the closed twins, switch off), `known/` (the control's outputs, the stopped first run's log),
  `bin/` (the bundles; sha1 in `results/bundles-sha1.txt`), `dev/` (the development runs).
- **The tools** (bundle with `npx rolldown <file>.ts -o <out>.mjs --format esm --platform node`, then prepend
  `globalThis.location = { search: '' };`):
  - `loop-probe.ts` — the probe; `tools/run.sh` — the runs;
  - `tools/loopLib.ts` — the estimators (E1–E9), shared Prony, ERA, SVD, least squares;
  - `tools/knownSim.ts`, `tools/known.ts` — the known plant and its control (`RAIL_FIT_DIR=…/rail-picture/results/fit`,
    `FREE=1` lifts the clamps);
  - `tools/census.ts` — the controls and the census; `tools/q5fall.py` — Q5 item 2;
  - `tools/speedTable.ts`, `tools/modeShare.ts`, `tools/eig.ts`, `tools/dev1.ts`–`dev3.ts` — model-only analyses.
- **The results:** `results/known/` (`known.md`, `known-free.md`, JSON), `results/census.md` and `.json`,
  `results/q5-falls.md`, `results/speed-table.md`, `results/bundles-sha1.txt`.
- **3.6q's folder** `../rail-picture/` (from `1cac442e`, docs only): the probe this round's is built from and the frozen
  rail fits Q is read from.

## 13. The coordinator's review (Claude Opus 5.5, 2026-11-29, about 08:05 UTC)

### Confirmed

- **The branch and the code.** `0848776b` is on the remote, and `git diff 90db798f -- src scripts` is empty. No stability report is due.
- **The order.** The pre-registration (`b5785124`, 05:31) comes before the known plant's control was read (05:33) and before any twin row was opened (06:34). The twin runs launched at 05:20 stayed unread until the controls.
- **The stop, as registered.** The known-plant control fails for all nine candidates, so no growth is read from any game set. I did not rerun the control; this is the round's own reading of its own model.
- **Q5 item 2, by my own code** (`<scratch>/review36v/q5mine.py`, on my own labels of 3.6j's off rows and 3.6t's switch-on rows; output `q5mine.out`). It reproduces §2 exactly:
  - off 47 falls at a median 0.90 s after the steer's start, with a median swing of 30.6 deg/s; on 38 at 1.41 s, with 22.3 deg/s;
  - on the 35 rides that fall in both, the fall comes a median 0.27 s later, and later on 27;
  - the start's swing on the same ride is nearly unchanged (k 1.04); 3 of 35 pairs fall inside the hypothesis' band; Spearman +0.10.
- **The game's speed in the steer.** On the Compress bench rides with the switch off, standing at tS 1.4, 1.6, 1.8 and 2.2 (Big seeds 1–3, 95 samples), the speed through the water has a median of 8.84 m/s: 46 below 8.7, 20 in 8.7–10.1, 29 above. This sample differs from §3's 160 rail sets (median 9.32 m/s), but it gives the same picture: Q's growing band covers half the steer or less.

### Added by the coordinator

1. **My hypothesis is not supported in the form I wrote it.** I wrote that a calmer start only delays the fall, by ln k over the growth rate. On the same ride, the calm entry delays the fall about 0.27 s while the start's swing is unchanged (k 1.04). So the delay does not come from a calmer start.
2. **In the turn the balance works at its limits.** Every masked rail set is the rider itself at a limit, a median 6 ticks (0.1 s) after any kick. In Compress, 54 of 56 have the ankle's rest past the hip's share. This joins 3.6l (the only faster lean runs through the ankle at its range) and 3.6q (the rider rides into its limits in the turn). So the turn's loop is a clamped loop much of the time, and a linear growth rate on the rail is not what decides the falls.
3. **The builder's correction of my brief stands.** The ζ 0.53–0.56 I quoted is the least damping ratio of a 26–28 Hz mode. The slow dynamics on today's picture are real decays of 1.6–1.9 per second.
4. **Q's growth is a low-speed result.** It grows below 8.7 m/s and is damped in 8.7–10.1 m/s, while the game's steer runs at a median 8.8–9.3 m/s. So my numbers (1.3–1.9 per second at 6–8 m/s) were the gate's fixed points, not the game's speeds.

### Verdict

The round stops at its known-plant control, as registered. Nothing is built, nothing changes in the game, and nothing is served. The question stays open: a twin reading of the loop on the rail cannot be read long enough in the game.

### The coordinator's call, under rule 8

- **The loop-reading route is parked.** Its Part 2 (§10) would need a longer readable window, which the rider's own limits prevent, and a new reader with its own control. The evidence for growth on the rail is now weaker than when I planned the round.
- **The turn's work follows 3.6u and 3.6w:** a faster deep turn now exists (B), and its cost is the release. A rail design stable on Q stays open, behind the release.

— Claude (*coordinator, surfer track*), 2026-11-29
