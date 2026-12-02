# 3.8g registration: the edge keyed on the balance's own loop run forward

*Builder: Claude Opus 5.5, high effort. Written 2026-12-02, 02:20–02:58 UTC, after the code was built and its unit tests
passed and after the read-out stage was read, and **before any arm's row existed**. Committed and pushed before the first
arm's run starts.*

## 0. What was read before this was written

- **3.8e's README and REGISTRATION** (`roll-edge/`, this branch), 3.8d's README §7 and §16, 3.8f's README §14, the
  handoff's rules 2, 5, 9 and 10, and the consult log's 3.7a, 3.7b and 3.7c entries.
- **This round's read-out runs only** (`<scratch>/38g/runs/ro-H`, `ro-M`, `ro-braced`): the switch off, the knob
  `edgeReadout=1`, which logs the key ahead at six horizons and acts on nothing. They are 3.8d's H and M and 3.8a's braced
  rides again (the controls in §0.3), with the new columns. Reader `explore/r1.py`; outputs `explore/r1-*.out`.
- **No row of any arm** (A-H, A-M, A-braced, the sensitivity arm, the τ = 0 controls, any long turn or full report).

### 0.1 The read-out stage (the switch off, `KNOBS=edgeReadout=1`; read 02:54–02:57 UTC)

*Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with the braced legs and `&leanMetres=height` (ro-H) or
`&leanMetres=moment` (ro-M); the full stick ±1 from tS 1.0 for 1.0 s, held to tS 5.0; the deep turns (Compress and Crouch,
left and right), toward the steer, the board's roll in the world frame (the `o` row), the rider's moment M = −side × qRid
(the `w` row). The read-out at row i is computed on row i's tick from row i−1's prediction, so at horizon h it is the
model's state at row i−1+60h, and it is compared with the rows there. `explore/r1.py`; `explore/r1-roH.out`,
`r1-roM.out`, `r1-levels.out`; the levels `explore/r2.py`, `r2.out`.*

**The controls first:** ro-H against 3.8d's H, **65,013 of 65,013** f, o and w rows equal in order; ro-M against 3.8d's M,
**68,129 of 68,129** (`tools/samerows.py`, the new columns left out; `out/samerows-roH.out`, `-roM.out`). The read-out
changes nothing it reads. (ro-braced, the third, was still running when this was written; it is the switch-off control
against 3.8a's braced, reported with the controls.)

**(1) The key's accuracy** (the key less the rows at its own time; median, q10–q90):

| key | roll, tS 1.0–2.0: H / M | roll, tS 1.5–2.0: H / M | M (N·m), tS 1.0–2.0: H / M | M, tS 1.5–2.0: H / M |
| --- | --- | --- | --- | --- |
| now (3.8e) | −0.1 (−3.3, +3.3) / −0.0 (−2.7, +3.0) | +0.3 / +0.3 | −4.3 (−27, +29) / −4.6 (−23, +21) | −1.4 / −3.9 |
| ahead 0.10 s | +1.0 (−6.4, +10.6) / +0.9 | +2.3 / +2.5 | −1.4 / −1.5 | +8.9 / +5.4 |
| ahead 0.15 s | +2.1 / +1.9 | +4.2 / +4.4 | −4.0 / −3.5 | +12.6 / +8.2 |
| ahead 0.20 s | +3.8 / +3.2 | +6.5 / +6.6 | −4.1 / −5.2 | +17.2 / +10.4 |
| **ahead 0.25 s** | **+5.4 (−7.3, +20.8) / +4.5 (−5.7, +18.0)** | +9.1 / +8.7 | **−3.7 (−35, +38) / −5.9 (−29, +31)** | +20.0 / +14.5 |
| ahead 0.30 s | +7.0 / +5.7 | +11.4 / +10.3 | −4.0 / −5.6 | +24.7 / +17.4 |
| **ahead 0.40 s** | **+8.8 (−9.2, +25.7) / +6.4 (−6.7, +22.9)** | +13.8 / +12.0 | **−4.7 (−41, +46) / −7.1 (−34, +40)** | +24.0 / +21.2 |

- **The loop run forward reads the roll high, more so the longer it looks** (+5° at 0.25 s, +9° late in the steer), and its
  spread grows to q90 +21°. The model holds the lean asked and runs to the steady turn of that lean; the board in the game
  lags it. The moment is unbiased over the steer but reads high late in it.

**(2) The key's selectivity** (rides up at tS 2.0, s1 w9 apart; a fall after the release is a balance fall in tS
2.0–3.5; H: 17 falls, 31 lasting, the edge cell 19 rides of which 16 fall; M: 14, 36, 11 of 11). Falls caught / lasting
rides flagged, the first tS (median), and the edge cell's rides flagged by tS 1.75:

| key | H | M |
| --- | --- | --- |
| now, 22° / 65 N·m (3.8e's) | 17 / 6, 1.72; 10 of 19 by 1.75 | 10 / 6, 1.93; 0 of 11 |
| now, 27° / 60 | 11 / 4, 1.87; 2 of 19 | 5 / 1, 1.98; 0 of 11 |
| **ahead 0.25 s, 27° / 60** (the registered levels, §3.2) | **17 / 17, 1.50; 19 of 19** | **13 / 21, 1.58; 11 of 11** |
| ahead 0.40 s, 30° / 60 (§3.2) | 17 / 15, 1.35; 19 of 19 | 13 / 21, 1.52; 11 of 11 |
| ahead 0.25 s, 22° / 65 (unbiased levels not used) | 17 / 17, 1.44 | 13 / 21, 1.53 |
| §0.1's rate look-ahead 0.25 s, 27° / 60 | 17 / 15, 1.60; 14 of 19 | 13 / 17, 1.78; 5 of 11 |

- **The key ahead is early and catches every fall** (H 17 of 17, M 13 of 14) and every edge-cell ride by tS 1.75, about
  0.35–0.4 s before 3.8e's key.
- **It is not selective:** it also flags 17 of H's 31 lasting rides and 21 of M's 36, more than the rate look-ahead
  (15, 17) and far more than 3.8e's key now (6, 6). Over the grid (`r1-*.out`), levels high enough to spare the lasting
  rides at 0.25 s (35° / 110 N·m: H 13 falls, 9 lasting) also lose falls and come later. **The forward loop, holding the
  lean asked, sends most deep turns to the edge**, because the steady turn of the lean asked is past it; what separates
  the rides that fall is how fast the board gets there, and that the loop does not see.
- **So the arms will cut most deep turns** at about tS 1.5–1.6. The cut eases the lean sent toward the body's own lean,
  so it should cost turn on the rides that would have lasted. This is the first trap's risk, registered here.

## 1. The design

**The switch: `?rollEdge=ahead`** (a new value of 3.8e's switch; off by default, pinned off online in `main.ts` with
the rest of `rollEdge`; `AttachedRider.edgeLean`).

- **It is 3.8e's `keep` with one change: the key.** 3.8e read the board's roll and the rider's moment toward the steer
  from the balance's prediction of now (`predicted`, filled on its previous tick). `ahead` reads them from the balance's
  own loop run forward from that same `predicted` by the horizon τ (`PredictiveController.ahead`):
  - **the model and the gains** the previous tick used (Φ, Γ, K of its blended design, kept by `keepDesign`), and its
    clamps (the ankle's range, the twist's grip);
  - **the first tick** with the command that tick sent (it is already on its way), with the bias b̂ that tick used;
  - **each tick after** with the balance's own law: the reference the steady turn for the lean and twist asked now, held
    ('tan' space, as `tick`'s default path), u = ref.u − b̂ − K (x − ref.x) within the clamps, x ← Φ x + Γ (u + b̂);
  - **the lean asked is the lean before the edge's cut** (the stick's, or `leanMetres`' sent). So the key answers "where
    will the board be in τ if nothing cuts the lean": it does not switch itself off as its own cut takes hold, and so it
    does not chatter.
  - **Rule 2:** nothing but the balance's own model, its own estimate and its own law. No other source, no oracle.
- **The body's own lean** that the cut eases the lean sent toward is still `predicted`'s (now), as 3.8e's.
- **When and what** are `keep`'s: a deep stance asked, the stick past its deadband, both the key's roll and moment at or
  past the levels (let go a band below: 2°, 5 N·m); the cut grows toward the lean less the body's own lean at the lean's
  pace (1.4 rad/s); never negative, never more than the lean; after the release the lean sent never rises. Tall is
  untouched.
- **The horizon τ** is EDGE_AHEAD_TAU; the probe-only knob `edgeAhead` (s) sets another. **At τ = 0 the key is
  `predicted` itself: `ahead` is `keep` row for row** (the unit test, frame for frame and probe for probe; and the bench
  control in §3).
- **The read-out** (the probe-only knob `edgeReadout=1`): the same forward run with the lean asked before any edge, logged
  at 0.10, 0.15, 0.20, 0.25, 0.30 and 0.40 s while the stick is held (`aheadProbe`; the probe's `aR*`, `aM*`), with the
  edge on or off. It reads only (the unit test: frame for frame; the bench controls in §0.3).
- **No motor, gain, weight, sense, bound or default changes.** The controller's `tick` gains one guarded copy (off by
  default).

### 1.1 What this does differently from the prior attempts

- **3.7a** chose an open-loop plan at the stick from the face ahead ("still not chosen"): a pick made once, among fixed
  plans, with no correction during the turn.
- **3.7b and 3.7c** added a learned reflex on the body's commands ("not with this reflex"): a correction searched in the
  game's physics, acting on the commands, which rescued early falls and slowed the good rides.
- **3.8e §0.1's rate look-ahead** extrapolated the predicted roll on its own rate: it caught every fall and 23–28 of M's 36
  lasting rides.
- **This round** changes neither the commands nor the plan. It keeps 3.8e's action on the lean asked (rule 10) and
  replaces only the key: the balance's own closed loop (its model, its gains, its law and its clamps) run forward from
  its own estimate. Where the rate look-ahead assumes the roll keeps its rate, the loop knows that the balance itself
  will act against it.

## 2. The horizon

- **τ = 0.25 s (15 ticks).** 3.8e's chain, by the coordinator's own measure (`roll-edge/README.md` §14.1): with H's lean
  the cut passes 5° at tS 1.75; the body's bank falls 2° behind 0.20 s later and the board's roll 0.24 s later. 0.24 s on
  the 1/60 s tick grid is 0.25 s.
- **The sensitivity value, τ = 0.40 s, registered before the read-out was run:** 0.25 s covers the board's answer but not
  the cut's own rise (the cut grows at 1.4 rad/s, so it needs about 0.15 s to reach 12°; 3.8e's H cut was −13° only 0.2 s
  after it first acted). 0.40 s = 0.25 + 0.15.

## 3. The levels

### 3.1 The rule (written at 02:43 UTC, before the read-out runs ended; pushed in `a8afd762`)

*When I wrote this rule I had read one partial thing: the accuracy reader run on ro-H's first 8 deep turns (seed 3, part
of the run), to test the reader. It showed the key ahead reading the roll high (about +4.5° at 0.25 s over tS 1.0–2.0). I
had read no selectivity (no labels existed) and no other run's rows.*

