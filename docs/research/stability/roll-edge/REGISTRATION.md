# 3.8e registration: the board stopped before the edge while the stick is held

*Builder: Claude Opus 5.5, high effort. Written 2026-12-01, 23:35–23:55 UTC, after the code was built and its unit tests
passed, and **before any bench row of any arm was read**. Committed before the first arm's run starts.*

## 0. What was read before this was written

- **3.8d's rows only** (`<scratch>/38d/runs/M`, `H`, and 3.8a's `fix-braced`), with my explorers in
  `<scratch>/38e/explore/` (`e2.py`, `e3.py`, `e4.py`). The deep turns (Compress and Crouch, left and right), Big seeds
  1–3, the 1 s stick, rides up at tS 2.0, s1 w9 apart. "Falls" is a balance fall after tS 2.0 and before 3.5 (the
  coordinator's `review/p15d.py` rule).
- **This round's two controls** (`ctl-M`: `&legTwist=braced&leanMetres=moment`; `ctl-braced`: `&legTwist=braced`), the
  switch off. They are 3.8d's M and 3.8a's braced rides again with the new probe's columns, and are not arms. §0.3 reads
  the balance's own estimate on them.
- **No row of E-M, E-H, E-braced, E-M-low or the tall check.**

### 0.1 The release state against the steer's timing (3.8d's rows)

- **The lean sent has stopped rising long before the board nears the edge.** It reaches 95 % of its top by tS 1.58
  (braced), 1.65 (M) and 1.55 (H), medians (q10–q90 1.40–1.95). The board's roll as the balance predicts it (`pRoll`)
  crosses 22° with the moment past 60 N·m at tS 1.92–1.97 (medians) on the 1 s bench (M, braced), and at 1.80 with H.
  **So holding the lean sent where it is at the edge would change almost nothing** on most rides: the design eases it
  back toward the body's own lean instead (the brief's second form), and the hold is not built.
- **The balance's predicted roll tracks the board's.** `pRoll − roll` at tS 1.5–2.0: median +0.3° (M), +0.4° (braced),
  q10–q90 −2.5 to +2.8°.
- **The crossing as a key** (`e3.py`; rides that ever reach `pRoll ≥ R` with the moment ≥ Mlev in tS 1.0–2.0, the moment
  here a proxy 800 N·m/rad × (pBank − pRoll − aRest), before the probe could print the balance's own; falls caught /
  lasting rides caught):

| arm (falls / rides) | R 20°, M 60 | R 22°, M 65 | R 25°, M 65 |
| --- | --- | --- | --- |
| braced (6 / 52) | 5 / 9 | 4 / 4 | 3 / 3 |
| M (14 / 50) | 14 / 17 | 12 / 10 | 10 / 3 |
| H (17 / 48) | 17 / 14 | 17 / 8 | 16 / 5 |

  The moment's gate removes lasting rides the roll alone would catch (M at 20°: 22 → 17; at 22°: 14 → 10) and no
  falling ride. A look-ahead on the roll's rate (0.1–0.2 s) catches every fall 0.1–0.3 s sooner but 23–28 of M's 36
  lasting rides too: not used.

### 0.2 The levels

- **`rollEdge=on`: 22° and 65 N·m.** It sits inside the coordinator's reading (20–25°, 65–70 N·m) and catches 12 of M's
  14 falls after the release while touching 10 of its 36 lasting rides.
- **`rollEdge=low` (the margin arm), one step lower: 20° and 60 N·m** (a step is 2° and 5 N·m). It catches all 14 of M's
  falls and touches 17 lasting rides.
- **The edge lets go** once the roll is 2° below its level or the moment 5 N·m below (the band), so it does not chatter
  on the level.

### 0.3 The balance's own moment on the controls (filled in before any arm's row)

*See addendum 0 at the end: written after `ctl-M` and `ctl-braced` were read and before any arm's run started.*

## 1. The design and where it enters

**The switch `?rollEdge=on|low|tall`** (off by default, pinned off online in `main.ts`; `AttachedRider.edgeLean`).

- **Where.** In `AttachedRider.predictiveBank`, on the balance's own tick, after `metresLean` (3.8d's `leanMetres`) and
  before `PredictiveController.tick`: it changes only the lean handed to the balance, so it is a reference change under
  rule 10, with `leanMetres` or without it.
