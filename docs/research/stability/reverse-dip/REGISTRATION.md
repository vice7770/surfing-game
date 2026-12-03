# 3.8r registration: the reverse turn through the body (a quick sink at the reversal)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 04:48 UTC and pushed before any Canyon row of this
round (the push's time and commit are in the README's header). Brief: `BRIEF.md` (`5eb6ce45`). Branch `claude/reverse-dip`
from `claude/board-first` `e1d8c603`.*

## 0. What had been read or run when this was written

- The brief; the project's `CLAUDE.md` and `AGENTS.md`; the handoff's rules 2, 5, 9, 10, 12 and 13
  (`origin/claude/ride-everything`); 3.8p's README with §15, its registration, probe and readers; 3.8o's README §0–§7 and §15
  with §15.5 (`origin/claude/reverse-turn`); 3.8q's README §0–§3 and its `sink-half` code (`origin/claude/dip-order`
  `d1173077`); the footage reference (`<scratch>/38o-ref/direction-changes.md`).
- **No Canyon row of this round.** Before this registration I rode the switch only on flat water (`PlaneWater`, 10 m/s, the
  unit test's harness, `explore/flat.test.ts`; rows in `<scratch>/38r/explore/`), a 0.75 s left turn reversed for 0.75 s,
  tall, Compress and Crouch, each arm against off. What it showed is in §2.4; it set no number below.

## 1. The question

At the stick's reversal, does a quick sink, which unloads the board and lowers his centre of mass so his lean can cross
faster, make the reverse turn quicker without more falls (V1)? Does it work with the reversal's doubled lean pace (V2)? And,
as a diagnostic only, is unloading upward the lever instead (V3)? Both goals are reported per stance.

## 2. The design as built

### 2.1 The switch

`?reverseDip=sink|sink-pace|up-pace` (`AttachedRiderOptions.reverseDip`; through `PhysicalMode.reverseDipSwitch`,
`SurfZoneConfig`, `SurfZoneRunner`, `RideSessionOptions`; pinned off online in `main.ts`; carried by
`scripts/stability-ride.ts`'s `RIDER_KEYS`). Off by default; read only as its three values. Off, nothing in the rider reads
or writes its state, and `prepareLeg`'s target, `compressAsked` and the lean's pace are as they ship
(`src/physics/reverseDip.test.ts`: every drive and stance frame for frame as at `525646bb`, 3.8p's table).

### 2.2 The trigger

3.8p's, re-implemented beside it with its own state (`AttachedRider.reverseDipStick`, every substep, before the lean asked
moves): the stick past its deadband (0.05) on one side, then past it on the other, with no more than BOARD_FIRST_CROSS =
0.25 s inside the deadband between, Snap not held. A release to centre, a single turn and a straight ride never make one.
The stick leaving the new side (centred, or reversed again) starts the sink's return, ends the let-go and the doubled pace;
a new reversal during the return starts the sink again; Snap ends all three at once; a fall or a landing forgets them.

### 2.3 The arms

- **V1 `sink`:** at the reversal the legs' depth target goes from the stance held toward the half rung below it, 3.8q's E2
  (REVERSE_DIP_HALF = 0.5 of the gap: tall 0 → 0.15 m, Compress 0.30 → 0.375 m; the tuck, Crouch with `deepen`, has no
  rung below and is left as it is). It holds there for REVERSE_DIP_LOW = 0.7 s, or until the stick leaves the new side,
  then comes back to the stance held over REVERSE_DIP_RETURN = 0.6 s (a smoothstep), never above it, and ends when the legs
  are within 5 mm of the stance held's target. The code is 3.8n's and 3.8q's sink, line for line, in `prepareLeg` (the
  target deepened before the stance room is read; the legs' acceleration as Compress's going down; the rise no faster than
  the catch), with its own clock fired by the reversal instead of the stick's onset.
  - **Why this window:** 0.7 s and 0.6 s are the hold and return 3.8q's E2 ran with, so the sink is E2 moved to the
    reversal and nothing else is new. 0.7 s covers the lean asked's crossing: 0.63 s after the stick at LEAN_IN_RATE
    (3.8o §0), about 0.32 s with the pace doubled (3.8o's W1). On the benches the reversed stick is held 1 s (b1) or 2 s
    (b2), so the 0.7 s hold always runs out first.
  - **Why at the reversal and not later:** the brief's design. The legs reach the low at their own pace (CROUCH_SPEED);
    on flat water the 7.5 cm sink took about 0.3 s, and the feet's load dipped in its first 0.1–0.15 s (§2.4), so the
    unloading falls inside the first half of the release (3.8o: the reversal is a release for 0.57 s). A delayed start
    was not tried; it would be a fourth value.
- **V2 `sink-pace`:** V1, and the lean asked's pace doubled (2 × LEAN_IN_RATE) from the reversal until the lean asked
  reaches the stick's ask, or the stick leaves the new side. That is 3.8p's `pace` part without the hips and the feet
  (3.8o's W1 on these benches).
- **V3 `up-pace`, a diagnostic, never a design under rule 12:** with Compress held and not the crouch, Compress let go for
  TURN_DIP_RISE = 0.25 s from the reversal and pressed again (3.8d's let-go, through `compressAsked`, the same 0.25 s), with
  the pace doubled as V2. Standing tall or in the tuck it is the pace alone. It stands him above his held stance for that
  quarter second (the projection's rise), which is why it is only a diagnostic: if it wins, the question goes to Vicente.
- **Rules.** Rule 2: no force is added, no motor is new, no bound changes; the legs follow the target they already follow,
  by their own motors and limits, and V3 is the player's own key let go. Rule 10: his stick sets the turn and fires the
  reversal; the body's depth and the lean's pace are shaped by the design. Rule 12: V1 and V2 only ever deepen the target
  (`asked −= max(0, low + asked) × share`), never above the stance held (the unit test checks the target on every frame).
  Rule 13 is not changed: the dip at turn entry stays 3.8n's and 3.8q's (`?turnDip`), absent from these benches.

### 2.4 What flat water showed (§0; not a bench)

Compress, the 0.75 s turn reversed: with V1 the leg's rest went 0.30 → 0.375 m in about 0.3 s; the leg's force (the
feet's load) dipped from 740 to 590 N about 0.08 s after the reversal and was back over braced's by 0.3 s; the body's bank
and the heading were within 1–2° of off through the reversal. V2 crossed the lean asked at about 0.3 s, as W1 does. V3
loaded the legs first (the push up, 1,260 N) and unloaded them after (220–390 N), and it fell sooner on flat water. Crouch:
V1 is off frame for frame (no rung), V2 = V3 (the pace alone). Tall: V3 is the pace alone. These shaped the predictions
(§7), not the design.

## 3. The benches

His address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`,
Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3, `PERIODS=12`, the probe `dip-probe.ts` (3.8p's `board-probe.ts` plus
`reverseDip` in `RIDER_KEYS` and a read-only `rv` read-out in the `o` row), one process per seed, the arms as variants on
the same water. One queue, `tools/queue.py jobs.txt` (at most 4 of my game processes; none started while 8 or more run
machine-wide; the caps re-read from `<scratch>/38r/caps` if the coordinator lowers them). In order:

1. **The reversal bench, braced:** b2 (TURN_FOR 2.0 s, hold 6) and b1 (1.0 s, hold 5) for each arm; scripts `none:rev`,
   `none:revR`, `compress:rev`, `compress:revR`, `crouch:rev`, `crouch:revR`, `compress:left`, `twin` (36 reversal rides per
   stance and arm). Seed 1's process also rides `b2/braced` and `b1/braced` with the switch off (C1).
2. **The Canyon byte check** (C4) and **the quick report with the switch off** (C3).
3. **The standard benches:** 3.8l's b1 and b2 scripts (`none|compress|crouch` × `left|right|straight`, `twin`) and m8
   (Canyon B Medium, Hs 1.4 m, Tp 11 s, `hisway`, `twin`, hold 8), seeds 1–3, with `sink-pace` (the sink and the pace) and
   `up-pace` (the let-go and the pace): every part of every arm before the trigger.
4. **The reversal bench, dry** (`&deckHollow=dry`), each arm, against 3.8o's dry rows.
5. **The quick report with each arm** (`--extra` with the braced build and the arm).

## 4. The read (`tools/`; 3.8p's readers, plus `design.py` rewritten for this round)

- **Per ride** (3.8o's `reverse.per_ride`, its events and signs; t_rev the last frame with the first stick; + the new way):
  the heading at +0.25, +0.5 and +1.0 s; the most old-way gain within 1.0 s (H old extra); the yaw rate's zero crossing and
  20°/s the new way; the bank's and the rail's zero crossings; the falls by the report's own labels.
- **Paired against braced** (the same seed, wave and script; `design.py`): arm − braced, median, quartiles, n, up and down,
  per stance, both sides pooled, Compress first.
- **The falls:** balance falls within the hold (the report's `balance` cause, the lines' count), every fall of any cause
  within the hold, lasting rides; the balance falls by side (the body's bank at the last standing frame).
- **The legs through the reversal (the unloading):** windows pre [−0.25, 0), A [0, 0.1), B [0.1, 0.25), C [0.25, 0.5),
  D [0.5, 1.0) s: the leg's depth (`−lr`, m) and the leg's force on the body (`lf`, N, the feet's load), each ride's window
  mean, median over rides, paired; the lowest leg force in [0, 0.5) s.
- **The read-out** (`o.rv`): the sink ran (its low), Compress let go, the pace doubled.
- **Braced:** 3.8o's rows (`<scratch>/38o/runs/b*/braced/`, `dry/`) stand in for seeds 2 and 3 if C1 holds on seed 1.

## 5. The lines

**The design's lines on the reversal bench, braced, per stance (Compress first), against braced:**
1. the heading at +1.0 s gains: the paired median > 0, read on the rides up in both;
2. the old-way gain shrinks: the paired median of H old extra > 0 (less old way);
3. no more balance falls within the hold than braced (on the same 36 reversal rides);
4. no lasting ride lost: no ride that lasts with braced falls.

An arm "passes the reversal bench" in a stance when it meets all four there, on b1 and on b2. The dry bench is read the
same way, against 3.8o's dry rows. V3 is read the same way but cannot pass as a design (rule 12).

**Rule 9 on the standard benches,** by identity: with no reversal in them, every row must be braced's.
- b1, b2, m8: every f, o, w and b row of `sink-pace` and `up-pace` equals 3.8l's braced row (`<scratch>/38l/runs/*/braced/`),
  every field but the `rv` read-out, and `rv.n` is 0 on every row (`same.py`).
- The quick report: 26 of 26 rides identical to the braced baseline (`claude/braced-baseline` `d5331fba`) for each arm.
- If any is not identical, the full report runs and rule 9's four lines are read.

## 6. Controls

- C0: `tsc -b` clean; the touched suites by path (the gain lock `stabilityGains`, `AttachedRider`, `AttachedRider.deepCrouch`,
  `RideSession`, `predictiveBalance`, `PhysicalMode`, `boardFirst`, `reverseDip`, `SurfZoneRunner`, `SurfZoneSimulation`).
- C1: the switch off, seed 1, b1 and b2: every f, o, w, b and r row equals 3.8o's (`same.py`).
- C2: each arm's reversal ride is braced's, row for row, up to and including t_rev (`same.py --prefix`), and its
  `compress:left` ride is braced's whole.
- C3: the quick report with the switch off, 26 of 26 identical to the braced baseline.
- C4: the Canyon byte check at the reference (snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`).
- The trigger never fires on a ride without a reversal: `rv.n` 0 on every row of `compress:left` and of the standard
  benches.

## 7. Predictions (from flat water, 3.8o's W1 and 3.8q's E2; Compress, paired medians against braced)

- P1 (V1): the legs sink 6–8 cm by +0.5 s and the leg force's lowest value in [0, 0.5) s is lower than braced's; the
  heading at +1.0 s moves by less than 3° either way, the old-way gain by less than 2°; balance falls within ±2 of braced.
- P2 (V2): the heading at +1.0 s gains 5–15° (W1 gave +13°/+9°), and balance falls are at least braced's on b1.
- P3 (V3): more balance falls than V2 in Compress on b1.
- P4: no arm passes all four lines in Compress on both b1 and b2.
- P5: the standard benches and the quick reports are identical (the trigger never fires).

## 8. Amendment A1: the pace alone on the dry legs (a supplementary read; written from 06:21 UTC, before any of its rows)

- **Why:** on the dry bench V2 (the sink and the doubled pace) met all four lines in Compress on b1 and b2 (README §6). On
  the braced legs V2 was split against 3.8o's W1 (the pace alone, its rows), but W1 has no dry rows, so the dry pass is not
  yet split into the sink's part and the pace's part.
- **What:** 3.8o's W1 on the dry legs, with this round's probe (it carries 3.8o's what-if knob unchanged: a variant
  `name=extra@TURN_FOR,HOLD,K` with K = 2 doubles the lean pace while a reversal ride's stick is reversed). Variants
  `b2/dry-w1=&deckHollow=dry@2,6,2` and `b1/dry-w1=&deckHollow=dry@1,5,2`, Canyon Big seeds 1–3, the same scripts, one
  process per seed (`jobs-a1.txt`), at most 4 of my processes in all.
- **The read:** `design.py` with 3.8o's dry rows as the base (W1 dry − braced dry), and with W1 dry as the base for V2 dry
  (V2 − W1, the sink's part on the dry legs). It decides nothing on its own; the registered lines (§5) are unchanged.
- **Control:** each W1 dry ride equals 3.8o's dry ride to t_rev (`same.py --prefix`), and `compress:left` whole.
