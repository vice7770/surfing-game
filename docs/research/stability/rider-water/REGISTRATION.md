# 3.9z registration: the balance with Compress, the turn at full stick, and the rider's water

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-15, 11:34 UTC, on `claude/rider-water` from the work order
[BRIEF.md](BRIEF.md) at cab804a8. This is §6 of the brief, made mechanical. Later changes are dated amendments below.*

## 0. What I had seen before writing this

No table, rate, margin or wet share by phase was computed. While reading the brief's prior work and checking the
row fields, I saw these counts and values:
- **3.9w's reader** (`<scratch>/39w/read/turns.jsonl`): the first three first-climb records of seed 1. That is their
  fall times, causes, end labels and 'win' force blocks.
- **The cadence check:** the `summary` stand, fall time and cause of six seed-1 rides (3.9w seed 1, 3.9x seed 16). It
  covered rows every 1/60 s.
- **One `b` row:** the first standing step of 3.9w seed 1 `hisway` wave 6. Its `L5`, `L6`, `Fleg` and `Fbod` are all 0.
- **The published READMEs:**
  - 3.9y's stall table (§6), quoted in the brief's history;
  - 3.9x's W/B/D headline (16 of 22);
  - 3.9v's amendment 2 result table (G12, G12b).

None of these is a count this registration defines.

## 1. Input (§6.1)

