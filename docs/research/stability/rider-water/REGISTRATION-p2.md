# 3.9z phase 2 registration: what moves the body across the feet in the hard turns

*Builder: Claude (Opus 5.5), high effort, a fresh builder (the phase 1 builder handed phase 2 back unstarted). Written
2026-12-15 from 12:17 UTC on `claude/rider-water`, from the work order [BRIEF-phase2.md](BRIEF-phase2.md) at a7b9b1a7.
Measuring only: nothing under `src`. Later changes are dated amendments in §10.*

## 0. What I had seen before writing this

No count, split, bin or `cp` row has been computed or read. What I had seen:
- **The code:** `HumanBalance.capture` (humanBalance.ts:472–520), `AttachedRider.captureStep` (:7449–7505),
  `BoardBody.velocityAt` (:893), the lean cap's code (AttachedRider.ts:4742–4826, `leanProbe`), and the probe's `w`
  and `o` row functions.
- **Row fields, not values:** the field names of every row kind in 3.9w seed 1 (`on`), and the line counts per kind of
  3.9v phase 2 `on/T2` seed 1 (2,051–2,061 standing rows, 26 summaries). No value was printed.
- **Job lines:** 3.9v phase 2's (`fast-rail/jobs-p2.txt`) and phase 1's `jobs.txt`. The address field of both is the
  same string.
- **The published results:** phase 1's README §0–§3 and REVIEW.md (both signed sections), as quoted in the brief. The
  brief's one value: `o.cap` read 26.2° at the first standing step of one ride.

## 1. Why a key is needed

The rows cannot rebuild the parts.
- The `w` row has the board's roll rate (`p`, ω along the board's forward), the world yaw rate (`om`) and the board's
  centre-of-mass velocity across and along (`vx`, `vz`).
- It has neither the body's world velocity, nor the board's pitch rate in its own axes, nor the feet's point against
  the board's centre of mass.
- So the key `CAPROW` (§5) is added, and every fall and control is re-run with it (§6).

## 2. The split (the brief's §2.1)

In `captureStep` the velocity given to `capture` is, in the board's axes (x across, y up, z along; `inv` the board's
orientation inverted):

  v_R = inv·(v_body − v_board(feet)),  with  v_board(feet) = v_C + ω × (feet − c)

