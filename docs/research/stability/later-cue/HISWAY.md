# 3.9y, the `hisway` checkpoint: a later take-off cue on the bench

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-14, about 19:50 UTC, on `claude/later-cue`. This is the early
checkpoint that registration amendment A.3 asks for. Pass 3 (`compress:straight` and `none:straight`) is still running and
is not read here. The registration ([REGISTRATION.md](REGISTRATION.md)) was pushed at 17:36 UTC (`d4bacdae`), with
amendment A in it from the first commit. P's amendment B2 was pushed at 18:30 UTC (`b972d72e`). The arms started at
18:30:24 UTC and pass 2 finished at 19:43 UTC.*

**The rides.** The Canyon, Big waves on `vb`, 3.9x's address and keys plus `CUEGATE=on`, seeds 1–20 and 8 s rides, on 290
waves. They run with the stick centred, Compress from 0.2 s, and the trim forward from the stand until 4.4 m/s. Speeds
are through the water. Times are seconds, and tS is the time after the stand.

**The arms.**
- **A0:** pop at the player's cue, 3.6 m/s, as today.
- **`cue4.0`, `cue4.4` and `cue5.0`:** pop when the shipped cue is lit and the speed is at least X.
- **`drop8`:** pop when the player's cue is lit and the nose is at least 8° down.

Tags: [M] measured, [C] computed from measured rows, [I] inferred.

## 1. The answer

**No arm passes on `hisway` [M].** Each one fails L2 and L3.
- **`cue4.0`** holds L1, halving the falls before 2 s from 22 to 11.
  - It loses 11 lasting stands, against a line of 4.
  - It adds a net 5 falls at 2–8 s.
  - The rides that last to 8 s drop from 13 to 6.
- **The higher gates cut the early falls further,** to 5 and 2. They lose 20 and 22 lasting stands.
- **`drop8` mostly pops on A0's own frame** (zero delay on 76 of 86 stands).
  - It turns 12 early falls into no stand.
  - It loses 11 lasting stands, 10 of them from the 4–5 m/s band.

**What the registered prediction missed [M]:** many later pops lose the board during the 1.2 s pop-up.
- **The tables count this as "no stand":** §C.3 counts a stand as no stand when `stand` is null.
- **Count:** of the lasting stands lost, `cue4.0` loses 7 of 11 this way, `cue4.4` 13 of 20 and `cue5.0` 16 of 22, and
  `drop8` 5 of 11. The rest never meet the gate, except one `cue4.4` stand (s8w1) that falls before 2 s.
- **The ones that never meet the gate are exactly the ones predicted:** 4 of 4, 6 of 6 and 6 of 6 (the same six on `drop8`).
- **Cause:** mostly `lost board`, 0.5–0.8 s after the pop.

## 2. The lines, each arm against A0 on the same 290 waves [M]

A0: 13 lasted to 8 s, 74 fell at 2–8 s, 22 fell before 2 s, and 181 had no stand. That is 3.9x again (R0).

| arm | L1: falls before 2 s (A0 22; the line is at most 11) | lasted to 8 s (A0 13) | L2: lasting stands lost (from 4–5 m/s; the line is at most 4) | L3: 2–8 s falls where both stood, net (strict) | trade-off: to no stand, from A0 lasting / from A0 falls before 2 s | pass |
| --- | --- | --- | --- | --- | --- | --- |
| `cue4.0` | **11**, holds | 6 | **11** (3), fails | +5 (5) on 85, fails | 11 / 13 | no |
| `cue4.4` | **5**, holds | 6 | **20** (11), fails | +4 (5) on 72, fails | 19 / 18 | no |
| `cue5.0` | **2**, holds | 2 | **22** (15), fails | +8 (8) on 68, fails | 22 / 19 | no |
| `drop8` | **10**, holds | 8 | **11** (10), fails | +1 (1) on 86, fails | 11 / 12 | no |

**The 4 × 4 transition tables** (rows A0, columns the arm; the order is lasted to 8 s / fell 2–8 s / fell before 2 s / no
stand). Every one of them sums to 290.
- **`cue4.0`:** [6, 5, 0, 2] / [0, 65, 0, 9] / [0, 0, 9, 13] / [0, 9, 2, 170].
- **`cue4.4`:** [6, 4, 0, 3] / [0, 57, 1, 16] / [0, 1, 3, 18] / [0, 9, 1, 171].
- **`cue5.0`:** [2, 7, 0, 4] / [0, 56, 0, 18] / [0, 1, 2, 19] / [0, 10, 0, 171].
- **`drop8`:** [8, 1, 0, 4] / [0, 67, 0, 7] / [0, 0, 10, 12] / [0, 1, 0, 180].