- **The key ahead aims at the same board state as 3.8e's key now, earlier.** 3.8e's levels are 22° of roll and 65 N·m of
  moment toward the steer, which 3.8e registered from the board's own rows (its key now is unbiased: +0.3° and −3 N·m).
- **So the levels at a horizon τ are 3.8e's plus the key's own median bias at τ** (the key less the rows at its own time,
  `explore/r1.py` (1)), over the deep turns' frames in tS 1.0–2.0 with the stick held, ro-H and ro-M pooled; each rounded
  to the nearest 1° and 5 N·m, and applied only where its size is at least 1° (roll) or 5 N·m (moment). Each horizon
  (0.25 s, 0.40 s) gets its own; at τ = 0 the levels are 3.8e's (the control).
- **The band** (2°, 5 N·m) is 3.8e's.
- **Selectivity is reported, not used to choose.** The rule does not tune the levels on the falls.

### 3.2 The levels the rule gives (`explore/r2.py`, `r2.out`)

| horizon | the key's median bias (roll; moment), tS 1.0–2.0, H and M pooled | the levels |
| --- | --- | --- |
| 0.25 s (A-H, A-M, A-braced) | +4.98° (6,932 frames); −5.14 N·m | **27°, 60 N·m** |
| 0.40 s (A-H-40) | +7.53° (6,366); −6.02 N·m | **30°, 60 N·m** |
| 0 (the controls) | — | 3.8e's 22°, 65 N·m |