- **The key, and what it reads (rule 2).** The balance's own prediction of now (`predictor.predicted`, filled on its
  previous tick, the model's signs):
  - the board's roll toward the steer, −side × φ̂ (x₀);
  - the rider's moment on the board toward the steer, the model's ankle torque −side × [k (θ̂ − φ̂ − δ̂) + c (θ̂̇ − φ̂̇)]
    (x₂, x₀, x₈, x₃, x₁; k = 800 N·m/rad and c = 80 N·m·s/rad, the body's own ankle, `HUMAN_ANKLE_STIFFNESS`,
    `HUMAN_ANKLE_DAMPING`), the torque `rollModel.ts` books as the ankle's;
  - the body's own lean toward the steer, −side × θ̂ (x₂).

  Nothing is sensed that the balance did not already estimate; no sense, gain, weight, bound or motor changes.
- **When.** The edge is on while a deep stance is asked (Compress or the crouch: `crouchAsked + compressAsked > 0`; with
  `tall`, any stance), the stick is past its deadband, and both the roll and the moment are at or past the level. Once
  on, it stays on until either is a band below.
- **What.** The lean sent is the lean `lean` (the stick's, or `leanMetres`' sent) less a cut toward the steer. While the
  edge is on, the cut moves toward the lean less the body's own lean (so the lean sent eases toward the body's), at the
  lean's own pace (1.4 rad/s, `leanPace`) per tick; otherwise it moves back toward 0 at the same pace. The cut is never
  negative and never more than the lean, so the lean sent is never more than `lean` and never on the other side. After
  the release the edge is off and the cut eases out while the stick's lean comes down: the lean sent follows the stick
  down and is at most M's.
- **Bit for bit.** With a cut of 0 the lean is returned itself. Tall with `on` or `low` never cuts. Off, nothing runs.

## 2. The arms (each its own address on the base `&cueLater=on&plantFloor=6&flows=three&legTwist=braced`)

| arm | added | what it asks |
| --- | --- | --- |
| **E-M** (the main arm) | `&leanMetres=moment&rollEdge=on` | M's extra lean, the edge at 22° / 65 N·m |
| **E-H** (the agility arm) | `&leanMetres=height&rollEdge=on` | H's lean, the same edge |
| **E-braced** | `&rollEdge=on` | the edge alone on braced |
| **E-M-low** (the margin arm) | `&leanMetres=moment&rollEdge=low` | M, the edge at 20° / 60 N·m |
| **E-tall** (a check, never chosen) | `&leanMetres=moment&rollEdge=tall` | the edge in tall too; tall's rides only |

**The runs.** The probe `edge-probe.ts` (3.8d's `metres-probe.ts` with `rollEdge` in `RIDER_KEYS` and the edge's `o`
columns), bundled from this registration's commit. Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, `PERIODS=12`, the full
stick ±1 from tS 1.0 for 1.0 s, hold to tS 5.0. The four arms ride the deep scripts and the twin
(`compress:left|right|straight`, `crouch:left|right|straight`, `twin`); E-tall rides `none:left,none:right`. Rows to
`<scratch>/38e/runs/<arm>/big_s<seed>.jsonl`.

**The references.** Braced: 3.8a's `fix-braced`. M and H: 3.8d's runs. Today: 3.6z's switch-on rows (`today36z`). The
controls: `ctl-braced` must equal `fix-braced` row for row and `ctl-M` must equal 3.8d's M, the new columns left out
(`tools/samerows.py`). The arms' tall is braced's by construction (the unit test; and E-tall's run, if it shows tall
changes with `tall`, shows the other arms' cannot).

**The long turn.** `TURN_FOR=2.0`, `HOLD=6`, the chosen arm (deep scripts), against 3.8d's `braced-long` and `M-long`.
Falls inside the steer: fellAt ≤ 3.0; after: later. H by tS 3.0.

**The full report** with the chosen arm's switches, and the switch-off full report, before the hand-back; the quick
report with the switch off.

## 3. The lines, the readers and the chosen arm

- **Rule 9's four lines**, on the 36 Big Compress turns paired with today (`tools/arms.py`): 1. balance falls ≤ 9;
  2. the paired H median by tS 2.5 against today ≥ 0; 3. no ride lasting today falls, read on the bench's Compress turns
  and, in the full report, on every ride (braced's own three listed apart: `big:s3:w6:none:left`, `med:s1:w6:hisway`,
  `med:s2:w11:hisway`); 4. no group of the full report with more balance falls than today.
- **Beside them:** Compress's and Crouch's H against braced and against M, and the gap to braced's tall, on all the rides
  and on the rides that end the steer below the edge (the board's roll at tS 2.0 below 25°, the rows' own roll); the
  falls inside and after the steer; the straight rides; the slow end (Big s3 w3); the release table for every arm, with
  the coordinator's `review/p15d.py` and `p18d.py` unchanged (the rows' roll and M = −side × qRid at tS 2.0); and how
  often and how long the edge acted (`edOn`, `edC`).