**No fall before 2 s becomes a lasting stand in any arm [M].** The A0 falls before 2 s only stay falls, become no stand,
or (on one wave, s2w11, at 4.4 and 5.0) fall at 5.2–5.5 s: postponed. Every lasting stand an arm loses was named per arm
in [out/hisway-tables.md](out/hisway-tables.md).

**L3's new 2–8 s falls, marked.** A new fall here is the arm falling at 2–8 s where A0 lasted to 8 s; A.2 marks these as
regressions.
- **`cue4.0`:** s3w7 (at 2.07 s), s7w1 (8.0 s), s10w15 (7.3 s), s13w3 (7.97 s), s15w8 (7.85 s). All lasted to 8 s in A0:
  regressions.
- **`cue4.4`:**
  - s2w16, s3w9, s10w15 and s15w8: regressions;
  - s2w11: fell before 2 s in A0, so postponed.
- **`cue5.0`:**
  - s2w16, s3w6, s3w9, s7w1, s10w15, s15w8 and s18w5: regressions;
  - s2w11: postponed.
- **`drop8`:** s3w6, a regression.

**Explaining the regressions [C].** A later stand moves the arm's 8 s window later in the wave.
- **Most new falls come after A0's ride was no longer observed** (A0's stand + 8 s): 3 of 5 on `cue4.0`, 2 of 4 on
  `cue4.4`, 7 of 7 on `cue5.0` and 1 of 1 on `drop8`. So the wave could have taken A0 off there too; the bench cannot say.
- **The others fall inside A0's window, while A0 still rides:** s3w7 and s10w15 on `cue4.0`, and s10w15 and s15w8 on
  `cue4.4`. These are true regressions [M]. I did not read why.

## 3. Agility, paired with A0 [M]

| arm | delay against A0's stand, median [range] (n) | speed at tS 2.0, A0 / arm, medians (n) | arm less A0 at tS 2.0, median [range] | at the stand: speed, face fraction, metres ahead of the crest (medians) |
| --- | --- | --- | --- | --- |
| `cue4.0` | 0.30 s [0.00, 7.82] (85) | 10.82 / 10.69 (76) | −0.17 [−3.71, +1.45] | 6.45, 0.74, 3.38 |
| `cue4.4` | 0.57 s [0.00, 2.45] (72) | 10.78 / 10.37 (67) | −0.49 [−1.91, +2.51] | 7.27, 0.61, 4.19 |
| `cue5.0` | 0.98 s [0.00, 3.37] (68) | 10.87 / 9.84 (65) | −1.05 [−3.24, +2.09] | 8.80, 0.47, 5.14 |
| `drop8` | 0.00 s [0.00, 3.30] (86) | 10.87 / 10.78 (76) | 0.00 [−1.88, +1.83] | 6.16, 0.81, 3.35 |

A0 stands at a median 5.06 m/s (109 stands). [I] A later gate stands faster, lower on the face and further ahead of the
crest. But it is slower at +2 s, because the stand comes later on a wave that keeps moving away.

## 4. The predictions (registration §D) against the measured [M against C]

| arm | falls before 2 s, predicted / measured | lasting stands lost, predicted / measured | from 4–5 m/s, predicted / measured | median delay, predicted / measured |
| --- | --- | --- | --- | --- |
| `cue4.0` | 11.4 / 11 | 4 / 11 | 3 / 3 | 0.28 / 0.30 s |
| `cue4.4` | 9.5 / 5 | 6 / 20 | 5 / 11 | 0.56 / 0.57 s |
| `cue5.0` | 6.0 / 2 | 6 / 22 | 5 / 15 | 1.05 / 0.98 s |

- **What the prediction got right:** the delays, and `cue4.0`'s falls. Every stand it predicted lost is lost: 4 of 4, 6
  of 6 and 6 of 6.
- **What it missed:** the losses in the pop-up, because the twin cannot show them.

**`drop8`'s note** (written after P was fixed, not registered) said the arm would pop at A0's frame on most falls. It
does: the delay is 0 on 76 of 86 stands, and 10 of the 22 falls stay falls.

## 5. The losses in the pop-up [M]

| arm | no stand | gate never opened | popped, no stand (causes) |
| --- | --- | --- | --- |
| A0 | 181 | 160 | 21 (lost board 20, balance 1) |
| `cue4.0` | 194 | 178 | 16 (lost board 14, balance 2) |
| `cue4.4` | 208 | 182 | 26 (lost board 20, balance 5, impact 1) |
| `cue5.0` | 212 | 187 | 25 (lost board 21, balance 3, impact 1) |
| `drop8` | 203 | 180 | 23 (lost board 20, balance 1, impact 2) |

- **A0 loses the board in the pop-up too,** on 21 waves where it never stands.
- **The arms do it on waves where A0 stood:** 8 waves (`cue4.0`), 18 (`cue4.4`), 21 (`cue5.0`) and 5 (`drop8`). They
  pop 0.15–8 s after A0 and come off 0.4–1.2 s after the pop.