The code carries them as `EDGE_AHEAD_LEVELS` (by the horizon's ticks: 15 and 24); any other knob horizon reads 3.8e's.

## 4. The arms (each on the base `&cueLater=on&plantFloor=6&flows=three&legTwist=braced`)

| arm | added | knobs | what it asks |
| --- | --- | --- | --- |
| **A-H** (the main arm) | `&leanMetres=height&rollEdge=ahead` | — | H's lean, the key ahead by 0.25 s |
| **A-M** | `&leanMetres=moment&rollEdge=ahead` | — | M's lean, the key ahead |
| **A-braced** | `&rollEdge=ahead` | — | the key ahead alone, on the braced legs |
| **A-H-40** (the sensitivity arm) | `&leanMetres=height&rollEdge=ahead` | `edgeAhead=0.4` | A-H at τ = 0.40 s |
| **A-H-0, A-M-0** (controls, never chosen) | as A-H, A-M | `edgeAhead=0` | must equal 3.8e's E-H-keep and E-M-keep row for row |
| **D-H** (conditional diagnostic, never served) | see §6 | | only if A-H moves no ride out of the edge cell |

**The runs.** The probe `ahead-probe.ts` (3.8e's `edge-probe.ts` with the read-out columns), bundled from the
registration's code. Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, `PERIODS=12`, the full stick ±1 from tS 1.0 for
1.0 s, held to tS 5.0; the deep scripts and the twin (`compress:left|right|straight`, `crouch:left|right|straight`,
`twin`). Rows to `<scratch>/38g/runs/<arm>/big_s<seed>.jsonl`.

**The long turn.** `TURN_FOR=2.0`, `HOLD=6` (the stick ±1 from tS 1.0 to 3.0): A-H and, if the processes allow, A-M;
against 3.8d's `braced-long` and `M-long` and 3.8e's `E-H-keep-long` and `E-M-long`. Inside the steer: fellAt ≤ 3.0.

**The full report** with the chosen arm's switches, and the switch-off full and quick reports, on the final code.

## 5. The lines, the readers and the chosen arm

- **Rule 9's four lines**, as 3.8e (`tools/arms.py` on the 36 Big Compress turns paired with today): 1. balance falls
  ≤ 9; 2. the paired H median by tS 2.5 against today ≥ 0; 3. no ride lasting today falls, read on the bench's Compress
  turns and, in the full report, on every ride; 4. no group of the full report with more balance falls than today.
- **Lines 3 and 4 twice:** against today, and against braced. The second counts only the losses beyond braced's own:
  - line 3 against braced: the rides lasting today that the arm loses and braced (3.8a's switch-on full report) keeps;
  - line 4 against braced: per group, the arm's balance falls less those on rides braced itself loses to a balance fall
    (lasting today), against today's count. 3.8f found braced's own losses real (`med:s1:w6:hisway`,
    `med:s2:w11:hisway`, `big:s3:w6:none:left`, with the reserve drops `med:s1:w10:hisway`, `med:s2:w2:hisway`).
- **Beside them:** per stance, the falls inside and after the steer; H against braced, against the same lean without the
  key (H, E-H-keep for A-H and A-H-40; M, E-M-keep for A-M) as the paired median **and the mean** over the rides up in all
  three, the fast rides by name; the gap to braced's tall; the H on the rides below the edge; when and how much the edge
  acted (`tools/edge.py`); the chain against E-H-keep (`tools/chain.py`); the release table (`lean-metres/review/p15d.py`,
  `p18d.py`, unchanged).
- **The first trap,** named for each arm: fewer falls by turning less. An arm is in it when its falls drop against the
  same lean without the key while its mean H on the rides up in all three drops by more than its median, or its fast rides
  turn no further than braced's.
- **The chosen arm** (fixed now, the brief's rule): among A-H, A-M, A-braced and A-H-40, the most of rule 9's lines 1–3 on
  the 1 s bench (line 3 on the Compress turns); then the fewest Compress balance falls after the release; then the larger
  Compress H against braced. The controls and the diagnostic are never chosen.

## 6. The conditional diagnostic (never served)

Only if A-H moves no ride out of the edge cell (roll ≥ 25° and M ≥ 70 N·m at tS 2.0) against E-H-keep: **D-H**, H's lean
with the cut of `keep` started by the clock at tS 1.75 (0.25 s before the bench's known release, on every deep turn,
whatever the key). It is the causal test of the cell, not a design: a real rider's release is not known. It is built only
if needed, as a probe-only knob, and registered in an addendum before its rows.

## 7. Predictions (before any arm's row)

*The key flags most deep turns at tS 1.5–1.6, so the cut reaches the lean sent by about 1.7 and the board by about 1.95: in
time, this time. I expect the edge cell to empty in part, the falls after the release to drop, and the turn to drop on
the rides that would have lasted.*

| arm | Compress: balance falls (in / after); H vs braced; H vs the same lean without the key | Crouch: falls; H vs braced | the edge cell at the release (rides; falls) |
| --- | --- | --- | --- |
| A-H | 5–11 (0–2 / rest); +2 to +8°; −7 to −1° vs E-H-keep | 7–13; +2 to +6° | 8–16 of about 20; falls in it 50–90 % |
| A-M | 5–9; −1 to +3°; −4 to 0° vs E-M-keep | 8–14; 0 to +3° | 3–10 (E-M-keep 11) |
| A-braced | 6–9; −2 to 0° | 4–7; −2 to 0° | 1–4 (braced 4) |
| A-H-40 | 4–11; 0 to +7°; −9 to −1° vs E-H-keep | 6–13; +1 to +6° | 6–15 |
| A-H-0, A-M-0 | equal to E-H-keep and E-M-keep row for row | | |
| A-H, long turn | 14–21 (5–11 inside); 0 to +5° vs braced-long; −5 to 0° vs E-H-keep-long | 14–20 | — |
| the chosen arm's full report | line 4 missed on Medium (braced's his way 2); line 3 on every ride missed (braced's three at least); 16–22 regressions | | |

**The first trap:** I expect A-M and A-braced to fall into it (fewer or equal falls by turning less), and A-H to be a
trade unless the edge cell's emptying is a cause (then fewer falls after the release at a turn still above braced's).

## Addendum 1, 2026-12-02 04:05 UTC: the controls, the chosen arm, and what runs next

**Read before this:** the 1 s bench of every arm and control (`out/<arm>-*.out`). Not read: the long turns (running since
03:57 UTC) or any full report (none started).

- **The controls hold.** A-H-0 equals 3.8e's E-H-keep, 67,763 of 67,763 f, o and w rows in order, the edge's own columns
  (`edOn`, `edR`, `edM`, `edC`, `pM`) and 3.8d's compared too; A-M-0 equals E-M-keep, 68,320 of 68,320; ro-braced
  equals 3.8a's braced, 106,189 of 106,189 (`out/samerows-AH0.out`, `-AM0.out`, `-robraced.out`).
- **The edge cell moved:** A-H leaves 2 of E-H-keep's 20 cell rides in the cell, so the conditional diagnostic D-H (§6)
  is not run.
- **The chosen arm by §5's rule:** A-H and A-M meet lines 1–3 on the bench (A-H Compress 7 balance falls, +3.19°
  against today, none lost; A-M 9, +0.61°, none lost); A-braced and A-H-40 miss line 2 (−1.03°, −0.64°). The fewest
  Compress balance falls after the release: **A-H** (7 against A-M's 9). So A-H gets the full report.
- **The long turns** of A-H and A-M run as registered (§4); nothing else changes.
