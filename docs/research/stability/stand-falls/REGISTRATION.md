# 3.9x registration: the falls just after a slow stand, catch or balance

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-14, 15:49 UTC, on `claude/stand-falls` from `a2a53dbd` (the
work order on his build `28d77bf7`). Committed and pushed before the first run. Phase 1 is measurement only.*

**What I had seen of any row before writing this.** To learn the row format I printed one example row of each kind from
3.9w's on-arm file for seed 1 (`<scratch>/39w/runs/on/big_s1.jsonl`), the summaries of waves 1–7 of that file and its
first four `stand` rows. That showed one `hisway` stand (wave 6) that lasted past 2 s, and the refusals of four stands.
No other row of any file was read. Seed 1 is in the sample (§4.4), so I name this here.

## A. Changes at the orchestration's review, accepted by the coordinator before any row was read

Received about 15:46 UTC on 2026-12-14, before this file was first committed. BRIEF.md stays as dispatched; where they
differ, this section rules.

1. **The classes close the gap.** W and B stay exactly as written in §4.3 below; two named classes are added, so the four
   are exhaustive and exclusive. On the twin's rows, from the stand's sea time t0 through t0 + 0.7 s:
   - **W:** the twin is under 3.6 m/s at t0 + 0.7 s;
   - **B:** the twin is at or over 3.6 m/s on every one of its rows from t0 through t0 + 0.7 s;
   - **D, dips but back:** the twin is at or over 3.6 m/s at t0 + 0.7 s, but under it on some row between;
   - **X, no reading:** the twin has no row at t0 or at t0 + 0.7 s.

   **Matching a time to a row:** the twin's row whose time is nearest the target, if within half a step (1/120 s); else
   none. All four classes count in the denominator of §4.4's two-thirds rule ("mostly the catch" needs W ≥ 2/3 of all
   falls before tS 2.0; "mostly the balance" needs B ≥ 2/3; otherwise "both"). The same four classes are used for the
   lasting stands and in the 3.0 and 4.2 m/s sensitivity.
2. **Compress separated from the trim.** A third script, `compress:straight` (the bench's own: Compress from C_AT =
   0.2 s, the stick centred, no trim), rides on seeds 1–20 beside `hisway` and `none:straight`. §4.4's Compress line
   becomes two, each paired on the same waves, with the falls before tS 2.0 and the paired fall times:
   - **Compress alone:** `compress:straight` against `none:straight`;
   - **the trim on top:** `hisway` against `compress:straight`.

   R2 covers the twin across all three scripts of a wave.
3. **Notes within the work order.** R0 compares the ride rows step for step; a difference in `control.spinUp` alone is
   expected and does not fail R0 (I say so if I see it); any ride-row difference fails R0. Before reading the classes I
   check that each fall's twin has rows from the stand to +1.0 s and report how many do not; X covers them. The prone
   twin is a measurement, not a probe.

## B. How the rows are made

- **The bench:** `docs/research/stability/carve-falls/carve-probe.ts` with one added key, `STANDROW=on` (its header).
  Unset, nothing is read or written; set, it adds two row kinds after every other row of a step and changes no other
  row:
  - `sx`, each attached standing step to tS 2.5 s of every rider that has stood (not the twin): 3.5z's `tail` and `nose`
    (the bottom's immersion on the centre line 5 cm in from each end, `take-off-stall.ts`'s `imm`, m, + under), and on
    the tS 0 step the cue and pop times and the pop-up's report (`dur`, `lp` landingPeak, `fs` frontShare, `ref`);
  - `tx`, each step of the twin from its todayAt − 0.5 s while the bench steps it: its phase, attached, speed through
    the water, and its wave frame (valid, metres ahead of the crest, face fraction and height, crest speed), with the
    bench's arrival and passed times.

  Why a key: the rows carry no tail depth by 3.5z's measure (the `b` row's `tD` is `BoardBody.tailDepth`, the deepest
  strip's edge at the board's end, a different measure), and the twin's `tw` row carries no crest place. R0 runs with
  the key on, so it proves every existing row byte-identical with it.
