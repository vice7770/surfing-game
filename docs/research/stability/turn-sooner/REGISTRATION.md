# 3.9w gate 0: the registration

*Surfer-track builder, Claude Opus 5.5, high effort. Written 2026-12-14 at about 13:30 UTC, before the first run and
before any row of this round was read. Branch `claude/turn-sooner` from `claude/fast-rail-main` 1834de33 (work order
5e4dcd72). The rules below are the work order's §3 ([BRIEF.md](BRIEF.md)), copied, with what this builder adds to make
each rule mechanical marked **(added)**. Every rule here is fixed before the rows are read; 3.9h marked its dose and its
check as added after its rows were read, and here both are fixed beforehand. A rule changed after any row is read is
recorded below as a dated amendment.*

## 1. The rides (BRIEF §3.1)

- **The bench:** `docs/research/stability/carve-falls/carve-probe.ts` on this branch, bundled by
  `carve-falls/tools/build.sh` (rolldown, as 3.9v phase 2 built it) into `<scratch>/39w/bin/carve-probe-39w.mjs`; run
  by `carve-falls/tools/queue.py` unchanged, from [jobs-g0.txt](jobs-g0.txt).
- **The jobs** follow `fast-rail/jobs-p2.txt`: the same full address (his address of today), Big waves, the Canyon with
  `vb`, seeds 1–5, 12 periods, 8 s rides, the T1 setting (`@1,8`: the 1 s stick length and an 8 s hold), and the
  environment `PITCH=on,PLACE=on`.
  - **(added)** `BODYROW=on`, so the climb rides carry the `bd` rows `climbread.py` reads (3.9h's jobs set it too).
  - **(added)** The drives in each process: `hisway:climb` and `hisway:climb1` (3.9h's climb drive as the bench carries
    it, `carve-probe.ts` lines 571–574), and `hisway` as a bench control (R0 below). Every drive rides his way:
    Compress from 0.2 s after the stand and the trim forward from the stand.
- **The arms**, side by side in one process a seed: `on` = the address + `&fastRail=on`; `off` = the address alone.
- **The rows.** The reader needs the `s`, `c`, `b`, `f`, `o`, `bd` and `lc` rows (and `summary`). If a field
  `climbread.py` reads is missing, the reader is adapted, never the game, and the change is disclosed in the README.
- **The sample** on each arm: the first climbs labelled by 3.9h's `tools/climbread.py` (copied unchanged from
  `origin/claude/climb-back`): the first step below a fifth of the face, on the two climb drives, with a valid wave
  frame at the label (the replay's own filter: `ser`, `aoc0`, `cs0` and `th0` present).

## 2. The replay (BRIEF §3.2)

- **The rule** is 3.9h's `tools/replay.py`, copied unchanged: a point on the wave's travel line from the label, with the
  ride's own yaw rate and change of speed, 1/30 s steps. Arrived: back within 6 m of the crest after the farthest point,
  before vW drops under 6 m/s, within 4 s of the label. Back with speed: arrived at 8 m/s or more.
- **The doses:** 0.2, 0.4, 0.6, 0.8, 1.0 and 1.2 s for the picture; the gate reads 0.6 s and 1.0 s. Beside them each
  way is also read with nothing changed (shift 0) and at each ride's own delay (3.9h's `delay`: the ledger's parts 1
  and 2, the median of those with a ledger for a ride without one).
- **The three ways** (every way moves the heading and the yaw rate earlier by the shift, as `delay` does):
  - **soft:** `delay` with the fixed shift (`replay.py`'s `fixed`). The change of speed stays at its own time.
  - **strict:** `delay` + `dvmoved` with the fixed shift. The change of speed moves earlier with the turn.
  - **middle (reported only; it decides nothing):** only the carve's share of the change of speed moves with the
    turn: the change of speed from the label to the ride's own `tk`. **(added) The fill:** at replay step i (1/30 s from
    the label), shift s steps, own `tk` at step K: while i < K the change of speed is the one measured at step i + s
    (as strict); from step K on it is the one measured at step i (as soft). So the frames between the shifted `tk`
    (K − s) and the ride's own `tk` (K) take the ride's own change of speed of its first s steps after `tk`, the
    post-turn loss brought forward with the turn; from K on the ride's own record runs at its own time (those first s
    post-turn steps are therefore used twice). **(added)** A ride with no `tk` in its record is read as strict
    throughout (the whole record is the carve's). Every other part of the step (heading, yaw rate, falls, the end
    tests) is `replay.py`'s, by a copy of its `replay()` with only the change-of-speed line changed, in
    `tools/dose.py`.
