# 3.9y registration: a later take-off cue, on the bench

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-14, 17:36 UTC, on `claude/later-cue` from `e11e270d` (the work
order, on his build `b9a1e495` with 3.9x's bench work merged in, `e6d598b8`). Committed and pushed before the first 3.9y
run. BRIEF.md stays as dispatched; where they differ, the sections A–C below rule.*

**What I had seen of any row before writing this.** No 3.9y row exists yet. Of 3.9x's rows (`<scratch>/39x/runs/on/`,
seeds 1–20) I read, through `tools/extract.py`, every `summary`, `stand`, `tw` and `tx` row and, for the standing riders,
the `f`, `b` and `p` values at tS 0 and 2.0. They made the predictions in §D, which the work order asks for. I had read
3.9x's README and REGISTRATION before that. Seeds 1–10 hold the half that fixes P (§4.3); I have read no pitch of any
twin, since 3.9x's rows carry none for it.

## A. Amendment of 2026-12-14, received from the coordinator at about 17:33 UTC, before this file was first committed

The orchestration's terms for 3.9y, agreed. They change the reporting only; no line and no arm changes.

1. **L3 keeps the net reading.** Every new 2–8 s fall is named, and the strict count of new ones stands beside the net
   change, as §4.6 says.
2. **Four outcomes in every transition table:** lasted to 8 s / fell 2–8 s / fell before 2 s / no stand, for A0's rows
   and for the arm's columns (4 × 4). The data is §4.5's "its fall by 8 s". §4.5 counts a stand as lasting when it does
   not fall before tS 2.0, so a fall that the later cue only postpones past 2 s would otherwise read as a rescue.
   - **Rides that last to 8 s:** each arm's count against A0's, written beside L1.
   - **A mark on each new 2–8 s fall in L3's named list:** "lasted to 8 s in A0" (a regression in CLAUDE.md's sense,
     explained before review) or "fell before 2 s in A0" (postponed, not rescued).
3. **An early `hisway` checkpoint,** `HISWAY.md` in this folder, once `hisway`'s arms finish and while the other two
   drives run: for each arm against A0, L1, L2 (named, with the 4–5 m/s count), L3 (net and strict, with the marks), the
   trade-off line and the 8 s counts; the 4 × 4 tables; the median delay and the speed at +2 s with ranges; P and its two
   halves; R0–R3 for `hisway` and the twin; the recommendation on `hisway`, tagged. Pushed, checked with `git ls-remote`,
   and its commit and time written to `<scratch>/39y/HISWAY-READY`.

## B. How the rows are made