- **The jobs:** `docs/research/stability/stand-falls/jobs.txt`, run by `carve-falls/tools/queue.py` unchanged; the
  bundle built by `carve-falls/tools/build.sh` unchanged, from the commit that holds this file and the key. One variant,
  `on=&fastRail=on@1,8` (3.9w's on arm: 1 s stick, 8 s hold), `SCRIPTS=hisway,none:straight,compress:straight,twin`,
  his address of today as `EXTRA` (3.9w's `jobs-g0.txt` line), `PITCH=on,PLACE=on,BODYROW=on,STANDROW=on`, Big, 12
  periods, seeds 1–5 then 6–20. Rows: `<scratch>/39x/runs/on/big_s<seed>.jsonl`.
- **One twin per wave.** The bench rides every script of a variant on the same water and places each wave's riders at
  the same point at the same time; `twin` is one more script, so one twin serves the three scripts of a wave. The riders
  read the water and never push it.

## C. Operational definitions, fixed now

All times from the rows; a step is 1/60 s. A ride's steps are its rows keyed by round(60 tS). "At tS = x" is the step
nearest x within half a step; a ride that has left the board before x has no value there.

1. **The stand, the falls, the lasting stands.** The stand is the `stand` row (tS 0; its `t` is the trial time, its
   `sea` the sea time). A fall just after the stand: the summary's `fellAfterStand` < 2.0. A lasting stand: it stood and
   `fellAfterStand` is null or ≥ 2.0. Rides that never stand are counted and set aside.
2. **At tS 0, 0.25, 0.5, 1.0:** vW (`f`), metres ahead of the crest (`b.aoc`, with `b.fv`), the face's slope under the
   board atan(|`b.sl`|) in degrees, pitch (`p.pit`, world, + nose up), rail (`o.rail`, deg, the roll from the water's
   up about the heading), the tail and nose (`sx`), the stance `f.sc` and trim `f.tr`. Face fraction (`b.ff`) beside.
3. **The cue to the stand:** stand `t` − `sx.cue` (trial times); pop to stand: stand `t` − `sx.pop`; the pop-up's report
   from the tS 0 `sx` row; the game's own `refusal` from the `stand` row.
4. **The balance.**
   - The lowest reserve `f.res` over the standing steps with tS ≤ min(2.0, the fall), and its tS.
   - The schedule: `b.kSp`, the speed the balance's tick is handed, at tS 0, 0.25, 0.5; the design row it reads is
     max(kSp, 6) with `plantFloor=6` [C, from `labAt`]; reported against vW.
   - **3.5v's sign, measured as 3.5v did:** the largest |`o.aRaw`| (the balance's raw ankle command, rad, shown in deg)
     in the windows +0.1–0.2, +0.2–0.3 and +0.3–0.4 s (each [a, b), only steps before the fall). **The loop's sign** is
     present when the three maxima rise window on window and the last exceeds the ankle's room (`o.aRoom`, its value on
     that step), or, for a fall before 0.4 s, when the maxima of the windows it reaches rise and the last exceeds the
     room. Beside it, the rail's peak-to-peak in the same windows.
5. **The fall:** its tS (`fellAfterStand`), its test (`f.ft` on the first frame off), the nearest limit (`f.lim` on the
   last attached step), the capture point's side (`w.cT` there), the rail and pitch there.
   - **Roll in or out:** with the board's left lh = (cos hdg, −sin hdg) from `o.hdg` and the uphill direction
     (`b.sl`), roll **in** (toward the face) when sign(`o.rail`) · sign(lh · sl) > 0, **out** when < 0 (last attached step).
   - **Nose up or down:** the pitch on the last attached step less the pitch at tS 0, + nose up.