| set | rows | drives | build of the rows |
| --- | --- | --- | --- |
| **C** the climbs | 3.9w `on`: `<scratch>/39w/runs/on/big_s1..5.jsonl` | `hisway:climb`, `hisway:climb1`, `hisway` beside | bench 6e1ff2c2, `src` 1834de33, his address + `&fastRail=on` |
| **S** the straight drives | 3.9x: `<scratch>/39x/runs/on/big_s1..20.jsonl` | `hisway`, `compress:straight`, `none:straight`, `twin` | `claude/stand-falls` (his build b9a1e495's `src`) |
| **Y** the stalls | 3.9y's classes, `<scratch>/39y/runs/` (A0) | as 3.9y | `claude/later-cue` 41100224 |
| **T** full lock | 3.9v phase 2: `<scratch>/39v/runs/p2/on/{T1,T2}/big_s1..5.jsonl`, `off` beside | `hisway:left`, `:right`, `:rev`, `:revR` (`hisway` beside) | bench bundle from 68872c77, `?fastRail=on` (G12b) |

Every set is Big waves on the Canyon with `vb`, B shifted, his address of the day and 8 s holds.
- **Builds:** between 68872c77, 1834de33 and today's c885add4, the only `src/physics` commits are Codex's pool work
  (f34434f8, 20f36ea6, a417f111, 010a0e35).
  - The orchestration found today's 231 stability ride rows byte-identical to b9a1e495's.
  - R0 (§6.8) checks the bench rows themselves on one seed of one drive.
- **The steps:** standing (`f.ph` `standing`) and attached (`f.at` 1) frames, one row of each kind per 1/60 s step,
  joined on `tS` rounded to 4 places.
  - A step that uses the wave frame also needs `b.fv` = 1.
  - A speed rate needs consecutive steps with 0 < Δt ≤ 0.02 s, as W5's A2 takes them.
  - Unlike W5 (tS ≥ 0.5), the steps start at tS 0, so the stand is in.

## 2. The phases (§6.2)

Each standing step gets exactly one phase. The rules are tried in this order, and the first that holds wins.

**The climb drives** (set C). The command clock is the drive's own `s` row (`ph`) and `c` row (`m`, `T`, `aim`, `th`):
1. **The stand:** `s.ph` = −2, the drive's stick at 0. That is tS < 0.5 s on `hisway:climb` and tS < 1.0 s on
   `:climb1`.
2. **The top:** `b.fv` = 1 and 0 ≤ `b.aoc` < 2 m, during any of the commanded phases 3–6 below.
3. **The first turn:** `s.ph` = −1, from its first step to the first step whose `s.pH` (the heading from the fall line,
   toward the open side) is ≥ 40°. That is 10° short of the controller's 50° aim.
4. **The up turn:** `s.ph` = 1 (the S-line's up turn), or `c.m` = 1 (the climb).
5. **The turn down:**
   - `s.ph` = 2;
   - or `c.m` = 2 from the step its `T` fired, to the first step with |`c.th` − `c.aim`| ≤ 10° or 1.2 s after it
     fired.

   This phase is a refinement the brief allows: it is not in the brief's list. It is reported apart, not folded into
   the line.
6. **The run-out:** any other step with tS ≥ 1.0 s and either `b.fv` = 0 or `b.aoc` ≥ 9 m.
7. **The line:** every other standing step: the rest of `s.ph` −1, `s.ph` 0 and `c.m` 2.

**The straight drives** (set S, and set C's `hisway`):
- **The stand:** tS < 1.0 s.
- **The run-out:** tS ≥ 1.0 s and either `b.fv` = 0 or `b.aoc` ≥ 9 m.
- **The line:** the rest.

**T1 and T2** (set T):
- **The lock:** the first standing step with tS ≥ 1.0 s and |`f.st`| = 1.
- **The lock window:** [lock, lock + 1.5 s].
- **Before:** the steps before the lock, named "before".
- **After:** the steps after the window, named "after".

A ride with no lock step (it fell before 1.0 s) has no lock window.

**A fall's phase** is the phase of its last standing step.

## 3. The falls (§6.3)

The fall time is the `summary` row's `fellAfterStand`, and the cause is its `cause`. A ride with a stand and no fall
lasts. The classes are tried in this order:
1. **(i) The take-off:** a fall before tS 2.0.
   - On set S, its W/B/D/X class comes from 3.9x's own `stand-falls/tools/stand.py`, run unchanged with 3.6 m/s.
   - Sets C and T have no twin, so the class is not given there.
2. **(ii) A run-out stall:** fall at 2.0 to 8.0 s, and the median `f.vW` over the attached steps with
   tS in [fall − 0.6, fall − 0.3] is < 6 m/s. This is 3.9y's `stalls.py` rule.
3. **(iii) The balance gives out:** the rest with cause `balance`.
4. **(iv) Other:** the rest, each by its cause (`foot slip`, `lost board`, `impact` and so on).

Counts are given by class, phase and drive. The take-off and stall classes are by time, so they come first even when
the cause is `balance`.

## 4. The reserve and its drain (§6.4)

**The fields:**
- the bar is `f.res`, which with `flows=three` is the least of the margin, grip, knees, posture and flight;
- the named least is `f.lim`;
- the three margins are `f.mg`, `f.gr` and `f.kn` (`ps` and `fl` beside them).

**The window:** for each class (iii) fall, the standing steps with tS in [fall − 1.0, fall).
- **The least margin:** `f.lim` on the last step, and each value's share of the window's steps.
- **The red:** the last step before the fall on which `f.res` went from ≥ 0.3 to < 0.3. Report fall − that tS, and
  "never above" if no step reached 0.3.
- **The rate:**
  - (res at the window's first step − res at its last) / their Δt;
  - the same over the last 0.3 s.

**How the margin that ends a ride is computed** (`humanBalance.ts` `captureStep`, `AttachedRider.balanceLimits`;
`limit: 'margin'` is the only one that trips the fall):
- **Across:** margin = 1 − |A| / (half-width + reach). The capture point is A = `cOA` − `cH`·`cFA` + `cSA`/`cW`, all
  `w`-row fields:
  - `cOA` is the body's place across from the feet's middle, its lean;
  - `cFA` is the felt vertical's across component, the lean the turn and the deck's tilt demand;
  - `cSA` is the body's speed across, and `cW` is ω₀;
  - the reach is `cR`, the half-width `cHalf`, and the margin `cM`.
- **Along:** the same with `cAl`. The margin is the smaller of the two.

**The kinematic split.** Let σ be the sign of `cA` on the window's last step. The outward growth of the capture point
over the window, Δ(σA), splits exactly (with a residual against `cA` as logged) into:
- **lean:** Δ(σ`cOA`), the body's lean about the feet;
- **demand:** −Δ(σ`cH``cFA`), the felt vertical: the board's roll and the turn's apparent gravity;
- **speed:** Δ(σ`cSA`/`cW`), the body's speed across;
- **reach:** the change in `cR`, reported beside.

If `cT` on the last step is `nose` or `tail`, the along split is used: Δ(σ`cAl`), with no sub-split. It is reported as
such.

**The force split** (the bank ledger's `r` row):
- **The integral:** I(src) = Σ σ · `own`[src] · Δt over the window, in rad/s. `own` is the body's own lean
  acceleration by source, BANK_SOURCES (+ toward the board's +x).
- **The grouping,** as the brief lists it:

  | group | sources |
  | --- | --- |
  | lean asked and body | `swing`, `pitch`, `limbs` |
  | board's roll and yaw | `carry`, `yawCouple`, `gyro`, and the board's own `weight` … `addedMass` |
  | ankle and twist | `ankle`, `twist` |
  | knees' load | `leg` |
  | water | `riderWater`, `hand` |
  | gravity | `gravity` |
  | other | `assist`, `drive` |

- **The water's share of the drain** = I(water) / Σ of the positive I over the groups (the groups pushing outward).
  It is 0 when I(water) ≤ 0. Its signed share of the net, I(water) / ΣI, is given beside.
- **The deck's own roll** gets the same split by source from `r.dk`.
- **Grip and knees.** When `f.lim` is `grip` or `knee` on the last step, report the drop of `gr` or `kn` over the
  window. The rows cannot split those by term, and the README says so.

**The lasting rides beside them:**
- the same drive's rides that last to 8 s;
- the windows [t − 1.0, t) for each class (iii) fall's t;
- pooled, with the phase mix of those windows given.

## 5. The turn at full stick (§6.5)

**The inputs:**
- T1 and T2, each lock window. For `:rev`/`:revR`, the first full-lock half.
- The climb drives' first turns. The lock is the first step with `s.ph` = −1 and |`s.st`| ≥ 0.999, and the window is
  [lock, lock + 1.5 s]. A turn whose stick never reaches full lock is reported apart as "never full".

**The turn's sign** κ is the sign of the stick at the lock. Over each window:
- **Heading rate:** κ·`f.yaw` (deg/s), the window's median and peak, and the mean (κ·Δ`o.hdg`, wrapped) / elapsed
  time. The stick is |`f.st`|.
- **Rail against lean:** κ·`o.rail` against κ·`o.ask` (the lean asked) and κ·`o.bank` (the body's lean), at lock +
  0.5, + 1.0 and + 1.5 s (nearest step), and their window medians.
- **Speed:** `f.vW` and `f.vG` at the lock and at lock + 1.5 s, or at the last standing step with "fell" if earlier.

**The delay split** (3.9h's parts):
- **the ramp:** the first step at which κ·`o.ask` ≥ 0.95 of its window maximum;
- **the body's lean:** from the ramp to the first step at which κ·`o.bank` ≥ 0.9·κ·`o.ask`;
- **the board:** from the body's lean to the first step at which κ·(`o.hdg` − hdg at lock) ≥ 45°. On the climbs' first
  turns the mark is `s.pH` ≥ 40°.

Each part not reached in the window is "not reached".

**The yaw by its moment's terms:**
- the window means of κ·`o.yRails`, `yFins`, `yPress`, `yRider`, `yAm`, `yFr` and `yTot`, and the rest
  `yTot` − their sum;
- over the whole window, and over [lock, the 45° mark].
- **The water's part of the rider's yaw moment:**
  - set C seed 1 `hisway:climb` only, from the `wr` rows (§6.9): Σ over the spheres of the force's moment about the
    board's centre along the world up, against `yRider`;
  - every other set: the rows cannot split it.

## 6. Wet, depth and segments (§6.6)

- **A leg is wet** when `L5[1]` (or `L6[1]`) > 0.01. That is `applyWater`'s share with the hollow, reported beside the
  surface line's share `L*[0]`.
- **The legs:**
  - "the legs wet" means either leg is wet;
  - both, left (slot 5) and right (slot 6) are also given.
- **Depth (how far up the leg, [C]):** w, the sphere's height under the water, from s = w²(3r − w)/(4r³), with
  r = 0.1235 m. That is 7.5 kg at 950 kg/m³, and the `wr` row's `r` checks it. Reported as w and as w/2r.
- **The body (the other five spheres):** "wet" when |`Fbod` − `Fleg`| > 1 N. The rows do not say which sphere; the
  `wr` rows do on their one run.
- **The hands:** "wet" when |`Fhd`| > 1 N.
- **Compress against without:** `hisway` and `compress:straight` against `none:straight` (set S), on the same seeds and
  waves.
  - The phases are the straight drives'.
  - Paired by ride: the difference of the leg-wet shares, both rides standing at the step.

## 7. The water's three roles (§6.7)

Each is given as a share of its whole:
1. **A push on the balance:** §4's water share of the drain, for each class (iii) fall and for the lasting windows.
2. **A torque against the turn:**
   - **roll:** from the `r` rows, the water's share of the deck's roll acceleration (|ΣΔt·`dk`.riderWater| against
     Σ|…| over the sources, in the lock window);
   - **yaw:** §5's `wr` estimate (one run).
3. **Drag on speed:** W5's A2 split.
   - It uses `a2_budget.py`'s step logic, copied: the hull, rail, fins, the rider's water, other, rider, flow and the
     residual. That holds for HUD `vG` and through-water `vW`, in km/h each second.
   - The rider's water is split into the legs (`Fleg`), the rest of the body (`Fbod` − `Fleg`) and the hands (`Fhd`),
     beside the hull's pressure term (`Fp`) and the hull's total.
   - **The water's share** is its mean over the phase's steps against the sum of the negative group means.

**Why the water is there:** an ordered, exclusive split of the wet leg steps. It can only be done from the `wr` rows
(§6.9), so it covers the one run. The fields come from the `wr` row's `p[i]`: d (surface over centre), D (deck plane
less centre, null outside), k (the board's own deck depth at the nearest patch), lip, lens, and `cg`, `pt`.
- **(a) The deck is under the surface at the leg:** D ≠ null, d > D (the sphere's surface is above the deck plane) and
  k > 0 (the board's own sample has its deck under water there). Its sub-split:
  - **(a-sink):** `cg` > 0, the deck under at the board's middle;
  - **(a-pitch):** otherwise, the leg's station under while the middle is dry.

  Each is also split by `hO`, the hollow open or shut, and by |`o.rail`| ≥ 10° or under.
- **(b) The leg reaches below a dry deck's plane:** not (a), D ≠ null and d ≤ D, with the sphere's bottom below
  the deck plane (D > −r).
- **(c) Face or lens water above a dry deck:** not (a) or (b). That is d > D with k ≤ 0 (the sphere's own sample stands
  above the deck plane while the board's own sample has the deck dry), or the leg outside the planform (D = null), or
  lip > 0, or lens > 0. The sub-classes are given.
- **(d) The surface's resolution:** the rows cannot test this. The README sizes the run that could.

## 8. Controls (§6.8)

- **R0 (the key is added):** the bench's `hisway:climb`, seed 1, `on` variant, run from this branch's bundle.
  - With `WETROW` unset, every row of that drive is byte-identical to 3.9w's `on/big_s1.jsonl` rows of the same
    script, in file order.
  - With it set, every row kind other than `wr` is byte-identical to the same.
  - A mismatch stops the round.
- **R1:** `tools/r1.py`, written apart from the tables' code (its own loader, no shared module). It recounts:
  - the fall classes by drive and phase;
  - the window's least margin and the water's drain share for each class (iii) fall;
  - the median heading rate and 45° time of T1/T2 and the first turns;
  - the leg-wet share by phase and drive.

  It must match every cell.
- **R2:**
  - on every standing step, `L5[1]` > 0 or `L6[1]` > 0 holds exactly when |`Fleg`| > 0;
  - on the `wr` run, each sphere's share > 0 exactly when its force ≠ 0.
  - Every exception is named, with its ride and step, and read (e.g. the lip's branch, or the step's end against the
    step's mean).
- **R3:**
  - the fall counts by drive on set S equal 3.9x's README;
  - the 2–8 s stalls on set S's three drives equal 3.9y's `stalls.txt` A0 lines (74, 72 and 75);
  - the W/B/D/X counts equal 3.9x's table.

## 9. The one run, and the key (§6.9)

**The key:** `WETROW=on` in `carve-falls/carve-probe.ts`, read only, as its header says. A `wr` row follows each `b`
row and holds:
- each body sphere's two shares;
- the surface and deck plane over and under its centre;
- the board's own deck depth at the nearest patch;
- the lip's and the lens's shares;
- its place on the board;
- its mean force, and that force's yaw and roll moments about the board's centre;
- the hands' forces;
- the board's deck depth at the middle, and its pitch against the surface.

**Why it is needed:** the rows cannot say which body sphere is wet, why a leg is wet ((a)–(c)), or what yaw moment the
water makes.

**The run:** one seed (1), one drive (`hisway:climb`), the `on` variant of 3.9w's job line, `BODYROW=on`, `PITCH=on`
and `PLACE=on`.
- One process for R0's unset run, then one with `WETROW=on`, under `nice -n 15`, in the background, after checking the
  load.
- That is the small run the brief allows before 14:00 UTC.
- The rows go to `<scratch>/39z/runs/`.
- No other run is made in this phase unless an amendment registers it.

## 10. Amendments

None yet.