- **Falls:** each reading with the arm's own falls (the decision), and with 3.9h's `nofall` as an upper bound
  (reported only). **(added)** Under `replay.py`'s rule a fall comes `shift` sooner in replay time (the yaw record runs
  out `shift` steps sooner); that is the rule unchanged, and it is disclosed.
- **The check:** the replay with nothing changed against the measured rides (`replay.py`'s `measured()`), on each arm.
  Two thirds called right is the bar. Also reported on the rides that stood 4 s after the label, since a fall is
  "neither" by construction.

## 3. The line (BRIEF §3.3)

- A fifth of the on arm's labelled first climbs (the replay's sample), rounded up: ceil(n / 5); 9 if n is 42.
- Read on the on arm, with its own falls, at 1.0 s.

## 4. The decision, in this order (BRIEF §3.4)

1. **Soft under the line:** stop. No design is needed for a sooner turn.
2. **Strict at the line or over:** the design may follow.
3. **Only soft at the line or over:** the probe (§5), after the coordinator's word at checkpoint 1.

The 0.6 s readings say whether the plan's aim (0.6 s sooner) is enough; they decide nothing on their own.

## 5. The probe (BRIEF §3.5; only if §4 calls for it, and only after the coordinator's word)

- **The rides:** a second pass over the on arm's labelled first climbs: the same seeds and crests, `&fastRail=on`.
- **The hand:** the bench's yaw hand inside the solve (`HANDS=yaw`, 3.9q phase 16): its moment enters the solve's
  right-hand side through `AttachedRider.coupleYaw`, so the water's added mass and the rider share it. Never
  `applyImpulse`. From the label it commands the ride's own yaw rate `shift` s later (read from the first pass) and
  closes the gap to the ride's own heading `shift` s later, θ_own(t + shift); the first gap is closed over at most
  0.2 s, and the gap at the label is reported. No hand acts on speed or roll, and no test hand acts on the rider.
- **The doses:** 0.6 s and 1.0 s. **The count:** `replay.py`'s `measured()` rule on the probe's measured rows, at 8 m/s
  or more; the same line and §4. A probe at 1.0 s under the line means stop. Also L1's form: within 6 m of the crest at
  8 m/s or more, 4 s after the stand.
