# 3.8w registration: the swing back after a faster turn, logic or physics

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 15:54 UTC, before any row's ledger was read for this
question. Brief: `BRIEF.md` (`ad783c36`). Up to this point I have read: the READMEs of 3.8v (with §16), 3.8u, 3.8o, 3.8d and
3.6p, the board-fit README's signs, the probe's source (`../entry-pace/entry-probe.ts`), `src/physics/bankLedger.ts`'s header,
and `AttachedRider`'s ankle and lean code. From the saved rows I have read only file names and the field names of one row of each
kind. No value of any ledger.*

## 1. The rows

| set | arm vs base | legs | where (`<scratch>` = this session's scratchpad) |
| --- | --- | --- | --- |
| U-m8 | U3 vs A0 | braced | `38v/ref/m8/{A0,U3}` (= `38u/runs/m8`), Medium seeds 1–3, `hisway:left\|right` |
| V-m8 | Pd vs Ad | dry | `38v/runs/m8/Pd`, `38v/ref/m8/Ad` |
| U-b1 | U3 vs A0 | braced | `38v/ref/b1/{A0,U3}`, Big seeds 1–3, `compress:left\|right` |
| V-b1 | Pd vs Ad | dry | `38v/runs/b1/Pd`, `38v/ref/b1/Ad` |
| H-b1 | P vs A0 | braced | `38v/runs/h/b1/{A0,P}`, Big seeds 4–5, `compress:left\|right` |
| checks | 3.8d M vs braced38a; 3.8m A1 vs A0; 3.6u B vs off | as theirs | `38d/runs/{M,braced38a}`, `38m/runs/b1/{A1,A0}`, 3.6u's own scratch if its rows remain |

Labels (fell, cause, fellAt) come from each folder's `rides.jsonl` (the report's cause rule; for H-b1, 3.8v's `label_py.py`
labels, which 3.8v checked against the probe's summaries).

## 2. The primary set: the faster entry's sooner falls after the release

**Selection** (u3read's own rule, extended to the b1 benches): a steered ride where the arm's fall is a balance fall that comes
0.25 s or more sooner than the base's fall (or the base lasts), **and** the arm's fall comes after REL (tS > 2.0). Both rides
must stand. On m8 this gives 3.8v §7's 7 (U3) and 4 (Pd) rides; I take whatever the rule gives on U-b1, V-b1 and H-b1.

**The comparison set** (the same arms, same windows): the steered Compress (b1) or his-way (m8) rides that are up at REL in
both arm and base and do not fall sooner, so that I can say whether a difference is specific to the falling rides.

## 3. Windows and the datum

- **REL** = tS 2.0, the first frame of the centred stick (TURN_AT 1.0 + TURN_FOR 1.0; checked on the `f` row's stick `st` on
  one ride per bench). Frames are ticks n = round(tS × 60).
- **W0** = [1.5, 2.0): the late steer. **W1** = [2.0, 2.5): the primary window. **W2** = [2.0, min(3.0, F − 0.25)).
  **WF** = [2.0, F − 0.25), where F is the arm's fall time. A pair's base is read over the same frames (cut at the arm's F).
- Time-resolved: means in 0.1 s bins from tS 1.5 to F.

## 4. Signs (toward the steer, + = the inside of the turn just made; sd = +1 for left, −1 for right)

- Yaw ledgers (`o`: yRails, yFins, yPress, yRider, yAm, yFr, yTot; `w`: yB, yP, yAm, yRad, yFr, yBed, yFin, yRail, yFro, ySuc,
  yGy, yRid, yTot), N·m, + = nose to the board's left: × sd.
- Board-alone roll ledgers (`o`: rRails, rFins, rPress, rRider, rBuoy, rTot; `w`: q*), N·m, + lifts the board's left rail:
  × (−sd). 3.8d's M = −sd × w.qRid, the same convention.
- The deck's roll acceleration by source (`r.dk`, rad/s², exact through the standing solve), + rolls the deck toward the
  board's left: × sd.
- `o.roll`, `o.rail`, `o.bank`, `o.ask`, `o.pM`, `f.yaw` (deg/s): × sd, as u3read.
- **Sign check before reading many** (printed in the output): on one U-b1 ride, (i) yTot against 0.449 kg·m² × the change of
  the board's world yaw rate; (ii) dkT against the change of the deck's roll rate (w.p); (iii) sd × roll and sd × f.yaw rising
  in the steer. If a check fails, the sign is corrected and the correction written in the README before any table.

## 5. The quantities

**The swing back.** The change from REL of the board's toward-steer yaw rate (f.yaw, deg/s) and of its rail and roll (deg), at
REL + 0.25, + 0.5, + 1.0 s and at F − 0.25; and the force line at tS 2.5 (u3read's).

**Roll attribution (exact).** The window means of the deck roll acceleration by source, in groups:
- WATER: weight, buoyancy, pressure, suction, friction, fins, rails, froth, addedMass, gyro, riderWater;
- PASSIVE (the rider's coupling, no command in it): gravity, carry, leg, yawCouple, and the ankle's passive part;
- COMMANDED (the rider's actuation): the ankle's commanded part, swing, twist, hand, pitch, drive, limbs.

The ankle split: τ = K(bank − roll − δ) + damping, K = 800 N·m/rad (`HUMAN_ANKLE_STIFFNESS`; `ankleLever` is off in every arm
here, checked on the `built` row). Commanded τ_c = −K δ with δ = `w.aRest`. Because the ledger is linear in each source, the
ankle's commanded deck share is dk.ankle × τ_c / τ with τ = `w.aT` on the same frame. Frames with |τ| < 1 N·m use the ride's
median dk.ankle / τ over the window. Swing is booked COMMANDED although its torque holds a passive spring; it is reported apart.

**Yaw attribution.** The board-alone yaw ledger (it does not pass through the solve). WATER-HULL (yP, yB, ySuc, yFr), FOILS
(yRail, yFin), OTHER (yAm, yRad, yBed, yFro, yGy), RIDER (yRid). The rider's commanded yaw part is the hips' active twist
torque (`w.twAct`, signed as it acts on the board; the sign is checked on one ride against the twist's reaction `jTw / sH`).
Since the board's own yaw inertia is small, the yaw ledger is near a balance; the water's total there is the moment on the
board-and-rider pair, and is reported as the yaw swing's driver.

**The commands.** o.ask, o.cap, o.want, o.rBank, o.aRaw, w.aRest (δ), o.uA, o.uT, o.tw (the hips' command), o.twAct, w.swT,
w.aT; and the body's bank, the board's roll and rail, o.pM, o.vS.

## 6. The decision rule (logic or physics), per pair, W1 primary, WF reported

Let ΔX be the arm's window mean of X minus the base's.
- **LOGIC** if either
  - roll: ΔCOMMANDED has the sign of Δ(dkT) and |ΔCOMMANDED| ≥ 0.5 |Δ(dkT)|; or
  - yaw: Δ(twist active) has the sign of the swing back (away from the steer) and |Δ(twist active)| ≥ 0.5 |Δ(yaw WATER total)|.
- **PHYSICS** if, in roll, ΔCOMMANDED is opposite in sign to Δ(dkT) or under 0.25 of it, **and** in yaw Δ(twist active) is
  opposite or under 0.25 of Δ(yaw WATER total), **and** the WATER group carries at least half of Δ(dkT) with its sign.
- **MIXED** otherwise (including the PASSIVE group carrying most of it: that is the coupling, and it is named as such).

**The round's answer:** the class held by at least 2/3 of the primary pairs in W1; otherwise MIXED, with the classes by set.
For the terms: the group's and the term's shares of Δ, their signs, and the 0.1 s bin where each term's difference first
exceeds 25 % of its window's largest difference, against F.

If the answer is LOGIC I name the function and line that set the command (as 3.8o did); if PHYSICS, the term and what the
advisor should be asked. If MIXED, both, with their shares.

**Also reported (not a class):** whether the reference (o.ask and o.rBank) differs between arm and base after REL. If it does
not, a commanded difference is the balance's feedback on a different state (the design's), not a different decision about
the ask; I say which.

## 7. Question 2: the state at the release

- **3.8d's rule as written** (its `p18d.py`): at tS 2.0, M = −sd × w.qRid ≥ 70 N·m and sd × o.roll ≥ 25° predicts a balance fall
  in (2.0, 3.5); rides up at tS 2.0 only, `s1:w9` left out on seeds 1–3 as 3.8d did. Read on every arm of U-b1, V-b1 and H-b1
  (Compress), and on U-m8 and V-m8 (his way steered). Reported as a 2 × 2 table (hits, misses, false alarms, correct
  rejections), and again with the outcome "a balance fall by the hold".
- **A better single rule:** one variable at tS 2.0 with one threshold, from these candidates only: sd × roll, sd × rail,
  M, sd × pM, sd × bank, sd × f.yaw, and vS. The threshold and the variable are chosen on the braced rows (U-b1 + U-m8, both
  arms) by the largest (hit rate − false-alarm rate), outcome a balance fall in (2.0, 3.5); then tested unchanged on the dry
  rows (V-b1 + V-m8) and the held-out (H-b1). It is "better" only if its held-out (hits − false alarms) beats 3.8d's rule's on
  the same rows.

## 8. Question 3: the flip on `big:s3:w6:compress:left`

The four rides A0, U3 (= P in Compress), Ad, Pd: the state, the commands and the two attributions at W0, W1 and to each one's
fall or to 3.5 s, in 0.1 s bins; the first bin where the dry pair's difference (Pd − Ad) and the braced pair's (U3 − A0) part in
sign on any group. The table names the group.

## 9. What would change this plan

- A missing field: at most 3 rides per arm rerun with a read-out added to the probe only, the rerun proven equal to the saved
  rows on every saved field.
- A failed sign check: corrected and written down first.
- No game switch, no game process unless a field is missing, no dev server.

— Claude (*builder, surfer track*), 2026-12-03