- **The bench:** `docs/research/stability/carve-falls/carve-probe.ts` with one added key, `CUEGATE=on` (its header).
  Unset, nothing is read or written, and a script with a gate suffix is refused. Set:
  - **the arms are script suffixes:** `<script>:cue<X>` pops on the first frame on which today's cue (the bench's
    `today`, the shipped cue: prone, and the rider's planing cue or the take-off window) is lit and the board's speed
    through the water (`speedThroughWater`, the cue's own measure) is at least X; `<script>:drop<P>` pops on the first
    frame on which the player's cue (`playerCue`, 3.6 m/s with `cueLater=on`) is lit and the board's pitch is at most
    −P° (world, + nose up: asin of the board's long axis' rise, `placeOf`'s `pit`). Both read the board before the step,
    the state the cue itself reads. The rider is otherwise the script it names (`hisway:cue4.0` is `hisway`);
  - **the `pr` rows:** every board while it lies down, each step from its todayAt − 0.5 s (rows before todayAt are held
    back until it is set), the riding boards through their pop frame and the twin while the bench steps it: `t`, `ph`,
    `at`, `vW`, `pit`, `sl` (the slope under the board, the `b` row's measure), `fv`, `ff`, `aoc`, `td` (today's cue lit),
    `pc` (the player's cue lit), `acc` (vW less vW 0.3 s before, over 0.3 s), `g` (1 on the pop frame). All read before
    the step, so a `pr` row's vW at t is the `tx` row's vW at t − 1/60.
- **The keys of every run:** 3.9x's `PITCH=on,PLACE=on,BODYROW=on,STANDROW=on`, plus `CUEGATE=on`. So the `sx` and `tx`
  rows are written as in 3.9x.
- **The jobs:** [jobs.txt](jobs.txt), run by `../carve-falls/tools/queue.py` and built by `../carve-falls/tools/build.sh`,
  both unchanged, from the commit that holds this file. Three passes, in this order (§4.1):
  1. `twin`: `SCRIPTS=twin`, seeds 1–10, rows to `<scratch>/39y/runs/twin/on/`;
  2. `hisway`: `hisway`, `hisway:cue4.0`, `hisway:cue4.4`, `hisway:cue5.0`, `hisway:drop<P>`, `twin`; seeds 1–20;
     rows to `<scratch>/39y/runs/hisway/on/`;
  3. `others`: `compress:straight` and `none:straight`, each with the same four arms, and `twin`; seeds 1–20; rows to
     `<scratch>/39y/runs/others/on/`.

  The address, the variant (`on=&fastRail=on@1,8`), the Big swell, 12 periods and 8 s hold are 3.9x's `jobs.txt` line.
- **The stability quick run** (`npm run report:stability`, against `baseline-quick.json`) runs once inside the
  4-process limit. Nothing in `src` changes, so it must read as the baseline does.

## B2. Amendment of 2026-12-14, 18:31 UTC: P, fixed from the twin pass (§4.3, §C.2), before any arm runs

- **The twin pass** (pass 1, `SCRIPTS=twin`, seeds 1–10, bundle built from `d4bacdae`) ran 17:37–18:29 UTC. Its twin
  rows (`tw`, `tx`, summary) equal 3.9x's byte for byte on all ten seeds (R0 for the twin, [out/r0-twin.txt](out/r0-twin.txt)).
- **P = 8°** [M] ([out/p-fit.txt](out/p-fit.txt), `tools/p.py`). On seeds 1–10, 44 `hisway` waves whose 3.9x stand
  lasted; the twin's deepest nose-down within 1.0 s after the cue reaches 8° on 41 of them (0.932) and 9° on 32 (0.727).
  The arm is `<drive>:drop8`. The test half, seeds 11–20, is read from the twins of pass 2.
- **Passes 2 and 3** are added to [jobs.txt](jobs.txt) with `drop8`, unchanged otherwise. The bundle stays the one built
  from `d4bacdae`: no bench line has changed since.
- No 3.9y arm row exists at this time. The reporting amendment (A) was in this file from its first commit, before any run.

## C. Operational definitions, fixed now

1. **"Today's cue" in §4.1–§4.3 and §4.7** (A0's pop, R3's "no arm pops before today's cue", P's "within 1.0 s after
   today's cue") is the player's cue as the game shows it today: the rider's `cue` time (the summary's `cue`, 3.6 m/s).
   In §4.2's A1–A3 gate, "today's cue is lit" is the bench's `today` (the `pr` row's `td`), as the gate is written.
2. **P (§4.3).** For each `hisway` wave of seeds 1–10 whose 3.9x `hisway` stand lasted (`fellAfterStand` null or
   ≥ 2.0), the twin's deepest nose-down is max(−`pit`) over its `pr` rows with `at` 1 and t in [cue, cue + 1.0 s] (cue:
   the twin's own summary `cue`). P is the largest whole degree D for which at least 90 % of those waves reach D. The
   same rule on seeds 11–20 is reported as the test half. One P is used on all three drives.
3. **The outcomes (§4.5, with A.2).** Per wave and script, from the summary: no stand (`stand` null); fell before 2 s
   (`fellAfterStand` < 2.0); fell 2–8 s (2.0 ≤ `fellAfterStand`); lasted to 8 s (`fellAfterStand` null). "Lasting" in
   L1 and L2 is either of the last two.
4. **For each stand:** the delay is the arm's `stand` less A0's `stand` (trial times, same wave; both stood); the speed
   is `f.vW` at tS 0 and at tS 2.0 (nearest step within half a step; none if it fell before); the face fraction is `b.ff`
   at tS 0. The 3.9x class at 3.6 m/s is 3.9x's rule (REGISTRATION A.1) on this run's twin `tx` rows, at the arm's own
   stand sea time.
5. **L2's band:** A0's own stand speed, `f.vW` at tS 0, in [4, 5) m/s.
6. **L3:** over the waves where A0 and the arm both stood, the arm's falls with 2.0 ≤ `fellAfterStand` against A0's.
   The net change is the arm's count less A0's; a new one is a wave where the arm fell 2–8 s and A0 did not (marked by
   A0's outcome, A.2). L3 holds when the net change is at most 0.
7. **R2:** on every wave, one twin; every arm's `pr` rows before its pop equal the twin's on the same t (`vW`, `pit`,
   `sl`, `ff`, `aoc`, `td`, `pc`), and every script's `cue` equals the twin's.
8. **R3:** every arm's `pop` ≥ its own `cue`; the `pr` row with `g` 1 is the pop frame and meets the arm's condition on
   its own values; no `pr` row before it meets the condition while the rider could pop (`seenBehind` is not in the row,
   so an earlier row that meets it is listed and explained, not failed).
9. **R0:** on seeds 1–5, the `hisway` pass's `hisway` rows (every kind but `pr`) and the twin's `tw`, `tx` and summary
   rows equal 3.9x's byte for byte, in file order; `control` and `done` differ only in the scripts, `spinUp` and
   `seconds`. The twin pass's `tw` and `tx` rows equal 3.9x's on seeds 1–10. Any other difference stops the round.

## D. Predictions (§4.4), from 3.9x's rows only

Made by [tools/predict.py](tools/predict.py) from 3.9x's twin `tx` rows; per-wave values in
[out/predictions.json](out/predictions.json).

A0 (3.9x `hisway`) outcomes: lasted to 8 s 13, fell 2-8 s 74, fell before 2 s 22, no stand 181. Waves with a cue: 130.

| X | waves predicted to stand | predicted no stand among A0 stands: lasting (of which 4-5 m/s at A0) / fell <2 s | median predicted delay vs A0 stand (s) [range] | twin vW at predicted stand, median [range] | predicted stand speed band <3/3-4/4-5/>=5 | predicted falls <2 s (by 3.9x band rates) | twin detached at predicted stand |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4.0 | 112 | 4 (3) / 12 | 0.28 [0.02, 7.80] | 5.55 [0.16, 7.07] | 5/4/16/83 | 11.4 | 0 (no twin row: 4) |
| 4.4 | 107 | 6 (5) / 13 | 0.56 [0.02, 7.90] | 6.26 [0.16, 7.54] | 6/3/4/88 | 9.5 | 0 (no twin row: 6) |
| 5.0 | 104 | 6 (5) / 14 | 1.05 [0.02, 8.07] | 7.04 [0.24, 8.00] | 4/2/1/88 | 6.0 | 0 (no twin row: 9) |

- **X = 4.0:** A0 lasting stands predicted lost to no stand: s2w9, s18w1, s20w1, s20w8; A0 falls before 2 s predicted to become no stand: s1w8, s1w13, s6w9, s9w3, s11w7, s11w14, s13w9, s14w2, s15w7, s16w2, s17w7, s18w17.
- **X = 4.4:** A0 lasting stands predicted lost to no stand: s2w9, s3w7, s18w1, s18w13, s20w1, s20w8; A0 falls before 2 s predicted to become no stand: s1w8, s1w13, s6w9, s9w3, s11w7, s11w14, s13w7, s13w9, s14w2, s15w7, s16w2, s17w7, s18w17.
- **X = 5.0:** A0 lasting stands predicted lost to no stand: s2w9, s3w7, s18w1, s18w13, s20w1, s20w8; A0 falls before 2 s predicted to become no stand: s1w8, s1w13, s5w4, s6w9, s9w3, s11w7, s11w14, s13w7, s13w9, s14w2, s15w7, s16w2, s17w7, s18w17.

**The speeding-up control (prediction only):** the twin meets +1.08 m/s^2 over 0.3 s at or after the cue on 117 of 130 waves with a cue; on the A0 falls before 2 s 13 of 22, on the A0 stands that lasted 2 s 83 of 87. Delay from the cue (median, where met): 0.00 s.

Per-wave rows: the `.json` beside this file.

**What they predict for the lines [C, from 3.9x's rows; the runs decide]:**
- **A1 (4.0 m/s):** about 11 falls before 2 s against 22 (L1 on its edge); 4 lasting stands lost to no stand, 3 of them
  from the 4–5 m/s band (L2 on its edge); the stand about 0.3 s later.
- **A2 (4.4) and A3 (5.0):** about 9.5 and 6 falls (L1 holds), but 6 lasting stands lost to no stand each (L2 fails);
  the stand about 0.6 and 1.0 s later.
- **Caveat:** these use the twin's speed without today's window, and a stand speed band's 3.9x fall rate. A0's own
  falls that the prediction turns into no stand (12–14 of 22) are mostly the X and "other" W waves of 3.9x.
- **A4** has no prediction: its P comes from the twin pass.

## E. The work order's §4, as dispatched

## 4. Fixed before any 3.9y row is read

Copy this section into `REGISTRATION.md` with the UTC time and the predictions of §4.4. Commit and push it before the
first run, as 3.9x did with c7dd75a3.

### 4.1 The rides

- **As in 3.9x:** the Canyon, Big waves on `vb`, and the address and keys of 3.9x's `jobs.txt` (Vicente's address,
  `&cueLater=on&plantFloor=6`, and `&fastRail=on`). Seeds 1–20, 8 s rides.
- **The drives:** `hisway` (primary), `compress:straight` and `none:straight`, each with every arm, and the prone twin
  on every wave.
- **The order:**
  1. a twin-only pass on seeds 1–10, which fixes P (§4.3);
  2. `hisway`'s arms;
  3. the other two drives' arms.

  3.9x took 71 min for three drives and the twin at 4 processes. Expect about 2 h for `hisway` and about 3 h more for
  the rest. Write `hisway`'s analysis while the rest run.

### 4.2 The arms (when a riding rider pops up)

- **A0, today:** pop on the first frame of the player's cue (3.6 m/s). This is the control, a rerun of 3.9x with the
  `pr` rows on.
- **A1, A2 and A3:** pop on the first frame at which today's cue is lit and the board's speed through the water
  (`speedThroughWater`, the cue's own measure) is at least 4.0, 4.4 or 5.0 m/s. This is a plain AND with no latch, as
  in 3.5u.
- **A4, dropped in:** pop on the first frame at which the player's cue is lit and the riding board's nose is down by at
  least P° (§4.3). It is read on the riding board itself, at the frame of its pop.
- **No stand:** if an arm's condition is never met while the rider lies on the board, the wave counts as "no stand".

### 4.3 The dropped-in gate

- **Where the measure comes from:** the `tx` rows carry no pitch, so the new `pr` rows supply it. Before its pop, a
  riding board is the twin: the same rider, lying down, on the same water. In A0 the rider pops at today's cue, so only
  the twin's rows show what a board that waits does after it.
- **The threshold P** is fixed from the twin's `pr` rows on seeds 1–10 only, by this rule. P is the largest whole
  degree of nose down that the twin reaches within 1.0 s after today's cue on at least 90 % of the `hisway` waves whose
  3.9x stand lasted.
  - Write P into the registration as a dated amendment before any arm runs.
  - Seeds 11–20 are the test half. Report both halves.
- **Logged, not gated:**
  - the slope under the board;
  - the acceleration over the 0.3 s before each frame (the "speeding up" control).

### 4.4 Predictions, from 3.9x's rows only, before any 3.9y row

- **For each `hisway` wave and each X** (4.0, 4.4, 5.0), from the twin's rows:
  - t_X;
  - the predicted stand time, t_X + 1/60 + 1.2 s;
  - the twin's `vW` there, and whether the twin is still attached.
- **The "speeding up" gate,** as a prediction-only control: the acceleration over the 0.3 s before ≥ +1.08 m/s².
- **The caveat:** the twin's rows do not say whether today's cue is lit, so the runs decide.

### 4.5 The outcomes, per wave and arm

- **Each wave is one of:**
  - lasting: stood, with no fall before tS 2.0;
  - fall: `fellAfterStand` < 2.0;
  - no stand.
- **For each stand:**
  - its delay against today (this arm's stand time less A0's, on the same wave);
  - its speed through the water at the stand and at tS 2.0;
  - its face fraction at the stand;
  - its fall by 8 s, if any;
  - its 3.9x class at 3.6 m/s, read against this arm's own stand time, so that a fall which moves from W to B shows.

### 4.6 The lines (each arm against A0, on the same 290 waves per drive; `hisway` decides)

- **L1, falls within 2 s:** at most half of A0's.
- **L2, lasting stands lost:** at most 4 of A0's lasting stands become a fall or no stand.
  - Name each one.
  - Count how many come from today's 4–5 m/s band (31 on `hisway` in 3.9x).
- **L3, no new 2–8 s falls:** on the stands kept by both, the falls between tS 2.0 and 8 s do not increase. Name every
  new one, and give the strict count of new ones beside the net change.
- **The trade-off line** (reported, with no threshold): stands lost to no stand, split by today's outcome.
  - A fall that becomes no stand is the trade Vicente weighs.
  - A lasting stand that becomes no stand also counts in L2.
- **Agility, beside the lines:** the delay and the speed at tS 2.0, as paired medians with their ranges.
- **An arm passes** on `hisway` if L1, L2 and L3 all hold.
  - The recommendation is the passing arm with the shortest median delay. If none passes, say so.
  - Report the other two drives the same way.

### 4.7 Controls

- **R0:** A0's `hisway` and twin rows, less the `pr` rows, equal 3.9x's (`<scratch>/39x/runs/on/`) on seeds 1–5 step for
  step. Stop on any difference.
- **R1:** a second reader recounts the transition tables and L1–L3 from the raw rows, with a script that did not make
  the tables.
- **R2:** one twin per wave, the same in every arm.
- **R3:** no arm pops before today's cue, and every pop meets its arm's condition on its own frame.