- **The chosen arm**, fixed now: among E-M, E-H, E-braced and E-M-low, the most of rule 9's lines 1–3 on the bench (line
  3 on the Compress turns); ties broken by the fewest Compress balance falls after the release, then by the larger
  Compress H against braced. E-tall is never chosen.
- **The traps.** Fewer falls by turning less does not pass: the Compress H on the rides below the edge is checked against
  M's +3.0° (3.8d review §16.3). More turn with more falls is a trade and is reported as one.

## 4. Predictions (before any arm's row)

*The edge acts late on the 1 s bench: in M the board reaches 22° with the moment past 65 N·m at about tS 1.94, 0.06 s
before the release, so the cut can reach only about 5° by then. I expect a small effect on the 1 s bench, a larger one
with H (the edge reached at about 1.80) and on the long turn (the edge holds from about 1.9 to 3.0).*

| arm | Compress: balance falls (in / after); H vs braced; H vs M | Crouch: falls; H vs braced | the release table: rides in the edge cell (roll ≥ 25°, M ≥ 70 N·m) |
| --- | --- | --- | --- |
| E-M | 8–10 (0 / rest); +2.0 to +3.7°; −1.5 to 0° | 10–14; +2 to +3.5° | 7–11 (M 11) |
| E-M-low | 7–10 (0 / rest); +1.5 to +3.5°; −2 to 0° | 9–13; +1.5 to +3° | 5–10 |
| E-H | 9–13 (0–2 / rest); +6 to +10°; — | 10–14; +4 to +6.5° | 12–18 (H 19) |
| E-braced | 7–9; −1 to 0°; — | 5–7; −1 to 0° | 2–4 (braced 4) |
| E-tall (tall only) | tall's rows differ from braced's; tall falls within ±3 of braced's 13 | — | — |
| long turn, the chosen arm | Compress 14–22 (5–10 inside the steer, against M-long's 12); H by 3.0 vs braced-long −2 to +5° | 14–22 | — |
| controls | `ctl-braced` = `fix-braced`, `ctl-M` = 3.8d's M, row for row (new columns out) | | |

**Which way I expect it to go:** the edge cuts the deep stances' late falls only where it has time to act. On the 1 s
bench that is mostly H's turns; with M I expect at most one or two fewer falls and a little less turn on the rides that
reach the edge. On the long turn the falls inside the steer should go down. I do not expect any arm to pass all four
lines: braced's own two Medium his-way rides cost line 4 (and line 3 on every ride) in every braced arm.

## Addendum 0, 2026-12-01 23:50 UTC (before any arm's run started): the balance's own moment, read on `ctl-M`

**Read:** `ctl-M` (this probe, `&legTwist=braced&leanMetres=moment`, the switch off): **68,129 of 68,129** f, o and w rows
equal to 3.8d's M in order (the new columns left out), and its labels identical. Its new column `pM` is the balance's own
predicted moment (the model's ankle torque, spring and damper, from `predicted`), the quantity the edge reads.
(`explore/e5.py`, `explore/e5-ctlM.out`.)

- **`pM` against the rows' M = −side × qRid**, deep turns, tS 1.5–2.0: median −3.2 N·m, q10–q90 −22 to +23 N·m (1,730
  frames, 72 rides); at tS 2.0 the medians are 61.5 and 63.8 N·m. It is noisier than the proxy of §0.1 frame by frame,
  but not biased.
- **The crossing grid with `pM`** (M's 14 falls after the release; falls caught / lasting rides caught; the first
  crossing's median tS):

| | M ≥ 60 | M ≥ 65 | M ≥ 70 |
| --- | --- | --- | --- |
| roll ≥ 20° | 13 / 12, 1.88 | 13 / 11, 1.89 | 13 / 10, 1.90 |
| roll ≥ 22° | 12 / 9, 1.90 | 12 / 7, 1.93 | 12 / 6, 1.93 |
| roll ≥ 25° | 10 / 1, 1.95 | 10 / 1, 1.95 | 10 / 1, 1.95 |

- **The levels stand as registered** (`on` 22° / 65 N·m: 12 of 14 falls, 7 lasting rides; `low` 20° / 60 N·m: 13 of 14,
  12 lasting). Nothing in the code changes.
- `ctl-braced` was still running when this was written; it is reported with the controls.

## Addendum 1, 2026-12-02 00:10 UTC: `keep`, after E-M and E-H were read

**Read before this:** E-M's and E-H's bench rows (`out/E-M-*.out`, `out/E-H-*.out`, the chain `tools/chain.py`). Not read:
E-braced, E-M-low, E-tall, any long turn or full report.

**What they showed.**
- **The edge acts, but its effect on the board comes about 0.25 s after the cut.** On the rides it acted on, paired with
  the same rides without it, the cut reaches −5° (E-M) and −17° (E-H) at tS 2.0; the body's bank and the board's roll
  are unchanged until tS 1.95–2.05 and then fall behind (E-H: roll −0.8° at 2.0, −3.3° at 2.1, −14° at 2.3).
- **After the release, my implementation lets the lean sent rise again** where the plain lean is still high. With H's
  lean (held at the speed's cap) the lean sent goes from 49.7° at tS 2.0 to 58.1° at 2.1 (H itself: 67.8 → 67.1) while
  the body is at 42–44°: the cut eases out at the lean's pace faster than H's own lean comes down, so the balance is
  again asked to lean the body in after the release. This is not what the brief asked ("after the release, the lean
  asked follows the stick down") and not what §1 meant by "follows the stick down".

**The fix, `rollEdge=keep`** (built after that read, before any of its rows; `AttachedRider.edgeLean`): `on`'s levels and
`on` bit for bit while the stick is held; once the stick is let go, the cut comes out no faster than the lean itself comes
down, so the lean sent never rises after the release and follows the stick down from where the edge left it. It is not
3.8d's `-stick` or `-body` (they change the return of the lean asked; this only stops the edge's own cut from unwinding
upward). The unit test checks both (`rollEdge.test.ts`, 7 of 7).

**Runs:** E-M-keep (`&leanMetres=moment&rollEdge=keep`) and E-H-keep (`&leanMetres=height&rollEdge=keep`), the same bench,
the probe bundled from this addendum's commit (`bin/probe2.mjs`). Check: their rows to tS 2.0 equal E-M's and E-H's.

**The chosen arm's rule (§3) now reads over E-M, E-H, E-braced, E-M-low, E-M-keep and E-H-keep**, unchanged otherwise.

**Predictions:**

| run | Compress: balance falls (in / after); H vs braced | Crouch: falls; H vs braced |
| --- | --- | --- |
| E-M-keep | 8–10 (0 / rest); within 0.5° of E-M's | within 1 of E-M's; within 0.5° |
| E-H-keep | 8–11 (0 / rest), after-release 0–3 fewer than E-H's; +7 to +9.5° | 10–14; +5 to +7° |

## Addendum 2, 2026-12-02 00:55 UTC: the chosen arm, and what runs next

**Read before this:** the 1 s bench of every arm (E-M, E-H, E-braced, E-M-low, E-M-keep, E-H-keep; `out/<arm>-*.out`) and
the tall check (E-tall). Not read: any long turn or full report of this round (the switch-off full report is running).

**The chosen arm by §3's rule:** E-M, E-M-low and E-M-keep each meet rule 9's lines 1–3 on the bench (Compress 9 balance
falls, all after the release; +1.72° against today; no Compress turn lasting today lost); E-H and E-H-keep meet lines 2
and 3 (11 falls); E-braced meets lines 1 and 3 (−0.78°). The fewest Compress falls after the release ties at 9; the larger
Compress H against braced is **E-M** (+3.73°, against E-M-keep +3.72° and E-M-low +2.65°). So E-M rides the long turn and
the full report, as registered. E-M meets line 1 by one ride against M (`big:s1:w6:compress:left` lasts); it is reported
as that, not as a measured gain.

**Added, not chosen by the rule:** E-H-keep (the agility arm with the release fixed: Compress +8.95° against braced, 11
falls; Crouch 12 against E-H's 14) rides the long turn too if the processes allow, so the agility arm has its long turn.

**Predictions** (the long turn: the full stick for 2.0 s, held to tS 6.0; inside the steer fellAt ≤ 3.0):

| run | Compress: balance falls (in / after); H by 3.0 vs braced-long; vs M-long | Crouch: falls (in / after) |
| --- | --- | --- |
| E-M, long | 14–20 (6–11 / rest), against M-long's 20 (12 / 8); +2 to +6° vs braced-long, −3 to 0° vs M-long | 14–20 (8–12 inside), M-long 20 (13 / 7) |
| E-H-keep, long | 14–22 (5–11 / rest); +4 to +10° vs braced-long | 14–22 |
| E-M, full report | line 4 missed on Medium as braced (his way 2); Big Compress 8–10, Crouch 12–16; regressions braced's 16 plus 2–4 Crouch | |