6. **The twin:** at t0 (the stand's trial time), t0 + 0.7 and t0 + 1.0 s: its vW and `aoc` from `tx` rows, matched as in A.1.
   **The crest has passed it** at a time when its `tx` row reads `fv` 1 and `aoc` ≤ 0, or `pass` is set by then.
7. **Within B, what goes first** (first tS in [0, the fall] of each mark; the earliest names the subclass; ties go in the
   order roll, pitch, legs):
   - **roll** (3.5v's loop, the rail runs away): the first step from which |`o.rail`| ≥ 15° holds on every step to the fall;
   - **pitch** (3.5x's nose-up landing): the first step from which `p.pit` − pitch at tS 0 ≥ +10° holds on every step to
     the fall;
   - **legs and capture margin:** the first step with `f.res` ≤ 0.10, named by `f.lim` there (knee, grip, margin,
     posture, flight).
   - None fires: **unmarked**, described one by one. Sensitivity: rail 10° and 25°, pitch 7° and 15°.
8. **Within W:** 3.5z's subclasses where they apply.
   - **T, the tail stall:** 3.5z's mark (`p.pit` ≥ +15° and vW < 3.0 m/s while `b.aoc` > 0.5) before the fall;
   - **N or L, the whitewater at the foot:** not T, and `f.fr` (the froth along the track, share of the weight) ≤ −0.05
     on some step before the fall; N when the capture point's side at the fall is `nose`, else L;
   - otherwise **other**, described. The tail at the stand is reported for every W fall.
9. **Medians** are over the named group with its count; every number in the README is marked [M], [C], [L] or [I].
10. **Speed bands at the stand** (`f.vW` at tS 0): under 2, 2–3, 3–4, 4–5, 5 m/s or more (lower edge in the band).
11. **Pairs:** the same seed and wave on two scripts. Paired fall time: tS of the fall, censored at the 8 s hold.

## D. The work order's §4, as dispatched

## 4. Fixed before any row is read

Copy this section into `REGISTRATION.md` with the UTC time. Commit and push it before the first run.

### 4.1 The rides

- **The address:** the on arm's address in `claude/turn-sooner`'s `jobs-g0.txt` (`fast-rail/jobs-p2.txt`'s T1 line,
  his full address of today, plus `&fastRail=on`).
- **The water and the bench:** the Canyon, Big waves on `vb`, 12 periods a seed, 8 s rides,
  `PITCH=on,PLACE=on,BODYROW=on`.
- **Seeds:** 1–5 first, for the controls, then 6–20 for the sample.
- **The drives** (every script rides with its own twin on the same water, as the bench does):
  - `hisway`: his way, with the stick centred. Compress from 0.2 s after the stand, and the trim forward from the
    stand, released once the board reaches 4.4 m/s.
  - `none:straight`, a reference: no Compress and no trim, with the stick centred.
- **Run with** `docs/research/stability/carve-falls/tools/build.sh` and `tools/queue.py`, unchanged, as
  `claude/turn-sooner`'s `jobs-g0.txt` header shows.
- **Definitions:**
  - **The stand** is the first standing step, tS 0.
  - **A fall just after the stand** is a fall by the bench's fall test before tS 2.0.
  - **A lasting stand** is still standing at tS 2.0.
  - **Speeds** are through the water, as the bench writes them.

### 4.2 What to record for each stand (from rows, [M])

- **At the stand, and at +0.25, +0.5 and +1.0 s:**
  - the speed;
  - the board's place against the crest, in metres ahead;
  - the face's slope under the board;
  - the board's pitch and rail;
  - the tail's depth, by 3.5z's measure;
  - the stance and the trim's state.
- **The time from the cue to the stand,** and the pop-up's own report (`frontShare`, `landingPeak`) if the rows carry
  it.
- **The balance:**
  - the lowest reserve in the window, and when it comes;
  - the schedule speed the balance designs at (the plant floor in his address), against the board's speed;
  - roll and pitch over the window, read for 3.5v's sign: a roll swing that grows at the loop's own rate. Name the
    measure you use.
- **The fall:**
  - its time and test (`capture` or another);
  - its direction: roll in or out, nose up or down;
  - the rail and pitch at the fall;
  - the nearest limit (`lim`).
- **The twin on the same wave:**
  - its speed at the stand's sea time, and 0.7 s and 1.0 s later;
  - whether it is still on the face in front of the crest, or the crest has passed it.

### 4.3 The classes (3.5z's test)

- **W, the wave leaving the board:** a fall before tS 2.0 whose twin is under 3.6 m/s 0.7 s after the stand's sea time.
- **B, a board that could carry the stand:** a fall before tS 2.0 whose twin holds 3.6 m/s or more from the stand's sea
  time through +0.7 s.
- **The lasting stands, by the same twin test,** so the classes read against a base rate: how many lasting stands have
  a twin under 3.6 m/s.
- **Within B,** sort by what goes first, and say how each is read:
  - the roll (3.5v's loop: the rail runs away);
  - the pitch (3.5x's nose-up landing);
  - the legs and the capture margin.
- **Within W:** 3.5z's subclasses where they apply (T, set before the stand; N and L, the whitewater at the foot), and
  the tail at the stand.
- **Sensitivity:** give the counts with the twin's threshold at 3.0 and 4.2 m/s as well, and show the twin's speeds.

### 4.4 The reading for the checkpoint, by the counts on `hisway`, seeds 1–20

- **"Mostly the catch":** W is at least two thirds of the falls before tS 2.0.
- **"Mostly the balance":** B is at least two thirds.
- **"Both":** neither reaches two thirds. Give both shares.
- **The speed at the stand,** reported beside the reading: the fall rate by the speed at the stand (under 2, 2–3, 3–4,
  4–5, and 5 m/s or more), with the falls and the lasting stands in each band.
- **Compress:** `hisway` against `none:straight`, paired on the same waves. Falls before tS 2.0, and the paired fall
  times.
- **This is a reading, not a decision.** Any probe, design or further run waits for the coordinator's word after the
  orchestration's review. Any build waits for Vicente's.

### 4.5 Controls

- **R0:** on seeds 1–5, the `hisway` rows equal the `hisway` rows of 3.9w's on arm (`<scratch>/39w/runs/on/`, same
  address, built from `1834de33`) step for step.
  - The orchestration found the lip merge's bench rows identical on seed 1.
  - If any ride differs, stop and report it before reading anything.
- **R1:** a second reader. Recount the class counts and the speed bands from the raw rows with a script that did not
  make the tables, and show that they match.
- **R2:** the twin is the same on every script of a wave. Show it, or explain any difference.