- **The pop frame does not separate these from the pops that stood:** the nose is down a median 13.2° against 10.7°
  (`cue4.0`), 2.28 against 2.54 m ahead of the crest, and face fraction 0.86 against 0.83. It does not separate them at
  4.4 or 5.0 either.
- [I] Waiting for speed seems to bring the pop nearer to whatever unseats a prone pop-up (the crest, or whitewater at
  the foot). I did not read it.

## 6. The 3.9x classes per arm, the twin test at the arm's own stand (3.6 m/s) [M]

| arm | falls before 2 s: W / B / D / X | stands that lasted 2 s: W / B / D / X |
| --- | --- | --- |
| A0 | 16 / 0 / 1 / 5 (3.9x's reading, reproduced) | 4 / 80 / 0 / 3 |
| `cue4.0` | 8 / 0 / 1 / 2 | 1 / 78 / 0 / 6 |
| `cue4.4` | 3 / 1 / 0 / 1 | 0 / 71 / 0 / 6 |
| `cue5.0` | 1 / 0 / 0 / 1 | 0 / 68 / 0 / 8 |
| `drop8` | 7 / 0 / 1 / 2 | 1 / 72 / 0 / 4 |

**"Feet under water" at the stand:** A0 6, and each arm 1.

## 7. P and its two halves [M]

- **Fit half, seeds 1–10:** P = 8°. 41 of the 44 lasting waves reach it (0.932) ([out/p-fit.txt](out/p-fit.txt)).
- **Test half, seeds 11–20:** the same rule gives P = 5°. 8° is reached on 33 of 43 waves (0.77), against the rule's 0.90
  ([out/p-test.txt](out/p-test.txt)).

So P does not hold out of sample.

## 8. Controls [M]

| control | result |
| --- | --- |
| **R0** (seeds 1–5, `hisway` and the twin, against 3.9x) | **PASS.** 18,199, 34,239, 29,121, 20,577 and 18,275 rows are byte-identical. `built` and `weights` are identical. `control` differs only in `scripts` and `spinUp`, and `done` only in `seconds`. Also identical on seeds 6–20, and the twin pass's twin rows are identical on seeds 1–10 ([out/r0-hisway.txt](out/r0-hisway.txt), [out/r0-twin.txt](out/r0-twin.txt)) |
| **R1** (`tools/r1.py`, from the raw summaries and `f` rows) | **MATCH** on every table cell, falls before 2 s, 8 s count, lost stand (named), the 4–5 m/s count, and L3 net and strict ([out/r1-hisway.txt](out/r1-hisway.txt)) |
| **R2** (one twin per wave; every script's cue equals the twin's; the arms' `pr` rows before the pop equal the twin's) | **PASS.** 134,238 `pr` rows compared ([out/r23-hisway.txt](out/r23-hisway.txt)) |
| **R3** (no pop before the cue; the pop frame meets the gate) | **PASS** on 433 arm pops. Four earlier rows print as meeting the gate (s6w16, s7w2, s18w5, s19w3). Each prints vW exactly X after rounding to 3 places, with the gate opening one frame later, so the true value was just under X |

**A fix to my own tool before reading.** The first table run gave every class as X. I had matched the twin's trial-time
rows to the stand's sea time. With the stand's trial time, which is 3.9x's rule, A0 reproduces 3.9x's W 16, B 0, D 1, X 5.

**The stability quick run** (17:37–18:17 UTC): 0 regressions and 0 improvements against the braced baseline, exit 0.
Nothing in `src` changed.

## 9. Recommendation on `hisway`

- **[M] None of the four arms passes.** Do not build a later cue from these gates.
- **[C] The cue's speed buys fewer early falls at the cost of losing more stands than it saves.**
  - Every early fall that `cue4.0` removes becomes no stand, not a lasting stand: 13 of 13.
  - It also loses 11 lasting stands and halves the 8 s rides.
- **[I] The 3.9x finding stands.** The falls just after the stand are waves already leaving the board, and no pop time
  turns them into stands. A later cue only chooses between a short ride and none.
- **[I] If the work goes on, the next question is not a gate.** It is the pop-up itself: why later pops lose the board,
  on A0's own waves too (21). This would be 3.9x's candidate 2, the pop-up's length. That needs Vicente's word on
  scope.

## 10. Not checked

- Pass 3 (the other two drives).
- Why the four in-window regressions fall.
- What unseats the rider in the pop-up: the pop-up's rows (`PUSH_TIME`, the landing) are not on this bench.
- Whether the speeding-up control would have done better as an arm (a prediction only).
- The edits How the Surfer Moves will need: for the final README.