(`velocityAt`: v_C the board's centre-of-mass velocity, ω its angular velocity, c its centre of mass). Rotation keeps
the cross product, so in the board's axes, with ω_b = (ω_x, ω_y, ω_z) and r = inv·(feet − c):

  v_R = v_B − v_C,b − (ω_y ŷ × r) − (ω_z ẑ × r) − (ω_x x̂ × r).

`capture` takes the across component less its share along the felt vertical's unit n̂:
P(u) = u_x − (u·n̂) n̂_x (`vx = velocity.x − along·nx`). P is linear, so the speed term splits exactly:

| part | symbol | formula (board axes) |
| --- | --- | --- |
| (a) the body's own world motion | `xa` | P(v_B) |
| (b1) the slide (the board's centre-of-mass velocity) | `xs` | −P(v_C,b) |
| (b2) the swing at the feet from yaw | `xy` | −P(ω_y ŷ × r) |
| (b3) the swing at the feet from roll | `xr` | −P(ω_z ẑ × r) |
| (b4) the swing at the feet from pitch | `xp` | −P(ω_x x̂ × r) |

- **The check:** `cSA` (the state's `speedAcross`) = xa + xs + xy + xr + xp. The residual `xE` is logged on every row.
  On a frozen step (`fz` 1, light feet) the state is held from an earlier substep, so the residual is reported apart.
- **A second grouping, registered now:** (a′) the body against the board's centre = xa + xs = P(v_B − v_C,b). In a
  turn the pair slides together, so xa and xs can be large and opposite. The tables give both groupings; "which part
  dominates" is judged on the second, (a′) against the swings, and on the first as the brief asks.
- **In metres:** each part over `cW` (ω₀) is its share of the capture point. The tables give m/s and m.
- **Along** (`z*` fields): the same parts along, for any fall with `cT` `nose` or `tail`. The `w` row's `cAl` is checked
  against them only through the `zV` residual (the projected v_R less the parts).

## 3. Signs, sides and windows

- **The turn's inside** at a step is the sign of the board's yaw rate in its own axes, ω_y (positive turns the nose
  toward +x). For a window, τ = the sign of the mean ω_y over the window's steps. Every part is reported as τ·part:
  **positive is toward the inside of the turn.** The share of steps with sign(ω_y) = τ is reported beside.
- **The fall's side:** σ = sign of `cA` on the last standing step (phase 1's σ). Each fall is labelled *into the turn*
  (σ = τ) or *out of it* (σ = −τ), with τ over its 1.5 s window.
- **Q1, the falls' window:** the standing steps with tS in [fall − 1.5, fall), in fifteen 0.1 s bins:
  bin k (k = 0…14) holds fall − 1.5 + 0.1k ≤ tS < fall − 1.4 + 0.1k. A bin's value is the mean over its steps with
  `fz` 0. A bin with no such step is empty and skipped.
- **The onset rule:** let A_k be the bin mean of σ·`cA`. The onset is the smallest k such that A_j < A_{j+1} for
  every j from k to 13 (the capture point grows outward in each bin to the fall). If A_13 ≥ A_14, the onset is bin 14.
  Empty bins are left out of the chain.
- **Reported apart:** before the onset (bins < onset); from the onset to fall − 0.5 s; and the last 0.5 s (bins
  10–14). For each period, the mean of each part (τ sign), and the growth Δ(σ·part) from the period's first bin to
  its last.
- **"Dominates":** in a period, the part with the largest |Δ(σ·part)|, and its share Δpart/Δ(σ·`cSA`). Also the
  part with the largest mean |part|. "From when" is the onset bin, and the first bin in which that part's σ-signed
  value exceeds the sum of the others' σ-signed values.

## 4. The falls, the controls and the phases

- **The falls (Q1):** every class (iii) fall (phase 1's REGISTRATION §3, unchanged) on:
  - the climbs, 3.9w `on` seeds 1–5, `hisway:climb` and `hisway:climb1` (12 + 12);
  - full lock, 3.9v phase 2 `on`, T1 (`hisway:left`, `:right`, `:rev`, `:revR`) and T2 (`:left`, `:right`),
    seeds 1–5 (4 + 18).

  Their classes and times come from the new runs' `summary` rows. They must equal phase 1's (§7).
- **The climbs' phases:** phase 1's `tables.py` `phases_climb`, unchanged, is the rule. It reads the S-line's phases
  (`s.ph` −1, 1, 2) **only while the climb controller is idle (`c.m` = 0)**, and `c.m` 1 is the up turn. I state that
  guard here. The falls are also counted by phase 1's registration's literal order (the same rules with no `c.m` = 0
  guard), and both counts are given.
- **The controls (Q2), aligned by time since the turn began, 0.1 s bins:**
  - **Climbs:** an *episode* is a maximal run of consecutive standing steps with the same phase, `up turn` or
    `turn down`, with gaps of at most 0.05 s. Its start is its first step. Bins run from the start to +1.5 s (bin k:
    start + 0.1k ≤ tS < start + 0.1(k+1)), cut at the episode's end.
    - A *falling* episode is one in which the ride's class (iii) fall comes (the fall's last step is in it).
    - A *control* is any other episode, in any ride (lasting or not), cut at the ride's last standing step − 1.5 s if
      the ride falls later. So no control step is within 1.5 s of any fall.
  - **Full lock:** the lock is phase 1's (`lock_time`). Bins run from the lock to +2.0 s.
    - A *falling* ride is one with a class (iii) fall; its bins stop at the fall.
    - A *control* is a ride with a lock and no class (iii) fall, cut at any other fall − 1.5 s.
  - The sign: τ over the episode's (or the lock's) first 1.5 s. The table gives each part's bin median, falling
    against control, with n beside.
  - "What differs" is read from bins where both have n ≥ 3.
- **The turn rate:** beside each finding, the yaw rate (the median ω_y·τ, °/s) and the heading turned (`o.hdg` over
  the window), and the falls as counts.

## 5. The key, `CAPROW` (the brief's §4)

In `carve-falls/carve-probe.ts`, in the `WETROW` pattern: a header comment, an env const, a row function and an emit.
- **A wrapper of `AttachedRider.captureStep`,** installed only when `CAPROW=on`. It calls the original with its own
  arguments, then reads. The last call of a step (the last substep's) is the one kept. It reads:
  - `vB`, `vC`, `wB`: the body's velocity, the board's centre-of-mass velocity and its angular velocity, rotated into
    the board's axes;
  - `rF`: `captureFeet` less `board.centerOfMass`, rotated the same way;
  - `vR`: `captureVelocity`, the vector `capture` was given;
  - `n`: `captureFelt` over its length;
  - `fz`: `human.frozen`.
- **A `cp` row after the `b` row** (and after `wr`) of each standing step for which the wrapper ran. It holds those
  vectors, the §2 parts across (`xa xs xy xr xp`) and along (`za zs zy zr zp`), `xS` (`state.speedAcross`), `xE` =
  xS − Σ, and `xV`, `zV` = P(v_R) − Σ.
- **What it must not change:** unset, every row byte-identical; set, every old row kind unchanged.
- **The type check:** `npx tsc --noEmit` (it covers `src` only) and a check of the probe against the project's config
  in a scratch tsconfig. The probe's two old implicit-any errors (lines 1822 and 2695) are not mine.

## 6. The runs

[jobs-p2.txt](jobs-p2.txt), by `carve-falls/tools/queue.py` unchanged, under `nice -n 15`, at most 4 of mine, the bundle
built from the committed key (`R39V=<scratch>/39z/p2 … build.sh 39zp2`). Rows under `<scratch>/39z/p2/runs/`.
1. **R0, first and alone:**
   - `r0u`: the new bundle with the key unset, 3.9w's seed-1 job, `hisway:climb` only;
   - `C` seed 1: the key set, `hisway:climb` and `hisway:climb1`.

   The queue's `cmd` line then compares, with phase 1's `tools/r0.py`:
   - `r0u`'s `hisway:climb` rows with 3.9w's seed-1 rows (every kind);
   - `C` seed 1's `hisway:climb` rows with 3.9w's, skipping `cp`.

   Both must print EQUAL. If either does not, the gate drops every later run and I stop and report.
2. **Then:** `C` seeds 2–5 (the same job line, key set), and `T` seeds 1–5: 3.9v phase 2's job line with its `on`
   variants only (`on/T1`, `on/T2`), the four turning drives, and `CAPROW=on` added to its env.
3. **For each new file,** every old row kind of the drives compared is checked against the old file the same way
   (`cp` skipped). An unequal file is reported, and its falls are read from the new rows only if its classes match.

About 12 minutes per job; 11 jobs. I check the load before starting.

## 7. Controls

- **R0** as §6.1, and §6.3 on every file.
- **R1:** a second reader, `tools/r1p2.py`, written apart from the tables' `tools/split.py`. It shares no code with
  them or with phase 1's `tables.py`: its own loader, its own fall list from the `summary` rows, its own phase-free
  windows. It recounts, for every fall, the five parts' means over [fall − 1.5, fall − 0.5) and [fall − 0.5, fall)
  in σ sign, and the onset bin. It must equal the tables to 1e-6, and the onset bins exactly.
- **The residual:** the largest |xE| over every unfrozen `cp` step of every run, and the count of frozen steps. Also the
  largest |xV| and |zV| on every step.
- **The falls and phases:** the new runs' class (iii) falls (seed, drive, wave, time, cause) must equal phase 1's
  `<scratch>/39z/out/rides.jsonl`, and their phases by phase 1's rule must equal its table (12/12, 4/18; the phase row
  of README §2.1).

## 8. Q3: the lean lag at full stick

From the existing `o` rows (3.9v phase 2 `on`, T1 and T2; the climbs' first turns beside), over [lock, lock + 1.5]:
1. **The cap:** `o.cap` against `o.ask`, `o.want` (the stick's ask before the cap) and `o.bank` (the body's lean), at
   +0, +0.25, +0.5, +1.0 and +1.5 s; with `o.vS` (the speed it is built on).
   - **Pinned** means |`ask`| ≥ `cap` − 0.5° on a step.
   - I report the share of window steps where the ask is pinned, and where |`bank`| is within 2° of `cap`.
   - The formula's inputs (radius, MAX_BANK) are read from the code and quoted.
2. **The three candidates,** read from fields the rows carry:
   - **(iii) the balance's picture:** its reference for the body's bank (`rBank`), its prediction (`pBank`), and the
     felt lean it senses (`fLs`, `fL`), against `bank` and `ask`;
   - **(ii) the body's own limits:** the ankle at its range (`aSat`), the swing against the hip's range (`sw` and
     `hip`), and the ankle's rest against its room (`aRest`, `aRoom`);
   - **(i) the board under it:** the board's roll (`roll`) and rail (`rail`) against the body's lean, and `tR` (roll
     less bank).
3. **Prior rounds:** How the Surfer Moves' cards A, A2, B, D, S and T, the consult log, and `docs/research/*-study.md`,
   for 3.6j, 3.6l, 3.8c, 3.8t, 3.8v, 3.9h, 3.9q phases 18–21 and 3.9s. Each is quoted with its round before any lever
   is named. A lever already closed is named with its ruling and not probed.

## 9. What is not done

- No change under `src`, nothing in Vicente's build or address, nothing on 5193, no browser.
- No design, and no probe of a closed lever: the ankle (2026-12-11), 3.9w's closure (2026-12-14), 3.9s's first turn
  (2026-12-12), the pivot.
- The usage is read before each stage and run; at 99 % or more, nothing more starts.

## 10. Amendments

### A1 (2026-12-15, 14:04 UTC, before any Q3 count): Q3 widened by the brief's §7

Written after the resume (the queue started at 14:03 UTC; no row of the new runs or of Q3 has been read).
- **The lean the turn calls for [C]:** φ_turn = atan(v·ω/g), g = 9.81. v is `f.vW` (through the water) and, beside
  it, `f.vG`; ω is the heading rate from `o.hdg` (central difference over consecutive standing steps, wrapped, in
  rad/s, in the turn's sense k of phase 1's `turn()`). Sample: every T1 and T2 `on` ride with a lock (3.9v phase 2,
  seeds 1–5), window [lock, lock + 1.5 s]. Reported as the median over turns of each turn's value at +0.5, +1.0 and
  +1.5 s (±0.02 s), and of each turn's window median and window peak; T2 also over [lock, lock + 2.0 s] (its stick is
  held to 2.0 s). The body's lean (`o.bank`) and the ask (`o.ask`) are given beside it.
- **The chain's limits:** every bound between the stick and the body's lean, from the code at c885add4 (file, line,
  value). For each, whether it binds on the full-lock rows, by a test fixed here:
  - the stick's range (`RAIL_RANGE`): binds when |`o.want`| ≥ 50° − 0.5°;
  - the speed's cap (`most`): |`o.ask`| ≥ `o.cap` − 0.5°;
  - the pace (`LEAN_IN_RATE`): |`o.want` − `o.ask`| > 1° while the ask is not pinned to the cap;
  - the metres switch's bound: only if `o.mK` ≠ 1 on any step;
  - the schedule's rail (`sRail`): reported against `rail` and `ask`, no bind test (it is a plan, not a bound);
  - the balance's reference (`rBank`): it "holds the lean short" when |`rBank`| < |`ask`| − 5°;
  - the ankle's range and bite: `aSat` = 1;
  - the hip's swing: |`sw`| ≥ `hip` − 0.02 rad;
  - `MAX_BANK` on the body's bank: |`bank`| ≥ 69.5°.

  Each is reported as the share of lock-window steps on which it binds, over T1 and T2 apart, with the ruling that
  closed it if any (quoted from the consult log or How the Surfer Moves). The orchestration's 35–45° reading is a
  reading of two photos, not a pass line or a measurement; it is quoted only as such, and no limit is named a fix.
- **Who searches the prior rounds:** a read-only search agent lists the rounds and rulings for each limit; I check
  each quote against its source before using it.

### A2 (2026-12-15, 14:31 UTC): the 35–45° reading

The brief's §7 was amended at 8f12ee4d. The orchestration withdrew its by-eye reading of the photos; the 35–45° now
rests only on atan(v·ω/g) at the full-lock turn's peak rates. A1's sentence calling it "a reading of two photos" is
superseded. My text quotes no angle from the photos, and reports its own atan(v·ω/g) from the rows. Nothing else in A1
changes.