- **The hand's report:** its moment about the world's up, p50 and p90, against the rider's own yaw push on the same
  rides; the gap at the label. **The slip:** the slip angle through the forced turn against the ride's own at the same
  phase of the turn; if the p50 is more than 3° over the ride's own, a second arm with the bank hand too
  (`HANDS=yaw,bank`, target the ride's own rail angle `shift` s later); both arms reported.
- **Controls:** P1, each probe ride equals its on-arm ride sample for sample until the hand starts. P2, dose 0 (the
  hand follows the ride's own heading, no shift) reproduces the on arm's counts within one ride and its speeds within
  0.2 m/s at 1, 2 and 3 s after the label.

## 6. Controls for the runs (BRIEF §3.6)

- **R0 (added):** the `hisway` rows of this round's off and on arms equal 3.9v phase 2's `off/T1` and `on/T1` rows of
  the same seed as text (3.9v's `tools/rowcmp.py`): the bundle and the bench are 3.9v's.
- **R1:** each on-arm ride equals its off-arm ride, sample for sample, until the hold first acts. **(added)** Read
  mechanically: per ride (script and wave), the first data row that differs between the arms; it passes if that row
  comes at or after the ride's first `f` row above 11.0 m/s through the water (the hold's onset), and a ride that never
  passes 11.0 m/s is equal throughout. Reported: rides paired, rides equal throughout, the first difference's vW and
  time, and any ride against the rule.
- **R2:** the replay's check, §2.
- **R3:** the off arm's measured arrivals and replay table beside 3.9h's published ones (README §3.7 of
  `claude/climb-back`). A difference is expected (the waves changed: `canyonMiddle=shifted`, `climbUnder=on` and others
  are in his address now); it is described.

## 7. Besides the gate (BRIEF §4)

- The time from full lock to `tk` (the ledger's three parts, as 3.9h §3.3), p50 on each arm; 3.9h's was 2.20 s.
- Each arm's sample: rides labelled; stood the 4 s from the label; fell; stalled (the measured rule's "stalled", vW
  under 6 m/s within 4 s; and, beside it, the falls that are balance falls under 6 m/s, climbread's `stall`).

## Amendments

### Amendment A (2026-12-14, about 13:32 UTC; reporting only)

*From the coordinator, after the orchestration's review of BRIEF.md (about 13:32 UTC), which approved both of the
brief's choices: the decision is read with the on arm's own falls, and the off arm is set beside 3.9h's counts, not
expected to equal them. Added here at 13:33 UTC. By then the runs had started (13:31 UTC) and their files held only the
process's header rows (`control`, `built`); no ride row had been written, and this builder had read none.*

- **A.1, every replay reading:** for each dose, each way (soft, strict, middle) and each falls setting, the count is
  also given among the rides that stood 4 s from the label, so a split between "fell" and "slow" can be seen.
- **A.2, the probe's snap at the label (probe only):** `delay` starts at the label with the heading the ride had
  `shift` s later, so the replay jumps there; the probe closes that gap in 0.2 s or less. Reported: the board's peak yaw
  rate in the closing window, against the ride's own peak yaw rate on the on arm and against 3.9h's real carve at the
  ride's speed (v / 4.0 m: 153°/s at 10.7 m/s). Every ride over the carve's rate is flagged.
- **A.3, the gap's size (probe only):** the probe's results split at the median gap at the label, the gap being
  θ_own(label + shift) − θ(label). If the probe misses the line only in the large-gap half, that is said before a stop
  is called.
- **A.4, new falls (probe only):** each probe ride that falls where its on-arm ride stood, and each on-arm ride that
  fell where its probe ride stood, listed with the time from the label; beside the decision count, back-with-speed
  among the probe rides that stood 4 s from the label.
- **A.5, the decision stays as written:** the replay's rule on the measured rows, own falls, the line at 1.0 s. A.1–A.4
  explain it.

### Amendment B (2026-12-14, 14:04 UTC; the probe's readings made mechanical)

*Written by the builder at 14:04 UTC, after the coordinator's word to run the probe (about 14:00 UTC) and its two
conditions, while the probe's processes were spinning up: no probe ride row had been written or read. It fixes how
§5's readings are taken; nothing in §3–§5 changes.*

- **The probe's sample:** the probe rides whose first-pass on-arm ride is in the on arm's sample (key: seed, drive,
  wave). The probe ride's record is read by `climbread.py` unchanged; the count is `replay.py`'s `measured()` on it,
  arrived at 8 m/s or more; the line is 9; the decision is d10's count on the yaw-hand arm.
- **P1:** per ride, the rows in file order (all kinds but the hand's own `yh`), against the first pass's on-arm ride.
  It passes if the first difference comes on a step after the label (k > k0; the hand's first command acts in step
  k0 + 1), or never. The in-process `on` variant must equal the first pass throughout.
- **P2 (d00 against the on arm):** the count within one ride; the speeds: at 1, 2 and 3 s after the label, over the
  rides standing on both, the median of the paired difference in vW and the difference of the two medians, each
  within 0.2 m/s. Also reported, deciding nothing: how many rides differ by more than 0.2 m/s at each time. If P2
  fails, d06 and d10 are readings only (the coordinator's condition 1).
- **The slip:** β = atan2(v·left, v·f), v the board's velocity through the water (`b` row: vb − w), f and up the
  board's axes (`bf`, `bu`), left = up × f; |β| in degrees. "Through the forced turn": the probe's steps i = 0 … from
  the label while the hand acts and i + S is at or before the ride's own `tk` (to the hand's lapse if the ride has no
  `tk`), set against the first pass's own |β| at step i + S (the same phase of the turn). Per ride the median of each;
  the condition fires if the median over rides of the probe's less the median over rides of the own is more than 3°.
  If it fires, the bank arm (`HANDS=yaw,bank`, target the ride's own rail angle S later) is added and reported beside;
  the decision stays on the yaw arm (the coordinator's condition 2).
- **The hand's moment:** the `yh` row's `yy` (N m about the world's up, the step's mean) over the steps the hand acts,
  |yy| p50 and p90; against the first pass's own `o` row `yRider` (the rider's yaw push in the board's yaw ledger) over
  the same steps, |·| p50 and p90. In the probe's own rows the ledger's rider entry would hold the hand too, so the
  rider's own push is read from the first pass.
- **A.2:** the board's peak |yaw rate| (`f` row `yaw`, deg/s) over steps k0 + 1 … k0 + 12 (the closing window), against
  the ride's own peak over the label to the earlier of its last standing step and 4 s in the first pass, and against
  v / 4.0 m in deg/s at the probe's vW at the peak's step. Each ride over the carve's rate is flagged.
- **A.3:** the split at the median |gap0| (the `yh` row's `gap0`, per dose), the count in each half.
- **A.4:** "fell" = fell within 4 s of the label, "stood" = stood the 4 s; each change of class between the probe
  ride and its on-arm ride listed with the fall's time from the label; and back with speed among the probe rides that
  stood 4 s.
- **L1's form:** at the step 4.0 s after the stand, standing, `b.aoc` ≤ 6 m and `f.vW` ≥ 8 m/s.
